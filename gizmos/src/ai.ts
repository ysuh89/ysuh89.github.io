import { Action, Card, Color, DeckTier, GameState } from './types';
import { card, limits, total, applyAction as apply, getLegalActions as legalOf, score as scoreOf, RULES } from './engine';
import { COLORS, PlayerState } from './types';

export type Policy = (s: GameState, actions: Action[]) => Action;

export const randomPolicy: Policy = (_s, acts) => acts[Math.floor(Math.random() * acts.length)];

// 카드 가치: VP + 효과 보너스 (초반엔 엔진 카드 가치를 높게)
function value(s: GameState, c: Card) {
  const p = s.players[s.current];
  const early = s.turn < 10 ? 1 : 0.3;
  const e = c.effect;
  let bonus = 0;
  if (e.kind === 'converter') bonus = 2.5 * early;
  else if (e.kind === 'trigger') bonus = 2 * early;
  else if (e.special === 'scoreEnergy') bonus = limits(p).energy * 0.6;
  else if (e.special === 'scoreTokens') bonus = p.vpTokens + 2;
  else if (e.special === 'noResearch' || e.special === 'noFile') bonus = -1;
  else bonus = 1.5 * early;
  return c.vp + bonus;
}
const byValue = (s: GameState) => (a: { cardId: number }, b: { cardId: number }) =>
  value(s, card(b.cardId)) - value(s, card(a.cardId));

// 지금 보이는 카드 중 가장 노려볼 만한 카드의 색
function neededColor(s: GameState): Color | null {
  const p = s.players[s.current];
  const pool = [...([1, 2, 3] as DeckTier[]).flatMap(t => s.display[t]), ...p.archive].map(card);
  let best: Card | null = null;
  let bestScore = -Infinity;
  for (const c of pool) {
    const have = c.color === 'multi' ? total(p.energy) : p.energy[c.color as Color];
    const deficit = Math.max(0, c.cost - have);
    if (deficit > limits(p).energy - total(p.energy) + 1) continue;
    const sc = value(s, c) / (deficit + 1);
    if (sc > bestScore) { bestScore = sc; best = c; }
  }
  if (!best || best.color === 'multi' || best.color === 'none') return null;
  return best.color;
}

const spent = (a: Action) => ('payment' in a ? total(a.payment.energy) : 0);

export const greedyPolicy: Policy = (s, acts) => {
  const of = <T extends Action['type']>(t: T) => acts.filter(a => a.type === t) as Extract<Action, { type: T }>[];
  const fallback = acts[acts.length - 1]; // endTurn / skipReward / researchPass
  const pickBest = <A extends { index: number }>(picks: A[]) => {
    const need = neededColor(s);
    return picks.find(a => s.row[a.index] === need) ?? picks[0];
  };

  switch (s.phase) {
    case 'triggers':
      return of('activate')[0] ?? fallback; // 이득 트리거는 전부 발동
    case 'rewardPick':
      return pickBest(of('rewardPick')) ?? fallback;
    case 'rewardFile':
      return of('rewardFile').sort(byValue(s))[0] ?? fallback;
    case 'rewardBuildFree':
      return of('rewardBuildFree').sort(byValue(s))[0] ?? fallback;
    case 'rewardResearch': {
      const r = of('rewardResearch');
      return r.find(a => a.tier === 3) ?? r[0] ?? fallback;
    }
    case 'research':
      return of('researchBuild').sort(byValue(s))[0] ?? of('researchFile').sort(byValue(s))[0] ?? fallback;
    case 'main': {
      const builds = of('build').sort(
        (a, b) => value(s, card(b.cardId)) - spent(b) * 0.3 - (value(s, card(a.cardId)) - spent(a) * 0.3),
      );
      if (builds[0]) return builds[0];
      const picks = of('pick');
      if (picks.length) return pickBest(picks);
      const files = of('file').sort(byValue(s));
      if (files[0]) return files[0];
      const research = of('research');
      return research.find(a => a.tier === 2) ?? research[0] ?? acts[0];
    }
    default:
      return acts[0];
  }
};

// ================= 탐색형 AI =================
// 각 선택지를 실행한 뒤 이번 턴 끝까지 그리디로 진행해 보고, 평가 함수가 가장 높은 선택지를 고름.
// 덱 순서와 랜덤 시드는 숨겨진 정보라 시뮬레이션마다 새로 섞어서(결정화) 엿보지 않음.

export type Weights = typeof DEFAULT_W;
export const DEFAULT_W = {
  energy: 0.45, matchEnergy: 0.35,
  rewardDraw: 0.55, rewardPick: 0.75, rewardFile: 0.45, rewardResearch: 0.5, rewardFree: 1.6,
  converter: 0.28, upEnergy: 0.12, upArchive: 0.1, upResearch: 0.06, discount: 0.22,
  archive: 0.35, horizon: 14, target: 0.5,
};

function progress(s: GameState) {
  return Math.max(...s.players.map(p =>
    Math.max(p.gizmos.length / RULES.endTotal, p.gizmos.filter(id => card(id).tier === 3).length / RULES.endTier3)));
}

function fireRate(c: Card) {
  const e = c.effect;
  if (e.kind !== 'trigger') return 0;
  if (e.on === 'file') return 0.3;
  if (e.fromArchive) return 0.22;
  if (e.level) return 0.2;
  const k = e.colors?.length ?? 4;
  return e.on === 'pick' ? 0.2 + 0.17 * k : 0.12 + 0.12 * k;
}

