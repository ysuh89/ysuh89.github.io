import { Action, COLORS, Card, Color, DeckTier, GameState } from './types';
import { applyAction, card, createGame, findPayment, getLegalActions, limits, ranking, score, total } from './engine';
import { Policy, greedyPolicy, makeLookaheadPolicy, makeSearchPolicy } from './ai';

type Level = 'easy' | 'normal' | 'hard';
const LEVELS: Record<Level, { ko: string; desc: string; policy: Policy }> = {
  easy: { ko: '쉬움', desc: '눈앞의 이득만 봐요', policy: greedyPolicy },
  normal: { ko: '보통', desc: '이번 턴 끝까지 계산해요', policy: makeSearchPolicy(3) },
  hard: { ko: '어려움', desc: '몇 턴 앞까지 내다봐요', policy: makeLookaheadPolicy(8, 8) },
};

const HUMAN = 0;
const AI = 1;
const SAVE_KEY = 'gizmos-save-v1';
const TIERS: DeckTier[] = [3, 2, 1];
const ROMAN = ['0', 'I', 'II', 'III'];
const KO: Record<Color, string> = { red: '빨강', yellow: '노랑', blue: '파랑', black: '검정' };

let s: GameState;
let sheet: { cardId: number; where: 'display' | 'archive' | 'gizmo' } | null = null;
let showOpp = false;
let showHelp = false;
let showNew = false;
let level: Level = 'hard';
let mode: ActKind | null = null; // 메인 단계에서 고른 행동
let aiBusy = false;
let log: string[] = [];

const app = document.getElementById('app')!;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ---------- 저장 ----------
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ s, log, level })); } catch { /* 저장 불가 환경 */ }
}
function load(): boolean {
  try {
    const t = localStorage.getItem(SAVE_KEY);
    if (!t) return false;
    const d = JSON.parse(t);
    if (!d?.s?.players) return false;
    s = d.s; log = d.log ?? []; level = d.level in LEVELS ? d.level : 'easy';
    return true;
  } catch { return false; }
}
function newGame(lv: Level = level) {
  level = lv;
  showNew = false;
  s = createGame(2, (Math.random() * 2 ** 31) | 0);
  log = [];
  sheet = null;
  mode = null;
  save();
  render();
}

// ---------- 표시용 텍스트 ----------
const dot = (c: Color | 'multi' | 'none' | 'any') => `<i class="m m-${c}"></i>`;

// 행동마다 고정 색·기호: 카드 효과, 버튼, 로그에서 모두 같은 표시를 씀
type ActKind = 'pick' | 'draw' | 'build' | 'file' | 'research';
const ACT: Record<ActKind, { ko: string; sym: string }> = {
  pick: { ko: '집기', sym: '✋' },
  draw: { ko: '뽑기', sym: '🎲' },
  build: { ko: '건설', sym: '🔧' },
  file: { ko: '보관', sym: '📥' },
  research: { ko: '연구', sym: '🔍' },
};
const pill = (k: ActKind, extra = '') => `<span class="act a-${k}">${ACT[k].sym}${ACT[k].ko}${extra}</span>`;
const dots = (cs: Color[]) => cs.map(dot).join('<span class="or">/</span>');

