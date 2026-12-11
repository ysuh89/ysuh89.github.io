// ===== War Chest engine (2-player, base game) =====
const DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const K = (q, r) => q + ',' + r;
const PK = k => k.split(',').map(Number);
// 보드: 'wide' = BGA처럼 47칸(거점 14) / 'rule' = 룰북 2인용 37칸(거점 10)
let BOARD = 'rule';
const inBoard = (q, r) => Math.abs(r) <= 3 && Math.abs(q + r) <= 3 && Math.abs(q) <= (BOARD === 'wide' ? 5 : 3);
const ALLKEYS = [], NB = {}, STEP = {}, LOCS = [], DT = {};
const LOC_IN = [[1,2],[-2,3],[-1,-2],[2,-3],[2,0],[-2,0],[-1,1],[1,-1],[-3,2],[3,-2]], LOC_OUT = [[-4,1],[4,-1],[-5,3],[5,-3]];
function setBoard(mode) {
  BOARD = mode;
  ALLKEYS.length = 0; LOCS.length = 0;
  for (let q = -5; q <= 5; q++) for (let r = -3; r <= 3; r++) if (inBoard(q, r)) ALLKEYS.push(K(q, r));
  for (const k in NB) { delete NB[k]; delete STEP[k]; }
  for (const k of ALLKEYS) {
    const [q, r] = PK(k);
    STEP[k] = DIRS.map(([dq, dr]) => inBoard(q + dq, r + dr) ? K(q + dq, r + dr) : null);
    NB[k] = STEP[k].filter(Boolean);
  }
  for (const [q, r] of LOC_IN.concat(mode === 'wide' ? LOC_OUT : [])) LOCS.push(K(q, r));
  for (const k in DT) delete DT[k];
  for (const a of ALLKEYS) { const [q1, r1] = PK(a); DT[a] = {}; for (const b of ALLKEYS) { const [q2, r2] = PK(b); const dq = q1 - q2, dr = r1 - r2; DT[a][b] = (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; } }
}
setBoard('rule');
function dist(a, b) { return DT[a][b]; }
const START = [[K(1,2), K(-2,3)], [K(-1,-2), K(2,-3)]];

const UNITS = {
  archer: { n:4, ko:'궁수', ab:'궁수', en:'Archer', color:'#5fae96', tac:'2칸 떨어진 유닛을 공격합니다. 사이 칸에 유닛이 있어도 됩니다.', attr:'제약: 전술로만 공격할 수 있습니다.' },
  berserker: { n:5, ko:'광전사', ab:'광전', en:'Berserker', color:'#3a8a58', attr:'기동한 뒤, 이 유닛의 코인 1개를 제거해 다시 기동할 수 있습니다. 여러 번 할 수 있지만 마지막 코인은 제거할 수 없습니다.' },
  cavalry: { n:4, ko:'기병', ab:'기병', en:'Cavalry', color:'#d6803f', tac:'이동한 뒤 공격합니다.' },
  crossbowman: { n:5, ko:'석궁병', ab:'석궁', en:'Crossbowman', color:'#9b5866', tac:'직선으로 2칸 떨어진 유닛을 공격합니다. 사이 칸에 유닛이 있으면 안 됩니다.' },
  ensign: { n:5, ko:'기수', ab:'기수', en:'Ensign', color:'#b5bc55', tac:'기수로부터 2칸 이내의 아군 유닛 하나를 골라, 기수로부터 2칸 이내의 칸으로 일반 이동시킵니다.' },
  footman: { n:5, ko:'보병', ab:'보병', en:'Footman', color:'#0f8f96', tac:'보드 위의 보병 유닛마다 기동을 1회씩 합니다.', attr:'보병 유닛은 2개까지 동시에 배치할 수 있습니다.' },
  knight: { n:4, ko:'기사', ab:'기사', en:'Knight', color:'#0a9fd2', attr:'기사는 강화된 유닛에게만 공격받습니다.' },
  lancer: { n:4, ko:'창기병', ab:'창기', en:'Lancer', color:'#df4b3b', tac:'1~2칸 이동한 뒤 공격합니다. 모두 같은 직선 위에서 합니다.', attr:'제약: 전술로만 공격할 수 있습니다.' },
  lightcavalry: { n:5, ko:'경기병', ab:'경기', en:'Light Cavalry', color:'#93b467', tac:'2칸 이동합니다.' },
  marshall: { n:5, ko:'사령관', ab:'사령', en:'Marshal', color:'#c56443', tac:'사령관으로부터 2칸 이내의 아군 유닛 하나를 고릅니다. 그 유닛이 공격할 수 있다면 공격합니다.' },
  mercenary: { n:5, ko:'용병', ab:'용병', en:'Mercenary', color:'#942a32', attr:'용병을 징집한 뒤, 보드 위의 용병 유닛으로 기동할 수 있습니다.' },
  pikeman: { n:4, ko:'창병', ab:'창병', en:'Pikeman', color:'#d2ad3c', attr:'인접한 유닛이 창병을 공격하면, 그 유닛의 코인 1개를 제거합니다.' },
  royalguard: { n:5, ko:'근위병', ab:'근위', en:'Royal Guard', color:'#de7774', tac:'왕실 코인을 버려, 근위병을 최대 2칸 이동시켜 내가 점령한 거점으로 보냅니다.', attr:'근위병이 공격받으면, 근위병 유닛 대신 보급처의 근위병 코인을 제거할 수 있습니다.' },
  scout: { n:5, ko:'척후병', ab:'척후', en:'Scout', color:'#0b70ad', attr:'척후병은 아군 유닛에 인접한 곳에 배치할 수 있습니다.' },
  swordsman: { n:5, ko:'검사', ab:'검사', en:'Swordsman', color:'#38507f', attr:'검사가 공격한 뒤, 이동할 수 있습니다.' },
  warriorpriest: { n:4, ko:'전투사제', ab:'사제', en:'Warrior Priest', color:'#735467', attr:'전투사제가 공격하거나 점령한 뒤, 가방에서 코인 1개를 뽑아 즉시 아무 행동에나 사용합니다.' },
};
const UNIT_IDS = Object.keys(UNITS);
const cname = c => c === 'royal' ? '왕실 코인' : UNITS[c].ko;
const who = p => `{P${p}}`; // 화면에서 '나'/'상대'/'AI'로 바뀜

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function newGame(types0, types1, initiative, mode) {
  if (mode) setBoard(mode);
  const cells = {};
  for (const k of ALLKEYS) cells[k] = { loc: false, ctrl: -1, unit: null };
  for (const k of LOCS) cells[k].loc = true;
  START.forEach((ks, p) => ks.forEach(k => cells[k].ctrl = p));
  const P = [types0, types1].map(types => {
    const bag = ['royal'], supply = {};
    for (const t of types) { bag.push(t, t); supply[t] = UNITS[t].n - 2; }
    return { types: types.slice(), bag, hand: [], disc: [], dn: [], dead: [], supply }; // dead: 공격으로 게임에서 제거된 코인 // dn: 버림 더미 중 뒷면으로 버린 코인
  });
  const S = { cells, P, init: initiative, initClaimed: false, cur: initiative, round: 0,
    pending: [], phase: 'play', winner: null, log: [], nextId: 1, last: null, mode: BOARD };
  startRound(S);
  return S;
}

function log(S, msg) { if (S.sim) return; S.log.push(msg); if (S.log.length > 80) S.log.shift(); }

function drawCoins(S, p, n) {
  const P = S.P[p];
  for (let i = 0; i < n; i++) {
    if (!P.bag.length) { if (!P.disc.length) break; P.bag = P.disc; P.disc = []; P.dn = []; }
    P.hand.push(P.bag.splice(Math.floor(Math.random() * P.bag.length), 1)[0]);
  }
}

function startRound(S) {
  S.round++;
  S.initClaimed = false;
  drawCoins(S, 0, 3); drawCoins(S, 1, 3);
  S.cur = S.init;
  log(S, `— ${S.round}라운드 (${who(S.init)} 먼저) —`);
  if (S.round > 200) { S.phase = 'over'; S.winner = -1; }
}

const ctrlCount = (S, p) => LOCS.reduce((n, k) => n + (S.cells[k].ctrl === p ? 1 : 0), 0);
const unitKeys = (S, p, t) => ALLKEYS.filter(k => { const u = S.cells[k].unit; return u && (p == null || u.o === p) && (!t || u.t === t); });
const findId = (S, id) => ALLKEYS.find(k => S.cells[k].unit && S.cells[k].unit.id === id) || null;
const empty = (S, k) => k && !S.cells[k].unit;
const canNormalAttack = t => t !== 'archer' && t !== 'lancer';
function attackOk(S, att, tk) {
  const tu = tk && S.cells[tk].unit;
  return !!tu && tu.o !== att.o && !(tu.t === 'knight' && att.c < 2);
}

function deployTargets(S, p, t) {
  return ALLKEYS.filter(k => {
    const c = S.cells[k];
    if (c.unit) return false;
    if (c.loc && c.ctrl === p) return true;
    return t === 'scout' && NB[k].some(n => S.cells[n].unit && S.cells[n].unit.o === p);
  });
}

function maneuvers(S, k) {
  const u = S.cells[k].unit, out = [];
  for (const n of NB[k]) if (empty(S, n)) out.push({ kind: 'move', from: k, to: n, steps: ['from', 'to'] });
  if (canNormalAttack(u.t)) for (const n of NB[k]) if (attackOk(S, u, n)) out.push({ kind: 'attack', from: k, target: n, steps: ['from', 'target'] });
  if (S.cells[k].loc && S.cells[k].ctrl !== u.o) out.push({ kind: 'control', from: k, steps: ['from'] });
  return out;
}

function tactics(S, k) {
  const u = S.cells[k].unit, t = u.t, out = [];
  const T = (o) => out.push(Object.assign({ kind: 'tactic', tt: t, from: k }, o));
  if (t === 'archer') {
    for (const x of ALLKEYS) if (dist(k, x) === 2 && attackOk(S, u, x)) T({ target: x, steps: ['from', 'target'] });
  } else if (t === 'crossbowman') {
    for (let d = 0; d < 6; d++) { const m = STEP[k][d]; if (!empty(S, m)) continue; const x = STEP[m][d]; if (attackOk(S, u, x)) T({ target: x, steps: ['from', 'target'] }); }
  } else if (t === 'cavalry') {
    for (const n of NB[k]) if (empty(S, n)) for (const x of NB[n]) if (x !== k && attackOk(S, u, x)) T({ to: n, target: x, steps: ['from', 'target', 'to'] });
  } else if (t === 'lancer') {
    for (let d = 0; d < 6; d++) {
      const s1 = STEP[k][d]; if (!empty(S, s1)) continue;
      const x1 = STEP[s1][d]; if (attackOk(S, u, x1)) T({ to: s1, target: x1, steps: ['from', 'target', 'to'] });
      if (empty(S, x1)) { const x2 = STEP[x1][d]; if (attackOk(S, u, x2)) T({ to: x1, target: x2, steps: ['from', 'target', 'to'] }); }
    }
  } else if (t === 'lightcavalry') {
    const seen = new Set();
    for (const n1 of NB[k]) if (empty(S, n1)) for (const n2 of NB[n1]) if (n2 !== k && empty(S, n2) && !seen.has(n2)) { seen.add(n2); T({ to: n2, steps: ['from', 'to'] }); }
  } else if (t === 'ensign') {
    for (const f of unitKeys(S, u.o)) if (f !== k && dist(f, k) <= 2)
      for (const n of NB[f]) if (empty(S, n) && dist(n, k) <= 2) T({ unit: f, to: n, steps: ['from', 'unit', 'to'] });
  } else if (t === 'marshall') {
    for (const f of unitKeys(S, u.o)) {
      const fu = S.cells[f].unit;
      if (f === k || dist(f, k) > 2 || !canNormalAttack(fu.t)) continue;
      for (const x of NB[f]) if (attackOk(S, fu, x)) T({ unit: f, target: x, steps: ['from', 'unit', 'target'] });
    }
  } else if (t === 'footman') {
    if (unitKeys(S, u.o, 'footman')[0] === k) T({ steps: [] });
  }
  return out;
}

function turnActions(S, onlyCoin) {
  const p = S.cur, P = S.P[p], acts = [];
  const coins = [...new Set(P.hand)].filter(c => !onlyCoin || c === onlyCoin);
  for (const coin of coins) {
    if (coin !== 'royal') {
      const mine = unitKeys(S, p, coin);
      if (mine.length < (coin === 'footman' ? 2 : 1))
        for (const to of deployTargets(S, p, coin)) acts.push({ kind: 'deploy', coin, to, steps: ['to'] });
      for (const k of mine) acts.push({ kind: 'bolster', coin, unit: k, steps: ['unit'] });
      for (const k of mine) {
        for (const m of maneuvers(S, k)) acts.push(Object.assign(m, { coin }));
        for (const m of tactics(S, k)) acts.push(Object.assign(m, { coin }));
      }
    } else {
      // 근위병 v2: 빈 칸을 거쳐 최대 2칸, 내가 점령한 빈 거점으로
      for (const k of unitKeys(S, p, 'royalguard')) {
        const seen = new Set();
        for (const n1 of NB[k]) if (empty(S, n1)) {
          if (S.cells[n1].loc && S.cells[n1].ctrl === p) seen.add(n1);
          for (const n2 of NB[n1]) if (n2 !== k && empty(S, n2) && S.cells[n2].loc && S.cells[n2].ctrl === p) seen.add(n2);
        }
        for (const n of seen) acts.push({ kind: 'tactic', tt: 'royalguard', coin, from: k, to: n, steps: ['from', 'to'] });
      }
    }
    for (const rt of P.types) if (P.supply[rt] > 0) acts.push({ kind: 'recruit', coin, rtype: rt, steps: ['rtype'] });
    acts.push({ kind: 'pass', coin, steps: [] });
    if (S.init !== p && !S.initClaimed) acts.push({ kind: 'initiative', coin, steps: [] });
  }
  return acts;
}

function pendingActions(S) {
  const pd = S.pending[0], skip = { pend: true, kind: 'skip', steps: [] };
  if (pd.k === 'bonus') return turnActions(S, pd.coin).map(a => Object.assign(a, { pend: true }));
  if (pd.k === 'sword') {
    const k = findId(S, pd.id); if (!k) return [skip];
    return [skip, ...NB[k].filter(n => empty(S, n)).map(n => ({ pend: true, kind: 'move', from: k, to: n, steps: ['to'] }))];
  }
  if (pd.k === 'bers') {
    const k = findId(S, pd.id); if (!k || S.cells[k].unit.c < 2) return [skip];
    return [skip, ...maneuvers(S, k).map(m => Object.assign(m, { pend: true }))];
  }
  if (pd.k === 'footdep') {
    return [skip, ...deployTargets(S, S.cur, 'footman').map(to => ({ pend: true, kind: 'deploy', to, steps: ['to'] }))];
  }
  if (pd.k === 'free') {
    const out = [skip];
    for (const id of pd.ids) { const k = findId(S, id); if (k) for (const m of maneuvers(S, k)) out.push(Object.assign(m, { pend: true, id })); }
    return out;
  }
  return [skip];
}

function getActions(S) {
  if (S.phase !== 'play') return [];
  return S.pending.length ? pendingActions(S) : turnActions(S);
}

function moveUnit(S, a, b) { S.cells[b].unit = S.cells[a].unit; S.cells[a].unit = null; }

function doAttack(S, ak, tk) {
  const att = S.cells[ak].unit, tgt = S.cells[tk].unit, Pt = S.P[tgt.o];
  let msg = `${who(att.o)}의 ${UNITS[att.t].ko}가 ${UNITS[tgt.t].ko}를 공격`;
  if (tgt.t === 'royalguard' && Pt.supply.royalguard > 0) { Pt.supply.royalguard--; (Pt.dead = Pt.dead || []).push('royalguard'); msg += ' (근위병: 보급처 코인 제거)'; }
  else { tgt.c--; (Pt.dead = Pt.dead || []).push(tgt.t); if (tgt.c <= 0) { S.cells[tk].unit = null; msg += ' → 격파!'; } }
  let alive = true;
  if (tgt.t === 'pikeman' && dist(ak, tk) === 1) {
    att.c--; (S.P[att.o].dead = S.P[att.o].dead || []).push(att.t); msg += ' / 창병 반격';
    if (att.c <= 0) { S.cells[ak].unit = null; alive = false; msg += ` → ${UNITS[att.t].ko} 격파`; }
  }
  log(S, msg);
  return alive;
}

function wpDraw(S, o) {
  const P = S.P[o];
  if (P.bag.length) {
    const c = P.bag.splice(Math.floor(Math.random() * P.bag.length), 1)[0];
    P.hand.push(c); S.pending.push({ k: 'bonus', coin: c });
    log(S, `전투사제: ${who(o)}가 코인을 하나 더 뽑음`);
  } else log(S, '전투사제: 가방이 비어 뽑을 코인이 없음');
}
function post(S, id, kind) {
  const k = findId(S, id); if (!k) return;
  const u = S.cells[k].unit;
  if (kind === 'attack' && u.t === 'swordsman') S.pending.push({ k: 'sword', id });
  if ((kind === 'attack' || kind === 'control') && u.t === 'warriorpriest') wpDraw(S, u.o);
  if (u.t === 'berserker' && u.c >= 2) S.pending.push({ k: 'bers', id });
}

function doManeuver(S, a) {
  const u = S.cells[a.from].unit, nm = `${who(u.o)}의 ${UNITS[u.t].ko}`;
  if (a.kind === 'move') { moveUnit(S, a.from, a.to); log(S, `${nm} 이동`); post(S, u.id, 'move'); }
  else if (a.kind === 'attack') { if (doAttack(S, a.from, a.target)) post(S, u.id, 'attack'); else if (u.t === 'warriorpriest') wpDraw(S, u.o); }
  else if (a.kind === 'control') {
    const prev = S.cells[a.from].ctrl; S.cells[a.from].ctrl = u.o;
    log(S, `${nm}가 거점 점령${prev >= 0 ? ' (상대 거점 탈환)' : ''}`); post(S, u.id, 'control');
  }
}

function doTactic(S, a) {
  const u = S.cells[a.from].unit, p = u.o, nm = `${who(p)}의 ${UNITS[u.t].ko}`;
  switch (a.tt) {
    case 'archer': case 'crossbowman':
      log(S, `${nm} 전술 사격`); if (doAttack(S, a.from, a.target)) post(S, u.id, 'attack'); break;
    case 'cavalry': case 'lancer':
      moveUnit(S, a.from, a.to); log(S, `${nm} 돌격`); if (doAttack(S, a.to, a.target)) post(S, u.id, 'attack'); break;
    case 'lightcavalry': moveUnit(S, a.from, a.to); log(S, `${nm} 2칸 이동`); break;
    case 'royalguard': moveUnit(S, a.from, a.to); log(S, `${nm} 이동 (왕실 코인)`); break;
    case 'ensign': {
      const m = S.cells[a.unit].unit; moveUnit(S, a.unit, a.to);
      log(S, `${nm}의 지휘로 ${UNITS[m.t].ko} 이동`); post(S, m.id, 'move'); break;
    }
    case 'marshall': {
      const m = S.cells[a.unit].unit; log(S, `${nm}의 명령`);
      if (doAttack(S, a.unit, a.target)) post(S, m.id, 'attack'); else if (m.t === 'warriorpriest') wpDraw(S, m.o);
      break;
    }
    case 'footman': {
      const ids = unitKeys(S, p, 'footman').map(k => S.cells[k].unit.id);
      log(S, `${nm} 전술: 각 보병 기동`);
      S.pending.unshift({ k: 'free', ids, src: 'footman' }); break;
    }
  }
}

function applyTurn(S, a) {
  const p = S.cur, P = S.P[p];
  P.hand.splice(P.hand.indexOf(a.coin), 1);
  if (a.kind !== 'deploy' && a.kind !== 'bolster') P.disc.push(a.coin);
  if (a.kind === 'recruit' || a.kind === 'pass' || a.kind === 'initiative') (P.dn = P.dn || []).push(a.coin);
  switch (a.kind) {
    case 'deploy': S.cells[a.to].unit = { o: p, t: a.coin, c: 1, id: S.nextId++ }; log(S, `${who(p)}: ${UNITS[a.coin].ko} 배치`); break;
    case 'bolster': S.cells[a.unit].unit.c++; log(S, `${who(p)}: ${UNITS[a.coin].ko} 강화`); break;
    case 'recruit': {
      P.supply[a.rtype]--; P.disc.push(a.rtype); log(S, `${who(p)}: ${UNITS[a.rtype].ko} 징집`);
      if (a.rtype === 'mercenary') {
        const ids = unitKeys(S, p, 'mercenary').map(k => S.cells[k].unit.id);
        if (ids.length) S.pending.unshift({ k: 'free', ids, src: 'mercenary' });
      }
      break;
    }
    case 'pass': log(S, `${who(p)}: 패스`); break;
    case 'initiative': S.init = p; S.initClaimed = true; log(S, `${who(p)}: 선공 가져오기`); break;
    case 'tactic': doTactic(S, a); break;
    default: doManeuver(S, a);
  }
}

function apply(S, a) {
  const p = S.cur;
  S.last = { p, kind: a.kind, from: a.from, to: a.to, target: a.target, unit: a.unit, keys: [a.from, a.to, a.target, a.unit].filter(Boolean) };
  if (a.pend) {
    const pd = S.pending.shift();
    if (a.kind !== 'skip') {
      if (pd.k === 'bonus') applyTurn(S, a);
      else if (pd.k === 'footdep') {
        const P = S.P[p]; P.disc.splice(P.disc.lastIndexOf('footman'), 1);
        S.cells[a.to].unit = { o: p, t: 'footman', c: 1, id: S.nextId++ }; log(S, `${who(p)}: 징집한 보병을 즉시 배치`);
      }
      else if (pd.k === 'sword') { moveUnit(S, a.from, a.to); log(S, `${who(p)}의 검사가 공격 후 이동`); }
      else if (pd.k === 'bers') {
        const u = S.cells[a.from].unit; u.c--; S.P[u.o].disc.push('berserker');
        log(S, `광전사: 코인 1개를 버리고 추가 기동`); doManeuver(S, a);
      } else if (pd.k === 'free') {
        doManeuver(S, a);
        const rest = pd.ids.filter(i => i !== a.id);
        if (rest.length) S.pending.unshift({ k: 'free', ids: rest, src: pd.src });
      }
    }
  } else applyTurn(S, a);
  for (const q of [0, 1]) if (ctrlCount(S, q) >= 6) { S.phase = 'over'; S.winner = q; S.pending = []; log(S, `${who(q)} 승리!`); return; }
  if (S.phase === 'play' && !S.pending.length) advance(S);
}

function advance(S) {
  S.wpTurn = false;
  const o = 1 - S.cur;
  if (S.P[o].hand.length) S.cur = o;
  else if (!S.P[S.cur].hand.length) startRound(S);
}

// ===== AI =====
function threatened(S, k, enemyKeys) {
  const u = S.cells[k].unit;
  for (const ek of enemyKeys) {
    const e = S.cells[ek].unit, d = dist(k, ek);
    if (u.t === 'knight' && e.c < 2) continue;
    if (d === 1 && canNormalAttack(e.t)) return u.t === 'pikeman' ? 0.5 : 1;
    if (d === 2 && (e.t === 'archer' || e.t === 'cavalry' || e.t === 'crossbowman' || e.t === 'lancer')) return 1;
    if (d === 3 && e.t === 'lancer') return 0.6;
  }
  return 0;
}

function evaluate(S, p) {
  if (S.phase === 'over') return S.winner === p ? 1e7 : S.winner === 1 - p ? -1e7 : 0;
  const units = [unitKeys(S, 0), unitKeys(S, 1)];
  let sc = 0;
  for (const s of [0, 1]) {
    const P = S.P[s], sg = s === p ? 1 : -1;
    const ctrl = ctrlCount(S, s);
    let v = ctrl * 300 + (ctrl >= 5 ? 150 : 0);
    const owned = P.hand.length + P.bag.length + P.disc.length - 1;
    v += owned * 10;
    const open = LOCS.filter(L => S.cells[L].ctrl !== s);
    for (const k of units[s]) {
      const u = S.cells[k].unit;
      v += 45 + 20 * u.c;
      let best = 9; for (const L of open) best = Math.min(best, dist(k, L));
      if (best === 0) v += 70 + (ctrl >= 5 ? 400 : 0); else if (best < 9) v -= 14 * best;
      const th = threatened(S, k, units[1 - s]);
      if (th) v -= th * (u.c === 1 ? 35 : 10) * (s === p ? 1 : 0.4);
    }
    if (S.init === s) v += 15;
    sc += sg * v;
  }
  return sc;
}

const clone = o => JSON.parse(JSON.stringify(o));

function settle(S, p) {
  for (let d = 0; d < 6 && S.phase === 'play' && S.pending.length && S.cur === p; d++) {
    const acts = getActions(S);
    let best = acts[0], bv = -Infinity;
    for (const a of acts) { const T = clone(S); apply(T, a); const v = evaluate(T, p); if (v > bv) { bv = v; best = a; } }
    apply(S, best);
  }
}

function aiChoose(S) {
  const p = S.cur, acts = getActions(S);
  let best = acts[0], bv = -Infinity;
  for (const a of acts) {
    const T = clone(S); T.log = [];
    apply(T, a); settle(T, p);
    const v = evaluate(T, p) + Math.random() * 3;
    if (v > bv) { bv = v; best = a; }
  }
  return best;
}

const DRAFT_W = { royalguard:7.5, footman:8, scout:7.5, swordsman:7.5, warriorpriest:7.5, cavalry:7, marshall:7, lightcavalry:7, knight:7, berserker:6.5, pikeman:6.5, crossbowman:6.5, archer:6, lancer:6, ensign:6, mercenary:6 };
function aiDraftPick(pool) {
  let best = pool[0], bv = -1;
  for (const t of pool) { const v = DRAFT_W[t] + Math.random() * 2; if (v > bv) { bv = v; best = t; } }
  return best;
}

// ===== Strong AI: determinized 2~3-ply search =====
function fc(S) {
  const cells = {}, sc = S.cells;
  for (let i = 0; i < ALLKEYS.length; i++) { const k = ALLKEYS[i], c = sc[k], u = c.unit; cells[k] = { loc: c.loc, ctrl: c.ctrl, unit: u ? { o: u.o, t: u.t, c: u.c, id: u.id } : null }; }
  return { cells, P: S.P.map(P => ({ types: P.types, bag: P.bag.slice(), hand: P.hand.slice(), disc: P.disc.slice(), dn: (P.dn || []).slice(), dead: (P.dead || []).slice(), supply: Object.assign({}, P.supply) })),
    init: S.init, initClaimed: S.initClaimed, cur: S.cur, round: S.round, wpTurn: S.wpTurn,
    pending: S.pending.map(x => Object.assign({}, x, x.ids ? { ids: x.ids.slice() } : {})),
    phase: S.phase, winner: S.winner, log: [], nextId: S.nextId, last: null, sim: true, mode: S.mode };
}
const W = { ctrl: 300, c5: 150, coin: 10, unit: 45, stack: 20, onloc: 130, dist: 20, thKill: 35, thHit: 10, thLater: 1, invade: 0, init: 15, guard: 0, race2: 0.5 };
function evalS(S, p, w = W) {
  if (w.learned && LW) return evalL(S, p, w.lw || LW) + (w.fx || w.bs ? bagTerm(S, p, w) : 0);
  if (w.race) return evalR(S, p, w);
  if (S.phase === 'over') return S.winner === p ? 1e7 : S.winner === 1 - p ? -1e7 : 0;
  const units = [unitKeys(S, 0), unitKeys(S, 1)], m = S.cur;
  let sc = 0;
  for (const s of [0, 1]) {
    const e = 1 - s, P = S.P[s], sg = s === p ? 1 : -1;
    const ctrl = ctrlCount(S, s);
    let v = ctrl * w.ctrl + (ctrl >= 5 ? w.c5 : 0);
    v += w.coin * (P.hand.length + P.bag.length + P.disc.length - 1);
    const open = LOCS.filter(L => S.cells[L].ctrl !== s);
    for (const k of units[s]) {
      const u = S.cells[k].unit;
      v += w.unit + w.stack * Math.min(u.c, 4) + 6 * Math.max(0, u.c - 4);
      let best = 9; for (const L of open) best = Math.min(best, dist(k, L));
      if (best === 0) v += w.onloc + (ctrl >= 5 ? 300 : 0); else if (best < 9) v -= w.dist * best;
      if (S.cells[k].ctrl === s && S.cells[k].loc) v += w.guard;
      const th = threatened(S, k, units[e]);
      if (th) v -= th * (u.c === 1 ? w.thKill : w.thHit) * (m === e ? 1 : w.thLater);
    }
    for (const k of units[e]) if (S.cells[k].ctrl === s) v -= w.invade;
    if (S.init === s) v += w.init;
    sc += sg * v;
  }
  return sc;
}
// 경주 시간: 남은 거점을 차지하는 데 걸리는 '코인 뽑기 수' 추정 (유닛 행동 속도 = 그 유닛 코인 비율)
function raceTime(S, s, need, units) {
  if (need <= 0) return 0;
  const P = S.P[s], all = P.hand.concat(P.bag, P.disc), tot = all.length || 1, cnt = {};
  for (const c of all) cnt[c] = (cnt[c] || 0) + 1;
  const rate = t => Math.max((cnt[t] || 0) / tot, 0.03);
  const onBoard = {}; for (const k of units) { const t = S.cells[k].unit.t; onBoard[t] = (onBoard[t] || 0) + 1; }
  const homes = LOCS.filter(L => S.cells[L].ctrl === s && !S.cells[L].unit);
  const times = [];
  for (const L of LOCS) {
    if (S.cells[L].ctrl === s) continue;
    let best = 1e3;
    for (const k of units) { const u = S.cells[k].unit; const occ = S.cells[L].unit && S.cells[L].unit.o !== s ? 2 : 0; best = Math.min(best, (dist(k, L) + 1 + occ) / rate(u.t)); }
    for (const t of P.types) if ((onBoard[t] || 0) < (t === 'footman' ? 2 : 1) && cnt[t])
      for (const D of homes) best = Math.min(best, (dist(D, L) + 2) / rate(t));
    times.push(best);
  }
  times.sort((a, b) => a - b);
  let sum = 0; for (let i = 0; i < need; i++) sum += i < times.length ? times[i] : 200;
  return sum;
}
function evalR(S, p, w = W) {
  if (S.phase === 'over') return S.winner === p ? 1e7 : S.winner === 1 - p ? -1e7 : 0;
  const units = [unitKeys(S, 0), unitKeys(S, 1)], m = S.cur;
  let sc = 0;
  for (const s of [0, 1]) {
    const e = 1 - s, P = S.P[s], sg = s === p ? 1 : -1, ctrl = ctrlCount(S, s);
    let v = ctrl * w.ctrl - w.race * raceTime(S, s, 6 - ctrl, units[s]);
    v += w.coin * (P.hand.length + P.bag.length + P.disc.length - 1);
    for (const k of units[s]) {
      const u = S.cells[k].unit;
      v += w.unit + w.stack * Math.min(u.c, 4);
      const th = threatened(S, k, units[e]);
      if (th) v -= th * (u.c === 1 ? w.thKill : w.thHit) * (m === e ? 1 : w.thLater);
    }
    if (S.init === s) v += w.init;
    if (w.race2) v -= w.race2 * raceTime(S, s, 6 - ctrl, units[s]);
    sc += sg * v;
  }
  return sc;
}
function settleW(S, p, w) {
  for (let d = 0; d < 6 && S.phase === 'play' && S.pending.length && S.cur === p; d++) {
    const acts = getActions(S); let best = acts[0], bv = -Infinity;
    for (const a of acts) { const T = fc(S); apply(T, a); const v = evalS(T, p, w); if (v > bv) { bv = v; best = a; } }
    apply(S, best);
  }
}
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function determinize(T, o, r) {
  const P = T.P[o], h = P.hand.length, pool = P.hand.concat(P.bag);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  P.hand = pool.slice(0, h); P.bag = pool.slice(h);
}
function expand(S, p, w) {
  return getActions(S).map(a => { const T = fc(S); apply(T, a); settleW(T, p, w); return { a, T, v: evalS(T, p, w) }; });
}
function aiSearch(S, cfg = {}) {
  const w = cfg.w || W, rootK = cfg.rootK || 20, K = cfg.samples || 8, deep = cfg.deep !== false, oppK = cfg.oppK || 8;
  const p = S.cur, o = 1 - p;
  const root = expand(S, p, w);
  if (root.length === 1) return root[0].a;
  root.sort((x, y) => y.v - x.v);
  const cand = root.slice(0, rootK);
  const seeds = Array.from({ length: K }, (_, i) => 1000 + i * 7919);
  let best = cand[0], bv = -Infinity;
  for (const c of cand) {
    let val;
    if (c.T.phase !== 'play' || c.T.cur === p) val = c.v;
    else {
      let tot = 0;
      for (const sd of seeds) {
        const T2 = fc(c.T); determinize(T2, o, rng(sd));
        const rep = expand(T2, o, w);
        let worst;
        if (!deep) worst = -Math.max(...rep.map(r => r.v));
        else {
          // 상대의 유력한 응수 몇 개에 대해 AI의 재응수까지 본다
          rep.sort((x, y) => y.v - x.v);
          worst = Infinity;
          for (const r of rep.slice(0, oppK)) {
            let v = -r.v;
            if (r.T.phase === 'play' && r.T.cur === p) {
              let mx = -Infinity;
              for (const a of getActions(r.T)) { const T4 = fc(r.T); apply(T4, a); settleW(T4, p, w); const x = evalS(T4, p, w); if (x > mx) mx = x; }
              v = mx;
            }
            if (v < worst) worst = v;
          }
        }
        tot += worst;
      }
      val = tot / K;
    }
    if (val > bv) { bv = val; best = c; }
  }
  return best.a;
}

// ===== 학습된 평가 함수 =====
// 각 진영의 특징값 (두 진영의 차이를 선형 결합 → 승률 로짓)
function feats(S, s, units) {
  const e = 1 - s, P = S.P[s], ctrl = ctrlCount(S, s);
  const all = P.hand.concat(P.bag, P.disc), tot = all.length || 1;
  const onB = {}; let boardCoins = 0, onOpen = 0, th1 = 0, th2 = 0, dsum = 0;
  const open = LOCS.filter(L => S.cells[L].ctrl !== s);
  for (const k of units[s]) {
    const u = S.cells[k].unit; onB[u.t] = 1; boardCoins += u.c;
    let best = 9; for (const L of open) { const d = DT[k][L]; if (d < best) best = d; }
    if (best === 0) onOpen++; else if (best < 9) dsum += best;
    const th = threatened(S, k, units[e]);
    if (th) { if (u.c === 1) th1 += th; else th2 += th; }
  }
  let active = 0; for (const c of all) if (onB[c]) active++;
  let deployable = 0; for (const t of P.types) if (!onB[t] && all.includes(t)) deployable++;
  const race = Math.min(raceTime(S, s, 6 - ctrl, units[s]), 400);
  // 추가 특징: 손 코인으로 바로 점령 가능, 내 거점 압박, 큰 스택, 보급 여력, 남은 손 코인
  let ctlNow = 0, heavy = 0;
  for (const k of units[s]) { const u = S.cells[k].unit; if (u.c >= 3) heavy++; if (S.cells[k].loc && S.cells[k].ctrl !== s && P.hand.includes(u.t)) ctlNow++; }
  let press = 0;
  for (const L of LOCS) if (S.cells[L].ctrl === s) { for (const k of units[e]) if (DT[k][L] <= 1) { press++; break; } }
  let sup = 0; for (const t of P.types) sup += P.supply[t];
  return [ctrl, ctrl >= 5 ? 1 : 0, race / 10, (tot - 1), units[s].length, boardCoins, onOpen, th1, th2, dsum, active / tot, deployable, S.init === s ? 1 : 0,
    ctlNow, press, heavy, sup, P.hand.length];
}
const FEAT_N = 13;
let LW = [0.86143, 0.28026, -0.06332, -0.01791, 0.36602, -0.01557, 0.28491, -0.03515, 0.05862, -0.1166, 0.67437, 0.02604, -0.09315, 0.0, 0.11461]; // 학습 가중치 (자가대국 약 8,000판으로 학습) (FEAT_N + 2: 특징 차이 + 차례 상호작용)
// 작은 가방 전략: 주력 유닛 코인 비율(집중도)을 높이고 가방 크기는 작게
function bagShape(P) {
  const cnt = {}; let n = 0, mx = 0;
  for (const arr of [P.hand, P.bag, P.disc]) for (const c of arr) if (c !== 'royal') { cnt[c] = (cnt[c] || 0) + 1; n++; if (cnt[c] > mx) mx = cnt[c]; }
  return [n ? mx / n : 0, n];
}
function bagTerm(S, p, w) {
  if (S.phase !== 'play') return 0;
  const a = bagShape(S.P[p]), b = bagShape(S.P[1 - p]);
  return (w.fx || 0) * (a[0] - b[0]) - (w.bs || 0) * (a[1] - b[1]);
}
function evalL(S, p, L = LW) {
  if (S.phase === 'over') return S.winner === p ? 1e7 : S.winner === 1 - p ? -1e7 : 0;
  const units = [unitKeys(S, 0), unitKeys(S, 1)];
  const a = feats(S, p, units), b = feats(S, 1 - p, units);
  let z = 0; for (let i = 0; i < FEAT_N; i++) z += L[i] * (a[i] - b[i]);
  // 차례인 쪽은 위협을 실행할 수 있음
  const tm = S.cur === p ? 1 : -1;
  z += L[FEAT_N] * tm * ((b[7] + b[8]) - (a[7] + a[8])) + L[FEAT_N + 1] * tm;
  for (let j = FEAT_N + 2; j < L.length; j++) { const i = j - 2; z += L[j] * (a[i] - b[i]); } // 추가 특징
  return z * 100;
}

// ===== 최강 AI: 결정화 + 빔 탐색 (paranoid alpha-beta) =====
function pvs(T, p, depth, beams, w, alpha, beta) {
  if (T.phase !== 'play' || depth === 0) return evalS(T, p, w);
  const mover = T.cur, ch = expand(T, mover, w);
  if (depth === 1) { let b = -Infinity; for (const c of ch) if (c.v > b) b = c.v; return mover === p ? b : -b; }
  ch.sort((x, y) => y.v - x.v);
  const n = Math.min(ch.length, beams[depth] || 4);
  if (mover === p) {
    let v = -Infinity;
    for (let i = 0; i < n; i++) { v = Math.max(v, pvs(ch[i].T, p, depth - 1, beams, w, alpha, beta)); alpha = Math.max(alpha, v); if (alpha >= beta) break; }
    return v;
  } else {
    let v = Infinity;
    for (let i = 0; i < n; i++) { v = Math.min(v, pvs(ch[i].T, p, depth - 1, beams, w, alpha, beta)); beta = Math.min(beta, v); if (alpha >= beta) break; }
    return v;
  }
}
const STRONG = { learned: true, fx: 40 }; // fx: 작은 가방(주력 유닛 집중) 전략 가중치
function aiDeep(S, cfg = {}) {
  const w = cfg.w || STRONG, K = cfg.samples || 6, depth = cfg.depth || 4, rootK = cfg.rootK || 14;
  const beams = cfg.beams || { 2: 6, 3: 5, 4: 6, 5: 4 };
  const p = S.cur, o = 1 - p;
  const root = expand(S, p, w);
  if (root.length === 1) return root[0].a;
  root.sort((x, y) => y.v - x.v);
  const cand = root.slice(0, rootK);
  let best = cand[0], bv = -Infinity;
  for (const c of cand) {
    let tot = 0;
    for (let k = 0; k < K; k++) {
      const T = fc(c.T); determinize(T, o, rng(1000 + k * 7919));
      tot += pvs(T, p, depth - 1, beams, w, -Infinity, Infinity);
    }
    const val = tot / K;
    if (val > bv) { bv = val; best = c; }
  }
  return best.a;
}

if (typeof module !== 'undefined') module.exports = { feats, setLW: x => { LW = x; }, aiDeep, setBoard, aiSearch, evalS, W, fc, newGame, getActions, apply, aiChoose, aiDraftPick, UNIT_IDS, UNITS, ctrlCount, ALLKEYS, shuffle };
