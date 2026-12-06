import {
  Action, COLORS, Card, Color, DeckTier, Effect, Energy, GameEvent, GameState, Payment, PlayerState, UpgradeSpecial,
} from './types';
import { CARDS, CARD_LIST, STARTER_IDS } from './cards';

// ---- 규칙 상수 ----
export const RULES = {
  rowSize: 6,
  energyPerColor: 13,
  tier3InGame: 16, // 레벨 III는 36장 중 16장만 랜덤으로 사용
  displaySize: { 1: 4, 2: 3, 3: 2 } as Record<DeckTier, number>,
  base: { energy: 5, archive: 1, research: 3 },
  endTier3: 4,
  endTotal: 16, // 시작 기즈모 포함
  maxTurns: 200, // 안전장치
};

const TIERS: DeckTier[] = [1, 2, 3];
type Converter = Card & { effect: Extract<Effect, { kind: 'converter' }> };
type BuildCtx = { fromArchive?: boolean; fromResearch?: boolean };

// ---- 유틸 ----
export const E0 = (): Energy => ({ red: 0, yellow: 0, blue: 0, black: 0 });
export const total = (e: Energy) => COLORS.reduce((s, c) => s + e[c], 0);
export const card = (id: number): Card => {
  const c = CARDS[id];
  if (!c) throw new Error(`unknown card ${id}`);
  return c;
};
const has = (p: PlayerState, sp: UpgradeSpecial) =>
  p.gizmos.filter(id => { const e = card(id).effect; return e.kind === 'upgrade' && e.special === sp; }).length;

