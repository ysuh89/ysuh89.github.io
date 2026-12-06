// ===== UI =====
const R = 30;
const $ = s => document.querySelector(s);
const COL = ['#2f6db5', '#b5392f'];
let S = null, ui = null, aiBusy = false, draft = null, boardMode = 'rule', aiToken = 0, worker = null;

const KIND_LABEL = { deploy:'배치', bolster:'강화', move:'이동', attack:'공격', control:'점령', recruit:'징집', pass:'패스', initiative:'선공 가져오기', skip:'건너뛰기' };
const FIELD_LABEL = { from:'행동할 유닛을 고르세요', to:'이동할 칸을 고르세요', target:'공격할 대상을 고르세요', unit:'대상 아군 유닛을 고르세요' };
const kindKey = a => a.kind === 'tactic' ? 'tactic:' + a.tt : a.kind;
const kindLabel = kk => kk.startsWith('tactic:') ? `전술 (${UNITS[kk.slice(7)].ko})` : KIND_LABEL[kk];

function px(k) { const [q, r] = PK(k); return [R * 1.5 * q, R * Math.sqrt(3) * (r + q / 2)]; }
function hexPts(cx, cy, s) { let o = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; o.push((cx + s * Math.cos(a)).toFixed(1) + ',' + (cy + s * Math.sin(a)).toFixed(1)); } return o.join(' '); }

function coinSVG(t, x, y, rad, ring, count) {
  const c = t === 'royal' ? '#d4a73a' : UNITS[t].color, lab = t === 'royal' ? '왕' : UNITS[t].ab;
  let s = `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" stroke="${ring || '#00000055'}" stroke-width="${ring ? 3.5 : 1.5}"/>`;
  s += `<circle cx="${x}" cy="${y}" r="${rad - 5}" fill="none" stroke="#ffffff55" stroke-width="1"/>`;
  s += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${rad * 0.58}" font-weight="700" fill="#fff">${lab}</text>`;
  if (count > 1) s += `<circle cx="${x + rad * 0.72}" cy="${y - rad * 0.72}" r="8" fill="#fff" stroke="${ring}" stroke-width="2"/><text x="${x + rad * 0.72}" y="${y - rad * 0.72 + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#222">${count}</text>`;
  return s;
}
function coinHTML(t, cls = '', extra = '') {
  const c = t === 'royal' ? '#d4a73a' : UNITS[t].color, lab = t === 'royal' ? '왕' : UNITS[t].ab;
  return `<span class="coin ${cls}" style="background:${c}" ${extra}>${lab}</span>`;
}

// ---------- 드래프트 ----------
function startDraft() {
  const pool = UNIT_IDS.slice();
  const first = Math.random() < 0.5 ? 0 : 1;
  const order = [first, 1 - first, 1 - first, first, first, 1 - first, 1 - first, first];
  draft = { pool, order, i: 0, picks: [[], []], first, owner: {} };
  S = null; $('#game').classList.add('hidden'); $('#draft').classList.remove('hidden');
  renderDraft(); draftTick();
}
function renderDraft() {
  const d = draft, turn = d.order[d.i];
  const left = d.i < 8 ? d.order.slice(d.i).findIndex(x => x !== turn) : 0;
  const nLeft = left === -1 ? 8 - d.i : left;
  $('#draftInfo').innerHTML = (d.i >= 8 ? '<b>드래프트 완료!</b>' :
    `16종 중 각자 4종 · ${d.first === 0 ? '내가 먼저' : 'AI가 먼저'} (1-2-2-2-1) · 나중에 고른 쪽이 첫 선공<br><b>${turn === 0 ? `내 차례: ${nLeft}장 고르세요` : 'AI가 고르는 중…'}</b>`)
;
  $('#draftCards').innerHTML = d.pool.map(t => {
    const u = UNITS[t], o = d.owner[t];
    return `<div class="card ${o === 0 ? 'mine' : o === 1 ? 'theirs' : d.i >= 8 ? 'out' : ''}" data-t="${t}">
      <div class="ch">${coinHTML(t)}<div><b>${u.ko}</b> <small>${u.en} · 코인 ${u.n}</small></div>${o != null ? `<span class="tag" style="background:${COL[o]}">${o === 0 ? '나' : 'AI'}</span>` : ''}</div>
      ${u.tac ? `<p><b>전술</b> ${u.tac}</p>` : ''}${u.attr ? `<p><b>특성</b> ${u.attr}</p>` : ''}</div>`;
  }).join('');
  document.querySelectorAll('#draftCards .card').forEach(el => el.onclick = () => {
    const t = el.dataset.t; if (d.i >= 8 || d.order[d.i] !== 0 || d.owner[t] != null) return;
    takeDraft(t);
  });
}
function takeDraft(t) { const d = draft; d.owner[t] = d.order[d.i]; d.picks[d.order[d.i]].push(t); d.i++; renderDraft(); draftTick(); }
function draftTick() {
  const d = draft;
  if (d.i >= 8) { setTimeout(() => beginGame(d.picks[0], d.picks[1], 1 - d.first), 900); return; }
  if (d.order[d.i] === 1) setTimeout(() => takeDraft(aiDraftPick(d.pool.filter(t => d.owner[t] == null))), 650);
}

