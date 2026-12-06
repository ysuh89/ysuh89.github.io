import { Action, Card, Color, DeckTier, GameState } from './types';
import { card, limits, total } from './engine';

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