function effectHTML(c: Card): string {
  const e = c.effect;
  if (e.kind === 'upgrade') {
    const parts: string[] = [];
    if (e.energy) parts.push(`에너지 한도 +${e.energy}`);
    if (e.archive) parts.push(`${pill('file')} 한도 +${e.archive}`);
    if (e.research) parts.push(`${pill('research')} +${e.research}장`);
    const sp: Record<string, string> = {
      discountLevel2: `II ${pill('build')} 1 할인`,
      discountFromArchive: `보관함 ${pill('build')} 1 할인`,
      discountFromResearch: `연구 ${pill('build')} 1 할인`,
      noResearch: `<s>${pill('research')}</s> 불가`,
      noFile: `<s>${pill('file')}</s> 불가`,
      scoreEnergy: '종료 시 남은 에너지 = 점수',
      scoreTokens: '종료 시 토큰 수 = 점수',
    };
    if (e.special) parts.push(sp[e.special]);
    return `<div class="kind k-up">업그레이드</div><div class="lines">${parts.join('<br>')}</div>`;
  }
  if (e.kind === 'converter') {
    const from = e.from === 'any' ? dot('any') : dots(e.from);
    const body =
      e.mode === 'toAny' ? `${from} → ${dot('any')}`
      : e.mode === 'toAny2' ? `${from} → ${dot('any')} <small>×2까지</small>`
      : `${from} → ${from}${from}`;
    return `<div class="kind k-cv">변환 <small>건설 때</small></div><div class="lines conv">${body}</div>`;
  }
  const when =
    e.on === 'pick' ? `${dots(e.colors ?? [])} ${pill('pick')}`
    : e.on === 'file' ? pill('file')
    : e.fromArchive ? `보관함 ${pill('build')}`
    : e.level ? `II ${pill('build')}`
    : `${dots(e.colors ?? [])} ${pill('build')}`;
  const r = e.reward;
  const what =
    r.kind === 'draw' ? pill('draw', r.n > 1 ? ` ×${r.n}` : '')
    : r.kind === 'pick' ? pill('pick', r.n > 1 ? ` ×${r.n}` : '')
    : r.kind === 'vp' ? `<b class="tok">토큰 +${r.n}</b>`
    : r.kind === 'file' ? pill('file')
    : r.kind === 'research' ? pill('research')
    : `I ${pill('build', ' 무료')}`;
  return `<div class="trig"><div class="when"><small>할 때</small>${when}</div><div class="then"><small>효과</small>${what}</div></div>`;
}

// 보드 열 정의: 열 자체가 종류·조건 행동을 나타내므로 카드에는 색과 효과만 표시
const isTrig = (c: Card, on: string) => c.effect.kind === 'trigger' && c.effect.on === on;
const BOARD_COLS: { title: string; cls: string; f: (c: Card) => boolean }[] = [
  { title: '⬆업글', cls: 'k-upc', f: c => c.effect.kind === 'upgrade' },
  { title: '🔄변환', cls: 'k-cvc', f: c => c.effect.kind === 'converter' },
  { title: '📥보관', cls: 'a-file', f: c => isTrig(c, 'file') },
  { title: '✋집기', cls: 'a-pick', f: c => isTrig(c, 'pick') },
  { title: '🔧건설', cls: 'a-build', f: c => isTrig(c, 'build') },
];

const TYPE_SYM = (c: Card) =>
  c.effect.kind === 'upgrade' ? '⬆' : c.effect.kind === 'converter' ? '🔄' : ACT[c.effect.on].sym;

function compactHTML(c: Card, cls = '', attrs = '', archived = false): string {
  const e = c.effect;
  let body = '';
  if (e.kind === 'upgrade') {
    const sp: Record<string, string> = {
      discountLevel2: 'II🔧-1', discountFromArchive: '📥🔧-1', discountFromResearch: '🔍🔧-1',
      noResearch: '🔍✕', noFile: '📥✕', scoreEnergy: '🔋=점', scoreTokens: '토큰=점',
    };
    body = [e.energy && `🔋+${e.energy}`, e.archive && `📥+${e.archive}`, e.research && `🔍+${e.research}`,
      e.special && sp[e.special]].filter(Boolean).join(' ');
  } else if (e.kind === 'converter') {
    const from = e.from === 'any' ? dot('any') : dots(e.from);
    body = e.mode === 'toAny' ? `${from}→${dot('any')}` : e.mode === 'toAny2' ? `${from}→${dot('any')}×2` : `${from}→×2`;
  } else {
    const cond = e.fromArchive ? '📥' : e.level ? 'II' : e.colors ? dots(e.colors) : '';
    const r = e.reward;
    const what =
      r.kind === 'vp' ? `<b class="tok">+${r.n}</b>`
      : r.kind === 'buildFreeL1' ? '🔧I'
      : `${ACT[r.kind].sym}${'n' in r && r.n > 1 ? '×' + r.n : ''}`;
    body = `${cond}→${what}`;
  }
  const vp = e.kind === 'upgrade' && (e.special === 'scoreEnergy' || e.special === 'scoreTokens') ? '?' : c.vp;
  // 보관함 카드는 지어야 하니 비용과 종류를 앞에 표시
  const pre = archived ? `<b class="ccost">${c.cost}</b>${TYPE_SYM(c)}` : '';
  return `<div class="cc c-${c.color} ${cls}" ${attrs}><span class="cbody">${pre}${body}</span><span class="cvp">${vp}</span></div>`;
}

