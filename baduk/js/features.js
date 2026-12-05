// KataGo 입력 특징 (모델 버전 v7: 공간 22채널 + 전역 19개)
// 참고: lightvector/KataGo cpp/neuralnet/nninputs.cpp fillRowV7 (MIT)
// 규칙: 한국식에 맞춰 집 계산(territory) + 단순 패 + 자충수 금지 + 세키 집 불인정(TAX_SEKI)
import { EMPTY, BLACK, WHITE, PASS, opp, neighbors, chainAt, tryPlay } from './go.js';

const LADDER_BUDGET = 25000;
class BudgetExceeded extends Error {}

// loc 그룹(활로 1)이 축으로 잡히는지. defenderFirst=true 고정 사용
function ladderCaptured(board, N, loc, rootKo) {
  const def = board[loc];
  const att = opp(def);
  const nb = neighbors(N);
  const maxDepth = Math.floor((N * N * 3) / 2);
  let nodes = 0;

  const immediateLibs = (b, i) => nb[i].reduce((a, j) => a + (b[j] === EMPTY ? 1 : 0), 0);
  const wouldBeKoCapture = (b, i, p) => { const r = tryPlay(b, N, i, p, -1); return !!r && r.ko !== -1; };
  const libsAfterPlay = (b, i, p) => { const r = tryPlay(b, N, i, p, -1); return r ? chainAt(r.board, N, i).libs.length : 0; };
  const hasLibertyGainingCaptures = (b, ch) => {
    for (const s of ch.stones) for (const j of nb[s]) if (b[j] === att && chainAt(b, N, j).libs.length === 1) return true;
    return false;
  };

  function search(b, ko, defTurn, depth) {
    if (++nodes > LADDER_BUDGET) throw new BudgetExceeded();
    if (depth >= maxDepth) return true;
    const ch = chainAt(b, N, loc);
    const libs = ch.libs.length;
    if (!defTurn) {
      if (libs <= 1) return true;
      if (libs >= 3) return false;
      // KataGo와 동일: 양쪽 활로가 모두 패 입구인 '양패' 상황이면 공격자 승리로 간주
      const [l0, l1] = ch.libs;
      if (immediateLibs(b, l0) === 0 && immediateLibs(b, l1) === 0 && wouldBeKoCapture(b, l0, att) && wouldBeKoCapture(b, l1, att)) {
        if (libsAfterPlay(b, l0, def) <= 2 && libsAfterPlay(b, l1, def) <= 2 && !hasLibertyGainingCaptures(b, ch)) return true;
      }
      for (const m of ch.libs) {
        const r = tryPlay(b, N, m, att, ko);
        if (!r) continue;
        if (search(r.board, r.ko, true, depth + 1)) return true;
      }
      return false;
    } else {
      if (libs >= 2) return false;
      if (ko !== -1) return false; // 패가 걸리면 축 불성립으로 간주
      const moves = [];
      const seenHead = new Set();
      for (const s of ch.stones) {
        for (const j of nb[s]) {
          if (b[j] !== att || seenHead.has(j)) continue;
          const ach = chainAt(b, N, j);
          for (const st of ach.stones) seenHead.add(st);
          if (ach.libs.length === 1 && !moves.includes(ach.libs[0])) moves.push(ach.libs[0]);
        }
      }
      if (!moves.includes(ch.libs[0])) moves.push(ch.libs[0]);
      for (const m of moves) {
        const r = tryPlay(b, N, m, def, ko);
        if (!r) continue;
        if (!search(r.board, r.ko, false, depth + 1)) return false;
      }
      return true;
    }
  }
  try {
    return search(board, rootKo, true, 0);
  } catch (e) {
    if (e instanceof BudgetExceeded) return false;
    throw e;
  }
}

// 활로 2인 그룹: 공격자가 먼저 두어 축으로 잡을 수 있는 수들
function ladderAttackerFirst2Libs(board, N, loc, ko) {
  const ch = chainAt(board, N, loc);
  const att = opp(board[loc]);
  const working = [];
  for (const m of ch.libs) {
    const r = tryPlay(board, N, m, att, ko);
    if (!r) continue;
    if (ladderCaptured(r.board, N, loc, -1)) working.push(m);
  }
  return working;
}