export function gizmoValue(c: Card, R: number, W: Weights = DEFAULT_W): number {
  const e = c.effect;
  if (e.kind === 'trigger') {
    const r = e.reward;
    const rv = r.kind === 'draw' ? W.rewardDraw * Math.min(r.n, 2)
      : r.kind === 'pick' ? W.rewardPick * r.n
      : r.kind === 'vp' ? r.n
      : r.kind === 'file' ? W.rewardFile
      : r.kind === 'research' ? W.rewardResearch
      : W.rewardFree;
    return rv * fireRate(c) * R;
  }
  if (e.kind === 'converter') return W.converter * R * (e.mode === 'toAny' ? 1 : 1.4);
  let v = ((e.energy ?? 0) * W.upEnergy + (e.archive ?? 0) * W.upArchive + (e.research ?? 0) * W.upResearch) * R;
  if (e.special?.startsWith('discount')) v += W.discount * R;
  return v;
}

export function evaluate(s: GameState, pid: number, W: Weights = DEFAULT_W): number {
  const p: PlayerState = s.players[pid];
  if (s.phase === 'gameover') {
    const opp = Math.max(...s.players.filter(q => q.id !== pid).map(scoreOf));
    return (scoreOf(p) - opp) * 3 + (scoreOf(p) > opp ? 50 : -50);
  }
  const R = Math.max(1, (1 - progress(s)) * W.horizon); // 남은 라운드 추정
  let v = scoreOf(p);

  // 에너지: 보이는 카드(진열대+보관함) 중 노릴 만한 색이면 가치 추가
  const visible = [...([1, 2, 3] as DeckTier[]).flatMap(t => s.display[t]), ...p.archive].map(card);
  const want: Record<string, number> = {};
  for (const c of visible) if (c.color !== 'multi' && c.color !== 'none') want[c.color] = Math.max(want[c.color] ?? 0, c.vp);
  for (const col of COLORS) v += p.energy[col] * (W.energy + (want[col] ? W.matchEnergy : 0));

  // 엔진 가치: 남은 라운드 × 발동 확률 × 보상 가치
  for (const id of p.gizmos) v += gizmoValue(card(id), R, W);

  // 목표 카드: 진열대·보관함 카드 중 곧 지을 수 있는 카드일수록 가치 (여러 턴에 걸친 저축을 반영)
  const convs = p.gizmos.filter(id => card(id).effect.kind === 'converter').length;
  const pots = visible.filter(c => c.tier > 0).map(c => {
    const have = c.color === 'multi' ? total(p.energy) : p.energy[c.color as Color] + Math.min(convs, 2) * 0.5;
    const frac = Math.min(1, have / Math.max(1, c.cost));
    return (c.vp + gizmoValue(c, R, W)) * frac * frac;
  }).sort((a, b) => b - a);
  v += W.target * ((pots[0] ?? 0) + 0.5 * (pots[1] ?? 0));

  // 보관함: 지을 수 있는 카드일수록 가치
  for (const id of p.archive) v += W.archive + card(id).vp * 0.15;
  return v;
}

function determinize(s: GameState): GameState {
  const c: GameState = structuredClone({ ...s, log: [] }); // 로그는 복제 비용만 키우므로 제외
  c.seed = (Math.random() * 2 ** 31) | 0;
  for (const t of [1, 2, 3] as DeckTier[]) {
    const d = c.decks[t];
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  }
  return c;
}

// 현재 플레이어의 턴이 끝날 때까지 그리디로 진행
function finishTurn(s: GameState, pid: number): GameState {
  let guard = 0;
  while (s.phase !== 'gameover' && s.current === pid && guard++ < 60) {
    const acts = legalOf(s);
    const a = greedyPolicy(s, acts);
    s = apply(s, a);
  }
  return s;
}

export function makeSearchPolicy(samples = 3, W: Weights = DEFAULT_W): Policy {
  return (s, acts) => {
    if (acts.length === 1) return acts[0];
    // 트리거 단계: 발동 가능한 건 거의 항상 이득이라 바로 발동 (탐색 비용 절약)
    if (s.phase === 'triggers') return acts.find(a => a.type === 'activate') ?? acts[0];
    const pid = s.current;
    let best = acts[0];
    let bestV = -Infinity;
    for (const a of acts) {
      let sum = 0;
      for (let k = 0; k < samples; k++) {
        try {
          sum += evaluate(finishTurn(apply(determinize(s), a), pid), pid, W);
        } catch { sum += -1e9; }
      }
      const v = sum / samples;
      if (v > bestV) { bestV = v; best = a; }
    }
    return best;
  };
}
// 몇 턴 앞까지 양쪽 모두 그리디로 진행해 보고 (내 평가 - 상대 평가)로 판단
export function makeLookaheadPolicy(samples = 4, turns = 4, W: Weights = DEFAULT_W): Policy {
  return (s, acts) => {
    if (acts.length === 1) return acts[0];
    if (s.phase === 'triggers') return acts.find(a => a.type === 'activate') ?? acts[0];
    const pid = s.current;
    let best = acts[0];
    let bestV = -Infinity;
    for (const a of acts) {
      let sum = 0;
      for (let k = 0; k < samples; k++) {
        try {
          let t = finishTurn(apply(determinize(s), a), pid);
          for (let i = 0; i < turns && t.phase !== 'gameover'; i++) t = finishTurn(t, t.current);
          let v = evaluate(t, pid, W);
          if (t.phase !== 'gameover') for (const q of t.players) if (q.id !== pid) v -= 0.5 * evaluate(t, q.id, W);
          sum += v;
        } catch { sum += -1e9; }
      }
      const v = sum / samples;
      if (v > bestV) { bestV = v; best = a; }
    }
    return best;
  };
}
export const searchPolicy = makeSearchPolicy(3);
