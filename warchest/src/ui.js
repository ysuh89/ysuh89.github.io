// ===== UI (BGA 스타일) =====
const R = 30;
const $ = s => document.querySelector(s);
const COL = ['#2f6fc4', '#c4362f'];          // 나 / AI
let S = null, sel = null, aiBusy = false, draft = null, aiToken = 0, worker = null, mode = 'ai';
const NAME = p => p === 0 ? '나' : mode === 'online' ? '상대' : 'AI';
const fmtLog = l => l.replace(/\{P0\}/g, '나').replace(/\{P1\}/g, NAME(1));
function show(id) { for (const x of ['home', 'lobby', 'draft', 'game']) $('#' + x).classList.toggle('hidden', x !== id); }

// ---------- 아이콘 (24x24, 흰색) ----------
const ST = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const FI = 'fill="#fff"';
const ICON = {
  archer: `<path d="M6 21Q4.5 8.5 18 3" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><path d="M6 21L18 3" stroke="#fff" stroke-width=".9"/><path d="M3.5 13.5H21" ${ST}/><path d="M21.8 13.5L18.6 11.4V15.6Z" ${FI}/><path d="M3.5 13.5L1.8 11.6M3.5 13.5L1.8 15.4M5.6 13.5L3.9 11.6M5.6 13.5L3.9 15.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,
  berserker: `<path d="M6.5 22L15.5 3M17.5 22L8.5 3" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M14.9 4.4Q11.6 3.6 11.4 0.9Q13.6 2.2 15.6 2.8Z" ${FI}/><path d="M15.6 2.8Q19.4 2.6 20.4 6.4Q17.6 5.4 14.9 4.4Z" ${FI}/><path d="M9.1 4.4Q12.4 3.6 12.6 0.9Q10.4 2.2 8.4 2.8Z" ${FI}/><path d="M8.4 2.8Q4.6 2.6 3.6 6.4Q6.4 5.4 9.1 4.4Z" ${FI}/>`,
  cavalry: `<path d="M8 22.5L9.4 16.2Q6.6 14.2 7.2 10.4Q7.8 7.4 10.4 6.4L12.4 3.8Q13.6 1.8 15.6 2.1L17.6 3.4L18.8 5.6L17.7 6.6L15.7 5.9Q15 7.6 15.9 9.1L18.9 9.8L20.4 12.4L19.3 13.4L17.8 11.6L15.5 11.5L15.9 13.4L17.7 15.4L16.6 16.4L14.2 14.6Q13 16.4 12.6 18.1L13.5 22.5H11.8L11 19L10 22.5Z" ${FI}/><path d="M7.6 12Q4.4 13 4.2 18Q5.9 15.8 7.9 15.4Z" ${FI}/><path d="M10.2 10.6Q12.6 9.8 15.3 10.2M15.6 6.4L13.2 9.4" stroke="#0007" stroke-width="1.1" fill="none"/>`,
  crossbowman: `<path d="M9.6 9.5H14.4L13.4 20.5H10.6Z" ${FI}/><path d="M2.5 15Q12 5.5 21.5 15" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M2.5 15L12 17.5L21.5 15" fill="none" stroke="#fff" stroke-width=".9"/><path d="M12 3V21.5" stroke="#fff" stroke-width="1.4"/><path d="M9.8 5.2L12 1.6L14.2 5.2Z" ${FI}/><path d="M10.4 21.5L12 19.6L13.6 21.5" stroke="#fff" stroke-width="1.2" fill="none"/>`,
  ensign: `<path d="M6 23L9.4 2.4" ${ST}/><path d="M8.2 1.2L9.8 3.6L8.4 3.2Z" ${FI}/><path d="M9.1 4.2Q13 3 16.5 4.8L21.2 5L18.4 8.6L21.6 12.4Q17.4 11.6 14.6 12.8Q11 13.6 7.9 11.6Z" ${FI}/>`,
  footman: `<path d="M5 22.5V3" stroke="#fff" stroke-width="1.4"/><path d="M5 0.8L6.4 4H3.6Z" ${FI}/><path d="M7.6 4.6Q7.6 1.8 10 1.8Q12.4 1.8 12.4 4.6V6.2H7.6Z" ${FI}/><path d="M6.8 7H13.2L13.6 14.5H6.4Z" ${FI}/><path d="M6.6 14.5L6 22H8.2L10 16.4L11.8 22H14L13.4 14.5Z" ${FI}/><path d="M13.2 8H20.8V12.6Q20.8 17.4 17 19.8Q13.2 17.4 13.2 12.6Z" ${FI}/><path d="M14.6 9.4L19.4 15.4M19.4 9.4L14.6 15.4" stroke="#0006" stroke-width="1.1"/>`,
  knight: `<path d="M8 1.6H13V6.8H8Z" ${FI}/><path d="M8.8 3.8H12.2" stroke="#0007" stroke-width="1"/><path d="M7.4 7.6H13.6L14 14.6H7Z" ${FI}/><path d="M7.4 14.6L6.8 22H9L10.5 17L12 22H14.2L13.6 14.6Z" ${FI}/><circle cx="16.8" cy="11.2" r="4.6" ${FI}/><g fill="none" stroke="#0006" stroke-width=".9"><circle cx="16.8" cy="10.1" r="1.4"/><circle cx="15.8" cy="11.8" r="1.4"/><circle cx="17.8" cy="11.8" r="1.4"/></g><path d="M8 12.6L3.6 21.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M6.4 13.4L9.2 14.8" stroke="#fff" stroke-width="1.4"/>`,
  lancer: `<path d="M3 14Q3.4 10.6 7.4 10.4L13.6 10.2Q15.2 7.8 17.4 6.9L19.6 7.8L19 9.6Q17.8 10.3 17.4 12L17.2 14.3L19 20.4H17.4L15.4 15.6L9.8 15.7L8 20.4H6.4L7.2 15.4Q4.2 15.6 3 14Z" ${FI}/><path d="M3.4 12.4Q1.6 13.4 2.2 16.8" ${ST}/><circle cx="10.6" cy="3.2" r="1.6" ${FI}/><path d="M9.2 5.2H12L12.6 10.2H8.6Z" ${FI}/><path d="M6.5 7.2H23" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M23.4 7.2L20.8 5.9V8.5Z" ${FI}/>`,
  lightcavalry: `<path d="M8 22.5L9.4 16.2Q6.6 14.2 7.2 10.4Q7.8 7.4 10.4 6.4L12.4 3.8Q13.6 1.8 15.6 2.1L17.6 3.4L18.8 5.6L17.7 6.6L15.7 5.9Q15 7.6 15.9 9.1L18.9 9.8L20.4 12.4L19.3 13.4L17.8 11.6L15.5 11.5L15.9 13.4L17.7 15.4L16.6 16.4L14.2 14.6Q13 16.4 12.6 18.1L13.5 22.5H11.8L11 19L10 22.5Z" ${FI}/><path d="M7.6 12Q4.4 13 4.2 18Q5.9 15.8 7.9 15.4Z" ${FI}/>`,
  marshall: `<path d="M8 3.6Q8 1.2 10.4 1.2Q12.6 1.2 12.6 3.6V5.8H8Z" ${FI}/><path d="M9.2 1.4Q8.8 -0.4 11.2 0.2" ${ST}/><path d="M7.2 6.6H13.4L14 14.2H6.6Z" ${FI}/><path d="M7 14.2L7.6 22.5H9.8L10.4 16.4L11 22.5H13.2L13.6 14.2Z" ${FI}/><path d="M13.2 7.6L16.8 4.2L17.6 1.6" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="17.8" cy="1.8" r="1.5" ${FI}/><path d="M7.6 8.2H12.8V11.6Q12.8 14 10.2 15.4Q7.6 14 7.6 11.6Z" fill="#fff" stroke="#0006" stroke-width=".9"/><g fill="none" stroke="#0007" stroke-width=".7"><circle cx="10.2" cy="10.4" r="1"/><circle cx="9.5" cy="11.6" r="1"/><circle cx="10.9" cy="11.6" r="1"/></g>`,
  mercenary: `<path d="M12 1V12" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M9.4 4.4H14.6" ${ST}/><circle cx="12" cy="1.2" r="1" ${FI}/><path d="M10.4 11Q6 12.8 6.4 17.4Q8 20.6 12 20.6Q16 20.6 17.6 17.4Q18 12.8 13.6 11Z" ${FI}/><path d="M10 9.6H14" stroke="#fff" stroke-width="1.6"/><path d="M5.2 22.4H9.6M14.2 22.4H20M15.2 20.8H20" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
  pikeman: `<path d="M8.2 3.6Q8.2 1.4 10.4 1.4Q12.6 1.4 12.6 3.6V5.6H8.2Z" ${FI}/><path d="M7.6 6.4H13.2L14.4 13.4H7Z" ${FI}/><path d="M7.4 13.4L5.2 21.8H7.4L10 16.4L12.2 21.8H14.4L13.4 13.4Z" ${FI}/><ellipse cx="16.6" cy="11.4" rx="3.6" ry="6.2" ${FI}/><path d="M16.6 6.4V16.4" stroke="#0005" stroke-width=".9"/><path d="M1.6 13.8L20.4 6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M22.8 5L19.4 5L20.6 7.6Z" ${FI}/>`,
  royalguard: `<path d="M7 21.5V9H6V4.6H8.2V6.4H10.2V4.6H13.8V6.4H15.8V4.6H18V9H17V21.5Z" ${FI}/><path d="M10.4 21.5V17Q12 15 13.6 17V21.5Z" fill="#0006"/><rect x="11.1" y="10.4" width="1.8" height="3" rx=".8" fill="#0006"/><path d="M1.6 14.6H7M17 14.6H20.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M23.2 14.6L19.8 12.9V16.3Z" ${FI}/>`,
  scout: `<path d="M3.8 8.6Q5.2 4.6 9.2 5Q12.2 5.4 13.6 8.6L19.6 13.8L21.8 18.2L17.2 16.4Q14.2 17.6 11.6 16.2Q8.6 14.6 8.4 11L5.8 10.2Z" ${FI}/><path d="M3.8 8.6L2.2 9.8L4.4 10.1Z" ${FI}/><circle cx="7.2" cy="7.6" r=".8" fill="#0007"/><path d="M10.2 9.6Q12.6 11 13.4 14" stroke="#0006" stroke-width="1" fill="none"/><path d="M4.2 21.4L20.6 17.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M11 16.4L10.4 19.6M13.4 16.8L13.2 19" stroke="#fff" stroke-width="1.2"/>`,
  swordsman: `<path d="M19.6 1.8L21.6 2.6L10 14.2L9.2 13.4Z" ${FI}/><path d="M4.4 1.8L2.4 2.6L14 14.2L14.8 13.4Z" ${FI}/><path d="M7.2 11.8L11.4 16M16.8 11.8L12.6 16" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><path d="M9.2 13.9L5 18.1M14.8 13.9L19 18.1" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="4.4" cy="18.8" r="1.3" ${FI}/><circle cx="19.6" cy="18.8" r="1.3" ${FI}/>`,
  warriorpriest: `<circle cx="12" cy="12" r="6.6" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M9.8 1.6H14.2L13.2 9.6L22.4 9.8V14.2L13.2 14.4L14.2 22.4H9.8L10.8 14.4L1.6 14.2V9.8L10.8 9.6Z" ${FI}/><g fill="none" stroke="#0006" stroke-width=".8"><circle cx="12" cy="4.6" r="1.1"/><circle cx="12" cy="19.4" r="1.1"/><circle cx="4.6" cy="12" r="1.1"/><circle cx="19.4" cy="12" r="1.1"/></g><circle cx="12" cy="12" r="1.4" fill="#0006"/>`,
  royal: `<path d="M4 17L5 7.5L9 11.5L12 4.5L15 11.5L19 7.5L20 17Z" ${FI}/><rect x="4" y="18" width="16" height="2.6" rx="1" ${FI}/>`,
};
const coinColor = t => t === 'royal' ? '#c9a033' : UNITS[t].color;

