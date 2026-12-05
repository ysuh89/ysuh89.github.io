// 바둑 규칙 엔진 (단순 패 규칙, 자충수 금지)
export const EMPTY = 0, BLACK = 1, WHITE = 2, PASS = -1;
export const opp = (p) => 3 - p;

const NB_CACHE = new Map();
export function neighbors(N) {
  let nb = NB_CACHE.get(N);
  if (nb) return nb;
  nb = [];
  for (let i = 0; i < N * N; i++) {
    const x = i % N, y = (i / N) | 0, a = [];
    if (x > 0) a.push(i - 1);
    if (x < N - 1) a.push(i + 1);
    if (y > 0) a.push(i - N);
    if (y < N - 1) a.push(i + N);
    nb.push(a);
  }
  NB_CACHE.set(N, nb);
  return nb;
}

// 연결된 돌과 활로
export function chainAt(board, N, idx) {
  const color = board[idx];
  const nb = neighbors(N);
  const stones = [idx], libs = [];
  const seen = new Uint8Array(N * N);
  seen[idx] = 1;
  for (let k = 0; k < stones.length; k++) {
    for (const j of nb[stones[k]]) {
      if (seen[j]) continue;
      const c = board[j];
      if (c === color) { seen[j] = 1; stones.push(j); }
      else if (c === EMPTY) { seen[j] = 1; libs.push(j); }
    }
  }
  return { color, stones, libs };
}

export function libertyCount(board, N, idx) {
  return chainAt(board, N, idx).libs.length;
}

// 착수 시도. 불법이면 null. 성공하면 {board, captured:[...], ko}
export function tryPlay(board, N, idx, p, ko = -1) {
  if (idx < 0 || board[idx] !== EMPTY || idx === ko) return null;
  const nb = neighbors(N);
  const b = board.slice();
  b[idx] = p;
  const o = opp(p);
  const captured = [];
  for (const j of nb[idx]) {
    if (b[j] !== o) continue;
    const ch = chainAt(b, N, j);
    if (ch.libs.length === 0) {
      for (const s of ch.stones) { b[s] = EMPTY; captured.push(s); }
    }
  }
  const mine = chainAt(b, N, idx);
  if (mine.libs.length === 0) return null; // 자충수
  let newKo = -1;
  if (captured.length === 1 && mine.stones.length === 1 && mine.libs.length === 1) newKo = captured[0];
  return { board: b, captured, ko: newKo };
}

export function isLegal(board, N, idx, p, ko = -1) {
  if (idx === PASS) return true;
  return tryPlay(board, N, idx, p, ko) !== null;
}

export class Game {
  constructor(size = 19, komi = 6.5) {
    this.N = size;
    this.komi = komi;
    this.board = new Int8Array(size * size);
    this.toMove = BLACK;
    this.ko = -1;
    this.caps = { [BLACK]: 0, [WHITE]: 0 }; // 각 색이 잡은 돌 수
    this.moves = []; // {p, loc}
    this.states = [this.snapshot()]; // states[i] = i수 둔 뒤 상태
    this.over = false;
  }
  snapshot() {
    return { board: this.board.slice(), toMove: this.toMove, ko: this.ko, caps: { ...this.caps } };
  }
  restore(s) {
    this.board = s.board.slice();
    this.toMove = s.toMove;
    this.ko = s.ko;
    this.caps = { ...s.caps };
  }
  legal(idx) { return isLegal(this.board, this.N, idx, this.toMove, this.ko); }
  play(idx) {
    const p = this.toMove;
    if (idx === PASS) {
      this.ko = -1;
    } else {
      const r = tryPlay(this.board, this.N, idx, p, this.ko);
      if (!r) return false;
      this.board = r.board;
      this.ko = r.ko;
      this.caps[p] += r.captured.length;
    }
    this.moves.push({ p, loc: idx });
    this.toMove = opp(p);
    this.states.push(this.snapshot());
    return true;
  }
  undo(n = 1) {
    for (let i = 0; i < n && this.moves.length; i++) {
      this.moves.pop();
      this.states.pop();
    }
    this.restore(this.states[this.states.length - 1]);
    this.over = false;
  }
  lastMove() { return this.moves[this.moves.length - 1] || null; }
  twoPasses() {
    const m = this.moves, k = m.length;
    return k >= 2 && m[k - 1].loc === PASS && m[k - 2].loc === PASS;
  }
  // i수 전의 판 (0 = 현재)
  recentBoard(i) {
    const k = this.states.length - 1 - i;
    return this.states[Math.max(0, k)].board;
  }
  static fromMoves(size, komi, moves) {
    const g = new Game(size, komi);
    for (const m of moves) {
      g.toMove = m.p; // 안전장치
      if (!g.play(m.loc)) throw new Error('illegal move in history ' + m.loc);
    }
    return g;
  }
}

// 사석(죽은 돌 위치 Set) 반영 한국식 계가: 집 + 잡은 돌(사석 포함), 백 덤
export function scoreTerritory(board, N, dead, caps, komi) {
  const b = board.slice();
  const extraCaps = { [BLACK]: 0, [WHITE]: 0 };
  for (const i of dead) {
    if (b[i] === BLACK) extraCaps[WHITE]++;
    else if (b[i] === WHITE) extraCaps[BLACK]++;
    b[i] = EMPTY;
  }
  const nb = neighbors(N);
  const owner = new Int8Array(N * N); // 1 흑집, 2 백집, 0 중립/돌
  const seen = new Uint8Array(N * N);
  const terr = { [BLACK]: 0, [WHITE]: 0 };
  for (let i = 0; i < N * N; i++) {
    if (b[i] !== EMPTY || seen[i]) continue;
    const region = [i];
    seen[i] = 1;
    let touchB = false, touchW = false;
    for (let k = 0; k < region.length; k++) {
      for (const j of nb[region[k]]) {
        if (b[j] === EMPTY) { if (!seen[j]) { seen[j] = 1; region.push(j); } }
        else if (b[j] === BLACK) touchB = true;
        else touchW = true;
      }
    }
    const who = touchB && !touchW ? BLACK : touchW && !touchB ? WHITE : 0;
    if (who) {
      terr[who] += region.length;
      for (const r of region) owner[r] = who;
    }
  }
  const black = terr[BLACK] + caps[BLACK] + extraCaps[BLACK];
  const white = terr[WHITE] + caps[WHITE] + extraCaps[WHITE] + komi;
  return { black, white, terr, owner, prisoners: { [BLACK]: caps[BLACK] + extraCaps[BLACK], [WHITE]: caps[WHITE] + extraCaps[WHITE] } };
}

// 소유권(흑 관점, -1~1)으로 사석 추정: 그룹 평균이 상대 쪽으로 기울면 사석
export function estimateDead(board, N, ownershipBlack, threshold = 0.3) {
  const dead = new Set();
  const seen = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) {
    if (board[i] === EMPTY || seen[i]) continue;
    const ch = chainAt(board, N, i);
    let s = 0;
    for (const st of ch.stones) { seen[st] = 1; s += ownershipBlack[st]; }
    s /= ch.stones.length;
    if ((ch.color === BLACK && s < -threshold) || (ch.color === WHITE && s > threshold)) {
      for (const st of ch.stones) dead.add(st);
    }
  }
  return dead;
}

export function coordName(idx, N) {
  if (idx === PASS) return '패스';
  const letters = 'ABCDEFGHJKLMNOPQRST';
  return letters[idx % N] + (N - ((idx / N) | 0));
}
