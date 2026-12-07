// KataGo(ONNX) 추론 + MCTS(시간 기반, 배치 평가, 트리 재사용, 폰더링). 모듈 워커로 실행.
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
    if (c.ep === 'webgpu' && !('gpu' in navigator)) { errors.push('GPU: 이 브라우저에 WebGPU가 없어요 (navigator.gpu 없음)'); continue; }
    if (c.ep === 'webgpu') {
      try {
        const ad = await Promise.race([navigator.gpu.requestAdapter(), new Promise((r) => setTimeout(() => r(null), 5000))]);
        if (!ad) { errors.push('GPU: WebGPU 어댑터를 받지 못했어요 (브라우저가 막았거나 미지원)'); continue; }
        if (!ad.features.has('shader-f16')) { errors.push('GPU: 이 GPU/브라우저는 fp16 셰이더(shader-f16)를 지원하지 않아요'); continue; }
      } catch (e) { errors.push('GPU: ' + (e.message || e)); continue; }
    }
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
      await runBatch([prepare(new Game(9, 6.5))]);
      post({ type: 'ready', backend, notes: errors });
      return;
    } catch (e) {
      errors.push(`${c.label}: ${e.message || e}`);
      session = null;
    }
  }
  post({ type: 'error', msg: 'AI를 불러오지 못했어요.\n' + errors.join('\n') });
}

// ---------- 신경망 평가 (배치) ----------
const isGPU = () => backend.startsWith('GPU');
let batchOK = null; // 모델이 배치(>1)를 지원하는지. null = 아직 모름
let halfIO = false; // 모델 입출력이 float16 인지 (GPU용 fp16 모델)
const stat = { ms: 0, batch: 0, err: '' }; // 진단용: 마지막 평가 시간, 배치 크기, 마지막 오류
const diagText = () => `${stat.batch > 1 ? '배치' + stat.batch : '단일'} 평가 ${Math.round(stat.ms)}ms` + (stat.err ? ` · 오류: ${stat.err.slice(0, 120)}` : '');

// float32 ↔ float16 변환
const f32buf = new Float32Array(1), u32buf = new Uint32Array(f32buf.buffer);
function toHalf(v) {
  f32buf[0] = v;
  const x = u32buf[0];
  const sign = (x >>> 16) & 0x8000;
  let e = ((x >>> 23) & 0xff) - 127 + 15;
  let m = x & 0x7fffff;
  if (e >= 31) return sign | 0x7c00;
  if (e <= 0) {
    if (e < -10) return sign;
    m = (m | 0x800000) >>> (1 - e);
    return sign | ((m + 0x1000) >>> 13);
  }
  return (sign | (e << 10) | (m >>> 13)) + ((m >>> 12) & 1);
}
function fromHalf(h) {
  const s = h & 0x8000 ? -1 : 1, e = (h >>> 10) & 0x1f, m = h & 0x3ff;
  if (e === 0) return s * m * 5.960464477539063e-8;
  if (e === 31) return m ? NaN : s * Infinity;
  return s * (1 + m / 1024) * Math.pow(2, e - 15);
}
function makeTensor(arr, dims) {
  if (!halfIO) return new ort.Tensor('float32', arr, dims);
  const h = new Uint16Array(arr.length);
  for (let i = 0; i < arr.length; i++) h[i] = toHalf(arr[i]);
  return new ort.Tensor('float16', h, dims);
}
function readF32(t) {
  const d = t.data;
  if (t.type !== 'float16' || !(d instanceof Uint16Array)) return d;
  const o = new Float32Array(d.length);
  for (let i = 0; i < d.length; i++) o[i] = fromHalf(d[i]);
  return o;
}

function prepare(game) {
  const N = game.N, A = N * N;
  const { bin, glob } = encode(game);
  const legal = new Uint8Array(A + 1);
  for (let i = 0; i < A; i++) legal[i] = game.legal(i) ? 1 : 0;
  legal[A] = 1;
  return { N, bin, glob, legal };
}

