{
const $ = s => document.querySelector(s), KEY = 'bonghwa-save', { HEROES: H, BLD, RES, CLS, BEATS } = G, ic = ART.icon;
let S, tab = 'land', sel = '', B = null, drawn = '', ended = false;
const fmt = n => { n = Math.floor(n); return n < 1e4 ? n.toLocaleString() : n < 1e8 ? (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '만' : (n / 1e8).toFixed(1) + '억'; };
const dur = ms => { const s = Math.ceil(ms / 1e3); return s < 60 ? s + '초' : s < 3600 ? `${s / 60 | 0}분 ${s % 60}초` : `${s / 3600 | 0}시간 ${(s % 3600) / 60 | 0}분`; };
const list = c => Object.entries(c).filter(([, v]) => v).map(([r, v]) => `<span>${ic(r)} ${fmt(v)}</span>`).join('');
const costs = c => `<div class="cost">${Object.entries(c).map(([r, v]) => `<span class="${S.res[r] < v ? 'no' : ''}">${ic(r)} ${fmt(v)}</span>`).join('')}</div>`;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const valid = d => d && d.v === 1 && d.res && d.b && d.h && Array.isArray(d.team) && Array.isArray(d.q);
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 1900); };
const dlg = h => { $('#dlg').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('#dlg').hidden = false; }, close = () => { $('#dlg').hidden = true; heroOpen = null; };
const rar = id => H[id].r, SC = ['#f6cf5b', '#ff6f4a', '#59c3ff', '#cf9bff'], pic = (id, crop) => ART.hero(id, crop, G.tier(S.h[id])), acls = id => { const t = G.tier(S.h[id]); return t ? ` aw a${t}` : ''; };
// 금색 별 5개를 채운 뒤에는 각성할 때마다 별이 하나씩 다음 색으로 바뀐다
const stars = h => { const t = G.tier(h), k = t ? Math.min(5, h.aw - (t - 1) * 5) : 0; return h.star ? `<span class="stars" aria-label="별 ${h.star}개${h.aw ? `, 각성 ${h.aw}` : ''}">${[...Array(h.star)].map((_, i) => `<i style="color:${SC[i < k ? t : Math.max(0, t - 1)]}">★</i>`).join('')}${h.aw > 15 ? `<b>+${h.aw - 15}</b>` : ''}</span>` : ''; };
let heroOpen = null;

const canHero = id => { const h = S.h[id]; return h && ((h.star < 5 && h.dup >= G.STAR_COST[h.star]) || (h.star >= 5 && S.soul >= G.awCost(h)) || (S.team.includes(id) && h.lv < G.cap(S) && G.can(S, G.lvCost(h.lv)))); };
function top() {
  $('#res').innerHTML = Object.keys(RES).map(r => `<div title="${RES[r]}" aria-label="${RES[r]} ${fmt(S.res[r])}">${ic(r)}<span class="num">${fmt(S.res[r])}<small>+${fmt(G.rate(S, r))}/분</small></span></div>`).join('');
  $('#tok').innerHTML = `${ic('token')} 영입패 ${S.token}`;
  const dot = { land: Object.keys(BLD).some(i => !G.block(S, i)), hero: Object.keys(S.h).some(canHero), war: false, pull: S.token > 0 || !!G.gift(S, Date.now()) || Date.now() >= S.freeAt };
  const n = [['land', '영지'], ['hero', '영웅'], ['war', '출정'], ['pull', '영입']].map(([k, t]) => `<button data-tab="${k}" aria-current="${tab === k}" class="${dot[k] && tab !== k ? 'dot' : ''}">${ic(k)}${t}</button>`).join('');
  if ($('#nav').dataset.h !== n) { $('#nav').innerHTML = n; $('#nav').dataset.h = n; }
}
function scene() {
  const k = JSON.stringify(S.b); if (k !== drawn) { $('#scene').innerHTML = ART.land(S.b); drawn = k; fit(); }
  document.querySelectorAll('#scene [data-b]').forEach(g => { g.classList.toggle('on', g.dataset.b === sel); g.classList.toggle('up', S.q.some(j => j.id === g.dataset.b)); });
}
const gain = id => { const b = BLD[id], l = S.b[id]; return b.res ? `분당 ${fmt(G.rate(S, b.res))} → ${fmt(G.rate(S, b.res) * G.T.prodG)}` : id === 'camp' ? `능력치 +${Math.round((l - 1) * 6)}% → +${l * 6}%` : `영웅 최고 레벨 ${l * 5} → ${l * 5 + 5}` + (l === 4 ? ', 일꾼 2명' : ''); };
const fit = () => { const e = $('#scene'), v = e.firstElementChild; v?.setAttribute('preserveAspectRatio', 'xMidYMax ' + (e.clientWidth / e.clientHeight < 400 / 350 ? 'meet' : 'slice')); };
const BOX = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 20h36v24H6z" fill="#fbf3df"/><path d="M27 20h15v24H27z" fill="#e3d3ae"/><path d="M3 13h42v9H3z" fill="#fffaf0"/><path d="M20 13h8v31h-8z" fill="#1f7a5c"/><path d="M24 13Q8 13 11 5q6-5 13 8 7-13 13-8 3 8-13 8" fill="none" stroke="#1f7a5c" stroke-width="4"/></svg>`;
const giftCard = () => { const g = G.gift(S, Date.now()); return g ? `<button class="gift" data-a="gift">${BOX}<b>${g.n}<small>${g.until} 한 번 받을 수 있어요</small></b><span>${ic('token')} ${g.token}장 받기</span></button>` : ''; };
// 접속할 때(또는 켜 둔 채 기간이 시작되면) 선물 도착 창을 한 번 띄운다. 다른 창이나 전투가 끝날 때까지 기다린다
let told = '';
function giftNews() { const g = G.gift(S, Date.now()); if (!g || told === g.id || B || !$('#dlg').hidden) return; told = g.id;
  dlg(`<div class="news">${BOX}<h2>${g.n}이 도착했어요</h2><p>영입패 ${g.token}장이 들어 있습니다. ${g.until} 받을 수 있어요.</p></div><div class="two"><button class="btn alt" data-a="close">나중에</button><button class="btn" data-a="gift">선물 받기</button></div>`); }