function rand(s: GameState) {
  // mulberry32: 시드를 상태에 저장해서 리플레이·온라인 동기화 가능
  let t = (s.seed = (s.seed + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle<T>(s: GameState, a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function drawEnergy(s: GameState): Color | null {
  let r = Math.floor(rand(s) * total(s.dispenser));
  for (const c of COLORS) {
    if (r < s.dispenser[c]) { s.dispenser[c]--; return c; }
    r -= s.dispenser[c];
  }
  return null;
}
function refillRow(s: GameState) {
  while (s.row.length < RULES.rowSize) {
    const c = drawEnergy(s);
    if (!c) break;
    s.row.push(c);
  }
}
function refillDisplay(s: GameState) {
  for (const t of TIERS)
    while (s.display[t].length < RULES.displaySize[t] && s.decks[t].length) s.display[t].push(s.decks[t].shift()!);
}

export function limits(p: PlayerState) {
  const l = { ...RULES.base };
  for (const id of p.gizmos) {
    const e = card(id).effect;
    if (e.kind === 'upgrade') {
      l.energy += e.energy ?? 0;
      l.archive += e.archive ?? 0;
      l.research += e.research ?? 0;
    }
  }
  return l;
}
const canFile = (p: PlayerState) => !has(p, 'noFile') && p.archive.length < limits(p).archive;
const canResearch = (p: PlayerState) => !has(p, 'noResearch');
const hasRoom = (p: PlayerState) => total(p.energy) < limits(p).energy;

export function score(p: PlayerState) {
  let sc = p.vpTokens + p.gizmos.reduce((s, id) => s + card(id).vp, 0);
  sc += has(p, 'scoreEnergy') * total(p.energy);
  sc += has(p, 'scoreTokens') * p.vpTokens;
  return sc;
}
// 동점: 지은 기즈모 수 → 남은 에너지 → 턴 순서가 늦은 쪽
export function ranking(s: GameState) {
  const key = (p: PlayerState) => [score(p), p.gizmos.length, total(p.energy), p.id];
  return [...s.players].sort((a, b) => {
    const ka = key(a), kb = key(b);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return kb[i] - ka[i];
    return 0;
  });
}

// ---- 생성 ----
export function createGame(numPlayers = 2, seed = Date.now()): GameState {
  const dispenser = E0();
  for (const c of COLORS) dispenser[c] = RULES.energyPerColor;
  const s: GameState = {
    seed, turn: 1, current: 0, row: [], dispenser,
    players: [],
    decks: { 1: [], 2: [], 3: [] },
    display: { 1: [], 2: [], 3: [] },
    phase: 'main', researchCards: [], pendingPicks: 0, endTriggered: false, log: [],
  };
  const starters = shuffle(s, [...STARTER_IDS]);
  s.players = Array.from({ length: numPlayers }, (_, id) => ({
    id, energy: E0(), gizmos: [starters[id]], archive: [], vpTokens: 0, triggered: [], used: [],
  }));
  for (const t of TIERS) s.decks[t] = shuffle(s, CARD_LIST.filter(c => c.tier === t).map(c => c.id));
  s.decks[3] = s.decks[3].slice(0, RULES.tier3InGame);
  refillDisplay(s);
  refillRow(s);
  return s;
}

// ---- 지불 계산 ----
export function discount(p: PlayerState, c: Card, ctx: BuildCtx) {
  return (c.tier === 2 ? has(p, 'discountLevel2') : 0)
    + (ctx.fromArchive ? has(p, 'discountFromArchive') : 0)
    + (ctx.fromResearch ? has(p, 'discountFromResearch') : 0);
}

// 변환기 사용 조합을 전부 시도해서 에너지를 가장 적게 쓰는 방법을 찾음 (각 변환기는 건설 1회당 1번)
export function findPayment(p: PlayerState, target: Card, ctx: BuildCtx = {}): Payment | null {
  const need = Math.max(0, target.cost - discount(p, target, ctx));
  const multi = target.color === 'multi';
  const convs = p.gizmos.map(card).filter((g): g is Converter => g.effect.kind === 'converter')
    // multi 카드는 어떤 색이든 내면 되므로 1:1 변환은 의미 없음
    .filter(g => !(multi && g.effect.mode !== 'double'));
  const maxUses = convs.map(g => (g.effect.mode === 'toAny2' ? 2 : 1));

  let best: Payment | null = null;
  let bestSpent = Infinity;
  const uses = convs.map(() => 0);
  const tryCombo = () => {
    const e = { ...p.energy };
    const spentE = E0();
    let units = 0;
    for (let i = 0; i < convs.length; i++) {
      const eff = convs[i].effect;
      const pool = eff.from === 'any' ? [...COLORS] : eff.from;
      for (let k = 0; k < uses[i]; k++) {
        let cands: Color[];
        if (eff.mode === 'double') cands = pool.filter(x => multi || x === target.color);
        else cands = pool.filter(x => x !== target.color);
        cands = cands.filter(x => e[x] > 0).sort((a, b) => e[b] - e[a]);
        if (!cands.length) return;
        e[cands[0]]--; spentE[cands[0]]++;
        units += eff.mode === 'double' ? 2 : 1;
      }
    }
    let rem = Math.max(0, need - units);
    if (multi) {
      if (total(e) < rem) return;
      while (rem > 0) { // 가장 많은 색부터 지불
        const c = [...COLORS].sort((a, b) => e[b] - e[a])[0];
        e[c]--; spentE[c]++; rem--;
      }
    } else {
      const c = target.color as Color;
      if (e[c] < rem) return;
      spentE[c] += rem;
    }
    const spent = total(spentE);
    if (spent < bestSpent) {
      bestSpent = spent;
      best = { energy: spentE, converters: convs.map((g, i) => ({ id: g.id, uses: uses[i] })).filter(u => u.uses) };
    }
  };
  const rec = (i: number) => {
    if (i === convs.length) return tryCombo();
    for (let u = 0; u <= maxUses[i]; u++) { uses[i] = u; rec(i + 1); }
    uses[i] = 0;
  };
  rec(0);
  return best;
}

// ---- 트리거 ----
function matches(gizmoId: number, ev: GameEvent): boolean {
  const e = card(gizmoId).effect;
  if (e.kind !== 'trigger' || e.on !== ev.on) return false;
  if (e.fromArchive && !ev.fromArchive) return false;
  if (e.level && ev.level !== e.level) return false;
  if (e.colors && !(ev.color === 'multi' || (ev.color && e.colors.includes(ev.color as Color)))) return false;
  return true;
}
// 이벤트가 생긴 순간 이미 지어져 있던 기즈모만 발동 대상이 됨 (방금 지은 기즈모는 자기 건설로 발동 불가)
function emit(s: GameState, ev: GameEvent) {
  const p = s.players[s.current];
  for (const id of p.gizmos)
    if (!p.triggered.includes(id) && !p.used.includes(id) && matches(id, ev)) p.triggered.push(id);
}
function rewardPossible(s: GameState, p: PlayerState, id: number) {
  const e = card(id).effect;
  if (e.kind !== 'trigger') return false;
  const displayAll = TIERS.flatMap(t => s.display[t]);
  switch (e.reward.kind) {
    case 'draw': return hasRoom(p) && total(s.dispenser) > 0;
    case 'pick': return hasRoom(p) && s.row.length > 0;
    case 'vp': return true;
    case 'file': return canFile(p) && displayAll.length > 0;
    case 'research': return canResearch(p) && TIERS.some(t => s.decks[t].length);
    case 'buildFreeL1': return [...s.display[1], ...p.archive].some(id => card(id).tier === 1);
  }
}

// ---- 합법 행동 목록: 사람 UI와 AI가 똑같이 이걸 씀 ----
export function getLegalActions(s: GameState): Action[] {
  const p = s.players[s.current];
  const displayAll = TIERS.flatMap(t => s.display[t]);
  const pickIdx = () => [...new Map(s.row.map((c, i) => [c, i])).values()]; // 같은 색은 한 번만
  const decksLeft = TIERS.filter(t => s.decks[t].length);

  switch (s.phase) {
    case 'main': {
      const acts: Action[] = [];
      if (canFile(p)) displayAll.forEach(cardId => acts.push({ type: 'file', cardId }));
      if (hasRoom(p)) pickIdx().forEach(index => acts.push({ type: 'pick', index }));
      for (const cardId of displayAll) {
        const payment = findPayment(p, card(cardId));
        if (payment) acts.push({ type: 'build', cardId, payment });
      }
      for (const cardId of p.archive) {
        const payment = findPayment(p, card(cardId), { fromArchive: true });
        if (payment) acts.push({ type: 'build', cardId, payment });
      }
      if (canResearch(p)) decksLeft.forEach(tier => acts.push({ type: 'research', tier }));
      return acts.length ? acts : [{ type: 'endTurn' }];
    }
    case 'research': {
      const acts: Action[] = [];
      for (const cardId of s.researchCards) {
        const payment = findPayment(p, card(cardId), { fromResearch: true });
        if (payment) acts.push({ type: 'researchBuild', cardId, payment });
        if (canFile(p)) acts.push({ type: 'researchFile', cardId });
      }
      acts.push({ type: 'researchPass' });
      return acts;
    }
    case 'triggers':
      return [
        ...p.triggered
          .filter(id => !p.used.includes(id) && rewardPossible(s, p, id))
          .map(gizmoId => ({ type: 'activate', gizmoId }) as Action),
        { type: 'endTurn' },
      ];
    case 'rewardPick':
      return [...(hasRoom(p) ? pickIdx().map(index => ({ type: 'rewardPick', index }) as Action) : []), { type: 'skipReward' }];
    case 'rewardFile':
      return [...(canFile(p) ? displayAll.map(cardId => ({ type: 'rewardFile', cardId }) as Action) : []), { type: 'skipReward' }];
    case 'rewardResearch':
      return [...decksLeft.map(tier => ({ type: 'rewardResearch', tier }) as Action), { type: 'skipReward' }];
    case 'rewardBuildFree':
      return [
        ...[...s.display[1], ...p.archive]
          .filter(id => card(id).tier === 1)
          .map(cardId => ({ type: 'rewardBuildFree', cardId }) as Action),
        { type: 'skipReward' },
      ];
    case 'gameover':
      return [];
  }
}

// ---- 상태 전이 ----
function takeFromDisplay(s: GameState, cardId: number) {
  for (const t of TIERS) {
    const i = s.display[t].indexOf(cardId);
    if (i >= 0) { s.display[t].splice(i, 1); refillDisplay(s); return true; }
  }
  return false;
}
function pay(s: GameState, p: PlayerState, payment: Payment) {
  for (const c of COLORS) {
    if (p.energy[c] < payment.energy[c]) throw new Error('energy not enough');
    p.energy[c] -= payment.energy[c];
    s.dispenser[c] += payment.energy[c]; // 쓴 에너지는 디스펜서로 복귀
  }
}
function pickFromRow(s: GameState, p: PlayerState, index: number) {
  if (!hasRoom(p)) throw new Error('energy full');
  const [c] = s.row.splice(index, 1);
  p.energy[c]++;
  refillRow(s);
  emit(s, { on: 'pick', color: c });
}
function fileCard(s: GameState, p: PlayerState, cardId: number) {
  if (!canFile(p)) throw new Error('cannot file');
  p.archive.push(cardId);
  emit(s, { on: 'file' });
}
// 건설: 이벤트를 먼저 발생시킨 뒤 기즈모를 추가해서 자기 자신은 발동되지 않게 함
function buildCard(s: GameState, p: PlayerState, cardId: number, fromArchive: boolean) {
  const c = card(cardId);
  emit(s, { on: 'build', color: c.color, fromArchive, level: c.tier });
  p.gizmos.push(cardId);
  checkEnd(s);
}
function takeForBuild(s: GameState, p: PlayerState, cardId: number) {
  const i = p.archive.indexOf(cardId);
  if (i >= 0) { p.archive.splice(i, 1); return true; }
  if (!takeFromDisplay(s, cardId)) throw new Error('not buildable');
  return false;
}
function finishResearch(s: GameState) {
  if (s.researchTier) s.decks[s.researchTier].push(...s.researchCards); // 남은 카드는 덱 아래로
  s.researchCards = [];
  s.researchTier = undefined;
  s.phase = 'triggers';
}
function startResearch(s: GameState, p: PlayerState, tier: DeckTier) {
  if (!canResearch(p)) throw new Error('cannot research');
  s.researchTier = tier;
  s.researchCards = s.decks[tier].splice(0, limits(p).research);
  s.phase = 'research';
}
function checkEnd(s: GameState) {
  for (const p of s.players)
    if (p.gizmos.length >= RULES.endTotal || p.gizmos.filter(id => card(id).tier === 3).length >= RULES.endTier3)
      s.endTriggered = true;
}

export function applyAction(prev: GameState, a: Action): GameState {
  const s: GameState = structuredClone(prev);
  const p = s.players[s.current];
  s.log.push(`T${s.turn} P${p.id} ${JSON.stringify(a)}`);

  switch (a.type) {
    case 'file':
    case 'rewardFile':
      if (!takeFromDisplay(s, a.cardId)) throw new Error('not in display');
      fileCard(s, p, a.cardId);
      s.phase = 'triggers';
      break;
    case 'pick':
      pickFromRow(s, p, a.index);
      s.phase = 'triggers';
      break;
    case 'rewardPick':
      pickFromRow(s, p, a.index);
      if (--s.pendingPicks <= 0) s.phase = 'triggers';
      break;
    case 'build': {
      const ctx = { fromArchive: p.archive.includes(a.cardId) };
      const valid = findPayment(p, card(a.cardId), ctx);
      if (!valid || total(a.payment.energy) < total(valid.energy)) throw new Error('invalid payment');
      takeForBuild(s, p, a.cardId);
      pay(s, p, a.payment);
      buildCard(s, p, a.cardId, ctx.fromArchive);
      s.phase = 'triggers';
      break;
    }
    case 'research':
      startResearch(s, p, a.tier);
      break;
    case 'researchFile':
      s.researchCards = s.researchCards.filter(id => id !== a.cardId);
      fileCard(s, p, a.cardId);
      finishResearch(s);
      break;
    case 'researchBuild': {
      if (!findPayment(p, card(a.cardId), { fromResearch: true })) throw new Error('invalid payment');
      s.researchCards = s.researchCards.filter(id => id !== a.cardId);
      pay(s, p, a.payment);
      buildCard(s, p, a.cardId, false);
      finishResearch(s);
      break;
    }
    case 'researchPass':
      finishResearch(s);
      break;
    case 'activate': {
      const e = card(a.gizmoId).effect;
      if (e.kind !== 'trigger' || !p.triggered.includes(a.gizmoId) || p.used.includes(a.gizmoId))
        throw new Error('cannot activate');
      p.used.push(a.gizmoId);
      const r = e.reward;
      switch (r.kind) {
        case 'draw':
          for (let i = 0; i < r.n && hasRoom(p); i++) {
            const c = drawEnergy(s);
            if (c) p.energy[c]++;
          }
          break;
        case 'vp': p.vpTokens += r.n; break;
        case 'pick': s.pendingPicks = r.n; s.phase = 'rewardPick'; break;
        case 'file': s.phase = 'rewardFile'; break;
        case 'research': s.phase = 'rewardResearch'; break;
        case 'buildFreeL1': s.phase = 'rewardBuildFree'; break;
      }
      break;
    }
    case 'rewardResearch':
      startResearch(s, p, a.tier);
      break;
    case 'rewardBuildFree': {
      if (card(a.cardId).tier !== 1) throw new Error('not level I');
      const fromArchive = takeForBuild(s, p, a.cardId);
      buildCard(s, p, a.cardId, fromArchive);
      s.phase = 'triggers';
      break;
    }
    case 'skipReward':
      s.pendingPicks = 0;
      s.phase = 'triggers';
      break;
    case 'endTurn':
      p.used = [];
      p.triggered = [];
      s.current = (s.current + 1) % s.players.length;
      if (s.current === 0) s.turn++;
      // 종료 조건이 걸리면 그 라운드 마지막 플레이어까지 진행
      if ((s.endTriggered && s.current === 0) || s.turn > RULES.maxTurns) s.phase = 'gameover';
      else s.phase = 'main';
      break;
  }
  return s;
}