async function runBatch(items) {
  if (items.length > 1 && batchOK === false) {
    const out = [];
    for (const it of items) out.push(...(await runBatch([it])));
    return out;
  }
  const B = items.length, N = items[0].N, A = N * N;
  const bin = new Float32Array(B * 22 * A), glob = new Float32Array(B * 19);
  items.forEach((it, k) => { bin.set(it.bin, k * 22 * A); glob.set(it.glob, k * 19); });
  let out;
  const tRun = performance.now();
  try {
    try {
      out = await session.run({ bin_input: makeTensor(bin, [B, 22, N, N]), global_input: makeTensor(glob, [B, 19]) });
    } catch (e) {
      // fp16 모델이면 입력 형식을 float16 으로 바꿔 재시도
      if (!halfIO && /float16/.test(String(e.message || e))) {
        halfIO = true;
        out = await session.run({ bin_input: makeTensor(bin, [B, 22, N, N]), global_input: makeTensor(glob, [B, 19]) });
      } else throw e;
    }
    // 배치 차원이 고정된 모델이면 출력 크기가 맞지 않음 → 1개씩 평가로 전환
    if (out.policy.data.length !== B * (out.policy.data.length / B | 0) || out.value.data.length < 3 * B || out.ownership.data.length !== B * A) {
      throw new Error('배치 출력 크기 불일치');
    }
    if (B > 1) batchOK = true;
    stat.ms = performance.now() - tRun; stat.batch = B;
  } catch (e) {
    if (B > 1 && batchOK !== true) {
      batchOK = false;
      post({ type: 'log', msg: '배치 평가 미지원 → 1개씩 평가: ' + (e.message || e) });
      return runBatch(items);
    }
    throw e;
  }
  const pol = readF32(out.policy), ps = pol.length / B;
  const val = readF32(out.value), vs = val.length / B;
  const misc = readF32(out.miscvalue), ms = misc.length / B;
  const own = readF32(out.ownership), os = own.length / B;
  return items.map((it, k) => {
    const prior = new Float32Array(A + 1);
    let mx = -Infinity;
    for (let i = 0; i <= A; i++) if (it.legal[i] && pol[k * ps + i] > mx) mx = pol[k * ps + i];
    let s = 0;
    for (let i = 0; i <= A; i++) if (it.legal[i]) { prior[i] = Math.exp(pol[k * ps + i] - mx); s += prior[i]; }
    for (let i = 0; i <= A; i++) prior[i] /= s;
    const v0 = val[k * vs], v1 = val[k * vs + 1], v2 = val[k * vs + 2];
    const vm = Math.max(v0, v1, v2);
    const e0 = Math.exp(v0 - vm), e1 = Math.exp(v1 - vm), e2 = Math.exp(v2 - vm);
    const z = e0 + e1 + e2;
    const lead = ms > 2 ? misc[k * ms + 2] * 20 : misc[k * ms] * 20;
    const ownership = new Float32Array(A);
    for (let i = 0; i < A; i++) ownership[i] = Math.tanh(own[k * os + i]);
    return { prior, win: e0 / z, loss: e1 / z, lead, ownership };
  });
}

// ---------- 탐색 트리 ----------
// 각 노드의 N/W/WR/LD 는 "그 노드로 둔 사람" 관점의 누적값
class Node {
  constructor() { this.N = 0; this.W = 0; this.WR = 0; this.LD = 0; this.VL = 0; this.ev = null; this.kids = null; this.pending = false; this.terminal = false; }
}
let tree = null; // { N, komi, moves, game, root }
const CPUCT = 1.1;
const moveIdx = (loc, A) => (loc === PASS ? A : loc);
const utility = (ev, A) => (ev.win - ev.loss) + 0.15 * (2 / Math.PI) * Math.atan(ev.lead / (0.4 * Math.sqrt(A)));
const winProb = (ev) => ev.win / Math.max(1e-9, ev.win + ev.loss);

function sameMoves(a, b, n) {
  for (let i = 0; i < n; i++) if (a[i].loc !== b[i].loc || a[i].p !== b[i].p) return false;
  return true;
}

// 새 국면으로 이동. 이전 트리의 해당 가지가 있으면 그대로 이어서 씀
function setRoot(size, komi, moves) {
  if (tree && tree.N === size && tree.komi === komi && moves.length >= tree.moves.length && sameMoves(moves, tree.moves, tree.moves.length)) {
    const A = size * size;
    let node = tree.root, ok = true;
    for (let k = tree.moves.length; k < moves.length; k++) {
      const ch = node.kids && node.kids.get(moveIdx(moves[k].loc, A));
      if (!ch || ch.pending) { ok = false; break; }
      node = ch;
    }
    if (ok) {
      for (let k = tree.moves.length; k < moves.length; k++) tree.game.play(moves[k].loc);
      tree.moves = moves.map((m) => ({ p: m.p, loc: m.loc }));
      tree.root = node;
      return;
    }
  }
  tree = { N: size, komi, moves: moves.map((m) => ({ p: m.p, loc: m.loc })), game: Game.fromMoves(size, komi, moves), root: new Node() };
}