function cardHTML(c: Card, cls = '', attrs = '') {
  const cost = c.color === 'multi' ? `<b class="cost cost-multi">${c.cost}</b>` : `<b class="cost">${c.cost}</b>`;
  const vp = c.effect.kind === 'upgrade' && (c.effect.special === 'scoreEnergy' || c.effect.special === 'scoreTokens')
    ? '?' : String(c.vp);
  return `<div class="card c-${c.color} ${cls}" ${attrs}>
    <div class="ch">${c.tier ? cost : '<b class="cost">시작</b>'}<span class="tier">${ROMAN[c.tier]}</span><span class="vp">${vp}</span></div>
    <div class="cb">${effectHTML(c)}</div>
  </div>`;
}

function energyHTML(e: GameState['players'][number]['energy']) {
  return COLORS.filter(c => e[c]).map(c => `<span class="en">${dot(c)}${e[c]}</span>`).join('') || '<span class="mute">없음</span>';
}

function describe(st: GameState, a: Action): string | null {
  const name = (id: number) => { const c = card(id); return `${ROMAN[c.tier]} ${c.color === 'multi' ? '멀티' : KO[c.color as Color] ?? ''}`; };
  switch (a.type) {
    case 'pick': case 'rewardPick': return `${pill('pick')} ${dot(st.row[a.index])}`;
    case 'file': case 'rewardFile': case 'researchFile': return `${pill('file')} ${name(a.cardId)}`;
    case 'build': case 'researchBuild': return `${pill('build')} ${name(a.cardId)}`;
    case 'rewardBuildFree': return `${pill('build', ' 무료')} ${name(a.cardId)}`;
    case 'research': case 'rewardResearch': return `${pill('research')} 레벨 ${ROMAN[a.tier]}`;
    case 'activate': {
      const e = card(a.gizmoId).effect;
      if (e.kind !== 'trigger') return null;
      const r = e.reward;
      return `⚡ 발동 → ${r.kind === 'vp' ? `토큰 +${r.n}` : r.kind === 'buildFreeL1' ? pill('build', ' 무료') : pill(r.kind)}`;
    }
    default: return null;
  }
}

// ---------- 행동 ----------
const myTurn = () => s.current === HUMAN && s.phase !== 'gameover';
const legal = () => (myTurn() ? getLegalActions(s) : []);

function act(a: Action) {
  const d = describe(s, a);
  if (d) pushLog(`나: ${d}`);
  s = applyAction(s, a);
  sheet = null;
  mode = null;
  autoAdvance();
  save();
  render();
  runAI();
}
// 발동할 트리거가 없으면 턴을 자동으로 넘김
function autoAdvance() {
  if (s.current === HUMAN && s.phase === 'triggers') {
    const acts = getLegalActions(s);
    if (acts.length === 1 && acts[0].type === 'endTurn') s = applyAction(s, acts[0]);
  }
}
function pushLog(t: string) {
  log.push(t);
  if (log.length > 30) log = log.slice(-30);
}

async function runAI() {
  if (aiBusy) return;
  aiBusy = true;
  while (s.phase !== 'gameover' && s.current === AI) {
    await sleep(500);
    const a = LEVELS[level].policy(s, getLegalActions(s));
    const d = describe(s, a);
    if (d) pushLog(`AI: ${d}`);
    s = applyAction(s, a);
    save();
    render();
  }
  aiBusy = false;
  render();
}