// cb(loc, workingMoves) 를 축에 걸린 각 돌마다 호출
function iterLadders(board, N, cb, ko = -1) {
  const solved = new Map(); // stone -> {laddered, working}
  for (let i = 0; i < N * N; i++) {
    if (board[i] === EMPTY) continue;
    if (solved.has(i)) {
      const s = solved.get(i);
      if (s.laddered) cb(i, []);
      continue;
    }
    const ch = chainAt(board, N, i);
    const libs = ch.libs.length;
    if (libs !== 1 && libs !== 2) {
      for (const st of ch.stones) solved.set(st, { laddered: false });
      continue;
    }
    let laddered, working = [];
    if (libs === 1) laddered = ladderCaptured(board, N, i, -1);
    else {
      working = ladderAttackerFirst2Libs(board, N, i, ko);
      laddered = working.length > 0;
    }
    for (const st of ch.stones) solved.set(st, { laddered });
    if (laddered) cb(i, working);
  }
}

export const NUM_SPATIAL = 22, NUM_GLOBAL = 19;

// game: go.js Game. 반환: {bin: Float32Array[22*N*N] (NCHW), glob: Float32Array[19]}
export function encode(game) {
  const N = game.N, A = N * N;
  const board = game.board;
  const pla = game.toMove, op = opp(pla);
  const bin = new Float32Array(NUM_SPATIAL * A);
  const glob = new Float32Array(NUM_GLOBAL);
  const set = (ch, pos) => { bin[ch * A + pos] = 1; };

  const libCache = new Int16Array(A).fill(-1);
  for (let i = 0; i < A; i++) {
    set(0, i);
    const c = board[i];
    if (c === EMPTY) continue;
    set(c === pla ? 1 : 2, i);
    if (libCache[i] < 0) {
      const ch = chainAt(board, N, i);
      for (const s of ch.stones) libCache[s] = ch.libs.length;
    }
    const l = libCache[i];
    if (l === 1) set(3, i); else if (l === 2) set(4, i); else if (l === 3) set(5, i);
  }

  // 6: 패로 둘 수 없는 곳
  if (game.ko >= 0) set(6, game.ko);

  // 9~13: 직전 5수 (교대로 이어질 때만)
  const passEnds = game.moves.length > 0 && game.lastMove().loc === PASS && !game.over;
  const maxHist = game.over ? 1 : 5;
  const mv = game.moves, L = mv.length;
  let included = 0;
  const expectP = [op, pla, op, pla, op];
  for (let k = 0; k < Math.min(maxHist, L); k++) {
    const m = mv[L - 1 - k];
    if (m.p !== expectP[k]) break;
    included = k + 1;
    if (m.loc === PASS) glob[k] = 1;
    else set(9 + k, m.loc);
  }

  // 14~17: 축
  iterLadders(board, N, (loc, working) => {
    set(14, loc);
    if (board[loc] === op && working.length) {
      // 활로 2인 상대 그룹을 축으로 잡는 수
      for (const w of working) set(17, w);
    }
  }, game.ko);
  const st = game.states, L1 = st.length - 1;
  const prevS = included < 1 ? st[L1] : st[Math.max(0, L1 - 1)];
  iterLadders(prevS.board, N, (loc) => set(15, loc), prevS.ko);
  const prev2S = included < 2 ? prevS : st[Math.max(0, L1 - 2)];
  iterLadders(prev2S.board, N, (loc) => set(16, loc), prev2S.ko);

  // 전역 특징
  // 집 계산 규칙에서 KataGo는 착수 1수마다 1집씩 보정(chill)해 덤에 반영한다
  let whiteKomi = game.komi;
  for (const m of game.moves) if (m.loc !== PASS) whiteKomi += m.p === BLACK ? 1 : -1;
  let selfKomi = pla === WHITE ? whiteKomi : -whiteKomi;
  const clip = A + 20;
  selfKomi = Math.max(-clip, Math.min(clip, selfKomi));
  glob[5] = selfKomi / 20;
  // 6,7 단순 패 → 0 / 8 다수 자충 불가 → 0
  glob[9] = 1; // 집 계산(territory)
  glob[10] = 1; // 세키 집 불인정(한국·일본식)
  // 12,13 encore 없음
  glob[14] = passEnds ? 1 : 0;
  // 18: 집 계산 + encore 0 이면 파형 특징 없음
  return { bin, glob };
}