// ---------- 게임 ----------
function beginGame(mine, theirs, init) {
  aiToken++; S = newGame(mine, theirs, init, boardMode);
  $('#draft').classList.add('hidden'); $('#game').classList.remove('hidden');
  resetUI(); render(); aiTick();
}
function resetUI() { ui = { coin: null, kind: null, cands: [], picks: 0 }; }

function options() { return S && S.phase === 'play' && S.cur === 0 ? getActions(S) : []; }

function curStep() {
  if (!ui.kind) return null;
  const steps = ui.cands[0].steps;
  return ui.picks < steps.length ? steps[ui.picks] : null;
}
function resolve() {
  while (true) {
    const f = curStep();
    if (!f) { const a = ui.cands[0]; resetUI(); apply(S, a); render(); aiTick(); return; }
    const vals = [...new Set(ui.cands.map(a => a[f]))];
    if (vals.length === 1) { ui.picks++; continue; }
    break;
  }
  render();
}
function pickKind(kk) {
  const opts = options().filter(a => (ui.coin === '*' || a.coin === ui.coin) && kindKey(a) === kk);
  ui.kind = kk; ui.cands = opts; ui.picks = 0; resolve();
}
function pickField(val) {
  const f = curStep(); if (!f) return;
  const c = ui.cands.filter(a => a[f] === val); if (!c.length) return;
  ui.cands = c; ui.picks++; resolve();
}
function onHex(k) {
  if (!S || S.cur !== 0 || S.phase !== 'play') return;
  const f = curStep();
  if (f && f !== 'rtype') pickField(k);
}

function pendingPrompt() {
  const pd = S.pending[0]; if (!pd) return '';
  if (pd.k === 'sword') return '검사: 공격 후 1칸 이동할 수 있어요.';
  if (pd.k === 'bers') return '광전사: 코인 1개를 버리고 한 번 더 기동할 수 있어요.';
  if (pd.k === 'free') return pd.src === 'mercenary' ? '용병: 무료로 기동 1회 할 수 있어요.' : '보병: 각 보병이 기동 1회씩 합니다.';
  if (pd.k === 'bonus') return `전투사제: 뽑은 ${cname(pd.coin)}을(를) 바로 사용하세요.`;
  return '';
}

