import { Game, BLACK, WHITE, EMPTY, PASS, opp, scoreTerritory, estimateDead, chainAt, coordName } from './go.js';
import { Engine } from './engine.js?v=20261214a';
import { KOMI, LEVELS } from './config.js';

const $ = (id) => document.getElementById(id);
const canvas = $('board'), ctx = canvas.getContext('2d');
const graph = $('graph'), gctx = graph.getContext('2d');

// ---------- 설정 ----------
const opts = { aiSize: '19', aiColor: '1', aiLevel: 'strong', onSize: '19', backend: 'auto', confirm: 'auto', think: 'auto', resign: 'late' };
try { Object.assign(opts, JSON.parse(localStorage.getItem('baduk-opts') || '{}')); } catch (e) {}
const saveOpts = () => { try { localStorage.setItem('baduk-opts', JSON.stringify(opts)); localStorage.setItem('baduk-backend', opts.backend); } catch (e) {} };
const segSyncs = [];
document.querySelectorAll('.seg').forEach((seg) => {
  const key = seg.dataset.key;
  const sync = () => seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === opts[key]));
  segSyncs.push(sync);
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    opts[key] = b.dataset.v;
    saveOpts();
    segSyncs.forEach((f) => f());
    onOptChange(key);
  });
  sync();
});
saveOpts();

// ---------- 상태 ----------
const S = {
  mode: null, // 'ai' | 'online'
  game: null,
  myColor: BLACK,
  level: 'strong',
  hints: false, own: false, evalOn: true,
  analyses: new Map(),
  wrHist: [],
  busy: false,
  ghost: -1,
  scoring: null,
  online: null,
  aiLow: 0,
  finished: false,
};
let engine = new Engine();
const keyOf = (g) => g.moves.map((m) => m.loc).join(',');

// ---------- 모달/토스트 ----------
function modal(title, text, buttons = [], progress = false) {
  $('mTitle').textContent = title;
  $('mText').textContent = text;
  $('mBarWrap').classList.toggle('hidden', !progress);
  const box = $('mBtns');
  box.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.className = 'btn' + (b.ghost ? ' ghost' : '');
    el.textContent = b.label;
    el.onclick = () => { if (!b.keep) closeModal(); b.onClick && b.onClick(); };
    box.appendChild(el);
  }
  $('modal').classList.remove('hidden');
}
const closeModal = () => $('modal').classList.add('hidden');
let toastTimer = 0;
function toast(msg, kind = '', ms = 2600) {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'toast ' + kind;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
}

// ---------- AI 로딩 ----------
let engineReady = null;
function ensureEngine() {
  if (engine.ready) return Promise.resolve();
  if (engineReady) return engineReady;
  engineReady = new Promise((resolve, reject) => {
    modal('AI 준비 중', 'KataGo 모델을 불러오고 있어요.\n처음 한 번만 받고 이후엔 저장된 걸 써요.', [], true);
    engine.on('status', (m) => { $('mText').textContent = m; });
    engine.on('progress', (p) => {
      const pct = p.total ? Math.round((p.loaded / p.total) * 100) : 0;
      $('mBar').style.width = pct + '%';
      if (p.phase === 'download') $('mTitle').textContent = `AI 다운로드 ${pct}% (${(p.loaded / 1048576).toFixed(0)}MB)`;
    });
    engine.on('ready', (b) => {
      closeModal();
      const why = engine.notes && engine.notes.length && !b.startsWith('GPU') ? `\n(GPU 미사용 이유: ${engine.notes.join(' / ')})` : '';
      $('aiStatus').textContent = `AI 준비됨 · ${b}${why}`;
      resolve();
    });
    engine.on('info', onInfo);
    engine.on('error', (msg) => {
      engineReady = null;
      try { engine.worker && engine.worker.terminate(); } catch (e) {}
      engine = new Engine();
      modal('AI를 불러오지 못했어요', msg, [{ label: '닫기' }]);
      reject(new Error(msg));
    });
    engine.load();
  });
  return engineReady;
}