function backprop(path, u, wr, ld) {
  let sign = -1;
  for (let k = path.length - 1; k >= 0; k--) {
    const n = path[k];
    n.N += 1;
    n.W += sign * u;
    n.WR += sign > 0 ? wr : 1 - wr;
    n.LD += sign * ld;
    sign = -sign;
  }
}

function selectLeaf() {
  const g = tree.game, A = g.N * g.N;
  let node = tree.root, played = 0;
  const path = [node];
  while (node.ev && !node.terminal) {
    const P = node.ev.prior;
    const sq = Math.sqrt(Math.max(1, node.N + node.VL));
    const fpu = (node.N > 0 ? -node.W / node.N : 0) - 0.2;
    let best = -1, bestS = -Infinity;
    for (let i = 0; i <= A; i++) {
      if (!(P[i] > 0)) continue;
      const ch = node.kids.get(i);
      const n = ch ? ch.N + ch.VL : 0;
      const q = n > 0 ? (ch.W - ch.VL) / n : fpu;
      const s = q + CPUCT * P[i] * sq / (1 + n);
      if (s > bestS) { bestS = s; best = i; }
    }
    if (best < 0) break;
    let ch = node.kids.get(best);
    if (!ch) { ch = new Node(); node.kids.set(best, ch); }
    g.play(best === A ? PASS : best);
    played++;
    path.push(ch);
    node = ch;
    if (g.twoPasses()) { node.terminal = true; break; }
  }
  return { path, played, node };
}

async function expandRoot() {
  const r = (await runBatch([prepare(tree.game)]))[0];
  const root = tree.root;
  root.ev = r; root.kids = new Map();
  backprop([root], utility(r, tree.game.N * tree.game.N), winProb(r), r.lead);
}

async function searchBatch(B) {
  if (!tree.root.ev) { await expandRoot(); return; }
  const g = tree.game, A = g.N * g.N;
  const leaves = [];
  for (let b = 0; b < B; b++) {
    const sel = selectLeaf();
    if (sel.node.terminal) {
      // 연속 패스: 직전 국면의 집 차이로 승패 판정
      const parent = sel.path[sel.path.length - 2];
      const leadToMove = parent && parent.ev ? -parent.ev.lead : 0;
      const u = leadToMove > 0 ? 1 : -1;
      g.undo(sel.played);
      backprop(sel.path, u, u > 0 ? 1 : 0, leadToMove);
      continue;
    }
    if (sel.node.pending || sel.node.ev) { g.undo(sel.played); break; }
    sel.node.pending = true;
    for (const n of sel.path) n.VL += 1;
    const inp = prepare(g);
    g.undo(sel.played);
    leaves.push({ sel, inp });
  }
  if (!leaves.length) return;
  let outs;
  try { outs = await runBatch(leaves.map((l) => l.inp)); }
  finally {
    for (const l of leaves) { l.sel.node.pending = false; for (const n of l.sel.path) n.VL -= 1; }
  }
  leaves.forEach((l, k) => {
    const r = outs[k];
    l.sel.node.ev = r;
    l.sel.node.kids = new Map();
    backprop(l.sel.path, utility(r, A), winProb(r), r.lead);
  });
}