function render() {
  if (!S) return;
  const opts = options();
  const pend = S.pending.length && S.cur === 0 ? S.pending[0] : null;
  if (S.cur === 0 && S.phase === 'play' && !ui.coin) {
    if (pend && pend.k !== 'bonus') ui.coin = '*';
    else if (pend && pend.k === 'bonus') ui.coin = pend.coin;
  }
  // board
  const f = curStep();
  const hl = new Set(f && f !== 'rtype' ? ui.cands.map(a => a[f]) : []);
  const picked = new Set();
  if (ui.kind) ui.cands[0].steps.slice(0, ui.picks).forEach(st => st !== 'rtype' && picked.add(ui.cands[0][st]));
  const lastK = new Set(S.last && S.last.p === 1 ? S.last.keys : []);
  let svg = '';
  for (const k of ALLKEYS) {
    const [x, y] = px(k), c = S.cells[k];
    const fill = c.ctrl === 0 ? '#bcd4f0' : c.ctrl === 1 ? '#f0c2bc' : '#f1e4c4';
    svg += `<polygon points="${hexPts(x, y, R - 1)}" fill="${fill}" stroke="#8a7a5c" stroke-width="1.2" data-k="${k}"/>`;
    if (c.loc) {
      svg += `<polygon points="${hexPts(x, y, R - 6)}" fill="none" stroke="${c.ctrl === 0 ? COL[0] : c.ctrl === 1 ? COL[1] : '#3f7a3a'}" stroke-width="2.5" stroke-dasharray="${c.ctrl === -1 ? '4 3' : ''}" pointer-events="none"/>`;
      if (!c.unit) svg += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" pointer-events="none" fill="${c.ctrl === 0 ? COL[0] : c.ctrl === 1 ? COL[1] : '#3f7a3a'}">${c.ctrl === -1 ? '◇' : '⚑'}</text>`;
    }
    if (lastK.has(k)) svg += `<polygon points="${hexPts(x, y, R - 2)}" fill="#ff9f1c33" stroke="#ff9f1c" stroke-width="2.5" pointer-events="none"/>`;
    if (c.unit) svg += `<g pointer-events="none">${coinSVG(c.unit.t, x, y, R * 0.68, COL[c.unit.o], c.unit.c)}</g>`;
    if (picked.has(k)) svg += `<polygon points="${hexPts(x, y, R - 2)}" fill="none" stroke="#111" stroke-width="3" pointer-events="none"/>`;
    if (hl.has(k)) svg += `<polygon class="hl" points="${hexPts(x, y, R - 2)}" fill="#ffe06688" stroke="#e0a800" stroke-width="3" data-k="${k}"/>`;
  }
  const b = $('#board');
  const xs = ALLKEYS.map(k => px(k)[0]), ys = ALLKEYS.map(k => px(k)[1]);
  const x0 = Math.min(...xs) - R - 10, y0 = Math.min(...ys) - R - 10, bw = Math.max(...xs) - x0 + R + 10, bh = Math.max(...ys) - y0 + R + 10;
  b.setAttribute('viewBox', `${x0} ${y0} ${bw} ${bh}`);
  b.innerHTML = `<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" rx="14" fill="#7a4f2a"/><rect x="${x0 + 5}" y="${y0 + 5}" width="${bw - 10}" height="${bh - 10}" rx="11" fill="none" stroke="#c9a46a" stroke-width="1.5"/>` + svg;
  b.querySelectorAll('[data-k]').forEach(el => el.onclick = () => onHex(el.dataset.k));

  // panels
  $('#round').textContent = `${S.round}라운드`;
  $('#opp').innerHTML = panelHTML(1);
  $('#me').innerHTML = panelHTML(0);
  document.querySelectorAll('.uchip').forEach(el => el.onclick = () => showUnit(el.dataset.t));

  // hand
  const usable = new Set(opts.map(a => a.coin));
  const hand = S.P[0].hand;
  $('#hand').innerHTML = hand.map((c, i) => coinHTML(c, `big ${ui.coin === c ? 'sel' : ''} ${S.cur === 0 && usable.has(c) && (!pend || pend.k === 'bonus') ? '' : 'dim'}`, `data-c="${c}"`)).join('') || '<span class="muted">손에 코인 없음</span>';
  document.querySelectorAll('#hand .coin').forEach(el => el.onclick = () => {
    if (S.cur !== 0 || (pend && pend.k !== 'bonus')) return;
    const c = el.dataset.c; if (!usable.has(c)) return;
    if (pend && pend.k === 'bonus' && c !== pend.coin) return;
    ui = { coin: c, kind: null, cands: [], picks: 0 }; render();
  });

  // prompt & actions
  let prompt = '', btns = '';
  if (S.phase === 'over') {
    prompt = S.winner === 0 ? '🏆 승리! 거점 6곳을 모두 차지했어요.' : S.winner === 1 ? 'AI가 이겼어요.' : '무승부';
    btns = `<button class="pri" onclick="startDraft()">새 게임</button>`;
  } else if (S.cur !== 0) {
    prompt = 'AI가 생각하는 중…';
  } else {
    const pp = pendingPrompt();
    if (!ui.coin) prompt = '사용할 코인을 고르세요.';
    else if (!ui.kind) {
      prompt = pp || `${cname(ui.coin)}: 행동을 고르세요.`;
      const kinds = [...new Set(opts.filter(a => ui.coin === '*' || a.coin === ui.coin).map(kindKey))];
      const order = ['deploy','bolster','move','attack','control','tactic','recruit','initiative','pass','skip'];
      kinds.sort((a, b) => order.indexOf(a.split(':')[0]) - order.indexOf(b.split(':')[0]));
      btns = kinds.map(kk => `<button class="${['pass','skip'].includes(kk) ? '' : 'pri'} ${kk === 'initiative' ? 'init' : ''}" data-kk="${kk}">${kindLabel(kk)}</button>`).join('');
    } else {
      const fs = curStep();
      if (fs === 'rtype') {
        prompt = '징집할 유닛을 고르세요. (버림 더미로 들어갑니다)';
        btns = [...new Set(ui.cands.map(a => a.rtype))].map(t => `<button class="pri" data-rt="${t}">${UNITS[t].ko} <small>(보급 ${S.P[0].supply[t]})</small></button>`).join('');
      } else prompt = (pp ? pp + ' ' : '') + (ui.kind === 'deploy' ? '배치할 칸을 고르세요' : ui.kind === 'bolster' ? '강화할 유닛을 고르세요' : (FIELD_LABEL[fs] || ''));
    }
    if (ui.kind || (ui.coin && ui.coin !== '*' && !(pend && pend.k === 'bonus'))) btns += `<button class="ghost" id="cancel">취소</button>`;
  }
  $('#prompt').textContent = prompt;
  $('#actions').innerHTML = btns;
  document.querySelectorAll('#actions [data-kk]').forEach(el => el.onclick = () => pickKind(el.dataset.kk));
  document.querySelectorAll('#actions [data-rt]').forEach(el => el.onclick = () => pickField(el.dataset.rt));
  const cc = $('#cancel'); if (cc) cc.onclick = () => { const keep = pend ? ui.coin : null; resetUI(); if (pend && pend.k !== 'bonus') ui.coin = '*'; else if (pend) ui.coin = keep; render(); };

  $('#log').innerHTML = S.log.slice(-5).reverse().map((l, i) => `<div class="${i ? 'old' : ''}">${l}</div>`).join('');
  if (S.phase === 'over') setTimeout(() => showEnd(), 300);
}