// opts: {timeMs, maxVisits, minVisits}. maxVisits 1 이고 이미 결과가 있으면 바로 반환
function analyze(opts = { maxVisits: 1 }) {
  const g = S.game, key = keyOf(g);
  const have = S.analyses.get(key);
  if (have && (opts.maxVisits || 1) <= 1) return Promise.resolve(have);
  const moveNo = g.moves.length;
  const analyses = S.analyses;
  return engine.analyze(g, opts).then((r) => {
    analyses.set(key, r);
    if (analyses === S.analyses && keyOf(S.game) === key) { S.wrHist[moveNo] = r.winrateBlack; render(); updateEval(); }
    return r;
  });
}
// 진행 중 탐색 결과(폰더링·AI 생각 중)를 받아 화면 갱신
let infoTimer = 0;
function onInfo(r) {
  if (!S.game || S.mode !== 'ai') return;
  const key = keyOf(S.game);
  if (r.key !== key) return;
  S.analyses.set(key, r);
  S.wrHist[S.game.moves.length] = r.winrateBlack;
  if (S.busy) $('thinking').textContent = `AI 생각 중… 수읽기 ${r.visits}회 · ${r.diag || ''}`;
  if (!infoTimer) infoTimer = setTimeout(() => { infoTimer = 0; render(); updateEval(); }, 120);
}
function startPonder() {
  if (S.mode !== 'ai' || S.finished || S.scoring || !engine.ready) return;
  engine.ponder(S.game);
}
const thinkTime = (lv) => {
  if (lv.maxVisits <= 1) return 0;
  if (opts.think !== 'auto') return +opts.think * 1000;
  return engine.backend.startsWith('GPU') ? lv.time.gpu : lv.time.cpu;
};
// 생각 시간을 직접 정하면 수읽기 상한은 넉넉하게
const visitCap = (lv) => (lv.maxVisits <= 1 ? 1 : opts.think !== 'auto' ? Math.max(lv.maxVisits, 20000) : lv.maxVisits);
const aiName = () => `KataGo (${LEVELS[S.level].label})`;
function updateThinkRow() {
  const lv = LEVELS[S.level];
  $('thinkRow').style.opacity = lv.maxVisits <= 1 ? 0.4 : 1;
  const b = $('thinkRow').querySelector('[data-v="auto"]');
  if (b && engine.ready && lv.time) b.textContent = `기본 ${Math.round((engine.backend.startsWith('GPU') ? lv.time.gpu : lv.time.cpu) / 1000)}초`;
  else if (b) b.textContent = '기본';
}
// 대국 중에 강도·생각 시간 변경 → 다음 AI 수부터 적용
function onOptChange(key) {
  if (S.mode !== 'ai') return;
  if (key === 'aiLevel') {
    S.level = opts.aiLevel;
    if (S.myColor === BLACK) $('nameW').textContent = aiName(); else $('nameB').textContent = aiName();
    toast(`강도: ${LEVELS[S.level].label} (다음 수부터)`);
  } else if (key === 'think') {
    toast(LEVELS[S.level].maxVisits <= 1 ? '보통 강도는 수읽기 없이 둬요 (생각 시간 미적용)' : `AI 생각 시간: ${opts.think === 'auto' ? '기본' : opts.think + '초'}`);
  }
  updateThinkRow();
}
const currentAnalysis = () => (S.game ? S.analyses.get(keyOf(S.game)) : null);

// ---------- 화면 전환 ----------
function showGame() {
  $('menu').classList.add('hidden');
  $('game').classList.remove('hidden');
  requestAnimationFrame(render);
}
function showMenu() {
  if (S.online) { S.online.leave(); S.online = null; }
  engine.stop();
  S.mode = null;
  $('game').classList.add('hidden');
  $('menu').classList.remove('hidden');
}

function resetGame(size) {
  S.game = new Game(size, KOMI);
  S.analyses = new Map();
  S.wrHist = [];
  S.ghost = -1;
  S.scoring = null;
  S.aiLow = 0;
  S.finished = false;
  S.busy = false;
  $('scorebar').classList.add('hidden');
}

// ---------- 컴퓨터 대국 ----------
$('startAi').onclick = async () => {
  try { await ensureEngine(); } catch (e) { return; }
  const size = +opts.aiSize;
  resetGame(size);
  S.mode = 'ai';
  S.level = opts.aiLevel;
  let c = +opts.aiColor;
  if (c === 0) c = Math.random() < 0.5 ? BLACK : WHITE;
  S.myColor = c;
  $('nameB').textContent = c === BLACK ? '나' : aiName();
  $('nameW').textContent = c === WHITE ? '나' : aiName();
  updateThinkRow();
  $('gTitle').textContent = `컴퓨터 대국 · ${size}줄`;
  $('practice').classList.remove('hidden');
  $('aUndo').classList.remove('hidden');
  $('actions').style.gridTemplateColumns = 'repeat(4, 1fr)';
  syncToggles();
  showGame();
  if (S.game.toMove !== S.myColor) aiTurn(null);
  else startPonder();
};