const SOULI = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1q9 9 7 15-2 7-8 7t-8-7q-1-5 4-9 0 4 3 5 3-4 2-11" fill="#59c3ff"/><path d="M12 12q5 4 3 8-3 3-6 0-2-4 3-8" fill="#fff"/></svg>';
const V = {
  land() {
    const q = G.quest(S);
    return giftCard() + `<button class="quest ${q.done ? 'done' : ''}" data-a="quest"><b>${q.t}<small>${q.done ? '눌러서 보상 받기' : '지금 할 일'}</small></b>${ic('token')} 1</button>` + Object.keys(BLD).map(id => {
      const b = BLD[id], j = S.q.find(j => j.id === id), why = G.block(S, id), max = S.b[id] >= G.T.maxB, left = j ? j.end - Date.now() : 0;
      return `<div class="row ${sel === id ? 'sel' : ''}" id="b-${id}"><h3>${b.n} ${S.b[id]}레벨</h3><p>${b.d} ${max ? '' : gain(id)}</p>${j ? `<div class="bar"><i style="width:${100 - left / j.t * 100}%"></i></div>` : max ? '' : costs(G.cost(S, id)) + (why && why !== '자원 부족' ? `<p>${why}</p>` : '')}
      <button class="btn" data-a="build" data-id="${id}" aria-disabled="${!!why}">${j ? `공사 중<small class="num">${dur(left)}</small>` : max ? '완성' : `올리기<small>${dur(G.time(S, id))}</small>`}</button></div>`; }).join('');
  },
  hero() {
    const own = Object.keys(S.h).sort((a, b) => G.power(S, b) - G.power(S, a)), no = Object.keys(H).filter(i => !S.h[i]);
    return `<div class="head"><div><h2>전투력 ${fmt(G.teamPower(S))}</h2><p>왼쪽 두 칸이 앞줄입니다. 눌러서 빼거나 넣으세요.</p></div><button class="btn alt" data-a="auto-team">추천 편성</button></div>
    <div class="team">${S.team.map((id, i) => `<button class="slot ${id ? rar(id) + acls(id) : ''}" data-a="slot" data-i="${i}" aria-label="${i < 2 ? '앞줄' : '뒷줄'} ${id ? H[id].n + ' 빼기' : '빈칸'}">${id ? pic(id, 1) + `<span>${H[id].n}</span>` : i < 2 ? '앞줄' : '뒷줄'}</button>`).join('')}</div>
    <p class="note">상성: 보병이 기병에게, 기병이 궁병에게, 궁병이 보병에게 강합니다.</p><p class="soul">${SOULI} 혼 <b>${fmt(S.soul)}</b><small>별 5개 영웅이 또 나오면 쌓입니다. 재료를 사거나 각성에 씁니다.</small></p>
    <div class="cards">${own.map(id => `<button class="hc ${rar(id)}${acls(id)} ${canHero(id) ? 'can' : ''}" data-a="hero" data-id="${id}">${pic(id, 1)}<i class="chip" style="font-style:normal">${rar(id)}</i><b>${H[id].n} ${S.h[id].lv}</b>${CLS[H[id].c]}${S.team.includes(id) ? ', 출전' : ''}<div style="line-height:1">${stars(S.h[id])}</div></button>`).join('')}${no.map(id => `<div class="hc off ${rar(id)}">${ART.hero(id, 1)}<i class="chip" style="font-style:normal">${rar(id)}</i><b>${H[id].n}</b>미영입</div>`).join('')}</div>`;
  },
  war() {
    const st = G.stage(S.stage + 1), p = G.teamPower(S), r = p / st.power, k = S.stage % 10, cnt = c => st.foes.filter(f => f.c === c).length;
    const mc = Object.keys(CLS).sort((a, b) => cnt(b) - cnt(a))[0], ans = Object.keys(BEATS).find(x => BEATS[x] === mc);
    return `<div class="war">${ART.field(Math.floor((st.n - 1) / 10))}<h2>${st.ch}<br>${st.n}단계</h2><div class="foes">${st.foes.map(f => `<div class="${f.boss ? 'boss' : ''}">${ART.foe(f.c)}</div>`).join('')}</div></div>
    <div class="path" aria-label="이 지역 10단계 중 ${k}단계 돌파">${[...Array(10)].map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div>
    <div class="vs"><div><small>우리 전투력</small><b>${fmt(p)}</b></div><span class="big">${r > 1.25 ? '유리' : r > .85 ? '접전' : '열세'}</span><div><small>적 전투력</small><b>${fmt(st.power)}</b></div></div>
    <p class="note">${st.boss ? '대장이 모두를 공격하는 도깨비불을 씁니다. ' : ''}적은 ${CLS[mc]}이 가장 많으니 ${CLS[ans]}이 유리합니다.</p>
    <button class="btn go" data-a="fight">출정하기</button><button class="btn alt go" style="font-size:16px;min-height:46px" data-a="auto-fight">상성 맞춰 편성하고 출정</button><div class="rew">${list(st.reward)}</div>`;
  },
  pull() {
    const free = S.freeAt - Date.now(), own = ['dan', 'hani', 'seori'];
    return giftCard() + `<div class="gate"><h2>영웅 영입</h2><div class="fan">${own.map(i => ART.hero(i)).join('')}</div><p>${G.PITY - S.pity}번 안에 SSR 영웅이 반드시 나옵니다.</p>
    <div class="row2"><button class="btn gold" data-a="pull" data-n="1" aria-disabled="${S.token < 1}">1명 영입</button><button class="btn gold" data-a="pull" data-n="10" aria-disabled="${S.token < 10}">10명 영입</button></div></div>
    <button class="btn alt go" style="font-size:16px;margin:0 0 14px" data-a="free" aria-disabled="${free > 0}">${free > 0 ? `다음 무료 영입패까지 ${dur(free)}` : '무료 영입패 받기'}</button>
    <table class="rates"><tr><td>SSR (단야, 서리, 하늬)</td><td>8%</td></tr><tr><td>SR (무소, 마루, 솔개, 연두)</td><td>32%</td></tr><tr><td>R (돌쇠, 바람, 초롱)</td><td>60%</td></tr></table>
    <p class="note" style="margin-top:10px">이미 있는 영웅이 나오면 별을 올리는 데 쓰고, 별 5개를 채운 뒤에는 혼으로 바뀝니다. 영입패는 단계 돌파와 임무로 모읍니다. 현금 결제는 없습니다.</p>`;
  },
};
let last = '';
function render(force) {
  top(); scene(); $('#app').dataset.tab = tab;
  const h = V[tab](); if (h !== last || force) { const m = $('#main'), y = m.scrollTop, f = document.activeElement, key = m.contains(f) ? [f.dataset.a, f.dataset.id, f.dataset.i, f.dataset.n].join() : null; m.innerHTML = h; m.scrollTop = force === 'top' ? 0 : y; last = h;
    if (key) [...m.querySelectorAll('[data-a]')].find(e => [e.dataset.a, e.dataset.id, e.dataset.i, e.dataset.n].join() === key)?.focus({ preventScroll: true }); }
}
function heroDlg(id) {
  heroOpen = id; const h = S.h[id], d = H[id], s = G.stat(S, id), c = G.lvCost(h.lv), sc = G.STAR_COST[h.star], full = h.lv >= G.cap(S), inT = S.team.includes(id), ac = G.awCost(h), t = G.tier(h), bc = G.SOUL_BUY[d.r];
  const y = $('#dlg').firstElementChild?.scrollTop || 0;
  dlg(`<div class="top2"><div class="port ${d.r}${acls(id)}">${pic(id)}</div><div><h2>${d.n}</h2><p>${d.r} ${CLS[d.c]}, ${h.lv}레벨${h.aw ? `, 각성 ${h.aw}` : ''}</p><div style="font-size:20px;line-height:1.2">${stars(h)}</div><div class="stats"><div><span>체력</span><b>${fmt(s.hp)}</b></div><div><span>공격</span><b>${fmt(s.atk)}</b></div><div><span>전투력</span><b>${fmt(G.power(S, id))}</b></div></div></div></div>
  <h3>${d.u.n}</h3><p style="color:var(--sub);margin:4px 0 12px">${d.u.d}${t > 1 ? ' <b style="color:#8fd8ff">위력 +15%</b>' : ''}${t > 2 ? ' <b style="color:#dcb8ff">기력 20%로 시작</b>' : ''}</p>${full ? `<p class="note">본성을 올리면 더 키울 수 있습니다.</p>` : costs(c)}
  <div class="two"><button class="btn" data-a="lv" data-n="1" aria-disabled="${full || !G.can(S, c)}">레벨 올리기</button><button class="btn" data-a="lv" data-n="99" aria-disabled="${full || !G.can(S, c)}">최대로 올리기</button>
  ${sc ? `<button class="btn gold" data-a="star" aria-disabled="${h.dup < sc}">별 올리기<small>재료 ${h.dup}/${sc}</small></button><button class="btn soulb" data-a="buy" aria-disabled="${S.soul < bc}">재료 1개 사기<small>혼 ${fmt(S.soul)}/${bc}</small></button>` : `<button class="btn soulb wide" data-a="awaken" aria-disabled="${S.soul < ac}">각성하기<small>혼 ${fmt(S.soul)}/${fmt(ac)}, 능력치 증가</small></button>`}</div>
  <div class="forms" aria-label="각성하면 바뀌는 모습">${[1, 2, 3].map(k => `<div class="${d.r} aw a${k}${t >= k ? ' got1' : ''}">${ART.hero(id, 0, k)}<span>${t === k ? '지금 모습' : t > k ? '달성' : `각성 ${k * 5 - 4}`}<br>${PERK[k]}</span></div>`).join('')}</div>
  <div class="two"><button class="btn alt" data-a="join">${inT ? '편성에서 빼기' : '편성에 넣기'}</button><button class="btn alt" data-a="close">닫기</button></div>`);
  $('#dlg').firstElementChild.scrollTop = y;
}
// 단계마다 다른 변신 연출. up이 아니면(같은 색 안의 각성) 짧은 조각만 보인다
function awFx(t, up) {
  const m = up ? '' : ' mini', N = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
  if (t === 1) return `<svg class="fx${m}" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${N(9, i => { const x = 20 + i * 33, h = 210 + (i * 53) % 80; return `<path class="jet" style="animation-delay:${(i * 5 % 9) * .035}s" d="M${x - 34} 304Q${x - 40} ${300 - h * .5} ${x + (i % 2 ? 9 : -9)} ${300 - h}Q${x + 4} ${300 - h * .5} ${x + 34} 304z" fill="${i % 2 ? '#ff5a34' : '#e8431f'}"/>`; })}${N(8, i => { const x = 36 + i * 33, h = 130 + (i * 41) % 70; return `<path class="jet" style="animation-delay:${(i * 3 % 8) * .04 + .08}s" d="M${x - 18} 304Q${x - 22} ${300 - h * .5} ${x} ${300 - h}Q${x + 4} ${300 - h * .5} ${x + 18} 304z" fill="#ffd36b"/>`; })}</svg>`;
  if (t === 2) return `<svg class="fx${m}" viewBox="0 0 300 300" aria-hidden="true"><g class="ice"><path d="M150 6 232 66 250 214 192 294H106L52 212 68 72z" fill="#b8f1ff" opacity=".82"/><path d="M150 6 232 66 176 120zM52 212l70-20-16 102z" fill="#fff" opacity=".7"/><path d="m250 214-68-14 10 94zM176 120l74 94-68-14z" fill="#59b4ea" opacity=".6"/><path class="crack" d="m176 40-22 58 30 34-46 50 24 38-20 60M154 98l-62 20m92 14 46-8m-92 58-50 4" fill="none" stroke="#fff" stroke-width="5"/></g>${N(14, i => `<g transform="translate(150 150) rotate(${i * 25.7})"><path class="shard" d="m0-26 ${10 + i % 3 * 5} 24-${8 + i % 4 * 4} 22-14-18z" fill="${['#fff', '#b8f1ff', '#59b4ea'][i % 3]}"/></g>`)}<g fill="none" stroke-linecap="round"><path class="silk" pathLength="100" d="M20 250C120 310 290 250 250 190S20 170 50 110 260 90 230 40" stroke="#59c3ff" stroke-width="13"/><path class="silk" pathLength="100" d="M20 250C120 310 290 250 250 190S20 170 50 110 260 90 230 40" stroke="#eafbff" stroke-width="5"/></g></svg>`;
  return `<i class="dark${m}"></i><svg class="fx${m}" viewBox="0 0 300 300" aria-hidden="true"><g class="sun"><circle cx="150" cy="140" r="96" fill="#ffd96b"/><circle cx="150" cy="140" r="84" fill="#fff3c4"/></g><circle class="moon" cx="150" cy="140" r="86" fill="#170a2c"/><g class="ring"><circle cx="150" cy="140" r="104" fill="none" stroke="#ffd96b" stroke-width="7"/>${N(20, i => `<path d="m141 28 9-30 9 30z" fill="${i % 2 ? '#f3d2ff' : '#ffd96b'}" transform="rotate(${i * 18} 150 140)"/>`)}</g></svg>`;
}
const PERK = ['', '새 모습', '필살기 위력 +15%', '기력 20%로 시작'];
const TN = ['', '불꽃 기운', '하늘 비단', '해무리 관'];
function awShow(id, p0, t0) {                                          // 각성 연출: 빛살이 돌고, 섬광 뒤에 새 모습이 나타난다
  const h = S.h[id], t = G.tier(h), up = t > t0;
  dlg(`<div class="ceremony a${t}"><div class="stage"><svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">${[...Array(12)].map((_, i) => `<path d="M0 0-13-140h26z" transform="rotate(${i * 30})"/>`).join('')}</svg>${up ? `<div class="old">${ART.hero(id, 0, t0)}</div>` : ''}<div class="new${up ? ' late' : ''}">${pic(id)}</div>${awFx(t, up)}<i class="flash${up ? ' late' : ''}"></i></div>
  <h2>${up ? `${H[id].n}, ${TN[t]}을 얻다` : `${H[id].n} 각성 ${h.aw}`}</h2><div style="font-size:30px;line-height:1.3">${stars(h)}</div>${up && t > 1 ? `<p class="perk">${t === 2 ? '이제 필살기 위력이 15% 올라갑니다' : '이제 기력을 20% 채운 채 전투를 시작합니다'}</p>` : ''}<p>전투력 ${p0.toLocaleString()} → <b>${G.power(S, id).toLocaleString()}</b></p></div><div class="two"><button class="btn alt" data-a="hero" data-id="${id}">돌아가기</button><button class="btn soulb" data-a="awaken" aria-disabled="${S.soul < G.awCost(h)}">한 번 더<small>혼 ${fmt(S.soul)}/${fmt(G.awCost(h))}</small></button></div>`);
}
function join(id) { const i = S.team.indexOf(id); if (i >= 0) { if (S.team.filter(Boolean).length < 2) return toast('한 명은 남겨야 합니다'); S.team[i] = null; return; }
  const free = S.team.map((x, i) => x ? -1 : i).filter(i => i >= 0); if (!free.length) return toast('편성에서 한 명을 먼저 빼세요'); S.team[H[id].c === 'arc' ? free.at(-1) : free[0]] = id; }