// ---------- 렌더 ----------
function prompt(): string {
  if (s.phase === 'gameover') return '게임 종료';
  if (s.current === AI) return 'AI 차례…';
  switch (s.phase) {
    case 'main':
      return mode === 'pick' ? `${pill('pick')} 에너지 줄에서 구슬을 고르세요`
        : mode === 'build' ? `${pill('build')} 지을 카드를 고르세요 (진열대·보관함)`
        : mode === 'file' ? `${pill('file')} 보관함에 넣을 카드를 고르세요`
        : mode === 'research' ? `${pill('research')} 연구할 덱을 고르세요`
        : '이번 턴에 할 행동을 고르세요';
    case 'triggers': return '⚡ 빛나는 기즈모를 눌러 발동하세요';
    case 'rewardPick': return `${pill('pick')} 보상: 구슬을 고르세요 (남은 ${s.pendingPicks}번)`;
    case 'rewardFile': return `${pill('file')} 보상: 보관할 카드를 고르세요`;
    case 'rewardResearch': return `${pill('research')} 보상: 연구할 덱을 고르세요`;
    case 'rewardBuildFree': return `${pill('build', ' 무료')} 보상: 레벨 I 카드를 고르세요`;
    case 'research': return `${pill('build')} 또는 ${pill('file')} 할 카드를 고르세요`;
    default: return '';
  }
}