async function aiTurn(fb) {
  const g = S.game;
  S.busy = true;
  $('thinking').textContent = 'AI 생각 중…';
  $('thinking').classList.remove('hidden');
  const t0 = performance.now();
  try {
    const lv = LEVELS[S.level];
    const res = await analyze({ timeMs: thinkTime(lv), maxVisits: visitCap(lv), minVisits: lv.maxVisits > 1 ? 2 : 1 });
    if (S.game !== g || S.mode !== 'ai') return;
    if (fb) moveFeedback(fb, res);
    const aiWr = g.toMove === BLACK ? res.winrateBlack : 1 - res.winrateBlack;
    const A = g.N * g.N;
    // AI 기권: 종반(판 크기의 60% 이상 진행)에 승률 1% 미만 + 큰 집 차이로 5수 연속 뒤질 때만
    const aiLead = g.toMove === BLACK ? res.leadBlack : -res.leadBlack;
    const bigDeficit = aiLead < -Math.max(8, 25 * A / 361);
    if (opts.resign !== 'never' && aiWr < 0.01 && bigDeficit && g.moves.length > A * 0.6) S.aiLow++; else S.aiLow = 0;
    if (S.aiLow >= 5) { finish(`${colorName(S.myColor)} 불계승 (AI 기권)`, true); return; }
    let mv = chooseMove(res, lv);
    const wait = 350 - (performance.now() - t0);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if (S.game !== g) return;
    g.play(mv);
    S.ghost = -1;
    if (mv === PASS) toast(g.twoPasses() ? '연속 패스 — 계가할게요' : 'AI가 패스했어요. 끝내려면 패스하세요.');
    render();
    if (g.twoPasses()) { enterScoring(); return; }
    S.busy = false;
    startPonder();
  } catch (e) {
    if (e.message !== 'cancelled') toast('AI 오류: ' + e.message, 'bad', 4000);
  } finally {
    S.busy = false;
    $('thinking').classList.add('hidden');
    render(); updateEval();
  }
}

function chooseMove(res, lv) {
  if (lv.maxVisits > 1 || !lv.temperature) return res.best;
  const top = res.candidates[0];
  const pool = res.candidates.filter((c, i) => c.loc !== PASS && (i === 0 || c.prior >= 0.03)).slice(0, 8);
  if (!pool.length) return res.best;
  const w = pool.map((c) => Math.pow(c.prior, 1 / lv.temperature));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i].loc; }
  return top.loc;
}

function moveFeedback(fb, after) {
  if (!S.evalOn || !fb.beforeRes) return;
  const me = fb.player;
  const wrB = me === BLACK ? fb.beforeRes.winrateBlack : 1 - fb.beforeRes.winrateBlack;
  const wrA = me === BLACK ? after.winrateBlack : 1 - after.winrateBlack;
  const drop = (wrB - wrA) * 100;
  const best = fb.beforeRes.candidates[0];
  const isBest = best && best.loc === fb.loc;
  const rec = best ? coordName(best.loc, S.game.N) : '';
  if (isBest) toast(`👍 AI 추천 1순위 (승률 ${(wrA * 100).toFixed(0)}%)`, 'good');
  else if (drop < 3) toast(`좋은 수 · 승률 ${(wrA * 100).toFixed(0)}%`, 'good');
  else if (drop < 8) toast(`무난 (−${drop.toFixed(0)}%) · 추천 ${rec}`);
  else if (drop < 18) toast(`아쉬운 수 (−${drop.toFixed(0)}%) · 추천 ${rec}`, 'bad', 3500);
  else toast(`실수! (−${drop.toFixed(0)}%) · 추천 ${rec}`, 'bad', 4000);
}

// ---------- 착수 ----------
function myTurn() {
  if (!S.game || S.finished || S.scoring) return false;
  return S.game.toMove === S.myColor;
}
function needConfirm() {
  if (opts.confirm === 'on') return true;
  if (opts.confirm === 'off') return false;
  return S.game.N >= 19 && matchMedia('(pointer: coarse)').matches;
}