function coinG(t, x, y, rad, ring, count, faceDown) {
  const s = rad * 1.42 / 24;
  let g = `<circle cx="${x}" cy="${y + rad * 0.08}" r="${rad}" fill="#0005"/>`;
  g += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${faceDown ? '#5a4a3a' : coinColor(t)}" stroke="${ring || '#00000066'}" stroke-width="${ring ? rad * 0.14 : 1.2}"/>`;
  g += `<circle cx="${x}" cy="${y}" r="${rad * 0.8}" fill="none" stroke="#ffffff50" stroke-width="${Math.max(1, rad * 0.05)}"/>`;
  if (!faceDown) g += `<g transform="translate(${x - 12 * s} ${y - 12 * s}) scale(${s})">${ICON[t]}</g>`;
  if (count > 1) g += `<text x="${x - rad * 0.72}" y="${y - rad * 0.5}" text-anchor="middle" font-size="${rad * 0.78}" font-weight="900" fill="#ffe14a" stroke="#000" stroke-width="${rad * 0.09}" paint-order="stroke">${count}</text>`;
  return g;
}
function coinHTML(t, size = 30, extra = '', count = 0, faceDown = false) {
  const r = size / 2 - 1;
  return `<svg class="coin" width="${size}" height="${size + 2}" viewBox="0 0 ${size} ${size + 2}" ${extra}>${coinG(t, size / 2, size / 2, r, null, count, faceDown)}</svg>`;
}
function px(k) { const [q, r] = PK(k); return [R * 1.5 * q, R * Math.sqrt(3) * (r + q / 2)]; }
function hexPts(cx, cy, s) { let o = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; o.push((cx + s * Math.cos(a)).toFixed(1) + ',' + (cy + s * Math.sin(a)).toFixed(1)); } return o.join(' '); }
function knot(x, y, r, c) {
  return `<g fill="none" stroke="${c}" stroke-width="${r * 0.16}"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}"/>` +
    [0, 60, 120].map(a => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.95}" ry="${r * 0.32}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `</g>`;
}
function markerHTML(p, n, size = 26) {
  return `<span class="mkr"><svg width="${size}" height="${size}" viewBox="-13 -13 26 26"><polygon points="${hexPts(0, 0, 12)}" fill="${COL[p]}" stroke="#e9cf8a" stroke-width="1.5"/>${knot(0, 0, 6, '#ffffffcc')}</svg><b>${n}</b></span>`;
}