function panelHTML(p) {
  const P = S.P[p], placed = ctrlCount(S, p);
  const marks = Array.from({ length: 6 }, (_, i) => `<span class="mk ${i < placed ? 'on' : ''}" style="--c:${COL[p]}"></span>`).join('');
  const units = P.types.map(t => `<span class="uchip" data-t="${t}">${coinHTML(t, 'sm')}<span>${UNITS[t].ko}<small>보급 ${P.supply[t]}</small></span></span>`).join('');
  return `<div class="prow"><b style="color:${COL[p]}">${p === 0 ? '나' : 'AI'}</b>
    <span class="marks" title="배치한 거점 표지">${marks}</span>
    ${S.init === p ? '<span class="initb">선공</span>' : ''}
    <span class="stat">${p === 1 ? `손 ${P.hand.length} · ` : ''}가방 ${P.bag.length} · 버림 ${P.disc.length}</span></div>
    <div class="units">${units}</div>`;
}

function getWorker() {
  if (worker !== null) return worker;
  try {
    const src = $('#engine').textContent + '\nonmessage = e => { setBoard(e.data.mode); postMessage({ tok: e.data.tok, a: aiSearch(e.data.S) }); };';
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = e => aiDone(e.data.tok, e.data.a);
    worker.onerror = () => { worker = false; aiBusy = false; aiTick(); };
  } catch (e) { worker = false; }
  return worker;
}
function aiDone(tok, a) {
  aiBusy = false;
  if (tok !== aiToken || !S || S.phase !== 'play' || S.cur !== 1) return;
  apply(S, a); render(); aiTick();
}
function aiTick() {
  if (aiBusy || !S || S.phase !== 'play' || S.cur !== 1) return;
  aiBusy = true;
  const tok = aiToken, t0 = Date.now();
  const go = a => setTimeout(() => aiDone(tok, a), Math.max(0, 550 - (Date.now() - t0)));
  const w = getWorker();
  if (w) { w.onmessage = e => go(e.data.a); w.postMessage({ tok, S, mode: S.mode }); }
  else setTimeout(() => go(aiSearch(S)), 30);
}