function playerMove(loc) {
  const g = S.game;
  if (!myTurn() || S.busy) return;
  if (loc !== PASS && !g.legal(loc)) { toast(g.ko === loc ? '패: 바로 따낼 수 없어요' : '둘 수 없는 자리예요'); return; }
  const beforeKey = keyOf(g);
  const fb = { player: g.toMove, loc, beforeRes: S.analyses.get(beforeKey) || null };
  g.play(loc);
  S.ghost = -1;
  if (S.mode === 'online') S.online.send('move', { n: g.moves.length, loc });
  render(); updateEval();
  if (g.twoPasses()) { enterScoring(); return; }
  if (S.mode === 'ai') aiTurn(fb);
}

canvas.addEventListener('click', (e) => {
  if (!S.game) return;
  const idx = pointToIdx(e);
  if (idx < 0) return;
  if (S.scoring) { toggleDead(idx); return; }
  if (!myTurn() || S.busy) return;
  if (needConfirm()) {
    if (S.ghost !== idx) {
      if (!S.game.legal(idx)) { toast('둘 수 없는 자리예요'); return; }
      S.ghost = idx; render(); return;
    }
  }
  playerMove(idx);
});

$('aPass').onclick = () => {
  if (S.scoring) return;
  if (!myTurn() || S.busy) return;
  playerMove(PASS);
};
$('aUndo').onclick = () => {
  const g = S.game;
  if (S.mode !== 'ai' || S.busy || S.finished) return;
  if (S.scoring) { S.scoring = null; $('scorebar').classList.add('hidden'); }
  const last = g.lastMove();
  if (!last) return;
  const n = last.p === S.myColor ? 1 : 2;
  const minMoves = S.myColor === WHITE ? 1 : 0;
  if (g.moves.length - n < minMoves) return;
  g.undo(n);
  S.ghost = -1;
  S.wrHist.length = g.moves.length + 1;
  render(); updateEval();
  startPonder();
};
$('aResign').onclick = () => {
  if (S.finished) return;
  modal('기권할까요?', '', [
    { label: '취소', ghost: true },
    { label: '기권', onClick: () => {
      if (S.mode === 'online') S.online.send('resign', {});
      finish(`${colorName(opp(S.myColor))} 불계승 (기권)`, false);
    } },
  ]);
};
$('aScore').onclick = () => {
  if (S.finished) return;
  if (S.scoring) return;
  if (S.mode === 'online') { toast('온라인은 양쪽이 연속 패스하면 계가해요'); return; }
  if (S.busy) return;
  enterScoring();
};
$('back').onclick = () => {
  if (S.finished || !S.game || S.game.moves.length === 0) { showMenu(); return; }
  modal('대국을 나갈까요?', S.mode === 'online' ? '상대에게는 연결 끊김으로 보여요.' : '', [
    { label: '계속 두기', ghost: true },
    { label: '나가기', onClick: showMenu },
  ]);
};

// ---------- 토글 ----------
function syncToggles() {
  $('tHint').classList.toggle('on', S.hints);
  $('tOwn').classList.toggle('on', S.own);
  $('tEval').classList.toggle('on', S.evalOn);
  document.querySelector('.evalbar').style.opacity = S.evalOn ? 1 : 0.15;
}
$('tHint').onclick = () => { S.hints = !S.hints; syncToggles(); render(); };
$('tOwn').onclick = () => { S.own = !S.own; syncToggles(); render(); };
$('tEval').onclick = () => { S.evalOn = !S.evalOn; syncToggles(); updateEval(); };

// ---------- 계가 ----------
const colorName = (c) => (c === BLACK ? '흑' : '백');

async function enterScoring() {
  const g = S.game;
  if (S.scoring && S.mode === 'online') { updateScorebar(); render(); return; } // 상대가 보낸 사석 정보가 먼저 도착한 경우
  S.scoring = { dead: new Set(), version: 0, agreeMe: -1, agreeOpp: -1, ready: false };
  S.ghost = -1;
  updateScorebar('사석을 확인하는 중…');
  render();
  const canEstimate = engine.ready && (S.mode === 'ai' || S.myColor === BLACK);
  if (canEstimate) {
    try {
      const r = await analyze({ maxVisits: 1 });
      if (!S.scoring) return;
      S.scoring.dead = estimateDead(g.board, g.N, r.ownershipBlack);
    } catch (e) {}
  }
  if (!S.scoring) return;
  S.scoring.ready = true;
  if (S.mode === 'online' && S.myColor === BLACK) {
    S.scoring.version = 1;
    S.online.send('dead', { dead: [...S.scoring.dead], version: 1 });
  }
  updateScorebar();
  render();
}