// ---------- 드래프트 ----------
function makeDraft(first) {
  const order = [first, 1 - first, 1 - first, first, first, 1 - first, 1 - first, first];
  return { pool: shuffle(UNIT_IDS.slice()).slice(0, 8), order, i: 0, picks: [[], []], first, owner: {} };
}
function startDraft() {
  closeNet(); mode = 'ai'; aiToken++; aiBusy = false; endShown = false;
  draft = makeDraft(Math.random() < 0.5 ? 0 : 1);
  S = null; show('draft'); renderDraft(); draftTick();
}
function showDraft() { S = null; endShown = false; show('draft'); renderDraft(); draftTick(); }
function renderDraft() {
  const d = draft, turn = d.order[d.i];
  const left = d.i < 8 ? d.order.slice(d.i).findIndex(x => x !== turn) : 0;
  const nLeft = left === -1 ? 8 - d.i : left;
  $('#draftInfo').innerHTML = d.i >= 8 ? '<b>드래프트 완료!</b>' :
    `무작위 8종 중 각자 4종 · ${d.first === 0 ? '내가 먼저' : NAME(1) + '가 먼저'} (1-2-2-2-1) · 먼저 고른 쪽이 첫 선공<br><b>${turn === 0 ? `내 차례: ${nLeft}장 고르세요` : `${NAME(1)}가 고르는 중…`}</b>`;
  $('#draftPicks').innerHTML = [0, 1].map(p => `<div class="dp"><b style="color:${COL[p]}">${NAME(p)}</b>${d.picks[p].map(t => coinHTML(t, 30)).join('')}</div>`).join('');
  $('#draftCards').innerHTML = d.pool.map(t => {
    const u = UNITS[t], o = d.owner[t];
    return `<div class="card ${o === 0 ? 'mine' : o === 1 ? 'theirs' : d.i >= 8 ? 'out' : ''}" data-t="${t}">
      <div class="ch">${coinHTML(t, 36)}<div><b>${u.ko}</b><small>${u.en} · 코인 ${u.n}</small></div></div>
      ${u.tac ? `<p><b>전술</b> ${u.tac}</p>` : ''}${u.attr ? `<p><b>특성</b> ${u.attr}</p>` : ''}</div>`;
  }).join('');
  document.querySelectorAll('#draftCards .card').forEach(el => el.onclick = () => {
    const t = el.dataset.t; if (d.i >= 8 || d.order[d.i] !== 0 || d.owner[t] != null) return;
    takeDraft(t);
  });
}
function takeDraft(t) {
  const d = draft, who = d.order[d.i]; d.owner[t] = who; d.picks[who].push(t); d.i++;
  if (mode === 'online' && who === 0) netSend({ t: 'draft', d });
  renderDraft(); draftTick();
}
function draftTick() {
  const d = draft, tok = aiToken;
  if (d.i >= 8) {
    if (mode === 'ai' || (net && net.role === 'host')) setTimeout(() => tok === aiToken && beginGame(d.picks[0], d.picks[1], d.first), 900);
    return;
  }
  if (mode === 'ai' && d.order[d.i] === 1) setTimeout(() => tok === aiToken && takeDraft(aiDraftPick(d.pool.filter(t => d.owner[t] == null))), 600);
}

// ---------- 게임 ----------
function beginGame(mine, theirs, init) {
  aiToken++; endShown = false; S = newGame(mine, theirs, init, 'rule');
  if (mode === 'online') netSend({ t: 'state', s: S });
  show('game'); resetSel(); render(); aiTick();
}
function resetSel() { sel = { coin: null, unit: null, mode: null, cands: [], picks: 0, choice: null, moveAct: null, dest: null }; }
const options = () => S && S.phase === 'play' && S.cur === 0 ? getActions(S) : [];
const MAN = { move: 1, attack: 1, control: 1 };

function doAct(a) { resetSel(); apply(S, a); if (mode === 'online') netSend({ t: 'state', s: S }); render(); aiTick(); }

function computeView(opts) {
  const marks = {}, btns = [];
  const add = (k, type, a) => { (marks[k] = marks[k] || { type, acts: [] }).acts.push(a); };
  if (sel.mode === 'tactic') {
    const f = sel.cands[0].steps[sel.picks];
    for (const a of sel.cands) add(a[f], f === 'unit' ? 'pick' : f === 'target' ? 'tatk' : 'tmove', a);
    return { marks, btns, field: f };
  }
  if (sel.mode === 'recruit') return { marks, btns, field: 'rtype' };
  if (sel.mode === 'charge') { // 기병·창기병: 이동한 뒤 공격할 상대
    for (const a of sel.cands) add(a.target, 'atk', a);
    if (sel.moveAct) btns.push({ label: '공격 안 함', cls: 'fd', act: sel.moveAct });
    return { marks, btns, field: null, charge: true };
  }
  if (sel.unit) {
    for (const a of opts) {
      if (a.from !== sel.unit) continue;
      if (sel.coin && a.coin && a.coin !== sel.coin) continue;
      if (a.kind === 'move') add(a.to, 'move', a);
      if (a.kind === 'attack') add(a.target, 'atk', a);
    }
    const ctl = opts.find(a => a.from === sel.unit && a.kind === 'control' && (!sel.coin || !a.coin || a.coin === sel.coin));
    if (ctl) add(sel.unit, 'ctl', ctl); // 자기 칸을 누르면 점령
    const tac = opts.filter(a => a.kind === 'tactic' && a.from === sel.unit);
    for (const a of tac) {
      if (a.tt === 'cavalry' || a.tt === 'lancer') { add(a.to, 'move', a); continue; } // 이동 칸(하양)에 합쳐서 표시
      const f = a.steps[1]; if (f && f !== 'unit') add(a[f], f === 'target' ? 'tatk' : 'tmove', a);
    }
    // 고를 칸이 없는 전술(보병)과 아군을 고르는 전술(사령관·기수)은 버튼으로: 아군 말을 누르면 그 말을 선택하도록
    const noMap = tac.filter(a => !a.steps[1] || a.steps[1] === 'unit');
    if (noMap.length) btns.push({ label: '전술', cls: 'tac', tactic: noMap });
  }
  if (sel.coin) {
    for (const a of opts) if (a.coin === sel.coin && a.kind === 'deploy') add(a.to, 'dep', a);
    if (!sel.unit) for (const a of opts) if (a.coin === sel.coin && a.kind === 'bolster') add(a.unit, 'bol', a);
    const rec = opts.filter(a => a.coin === sel.coin && a.kind === 'recruit');
    if (rec.length) btns.push({ label: '징집', cls: 'fd', recruit: rec });
    const ini = opts.find(a => a.coin === sel.coin && a.kind === 'initiative');
    if (ini) btns.push({ label: '선공 가져오기', cls: 'fd', act: ini });
    const pas = opts.find(a => a.coin === sel.coin && a.kind === 'pass');
    if (pas) btns.push({ label: '패스', cls: 'fd', act: pas });
  }
  const skip = opts.find(a => a.kind === 'skip');
  if (skip) btns.push({ label: '건너뛰기', cls: 'fd', act: skip });
  return { marks, btns, field: null };
}

