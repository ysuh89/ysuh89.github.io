import { Action, COLORS, Card, Color, DeckTier, GameState } from './types';
import { applyAction, card, createGame, findPayment, getLegalActions, limits, ranking, score, total } from './engine';
import { greedyPolicy } from './ai';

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
let aiBusy = false;
let log: string[] = [];

const app = document.getElementById('app')!;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ---------- 저장 ----------
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ s, log })); } catch { /* 저장 불가 환경 */ }
}
function load(): boolean {
  try {
    const t = localStorage.getItem(SAVE_KEY);
    if (!t) return false;
    const d = JSON.parse(t);
    if (!d?.s?.players) return false;
    s = d.s; log = d.log ?? [];
    return true;
  } catch { return false; }
}
function newGame() {
  s = createGame(2, (Math.random() * 2 ** 31) | 0);
  log = [];
  sheet = null;
  save();
  render();
}

// ---------- 표시용 텍스트 ----------
const dot = (c: Color | 'multi' | 'none' | 'any') => `<i class="m m-${c}"></i>`;
const dots = (cs: Color[]) => cs.map(dot).join('<span class="or">/</span>');

function effectHTML(c: Card): string {
  const e = c.effect;
  if (e.kind === 'upgrade') {
    const parts: string[] = [];
    if (e.energy) parts.push(`에너지 +${e.energy}`);
    if (e.archive) parts.push(`보관 +${e.archive}`);
    if (e.research) parts.push(`연구 +${e.research}`);
    const sp: Record<string, string> = {
      discountLevel2: 'II 건설 시 1 할인',
      discountFromArchive: '보관함 건설 1 할인',
      discountFromResearch: '연구 건설 1 할인',
      noResearch: '이제 연구 불가',
      noFile: '이제 보관 불가',
      scoreEnergy: '종료 시 남은 에너지만큼 점수',
      scoreTokens: '종료 시 토큰 수만큼 점수',
    };
    if (e.special) parts.push(sp[e.special]);
    return `<span class="tag up">업그레이드</span>${parts.join('<br>')}`;
  }
  if (e.kind === 'converter') {
    const from = e.from === 'any' ? dot('any') : dots(e.from);
    const body =
      e.mode === 'toAny' ? `${from} → ${dot('any')}`
      : e.mode === 'toAny2' ? `${from}${from} → ${dot('any')}${dot('any')}<small>최대 2</small>`
      : `${from} → ${from}${from}`;
    return `<span class="tag cv">변환</span>${body}`;
  }
  const when =
    e.on === 'pick' ? `${dots(e.colors ?? [])} 집기`
    : e.on === 'file' ? '보관'
    : e.fromArchive ? '보관함에서 건설'
    : e.level ? 'II 건설'
    : `${dots(e.colors ?? [])} 건설`;
  const r = e.reward;
  const what =
    r.kind === 'draw' ? (r.n > 1 ? `뽑기 ×${r.n}` : '뽑기')
    : r.kind === 'pick' ? (r.n > 1 ? `집기 ×${r.n}` : '집기')
    : r.kind === 'vp' ? `<b class="tok">+${r.n}</b>`
    : r.kind === 'file' ? '보관'
    : r.kind === 'research' ? '연구'
    : 'I 무료 건설';
  return `<span class="tag tr">${when}</span>→ ${what}`;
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
    case 'pick': case 'rewardPick': return `${KO[st.row[a.index]]} 집기`;
    case 'file': case 'rewardFile': case 'researchFile': return `${name(a.cardId)} 보관`;
    case 'build': case 'researchBuild': return `${name(a.cardId)} 건설`;
    case 'rewardBuildFree': return `${name(a.cardId)} 무료 건설`;
    case 'research': case 'rewardResearch': return `레벨 ${ROMAN[a.tier]} 연구`;
    case 'activate': return `기즈모 발동`;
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
    const a = greedyPolicy(s, getLegalActions(s));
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
    case 'main': return '에너지를 집거나, 카드를 눌러 건설·보관하거나, 덱을 눌러 연구하세요';
    case 'triggers': return '빛나는 기즈모를 눌러 발동하세요';
    case 'rewardPick': return `에너지 줄에서 집으세요 (남은 ${s.pendingPicks}번)`;
    case 'rewardFile': return '보관할 카드를 고르세요';
    case 'rewardResearch': return '연구할 덱을 고르세요';
    case 'rewardBuildFree': return '무료로 지을 레벨 I 카드를 고르세요';
    case 'research': return '연구한 카드 중 하나를 건설하거나 보관하세요';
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
  const marketActive = (id: number) =>
    acts.some(a => (a.type === 'build' || a.type === 'file' || a.type === 'rewardFile' || a.type === 'rewardBuildFree') && a.cardId === id);
  const activatable = new Set(acts.filter(a => a.type === 'activate').map(a => (a as { gizmoId: number }).gizmoId));

  const footerBtns: string[] = [];
  if (acts.some(a => a.type === 'endTurn') && s.phase === 'triggers') footerBtns.push('<button class="btn" data-do="endTurn">턴 종료</button>');
  if (acts.some(a => a.type === 'endTurn') && s.phase === 'main') footerBtns.push('<button class="btn" data-do="endTurn">패스</button>');
  if (acts.some(a => a.type === 'skipReward')) footerBtns.push('<button class="btn ghost" data-do="skipReward">건너뛰기</button>');

  const groups: [string, (c: Card) => boolean][] = [
    ['발동', c => c.effect.kind === 'trigger'],
    ['변환', c => c.effect.kind === 'converter'],
    ['업그레이드', c => c.effect.kind === 'upgrade'],
  ];
  const gizmoGrid = (ids: number[], interactive: boolean) => groups.map(([label, f]) => {
    const list = ids.filter(id => f(card(id)));
    if (!list.length) return '';
    return `<div class="glabel">${label} ${list.length}</div><div class="ggrid">${list.map(id => {
      const on = interactive && activatable.has(id);
      const used = interactive && s.players[HUMAN].used.includes(id);
      return cardHTML(card(id), `mini ${on ? 'glow' : ''} ${used ? 'used' : ''}`, `data-gizmo="${id}"`);
    }).join('')}</div>`;
  }).join('');

  const l3 = (p: typeof me) => p.gizmos.filter(id => card(id).tier === 3).length;

  app.innerHTML = `
  <header>
    <h1>기즈모</h1>
    <span class="round">라운드 ${s.turn}${s.endTriggered ? ' · <b class="last">마지막 라운드</b>' : ''}</span>
    <button class="icon" data-do="help" aria-label="규칙">?</button>
    <button class="icon" data-do="new" aria-label="새 게임">↺</button>
  </header>

  <section class="panel opp ${s.current === AI ? 'turn' : ''}">
    <div class="who"><b>AI</b><span class="score">${score(ai)}점</span></div>
    <div class="stats">
      <span>${energyHTML(ai.energy)} <small>${total(ai.energy)}/${la.energy}</small></span>
      <span>기즈모 ${ai.gizmos.length}/16 · III ${l3(ai)}/4</span>
      <span>보관 ${ai.archive.length} · 토큰 ${ai.vpTokens}</span>
    </div>
    <button class="link" data-do="opp">${showOpp ? '접기' : 'AI 기즈모 보기'}</button>
    ${showOpp ? `<div class="oppg">${gizmoGrid(ai.gizmos, false)}${ai.archive.length ? `<div class="glabel">보관함</div><div class="ggrid">${ai.archive.map(id => cardHTML(card(id), 'mini')).join('')}</div>` : ''}</div>` : ''}
  </section>

  <section class="rowwrap">
    <div class="rowlabel">에너지 줄 <small>디스펜서 ${total(s.dispenser)}</small></div>
    <div class="erow">${s.row.map((c, i) => `<button class="marble m-${c} ${pickable.has(c) ? 'can' : ''}" data-pick="${i}" ${pickable.has(c) ? '' : 'disabled'} aria-label="${KO[c]}"></button>`).join('')}</div>
  </section>

  <section class="market">
    ${TIERS.map(t => `<div class="tierrow t${t}">
      <button class="deck ${researchable.has(t) ? 'can' : ''}" data-research="${t}" ${researchable.has(t) ? '' : 'disabled'}>
        <b>${ROMAN[t]}</b><small>${s.decks[t].length}장</small><span>연구</span>
      </button>
      <div class="cards">${s.display[t].map(id => cardHTML(card(id), marketActive(id) ? 'can' : '', `data-market="${id}"`)).join('')}</div>
    </div>`).join('')}
  </section>

  <section class="panel mine ${s.current === HUMAN ? 'turn' : ''}">
    <div class="who"><b>나</b><span class="score">${score(me)}점</span>
      <span class="mute">기즈모 ${me.gizmos.length}/16 · III ${l3(me)}/4 · 토큰 ${me.vpTokens}</span></div>
    <div class="myenergy">${energyHTML(me.energy)} <small>${total(me.energy)}/${lm.energy}</small>
      <span class="mute">· 보관 ${me.archive.length}/${lm.archive} · 연구 ${lm.research}장</span></div>
    ${me.archive.length ? `<div class="glabel">보관함</div><div class="ggrid">${me.archive.map(id => cardHTML(card(id), marketActive(id) ? 'mini can' : 'mini', `data-archive="${id}"`)).join('')}</div>` : ''}
    ${gizmoGrid(me.gizmos, true)}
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
        ${build ? `<button class="btn" data-do="build">건설</button>` : ''}
        ${file ? `<button class="btn ghost" data-do="file">보관</button>` : ''}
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
            <button class="btn sm" data-rbuild="${id}" ${b ? '' : 'disabled'}>건설</button>
            <button class="btn sm ghost" data-rfile="${id}" ${f ? '' : 'disabled'}>보관</button>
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

function helpHTML(): string {
  return `<div class="overlay" data-do="help">
    <div class="sheet wide help" data-stop>
      <div class="stitle">규칙 요약</div>
      <p>내 차례에 행동 하나: <b>집기</b>(에너지 줄에서 1개), <b>건설</b>(카드 색 에너지로 비용 지불), <b>보관</b>(카드를 보관함에 두고 나중에 건설), <b>연구</b>(덱에서 몇 장 보고 하나를 건설·보관).</p>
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
  const el = t.closest<HTMLElement>('[data-do],[data-pick],[data-research],[data-market],[data-archive],[data-gizmo],[data-rbuild],[data-rfile]');
  if (!el) return;
  // 시트 안쪽을 누른 경우 바깥 오버레이(닫기)는 무시
  const stop = t.closest('[data-stop]');
  if (stop && el.contains(stop)) return;
  const acts = legal();
  const d = el.dataset;

  if (d.do) {
    switch (d.do) {
      case 'new': if (s.phase === 'gameover' || confirm('새 게임을 시작할까요?')) { showHelp = false; newGame(); } return;
      case 'help': showHelp = !showHelp; render(); return;
      case 'opp': showOpp = !showOpp; render(); return;
      case 'close': sheet = null; render(); return;
      case 'build': { const a = acts.find(x => x.type === 'build' && x.cardId === sheet?.cardId); if (a) act(a); return; }
      case 'file': { const a = acts.find(x => x.type === 'file' && x.cardId === sheet?.cardId); if (a) act(a); return; }
      default: { const a = acts.find(x => x.type === d.do); if (a) act(a); return; }
    }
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
  // 보상 단계에서는 카드를 누르면 바로 실행
  const direct = acts.find(x => (x.type === 'rewardFile' || x.type === 'rewardBuildFree') && x.cardId === id);
  if (direct) { act(direct); return; }
  sheet = { cardId: id, where: d.market ? 'display' : 'archive' };
  render();
});

// ---------- 시작 ----------
if (!load()) s = createGame(2, (Math.random() * 2 ** 31) | 0);
autoAdvance();
render();
runAI();