function scoreNow() {
  const g = S.game;
  return scoreTerritory(g.board, g.N, S.scoring.dead, g.caps, g.komi);
}
function resultText(sc) {
  const d = sc.black - sc.white;
  if (Math.abs(d) < 1e-9) return '빅';
  return `${d > 0 ? '흑' : '백'} ${Math.abs(d)}집 승`;
}

function updateScorebar(msg) {
  const bar = $('scorebar');
  bar.classList.remove('hidden');
  if (msg) { bar.innerHTML = msg; return; }
  const sc = scoreNow();
  const line = `흑 <b>${sc.black}</b> (집 ${sc.terr[BLACK]} + 사석 ${sc.prisoners[BLACK]}) · 백 <b>${sc.white}</b> (집 ${sc.terr[WHITE]} + 사석 ${sc.prisoners[WHITE]} + 덤 ${S.game.komi})<br>→ <b>${resultText(sc)}</b>`;
  let tail = '<br><span style="color:var(--muted);font-size:13px">죽은 돌을 탭하면 사석 표시를 바꿀 수 있어요.</span>';
  let btns = '';
  if (S.mode === 'ai') {
    btns = `<div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" id="sCont">계속 두기</button><button class="btn" id="sOk">확정</button></div>`;
  } else {
    const st = S.scoring.agreeMe === S.scoring.version ? '상대 동의 기다리는 중…' : S.scoring.agreeOpp === S.scoring.version ? '상대가 동의했어요' : '';
    const aiBtn = !engine.ready ? '<button class="btn ghost" id="sAi">AI 사석 추정</button>' : '';
    btns = `<div style="display:flex;gap:8px;margin-top:10px">${aiBtn}<button class="btn" id="sOk" ${S.scoring.agreeMe === S.scoring.version ? 'disabled' : ''}>동의</button></div><div style="color:var(--muted);font-size:13px;margin-top:6px">${st}</div>`;
  }
  bar.innerHTML = line + tail + btns;
  const ok = $('sOk'), cont = $('sCont'), ai = $('sAi');
  if (cont) cont.onclick = () => { S.scoring = null; bar.classList.add('hidden'); render(); if (S.game.toMove !== S.myColor) aiTurn(null); else startPonder(); };
  if (ok) ok.onclick = () => {
    if (S.mode === 'ai') { finish(resultText(scoreNow()), null); return; }
    S.scoring.agreeMe = S.scoring.version;
    S.online.send('agree', { version: S.scoring.version });
    checkAgree();
    updateScorebar();
  };
  if (ai) ai.onclick = async () => {
    try { await ensureEngine(); } catch (e) { return; }
    const r = await analyze({ maxVisits: 1 });
    S.scoring.dead = estimateDead(S.game.board, S.game.N, r.ownershipBlack);
    bumpDead();
  };
}

function bumpDead() {
  S.scoring.version++;
  if (S.mode === 'online') S.online.send('dead', { dead: [...S.scoring.dead], version: S.scoring.version });
  updateScorebar(); render();
}
function toggleDead(idx) {
  const g = S.game;
  if (!S.scoring || !S.scoring.ready || g.board[idx] === EMPTY) return;
  const ch = chainAt(g.board, g.N, idx);
  const isDead = ch.stones.every((s) => S.scoring.dead.has(s));
  for (const s of ch.stones) { if (isDead) S.scoring.dead.delete(s); else S.scoring.dead.add(s); }
  bumpDead();
}
function checkAgree() {
  const s = S.scoring;
  if (s && s.agreeMe === s.version && s.agreeOpp === s.version) finish(resultText(scoreNow()), null);
}

function finish(text, iWon) {
  S.finished = true;
  engine.stop();
  S.busy = false;
  if (S.game) S.game.over = true;
  if (iWon === null && S.scoring) {
    const sc = scoreNow();
    const winner = sc.black > sc.white ? BLACK : sc.white > sc.black ? WHITE : 0;
    iWon = winner === S.myColor ? true : winner === 0 ? null : false;
  }
  render();
  const title = iWon === true ? '🎉 승리!' : iWon === false ? '패배' : '대국 종료';
  modal(title, text, [
    { label: '판 보기', ghost: true },
    { label: '메뉴로', onClick: showMenu },
  ]);
}