function selectableUnits(opts) {
  const set = new Set();
  for (const a of opts) {
    if (sel.coin && a.coin && a.coin !== sel.coin && !(a.kind === 'tactic' && a.coin === 'royal')) continue;
    if (a.from && (MAN[a.kind] || a.kind === 'tactic')) set.add(a.from);
  }
  return set;
}

function onHex(k) {
  if (!S || S.cur !== 0 || S.phase !== 'play') return;
  const opts = options(), v = computeView(opts), m = v.marks[k];
  if (m) {
    if (v.field) { sel.cands = sel.cands.filter(a => a[v.field] === k); sel.picks++; advanceSteps(); return; }
    if (v.charge) { doAct(m.acts[0]); return; }
    const charge = m.acts.filter(a => a.kind === 'tactic' && (a.tt === 'cavalry' || a.tt === 'lancer'));
    if (charge.length) { sel.mode = 'charge'; sel.cands = charge; sel.moveAct = m.acts.find(a => a.kind === 'move') || null; sel.dest = k; render(); return; }
    const kinds = [...new Set(m.acts.map(a => a.kind))];
    if (kinds.length > 1) { sel.choice = m.acts; render(); return; }
    pickActs(m.acts); return;
  }
  if (sel.mode) return;
  const pend = S.pending[0];
  if (selectableUnits(opts).has(k) || (sel.coin && selectableUnits(Object.assign([], opts)).size === 0 && false)) {
    const u = S.cells[k].unit;
    let coin = null;
    if (!pend || pend.k === 'bonus') {
      coin = pend ? pend.coin : (opts.some(a => a.coin === u.t) ? u.t : 'royal');
    }
    sel = { coin, unit: k, mode: null, cands: [], picks: 0, choice: null };
  } else {
    // 같은 코인으로 다른 말을 고를 수 있게, 코인 선택을 풀고 다시 확인
    const loose = (() => { const keep = sel.coin; sel.coin = null; const s2 = selectableUnits(opts); sel.coin = keep; return s2; })();
    if (loose.has(k) && (!pend || pend.k === 'bonus') && !(pend && pend.k === 'bonus')) {
      const u = S.cells[k].unit;
      sel = { coin: opts.some(a => a.coin === u.t) ? u.t : 'royal', unit: k, mode: null, cands: [], picks: 0, choice: null };
    } else { const kc = pend && pend.k === 'bonus' ? pend.coin : null; resetSel(); sel.coin = kc; }
  }
  render();
}
function pickActs(acts) {
  if (acts[0].kind === 'tactic' && acts[0].steps.length > 2) { sel.mode = 'tactic'; sel.cands = acts; sel.picks = 2; sel.choice = null; advanceSteps(); return; }
  doAct(acts[0]);
}
function advanceSteps() {
  while (true) {
    const steps = sel.cands[0].steps;
    if (sel.picks >= steps.length) { doAct(sel.cands[0]); return; }
    const f = steps[sel.picks], vals = [...new Set(sel.cands.map(a => a[f]))];
    if (vals.length === 1 && (f === 'from' || sel.picks >= 2)) { sel.picks++; continue; }
    break;
  }
  render();
}
function onCoin(c) {
  if (!S || S.cur !== 0 || S.phase !== 'play') return;
  const pend = S.pending[0];
  if (pend && pend.k !== 'bonus') return;
  if (pend && c !== pend.coin) return;
  const opts = options(); if (!opts.some(a => a.coin === c)) return;
  if (sel.coin === c && !pend) { resetSel(); render(); return; }
  resetSel(); sel.coin = c; // 코인 선택 = 배치·강화·뒷면 행동, 말 이동/공격은 보드에서 말을 눌러서
  render();
}
function onBtn(b) {
  if (b.act) return doAct(b.act);
  if (b.tactic) { sel.mode = 'tactic'; sel.cands = b.tactic; sel.picks = 1; advanceSteps(); return; }
  if (b.recruit) { sel.mode = 'recruit'; sel.cands = b.recruit; render(); }
}

function pendingPrompt() {
  const pd = S.pending[0]; if (!pd) return '';
  if (pd.k === 'sword') return '검사: 공격 후 1칸 이동할 수 있어요';
  if (pd.k === 'bers') return '광전사: 코인 1개를 버리고 한 번 더 기동할 수 있어요';
  if (pd.k === 'free') return pd.src === 'mercenary' ? '용병: 무료로 기동 1회' : '보병: 각 보병이 기동 1회씩';
  if (pd.k === 'bonus') return `전투사제: 뽑은 ${cname(pd.coin)}을(를) 바로 사용하세요`;
  return '';
}