function buildResult(type, id, t0) {
  const g = tree.game, A = g.N * g.N, root = tree.root, ev = root.ev;
  const pla = g.toMove;
  const cands = [];
  for (let i = 0; i <= A; i++) {
    if (!(ev.prior[i] > 0)) continue;
    const ch = root.kids.get(i);
    const n = ch ? ch.N : 0;
    if (n > 0 || ev.prior[i] > 0.01) {
      cands.push({ loc: i === A ? PASS : i, prior: ev.prior[i], visits: n, winrate: n ? ch.WR / n : null, lead: n ? ch.LD / n : null });
    }
  }
  cands.sort((a, b) => b.visits - a.visits || b.prior - a.prior);
  const flip = pla === WHITE;
  for (const c of cands) {
    c.winrateBlack = c.winrate == null ? null : flip ? 1 - c.winrate : c.winrate;
    c.leadBlack = c.lead == null ? null : flip ? -c.lead : c.lead;
  }
  const wrToMove = root.N > 0 ? 1 - root.WR / root.N : winProb(ev);
  const leadToMove = root.N > 0 ? -root.LD / root.N : ev.lead;
  const ownB = new Float32Array(A);
  for (let i = 0; i < A; i++) ownB[i] = flip ? -ev.ownership[i] : ev.ownership[i];
  const policy = new Float32Array(A + 1);
  policy.set(ev.prior);
  return {
    type, id,
    key: tree.moves.map((m) => m.loc).join(','),
    toMove: pla,
    policy, candidates: cands.slice(0, 12),
    best: cands.length ? cands[0].loc : PASS,
    winrateBlack: flip ? 1 - wrToMove : wrToMove,
    leadBlack: flip ? -leadToMove : leadToMove,
    ownershipBlack: ownB,
    visits: root.N,
    diag: diagText(),
    ms: t0 ? Math.round(performance.now() - t0) : 0,
    backend,
  };
}

// ---------- 작업 루프 ----------
// analyze: 시간/횟수 조건까지 읽고 결과 반환. ponder: 다음 요청이 올 때까지(또는 상한까지) 계속 읽음
let pendingJob = null, job = null, running = false;
const yieldTask = () => new Promise((r) => setTimeout(r, 0));
const cancel = (j) => { if (j && j.kind === 'analyze') post({ type: 'result', id: j.id, error: 'cancelled' }); };

function submit(j) {
  cancel(pendingJob);
  pendingJob = j;
  if (!running) loop();
}

async function loop() {
  running = true;
  try {
    for (;;) {
      if (pendingJob) {
        if (job && job !== pendingJob) cancel(job);
        job = pendingJob; pendingJob = null;
        if (job.kind !== 'stop') setRoot(job.size, job.komi, job.moves);
        job.t0 = performance.now(); job.lastInfo = job.t0;
      }
      if (!job) break;
      if (job.kind === 'stop') { job = null; continue; }
      if (!session) { if (job.kind === 'analyze') post({ type: 'result', id: job.id, error: 'AI가 준비되지 않았어요' }); job = null; continue; }
      const root = tree.root;
      if (root.ev) {
        if (job.kind === 'analyze') {
          const el = performance.now() - job.t0;
          if (root.N >= job.maxVisits || (el >= job.timeMs && root.N >= job.minVisits)) {
            post(buildResult('result', job.id, job.t0));
            job = null;
            continue;
          }
        } else if (root.N >= job.cap) {
          post(buildResult('info', 0, job.t0));
          job = null;
          continue;
        }
      }
      try {
        await searchBatch(isGPU() && batchOK !== false ? 8 : 1);
      } catch (e) {
        stat.err = String(e.message || e);
        post({ type: 'log', msg: '탐색 오류: ' + stat.err });
        // 배치에서 난 오류면 1개씩 평가로 바꿔 계속 진행
        if (batchOK !== false && isGPU()) { batchOK = false; tree = null; if (job) setRoot(job.size, job.komi, job.moves); continue; }
        if (job && job.kind === 'analyze') post({ type: 'result', id: job.id, error: stat.err });
        job = null;
        tree = null;
        continue;
      }
      const now = performance.now();
      if (job && now - job.lastInfo > 500) { job.lastInfo = now; post(buildResult('info', job.id || 0, job.t0)); }
      await yieldTask(); // 새 메시지(다음 요청)를 받을 수 있게
    }
  } finally {
    running = false;
  }
}

let initChain = Promise.resolve();
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'init') { initChain = initChain.then(() => init(m.candidates)); return; }
  if (m.type === 'analyze') {
    initChain.then(() => submit({
      kind: 'analyze', id: m.id, size: m.size, komi: m.komi, moves: m.moves,
      timeMs: m.timeMs || 0, maxVisits: Math.max(1, m.maxVisits || 1), minVisits: Math.max(1, m.minVisits || 1),
    }));
  } else if (m.type === 'ponder') {
    initChain.then(() => submit({ kind: 'ponder', size: m.size, komi: m.komi, moves: m.moves, cap: m.cap || (isGPU() ? 4000 : 300) }));
  } else if (m.type === 'stop') {
    submit({ kind: 'stop' });
  }
};