// ---------- 온라인 ----------
$('startOnline').onclick = async () => {
  let mod;
  try { mod = await import('./online.js'); }
  catch (e) { modal('온라인 연결 실패', '네트워크를 확인해 주세요.\n' + e.message, [{ label: '닫기' }]); return; }
  if (!mod.onlineConfigured()) {
    modal('온라인 설정 필요', 'js/config.js 에 Supabase URL과 anon key를 넣어 주세요.\n(벽바둑에서 쓰는 프로젝트 그대로 써도 돼요)', [{ label: '닫기' }]);
    return;
  }
  const size = +opts.onSize;
  const on = new mod.Online();
  S.online = on;
  modal('상대 찾는 중…', `${size}줄 대기열에서 기다리는 중이에요.`, [
    { label: '취소', ghost: true, onClick: () => { on.leave(); S.online = null; } },
  ]);
  let m;
  try { m = await on.findMatch(size); }
  catch (e) { if (S.online === on) modal('연결 실패', e.message, [{ label: '닫기' }]); return; }
  if (S.online !== on) return;
  closeModal();
  resetGame(size);
  S.mode = 'online';
  S.myColor = m.myColor;
  S.hints = false; S.own = false;
  $('nameB').textContent = m.myColor === BLACK ? '나' : '상대';
  $('nameW').textContent = m.myColor === WHITE ? '나' : '상대';
  $('gTitle').textContent = `온라인 대국 · ${size}줄`;
  $('practice').classList.add('hidden');
  $('aUndo').classList.add('hidden');
  $('actions').style.gridTemplateColumns = 'repeat(3, 1fr)';
  showGame();
  toast(`매칭 완료! 나는 ${colorName(m.myColor)}이에요`, 'good');
  on.joinGame(m.gameId, {
    move: ({ n, loc }) => {
      const g = S.game;
      if (S.mode !== 'online' || S.finished) return;
      if (n === g.moves.length + 1 && g.toMove !== S.myColor) {
        if (!g.play(loc)) { on.send('syncReq', {}); return; }
        S.ghost = -1;
        if (loc === PASS) toast(g.twoPasses() ? '연속 패스 — 계가해요' : '상대가 패스했어요');
        render();
        if (g.twoPasses()) enterScoring();
      } else if (n > g.moves.length + 1) on.send('syncReq', {});
    },
    syncReq: () => on.send('sync', { moves: S.game.moves }),
    sync: ({ moves }) => {
      if (moves.length <= S.game.moves.length) return;
      try {
        S.game = Game.fromMoves(S.game.N, S.game.komi, moves);
        S.game.toMove = opp(moves[moves.length - 1].p);
        render();
        if (S.game.twoPasses() && !S.scoring) enterScoring();
      } catch (e) {}
    },
    resign: () => finish(`${colorName(S.myColor)} 불계승 (상대 기권)`, true),
    dead: ({ dead, version }) => {
      if (!S.scoring) { S.scoring = { dead: new Set(), version: 0, agreeMe: -1, agreeOpp: -1, ready: true }; }
      if (version < S.scoring.version) return;
      S.scoring.dead = new Set(dead);
      S.scoring.version = version;
      S.scoring.ready = true;
      updateScorebar(); render();
    },
    agree: ({ version }) => {
      if (!S.scoring) return;
      S.scoring.agreeOpp = version;
      checkAgree();
      if (!S.finished) updateScorebar();
    },
    joined: () => { if (S.game.moves.length) on.send('sync', { moves: S.game.moves }); },
    left: () => { if (!S.finished) toast('상대 연결이 끊겼어요. 잠시 기다려 볼게요.', 'bad', 5000); },
    rejoined: () => { toast('상대가 다시 들어왔어요', 'good'); on.send('sync', { moves: S.game.moves }); },
  });
};

// ---------- 그리기 ----------
let geo = null;
function layout() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const size = rect.width;
  if (canvas.width !== Math.round(size * dpr)) { canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr); }
  const N = S.game.N;
  const cell = size / (N - 1 + 1.4);
  geo = { size, dpr, N, cell, off: cell * 0.7 };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const px = (i) => geo.off + (i % geo.N) * geo.cell;
const py = (i) => geo.off + Math.floor(i / geo.N) * geo.cell;
function pointToIdx(e) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.round((e.clientX - rect.left - geo.off) / geo.cell);
  const y = Math.round((e.clientY - rect.top - geo.off) / geo.cell);
  if (x < 0 || y < 0 || x >= geo.N || y >= geo.N) return -1;
  return y * geo.N + x;
}
function starPoints(N) {
  const s = N === 9 ? [2, 4, 6] : N === 13 ? [3, 6, 9] : [3, 9, 15];
  if (N === 9) return [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]];
  const out = [];
  for (const a of s) for (const b of s) out.push([a, b]);
  return out;
}
function drawStone(i, color, alpha = 1) {
  const x = px(i), y = py(i), r = geo.cell * 0.48;
  ctx.globalAlpha = alpha;
  const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  if (color === BLACK) { gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(1, '#0a0a0a'); }
  else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfcac0'); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
  if (color === WHITE) { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; ctx.stroke(); }
  ctx.globalAlpha = 1;
}

