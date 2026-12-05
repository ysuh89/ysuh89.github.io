// KataGo(ONNX) 추론 + 간단한 MCTS. 모듈 워커로 실행.
import * as ort from 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/ort.webgpu.min.mjs';
import { Game, PASS, BLACK, WHITE } from './go.js';
import { encode } from './features.js';

ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/';
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

const CACHE_NAME = 'baduk-models-v1';
let session = null;
let backend = '';

const post = (m) => self.postMessage(m);

async function fetchModel(url, expectedBytes) {
  let cache = null;
  try { cache = await caches.open(CACHE_NAME); } catch (e) { cache = null; }
  if (cache) {
    const hit = await cache.match(url);
    if (hit) {
      post({ type: 'progress', phase: 'cache', loaded: 1, total: 1 });
      return await hit.arrayBuffer();
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error('모델 다운로드 실패: HTTP ' + res.status);
  const total = Number(res.headers.get('content-length')) || expectedBytes || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0, lastPost = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    const now = Date.now();
    if (now - lastPost > 150) { post({ type: 'progress', phase: 'download', loaded, total }); lastPost = now; }
  }
  const buf = new Uint8Array(loaded);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }
  if (cache) {
    try { await cache.put(url, new Response(buf.slice().buffer, { headers: { 'content-type': 'application/octet-stream' } })); }
    catch (e) { post({ type: 'log', msg: '캐시 저장 실패(용량 부족일 수 있음): ' + e.message }); }
  }
  return buf.buffer;
}

async function init(candidates) {
  const errors = [];
  for (const c of candidates) {
    if (c.ep === 'webgpu' && !('gpu' in navigator)) continue;
    try {
      post({ type: 'status', msg: `${c.label} 준비 중…` });
      const buf = await fetchModel(c.url, c.bytes);
      post({ type: 'status', msg: '모델 초기화 중… (처음엔 수십 초 걸릴 수 있어요)' });
      session = await ort.InferenceSession.create(buf, {
        executionProviders: [c.ep],
        graphOptimizationLevel: 'all',
      });
      backend = c.label;
      // 워밍업
      await evaluate(new Game(9, 6.5));
      post({ type: 'ready', backend });
      return;
    } catch (e) {
      errors.push(`${c.label}: ${e.message || e}`);
      session = null;
    }
  }
  post({ type: 'error', msg: 'AI를 불러오지 못했어요.\n' + errors.join('\n') });
}

const softmax = (arr) => {
  let m = -Infinity;
  for (const v of arr) if (v > m) m = v;
  let s = 0;
  const out = arr.map((v) => { const e = Math.exp(v - m); s += e; return e; });
  return out.map((v) => v / s);
};

// 신경망 1회 평가. 반환값은 "둘 차례인 쪽" 관점
async function evaluate(game) {
  const N = game.N, A = N * N;
  const { bin, glob } = encode(game);
  const feeds = {
    bin_input: new ort.Tensor('float32', bin, [1, 22, N, N]),
    global_input: new ort.Tensor('float32', glob, [1, 19]),
  };
  const out = await session.run(feeds);
  const pol = out.policy.data; // [1,2,A+1] 첫 채널 사용
  const logits = new Float32Array(A + 1);
  const legal = new Uint8Array(A + 1);
  let maxL = -Infinity;
  for (let i = 0; i <= A; i++) {
    const ok = i === A ? true : game.legal(i);
    legal[i] = ok ? 1 : 0;
    logits[i] = pol[i];
    if (ok && pol[i] > maxL) maxL = pol[i];
  }
  const prior = new Float32Array(A + 1);
  let s = 0;
  for (let i = 0; i <= A; i++) if (legal[i]) { prior[i] = Math.exp(logits[i] - maxL); s += prior[i]; }
  for (let i = 0; i <= A; i++) prior[i] /= s;

  const v = softmax(Array.from(out.value.data.slice(0, 3)));
  const misc = out.miscvalue.data;
  const lead = misc.length > 2 ? misc[2] * 20 : misc[0] * 20;
  const own = out.ownership.data;
  const ownership = new Float32Array(A);
  for (let i = 0; i < A; i++) ownership[i] = Math.tanh(own[i]);
  const win = v[0], loss = v[1];
  return { prior, win, loss, lead, ownership };
}

// ---------- MCTS ----------
class Node {
  constructor(prior) { this.P = prior; this.N = 0; this.W = 0; this.WR = 0; this.LD = 0; this.children = null; this.ev = null; }
}
const utility = (ev, A) => (ev.win - ev.loss) + 0.15 * (2 / Math.PI) * Math.atan(ev.lead / (0.4 * Math.sqrt(A)));

function expand(node, ev) {
  node.ev = ev;
  node.children = new Map();
  const A = ev.prior.length - 1;
  for (let i = 0; i <= A; i++) if (ev.prior[i] > 0) node.children.set(i === A ? PASS : i, new Node(ev.prior[i]));
}