// ---------- 모달 ----------
function modal(html) { $('#modal').innerHTML = `<div class="mbox">${html}<button class="pri" onclick="closeModal()">닫기</button></div>`; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
function showUnit(t) {
  const u = UNITS[t];
  modal(`<div class="ch">${coinHTML(t)}<div><b>${u.ko}</b> <small>${u.en} · 코인 ${u.n}</small></div></div>
    ${u.tac ? `<p><b>전술</b> ${u.tac}</p>` : '<p class="muted">전술 없음</p>'}${u.attr ? `<p><b>특성</b> ${u.attr}</p>` : ''}`);
}
let endShown = false;
function showEnd() {
  if (endShown || !S || S.phase !== 'over') return; endShown = true;
  modal(`<h3>${S.winner === 0 ? '🏆 승리!' : S.winner === 1 ? '패배' : '무승부'}</h3><p>${S.round}라운드 · 거점 ${ctrlCount(S, 0)} : ${ctrlCount(S, 1)}</p>
    <button class="pri" onclick="closeModal();startDraft()">새 게임</button>`);
}
function showRules() {
  modal(`<h3>규칙 요약</h3>
  <p><b>목표</b> 거점 표지 6개를 모두 보드에 놓으면 승리. 시작할 때 2개는 이미 놓여 있어요.</p>
  <p><b>라운드</b> 각자 가방에서 코인 3개를 뽑고, 선공부터 번갈아 코인 1개씩 사용합니다. 가방이 비면 버림 더미를 섞어 다시 채워요.</p>
  <p><b>앞면으로 놓기</b> 배치: 내 거점 빈칸에 새 유닛(같은 종류는 1개만) · 강화: 보드 위 같은 유닛에 쌓기</p>
  <p><b>앞면으로 버리기 (기동)</b> 이동 1칸 · 공격: 인접한 적 코인 1개 제거 · 점령: 유닛이 선 거점을 내 것으로 · 전술: 카드 능력</p>
  <p><b>뒷면으로 버리기</b> 징집: 보급처 코인 1개를 버림 더미로 · 패스 · 선공 가져오기(라운드당 1번, 다음 라운드 먼저)</p>
  <p><b>왕실 코인</b> 뒷면 행동이나 근위병 전술에만 쓸 수 있어요.</p>
  <p class="muted">유닛 칩을 누르면 능력을 볼 수 있어요. 공격으로 제거된 코인은 게임에서 빠집니다.</p>`);
}

document.addEventListener('DOMContentLoaded', () => {
  $('#btnRules').onclick = showRules;
  $('#btnNew').onclick = () => { aiToken++; aiBusy = false; endShown = false; startDraft(); };
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  startDraft();
});
const _sd = startDraft; startDraft = function () { endShown = false; _sd(); };