function render() {
  if (!S.game || $('game').classList.contains('hidden')) return;
  layout();
  const g = S.game, N = g.N, { size, cell } = geo;
  // 판
  const wood = ctx.createLinearGradient(0, 0, size, size);
  wood.addColorStop(0, '#e2bd74'); wood.addColorStop(1, '#cf9f55');
  ctx.fillStyle = wood; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(40,25,5,.8)'; ctx.lineWidth = 1;
  for (let k = 0; k < N; k++) {
    ctx.beginPath(); ctx.moveTo(px(k), py(0)); ctx.lineTo(px(k), py((N - 1) * N)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px(0), py(k * N)); ctx.lineTo(px(N - 1), py(k * N)); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40,25,5,.9)';
  for (const [a, b] of starPoints(N)) { ctx.beginPath(); ctx.arc(px(b * N + a), py(b * N + a), cell * 0.1, 0, Math.PI * 2); ctx.fill(); }

  const an = currentAnalysis();
  const sc = S.scoring && S.scoring.ready ? scoreNow() : null;

  // 형세(소유권)
  if (S.own && an && !S.scoring && S.mode === 'ai') {
    for (let i = 0; i < N * N; i++) {
      const o = an.ownershipBlack[i];
      const st = g.board[i];
      if (Math.abs(o) < 0.12) continue;
      if (st !== EMPTY && ((st === BLACK) === (o > 0))) continue; // 살아있는 돌은 생략
      const s = cell * (0.25 + 0.45 * Math.abs(o));
      ctx.fillStyle = o > 0 ? `rgba(0,0,0,${0.25 + 0.45 * Math.abs(o)})` : `rgba(255,255,255,${0.3 + 0.5 * Math.abs(o)})`;
      ctx.fillRect(px(i) - s / 2, py(i) - s / 2, s, s);
    }
  }
  // 돌
  for (let i = 0; i < N * N; i++) {
    if (g.board[i] === EMPTY) continue;
    const dead = S.scoring && S.scoring.dead.has(i);
    drawStone(i, g.board[i], dead ? 0.35 : 1);
    if (S.own && an && !S.scoring && S.mode === 'ai') {
      const o = an.ownershipBlack[i];
      if ((g.board[i] === BLACK && o < -0.3) || (g.board[i] === WHITE && o > 0.3)) {
        const s = cell * 0.35;
        ctx.fillStyle = o > 0 ? 'rgba(0,0,0,.8)' : 'rgba(255,255,255,.9)';
        ctx.fillRect(px(i) - s / 2, py(i) - s / 2, s, s);
      }
    }
  }
  // 계가 집 표시
  if (sc) {
    for (let i = 0; i < N * N; i++) {
      const w = sc.owner[i];
      if (!w) continue;
      const s = cell * 0.36;
      ctx.fillStyle = w === BLACK ? '#111' : '#fafafa';
      ctx.strokeStyle = 'rgba(0,0,0,.4)';
      ctx.fillRect(px(i) - s / 2, py(i) - s / 2, s, s);
      if (w === WHITE) ctx.strokeRect(px(i) - s / 2, py(i) - s / 2, s, s);
    }
  }
  // 마지막 수
  const last = g.lastMove();
  if (last && last.loc !== PASS && !S.scoring) {
    ctx.strokeStyle = last.p === BLACK ? '#fff' : '#000';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px(last.loc), py(last.loc), cell * 0.22, 0, Math.PI * 2); ctx.stroke();
  }
  // 추천수
  if (S.hints && an && myTurn() && S.mode === 'ai' && !S.busy) {
    const searched = an.visits >= 8;
    let cands = an.candidates.filter((c) => c.loc !== PASS);
    cands = searched ? cands.filter((c, k) => k === 0 || c.visits >= Math.max(2, an.visits * 0.02)).slice(0, 5)
                     : cands.slice(0, 5).filter((c, k) => k === 0 || c.prior >= 0.02);
    cands.forEach((c, k) => {
      const x = px(c.loc), y = py(c.loc);
      ctx.beginPath(); ctx.arc(x, y, cell * 0.46, 0, Math.PI * 2);
      ctx.fillStyle = k === 0 ? 'rgba(40,140,255,.85)' : `rgba(60,180,110,${0.75 - k * 0.1})`;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.max(9, cell * 0.36)}px system-ui, sans-serif`;
      // 수읽기가 충분하면 '이 수를 둘 때 내 승률', 아니면 신경망 선호도(%)
      const v = searched && c.winrateBlack != null ? (S.myColor === BLACK ? c.winrateBlack : 1 - c.winrateBlack) : c.prior;
      const pct = Math.round(v * 100);
      ctx.fillText(pct >= 1 ? String(pct) : '<1', x, y + 0.5);
    });
    const pass = an.candidates.find((c) => c.loc === PASS);
    if (pass && pass === an.candidates[0]) {
      ctx.fillStyle = 'rgba(40,140,255,.9)';
      ctx.font = `700 14px system-ui, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText('추천: 패스', size / 2, cell * 0.35);
    }
  }
  // 고스트
  if (S.ghost >= 0) drawStone(S.ghost, S.game.toMove, 0.5);

  // 플레이어 표시
  $('plB').classList.toggle('turn', !S.finished && !S.scoring && g.toMove === BLACK);
  $('plW').classList.toggle('turn', !S.finished && !S.scoring && g.toMove === WHITE);
  $('capB').textContent = `사석 ${g.caps[BLACK]}`;
  $('capW').textContent = `사석 ${g.caps[WHITE]}`;
  $('moveNo').textContent = `${g.moves.length}수`;
  const hi = $('hintInfo');
  if (S.hints && an && S.mode === 'ai') {
    hi.classList.remove('hidden');
    hi.textContent = (an.visits >= 8 ? `추천수 숫자 = 그 수를 둘 때 내 승률 · 수읽기 ${an.visits}회` : `추천수 숫자 = AI 선호도(%) · 수읽기 ${an.visits}회`) + (an.diag ? `\n${an.diag}` : '');
  } else hi.classList.add('hidden');
  $('gInfo').textContent = S.scoring ? '계가 중' : S.finished ? '종료' : (myTurn() ? '내 차례' : (S.mode === 'online' ? '상대 차례' : ''));
  drawGraph();
}