function render() {
  const acts = legal();
  const me = s.players[HUMAN];
  const ai = s.players[AI];
  const lm = limits(me);
  const la = limits(ai);

  const pickable = new Set(
    acts.filter(a => a.type === 'pick' || a.type === 'rewardPick').map(a => s.row[(a as { index: number }).index]),
  );
  const researchable = new Set(acts.filter(a => a.type === 'research' || a.type === 'rewardResearch').map(a => (a as { tier: DeckTier }).tier));
  const inMain = s.phase === 'main';
  const has = (types: Action['type'][], id: number) => acts.some(a => types.includes(a.type) && 'cardId' in a && a.cardId === id);
  // 메인 단계에선 고른 행동의 대상만, 보상 단계에선 보상 대상만 표시
  const marketCls = (id: number) =>
    !inMain ? (has(['rewardFile'], id) ? 'can can-file' : has(['rewardBuildFree'], id) ? 'can can-build' : '')
    : mode === 'build' ? (has(['build'], id) ? 'can can-build' : 'dim')
    : mode === 'file' ? (has(['file'], id) ? 'can can-file' : 'dim')
    : mode ? 'dim' : '';
  const showPick = !inMain || mode === 'pick';
  const showResearch = !inMain || mode === 'research';
  const count = (t: Action['type']) => acts.filter(a => a.type === t).length;
  const activatable = new Set(acts.filter(a => a.type === 'activate').map(a => (a as { gizmoId: number }).gizmoId));

  const footerBtns: string[] = [];
  if (inMain && myTurn()) {
    const n: Record<ActKind, number> = {
      pick: pickable.size, build: count('build'), file: count('file'), research: count('research'), draw: 0,
    };
    for (const k of ['pick', 'build', 'file', 'research'] as ActKind[])
      footerBtns.push(`<button class="abtn a-${k} ${mode === k ? 'on' : ''}" data-mode="${k}" ${n[k] ? '' : 'disabled'}>
        <span class="sym">${ACT[k].sym}</span>${ACT[k].ko}<small>${k === 'research' ? '' : n[k]}</small></button>`);
  }
  if (acts.some(a => a.type === 'endTurn') && s.phase === 'triggers') footerBtns.push('<button class="btn" data-do="endTurn">턴 종료</button>');
  if (acts.length === 1 && acts[0].type === 'endTurn' && inMain) footerBtns.push('<button class="btn" data-do="endTurn">패스</button>');
  if (acts.some(a => a.type === 'skipReward')) footerBtns.push('<button class="btn ghost" data-do="skipReward">건너뛰기</button>');

  // 원작 개인 보드처럼 기즈모 종류별 열로 나눔
  // BGA 개인 보드처럼: 한 줄 헤더 아래 업그레이드·변환·보관·집기·건설·보관함 6열
  const board = (p: typeof me, interactive: boolean) => {
    const lim = limits(p).archive;
    const cols = BOARD_COLS.map(col => {
      const list = p.gizmos.filter(id => col.f(card(id)));
      return `<div class="bcol ${col.cls}">${list.map(id => {
        const on = interactive && activatable.has(id);
        const used = interactive && p.used.includes(id);
        return compactHTML(card(id), `${on ? 'glow' : ''} ${used ? 'used' : ''}`, `data-gizmo="${id}"`);
      }).join('')}</div>`;
    });
    const slots = Math.max(lim, p.archive.length);
    cols.push(`<div class="bcol arch">${Array.from({ length: slots }, (_, i) => {
      const id = p.archive[i];
      if (id === undefined) return '<div class="aslot"></div>';
      return compactHTML(card(id), `archived ${interactive ? marketCls(id) : ''}`, interactive ? `data-archive="${id}"` : `data-gizmo="${id}"`, true);
    }).join('')}</div>`);
    const heads = [...BOARD_COLS.map(c => `<div class="bh ${c.cls}">${c.title}</div>`),
      `<div class="bh arch">${ACT.file.sym}보관함<small>${p.archive.length}/${lim}</small></div>`];
    return `<div class="board"><div class="bhead">${heads.join('')}</div><div class="bbody">${cols.join('')}</div></div>`;
  };

  const l3 = (p: typeof me) => p.gizmos.filter(id => card(id).tier === 3).length;

  app.innerHTML = `
  <header>
    <h1>기즈모</h1>
    <span class="round">AI ${LEVELS[level].ko} · 라운드 ${s.turn}${s.endTriggered ? ' · <b class="last">마지막 라운드</b>' : ''}</span>
    <button class="icon" data-do="help" aria-label="규칙">?</button>
    <button class="icon" data-do="new" aria-label="새 게임">↺</button>
  </header>

  <section class="panel opp ${s.current === AI ? 'turn' : ''}">
    <div class="who"><b>AI</b><span class="score">${score(ai)}점</span></div>
    <div class="stats">
      <span>${energyHTML(ai.energy)} <small>${total(ai.energy)}/${la.energy}</small></span>
      <span>기즈모 ${ai.gizmos.length}/16 · III ${l3(ai)}/4</span>
      <span>토큰 ${ai.vpTokens}</span>
    </div>
    ${board(ai, false)}
  </section>

  <section class="rowwrap">
    <div class="rowlabel">에너지 줄 <small>디스펜서 ${total(s.dispenser)}</small></div>
    <div class="erow">${s.row.map((c, i) => `<button class="marble m-${c} ${pickable.has(c) && showPick ? 'can' : ''}" data-pick="${i}" ${pickable.has(c) ? '' : 'disabled'} aria-label="${KO[c]}"></button>`).join('')}</div>
  </section>

  <section class="market">
    ${TIERS.map(t => `<div class="tierrow t${t}">
      <button class="deck ${researchable.has(t) && showResearch ? 'can' : ''}" data-research="${t}" ${researchable.has(t) ? '' : 'disabled'}>
        <b>${ROMAN[t]}</b><small>${s.decks[t].length}장</small><span>연구</span>
      </button>
      <div class="cards">${s.display[t].map(id => cardHTML(card(id), marketCls(id), `data-market="${id}"`)).join('')}</div>
    </div>`).join('')}
  </section>

  <section class="panel mine ${s.current === HUMAN ? 'turn' : ''}">
    <div class="who"><b>나</b><span class="score">${score(me)}점</span>
      <span class="mute">기즈모 ${me.gizmos.length}/16 · III ${l3(me)}/4 · 토큰 ${me.vpTokens}</span></div>
    <div class="myenergy">${energyHTML(me.energy)} <small>${total(me.energy)}/${lm.energy}</small>
      <span class="mute">· ${ACT.research.sym}연구 ${lm.research}장</span></div>
    ${board(me, true)}
  </section>

  <div class="log">${log.slice(-4).reverse().map(t => `<div>${t}</div>`).join('')}</div>

  <footer>
    <div class="prompt">${prompt()}</div>
    <div class="fbtns">${footerBtns.join('')}</div>
  </footer>

  ${sheetHTML(acts)}
  ${s.phase === 'research' && myTurn() ? researchHTML(acts) : ''}
  ${s.phase === 'gameover' ? gameoverHTML() : ''}
  ${showHelp ? helpHTML() : ''}
  ${showNew ? newHTML() : ''}
  `;
}