/* 전투 화면 */
const POS = [[36, 60], [32, 90], [18, 50], [11, 73], [15, 97]];
function fight() {
  if (!S.team.some(Boolean)) return toast('편성된 영웅이 없습니다');
  const st = G.stage(S.stage + 1), b = G.battle(G.army(S), st.foes, Date.now() | 0, S.auto);
  $('#war').innerHTML = `<header><h2>${st.n}단계</h2><button class="btn alt" data-a="b-auto"></button><button class="btn alt" data-a="b-spd"></button><button class="btn alt" data-a="b-skip">건너뛰기</button></header><div id="fld">${ART.field(Math.floor((st.n - 1) / 10))}</div><div id="ports"></div>`;
  b.us.forEach(u => { const e = document.createElement('div'), [x, y] = POS[u.slot]; e.className = 'u' + (u.side ? ' e' : '') + (u.d.boss ? ' boss' : ''); e.style.cssText = `left:${u.side ? 100 - x : x}%;top:${y}%;z-index:${u.slot === 2 ? 1 : u.slot === 0 ? 2 : 3}`;
    e.innerHTML = `<div class="hp"><i></i></div><div class="s">${u.side ? ART.foe(u.c) : ART.hero(u.d.id, 0, u.d.tier)}</div>`; if (u.d.tier) e.classList.add('a' + u.d.tier); $('#fld').append(e); u.el = e; u.x = u.side ? 100 - x : x; u.y = y; });
  $('#ports').innerHTML = b.us.filter(u => !u.side).map(u => `<button class="${u.d.r}${acls(u.d.id)}" data-a="cast" data-i="${u.i}" aria-label="${u.d.n} ${u.d.u.n}">${ART.hero(u.d.id, 1, u.d.tier)}<div class="bar"><i></i></div></button>`).join('');
  $('#war').hidden = false; ended = false; B = { b, st, acc: 0, t: performance.now() }; bctl(); draw(); requestAnimationFrame(loop);
}
function bctl() { $('[data-a=b-auto]').textContent = S.auto ? '기술 자동' : '기술 직접'; $('[data-a=b-spd]').textContent = S.spd + '배속'; }
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function float(u, txt, cls, life = 750) { const e = document.createElement('div'); e.className = 'fl ' + cls; e.textContent = txt; e.style.left = Math.min(cls.startsWith('ult') ? 80 : 86, Math.max(cls.startsWith('ult') ? 20 : 14, u.x + (cls.startsWith('ult') ? 0 : Math.random() * 8 - 4))) + '%'; e.style.top = Math.max(8, u.y - (cls.startsWith('ult') ? 27 : 17)) + '%'; $('#fld').append(e);
  if (!calm) e.animate([{ transform: 'translate(-50%,-20%) scale(.7)' }, { transform: 'translate(-50%,-60%) scale(1.1)', offset: .2 }, { transform: 'translate(-50%,-170%)', opacity: 0 }], life / S.spd); setTimeout(() => e.remove(), life / S.spd - 10); }
