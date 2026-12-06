import { applyAction, createGame, getLegalActions, ranking, score } from './engine';
import { Policy, greedyPolicy, randomPolicy } from './ai';

function play(policies: Policy[], seed: number) {
  let s = createGame(policies.length, seed);
  for (let step = 0; s.phase !== 'gameover'; step++) {
    if (step > 20000) throw new Error('stuck');
    const acts = getLegalActions(s);
    s = applyAction(s, policies[s.current](s, acts));
  }
  return { scores: s.players.map(score), winner: ranking(s)[0].id, turns: s.turn, ended: s.endTriggered };
}

const N = Number(process.argv[2] ?? 200);
const matchups: [string, Policy[]][] = [
  ['greedy vs random', [greedyPolicy, randomPolicy]],
  ['random vs greedy', [randomPolicy, greedyPolicy]],
  ['greedy vs greedy', [greedyPolicy, greedyPolicy]],
];
for (const [name, pols] of matchups) {
  const wins = [0, 0];
  let turns = 0, ended = 0, pts = [0, 0];
  for (let i = 0; i < N; i++) {
    const r = play(pols, i + 1);
    wins[r.winner]++;
    turns += r.turns; ended += +r.ended;
    pts = pts.map((x, j) => x + r.scores[j]);
  }
  console.log(
    `${name}: P0 ${wins[0]} / P1 ${wins[1]} 승, 평균 ${(turns / N).toFixed(1)}라운드, ` +
      `평균점수 ${pts.map(x => (x / N).toFixed(1)).join(' : ')}, 정상종료 ${ended}/${N}`,
  );
}