function sheetHTML(acts: Action[]): string {
  if (!sheet) return '';
  const c = card(sheet.cardId);
  const build = acts.find(a => a.type === 'build' && a.cardId === c.id) as Extract<Action, { type: 'build' }> | undefined;
  const file = acts.find(a => a.type === 'file' && a.cardId === c.id);
  const me = s.players[HUMAN];
  let payInfo = '';
  if (build) {
    const pe = build.payment.energy;
    const spent = COLORS.flatMap(col => Array(pe[col]).fill(dot(col))).join('');
    const conv = build.payment.converters.length ? ` <small>(변환기 ${build.payment.converters.length}개 사용)</small>` : '';
    payInfo = `<div class="pay">지불 ${spent || '무료'}${conv}</div>`;
  } else if (sheet.where !== 'gizmo' && myTurn() && s.phase === 'main') {
    const p = findPayment(me, c, { fromArchive: sheet.where === 'archive' });
    payInfo = `<div class="pay mute">${p ? '' : '에너지가 부족해요'}</div>`;
  }
  return `<div class="overlay" data-do="close">
    <div class="sheet" data-stop>
      ${cardHTML(c, 'big')}
      ${payInfo}
      <div class="sbtns">
        ${build ? `<button class="btn tint a-build" data-do="build">${ACT.build.sym} 건설</button>` : ''}
        ${file && mode !== 'build' ? `<button class="btn tint a-file" data-do="file">${ACT.file.sym} 보관</button>` : ''}
        <button class="btn ghost" data-do="close">닫기</button>
      </div>
    </div>
  </div>`;
}

function researchHTML(acts: Action[]): string {
  return `<div class="overlay">
    <div class="sheet wide">
      <div class="stitle">레벨 ${ROMAN[s.researchTier ?? 1]} 연구</div>
      <div class="rgrid">${s.researchCards.map(id => {
        const b = acts.find(a => a.type === 'researchBuild' && a.cardId === id);
        const f = acts.find(a => a.type === 'researchFile' && a.cardId === id);
        return `<div class="rcard">${cardHTML(card(id))}
          <div class="rbtns">
            <button class="btn sm tint a-build" data-rbuild="${id}" ${b ? '' : 'disabled'}>${ACT.build.sym}건설</button>
            <button class="btn sm tint a-file" data-rfile="${id}" ${f ? '' : 'disabled'}>${ACT.file.sym}보관</button>
          </div></div>`;
      }).join('')}</div>
      <div class="sbtns"><button class="btn ghost" data-do="researchPass">아무것도 안 함</button></div>
    </div>
  </div>`;
}

function gameoverHTML(): string {
  const rk = ranking(s);
  const win = rk[0].id === HUMAN;
  return `<div class="overlay">
    <div class="sheet">
      <div class="stitle big">${win ? '승리!' : '패배'}</div>
      ${rk.map(p => `<div class="final"><b>${p.id === HUMAN ? '나' : 'AI'}</b><span>${score(p)}점</span><small>기즈모 ${p.gizmos.length} · 토큰 ${p.vpTokens}</small></div>`).join('')}
      <div class="sbtns"><button class="btn" data-do="new">새 게임</button></div>
    </div>
  </div>`;
}

function newHTML(): string {
  return `<div class="overlay" data-do="new">
    <div class="sheet" data-stop>
      <div class="stitle">새 게임 · AI 난이도</div>
      ${(Object.keys(LEVELS) as Level[]).map(k => `<button class="lvl ${k === level ? 'on' : ''}" data-level="${k}">
        <b>${LEVELS[k].ko}</b><small>${LEVELS[k].desc}</small></button>`).join('')}
      <div class="sbtns"><button class="btn ghost" data-do="new">취소</button></div>
    </div>
  </div>`;
}