function burst(u, t, z) { const e = document.createElement('div'); e.className = 'bst a' + t; e.style.left = u.x + '%'; e.style.top = u.y - 8 + '%'; $('#fld').append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${z})`, opacity: 0 }], 520 / S.spd).onfinish = () => e.remove(); }
function sweep(t) { const e = document.createElement('div'); e.className = 'swp a' + t; $('#fld').append(e); e.animate([{ opacity: 0 }, { opacity: .42, offset: .2 }, { opacity: 0 }], 460 / S.spd).onfinish = () => e.remove(); }
function show(ev) {
  const us = B.b.us, moved = {};
  for (const e of ev) {
    if (e.k === 'hit') { const a = us[e.a], b = us[e.b], s = a.side ? -1 : 1;
      if (!calm && !moved[e.a]) { moved[e.a] = 1; const f = a.c === 'arc' ? -6 : 24; a.el.lastElementChild.animate([{ transform: 'none' }, { transform: `translateX(${s * f}%) rotate(${s * 6}deg)`, offset: .35 }, { transform: 'none' }], 300 / S.spd); }
      if (!calm && a.c === 'arc') { const r = document.createElement('div'), F = $('#fld'), w = F.clientWidth / 100, h = F.clientHeight / 100, dx = (b.x - a.x) * w, dy = (b.y - a.y) * h, an = Math.atan2(dy, dx); r.className = 'ar' + (a.d.tier ? ' a' + a.d.tier : ''); r.style.left = a.x + '%'; r.style.top = a.y - 9 + '%'; F.append(r); r.animate([{ transform: `rotate(${an}rad)` }, { transform: `translate(${dx}px,${dy}px) rotate(${an}rad)` }], 180 / S.spd).onfinish = () => r.remove(); }
      if (!calm) b.el.lastElementChild.firstElementChild.animate([{ opacity: .35 }, { opacity: 1 }], 160);
      if (e.ult && a.d.tier && !calm) burst(b, a.d.tier, 1.2);
      float(b, fmt(e.v) + (e.crit ? '!' : ''), e.adv > 0 ? 'adv' : e.adv < 0 ? 'dis' : ''); }
    else if (e.k === 'ult') { const a = us[e.a], t = a.d.tier || 0; float(a, e.n, 'ult' + (t ? ' a' + t : ''), 1300); if (t && !calm) { burst(a, t, 2.2); if (t > 1) sweep(t); } }
    else if (e.k === 'heal' && e.v >= 1) float(us[e.b], '+' + fmt(e.v), 'heal');
    else if (e.k === 'die') us[e.b].el.classList.add('dead');
  }
}
function draw() { const ps = $('#ports').children; let k = 0;
  for (const u of B.b.us) { u.el.firstElementChild.firstElementChild.style.width = u.hp / u.max * 100 + '%'; u.el.classList.toggle('sh', u.sh > 1 && u.hp > 0); u.el.classList.toggle('st', u.stun > 0);
    if (!u.side) { const p = ps[k++]; p.querySelector('i').style.width = u.rage + '%'; p.classList.toggle('rdy', u.rage >= 100 && u.hp > 0); p.classList.toggle('dead', u.hp <= 0); } } }
function loop(t) { if (!B) return; const dt = Math.min(.1, (t - B.t) / 1e3) * S.spd; B.t = t; B.acc += dt; let ev = []; while (B.acc >= .05 && !B.b.over) { B.acc -= .05; ev = ev.concat(B.b.step(.05)); } if (ev.length) show(ev); draw(); if (B.b.over) { if (!ended) { ended = true; setTimeout(finish, 700); } } else requestAnimationFrame(loop); }
function finish() {
  if (!B) return; const { b, st } = B; if (b.win) { G.settle(S, Date.now()); G.win(S, st); save(); }
  const us = b.us.filter(u => !u.side), mx = Math.max(...us.map(u => u.dmg), 1);
  dlg(`<h2>${b.win ? `${st.n}단계 돌파` : '물러났습니다'}</h2>${b.win ? `<div class="rew">${list(st.reward)}</div>` : `<p style="margin:8px 0;color:var(--sub)">${G.teamPower(S) < st.power ? '전투력이 부족합니다. 영웅 레벨과 병영을 올려 보세요.' : '비등했습니다. 상성 편성을 쓰거나 한 번 더 도전해 보세요.'}</p>`}
  <p class="note">입힌 피해</p>${us.map(u => `<div style="display:grid;grid-template-columns:44px 1fr 56px;gap:8px;align-items:center;font-size:15px"><span>${u.d.n}</span><div class="bar"><i style="width:${u.dmg / mx * 100}%"></i></div><b style="text-align:right">${fmt(u.dmg)}</b></div>`).join('')}
  <div class="two"><button class="btn alt" data-a="leave">돌아가기</button><button class="btn" data-a="again">${b.win ? '다음 단계' : '다시 도전'}</button></div>`);
}
const leave = () => { B = null; $('#war').hidden = true; $('#war').innerHTML = ''; close(); };
const go = t => { tab = t; render('top'); };

const act = {
  quest() { const r = G.claim(S); if (r) toast(`보상: 영입패 1, 군량 ${fmt(r.food)}, 목재 ${fmt(r.wood)}, 철 ${fmt(r.iron)}, 병서 ${fmt(r.book)}`); else go(G.quest(S).tab); },
  build(d) { const w = G.block(S, d.id); sel = d.id; if (w) toast(w); else G.build(S, d.id, Date.now()); },
  'auto-team'() { G.autoTeam(S); toast('전투력이 높은 순서로 편성했습니다'); },
  slot(d) { const id = S.team[d.i]; if (id) join(id); else { const n = Object.keys(S.h).filter(i => !S.team.includes(i)).sort((a, b) => G.power(S, b) - G.power(S, a))[0]; if (n) S.team[d.i] = n; else toast('넣을 영웅이 없습니다'); } },
  hero(d) { heroDlg(d.id); }, lv(d) { let n = 0; while (n < d.n && G.levelUp(S, heroOpen)) n++; if (!n) toast(S.h[heroOpen].lv >= G.cap(S) ? '본성 레벨이 부족합니다' : '자원 부족'); heroDlg(heroOpen); },
  star() { const b = S.soul; if (!G.starUp(S, heroOpen)) toast('같은 영웅이 더 필요합니다'); else if (S.soul > b) toast(`남은 재료가 혼 ${S.soul - b}개로 바뀌었습니다`); heroDlg(heroOpen); },
  buy() { if (!G.buyDup(S, heroOpen)) toast('혼이 부족합니다'); heroDlg(heroOpen); },
  awaken() { const id = heroOpen, p = G.power(S, id), t = G.tier(S.h[id]); if (!G.awaken(S, id)) return toast('혼이 부족합니다'); awShow(id, p, t); }, join() { join(heroOpen); heroDlg(heroOpen); }, close,
  fight, 'auto-fight'() { G.autoTeam(S, G.stage(S.stage + 1)); fight(); }, leave() { leave(); go('war'); }, again() { leave(); fight(); },
  'b-auto'() { S.auto = !S.auto; B.b.auto = S.auto; bctl(); }, 'b-spd'() { S.spd = S.spd % 3 + 1; bctl(); }, 'b-skip'() { if (ended) return; ended = true; B.b.auto = true; B.b.run(); draw(); finish(); }, cast(d) { B?.b.cast(+d.i); },
  gift() { const g = G.takeGift(S, Date.now()); if (g) dlg(`<h2>${g.hi}</h2><p style="margin:10px 0">영입패 ${g.token}장을 받았습니다. 10명을 한 번에 영입할 수 있어요.</p><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-pull">영입하러 가기</button></div>`); },
  'to-pull'() { close(); go('pull'); },
  free() { if (Date.now() < S.freeAt) return; S.token++; S.freeAt = Date.now() + G.T.free; },
  pull(d) { const n = +d.n; if (S.token < n) return toast('영입패가 부족합니다'); S.token -= n; const g = [...Array(n)].map(() => G.pull(S, Math.random));
    dlg(`<h2>${n === 1 ? (g[0].isNew ? '새 영웅이 왔습니다' : g[0].soul ? '혼을 얻었습니다' : '별 재료를 얻었습니다') : '영입 결과'}</h2><div class="got">${g.map(x => `<div class="hc ${rar(x.id)}">${ART.hero(x.id, 1)}<i class="chip" style="font-style:normal">${rar(x.id)}</i><b>${H[x.id].n}</b>${x.isNew ? '새 영웅' : x.soul ? `혼 +${x.soul}` : '별 재료'}</div>`).join('')}</div><button class="btn" style="width:100%" data-a="close">확인</button>`); },
  copy() { const v = $('#code').value; navigator.clipboard?.writeText(v).then(() => toast('복사했습니다'), () => { $('#code').select(); toast('코드를 길게 눌러 복사하세요'); }); },
  load() { try { const d = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!valid(d)) throw 0; d.soul ??= 0; G.meltAll(d); S = d; const at = Date.now(); S.last = Math.min(S.last, at); S.freeAt = Math.min(S.freeAt, at + G.T.free); save(); close(); toast('불러왔습니다'); } catch { toast('저장 코드가 올바르지 않습니다'); } },
  reset() { dlg('<h2>처음부터 다시 할까요?</h2><p style="margin:10px 0">지금까지 키운 성과 영웅이 모두 사라지고 되돌릴 수 없습니다.</p><div class="two"><button class="btn alt" data-a="close">그대로 두기</button><button class="btn" data-a="reset2">모두 지우기</button></div>'); },
  reset2() { S = G.newState(Date.now()); save(); close(); go('land'); },
};
addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t && t.id !== 'app') return go(t.dataset.tab);
  const b = e.target.closest('#scene [data-b]'); if (b) { sel = b.dataset.b; tab = 'land'; render(); return $('#b-' + sel)?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
  if (e.target.closest('#gear')) return dlg(`<h2>설정</h2><p style="margin:10px 0 0">이 브라우저에 자동 저장됩니다. 다른 기기로 옮기려면 코드를 복사해 그 기기에 붙여 넣으세요.</p><textarea id="code" aria-label="저장 코드">${btoa(unescape(encodeURIComponent(JSON.stringify(S))))}</textarea><div class="two"><button class="btn" data-a="copy">코드 복사</button><button class="btn alt" data-a="load">코드 불러오기</button><button class="btn alt" data-a="reset">처음부터 다시</button><button class="btn alt" data-a="close">닫기</button></div>`);
  const a = e.target.closest('[data-a]'); if (!a) { if (e.target.id === 'dlg' && !B) close(); return; }
  G.settle(S, Date.now()); act[a.dataset.a](a.dataset); if (!B) { render(); save(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dlg').hidden && !B) close(); });

function start(d) {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const old = x => { x.soul ??= 0; return G.meltAll(x); };
  const c = [d && d.s, s].filter(valid).sort((a, b) => b.last - a.last)[0], now = Date.now();
  S = c || G.newState(now); const got = old(S); const away = now - S.last, was = { ...S.res }, done = G.settle(S, now); if (d && d.tab in V) tab = d.tab;
  render(); save(); addEventListener('resize', fit);
  if (away > 5 * 60e3) dlg(`<h2>다녀오셨어요</h2><p style="margin:8px 0">${dur(Math.min(away, G.T.offline))} 동안 모은 자원입니다. 최대 8시간까지 쌓입니다.</p><div class="rew">${list(Object.fromEntries(Object.keys(RES).map(r => [r, S.res[r] - was[r]])))}</div>${done.length ? `<p>공사 완료: ${done.map(i => BLD[i].n).join(', ')}</p>` : ''}<button class="btn" style="width:100%;margin-top:10px" data-a="close">확인</button>`);
  if (got) toast(`남아 있던 별 재료가 혼 ${got}개로 바뀌었습니다`);
  giftNews();
  setInterval(() => { giftNews(); const x = G.settle(S, Date.now()); if (x.length && !B) toast(x.map(i => `${BLD[i].n} ${S.b[i]}레벨 완성`).join(', ')); if (!B) render(); save(); }, 1000);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ s: S, tab }));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