async function mcts(game, visits) {
  const A = game.N * game.N;
  const root = new Node(1);
  expand(root, await evaluate(game));
  root.N = 1;
  const cpuct = 1.1;
  for (let v = 1; v < visits; v++) {
    const path = [root];
    let node = root, played = 0, terminal = false;
    while (node.children && node.children.size) {
      const parentQ = node.N > 0 && node !== root ? node.W / node.N : 0;
      const sq = Math.sqrt(node.N);
      let best = null, bestS = -Infinity, bestM = 0;
      for (const [m, ch] of node.children) {
        const q = ch.N ? ch.W / ch.N : -parentQ - 0.25;
        const s = q + cpuct * ch.P * sq / (1 + ch.N);
        if (s > bestS) { bestS = s; best = ch; bestM = m; }
      }
      game.play(bestM);
      played++;
      node = best;
      path.push(node);
      if (game.twoPasses()) { terminal = true; break; }
      if (!node.children) break;
    }
    let u, wr, ld;
    if (terminal) {
      // 연속 패스: 직전 평가의 집 차이 부호로 판정(둘 차례 관점)
      const parentEv = path[path.length - 2].ev;
      const leadMover = parentEv ? parentEv.lead : 0; // path[-2] 의 둘 차례 = 이 노드로 둔 사람
      const leadToMove = -leadMover;
      u = leadToMove > 0 ? 1 : -1; wr = u > 0 ? 1 : 0; ld = leadToMove;
    } else {
      const ev = await evaluate(game);
      expand(node, ev);
      u = utility(ev, A); wr = ev.win; ld = ev.lead;
    }
    // 역전파: 각 노드는 "그 노드로 둔 사람" 관점
    let sign = -1;
    for (let k = path.length - 1; k >= 0; k--) {
      const n = path[k];
      n.N += 1;
      n.W += sign * u;
      n.WR += sign > 0 ? wr : 1 - wr;
      n.LD += sign * ld;
      sign = -sign;
    }
    game.undo(played);
  }
  return root;
}

function toBlack(game, r) {
  const pla = game.toMove;
  const flip = pla === WHITE;
  const A = game.N * game.N;
  const ownB = new Float32Array(A);
  for (let i = 0; i < A; i++) ownB[i] = flip ? -r.ownership[i] : r.ownership[i];
  return {
    winrateBlack: flip ? r.loss / Math.max(1e-9, r.win + r.loss) : r.win / Math.max(1e-9, r.win + r.loss),
    leadBlack: flip ? -r.lead : r.lead,
    ownershipBlack: ownB,
  };
}

async function analyze(msg) {
  const t0 = performance.now();
  const game = Game.fromMoves(msg.size, msg.komi, msg.moves);
  if (msg.moves.length) game.toMove = 3 - msg.moves[msg.moves.length - 1].p;
  const A = game.N * game.N;
  const visits = Math.max(1, msg.visits | 0);
  let rootEv, candidates = [], best;
  if (visits > 1) {
    const root = await mcts(game, visits);
    rootEv = root.ev;
    for (const [m, ch] of root.children) {
      if (ch.N > 0 || ch.P > 0.02) candidates.push({ loc: m, prior: ch.P, visits: ch.N, winrate: ch.N ? ch.WR / ch.N : null });
    }
    candidates.sort((a, b) => b.visits - a.visits || b.prior - a.prior);
    best = candidates[0].loc;
  } else {
    rootEv = await evaluate(game);
    for (let i = 0; i <= A; i++) if (rootEv.prior[i] > 0.005) candidates.push({ loc: i === A ? PASS : i, prior: rootEv.prior[i], visits: 0, winrate: null });
    candidates.sort((a, b) => b.prior - a.prior);
    best = candidates.length ? candidates[0].loc : PASS;
  }
  // 후보 승률은 둘 차례 관점 → 흑 관점으로
  const pla = game.toMove;
  for (const c of candidates) if (c.winrate != null) c.winrateBlack = pla === BLACK ? c.winrate : 1 - c.winrate;
  const policy = new Float32Array(A + 1);
  policy.set(rootEv.prior);
  return {
    type: 'result', id: msg.id,
    toMove: pla,
    policy, candidates: candidates.slice(0, 12), best,
    ...toBlack(game, rootEv),
    ms: Math.round(performance.now() - t0), backend,
  };
}

let chain = Promise.resolve();
self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'init') { chain = chain.then(() => init(msg.candidates)); return; }
  if (msg.type === 'analyze') {
    chain = chain.then(async () => {
      if (!session) { post({ type: 'result', id: msg.id, error: 'AI가 준비되지 않았어요' }); return; }
      try { post(await analyze(msg)); }
      catch (err) { post({ type: 'result', id: msg.id, error: String(err.message || err) }); }
    });
  }
};