function updateEval() {
  if (S.mode !== 'ai') return;
  const an = currentAnalysis();
  if (!an) return;
  const b = Math.round(an.winrateBlack * 100);
  $('wrB').style.width = b + '%';
  $('wrBt').textContent = `흑 ${b}%`;
  $('wrWt').textContent = `백 ${100 - b}%`;
  const l = an.leadBlack;
  $('leadText').textContent = Math.abs(l) < 0.5 ? '형세 팽팽' : `${l > 0 ? '흑' : '백'} ${Math.abs(l).toFixed(1)}집 우세`;
  S.wrHist[S.game.moves.length] = an.winrateBlack;
  drawGraph();
}

function drawGraph() {
  if (S.mode !== 'ai') return;
  const rect = graph.getBoundingClientRect();
  if (!rect.width) return;
  const dpr = window.devicePixelRatio || 1;
  graph.width = rect.width * dpr; graph.height = rect.height * dpr;
  gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = rect.width, H = rect.height;
  gctx.clearRect(0, 0, W, H);
  gctx.fillStyle = '#241e17'; gctx.fillRect(0, 0, W, H);
  gctx.strokeStyle = '#4a3f33'; gctx.beginPath(); gctx.moveTo(0, H / 2); gctx.lineTo(W, H / 2); gctx.stroke();
  const n = Math.max(S.game.moves.length, 20);
  gctx.strokeStyle = '#e0a64a'; gctx.lineWidth = 1.5; gctx.beginPath();
  let started = false;
  for (let i = 0; i < S.wrHist.length; i++) {
    const v = S.wrHist[i];
    if (v == null) continue;
    const x = (i / n) * W, y = H - v * H;
    if (!started) { gctx.moveTo(x, y); started = true; } else gctx.lineTo(x, y);
  }
  gctx.stroke();
}

window.addEventListener('resize', () => render());

// 이미 캐시된 모델이 있으면 미리 안내
(async () => {
  try {
    const c = await caches.open('baduk-models-v1');
    const keys = await c.keys();
    if (keys.length) $('aiStatus').textContent = 'AI 모델 저장됨 · 바로 시작할 수 있어요';
  } catch (e) {}
})();