function render() {
  if (!S) return;
  const opts = options(), pend = S.cur === 0 && S.pending.length ? S.pending[0] : null;
  if (pend && pend.k === 'bonus' && !sel.coin) sel.coin = pend.coin;
  if (pend && pend.k !== 'bonus' && !sel.unit && !sel.mode) {
    const fr = [...new Set(opts.filter(a => a.from).map(a => a.from))];
    if (fr.length === 1) sel.unit = fr[0];
  }
  const live = S.cur === 0 && S.phase === 'play';
  const v = live ? computeView(opts) : { marks: {}, btns: [], field: null };
  const selectable = live && !sel.mode ? selectableUnits(opts) : new Set();

  // ---- 보드 ----
  const xs = ALLKEYS.map(k => px(k)[0]), ys = ALLKEYS.map(k => px(k)[1]);
  const pad = 14, x0 = Math.min(...xs) - R - pad, y0 = Math.min(...ys) - R - pad, bw = Math.max(...xs) - x0 + R + pad, bh = Math.max(...ys) - y0 + R + pad;
  let g = `<defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a06b37"/><stop offset=".5" stop-color="#83542a"/><stop offset="1" stop-color="#6a401d"/></linearGradient>
    <radialGradient id="cell" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#f8edd2"/><stop offset="1" stop-color="#e8d5ab"/></radialGradient>
    <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ff9f1c"/></marker></defs>`;
  g += `<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" rx="16" fill="url(#wood)"/>`;
  g += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${bw - 12}" height="${bh - 12}" rx="12" fill="none" stroke="#d9b36c" stroke-width="2"/>`;
  for (const k of ALLKEYS) {
    const [x, y] = px(k), c = S.cells[k];
    g += `<polygon points="${hexPts(x, y, R - 1.2)}" fill="url(#cell)" stroke="#b89a66" stroke-width="1.2"/>`;
    if (c.loc) {
      if (c.ctrl >= 0) g += `<polygon points="${hexPts(x, y, R * 0.86)}" fill="${COL[c.ctrl]}" stroke="#e9cf8a" stroke-width="2"/>` + knot(x, y, R * 0.42, '#ffffffbb');
      else g += knot(x, y, R * 0.62, '#5f8f4e');
    }
  }
  const L = S.last && S.last.p === 1 ? S.last : null;
  if (L) {
    for (const k of L.keys) { const [x, y] = px(k); g += `<polygon points="${hexPts(x, y, R - 2)}" fill="#ff9f1c22" stroke="#ff9f1c" stroke-width="2.5"/>`; }
    if (L.from && L.to) { const [ax, ay] = px(L.from), [bx, by] = px(L.to); g += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round" opacity=".85" marker-end="url(#ah)"/>`; }
  }
  for (const k of ALLKEYS) {
    const c = S.cells[k]; if (!c.unit) continue;
    const [x, y] = px(k);
    if (sel.unit === k) g += `<circle cx="${x}" cy="${y}" r="${R * 0.88}" fill="#ffd54a66" stroke="#ffd54a" stroke-width="3"/>`;
    else if (selectable.has(k)) g += `<circle class="pulse" cx="${x}" cy="${y}" r="${R * 0.84}" fill="none" stroke="#ffd54a" stroke-width="2.5"/>`;
    g += coinG(c.unit.t, x, y, R * 0.68, COL[c.unit.o], c.unit.c);
  }
  if (sel.mode === 'charge' && sel.unit && sel.dest) {
    const [ax, ay] = px(sel.unit), [bx, by] = px(sel.dest), cu = S.cells[sel.unit].unit;
    g += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round"/>`;
    g += `<g opacity=".6">${coinG(cu.t, bx, by, R * 0.62, COL[0], 0)}</g>`;
  }
  for (const k in v.marks) {
    const [x, y] = px(k), t = v.marks[k].type;
    if (t === 'move' || t === 'tmove') g += `<circle class="pulse" cx="${x}" cy="${y}" r="${R * 0.3}" fill="${t === 'move' ? '#ffffff' : '#8e5bd6'}" stroke="${t === 'move' ? '#3a3a3a' : '#fff'}" stroke-width="2.5"/>`;
    else if (t === 'dep') g += `<circle cx="${x}" cy="${y}" r="${R * 0.42}" fill="#2f6fc4dd" stroke="#fff" stroke-width="2.5"/><path d="M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (t === 'atk' || t === 'tatk') {
      const col = t === 'atk' ? '#e53935' : '#8e5bd6';
      g += `<g class="pulse"><circle cx="${x}" cy="${y}" r="${R * 0.84}" fill="${col}33" stroke="${col}" stroke-width="3.5"/><path d="M${x - R} ${y}H${x - R * 0.62}M${x + R} ${y}H${x + R * 0.62}M${x} ${y - R}V${y - R * 0.62}M${x} ${y + R}V${y + R * 0.62}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/></g>`;
    } else if (t === 'ctl') {
      g += `<g class="pulse"><circle cx="${x + R * 0.55}" cy="${y - R * 0.55}" r="10" fill="#3a8a46" stroke="#fff" stroke-width="2"/><path d="M${x + R * 0.55 - 3.5} ${y - R * 0.55 + 6}V${y - R * 0.55 - 6}L${x + R * 0.55 + 5} ${y - R * 0.55 - 3}L${x + R * 0.55 - 3.5} ${y - R * 0.55}" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></g>`;
    } else if (t === 'bol') {
      g += `<circle class="pulse" cx="${x}" cy="${y}" r="${R * 0.86}" fill="none" stroke="#2f6fc4" stroke-width="3.5"/><circle cx="${x + R * 0.55}" cy="${y - R * 0.55}" r="10" fill="#2f6fc4" stroke="#fff" stroke-width="2"/><path d="M${x + R * 0.55 - 5} ${y - R * 0.55}H${x + R * 0.55 + 5}M${x + R * 0.55} ${y - R * 0.55 - 5}V${y - R * 0.55 + 5}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (t === 'pick') g += `<circle class="pulse" cx="${x}" cy="${y}" r="${R * 0.86}" fill="#8e5bd633" stroke="#8e5bd6" stroke-width="3.5"/>`;
  }
  for (const k of ALLKEYS) { const [x, y] = px(k); g += `<polygon points="${hexPts(x, y, R - 1)}" fill="transparent" data-k="${k}"/>`; }
  const b = $('#board');
  b.setAttribute('viewBox', `${x0} ${y0} ${bw} ${bh}`);
  b.innerHTML = g;
  b.querySelectorAll('[data-k]').forEach(el => el.onclick = () => onHex(el.dataset.k));

  // ---- 패널 ----
  $('#round').textContent = `${S.round}라운드`;
  $('#opp').innerHTML = panelHTML(1);
  $('#me').innerHTML = panelHTML(0);
  document.querySelectorAll('[data-ut]').forEach(el => el.onclick = () => showUnit(el.dataset.ut));

  const pendNB = pend && pend.k !== 'bonus';
  $('#hand').innerHTML = S.P[0].hand.map(c => {
    const ok = live && !pendNB && opts.some(a => a.coin === c) && (!pend || c === pend.coin);
    return `<span class="hc ${sel.coin === c ? 'sel' : ''} ${ok ? '' : 'dim'}" data-c="${c}">${coinHTML(c, 58)}</span>`;
  }).join('') || '<span class="muted">손에 코인 없음</span>';
  document.querySelectorAll('#hand .hc').forEach(el => el.onclick = () => onCoin(el.dataset.c));

  let prompt = '', btnH = '';
  if (S.phase === 'over') {
    prompt = S.winner === 0 ? '🏆 승리! 거점 6곳을 모두 차지했어요.' : S.winner === 1 ? `${NAME(1)}가 이겼어요.` : '무승부';
    btnH = `<button class="pri" data-x="new">처음으로</button>`;
  } else if (S.cur !== 0) prompt = mode === 'online' ? (net && net.st === 'left' ? '상대가 나갔어요' : '상대 차례예요…') : 'AI가 생각하는 중…';
  else {
    const pp = pendingPrompt();
    if (sel.choice) {
      prompt = '어떤 행동을 할까요?';
      const ks = [...new Set(sel.choice.map(a => a.kind))];
      btnH = ks.map(k => `<button class="${k === 'tactic' ? 'tac' : 'pri'}" data-ch="${k}">${k === 'tactic' ? `전술 (${UNITS[sel.choice.find(a => a.kind === k).tt].ko})` : { deploy: '배치', move: '이동', attack: '공격' }[k]}</button>`).join('');
    } else if (sel.mode === 'recruit') {
      prompt = '징집할 유닛을 고르세요 (버림 더미로 들어가요)';
      btnH = sel.cands.map((a, i) => `<button class="rc" data-rc="${i}">${coinHTML(a.rtype, 28)}<span>${UNITS[a.rtype].ko}<small>보급 ${S.P[0].supply[a.rtype]}</small></span></button>`).join('');
    } else if (sel.mode === 'charge') {
      const tt = sel.cands[0].tt;
      prompt = `${UNITS[tt].ko}: 이동한 뒤 공격할 상대(빨강)를 고르세요` + (sel.moveAct ? ' · 안 치려면 "공격 안 함"' : ' · 2칸 돌격은 공격까지 해야 해요');
    } else if (sel.mode === 'tactic') {
      const f = v.field, tt = sel.cands[0].tt;
      prompt = `${UNITS[tt].ko} 전술: ` + ({ to: '공격 전에 도착할 칸을 고르세요', target: '공격할 상대를 고르세요', unit: '대상 아군을 고르세요' }[f] || '');
    } else if (sel.unit) {
      const u = S.cells[sel.unit].unit;
      const ms = Object.values(v.marks), hasM = ms.some(m => m.type === 'move'), hasA = ms.some(m => m.type === 'atk'), hasT = ms.some(m => m.type === 'tatk' || m.type === 'tmove' || m.type === 'pick'), hasC = ms.some(m => m.type === 'ctl');
      prompt = pp || `${UNITS[u.t].ko}: ` + ([hasM && '하양 = 이동', hasA && '빨강 = 공격', hasT && '보라 = 전술', hasC && '자기 칸 = 점령'].filter(Boolean).join(' · ') || '아래에서 행동을 고르세요');
    } else if (sel.coin) {
      const ms = Object.values(v.marks), dep = ms.some(m => m.type === 'dep'), bol = ms.some(m => m.type === 'bol');
      prompt = pp || `${cname(sel.coin)}: ` + [dep && '+ 칸에 배치', bol && '+ 붙은 말에 강화'].filter(Boolean).join(' · ') + ((dep || bol) ? ', 또는 ' : '') + '아래 버튼';
    } else prompt = pp || '말을 누르거나 손의 코인을 고르세요';
    btnH += v.btns.map((bt, i) => `<button class="${bt.cls}" data-b="${i}">${bt.label}</button>`).join('');
    const canCancel = sel.mode || sel.choice || ((sel.unit || sel.coin) && !(pend && pend.k !== 'bonus'));
    if (canCancel) btnH += `<button class="ghost" data-x="cancel">취소</button>`;
  }
  $('#prompt').textContent = prompt;
  $('#actions').innerHTML = btnH;
  document.querySelectorAll('#actions [data-b]').forEach(el => el.onclick = () => onBtn(v.btns[+el.dataset.b]));
  document.querySelectorAll('#actions [data-rc]').forEach(el => el.onclick = () => doAct(sel.cands[+el.dataset.rc]));
  document.querySelectorAll('#actions [data-ch]').forEach(el => el.onclick = () => pickActs(sel.choice.filter(a => a.kind === el.dataset.ch)));
  document.querySelectorAll('#actions [data-x]').forEach(el => el.onclick = () => {
    if (el.dataset.x === 'new') return goHome();
    const kc = pend && pend.k === 'bonus' ? pend.coin : null; resetSel(); sel.coin = kc; render();
  });
  $('#log').innerHTML = S.log.slice(-5).reverse().map((l, i) => `<div class="${i ? 'old' : ''}">${fmtLog(l)}</div>`).join('');
  if (S.phase === 'over') setTimeout(showEnd, 300);
}

function countBy(arr) { const m = {}; for (const c of arr) m[c] = (m[c] || 0) + 1; return m; }
function minus(a, b) { const r = a.slice(); for (const x of b) { const i = r.indexOf(x); if (i >= 0) r.splice(i, 1); } return r; }
const ORDER = p => [...S.P[p].types, 'royal'];
function coinRow(cnt, p, size = 22) {
  return ORDER(p).filter(t => cnt[t]).map(t => `<span class="cc">${coinHTML(t, size)}<b>×${cnt[t]}</b></span>`).join('') || '<span class="muted">없음</span>';
}
function panelHTML(p) {
  const P = S.P[p], left = 6 - ctrlCount(S, p), dn = P.dn || [];
  const sup = P.types.map(t => `<span class="sup" data-ut="${t}">${coinHTML(t, 32)}<b>${P.supply[t]}</b></span>`).join('');
  const hand = p === 1 ? `<span class="ah">${Array.from({ length: P.hand.length }, () => coinHTML('royal', 20, '', 0, true)).join('')}</span>` : '';
  // 버림 더미: 앞면 코인은 보이고, 뒷면(징집·패스·선공)은 개수만
  const up = minus(P.disc, dn);
  const discRow = up.map(c => coinHTML(c, 22)).join('') + Array.from({ length: dn.length }, () => coinHTML('royal', 22, '', 0, true)).join('');
  // 나: 가방 구성 그대로 / 상대: 가방·손·뒷면 버림 어딘가에 있는 코인(추론 가능한 정보)
  const pool = p === 0 ? P.bag : P.bag.concat(P.hand, dn);
  const poolLabel = p === 0 ? `가방 속 ${P.bag.length}개` : `가방·손 후보 ${pool.length}개 <small>(가방 ${P.bag.length} · 손 ${P.hand.length}${dn.length ? ' · 뒷면 버림 ' + dn.length : ''})</small>`;
  return `<div class="pt"><span class="pn" style="background:${COL[p]}">${NAME(p)}</span>${S.init === p ? '<span class="initb">선공</span>' : ''}${S.cur === p && S.phase === 'play' ? '<span class="turn">차례</span>' : ''}${hand}</div>
    <div class="pr"><div class="sups">${sup}</div>
    <div class="res"><span class="rs" title="가방">${bagSVG()}<b>${P.bag.length}</b></span><span class="rs" title="버림 더미">${discSVG()}<b>${P.disc.length}</b></span>${markerHTML(p, left)}</div></div>
    <div class="info"><div class="il">${poolLabel}</div><div class="irow">${p === 0 && !P.bag.length ? '<span class="muted">비었어요 · 다음에 뽑을 때 버림 더미를 섞어 채워요</span>' : coinRow(countBy(pool), p)}</div>
    <div class="il">버림 더미 ${P.disc.length}개</div><div class="irow">${discRow || '<span class="muted">비어 있음</span>'}</div>
    ${(P.dead || []).length ? `<div class="il">제거됨 ${P.dead.length}개</div><div class="irow dead">${coinRow(countBy(P.dead), p)}</div>` : ''}</div>`;
}
const bagSVG = () => `<svg width="22" height="24" viewBox="0 0 22 24"><path d="M7 6Q2 13 3.5 19Q11 24 18.5 19Q20 13 15 6Z" fill="#4f7a3a" stroke="#2c4a1f"/><path d="M7 6L8.5 2.5H13.5L15 6" fill="#4f7a3a" stroke="#2c4a1f"/><path d="M6.5 6.5H15.5" stroke="#c9a46a" stroke-width="1.6"/></svg>`;
const discSVG = () => `<svg width="22" height="24" viewBox="0 0 22 24"><ellipse cx="11" cy="17" rx="8" ry="3.5" fill="#6d5a45"/><ellipse cx="11" cy="14" rx="8" ry="3.5" fill="#8a745a"/><ellipse cx="11" cy="11" rx="8" ry="3.5" fill="#a58c6c" stroke="#5a4a3a"/></svg>`;

function getWorker() {
  if (worker !== null) return worker;
  try {
    const src = $('#engine').textContent + '\nonmessage = e => { setBoard(e.data.mode); postMessage({ a: aiDeep(e.data.S) }); };';
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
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
  if (mode !== 'ai' || aiBusy || !S || S.phase !== 'play' || S.cur !== 1) return;
  aiBusy = true;
  const tok = aiToken, t0 = Date.now();
  const go = a => setTimeout(() => aiDone(tok, a), Math.max(0, 650 - (Date.now() - t0)));
  const w = getWorker();
  if (w) { w.onmessage = e => go(e.data.a); w.postMessage({ S, mode: S.mode }); }
  else setTimeout(() => go(aiDeep(S)), 30);
}

function modal(html) { $('#modal').innerHTML = `<div class="mbox">${html}<button class="pri" data-close>닫기</button></div>`; $('#modal').classList.remove('hidden'); $('#modal [data-close]').onclick = closeModal; }
function closeModal() { $('#modal').classList.add('hidden'); }
function showUnit(t) {
  const u = UNITS[t];
  modal(`<div class="ch">${coinHTML(t, 44)}<div><b>${u.ko}</b><small>${u.en} · 코인 ${u.n}</small></div></div>
    ${u.tac ? `<p><b>전술</b> ${u.tac}</p>` : '<p class="muted">전술 없음</p>'}${u.attr ? `<p><b>특성</b> ${u.attr}</p>` : ''}`);
}
let endShown = false;
function showEnd() {
  if (endShown || !S || S.phase !== 'over') return; endShown = true;
  modal(`<h3>${S.winner === 0 ? '🏆 승리!' : S.winner === 1 ? '패배' : '무승부'}</h3><p>${S.round}라운드 · 거점 ${ctrlCount(S, 0)} : ${ctrlCount(S, 1)}</p>
    <button class="pri" id="again">${mode === 'online' ? '다시 매칭' : '새 게임 (AI)'}</button>`);
  $('#again').onclick = () => { closeModal(); mode === 'online' ? findMatch() : startDraft(); };
}
function showRules() {
  modal(`<h3>조작법</h3>
  <p><b>말 누르기</b> 하얀 점 = 이동, 빨간 표적 = 공격, 보라 = 전술. 기병·창기병은 하얀 점으로 이동한 뒤 칠 상대를 고르거나 "공격 안 함". 사령관·기수·보병 전술은 아래 버튼. 그 말의 코인이 손에 있어야 해요.</p>
  <p><b>손의 코인 누르기</b> 파란 + 칸에 배치, + 붙은 내 말을 누르면 강화, 또는 징집·선공 가져오기·패스.</p><p><b>점령</b> 거점 위의 내 말을 누른 뒤, 깃발이 뜬 그 말(자기 칸)을 한 번 더 누르면 점령.</p>
  <p><b>패널</b> 유닛 코인 옆 숫자 = 보급처 남은 수 · 가방 · 버림 더미 · 육각 표지 = 남은 거점 표지(0이 되면 승리). 유닛 코인을 누르면 능력이 나와요.</p>
  <p><b>주황 화살표</b> 상대(AI)가 방금 한 행동이에요.</p>
  <h3>규칙 요약</h3>
  <p>각 라운드 가방에서 3개를 뽑고, 선공부터 번갈아 1개씩 씁니다. 배치는 내 거점 빈칸에만, 같은 유닛은 1개만(보병은 2개). 공격받은 코인은 게임에서 빠지고, 마지막 코인이면 유닛이 사라져요.</p>
  <p>징집·패스·선공 가져오기는 아무 코인이나 뒷면으로 버려서 해요. 왕실 코인은 이 세 가지와 근위병 전술에만 쓸 수 있어요. 선공은 라운드당 한 번만 넘어가요.</p>`);
}

document.addEventListener('DOMContentLoaded', () => {
  $('#btnRules').onclick = showRules;
  $('#btnNew').onclick = goHome;
  $('#btnAi').onclick = startDraft;
  $('#btnMatch').onclick = findMatch;
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  goHome();
});

// ---------- 온라인 1:1 빠른 매칭 (Supabase Realtime: 대기실 presence + 방 broadcast) ----------
// 각자 '나 = 0번'인 시점으로 상태를 들고 있고, 행동한 쪽이 전체 상태를 보내면 받는 쪽이 뒤집어서(진영 교환 + 보드 180도 회전) 씁니다.
const SB_URL = 'https://jftjdzrhuxvqbxsnuxky.supabase.co', SB_KEY = 'sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd';
const CID = Math.random().toString(36).slice(2, 10);
let sb = null, lobby = null, room = null, net = null, helloT = null, matchT = null;
function loadSb() {
  if (sb) return Promise.resolve(sb);
  if (window.__WC_SB) { sb = window.__WC_SB(); return Promise.resolve(sb); } // 테스트용 훅
  return new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
    sc.onload = () => { try { sb = window.supabase.createClient(SB_URL, SB_KEY); ok(sb); } catch (e) { no(e); } };
    sc.onerror = () => no(new Error('load')); document.head.appendChild(sc);
  });
}
const netSend = m => { try { room && room.send({ type: 'broadcast', event: 'm', payload: { ...m, from: CID } }); } catch (e) {} };
const flipKey = k => { const [q, r] = PK(k); return K(0 - q || 0, 0 - r || 0); };
const flipLog = l => l.replace(/\{P([01])\}/g, (m, d) => '{P' + (1 - d) + '}');
function flipState(s) {
  const cells = {};
  for (const k in s.cells) { const c = s.cells[k]; cells[flipKey(k)] = { loc: c.loc, ctrl: c.ctrl < 0 ? c.ctrl : 1 - c.ctrl, unit: c.unit ? { ...c.unit, o: 1 - c.unit.o } : null }; }
  const fk = k => k ? flipKey(k) : k;
  return { ...s, cells, P: [s.P[1], s.P[0]], init: 1 - s.init, cur: 1 - s.cur,
    winner: s.winner === 0 || s.winner === 1 ? 1 - s.winner : s.winner,
    last: s.last ? { ...s.last, p: 1 - s.last.p, from: fk(s.last.from), to: fk(s.last.to), target: fk(s.last.target), unit: fk(s.last.unit), keys: s.last.keys.map(flipKey) } : null,
    log: s.log.map(flipLog) };
}
function flipDraft(d) {
  const owner = {}; for (const t in d.owner) owner[t] = 1 - d.owner[t];
  return { ...d, order: d.order.map(x => 1 - x), picks: [d.picks[1], d.picks[0]], first: 1 - d.first, owner };
}
function goHome() { closeNet(); mode = 'ai'; aiToken++; S = null; draft = null; closeModal(); show('home'); }
async function findMatch() {
  closeNet(); mode = 'online'; aiToken++; S = null; draft = null;
  net = { st: 'searching', t0: Date.now(), wait: 1 }; show('lobby'); paintLobby();
  try { await loadSb(); } catch (e) { return netFail('온라인 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요'); }
  if (!net || net.st !== 'searching') return;
  lobby = sb.channel('warchest:lobby', { config: { broadcast: { self: false }, presence: { key: CID, enabled: true } } });
  lobby.on('presence', { event: 'sync' }, onLobby);
  lobby.on('broadcast', { event: 'match' }, ({ payload: m }) => { if (net && net.st === 'searching' && m.members.includes(CID)) startGroup(m.members); });
  lobby.subscribe(s => { if (s === 'SUBSCRIBED') lobby.track({ t: net.t0 }); else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') netFail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요'); });
}
function onLobby() {
  if (!net || net.st !== 'searching' || !lobby) return;
  const list = Object.entries(lobby.presenceState()).map(([k, v]) => ({ k, t: Math.min(...v.map(x => x.t || 0)), busy: v.some(x => x.busy) }))
    .filter(x => !x.busy).sort((a, b) => a.t - b.t || (a.k < b.k ? -1 : 1));
  net.wait = list.length;
  if (list.length >= 2 && list[0].k === CID) {
    const members = [list[0].k, list[1].k];
    try { lobby.send({ type: 'broadcast', event: 'match', payload: { members } }); } catch (e) {}
    startGroup(members); return;
  }
  paintLobby();
}
function startGroup(members) {
  net.members = members; net.role = members[0] === CID ? 'host' : 'guest'; net.opp = members.find(x => x !== CID); net.st = 'joining';
  try { lobby.track({ t: net.t0, busy: 1 }); } catch (e) {}
  joinRoom('m-' + members.join('-'));
  matchT = setTimeout(() => { if (net && net.st === 'joining') findMatch(); }, 12000);
  paintLobby();
}
function joinRoom(name) {
  room = sb.channel('warchest:' + name, { config: { broadcast: { self: false }, presence: { key: CID, enabled: true } } });
  room.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
  room.on('presence', { event: 'leave' }, ({ key }) => { if (net && key === net.opp) oppLeft(); });
  room.subscribe(s => {
    if (s === 'SUBSCRIBED') {
      room.track({ t: Date.now() });
      if (net && net.role === 'guest') {
        let n = 0; netSend({ t: 'hello' });
        helloT = setInterval(() => { if (!net || net.st !== 'joining' || ++n > 10) { clearInterval(helloT); return; } netSend({ t: 'hello' }); }, 1000);
      }
    } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') netFail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요');
  });
}
function connected() { net.st = 'connected'; clearInterval(helloT); clearTimeout(matchT); leaveLobby(); }
function onMsg(m) {
  if (!net || m.from !== net.opp) return;
  if (m.t === 'hello' && net.role === 'host') {
    if (net.st === 'joining') { connected(); draft = makeDraft(Math.random() < 0.5 ? 0 : 1); netSend({ t: 'draft', d: draft }); showDraft(); }
    else if (S) netSend({ t: 'state', s: S }); else if (draft) netSend({ t: 'draft', d: draft });
    return;
  }
  if (m.t === 'draft') { if (net.st === 'joining') connected(); draft = flipDraft(m.d); showDraft(); return; }
  if (m.t === 'state') {
    if (net.st === 'joining') connected();
    const fresh = !S; S = flipState(m.s); if (fresh) endShown = false;
    resetSel(); show('game'); render(); return;
  }
  if (m.t === 'bye') oppLeft();
}
function oppLeft() {
  if (!net || net.st === 'left') return;
  const playing = S && S.phase === 'play';
  net.st = 'left';
  if (playing || (!S && draft)) modal(`<h3>상대가 나갔어요</h3><p>연결이 끊겼어요.</p><button class="pri" id="rem">다시 매칭</button>`), $('#rem').onclick = () => { closeModal(); findMatch(); };
  if (S) render();
}
function netFail(msg) { closeNet(); mode = 'online'; net = { st: 'error', err: msg }; show('lobby'); paintLobby(); }
function leaveLobby() { if (lobby) { try { lobby.untrack(); sb.removeChannel(lobby); } catch (e) {} lobby = null; } }
function closeNet() {
  clearInterval(helloT); clearTimeout(matchT);
  if (room) { try { if (net && net.st === 'connected') netSend({ t: 'bye' }); room.untrack(); sb.removeChannel(room); } catch (e) {} room = null; }
  leaveLobby(); net = null;
}
function paintLobby() {
  if (!net) return;
  let h = '';
  if (net.st === 'error') h = `<p class="err">${net.err}</p>`;
  else if (net.st === 'searching') h = `<p class="wait"><i></i>상대를 찾는 중 <b id="qSec">0초</b></p><p class="muted">지금 대기 ${Math.max(1, net.wait)}명 · 먼저 온 순서대로 연결해요</p>`;
  else h = `<p class="wait"><i></i>상대와 연결하는 중</p>`;
  $('#lobbyBody').innerHTML = h + `<button class="ghostb" id="lobbyCancel">${net.st === 'error' ? '돌아가기' : '취소'}</button>`;
  $('#lobbyCancel').onclick = goHome;
}
setInterval(() => { const e = document.getElementById('qSec'); if (e && net && net.t0) e.textContent = Math.floor((Date.now() - net.t0) / 1000) + '초'; }, 250);
window.addEventListener('pagehide', () => { if (net && net.st === 'connected') netSend({ t: 'bye' }); });