function helpHTML(): string {
  return `<div class="overlay" data-do="help">
    <div class="sheet wide help" data-stop>
      <div class="stitle">규칙 요약</div>
      <p>내 차례에 아래 버튼으로 행동 하나를 골라요.</p>
      <p>${pill('pick')} 에너지 줄에서 구슬 1개 가져오기<br>
      ${pill('draw')} 디스펜서에서 랜덤으로 구슬 가져오기 (기즈모 효과로만)<br>
      ${pill('build')} 카드 색 에너지로 비용을 내고 기즈모 짓기<br>
      ${pill('file')} 카드를 보관함에 두고 나중에 짓기<br>
      ${pill('research')} 덱에서 몇 장 보고 하나를 건설·보관</p>
      <p>카드의 <b>할 때</b>가 내 행동과 맞으면 기즈모가 ⚡빛나요. 눌러서 <b>효과</b>를 받아요.</p>
      <p>행동 후 조건이 맞은 기즈모가 빛나요. 눌러서 발동하고, 발동 결과로 또 다른 기즈모가 연쇄 발동할 수 있어요. 각 기즈모는 턴마다 한 번.</p>
      <p>변환기는 건설할 때 자동으로 계산해서 가장 적은 에너지로 지불해요.</p>
      <p>누군가 기즈모 16개 또는 레벨 III 4개를 지으면 그 라운드까지 하고 종료. 점수 = 기즈모 VP + 토큰.</p>
      <div class="sbtns"><button class="btn" data-do="help">닫기</button></div>
    </div>
  </div>`;
}

// ---------- 입력 ----------
app.addEventListener('click', ev => {
  const t = ev.target as HTMLElement;
  const el = t.closest<HTMLElement>('[data-do],[data-level],[data-mode],[data-pick],[data-research],[data-market],[data-archive],[data-gizmo],[data-rbuild],[data-rfile]');
  if (!el) return;
  // 시트 안쪽을 누른 경우 바깥 오버레이(닫기)는 무시
  const stop = t.closest('[data-stop]');
  if (stop && el.contains(stop)) return;
  const acts = legal();
  const d = el.dataset;

  if (d.do) {
    switch (d.do) {
      case 'new': showHelp = false; showNew = !showNew; render(); return;
      case 'help': showHelp = !showHelp; render(); return;
      case 'opp': showOpp = !showOpp; render(); return;
      case 'close': sheet = null; render(); return;
      case 'build': { const a = acts.find(x => x.type === 'build' && x.cardId === sheet?.cardId); if (a) act(a); return; }
      case 'file': { const a = acts.find(x => x.type === 'file' && x.cardId === sheet?.cardId); if (a) act(a); return; }
      default: { const a = acts.find(x => x.type === d.do); if (a) act(a); return; }
    }
  }
  if (d.level) { newGame(d.level as Level); return; }
  if (d.mode) {
    const k = d.mode as ActKind;
    mode = mode === k ? null : k;
    sheet = null;
    render();
    return;
  }
  if (d.pick !== undefined) {
    const color = s.row[+d.pick];
    const a = acts.find(x => (x.type === 'pick' || x.type === 'rewardPick') && s.row[x.index] === color);
    if (a) act(a);
    return;
  }
  if (d.research) {
    const tier = +d.research;
    const a = acts.find(x => (x.type === 'research' || x.type === 'rewardResearch') && x.tier === tier);
    if (a) act(a);
    return;
  }
  if (d.rbuild || d.rfile) {
    const id = +(d.rbuild ?? d.rfile)!;
    const a = acts.find(x => (d.rbuild ? x.type === 'researchBuild' : x.type === 'researchFile') && 'cardId' in x && x.cardId === id);
    if (a) act(a);
    return;
  }
  const id = +(d.market ?? d.archive ?? d.gizmo)!;
  if (d.gizmo) {
    const a = acts.find(x => x.type === 'activate' && x.gizmoId === id);
    if (a) act(a);
    else { sheet = { cardId: id, where: 'gizmo' }; render(); }
    return;
  }
  // 보상 단계나 보관 모드에서는 카드를 누르면 바로 실행
  const direct = acts.find(x =>
    (x.type === 'rewardFile' || x.type === 'rewardBuildFree' || (mode === 'file' && x.type === 'file')) && x.cardId === id);
  if (direct) { act(direct); return; }
  if (s.phase === 'main' && mode && mode !== 'build') return;
  sheet = { cardId: id, where: d.market ? 'display' : 'archive' };
  render();
});

// ---------- 시작 ----------
if (!load()) s = createGame(2, (Math.random() * 2 ** 31) | 0);
autoAdvance();
render();
runAI();
