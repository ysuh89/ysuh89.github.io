{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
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
const rar = id => H[id].r, SC = ['#f6cf5b', '#ff6f4a', '#59c3ff', '#cf9bff'], pic = (id, crop) => ART.hero(id, crop, G.tier(S.h[id])), TN = ['', '주홍 망토', '푸른 갑옷', '보랏빛 날개'], josa2 = w => (w.charCodeAt(w.length - 1) - 44032) % 28 ? '을' : '를',
  awb = id => { const h = S.h[id]; return h?.aw ? `<i class="awb">각성 ${h.aw}</i>` : ''; }, acls = id => { const t = G.tier(S.h[id]); return t ? ` aw a${t}` : ''; };
// 금색 별 5개를 채운 뒤에는 각성할 때마다 별이 하나씩 다음 색으로 바뀐다
const stars = h => { const t = G.tier(h), k = t ? Math.min(5, h.aw - (t - 1) * 5) : 0; return h.star ? `<span class="stars" aria-label="별 ${h.star}개${h.aw ? `, 각성 ${h.aw}` : ''}">${[...Array(h.star)].map((_, i) => `<i style="color:${SC[i < k ? t : Math.max(0, t - 1)]}">★</i>`).join('')}${h.aw > 15 ? `<b>+${h.aw - 15}</b>` : ''}</span>` : ''; };
let heroOpen = null, mode = 'stage', held = null, drag = null;   // held: 고른 자리 {i} 또는 고른 영웅 {id}
const foeArt = f => ART.foe(f.art || f.c, f.look, f.bi), foe3 = f => CINE.foe(f), pic3 = id => CINE.hero(id, G.tier(S.h[id]));
const mark = c => `<span class="mk" title="${CLS[c]}">${ART.mark(c)}</span>`;
const byPower = l => l.sort((a, b) => G.power(S, b) - G.power(S, a)), idle = () => byPower(Object.keys(S.h).filter(i => !G.away(S, i)));   // 파견 보낼 수 있는 영웅
const md = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };

// 노란 점은 놓치면 아까운 것에만: 별·각성, 놀고 있는 일꾼, 다섯 명을 한 번에 올릴 자원, 아무도 안 보낸 파견, 10명 영입
const canHero = id => { const h = S.h[id]; return h && ((h.star < 5 && h.dup >= G.STAR_COST[h.star]) || (h.star >= 5 && !G.awFull(S, id) && S.soul >= G.awCost(h))); };
const crew = () => S.team.filter(Boolean), gearDot = () => G.gearUp(S, crew()), huntDot = () => S.stage >= G.HUNT_AT && G.hunt(S, Date.now()).left === G.TRY;
const canSync = () => { const lv = G.syncLv(S), c = G.lvCost(lv), n = Math.min(5, Object.keys(S.h).length) - G.ahead(S); return lv < G.cap(S) && Object.keys(c).every(k => S.res[k] >= c[k] * n); };
// 지금 받을 수 있는 보상의 수와 한꺼번에 받기. 보상은 모두 '할 일' 화면에서 받는다
const back = now => Object.keys(G.PLACES).filter(p => S.exp[p]?.end <= now);
function pending() {
  const now = Date.now(), D = G.today(S, now), q = G.quest(S);
  return (q ? +q.done : G.goals(S).filter(g => g.done).length) + G.DAILY.filter(([k, , m]) => (D.c[k] || 0) >= m && !D.got.includes(k)).length + G.achs(S).reduce((x, a) => x + a.ready, 0) + back(now).length + (now >= S.freeAt ? 1 : 0) + (G.gift(S, now) ? 1 : 0);
}
function claimAll() {
  const now = Date.now(), w = {}, from = []; const add = (x, n) => { if (!x) return; for (const k in x) w[k] = (w[k] || 0) + x[k]; if (!from.includes(n)) from.push(n); };
  for (let q; (q = G.claim(S));) add(q, '안내 임무');
  if (now >= S.freeAt) { S.token++; S.freeAt = now + G.T.free; G.count(S, now, 'free'); add({ token: 1 }, '무료 영입패'); }
  const g = G.takeGift(S, now); if (g) add({ token: g.token }, g.n);
  back(now).forEach(p => add(G.collect(S, p, now), '파견')); add(G.claimDaily(S, now), '오늘 할 일'); if (!G.quest(S)) add(G.claimGoals(S), '목표'); add(G.claimAch(S), '업적');
  return from.length ? { w, from } : null;
}
function top() {
  $('#res').innerHTML = Object.keys(RES).map(r => `<div title="${RES[r]}" aria-label="${RES[r]} ${fmt(S.res[r])}">${ic(r)}<span class="num">${fmt(S.res[r])}<small>+${fmt(G.rate(S, r))}/분</small></span></div>`).join('');
  $('#tok').innerHTML = `${ic('token')} 영입패 ${S.token}`;
  const now = Date.now(), rw = pending(), dot = { land: !S.q.length && Object.keys(BLD).some(i => !G.block(S, i)) || Object.keys(G.MAKE).some(i => G.madeFull(S, i, now)), hero: Object.keys(S.h).some(canHero) || canSync() || gearDot(), war: (G.expOpen(S) && !Object.keys(S.exp).length) || huntDot(), pull: S.token > 9 };
  const n = [['land', '영지'], ['hero', '영웅'], ['war', '출정'], ['day', '할 일'], ['pull', '영입']].map(([k, t]) => `<button data-tab="${k}" aria-current="${tab === k}" class="${dot[k] && tab !== k ? 'dot' : ''}">${ic(k)}${t}${k === 'day' && rw ? `<em class="nb">${rw > 99 ? '99+' : rw}</em>` : ''}</button>`).join('');
  if ($('#nav').dataset.h !== n) { $('#nav').innerHTML = n; $('#nav').dataset.h = n; }
}
function scene() {
  const team = byPower(crew()).slice(0, 3).map(i => [i, G.tier(S.h[i])]), ph = ART.phase(new Date().getHours()), got = got1(), k = JSON.stringify([S.b, team, ph, got]), el = $('#scene');
  if (k !== drawn) { const x = el.scrollLeft; el.innerHTML = ART.land(S.b, { team, phase: ph, got }); drawn = k; fit(x); ART.landLive(el); } else if (el.clientWidth !== fitW) fit();
  document.querySelectorAll('#scene [data-b]').forEach(g => { g.classList.toggle('on', g.dataset.b === sel); g.classList.toggle('up', S.q.some(j => j.id === g.dataset.b)); });
}
// 영지는 화면보다 넓다. 본성을 가운데 두고 시작해서 옆으로 밀어 본다
let fitW = 0;
const got1 = () => Object.fromEntries(Object.keys(G.MAKE).map(i => [i, G.made(S, i, Date.now())]));
function fit(x) {
  const el = $('#scene'), v = el.firstElementChild, w = el.clientWidth, h = el.clientHeight; if (!v || !w) return;
  const z = Math.min(w / 470, h / 344); v.style.width = Math.max(w, 660 * z) + 'px';
  el.scrollLeft = x != null && fitW === w ? x : (el.scrollWidth - w) / 2; fitW = w; ART.landFit(el);
}
function look1(id) { const el = $('#scene'), t = el.querySelector(`.tag[data-b="${id}"]`); if (!t || !el.clientWidth) return; const a = t.getBoundingClientRect(), b = el.getBoundingClientRect(); el.scrollBy({ left: a.x + a.width / 2 - b.x - b.width / 2, behavior: calm ? 'auto' : 'smooth' }); }
// 공사가 끝난 건물이 통 하고 튀며 먼지가 인다
function builtFx(ids) {
  if (calm || tab !== 'land' && innerWidth < 860) return;
  for (const id of ids) { const g = $(`#scene g[data-b="${id}"]:not(.tag)`), b = g?.querySelector('.bd'); if (!b) continue; const q = b.getBBox(), o = `${q.x + q.width / 2}px ${q.y + q.height}px`;
    b.style.transformOrigin = o; b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06,.8)', offset: .2 }, { transform: 'scale(.93,1.17)', offset: .45 }, { transform: 'scale(1.04,.95)', offset: .7 }, { transform: 'none' }], 620);
    for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', q.x + q.width * (i + .5) / 9); c.setAttribute('cy', q.y + q.height); c.setAttribute('r', 7); c.setAttribute('fill', i % 3 ? '#f4ead2' : '#ffd96b'); g.append(c); c.animate([{ transform: 'none', opacity: .95 }, { transform: `translate(${(i - 4) * 5}px,${-16 - (i % 3) * 12}px)`, opacity: 0 }], 620 + i * 30).onfinish = () => c.remove(); } }
}
const strip = id => { const t = S.b[id] ? G.lookOf(S.b[id]) : -1; return `<div class="lks">${G.LOOK.map((l, i) => `<span class="${i === t ? 'n' : i > t ? 'x' : ''}">${ART.look(id, l)}<small>${l}레벨</small></span>`).join('')}</div>`; };
function lookNews() {                                                 // 모습이 바뀌었을 때: 전과 후를 나란히 보여준다. 한꺼번에 여럿이면 모아서 보여준다
  const { l, t } = G.looksTake(S); save(); touch(); SFX.play('sr');
  if (l.length === 1) { const x = l[0], N = ART.LOOK_NAME[x.id]; return dlg(`<h2 class="won">${N[x.to]}</h2><p style="margin:4px 0 10px">${BLD[x.id].n}의 모습이 바뀌었습니다.</p><div class="ba"><span>${ART.look(x.id, G.LOOK[x.from])}<small>${N[x.from]}</small></span><b>▸</b><span class="a">${ART.look(x.id, G.LOOK[x.to])}<small>${N[x.to]}</small></span></div><div class="rew">${list({ token: t })}</div>${x.to < G.LOOK.length - 1 ? `<p class="note">다음 모습은 ${G.LOOK[x.to + 1]}레벨에 바뀝니다.</p>` : '<p class="note">마지막 모습입니다. 끝까지 키워냈습니다!</p>'}<button class="btn" style="width:100%;margin-top:12px" data-a="to-land">영지 보기</button>`); }
  dlg(`<h2>영지가 새로워졌어요</h2><p style="margin:6px 0 10px">올린 만큼 건물들의 모습이 바뀌었습니다.</p><div class="lkg">${l.map(x => `<span>${ART.look(x.id, G.LOOK[x.to])}<b>${ART.LOOK_NAME[x.id][x.to]}</b></span>`).join('')}</div><div class="rew">${list({ token: t })}</div><button class="btn" style="width:100%;margin-top:12px" data-a="to-land">영지 보기</button>`);
}

const BOX = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 20h36v24H6z" fill="#fbf3df"/><path d="M27 20h15v24H27z" fill="#e3d3ae"/><path d="M3 13h42v9H3z" fill="#fffaf0"/><path d="M20 13h8v31h-8z" fill="#215c9f"/><path d="M24 13Q8 13 11 5q6-5 13 8 7-13 13-8 3 8-13 8" fill="none" stroke="#215c9f" stroke-width="4"/></svg>`;
const giftCard = () => { const g = G.gift(S, Date.now()); return g ? `<button class="gift" data-a="gift">${BOX}<b>${g.n}<small>${g.until} 한 번 받을 수 있어요</small></b><span>${ic('token')} ${g.token}장 받기</span></button>` : ''; };
// 접속할 때(또는 켜 둔 채 기간이 시작되면) 선물 도착 창을 한 번 띄운다. 다른 창이나 전투가 끝날 때까지 기다린다
let told = '';
function giftNews() {
  if (GA) return;
  if (clash && !B && $('#dlg').hidden) return clashDlg();
  if (C.code && C.rev && !C.told && S.stage > 2 && !B && $('#dlg').hidden) { C.told = 1; keepC(); return dlg(`<h2>기록이 안전해졌어요</h2><p style="margin:10px 0">이제 클라우드에도 자동으로 저장됩니다. 폰을 바꾸거나 방문 기록을 지워도 이 코드로 이어할 수 있어요.</p>${codeBox()}<p class="note">가입이 없어 코드를 잃으면 찾아드릴 수 없습니다. 이 화면을 캡처해 두세요. 설정에서 다시 볼 수 있습니다.</p><div class="two"><button class="btn alt" data-a="c-copy">코드 복사</button><button class="btn" data-a="close">캡처했어요</button></div>`); }
  const nh = G.pickup(); if (nh && S.seenH !== nh && S.pulls && !B && $('#dlg').hidden) { S.seenH = nh; save(); const h = H[nh]; return dlg(`<h2>새 영웅이 왔어요</h2><div class="top2" style="margin-top:12px"><div class="port ${h.r}">${ART.hero(nh)}</div><div><h2>${h.n}</h2><p>${mark(h.c)} ${h.r} ${CLS[h.c]}</p><p style="margin-top:6px"><b style="color:var(--gold)">${G.ROLES[nh][0]}</b> ${G.ROLES[nh][1]}</p><h3 style="margin-top:8px">${h.u.n}</h3><p style="color:var(--sub)">${h.u.d}</p></div></div><p>${md(h.from + G.UP_MS - 1)}까지 더 잘 나옵니다.</p><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-pull">영입하러 가기</button></div>`); }
  if (S.an && !B && $('#dlg').hidden && !G.quest(S)) { delete S.an; save(); const n = G.achs(S).reduce((x, a) => x + a.ready, 0); if (n) return dlg(`<h2>업적이 생겼어요</h2><p style="margin:10px 0">지금까지 이룬 것도 모두 인정됩니다. 받을 수 있는 업적이 ${n}개 있습니다.</p><div class="two"><button class="btn alt" data-a="close">나중에</button><button class="btn" data-a="to-ach">받으러 가기</button></div>`); }
  if (!B && $('#dlg').hidden && G.looksUp(S).length) return lookNews();
  if (!S.landNews && !B && $('#dlg').hidden) { S.landNews = 1; save(); if (S.b.castle >= 8) return dlg(`<h2>영지가 넓어졌어요</h2><p style="margin:6px 0 10px">건물을 <b>30레벨</b>까지 올릴 수 있고, 20, 25, 30레벨에서 모습이 또 바뀝니다. 새 건물 세 채도 지을 수 있습니다.</p><div class="lkg">${Object.keys(G.MAKE).map(i => `<span>${ART.look(i, 12)}<b>${BLD[i].n}</b><small>${MT[i]}${josa(MT[i])} 모아 줌<br>본성 ${BLD[i].at}레벨</small></span>`).join('')}</div><p class="note">본성 16레벨이 되면 일꾼이 3명으로 늘어납니다. 영지 그림은 옆으로 밀어서 볼 수 있습니다.</p><button class="btn" style="width:100%;margin-top:12px" data-a="to-land">영지 보기</button>`); }
  if (!S.wallNews && S.stage >= G.TOWER_AT && !B && $('#dlg').hidden) { S.wallNews = 1; save(); if (Wl.news()) return; }
  if (!S.gearNews && !B && $('#dlg').hidden) { S.gearNews = 1; save(); if (topG() >= 4) return dlg(`<h2>더 높은 장비가 생겼어요</h2><p style="margin:6px 0 10px"><b>전설의</b> 위로 세 등급이 더 있습니다. 지금까지처럼 같은 등급의 무기나 갑옷 셋을 합치면 올라갑니다.</p>${gLadder()}<p class="note">대장간이 27레벨이 되면 전설의 장비를 만듭니다.</p><div class="two"><button class="btn alt" data-a="close">확인</button><button class="btn" data-a="to-bag">가방 보기</button></div>`); }
  if (!S.capNews && !B && $('#dlg').hidden) { S.capNews = 1; save(); const ov = Object.keys(S.h).filter(i => G.awOver(S, i)); if (S.stage > 10) return dlg(`<h2>등급마다 끝이 달라졌어요</h2>${gradeTable()}${ov.length ? `<p style="margin-top:10px"><b>${ov.map(i => H[i].n).join(', ')}</b>${josa(H[ov[ov.length - 1]].n) === '을' ? '은' : '는'} 이미 한도를 넘겨서 <b>지금 그대로</b> 쓸 수 있습니다. 원할 때 영웅 창에서 되돌리면 넘친 만큼 쓴 혼을 모두 돌려받습니다.</p>` : ''}<button class="btn" style="width:100%;margin-top:14px" data-a="close">확인</button>`); }
  if (!S.kitNews && !B && $('#dlg').hidden) { S.kitNews = 1; save(); if (S.stage > 10) return dlg(`<h2>영웅들이 달라졌어요</h2><div class="news" style="text-align:left"><p><b>기본 공격</b> 영웅마다 때리는 방식이 다릅니다.</p><p><b>특성</b> 10레벨에 열리고 늘 켜져 있습니다. 별을 올리고 각성하면 더 강해집니다. 이미 키운 만큼 바로 적용됩니다.</p><p>그에 맞춰 기본 체력과 공격력을 조금씩 다시 맞췄습니다. 영웅을 누르고 <b>기술</b>을 열어 보세요. 레벨 올리기는 꾹 누르면 계속 올라갑니다.</p></div><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-kit">보러 가기</button></div>`); }
  if (!S.runNews && !S.gw && S.stage >= G.RUN_AT && !B && $('#dlg').hidden) { S.runNews = 1; save(); return dlg(`<h2>백귀야행이 열렸어요</h2><div class="news" style="text-align:left"><p>이길 때마다 카드 셋 중 하나를 골라 점점 강해지며 <b>열 번</b>을 버팁니다.</p><p>레벨과 장비는 빼고 모두 같은 힘으로 시작합니다. 카드를 잘 고르는 사람이 이깁니다.</p><p>횟수 제한이 없고, 보상은 날마다 새로 받습니다.</p></div><div class="two"><button class="btn alt" data-a="close">나중에</button><button class="btn" data-a="to-run">해 보기</button></div>`); }
  if (S.gw && !B && $('#dlg').hidden) { const n = S.gw; delete S.gw; save(); return dlg(`<h2>장비와 토벌이 생겼어요</h2><div class="news" style="text-align:left"><p><b>장비</b> 영웅마다 무기와 갑옷을 끼울 수 있습니다. 지금까지 돌파한 몫으로 ${n}개를 넣어드렸습니다.</p><p><b>주간 토벌</b> 매주 바뀌는 대장에게 60초 동안 피해를 얼마나 주는지 겨룹니다.</p><p><b>기술 끊기</b> 대장이 큰 기술을 모을 때 공격 필살기를 직접 누르면 끊을 수 있습니다.</p></div><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-bag">장비 보러 가기</button></div>`); }
  if (S.owed && !B && $('#dlg').hidden) { const n = S.owed; delete S.owed; save(); return dlg(`<h2>못 받은 영입패를 드려요</h2><p style="margin:10px 0">이미 지나간 단계 돌파 임무 중 받지 않은 ${n}개의 보상으로 영입패 ${n}장을 넣어드렸습니다.</p><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-pull">영입하러 가기</button></div>`); }
  if (S.news && !B && $('#dlg').hidden) { const v = S.news; delete S.news; save(); return dlg(`<div class="news" style="text-align:left"><h2>${v < 2 ? '할 일이 늘었어요' : '이제 편성이 중요해졌어요'}</h2>${v < 2 ? '<p><b>일과와 파견</b> 매일 할 일과 쉬는 영웅의 파견이 생겼습니다.</p><p><b>도깨비 탑</b> 층마다 편성 조건이 붙습니다.</p>' : ''}<p><b>상성</b> 유리한 병종의 피해가 크게 늘었고, 적은 한 병종으로 몰려나옵니다.</p><p><b>진형</b> 같은 병종을 모으면 팀 전체가 강해집니다.</p><p><b>적 특성</b> 11단계부터 돌격대, 광폭, 주술사, 밀집 대형이 나옵니다.</p><p><b>레벨 공명</b> 다섯 명만 키우면 나머지 영웅의 레벨도 따라옵니다.</p></div><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-war">출정하기</button></div>`); }
  const g = G.gift(S, Date.now()); if (!g || told === g.id || B || !$('#dlg').hidden) return; told = g.id;
  dlg(`<div class="news">${BOX}<h2>${g.n}이 도착했어요</h2><p>영입패 ${g.token}장이 들어 있습니다. ${g.until} 받을 수 있어요.</p></div><div class="two"><button class="btn alt" data-a="close">나중에</button><button class="btn" data-a="gift">선물 받기</button></div>`); }
const SOULI = ic('soul');
// 장비 한 칸: 색 테두리가 등급, 그림이 종류
const eqp = i => i ? `<span class="eqp g${i.g}">${ic(i.k)}<small>${i.g}</small></span>` : '<span class="eqp none">+</span>';
const items = l => l?.length ? `<div class="its">${l.map(i => `<span>${eqp(i)}<b>${G.gName(i)}<small>${G.gText(i)}</small></b></span>`).join('')}</div>` : '';
const formLine = t => { const f = G.formOf(t), b = [f.atk && `공격 +${f.atk * 100}%`, f.hp && `체력 +${f.hp * 100}%`].filter(Boolean).join(', '); return `<button class="form" data-a="forms"><b>${f.n || '진형 없음'}</b><span>${b || '다섯 명을 채우면 보너스'}</span><u>진형 보기</u></button>`; };
const wins = {}; const chance = (us, foes, tag) => { const k = tag + JSON.stringify(us.map(u => u && [u.id, u.hp, u.atk, u.tier, u.iv, u.gx])); if (wins.k !== k || !(tag in wins)) { wins.k = k; wins[tag] = us.some(Boolean) ? Math.round(G.odds(us, foes, 40) * 20) * 5 : 0; } return wins[tag]; };
const oddsBar = pc => `<div class="odds"><span>예상 승률</span><div class="bar"><i style="width:${pc}%"></i></div><b>${pc >= 100 ? '거의 확실' : pc <= 0 ? '매우 낮음' : `약 ${pc}%`}</b></div>`;
const foeLine = l => Object.entries(l.reduce((a, f) => { const k = f.sha ? 'sha' : f.c; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<span class="fc">${mark(c === 'sha' ? 'arc' : c)}${c === 'sha' ? '주술사' : CLS[c]} ${n}</span>`).join('');
const ring = `<div class="ring3"><span>상성</span>${['inf', 'cav', 'arc', 'inf'].map(mark).join('<i>▸</i>')}</div>`;
const domOf = l => { const n = c => l.filter(f => f.c === c).length, k = Object.keys(CLS).sort((a, b) => n(b) - n(a)); return n(k[0]) > n(k[1]) ? k[0] : ''; };
const edge = (id, dom) => BEATS[H[id].c] === dom ? '<em class="up">유리</em>' : BEATS[dom] === H[id].c ? '<em class="dn">불리</em>' : '';
const chips = (ids, on, act, dom, sel) => `<div class="cards tc">${ids.map(id => { return `<button class="hc ${rar(id)}${acls(id)}${on.includes(id) ? ' in' : ''}${sel === id ? ' sel' : ''}" data-a="${act}" data-id="${id}" aria-label="${H[id].n} ${CLS[H[id].c]}" aria-pressed="${on.includes(id)}">${pic(id, 1)}${awb(id)}${mark(H[id].c)}<b>${H[id].n} ${G.lvOf(S, id)}</b><small class="ro">${G.ROLES[id][0]}</small>${edge(id, dom)}</button>`; }).join('')}</div>`;
const hint = st => { if (st.n < 10) return '적의 병종에 강한 영웅을 늘리고, 영웅 레벨과 병영을 올려 보세요.'; if (st.n === 10) return st.foes[0].tip; const ans = Object.keys(BEATS).find(x => BEATS[x] === st.dom); return `${G.TRAITS[st.trait]?.tip || (st.boss ? st.foes[0].tip : '')}${st.trait === 'raid' && G.released('bau') ? ' 바우의 도발도 통합니다.' : ''}${st.trait === 'fury' && G.released('noeul') ? ' 노을의 가락으로 느려진 적은 광폭해지지 못합니다.' : ''} ${CLS[st.dom]}이 많으니 ${CLS[ans]} 위주로 짜 보세요.`; };
// 이기기 어려울 때 바로 할 수 있는 일을 찾는다. 교체는 실제 전투를 돌려 보고 나아지는 것만 권한다
const score = (us, foes) => { let v = 0; for (let i = 0; i < 8; i++) { const b = G.battle(us, foes, i * 7919 + 13).run(), sum = k => b.us.reduce((a, u) => a + (u.side === k ? Math.max(0, u.hp) / u.max : 0), 0); v += (b.win ? 1 : 0) + sum(0) / 5 - sum(1) / foes.length; } return v / 8; };
let tipK = '', tipV = null, tipT = 0;
function think(st) {
  const base = score(G.army(S), st.foes), rest = byPower(Object.keys(S.h).filter(i => !S.team.includes(i))).slice(0, 6); let best = null;
  for (const id of rest) for (let i = 0; i < 5; i++) { const t = [...S.team]; t[i] = id; const v = score(G.units(S, t), st.foes); if (v > base + .06 && (!best || v > best.v)) best = { v, id, i }; }
  return { swap: best, need: needLv(G.army(S), st.foes) };
}
const needLv = (us, foes) => [1, 2, 3, 5, 8, 12].find(n => { const k = G.T.lvG ** n; return G.odds(us.map(u => u && { ...u, hp: u.hp * k, atk: u.atk * k }), foes, 12) >= .6; });
const tipKey = st => st.n + JSON.stringify(S.team.map(i => i && [i, G.power(S, i)])) + Object.keys(S.h).length;
function tips(st, team, now) {
  const L = [], k = tipKey(st), mine = team.filter(Boolean);
  if (!st.tower) { if (tipK === k) { if (tipV.swap) { const w = tipV.swap, o = S.team[w.i]; L.push({ k: 'swap', id: w.id, i: w.i, t: o ? `${H[o].n} 대신 ${H[w.id].n}` : `${H[w.id].n} 넣기` }); } }
    else if (now) { tipK = k; tipV = think(st); return tips(st, team); } else if (!tipT) tipT = setTimeout(() => { tipT = 0; if (B || drag) return; const s2 = G.stage(S.stage + 1); tipV = think(s2); tipK = tipKey(s2); render(); }, 60); }
  if (G.gearUp(S, mine)) L.push({ k: 'gear', id: st.tower ? 'tower' : 'war', t: '더 좋은 장비 끼우기' });
  const up = byPower(mine.filter(canHero))[0]; if (up) L.push({ k: 'hero', id: up, t: `${H[up].n} ${S.h[up].star < 5 ? '별 올리기' : '각성하기'}` });
  const low = [...mine].sort((a, b) => G.lvOf(S, a) - G.lvOf(S, b) || G.power(S, b) - G.power(S, a))[0], lv = low && G.lvOf(S, low), c = low && G.lvCost(lv);
  if (low && lv < G.cap(S) && G.can(S, c)) L.push({ k: 'hero', id: low, t: `${H[low].n} 레벨 올리기` });
  for (const b of lv >= G.cap(S) ? ['castle', 'camp'] : ['camp']) if (!G.block(S, b)) L.push({ k: 'land', id: b, t: `${BLD[b].n} 올리기` });
  if (S.token) L.push({ k: 'pull', id: '', t: '새 영웅 영입하기' });
  if (!L.length && low && lv < G.cap(S)) { const w = Math.max(...Object.keys(c).map(r => (c[r] - S.res[r]) / G.rate(S, r))) * 6e4; L.push({ k: 'land', id: 'school', t: `${dur(Math.ceil(w / 6e4) * 6e4).replace(' 0초', '')} 뒤 레벨 올리기` }); }
  return L;
}
const tipBtn = t => `<button class="tipb" data-a="tip" data-n="${t.k}" data-id="${t.id}" data-i="${t.i ?? ''}">${t.t}</button>`;
// 지금 화면에서 고치는 편성. 단계, 탑, 토벌, 야행이 모두 같은 다섯 자리(앞 0·1, 뒤 2·3·4)를 쓴다
const cur = () => tab !== 'war' ? S.team : mode === 'hunt' ? S.hunt.team : mode === 'tower' ? S.tteam : mode === 'run' ? S.run ? S.run.team : S.rg.team : S.team;
const locked = () => tab === 'war' && mode === 'run' && !!S.run, rule = t => t === S.tteam ? G.floor(S.tower + 1).rule : {};
const spots = (t, sideOf = () => '', hp) => `<i class="col" style="left:12%">뒷줄</i><i class="col" style="left:41%">앞줄</i>` + t.map((id, i) => `<button class="spot${id ? '' : ' empty'}${pop.ids.includes(id) && Date.now() - pop.t < 600 ? ' popn' : ''}${held?.i === i ? ' on' : ''}" style="left:${SPOT[i][0]}%;top:${SPOT[i][1]}%;z-index:${i === 2 ? 1 : i % 2 ? 3 : 2}" data-a="s-slot" data-i="${i}" aria-label="${i < 2 ? '앞줄' : '뒷줄'} ${id ? `${H[id].n} ${CLS[H[id].c]}` : '빈칸'}">${id ? pic3(id) + mark(H[id].c) + `<span class="nm${sideOf(id)}">${H[id].n}${{ ' good': ' ▲', ' bad': ' ▼' }[sideOf(id)] || ''}</span>${hp ? `<span class="bar sh${hp[i] < .35 ? ' low' : ''}"><i style="width:${hp[i] * 100}%"></i></span>` : ''}` : '<b>+</b>'}</button>`).join('');
const foesV = l => l.map((f, i) => `<div class="foe${f.boss ? ' boss' : ''}" style="left:${100 - SPOT[i][0]}%;top:${SPOT[i][1]}%">${foe3(f)}${mark(f.c)}</div>`).join('');
const sideTo = dom => id => BEATS[H[id].c] === dom ? ' good' : BEATS[dom] === H[id].c ? ' bad' : '';
const say = (t, auto, tp) => { const who = held && (held.id || t[held.i]); return `<div class="say">${tp ? `<span class="rc">추천</span>${tipBtn(tp)}` : ''}<p${tp ? ' hidden' : ''}>${!held ? locked() ? '영웅을 끌어서 자리를 바꾸세요.' : '영웅을 누르거나 끌어서 바꾸세요.' : who ? `<b>${H[who].n}</b>${held.id ? josa(H[who].n) + ' 넣을 자리를 누르세요.' : '의 새 자리나 바꿀 영웅을 누르세요.'}` : locked() ? '여기로 옮길 영웅을 누르세요.' : '이 자리에 넣을 영웅을 누르세요.'}</p>${held ? `${held.i >= 0 && who && !locked() ? '<button class="btn alt" data-a="s-out">빼기</button>' : ''}<button class="btn alt" data-a="s-cancel">취소</button>` : auto ? `<button class="btn alt" data-a="${auto}">알아서 편성</button>` : ''}</div>`; };
const bench = (ids, t, dom) => { const l = ids.filter(i => !t.includes(i)); return l.length ? chips(l, [], 's-pick', dom, held && (held.id || t[held.i])) : '<p class="note">교체할 영웅이 없습니다. 영입에서 새 영웅을 찾아보세요.</p>'; };
const SPOT = [[41, 66], [39, 97], [10, 52], [24, 76], [9, 99]], josa = n => (n.at(-1).charCodeAt() - 44032) % 28 ? '을' : '를';
const V = {
  land() {
    const q = G.quest(S), n = pending() - (q?.done ? 1 : 0);
    return giftCard() + (cloudOn && !S.stage && !S.pulls ? '<button class="btn alt" style="width:100%;margin-bottom:10px" data-a="c-open">하던 기록 이어하기</button>' : '') + (q ? `<button class="quest ${q.done ? 'done' : ''}" data-a="quest"><b>${q.t}<small>${q.done ? '눌러서 보상 받기' : '지금 할 일'}</small></b>${ic('token')} 1</button>` : '')
      + (n > 0 ? `<button class="rbar" data-tab="day">받을 보상 <b>${n}개</b><u>받으러 가기</u></button>` : '') + gotBar() + rows();
  },
};
const GI = { land: 'land', war: 'war', send: 'day', level: 'book', tower: 'tower', hunt: 'hunt', star: 'hero', pull: 'pull', form: 'war' };
const AI = { stage: 'war', castle: 'land', build: 'wood', hero: 'hero', level: 'book', star: 'hero', run: 'hunt', awake: 'soul', tower: 'tower', gear: 'gear', hunt: 'hunt', pull: 'pull' };
let daySeg = 'today';
const cnt = x => x ? `<em class="cnt">${x}</em>` : '', gives = w => Object.entries(w).filter(([k]) => k === 'soul' || k === 'token').map(([k, v]) => ic(k) + v).join(' ');
const line = (a, id, icon, text, cur, max, rew, done, btn, off) => `<button class="${done ? 'done' : ''}${off ? 'off' : ''}" data-a="${a}" data-id="${id}"><span class="gi">${ic(icon)}</span><span class="gt"><b>${text}</b><span class="gp"><i class="bar"><i style="width:${max ? cur / max * 100 : 100}%"></i></i><small class="num">${cur}/${max}</small></span></span><span class="gr">${rew}</span><em>${btn}</em></button>`;
const DI = { fight: 'war', grow: 'land', pull: 'pull', free: 'token', send: 'day' };
let ord = null;                                                       // 줄 순서는 화면을 열거나 공사를 시작·끝낼 때만 바꿔서 누르려던 단추가 움직이지 않게 한다
const MI = { smith: 'gear', altar: 'soul', inn: 'token' }, MT = { smith: '장비', altar: '혼', inn: '영입패' };
const mk1 = (id, l) => { const m = G.MAKE[id], f = x => +(id === 'altar' ? 1 / m.h(x) : m.h(x)).toFixed(1), a = f(l), b = f(l + 1), v = l < G.T.maxB && a !== b ? `${a} → ${b}` : a; return id === 'altar' ? `한 시간에 혼 ${v}` : `${v}시간마다 ${id === 'inn' ? '영입패' : G.GR[m.g(l)] + ' 장비'}`; };
const gotBar = () => { const g = got1(), l = Object.keys(g).filter(i => g[i]); return l.length ? `<button class="strip got" data-a="take"><span>모인 것</span>${l.map(i => `<b>${ic(MI[i])} ${g[i]}${G.madeFull(S, i, Date.now()) ? '<small>가득</small>' : ''}</b>`).join('')}<em>받기</em></button>` : ''; };
const rank = id => S.q.some(j => j.id === id) ? 0 : !G.block(S, id) ? 1 : S.b[id] >= G.T.maxB ? 4 : /필요/.test(G.block(S, id)) ? 3 : 2;
const brief = id => { const b = BLD[id], l = S.b[id]; if (G.MAKE[id]) return l ? mk1(id, l) : `${MT[id]}${josa(MT[id])} 모아 줍니다`; return b.res ? `분당 ${fmt(G.rate(S, b.res))} → ${fmt(G.rate(S, b.res) * G.T.prodG)}` : id === 'camp' ? `능력치 +${Math.round((l - 1) * 6)}% → +${l * 6}%` : `최고 레벨 ${l * 5} → ${l * 5 + 5}` + (l === 4 ? ', 일꾼 2명' : l === 15 ? ', 일꾼 3명' : ''); };
const rows = () => { ord ??= Object.keys(BLD).sort((a, b) => rank(a) - rank(b)); return ord.map(id => {
      const b = BLD[id], j = S.q.find(j => j.id === id), why = G.block(S, id), max = S.b[id] >= G.T.maxB, left = j ? j.end - Date.now() : 0, shut = !j && !max && /필요/.test(why);
      return `<div class="row ${sel === id ? 'sel' : ''}${shut ? ' shut' : ''}" id="b-${id}"><span class="th${S.b[id] ? '' : ' un'}" data-a="b-info" data-id="${id}">${ART.look(id, S.b[id] || 1)}</span><h3 data-a="b-info" data-id="${id}">${b.n} ${S.b[id] || ''}<small>${max && !G.MAKE[id] ? '완성' : brief(id)}</small></h3>${j ? `<div class="bar"><i style="width:${100 - left / j.t * 100}%"></i></div>` : max ? '' : shut ? `<p>${why}</p>` : costs(G.cost(S, id))}${sel === id ? `<div class="ds"><p><b>${S.b[id] ? ART.LOOK_NAME[id][G.lookOf(S.b[id])] : '빈 터'}</b> ${b.d}</p>${strip(id)}</div>` : ''}
      ${shut || max ? '' : `<button class="btn" data-a="build" data-id="${id}" aria-disabled="${!!why}">${j ? `<span class="num">${dur(left)}</span>` : `${S.b[id] ? '올리기' : '짓기'}<small>${dur(G.time(S, id))}</small>`}</button>`}</div>`; }).join(''); };
Object.assign(V, {
  hero() {
    const own = Object.keys(S.h).sort((a, b) => G.power(S, b) - G.power(S, a)), no = Object.keys(H).filter(i => !S.h[i] && G.released(i)), soon = G.upcoming(), f = G.formOf(S.team), fx = [f.atk && `공격 +${f.atk * 100}%`, f.hp && `체력 +${f.hp * 100}%`].filter(Boolean).join(', '), five = own.length > 5, top5 = G.syncLv(S) >= G.cap(S);
    return `<div class="stg">${CINE.field(Math.floor(S.stage / 10))}<div class="stt"><h2>${fmt(G.teamPower(S))}</h2><p>${f.n || '진형 없음'}${fx ? `, ${fx}` : ''}</p></div><span class="hb"><button class="btn alt${gearDot() ? ' dt' : ''}" data-a="bag">장비</button><button class="btn" data-a="to-war">편성</button></span>
    ${S.team.map((id, i) => `<button class="stp p${i}${id ? acls(id) : ''}" ${id ? `data-a="hero" data-id="${id}" aria-label="${H[id].n}"` : `data-a="to-spot" data-i="${i}" aria-label="빈자리"`}>${id ? `${pic3(id)}<span>${H[id].n} ${G.lvOf(S, id)}</span>` : '<b>+</b>'}</button>`).join('')}</div>
    ${five || S.soul ? `<button class="strip" data-a="sync-info">${five ? `<span>공명 <b>${G.syncLv(S)}레벨</b></span>${top5 ? '<span>최고</span>' : `<span class="pips" aria-label="다음 레벨까지 ${G.ahead(S)}/5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < G.ahead(S) ? 'd' : ''}"></i>`).join('')}</span>`}` : ''}<span class="sl">${SOULI} 혼 <b>${fmt(S.soul)}</b></span><u>설명</u></button>` : ''}
    <div class="cards">${own.map(id => `<button class="hc ${rar(id)}${acls(id)} ${canHero(id) ? 'can' : ''}" data-a="hero" data-id="${id}">${pic(id, 1)}${awb(id)}${mark(H[id].c)}<i class="chip" style="font-style:normal">${rar(id)}</i><b>${H[id].n} ${G.lvOf(S, id)}</b>${S.team.includes(id) ? '<i class="inT">출전</i>' : ''}<small class="ro">${G.ROLES[id][0]}</small><div style="line-height:1">${stars(S.h[id])}</div></button>`).join('')}${no.map(id => `<div class="hc off ${rar(id)}">${ART.hero(id, 1)}<i class="chip" style="font-style:normal">${rar(id)}</i><b>${H[id].n}</b><small class="ro">${G.ROLES[id][0]}</small>미영입</div>`).join('')}${soon.slice(0, 1).map(id => `<div class="hc soon">${ART.hero(id, 1)}${mark(H[id].c)}<i class="chip" style="font-style:normal">${rar(id)}</i><b>새 영웅</b>${md(H[id].from)} 공개</div>`).join('')}</div>`;
  },
  day() {
    const now = Date.now(), D = G.today(S, now), n = D.got.length, wk = D.total % 7, q = G.quest(S), all = pending(), ex = back(now).length;
    const l = q ? [] : G.goals(S).sort((a, b) => b.done - a.done), A = G.achs(S).sort((a, b) => !!b.ready - !!a.ready || a.end - b.end), dr = G.DAILY.filter(([k, , m]) => (D.c[k] || 0) >= m && !D.got.includes(k)).length;
    const etc = [G.gift(S, now) && G.gift(S, now).n, now >= S.freeAt && '무료 영입패', ex && `파견 보상 ${ex}`].filter(Boolean);
    const head = all ? `<button class="btn all" data-a="claim-all">보상 ${all}개 모두 받기${etc.length ? `<small>${etc.join(', ')} 포함</small>` : ''}</button>` : `<p class="none">받을 보상이 없습니다. 무료 영입패까지 ${dur(S.freeAt - now)}</p>`;
    const seg = `<div class="seg">${[['today', '오늘' + cnt(dr)], ['goal', '목표' + cnt(q ? +q.done : l.filter(g => g.done).length)], ['ach', '업적' + cnt(A.reduce((x, a) => x + a.ready, 0))]].map(([k, t]) => `<button data-a="day-seg" data-id="${k}" aria-pressed="${daySeg === k}">${t}</button>`).join('')}</div>`;
    const body = daySeg === 'today' ? `<div class="gl">${G.DAILY.map(([k, t, m, to]) => { const c = Math.min(m, D.c[k] || 0), got = D.got.includes(k), ok = c >= m && !got; return line(ok ? 'daily' : got ? 'none' : 'goto', k === 'send' ? 'send' : to, DI[k], t, c, m, '', ok, got ? '받음' : ok ? '받기' : '가기', got); }).join('')}</div>
      <div class="bonus"><div><b>다섯 개 모두 끝내면</b><span>${ic('token')} 3</span></div><div class="dots">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'd' : ''}"></i>`).join('')}</div><div><b>일곱 번 채우면</b><span>${ic('token')} 10</span></div><div class="dots">${[...Array(7)].map((_, i) => `<i class="${i < wk ? 'd' : ''}"></i>`).join('')}</div></div>`
      : daySeg === 'goal' ? (q ? `<div class="gl">${line('quest', '', 'day', q.t, S.quest, 12, ic('token') + 1, q.done, q.done ? '받기' : '가기')}</div><p class="note" style="margin-top:8px">처음 안내 임무 12개를 마치면 여러 목표가 한꺼번에 열립니다.</p>` : `<div class="gl">${l.map(g => line('goal', g.k, GI[g.k], g.text, g.cur, g.max, gives(g.reward), g.done, g.done ? '받기' : '가기')).join('')}</div>`)
      : `<div class="gl">${A.map(a => line('ach', a.k, AI[a.k], a.text, a.cur, a.max, a.end ? '' : gives(a.reward), a.ready, a.ready ? a.ready > 1 ? `${a.ready}개` : '받기' : '')).join('')}</div>`;
    return head + seg + body;
  },
  exped() {
    const now = Date.now();
    return `<p class="note" style="margin:0 0 2px">${G.expOpen(S) ? '병종이 맞는 영웅을 보내면 30% 더 가져옵니다. 파견 중에도 전투에 나갈 수 있습니다.' : `본성 ${G.EXP_AT}레벨부터 보낼 수 있습니다.`}</p>
    <div class="places">${Object.entries(G.PLACES).map(([p, P]) => { const e = S.exp[p], left = e ? e.end - now : 0;
      return `<div class="pl${G.expOpen(S) ? '' : ' lock'}"><div class="pic">${ART.place(p)}${e ? `<div class="who${left > 0 ? ' walk' : ''}">${pic(e.id)}</div>` : ''}<h3>${P.n}</h3></div><div class="pb"><p>${e ? `<b>${H[e.id].n}</b> ${left > 0 ? `<span class="num">${dur(left)} 남음</span>` : '돌아왔습니다'}` : `${mark(P.c)} ${CLS[P.c]}에게 어울림. ${P.soul ? '혼' : P.res.map(r => RES[r]).join('과 ')}`}</p>${e && left > 0 ? `<div class="bar"><i style="width:${100 - left / (e.h * 36e3)}%"></i></div>` : ''}
      ${e ? left > 0 ? `<button class="btn alt" data-a="recall" data-id="${p}">불러들이기</button>` : `<button class="btn gold" data-a="collect" data-id="${p}">받기</button>` : `<button class="btn" data-a="place" data-id="${p}" aria-disabled="${!G.expOpen(S)}">보내기</button>`}</div></div>`; }).join('')}</div>`;
  },
  tower() {
    const fl = G.floor(S.tower + 1), R = fl.rule;
    if (!G.okTeam(S, R, S.tteam)) S.tteam = G.towerTeam(S, fl); S.tteam = G.lineup(S, S.tteam);
    const t = S.tteam, dom = domOf(fl.foes), can = Object.keys(S.h).filter(i => G.fits(R, i)).sort((a, b) => G.power(S, b) - G.power(S, a)), pc = chance(G.units(S, t), fl.foes, 't' + fl.n);
    return `<div class="war tw">${ART.tower(fl.n, n => G.RULES[(n - 1) % 10].t)}</div>
    ${can.length ? `<div class="war board${held ? ' pick' : ''}">${CINE.field(5)}<h2>${fl.n}층, ${R.t}</h2>${fl.boss ? '<strong class="tg">대장</strong>' : ''}${spots(t, sideTo(dom))}${foesV(fl.foes)}</div>` : ''}
    ${can.length ? say(t, 'tw-auto') + formLine(t) + bench(can, t, dom) : '<p class="note">조건에 맞는 영웅이 없습니다. 영입에서 찾아보세요.</p>'}
    <div class="rew">${list(fl.reward)}</div><div class="fbar">${oddsBar(pc)}<button class="btn go" data-a="tw-fight" aria-disabled="${!t.some(Boolean)}">${t.filter(Boolean).length}명 도전하기</button></div>`;
  },
  run() {
    const g = G.runDay(S, Date.now()), r = S.run;
    if (r) { const f = G.runFoes(r), bs = f.foes.find(x => x.boss);
      return `<div class="war board${held ? ' pick' : ''}">${CINE.field(f.look)}<h2>${bs ? bs.n : `${r.n}번째 싸움`}</h2>${spots(r.team, sideTo(f.dom), r.hp)}${foesV(f.foes)}</div>${say(r.team)}
      <div class="rpt" aria-label="열 번 중 ${r.n}번째">${Array.from({ length: G.RUN_N }, (_, i) => `<i class="${i + 1 < r.n ? 'd' : i + 1 === r.n ? 'n' : ''}${i % 5 === 4 ? ' b' : ''}">${i % 5 === 4 ? ic('hunt') : i + 1}</i>`).join('')}</div>
      <div class="trait"><p style="margin:0">${mark(f.dom)} <b>${CLS[f.dom]}</b>이 많습니다.${f.trait ? ` <strong>${G.TRAITS[f.trait].n}</strong> ${G.TRAITS[f.trait].d}` : ''}${bs ? ` <strong>${bs.u.n}</strong> ${bs.d}` : ''}</p></div>
      <button class="cbx" data-a="r-cards"><span>가진 카드 <b>${Object.values(r.cards).reduce((a, b) => a + b, 0)}장</b><u>설명 보기</u></span>${cardList(r.cards)}</button>
      <div class="fbar hf"><button class="btn alt" data-a="r-quit">그만두기</button><button class="btn go" data-a="r-fight">${r.pick ? '카드 고르기' : '싸우기'}</button></div>`; }
    const t = G.runTeam(S), d = runLv(), b = g.best[d] || 0;
    return `<div class="war board${held ? ' pick' : ''}">${CINE.field(6)}<h2>백귀야행</h2><strong class="tg">${d}단 최고 ${b >= G.RUN_N ? '완주' : `${b}/${G.RUN_N}`}</strong>${spots(t)}<div class="hbx rb">${CINE.foe({ c: 'sha', look: 6 })}</div></div>
    ${say(t, 'r-auto')}${formLine(t)}${bench(byPower(Object.keys(S.h)), t, '')}<p class="note" style="margin-bottom:10px">이길 때마다 카드를 골라 열 번 버팁니다. 레벨과 장비는 빼고 모두 같은 힘으로 싸웁니다.</p>
    ${S.rg.top > 1 ? `<div class="rlv"><button class="btn alt" data-a="r-lv" data-n="-1" aria-disabled="${d < 2}" aria-label="쉬운 단">‹</button><b>${d}단</b><button class="btn alt" data-a="r-lv" data-n="1" aria-disabled="${d >= S.rg.top}" aria-label="어려운 단">›</button></div>` : ''}
    <div class="hr rr" aria-label="오늘의 보상">${Object.entries(G.RREW).map(([n, w]) => `<span class="${g.got >= n ? 'd' : ''}"><b>${n}승</b>${Object.entries(w).map(([k, v]) => k === 'g' ? eqp({ g: v, k: 'gear' }) : `<i>${ic(k)}${k in S.res ? fmt(Math.round(G.rate(S, k) * 20)) : v}</i>`).join('')}</span>`).join('')}</div>
    <div class="fbar hf"><p>${g.got < G.RUN_N ? `오늘 보상 <b>${G.RUN_N - g.got}칸</b> 남음` : '오늘 보상을 다 받음'}<small>횟수 제한 없음</small></p><button class="btn go" data-a="r-start">시작하기</button></div>`;
  },
  hunt() {
    const Q = G.hunt(S, Date.now()), f = Q.foes[0], t = G.huntTeam(S), b = Q.best, d = Q.end - Date.now();
    return `<div class="war board${held ? ' pick' : ''}">${CINE.field(Q.bi)}<h2>${f.n}</h2><strong class="tg">최고 ${b ? b.toFixed(1) : '0'}겹</strong>${spots(t, sideTo(f.c))}<div class="hbx">${foe3(f)}</div></div>
    ${say(t, 'h-auto')}${formLine(t)}${bench(byPower(Object.keys(S.h)), t, f.c)}
    <p class="note hs2">${mark(f.c)} ${CLS[f.c]} 대장, ${d > 864e5 ? `${Math.floor(d / 864e5)}일` : dur(d)} 뒤에 바뀝니다.</p>
    <div class="hr" aria-label="겹 수 보상">${G.HREW.map(([at, w]) => `<span class="${b >= at ? 'd' : ''}"><b>${at}겹</b>${w.g ? eqp({ g: w.g, k: 'gear' }) : Object.entries(w).map(([k, v]) => `<i>${ic(k)}${v}</i>`).join('')}</span>`).join('')}</div>
    <div class="trait"><p style="margin:0"><strong>${f.u.n}</strong> ${f.d}</p><p>60초 동안 피해를 줍니다. 큰 기술을 모을 때 <b>공격 필살기를 직접 눌러</b> 끊으면 빈틈이 생겨 피해가 늘어납니다.</p></div>
    <div class="fbar hf"><p>오늘 <b>${Q.left}번</b> 남음<small>도전마다 장비 1개</small></p><button class="btn go" data-a="h-fight" aria-disabled="${Q.left < 1}">도전하기</button></div>`;
  },
  war() {
    const open = S.stage >= G.TOWER_AT, seg = `<div class="seg"><button data-a="mode" data-id="stage" aria-pressed="${mode === 'stage'}">단계</button><button data-a="mode" data-id="wall" aria-pressed="${mode === 'wall'}" aria-disabled="${!open}">방어</button><button data-a="mode" data-id="tower" aria-pressed="${mode === 'tower'}" aria-disabled="${!open}">탑</button><button data-a="mode" data-id="hunt" aria-pressed="${mode === 'hunt'}" aria-disabled="${!open}">토벌${open ? cnt(G.hunt(S, Date.now()).left) : ''}</button><button data-a="mode" data-id="run" aria-pressed="${mode === 'run'}" aria-disabled="${!open}">야행</button><button data-a="mode" data-id="exp" aria-pressed="${mode === 'exp'}">파견${cnt(back(Date.now()).length)}</button></div>`;
    return seg + (mode === 'wall' && open ? Wl.view() : mode === 'exp' ? V.exped() : mode === 'tower' && open ? V.tower() : mode === 'hunt' && open ? V.hunt() : mode === 'run' && open ? V.run() : V.stage());
  },
  stage() {
    const st = G.stage(S.stage + 1), k = S.stage % 10, T = G.TRAITS[st.trait], lost = S.lose?.n === st.n ? S.lose.c : 0, all = Object.keys(S.h).sort((a, b) => G.power(S, b) - G.power(S, a)), pc = chance(G.army(S), st.foes, 's' + st.n);
    const dom = st.n > 10 ? st.dom : domOf(st.foes), tp = !held && pc < 60 && tips(st, S.team)[0];
    return `<div class="war board${held ? ' pick' : ''}">${CINE.field(Math.floor((st.n - 1) / 10))}<h2>${st.ch} ${st.n}단계</h2>${T || st.boss ? `<strong class="tg">${T ? T.n : '대장'}</strong>` : ''}${spots(S.team, sideTo(dom))}${foesV(st.foes)}</div>
    ${say(S.team, 'auto-team', tp)}${formLine(S.team)}${bench(all, S.team, dom)}
    <div class="path" aria-label="이 지역 10단계 중 ${k}단계 돌파">${[...Array(10)].map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div>
    <div class="trait"><div class="tl"><b>${foeLine(st.foes)}</b>${ring}</div>${T ? `<p><strong>${T.n}</strong> ${T.d}</p>` : st.boss ? `<p><strong>${st.foes[0].n}</strong> ${st.foes[0].d}</p>` : ''}${lost > 1 ? `<p class="tip">${hint(st)}</p>` : ''}</div>
    <p class="note" style="margin-top:8px">우리 전투력 ${fmt(G.teamPower(S))}, 적 ${fmt(st.power)}</p><div class="rew">${list(st.reward)}</div>
    <div class="fbar">${oddsBar(pc)}<button class="btn go" data-a="fight">출정하기</button></div>`;
  },
  pull() {
    const now = Date.now(), free = S.freeAt - now, up = G.pickup(now), nx = G.upcoming(now)[0], own = up ? ['dan', up, 'hani'] : ['dan', 'hani', 'seori'];
    const names = r => Object.keys(H).filter(k => H[k].r === r && G.released(k, now)).map(k => H[k].n).join(', ');
    return giftCard() + (nx && H[nx].from - now < 3 * 864e5 ? `<div class="next"><span class="sil">${ART.hero(nx)}</span><p><b>새 ${H[nx].r} ${CLS[H[nx].c]}</b>${dur(H[nx].from - now)} 뒤에 옵니다. 영입패를 모아 두세요.</p></div>` : '')
    + `<div class="gate"><h2>${up ? `새 영웅 ${H[up].n}` : '영웅 영입'}</h2><div class="fan">${own.map(i => ART.hero(i)).join('')}</div>${up ? `<p><b>${md(H[up].from + G.UP_MS - 1)}까지 ${H[up].r}의 절반이 ${H[up].n}</b></p>` : ''}<p>${G.PITY - S.pity}번 안에 SSR 영웅이 반드시 나옵니다.</p>
    <div class="row2"><button class="btn gold" data-a="pull" data-n="1" aria-disabled="${S.token < 1}">1명 영입</button><button class="btn gold" data-a="pull" data-n="10" aria-disabled="${S.token < 10}">10명 영입</button></div></div>
    <button class="btn alt go" style="font-size:16px;margin:0 0 14px" data-a="free" aria-disabled="${free > 0}">${free > 0 ? `다음 무료 영입패까지 ${dur(free)}` : '무료 영입패 받기'}</button>
    <table class="rates">${['SSR', 'SR', 'R'].map(r => `<tr><td>${r} (${names(r)})</td><td>${Math.round(G.RATE[r] * 100)}%</td></tr>`).join('')}</table><button class="lk" data-a="grades">R, SR, SSR은 무엇이 다른가요?</button>
    <p class="note" style="margin-top:10px">이미 있는 영웅이 나오면 별을 올리는 데 쓰고, 별 5개를 채운 뒤에는 혼으로 바뀝니다. 영입패는 단계 돌파와 임무로 모읍니다. 현금 결제는 없습니다.</p>`;
  },
});
let last = '';
function render(force) {
  if (drag) return;                                                     // 누르고 있는 동안 다시 그리면 끌던 영웅이 사라진다
  top(); scene(); $('#app').dataset.tab = tab;
  const h = V[tab](); if (h !== last || force) { const m = $('#main'), y = m.scrollTop, f = document.activeElement, key = m.contains(f) ? [f.dataset.a, f.dataset.id, f.dataset.i, f.dataset.n].join() : null; m.innerHTML = h; m.scrollTop = force === 'top' ? 0 : y; last = h;
    if (key) [...m.querySelectorAll('[data-a]')].find(e => [e.dataset.a, e.dataset.id, e.dataset.i, e.dataset.n].join() === key)?.focus({ preventScroll: true }); }
}
// 영웅 창에서 옆으로 넘기기: 영웅 화면에 놓인 순서 그대로. 창을 보는 동안 레벨을 올려도 순서가 바뀌지 않게 처음 열 때 정해 둔다
let order = null; const heroList = () => { const l = Object.keys(S.h); if (!order || $('#dlg').hidden || order.length !== l.length) order = byPower(l); return order; };
function heroGo(n) { const l = heroList(), id = l[(l.indexOf(heroOpen) + n + l.length) % l.length]; if (id === heroOpen) return; heroDlg(id); const e = $('#dlg').firstElementChild; e.scrollTop = 0; if (!calm) e.animate([{ transform: `translateX(${n * 60}%)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
let sw = null;
addEventListener('pointerdown', e => { const b = e.target.closest?.('#dlg .hd'); if (b && e.isPrimary && heroOpen && Object.keys(S.h).length > 1) sw = { b, x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId, on: false }; });
addEventListener('pointermove', e => { if (!sw || e.pointerId !== sw.id) return; const x = e.clientX - sw.x, y = e.clientY - sw.y; if (!sw.on) { if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) return void (sw = null); if (Math.abs(x) < 12) return; sw.on = true; } sw.dx = x; sw.b.style.transform = `translateX(${x}px)`; });
const swEnd = e => { if (!sw || e.pointerId !== sw.id) return; const s = sw; sw = null; if (!s.on) return; noClick = Date.now(); s.b.style.transform = ''; if (e.type === 'pointerup' && (Math.abs(s.dx) > 60 || Math.abs(s.dx) > 24 && Date.now() - s.t < 260)) { heroGo(s.dx < 0 ? 1 : -1); render(); } else if (!calm) s.b.animate([{ transform: `translateX(${s.dx}px)` }, { transform: 'none' }], 160); };
addEventListener('pointerup', swEnd); addEventListener('pointercancel', swEnd);
document.addEventListener('touchmove', e => { if (sw?.on && e.cancelable) e.preventDefault(); }, { passive: false });
let shown = null; const big = n => n < 1e6 ? Math.floor(n).toLocaleString() : fmt(n);
let heroTab = 'grow';
function heroDlg(id) {
  heroOpen = id; const h = S.h[id], d = H[id], st = G.stat(S, id), lv = G.lvOf(S, id), c = G.lvCost(lv), sc = G.STAR_COST[h.star], full = lv >= G.cap(S), inT = S.team.includes(id), ac = G.awCost(h), t = G.tier(h), bc = G.SOUL_BUY[d.r], K = G.KIT[id], pr = G.prank(S, id), over = G.awOver(S, id), steps = G.awCap(id) < 6 && pr < 5 ? G.PSTEP.slice(0, 4) : G.PSTEP, looks = [1, 2, 3].filter(k => k * 5 - 4 <= G.awCap(id) || t >= k);
  const y = $('#dlg').firstElementChild?.scrollTop || 0, now = [st.hp, st.atk, G.power(S, id)], prev = shown?.id === id && !$('#dlg').hidden ? shown.now : now, k = full ? 1 : G.T.lvG; shown = { id, now };
  let nMax = 0; { const w = { ...S.res }; for (let l = lv; l < G.cap(S); l++, nMax++) { const q = G.lvCost(l); if (Object.keys(q).some(r => w[r] < q[r])) break; for (const r in q) w[r] -= q[r]; } }
  const all = heroList(), at = all.indexOf(id), up = now.map((v, i) => Math.floor(v) - Math.floor(prev[i])), dot = { grow: canHero(id), gear: G.gearUp(S, [id]) };
  const stat = (n, i) => `<div><span>${n}</span><b class="num${up[i] > 0 ? ' bump' : ''}">${big(now[i])}</b>${full ? '' : `<em class="num">→ ${big(now[i] * k)}</em>`}${up[i] > 0 ? `<i>+${big(up[i])}</i>` : ''}</div>`;
  const T = {
    grow: () => `<div class="st2">${stat('체력', 0)}${stat('공격', 1)}</div>${full ? '<p class="note" style="margin:8px 0">본성을 올리면 더 키울 수 있습니다.</p>' : ''}
  <div class="two"><button class="btn" data-a="lv" data-n="1" aria-disabled="${full || !G.can(S, c)}">레벨 올리기${full ? '' : `<small class="cin2">${Object.entries(c).map(([r, v]) => `<span class="${S.res[r] < v ? 'no' : ''}">${ic(r)}${fmt(v)}</span>`).join('')}</small>`}</button><button class="btn" data-a="lv" data-n="99" aria-disabled="${full || !G.can(S, c)}">최대로 올리기${nMax ? `<small>${lv + nMax}레벨까지</small>` : ''}</button>
  ${sc ? `<button class="btn gold" data-a="star" aria-disabled="${h.dup < sc}">별 올리기<small>재료 ${h.dup}/${sc}</small></button><button class="btn soulb" data-a="buy" aria-disabled="${S.soul < bc}">재료 1개 사기<small>혼 ${fmt(S.soul)}/${bc}</small></button>` : G.awFull(S, id) ? `<div class="capd wide"><p><b>${d.r} 각성 한도 ${G.awCap(id)}${over ? `, 지금 ${h.aw}` : ''}</b><small>${over ? '예전에 올린 만큼 그대로 쓸 수 있습니다' : `${TN[G.tier(h)]}까지 끝까지 키웠습니다`}</small></p>${over ? `<button class="btn soulb" data-a="aw-back">되돌리기<small>혼 ${fmt(G.awRefund(S, id))}</small></button>` : ''}</div>` : `<button class="btn soulb wide" data-a="awaken" aria-disabled="${S.soul < ac}">각성하기${G.awCap(id) < 99 ? ` ${h.aw || 0}/${G.awCap(id)}` : ''}<small>혼 ${fmt(S.soul)}/${fmt(ac)}, 능력치 증가</small></button>`}</div>
  <div class="trk"><div style="grid-template-columns:repeat(${steps.length},1fr)">${steps.map(([n], i) => `<span class="${i < pr ? 'd' : i === pr ? 'n' : ''}"><i>${i < pr ? '✓' : i + 1}</i>${n}</span>`).join('')}</div><p>${pr < steps.length ? `<b>${G.PSTEP[pr][0]}</b>${pr ? '이 되면' : '에 열림:'} ${K.n} ${pr + 1}단계<small>${G.pText(id, pr + 1)}</small>` : `<b>${K.n}</b> 최고 단계<small>${G.pText(id, steps.length)}</small>`}</p></div><p class="note" style="margin:12px 0 0">각성하면 바뀌는 모습</p><div class="forms" aria-label="각성하면 바뀌는 모습">${looks.map(k => `<div class="${d.r} aw a${k}${t >= k ? ' got1' : ''}">${ART.hero(id, 0, k)}<span>${t === k ? '지금 모습' : t > k ? '달성' : `각성 ${k * 5 - 4}`}<b>${TN[k]}</b>${k > 2 && d.evo ? '필살기 진화' : PERK[k]}</span></div>`).join('')}${looks.length < 3 ? `<p style="grid-column:${looks.length + 1}/-1">${d.r} 영웅은 각성 ${G.awCap(id)}까지 키울 수 있습니다.</p>` : ''}</div>`,
    skill: () => `<div class="rol"><b>${G.ROLES[id][0]}</b><p>${G.ROLES[id][1]}<small>${G.ROLES[id][2]}</small></p></div>
  <div class="skl"><div>${ic('crit')}<p><small>기본 공격</small><b>${K.b[0]}</b>${K.b[1]}</p></div><div class="${pr ? '' : 'lock'}">${ic('soul')}<p><small>늘 켜져 있는 특성${pr ? ` ${pr}단계` : ', 10레벨에 열림'}</small><b>${K.n}</b>${G.pText(id, Math.max(1, pr))}</p></div><div>${ic('bolt')}<p><small>필살기${t > 1 ? ', 위력 +15%' : ''}${t > 2 ? ', 기력 20%로 시작' : ''}</small><b>${d.evo && t > 2 ? d.evo.n : d.u.n}</b>${d.u.d}${d.evo ? `<span class="evo${t > 2 ? ' on' : ''}"><b>${t > 2 ? '진화함' : '각성 11에 진화'}</b> ${d.evo.d}</span>` : ''}</p></div></div>`,
    gear: () => `<div class="eqs big">${['w', 'a'].map(k => { const e = G.eq(S, id)[k]; return `<button data-a="gear" data-n="${k}">${eqp(e)}<b>${e ? G.gName(e) : k === 'w' ? '무기 없음' : '갑옷 없음'}<small>${e ? `${k === 'w' ? '공격' : '체력'} +${Math.round(G.MAIN[e.g] * 100)}%<br>${G.gText(e)}` : S.bag.some(x => x.s === k) ? '눌러서 끼우기' : '토벌에서 얻기'}</small></b></button>`; }).join('')}</div>${dot.gear ? '<button class="btn" style="width:100%;margin-top:8px" data-a="g-best">가방에서 좋은 것 끼우기</button>' : ''}`,
  };
  dlg(`<div class="shw ${d.r}${acls(id)}"><span class="ray"></span><span class="emb">${ART.mark(d.c)}</span><div class="shh">${pic(id)}</div>
  <div class="shn"><h2>${d.n}</h2><p>${mark(d.c)} ${d.r} ${h.aw ? G.ROLES[id][0] : CLS[d.c]}</p>${h.aw ? '' : `<p class="rn2">${G.ROLES[id][0]}</p>`}${h.aw ? `<p class="awp">각성 ${h.aw} ${TN[t]}</p>` : ''}<div style="font-size:19px;line-height:1.3">${stars(h)}</div></div>
  <div class="shp"><b class="num${up[2] > 0 ? ' bump' : ''}">${big(now[2])}</b><small>전투력, ${lv}레벨</small></div>
  ${all.length > 1 ? `<button class="ha l" data-a="h-go" data-n="-1" aria-label="이전 영웅">‹</button><button class="ha r" data-a="h-go" data-n="1" aria-label="다음 영웅">›</button><small class="hc2">${at + 1}/${all.length}</small>` : ''}</div>
  <div class="htab">${[['grow', '키우기'], ['skill', '기술'], ['gear', '장비']].map(([k, n]) => `<button data-a="h-tab" data-n="${k}" aria-pressed="${heroTab === k}"${dot[k] ? ' class="dt"' : ''}>${n}</button>`).join('')}</div>
  <div class="hbd">${T[heroTab]()}</div>
  <div class="two hft"><button class="btn alt" data-a="join">${inT ? '편성에서 빼기' : '편성에 넣기'}</button><button class="btn alt" data-a="close">닫기</button></div>`);
  $('#dlg').firstElementChild.classList.add('hd'); $('#dlg').firstElementChild.scrollTop = y;
}
// 키울 때의 반응: 영웅이 뛰고 빛이 퍼진다. 특성 단계가 오르면 크게 알린다
function cheer(r0) { const st = $('#dlg'); st.classList.add('fj'); clearTimeout(st.ft); st.ft = setTimeout(() => st.classList.remove('fj'), 1100);
  const w = $('#dlg .shw'), id = heroOpen; if (!w || !id) return; const r = G.prank(S, id);
  if (r > r0) { const e = document.createElement('div'); e.className = 'mil'; e.innerHTML = `<b>${G.KIT[id].n} ${r}단계</b><small>${G.pText(id, r)}</small>`; w.append(e); setTimeout(() => e.remove(), 2600); SFX.play('sr'); }
  if (calm) return; w.querySelector('.shh').firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(6px) scale(1.08,.9)', offset: .2 }, { transform: 'translateY(-24px) scale(.95,1.07)', offset: .5 }, { transform: 'none' }], 380);
  const g = document.createElement('i'); g.className = 'rng2'; w.append(g); g.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 0 }], 520).onfinish = () => g.remove();
  for (let i = 0; i < 9; i++) { const p = document.createElement('i'), a = i * .7 + Math.random(); p.className = 'spk'; w.append(p); p.animate([{ transform: 'translate(0,0) scale(1.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 90}px,${Math.sin(a) * 60 - 40}px) scale(.2)`, opacity: 0 }], 560 + i * 25).onfinish = () => p.remove(); }
}
// 레벨 올리기를 꾹 누르고 있으면 계속 오른다
let hold = null; const unhold = () => { if (!hold) return; clearTimeout(hold.t); if (hold.n) noClick = Date.now(); hold = null; };
addEventListener('pointerdown', e => { const b = e.target.closest?.('#dlg [data-a=lv][data-n="1"]'); if (!b || b.getAttribute('aria-disabled') === 'true') return; const go2 = () => { if (!hold || !heroOpen || sw?.on) return unhold(); const l = S.h[heroOpen].lv; act.lv({ n: 1 }); hold.n++; if (S.h[heroOpen].lv === l) return unhold(); hold.t = setTimeout(go2, 90); }; hold = { n: 0, t: setTimeout(go2, 420) }; });
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, unhold);
// 단계마다 다른 변신 연출. up이 아니면(같은 색 안의 각성) 짧은 조각만 보인다
function awFx(t, up) {
  const m = up ? '' : ' mini', N = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
  if (t === 1) return `<svg class="fx${m}" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${N(9, i => { const x = 20 + i * 33, h = 210 + (i * 53) % 80; return `<path class="jet" style="animation-delay:${(i * 5 % 9) * .035}s" d="M${x - 34} 304Q${x - 40} ${300 - h * .5} ${x + (i % 2 ? 9 : -9)} ${300 - h}Q${x + 4} ${300 - h * .5} ${x + 34} 304z" fill="${i % 2 ? '#ff5a34' : '#e8431f'}"/>`; })}${N(8, i => { const x = 36 + i * 33, h = 130 + (i * 41) % 70; return `<path class="jet" style="animation-delay:${(i * 3 % 8) * .04 + .08}s" d="M${x - 18} 304Q${x - 22} ${300 - h * .5} ${x} ${300 - h}Q${x + 4} ${300 - h * .5} ${x + 18} 304z" fill="#ffd36b"/>`; })}</svg>`;
  if (t === 2) return `<svg class="fx${m}" viewBox="0 0 300 300" aria-hidden="true"><g class="ice"><path d="M150 6 232 66 250 214 192 294H106L52 212 68 72z" fill="#b8f1ff" opacity=".82"/><path d="M150 6 232 66 176 120zM52 212l70-20-16 102z" fill="#fff" opacity=".7"/><path d="m250 214-68-14 10 94zM176 120l74 94-68-14z" fill="#59b4ea" opacity=".6"/><path class="crack" d="m176 40-22 58 30 34-46 50 24 38-20 60M154 98l-62 20m92 14 46-8m-92 58-50 4" fill="none" stroke="#fff" stroke-width="5"/></g>${N(14, i => `<g transform="translate(150 150) rotate(${i * 25.7})"><path class="shard" d="m0-26 ${10 + i % 3 * 5} 24-${8 + i % 4 * 4} 22-14-18z" fill="${['#fff', '#b8f1ff', '#59b4ea'][i % 3]}"/></g>`)}</svg>`;
  return `<i class="dark${m}"></i><svg class="fx${m}" viewBox="0 0 300 300" aria-hidden="true"><g class="sun"><circle cx="150" cy="140" r="96" fill="#ffd96b"/><circle cx="150" cy="140" r="84" fill="#fff3c4"/></g><circle class="moon" cx="150" cy="140" r="86" fill="#170a2c"/><g class="ring"><circle cx="150" cy="140" r="104" fill="none" stroke="#ffd96b" stroke-width="7"/>${N(20, i => `<path d="m141 28 9-30 9 30z" fill="${i % 2 ? '#f3d2ff' : '#ffd96b'}" transform="rotate(${i * 18} 150 140)"/>`)}</g></svg>`;
}
const PERK = ['', '새 모습', '필살기 위력 +15%', '기력 20%로 시작'];

function awShow(id, p0, t0) { setTimeout(() => SFX.play('ssr'), G.tier(S.h[id]) > t0 && !calm ? 1450 : 0);                                          // 각성 연출: 빛살이 돌고, 섬광 뒤에 새 모습이 나타난다
  const h = S.h[id], t = G.tier(h), up = t > t0;
  dlg(`<div class="ceremony a${t}"><div class="stage"><svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">${[...Array(12)].map((_, i) => `<path d="M0 0-13-140h26z" transform="rotate(${i * 30})"/>`).join('')}</svg>${up ? `<div class="old">${ART.hero(id, 0, t0)}</div>` : ''}<div class="new${up ? ' late' : ''}">${pic(id)}</div>${awFx(t, up)}<i class="flash${up ? ' late' : ''}"></i></div>
  <h2>${up ? `${H[id].n}, ${TN[t]}${josa2(TN[t])} 얻다` : `${H[id].n} 각성 ${h.aw}`}</h2><div style="font-size:30px;line-height:1.3">${stars(h)}</div>${up && t > 1 ? `<p class="perk">${t === 2 ? '이제 필살기 위력이 15% 올라갑니다' : `${H[id].evo ? `필살기 진화! <b>${H[id].evo.n}</b><br>` : ''}기력을 20% 채운 채 전투를 시작합니다`}</p>` : ''}<p>전투력 ${p0.toLocaleString()} → <b>${G.power(S, id).toLocaleString()}</b></p></div><div class="two"><button class="btn alt" data-a="hero" data-id="${id}">돌아가기</button>${G.awFull(S, id) ? `<button class="btn soulb" data-a="close">${H[id].r} 한도 달성</button>` : `<button class="btn soulb" data-a="awaken" aria-disabled="${S.soul < G.awCost(h)}">한 번 더<small>혼 ${fmt(S.soul)}/${fmt(G.awCost(h))}</small></button>`}</div>`);
}
// 편성이 바뀌면 누가 들어왔고 전투력이 얼마나 달라졌는지 알려주고, 새로 선 영웅을 튀어나오게 한다
let pop = { t: 0, ids: [] }; const where = () => tab + mode + !!S.run + S.tower, snap = () => ({ w: where(), t: [...cur()], p: G.teamPower(S, cur()) });
function changed(o) {
  const T = cur(); if (o.w !== where()) return; const ids = T.filter((id, i) => id && o.t[i] !== id); if (!ids.length && o.t.every((x, i) => x === T[i])) return; pop = { t: Date.now(), ids };
  const nu = T.filter(id => id && !o.t.includes(id)), d = mode === 'run' && tab === 'war' ? 0 : G.teamPower(S, T) - o.p, f = G.formOf(T).n, f0 = G.formOf(o.t).n; if (nu.length) SFX.play('gong');
  if (nu.length || d) toast(`${nu.length === 1 ? `${H[nu[0]].n} 합류 (${G.ROLES[nu[0]][0]})\n` : ''}전투력 ${d < 0 ? '-' : '+'}${big(Math.abs(d))}${f && f !== f0 ? `, ${f}` : ''}`);
}
const swap = (a, b, t = cur()) => { [t[a], t[b]] = [t[b], t[a]]; if (S.run && t === S.run.team) { const h = S.run.hp; [h[a], h[b]] = [h[b], h[a]]; } };
const put = (id, i, t = cur()) => {                                     // 탑의 조건(인원, 병종마다 한 명)도 여기서 지킨다
  const R = rule(t), o = [...t]; o[i] = id; if (R.one) o.forEach((x, j) => { if (x && j !== i && H[x].c === H[id].c) o[j] = null; });
  if (o.filter(Boolean).length > (R.max || 5)) return toast(`이 층은 ${R.max}명까지만 나갈 수 있습니다`); o.forEach((x, j) => { t[j] = x; });
};
const room = (id, t = cur()) => { const R = rule(t), e = t.map((x, i) => x ? -1 : i).filter(i => i >= 0); if (R.one) { const k = t.findIndex(x => x && H[x].c === H[id].c); if (k >= 0) return k; } return e.length && t.filter(Boolean).length < (R.max || 5) ? H[id].c === 'arc' ? e.at(-1) : e[0] : -1; };   // 궁병은 뒷줄 빈칸부터
const out1 = i => { const t = cur(); if (locked()) return; if (t.filter(Boolean).length < 2) return toast('한 명은 남겨야 합니다'); t[i] = null; };
function join(id) {
  const i = S.team.indexOf(id); if (i >= 0) { if (S.team.filter(Boolean).length < 2) return toast('한 명은 남겨야 합니다'); S.team[i] = null; return; }
  const e = room(id, S.team); if (e >= 0) put(id, e, S.team); else { close(); mode = 'stage'; tab = 'war'; held = { id }; }
}
// 전장 위에서 끌어 옮기기: 다른 자리에 놓으면 서로 바뀌고, 전장 밖에 놓으면 빠진다
let noClick = 0;
// iOS 사파리는 touch-action만으로는 화면 스크롤이 끌기를 가로챌 수 있어 직접 막는다
document.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (e.target.closest?.('.board')) e.preventDefault(); });
addEventListener('blur', () => { if (drag) { const on = drag.on; drag = null; if (on) render(true); } });
addEventListener('pointerdown', e => { const b = e.target.closest?.('.spot'); if (b && !b.classList.contains('empty') && e.isPrimary) drag = { b, i: +b.dataset.i, x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
const under = e => document.elementsFromPoint(e.clientX, e.clientY).find(q => !drag.b.contains(q));
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const x = e.clientX - drag.x, y = e.clientY - drag.y; if (!drag.on && Math.hypot(x, y) < 5) return;
  if (!drag.on) { drag.on = true; drag.b.classList.add('drag'); drag.b.parentNode.classList.add('pick'); }
  drag.b.style.translate = `${x}px ${y}px`; const o = under(e); document.querySelectorAll('.spot.over').forEach(q => q.classList.remove('over')); o?.closest('.spot')?.classList.add('over'); });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag, o = d.on && e.type === 'pointerup' ? under(e) : null; drag = null; if (!d.on) return;
  noClick = Date.now(); held = null; const was = snap(), t = o?.closest('.spot'); if (t) swap(d.i, +t.dataset.i); else if (o && !o.closest('.board')) out1(d.i); changed(was); render(true); save(); touch(); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

/* 전투 화면 */
const AIR = [...Array(12)].map((_, i) => `<i style="left:${(i * 37 + 9) % 100}%;top:${28 + (i * 23) % 70}%;animation-delay:${-i * 1.3}s;animation-duration:${6 + i % 5}s"></i>`).join('');
const POS = [[36, 60], [32, 90], [18, 50], [11, 73], [15, 97]];
function fight(tw) {
  $('#war').classList.remove('fj');
  held = null;
  const hu = tw === 'hunt', ru = tw === 'run'; tw = tw === 'tower'; const now = Date.now(), st = ru ? G.runFoes(S.run) : hu ? G.hunt(S, now) : tw ? G.floor(S.tower + 1) : G.stage(S.stage + 1), us = ru ? G.runUnits(S, S.run) : hu ? G.units(S, G.lineup(S, G.huntTeam(S))) : tw ? G.units(S, G.lineup(S, S.tteam)) : G.army(S);
  if (!us.some(Boolean)) return toast('편성된 영웅이 없습니다');
  if (hu && !G.huntGo(S, now)) return toast('오늘 도전을 모두 썼습니다');
  const b = ru ? G.runBattle(S, S.run, S.auto) : G.battle(us, st.foes, now | 0, S.auto, hu), bg = ru ? st.look : hu ? st.bi : tw ? 5 : Math.floor((st.n - 1) / 10), boss = st.foes.find(f => f.boss); G.count(S, Date.now(), 'fight'); save();
  $('#war').innerHTML = `<header><h2>${hu ? '<span class="num" id="hc">0.0겹</span>' : ru ? `${st.n}번째 싸움` : tw ? `탑 ${st.n}층` : `${st.n}단계`}</h2><button class="btn alt" data-a="b-auto"></button><button class="btn alt" data-a="b-spd"></button><button class="btn alt" data-a="b-skip">건너뛰기</button></header><div id="fld" class="b${bg % 8}">${CINE.field(bg)}<div class="air">${calm ? '' : AIR}</div><div class="dim"></div><div class="lane l"></div><div class="lane r"></div>${boss && !calm ? `<button class="bi" data-a="b-go"><span class="bs">${foe3(boss)}</span><span class="bn"><small>${ru ? `백귀야행 ${st.n}번째` : hu ? '주간 토벌' : st.tower ? `탑 ${st.n}층` : `${st.ch} ${st.n}단계`}</small>${boss.n}${boss.d ? `<em>${boss.d}</em>` : ''}<em>큰 기술을 모을 때 공격 필살기를 직접 누르면 끊을 수 있습니다.</em></span></button>` : ''}</div><div id="ports"></div>`; CINE.live($('#fld'), bg);
  b.us.forEach(u => { const e = document.createElement('div'), [x, y] = POS[u.slot]; e.className = 'u' + (u.side ? ' e' : '') + (u.d.boss ? ' boss' : ''); e.style.cssText = `left:${u.side ? 100 - x : x}%;top:${y}%;z-index:${u.slot === 2 ? 1 : u.slot === 0 ? 2 : 3};--z:${(.80 + (y - 50) / 47 * .26).toFixed(2)}`;
    e.innerHTML = `<div class="hp"><i></i></div>${mark(u.c)}<div class="s">${u.side ? foe3(u.d) : CINE.hero(u.d.id, u.d.tier)}</div>`; if (u.d.tier) e.classList.add('a' + u.d.tier); $('#fld').append(e); u.el = e; u.x = u.side ? 100 - x : x; u.y = y; });
  $('#ports').innerHTML = b.us.filter(u => !u.side).map(u => `<button class="${u.d.r}${acls(u.d.id)}" data-a="cast" data-i="${u.i}" aria-label="${u.d.n} ${u.d.u.n}">${ART.hero(u.d.id, 1, u.d.tier)}<div class="bar"><i></i></div></button>`).join('');
  $('#war').hidden = false; ended = false; B = { b, st, acc: 0, t: performance.now(), hold: boss && !calm ? performance.now() + 1900 : 0 }; if (B.hold) SFX.play('boss'); bctl(); draw(); requestAnimationFrame(loop);
}
const DMG = { nuke: 1, snipe: 1, drain: 1, stun: 1, row: 1, all: 1, dusk: 1, steal: 1, dawn: 1 };
function charge(u) { unch(); const e = document.createElement('button'); e.className = 'chb'; e.dataset.a = 'b-hand'; e.innerHTML = `<b>${u.d.u.n}</b><span>${S.auto ? '눌러서 직접 쓰기로 바꾸기' : '공격 필살기로 끊으세요!'}</span><i style="animation-duration:${G.T.chT / S.spd}s"></i>`; $('#fld').append(e); u.el.classList.add('chg'); SFX.play('foe'); }
const unch = () => { $('#fld .chb')?.remove(); document.querySelectorAll('#fld .chg').forEach(e => e.classList.remove('chg')); };
function bctl() { $('[data-a=b-auto]').textContent = S.auto ? '기술 자동' : '기술 직접'; $('[data-a=b-spd]').textContent = S.spd + '배속'; }
function float(u, txt, cls, life = 750) { const e = document.createElement('div'); e.className = 'fl ' + cls; e.textContent = txt; e.style.left = Math.min(cls.startsWith('ult') ? 80 : 86, Math.max(cls.startsWith('ult') ? 20 : 14, u.x + (cls.startsWith('ult') ? 0 : Math.random() * 8 - 4))) + '%'; e.style.top = Math.max(8, u.y - (cls.startsWith('ult') ? 27 : 17)) + '%'; $('#fld').append(e);
  if (!calm) e.animate([{ transform: 'translate(-50%,-20%) scale(.7)' }, { transform: 'translate(-50%,-60%) scale(1.1)', offset: .2 }, { transform: 'translate(-50%,-170%)', opacity: 0 }], life / S.spd); setTimeout(() => e.remove(), life / S.spd - 10); }
function burst(u, t, z) { const e = document.createElement('div'); e.className = 'bst a' + t; e.style.left = u.x + '%'; e.style.top = u.y - 8 + '%'; $('#fld').append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${z})`, opacity: 0 }], 520 / S.spd).onfinish = () => e.remove(); }
function sweep(t) { const e = document.createElement('div'); e.className = 'swp a' + t; $('#fld').append(e); e.animate([{ opacity: 0 }, { opacity: .42, offset: .2 }, { opacity: 0 }], 460 / S.spd).onfinish = () => e.remove(); }
// 필살기 이름은 위쪽 양옆에 차례로 띄워 숫자와 겹치지 않게 한다
function lane(u, name) { const e = document.createElement('div'), t = u.d.tier || 0; e.className = 'cs' + (t ? ' a' + t : ''); e.innerHTML = `<span class="ci">${u.side ? foeArt(u.d) : ART.hero(u.d.id, 1)}</span>${name}`; const l = $('#fld .lane.' + (u.side ? 'r' : 'l')); l.prepend(e); while (l.children.length > 3) l.lastChild.remove(); setTimeout(() => e.remove(), 1500 / S.spd); }
// 필살기 순간: 주위를 어둡게 하고 화면을 살짝 당긴다
function spot3(u) { const F = $('#fld'), d = F.querySelector('.dim'), n = performance.now(); if (!d || n - (B.sp3 || 0) < 1100 / S.spd) return; B.sp3 = n; const T = 720 / S.spd; d.style.setProperty('--x', u.x + '%'); d.style.setProperty('--y', u.y - 9 + '%'); d.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 1, offset: .6 }, { opacity: 0 }], T); u.el.style.zIndex = 6; setTimeout(() => u.el.style.zIndex = u.slot === 2 ? 1 : u.slot === 0 ? 2 : 3, T); const Q = [0, 1, 1, 0].map((k, i) => ({ scale: 1 + .07 * k, clipPath: `inset(${[u.y - 9, 100 - u.x, 109 - u.y, u.x].map(v => v * (1 - 1 / (1 + .07 * k)) + '%').join(' ')})`, offset: [0, .25, .62, 1][i] })); F.style.transformOrigin = `${u.x}% ${u.y - 9}%`; F.animate(Q, { duration: T, easing: 'ease-in-out' }); }
function shake(p) { if (!calm) $('#fld').animate([0, 1, -1, .7, -.5, 0].map(k => ({ transform: `translate(${k * p}px,${-k * p * .6}px)` })), 240 / S.spd); }
function poof(u) { if (calm) return; for (let i = 0; i < 7; i++) { const e = document.createElement('i'), a = i * .9; e.className = 'pf'; e.style.left = u.x + '%'; e.style.top = u.y - 7 + '%'; $('#fld').append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: .9 }, { transform: `translate(${Math.cos(a) * 46 - 8}px,${Math.sin(a) * 34 - 22}px) scale(.2)`, opacity: 0 }], 520 / S.spd).onfinish = () => e.remove(); } }
// 평타는 잠깐 모아 작은 숫자 하나로, 치명타와 필살기는 바로 크게 보여준다
function swipeFx(k, a, b, s) {                                       // 맞는 자리에 남는 자국
  const c = { cleave: 1, pierce: 1, bash: 1, combo: 1, smash: 1, dash: 1, flag: 1, gong: 1, pinch: 1, glaive: 1, glaive3: 1, string: 1 }[k]; if (!c) return;
  const e = document.createElement('i'); e.className = 'sx x-' + k; e.style.left = b.x + '%'; e.style.top = b.y - 8 + '%'; if (k === 'combo') e.style.rotate = (a.cb = !a.cb) ? '0deg' : '75deg'; $('#fld').append(e);
  const q = 'translate(-50%,-50%) '; e.animate(k === 'pierce' ? [{ transform: q + `translateX(${-s * 30}px) scaleX(.2)`, opacity: 1 }, { transform: q + `translateX(${s * 30}px) scaleX(1)`, opacity: 0 }] : k === 'cleave' || k === 'glaive3' || k === 'pinch' ? [{ transform: q + `scaleX(${s}) rotate(-70deg)`, opacity: 1 }, { transform: q + `scaleX(${s}) rotate(50deg)`, opacity: 0 }] : [{ transform: q + 'scale(.5)', opacity: 1 }, { transform: q + 'scale(1.25)', opacity: 0 }], { duration: (k === 'gong' || k === 'smash' || k === 'glaive3' || k === 'string' ? 420 : 300) / S.spd, easing: 'ease-out' }).onfinish = () => e.remove();
  if (k === 'smash') shake(2);
}
function tally(t) { for (const u of B.b.us) if (u.acc && t - (u.ft || 0) > 480 / S.spd) { float(u, fmt(u.acc.v), u.acc.adv > 0 ? 'adv sm' : u.acc.adv < 0 ? 'dis' : 'sm', 620); u.acc = null; u.ft = t; } }
function show(ev) {
  const us = B.b.us, moved = {}, healed = {}; let big = 0;
  for (const e of ev) {
    if (e.k === 'hit') { const a = us[e.a], b = us[e.b], s = a.side ? -1 : 1;
      if (!calm && !moved[e.a]) { moved[e.a] = 1; if (a.el.c3p !== 'cast') CINE.act(a.el, [['wind', 130 / S.spd], ['hit', 250 / S.spd]]); const F = $('#fld'), far = a.c !== 'arc' && e.f !== 'gong', go = e.f === 'dash' ? .82 : e.ult || e.f === 'smash' || e.f === 'glaive3' ? .62 : .42, X = far ? (b.x - a.x) * F.clientWidth / 100 * go : -s * 7, Y = far ? (b.y - a.y) * F.clientHeight / 100 * go : 0, mid = e.f === 'smash' ? [{ transform: `translate(${X * .8}px,${Y - 34}px) rotate(${-s * 14}deg)`, offset: .3 }] : []; a.el.lastElementChild.animate([{ transform: 'none' }, ...mid, { transform: `translate(${X}px,${Y}px) rotate(${s * 7}deg)`, offset: .45 }, { transform: 'none' }], (far ? 420 : 300) / S.spd); }
      if (!calm && e.f) swipeFx(e.f, a, b, s);
      if (!calm && a.c === 'arc') { const r = document.createElement('div'), F = $('#fld'), w = F.clientWidth / 100, h = F.clientHeight / 100, dx = (b.x - a.x) * w, dy = (b.y - a.y) * h, an = Math.atan2(dy, dx); r.className = 'ar' + (a.d.tier ? ' a' + a.d.tier : '') + (e.f ? ' f-' + e.f : ''); r.style.left = a.x + '%'; r.style.top = a.y - 9 + '%'; F.append(r); r.animate([{ transform: `rotate(${an}rad)` }, { transform: `translate(${dx}px,${dy}px) rotate(${an}rad)` }], 180 / S.spd).onfinish = () => r.remove(); }
      if (!calm && !CINE.busy(b.el) && !B.hurtOff) CINE.act(b.el, [['hurt', (e.crit || e.ult ? 300 : 170) / S.spd]]);
      if (!calm) { const im = b.el.lastElementChild.firstElementChild; im.animate(im.classList.contains('on') ? [{ filter: 'brightness(1.65)' }, { filter: 'none' }] : [{ opacity: .35 }, { opacity: 1 }], 170); if (e.crit || e.ult) b.el.animate([{ translate: '0' }, { translate: `${s * 9}px -3px`, offset: .3 }, { translate: '0' }], 220 / S.spd); }
      if (e.ult && !calm) burst(b, a.d.tier || 0, 1.1);
      SFX.play(e.crit ? 'crit' : a.c === 'arc' ? 'arrow' : 'hit');
      if (e.ult || e.crit) { if (e.ult) big = Math.max(big, a.d.boss ? 7 : a.d.tier ? 5 : 3); float(b, fmt(e.v) + (e.crit ? '!' : ''), (e.wall ? 'dis' : e.adv > 0 ? 'adv' : e.adv < 0 ? 'dis' : '') + (e.crit ? ' cr' : ''), 850); }
      else { const c = b.acc ??= { v: 0, adv: 0 }; c.v += e.v; c.adv = e.wall ? -1 : e.adv; } }
    else if (e.k === 'ult') { const a = us[e.a], t = a.d.tier || 0, k = a.d.u.k; if (a.d.boss) unch(); lane(a, e.n); if (!a.side) { a.el.classList.add('fs'); clearTimeout(a.ft); a.ft = setTimeout(() => a.el.classList.remove('fs'), 1100 / S.spd); } SFX.play(a.side ? 'foe' : k === 'heal' || k === 'shield' || k === 'rally' ? k : k === 'taunt' ? 'gong' : k === 'dusk' ? 'dusk' : 'ult'); if (!calm) { CINE.act(a.el, [['cast', 420 / S.spd], ['hit', 260 / S.spd]]); burst(a, t, t ? 2.2 : 1.5); if (t > 1) sweep(t); if (!a.side || a.d.boss) spot3(a); } }
    else if (e.k === 'heal' && e.v >= 1) healed[e.b] = (healed[e.b] || 0) + e.v;
    else if (e.k === 'rally') { const b = us[e.b]; float(b, '공격 ↑', 'adv sm'); }
    else if (e.k === 'taunt') { SFX.play('gong'); float(us[e.b], '이리 와라!', 'adv sm', 1000); shake(3); }
    else if (e.k === 'fire') { float(us[e.b], '화상', 'dis'); }
    else if (e.k === 'burn') { const c = us[e.b].acc ??= { v: 0, adv: 0 }; c.v += e.v; }
    else if (e.k === 'raise') { const b = us[e.b]; b.el.classList.remove('dead'); CINE.act(b.el, []); float(b, '되살아남', 'dis', 1000); SFX.play('foe'); if (!calm) burst(b, 0, 1.4); }
    else if (e.k === 'wrath') { const f = document.createElement('div'); f.className = 'fy'; f.textContent = `${us[e.b].d.n} 분노!`; $('#fld').append(f); setTimeout(() => f.remove(), 1500 / S.spd); us[e.b].el.classList.add('fu'); SFX.play('fury'); shake(7); sweep(1); }
    else if (e.k === 'fury') { const f = document.createElement('div'); f.className = 'fy'; f.textContent = '광폭! 적 공격력 2배'; $('#fld').append(f); setTimeout(() => f.remove(), 1500 / S.spd); SFX.play('fury'); shake(6); sweep(1); us.filter(u => u.d.fury).forEach(u => u.el.classList.add('fu')); }
    else if (e.k === 'miss') float(us[e.b], '피함', 'dis', 600);
    else if (e.k === 'slow') float(us[e.b], '느려짐', 'dis', 800);
    else if (e.k === 'steal') { if (e.v >= 1) float(us[e.b], `기력 -${Math.round(e.v)}`, 'adv sm', 900); }
    else if (e.k === 'rise') { float(us[e.b], '다시 뜨는 해!', 'adv', 1200); SFX.play('sr'); if (!calm) { burst(us[e.b], 1, 2.4); us[e.b].el.lastElementChild.animate([{ transform: 'translateY(16px) scale(1.05,.7)' }, { transform: 'translateY(-14px) scale(.97,1.06)', offset: .55 }, { transform: 'none' }], 520 / S.spd); } }
    else if (e.k === 'save') { float(us[e.b], '버텼다!', 'adv', 1000); SFX.play('shield'); if (!calm) burst(us[e.b], 1, 1.8); }
    else if (e.k === 'bolt') { SFX.play('crit'); if (!calm) { const b = us[e.b], z = document.createElement('div'); z.className = 'zap'; z.style.left = b.x + '%'; z.style.height = b.y + '%'; $('#fld').append(z); z.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], 260 / S.spd).onfinish = () => z.remove(); } }
    else if (e.k === 'charge') charge(us[e.b]);
    else if (e.k === 'prick') { const c = us[e.b].acc ??= { v: 0, adv: -1 }; c.v += e.v; }
    else if (e.k === 'cut') { unch(); const f = document.createElement('div'); f.className = 'fy ct'; f.textContent = '기술을 끊었다!'; $('#fld').append(f); setTimeout(() => f.remove(), 1300 / S.spd); SFX.play('crit'); shake(8); if (!calm) burst(us[e.b], 1, 2.4); }
    else if (e.k === 'die') { const b = us[e.b]; if (b.d.boss) unch(); b.el.classList.add('dead'); CINE.act(b.el, [['hurt', 0]]); b.acc = null; poof(b); SFX.play('die'); }
  }
  for (const i in healed) float(us[i], '+' + fmt(healed[i]), 'heal'); if (big) shake(big);
}
function draw() { const ps = $('#ports').children, bc = B.b.us.some(u => u.ch > 0 && u.hp > 0); let k = 0;
  for (const u of B.b.us) { u.el.firstElementChild.firstElementChild.style.width = u.hp / u.max * 100 + '%'; u.el.classList.toggle('sh', u.sh > 1 && u.hp > 0); u.el.classList.toggle('vu', u.vul > 0 && u.hp > 0); if (u.d.shade) u.el.classList.toggle('shd', B.b.t < G.T.shade); if (B.st.hunt && u.side) { const v = G.huntBars(B.b); u.el.firstElementChild.firstElementChild.style.width = (1 - v % 1) * 100 + '%'; $('#hc').textContent = `${v.toFixed(1)}겹  ${Math.max(0, Math.ceil(G.T.huntT - B.b.t))}초`; } u.el.classList.toggle('st', u.stun > 0); u.el.classList.toggle('slw', u.slT > 0 && u.hp > 0); u.el.classList.toggle('rl', u.upT > 0 && u.hp > 0); u.el.classList.toggle('tn', u.tT > 0 && u.hp > 0); u.el.classList.toggle('bnf', u.bnT > 0 && u.hp > 0); if (u.ice) { if (u.stun <= 0) u.ice = 0; u.el.classList.toggle('icd', !!u.ice && u.hp > 0); }
    if (!u.side) { const p = ps[k++]; p.querySelector('i').style.width = u.rage + '%'; p.classList.toggle('rdy', u.rage >= 100 && u.hp > 0); p.classList.toggle('cutr', bc && !S.auto && u.rage >= 100 && u.hp > 0 && !!DMG[u.d.u.k]); p.classList.toggle('dead', u.hp <= 0); const lo = u.hp < u.max * .35; u.el.classList.toggle('fh', lo); p.classList.toggle('fh', lo); } } }
function loop(t) { if (!B) return; if (B.hold) { if (t < B.hold) { B.t = t; return requestAnimationFrame(loop); } B.hold = 0; $('#fld .bi')?.remove(); } const dt = Math.min(.1, (t - B.t) / 1e3) * S.spd; B.t = t; B.acc += dt; let ev = []; while (B.acc >= .05 && !B.b.over) { B.acc -= .05; ev = ev.concat(B.b.step(.05)); } if (ev.length) show(ev); tally(t); draw(); if (B.b.over) { if (!ended) { ended = true; if (B.b.win) { $('#war').classList.add('fj'); if (!calm) B.b.us.forEach(u => !u.side && u.hp > 0 && CINE.act(u.el, [['cast', 0]])); } setTimeout(finish, 850); } } else requestAnimationFrame(loop); }
function loseTips(st) {
  const team = st.tower ? S.tteam : S.team, L = tips(st, team, true).slice(0, 3), n = st.tower ? needLv(G.units(S, G.lineup(S, S.tteam)), st.foes) : tipV.need;
  return `<p style="margin-top:4px">${n ? `지금 편성 그대로면 <b style="color:var(--gold)">${n}레벨쯤</b> 더 필요합니다.` : '아직 차이가 큽니다. 차근차근 키워 보세요.'}</p>${L.length ? `<div class="tips">${L.map(tipBtn).join('')}</div>` : ''}`;
}
function huntDone() {
  const { b, st } = B, bars = G.huntBars(b), old = S.hunt.best, r = G.huntEnd(S, bars), left = G.hunt(S, Date.now()).left, us = b.us.filter(u => !u.side), mx = Math.max(...us.map(u => u.dmg), 1), nx = G.HREW.find(([a]) => a > S.hunt.best); save(); SFX.play('win');
  dlg(`<h2 class="won">${bars.toFixed(1)}겹 무너뜨림</h2><p style="margin:6px 0">${r.rec ? old ? `이번 주 최고 기록입니다. (이전 ${old.toFixed(1)}겹)` : '이번 주 첫 기록입니다.' : `이번 주 최고는 ${old.toFixed(1)}겹입니다.`}${nx ? ` 다음 보상은 ${nx[0]}겹.` : ''}</p>${Object.keys(r.w).length ? `<div class="rew">${list(r.w)}</div>` : ''}${items(r.items)}
  <p class="note" style="margin-top:10px">입힌 피해</p>${us.map(u => `<div style="display:grid;grid-template-columns:44px 1fr 56px;gap:8px;align-items:center;font-size:15px"><span>${u.d.n}</span><div class="bar"><i style="width:${u.dmg / mx * 100}%"></i></div><b style="text-align:right">${fmt(u.dmg)}</b></div>`).join('')}
  <div class="two"><button class="btn alt" data-a="leave">돌아가기</button><button class="btn" data-a="again" aria-disabled="${left < 1}">${left ? `다시 도전<small>오늘 ${left}번 남음</small>` : '오늘은 끝'}</button></div>`);
}
function finish() {
  if (!B) return; const { b, st } = B; $('#fld .bi')?.remove(); if (st.hunt) return huntDone(); if (st.run) return runDone(); let its = []; SFX.play(b.win ? 'win' : 'lose'); if (b.win) { G.settle(S, Date.now()); its = (st.tower ? G.winTower : G.win)(S, st) || []; save(); }
  else if (!st.tower) { S.lose = { n: st.n, c: S.lose?.n === st.n ? S.lose.c + 1 : 1 }; save(); }
  const us = b.us.filter(u => !u.side), mx = Math.max(...us.map(u => u.dmg), 1);
  dlg(`<h2${b.win ? ' class="won"' : ''}>${b.win ? st.tower ? `탑 ${st.n}층 돌파` : `${st.n}단계 돌파` : '물러났습니다'}</h2>${b.win ? `<div class="rew">${list(st.reward)}</div>${items(its)}` : `<p style="margin:8px 0;color:var(--sub)">${st.tower ? '편성을 바꾸거나 영웅의 레벨을 올려 보세요.' : S.lose.c > 1 ? hint(st) : st.trait ? `${G.TRAITS[st.trait].n}: ${G.TRAITS[st.trait].d} 편성을 바꿔 보세요.` : '적의 병종을 보고 편성을 바꿔 보세요.'}</p>`}
  ${b.win ? '' : loseTips(st)}<p class="note">입힌 피해</p>${us.map(u => `<div style="display:grid;grid-template-columns:44px 1fr 56px;gap:8px;align-items:center;font-size:15px"><span>${u.d.n}</span><div class="bar"><i style="width:${u.dmg / mx * 100}%"></i></div><b style="text-align:right">${fmt(u.dmg)}</b></div>`).join('')}
  <div class="two">${st.tower && b.win ? '' : `<button class="btn alt" data-a="leave">${b.win ? '돌아가기' : '편성 바꾸기'}</button>`}<button class="btn${st.tower && b.win ? ' wide' : ''}" data-a="${st.tower && b.win ? 'leave' : 'again'}">${b.win ? st.tower ? '다음 층 준비' : '다음 단계' : '다시 도전'}</button></div>`);
}
const Wl = WALL({ get S() { return S; }, $, H, CLS, SFX, calm, dlg, close, toast, list, items, mark, rar, acls, josa, ic, fmt, pic, save, battle: b => { B = b; ended = false; }, touch: () => touch(), leave: () => { leave(); tab = 'war'; mode = 'wall'; render(); }, toWall: () => { mode = 'wall'; go('war'); }, gain: w => { S.token += w.token || 0; S.soul += w.soul || 0; } });
const leave = () => { B = null; $('#war').hidden = true; $('#war').innerHTML = ''; close(); };
const go = t => { tab = t; held = null; ord = null; render('top'); };

const grew = (n = 1) => G.count(S, Date.now(), 'grow', n), got = w => `보상: ${Object.entries(w).filter(([, v]) => v).map(([k, v]) => `${RES[k] || (k === 'soul' ? '혼' : '영입패')} ${fmt(v)}`).join(', ')}`;
const hours = () => G.HOURS[S.hrs] ? S.hrs : Object.values(S.exp)[0]?.h || 4;   // 파견 시간은 마지막에 고른 것을 기억한다
function placeDlg(p) {                                               // 누구를 몇 시간 보낼지 고른다. 영웅을 누르면 바로 떠난다
  const P = G.PLACES[p], l = idle().sort((a, b) => (H[b].c === P.c) - (H[a].c === P.c));
  dlg(`<h2>${P.n}</h2><div class="seg" style="margin:12px 0">${Object.keys(G.HOURS).map(h => `<button data-a="hrs" data-n="${h}" data-id="${p}" aria-pressed="${+h === hours()}">${h}시간</button>`).join('')}</div>
  ${l.length ? `<p class="note">보낼 영웅을 고르세요.</p><div class="sendl">${l.map(id => `<button data-a="send" data-id="${id}" data-i="${p}"><span class="av ${rar(id)}${acls(id)}">${pic(id, 1)}</span><b>${H[id].n}<small>${mark(H[id].c)} ${CLS[H[id].c]}${H[id].c === P.c ? ', 30% 더 얻음' : ''}</small></b><span class="gets">${list(G.expReward(S, p, id, hours()))}</span></button>`).join('')}</div>` : '<p style="margin:10px 0">모든 영웅이 이미 파견 중입니다.</p>'}<button class="btn alt" style="width:100%;margin-top:12px" data-a="close">닫기</button>`);
}
// 영입 연출: 성문이 열리고 카드가 깔린다. 눌러서 하나씩 뒤집고, SSR과 새 SR은 크게 등장한다
let GA = null;
const RC = { R: ['#8fd1c2', '#3d75b4', '#143a64'], SR: ['#8fd4ff', '#2a78c4', '#0e2f59'], SSR: ['#ffe07a', '#e8872a', '#6e2410'] }, wait = ms => new Promise(f => setTimeout(f, calm ? 0 : ms));
const BACK = '<svg viewBox="0 0 90 120" aria-hidden="true"><rect width="90" height="120" fill="#1b4574"/><path d="M0 0h90v12H0zM0 108h90v12H0z" fill="#b3261c"/><g fill="#f6cf5b"><circle cx="15" cy="6" r="3"/><circle cx="35" cy="6" r="3"/><circle cx="55" cy="6" r="3"/><circle cx="75" cy="6" r="3"/><circle cx="15" cy="114" r="3"/><circle cx="35" cy="114" r="3"/><circle cx="55" cy="114" r="3"/><circle cx="75" cy="114" r="3"/></g><circle cx="45" cy="60" r="30" fill="none" stroke="#3270b5" stroke-width="5"/><circle cx="45" cy="60" r="23" fill="#13365d"/><path d="M45 38q19 20 9 36H36q-11-15 9-36" fill="#e2452b"/><path d="M45 53q9 10 4 21h-8q-5-10 4-21" fill="#ffd36b"/></svg>';
function gacha(g) {
  const best = ['SSR', 'SR', 'R'].find(x => g.some(c => rar(c.id) === x)), me = GA = { g, open: new Set(), run: false, best }; const [a, b, d] = RC[best], el = $('#gacha');
  el.style.cssText = `--b:${a};--a:${b};--d:${d}`; el.className = ''; el.innerHTML = `<div class="gsky"><svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">${[...Array(12)].map((_, i) => `<path d="M0 0-13-140h26z" transform="rotate(${i * 30})"/>`).join('')}</svg></div>
  <div class="gcs ${g.length === 1 ? 'one' : ''}">${g.map((c, i) => `<button class="gc ${rar(c.id)}" data-a="flip" data-i="${i}" style="--i:${i}" aria-label="${i + 1}번째 카드 뒤집기"><span class="in"><span class="bk">${BACK}</span><span class="ft ${rar(c.id)}">${ART.hero(c.id, 1)}${mark(H[c.id].c)}<i class="chip" style="font-style:normal">${rar(c.id)}</i><b>${H[c.id].n}</b><small class="${c.isNew ? 'nw' : ''}">${c.isNew ? '새 영웅' : c.soul ? `혼 +${c.soul}` : '별 재료'}</small></span></span></button>`).join('')}</div>
  <div class="gbar"></div><button class="gate2" data-a="g-gate" aria-label="성문 열기"><i class="gl2"></i><i class="gr2"></i></button>`;
  el.hidden = false; gbar(); SFX.play('gate'); setTimeout(() => { if (GA === me) gateOpen(); }, calm ? 0 : 1250);
}
function gateOpen() { const el = $('#gacha'); if (el.classList.contains('opn')) return; el.classList.add('opn'); $('#gacha .gate2')?.remove(); GA.g.forEach((_, i) => setTimeout(() => SFX.play('deal'), i * 55)); }
function gbar() { const n = GA.g.length, left = n - GA.open.size, el = $('#gacha .gbar'); el.innerHTML = left ? `<p>${n === 1 ? '카드를 눌러 뒤집어 보세요' : `카드를 눌러 뒤집어 보세요. ${left}장 남음`}</p>${n > 1 ? `<button class="btn alt" data-a="g-all">${GA.run ? '한 번에 열기' : '모두 뒤집기'}</button>` : ''}` : `<button class="btn alt" data-a="g-close">확인</button><button class="btn gold" data-a="pull" data-n="${n}" aria-disabled="${S.token < n}">${n}명 더 영입<small>영입패 ${S.token}장</small></button>`; }
async function flip(i, quiet) {
  const me = GA, c = me?.g[i]; if (!c || me.open.has(i)) return; me.open.add(i); const el = $(`#gacha [data-i="${i}"]`), rr = rar(c.id); el.classList.add('open'); el.setAttribute('aria-label', `${H[c.id].n} ${rr}`); gbar(); if (quiet) return;
  SFX.play(rr === 'SSR' ? 'flip' : rr === 'SR' ? 'sr' : 'flip'); if (rr === 'SR') sparks(el, '#8fd4ff', 10);
  if (rr === 'SSR' || (c.isNew && rr === 'SR')) { await wait(420); if (GA === me && !me.skip) await reveal(c); }
}
function sparks(el, color, n) { if (calm) return; const b = el.getBoundingClientRect(), R = $('#gacha').getBoundingClientRect(); for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.random() * 6.283, d = 40 + Math.random() * b.width; e.className = 'gsp'; e.style.cssText = `left:${b.left - R.left + b.width / 2}px;top:${b.top - R.top + b.height / 2}px;background:${i % 3 ? color : '#fff'}`; $('#gacha').append(e); e.animate([{ transform: 'scale(1) rotate(45deg)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.1) rotate(45deg)`, opacity: 0 }], 600 + Math.random() * 400).onfinish = () => e.remove(); } }
function reveal(c) {
  const d = H[c.id], [a, b, k] = RC[d.r], e = document.createElement('button'); e.className = 'rv ' + d.r; e.dataset.a = 'g-rv'; e.style.cssText = `--b:${a};--a:${b};--d:${k}`;
  e.innerHTML = `<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">${[...Array(16)].map((_, i) => `<path d="M0 0-9-140h18z" transform="rotate(${i * 22.5})"/>`).join('')}</svg><i class="flash"></i><span class="rr">${d.r}</span><span class="rh">${ART.hero(c.id)}</span><span class="rn">${d.n}</span><span class="rt">${mark(d.c)} ${CLS[d.c]}, ${d.u.n}</span><span class="rk">${c.isNew ? '새 영웅' : c.soul ? `혼 +${c.soul}` : '별 재료 +1'}</span><span class="rx">눌러서 계속</span>`;
  $('#gacha').append(e); SFX.play(d.r === 'SSR' ? 'ssr' : 'sr'); if (d.r === 'SSR') { try { navigator.vibrate?.([40, 60, 120]); } catch {} sparks(e.querySelector('.rh'), '#ffd96b', 34); }
  return new Promise(f => { GA.rv = () => { GA.rv = null; e.remove(); f(); }; });
}
function gearDlg(k) {
  const id = heroOpen, e = G.eq(S, id)[k], l = S.bag.map((x, i) => [x, i]).filter(([x]) => x.s === k).sort((a, b) => b[0].g - a[0].g || (a[0].k < b[0].k ? -1 : 1)), seen = new Set();
  dlg(`<h2>${H[id].n}의 ${k === 'w' ? '무기' : '갑옷'}</h2>${e ? `<div class="gl2x"><div class="on">${eqp(e)}<b>${G.gName(e)}<small>${k === 'w' ? '공격' : '체력'} +${Math.round(G.MAIN[e.g] * 100)}%, ${G.gText(e)}</small></b><button class="btn alt" data-a="uneq" data-n="${k}">빼기</button></div></div>` : ''}
  ${l.length ? `<div class="gl2x">${l.map(([x, i]) => { const key = x.g + x.k; if (seen.has(key)) return ''; seen.add(key); const n = l.filter(([y]) => y.g === x.g && y.k === x.k).length; return `<div>${eqp(x)}<b>${G.gName(x)}${n > 1 ? ` ${n}개` : ''}<small>${k === 'w' ? '공격' : '체력'} +${Math.round(G.MAIN[x.g] * 100)}%, ${G.gText(x)}</small></b><button class="btn" data-a="eq" data-i="${i}">${e ? '바꾸기' : '끼우기'}</button></div>`; }).join('')}</div>` : '<p class="note" style="margin:10px 0">가방에 남은 것이 없습니다. 단계 돌파, 도깨비 탑, 토벌에서 얻습니다.</p>'}
  <button class="btn alt" style="width:100%;margin-top:12px" data-a="hero" data-id="${id}">돌아가기</button>`); heroOpen = id;
}
// 여덟 등급을 한눈에: 가진 것 중 가장 높은 등급까지 밝게
const topG = () => Math.max(0, ...S.bag.map(i => i.g), ...Object.values(S.h).flatMap(h => Object.values(h.eq || {}).map(i => i.g)));
const gLadder = () => `<div class="gld">${G.GR.slice(1).map((n, i) => `<span class="${i + 1 > topG() ? 'x' : ''}">${eqp({ g: i + 1, k: 'gear' })}<b>${n}</b><small>+${Math.round(G.MAIN[i + 1] * 100)}%</small></span>`).join('')}</div><p class="note">숫자는 무기의 공격, 갑옷의 체력입니다. <b>신령한</b> 등급부터는 능력이 두 개 붙습니다.</p>`;
function bagDlg(got) {
  const n = {}; S.bag.forEach(i => { const k = i.s + i.g; (n[k] ??= []).push(i); }); const can = Object.entries(n).some(([k, l]) => +k[1] < G.GMAX && l.length > 2);
  dlg(`<h2>장비 ${S.bag.length}/${G.BAG}</h2>${got ? `<p style="margin:8px 0 0"><b style="color:var(--gold)">합쳐서 새로 얻었습니다</b></p>${items(got.slice(0, 6))}` : '<p class="note" style="margin-top:4px">같은 등급의 무기나 갑옷 셋을 합치면 한 등급 위가 됩니다.</p>'}
  <div class="two"><button class="btn" data-a="b-wear" aria-disabled="${!gearDot()}">편성에 끼우기</button><button class="btn gold" data-a="b-merge" aria-disabled="${!can}">셋씩 모두 합치기</button></div>
  <div class="bagl">${['w', 'a'].map(k => `<h3>${k === 'w' ? '무기' : '갑옷'}</h3>${S.bag.some(i => i.s === k) ? `<div>${[8, 7, 6, 5, 4, 3, 2, 1].flatMap(g => { const l = n[k + g] || []; return Object.keys(G.GEAR[k]).filter(q => l.some(i => i.k === q)).map(q => `<span>${eqp({ s: k, g, k: q })}<small>${l.filter(i => i.k === q).length}개</small></span>`); }).join('')}</div>` : '<p class="note">없습니다</p>'}`).join('')}</div>
  <h3 style="margin-top:12px">장비 등급</h3>${gLadder()}
  <p class="note">끼고 있는 장비는 여기에 나오지 않고, 합쳐지지도 않습니다. 하나씩 고르려면 영웅을 눌러 주세요.</p><button class="btn alt" style="width:100%;margin-top:10px" data-a="close">닫기</button>`);
}
const RK = ['', '', '귀한', '신묘한'], cardI = k => `<span class="ci2 r${G.CARDS[k].g}">${ic(G.CARDS[k].i)}</span>`;
const hpRow = r => `<div class="rhp">${r.team.map((id, i) => !id ? '' : `<span class="${r.hp[i] < .35 ? 'low' : ''}"><span class="rp ${rar(id)}">${ART.hero(id, 1, S.h[id] ? G.tier(S.h[id]) : 0)}</span><span class="bar"><i style="width:${r.hp[i] * 100}%"></i></span></span>`).join('')}</div>`;
const cardList = (c, big) => Object.keys(c).length ? big ? `<div class="gl2x">${Object.keys(c).map(k => `<div>${cardI(k)}<b>${G.CARDS[k].n}${c[k] > 1 ? ` ${c[k]}장` : ''}<small>${G.CARDS[k].d}</small></b></div>`).join('')}</div>` : `<div class="cst">${Object.keys(c).map(k => `<span>${cardI(k)}${c[k] > 1 ? `<em>${c[k]}</em>` : ''}</span>`).join('')}</div>` : '<p class="note">아직 없습니다. 이길 때마다 한 장씩 고릅니다.</p>';
function pickDlg(o) {
  const r = S.run, tg = new Set(Object.keys(r.cards).map(k => G.CARDS[k].tag));
  dlg(`<h2${o ? ' class="won"' : ''}>${o ? `${o.n}번째 싸움 승리` : '카드 고르기'}</h2>${o && Object.keys(o.w).length ? `<div class="rew">${list(o.w)}</div>` : ''}${items(o?.items)}${hpRow(r)}<div class="pk">${r.pick.map(k => { const c = G.CARDS[k]; return `<button class="r${c.g}" data-a="r-pick" data-id="${k}">${cardI(k)}<span><b>${c.n}${r.cards[k] ? ` <em>${r.cards[k] + 1}장째</em>` : ''}${c.g > 1 ? `<u>${RK[c.g]}</u>` : ''}</b><small>${c.d}</small>${tg.has(c.tag) && !r.cards[k] ? '<i>가진 카드와 잘 맞음</i>' : ''}</span></button>`; }).join('')}</div>
  <button class="btn alt" style="width:100%;margin-top:10px" data-a="r-roll" aria-disabled="${r.re < 1}">${r.re ? '카드 다시 뽑기<small>한 판에 1번</small>' : '다시 뽑기를 썼습니다'}</button>`);
}
function runDone() {
  const { b } = B, o = G.runEnd(S, b, Date.now()), us = b.us.filter(u => !u.side), mx = Math.max(...us.map(u => u.dmg), 1); save(); touch(); SFX.play(o.won ? 'win' : 'lose'); leave(); mode = 'run'; tab = 'war'; render();
  if (!o.over) return pickDlg(o);
  dlg(`<h2${o.clear ? ' class="won"' : ''}>${o.clear ? `${o.d}단 완주!` : `${o.n}번째 싸움에서 쓰러졌습니다`}</h2><p style="margin:6px 0">${o.up ? `${o.up}단이 열렸습니다. 적이 10% 더 강합니다.` : o.clear ? '끝까지 버텨냈습니다.' : o.n > 1 ? `${o.n - 1}번 이겼습니다. 다음에는 다른 카드가 나옵니다.` : '편성을 바꿔 다시 해 보세요.'}</p>${Object.keys(o.w).length ? `<div class="rew">${list(o.w)}</div>` : ''}${items(o.items)}
  <p class="note" style="margin:10px 0 6px">이번 판의 카드</p>${cardList(o.cards)}<p class="note" style="margin-top:12px">마지막 싸움에서 입힌 피해</p>${us.map(u => `<div style="display:grid;grid-template-columns:44px 1fr 56px;gap:8px;align-items:center;font-size:15px"><span>${u.d.n}</span><div class="bar"><i style="width:${u.dmg / mx * 100}%"></i></div><b style="text-align:right">${fmt(u.dmg)}</b></div>`).join('')}
  <div class="two"><button class="btn alt" data-a="close">돌아가기</button><button class="btn" data-a="r-start">${o.clear && o.up ? `${o.up}단 도전` : '새로 시작'}</button></div>`); if (o.up) runD = o.up;
}
let runD = 0; const runLv = () => runD = Math.min(S.rg.top, runD || S.rg.top);
// 등급별로 끝이 어떻게 다른지 한눈에
const gradeTable = () => `<table class="grt"><tr><th></th><th class="R">R</th><th class="SR">SR</th><th class="SSR">SSR</th></tr><tr><td>각성</td><td>5까지</td><td>10까지</td><td><b>한도 없음</b></td></tr><tr><td>마지막 차림</td><td>주홍 망토</td><td>푸른 갑옷</td><td><b>보랏빛 날개</b></td></tr><tr><td>특성</td><td>4단계</td><td>5단계</td><td>5단계</td></tr><tr><td>필살기</td><td>그대로</td><td>위력 +15%</td><td><b>각성 11에 진화</b></td></tr></table>`;
const act = {
  grades() { dlg(`<h2>등급마다 다른 점</h2>${gradeTable()}<p class="note" style="margin-top:10px">R과 SR은 빨리 자라 초반에 든든하고, 모두 같은 힘으로 싸우는 백귀야행에서는 끝까지 주력입니다.</p><button class="btn alt" style="width:100%;margin-top:12px" data-a="close">닫기</button>`); },
  'aw-back'() {
    const id = heroOpen, k = G.awCap(id), T1 = { ...S, h: { ...S.h, [id]: { ...S.h[id], aw: k } } }, p = G.power(S, id), q = G.power(T1, id);
    dlg(`<h2>각성을 되돌릴까요?</h2><div class="ba" style="margin:12px 0;grid-template-columns:1fr 26px 1fr"><span>${ART.hero(id, 0, G.tier(S.h[id]))}<small>각성 ${S.h[id].aw}</small></span><b>▸</b><span class="a">${ART.hero(id, 0, G.tier({ aw: k }))}<small>각성 ${k}</small></span></div><p>전투력 ${p.toLocaleString()} → <b>${q.toLocaleString()}</b> (${Math.round((q / p - 1) * 100)}%)</p><p>돌려받는 혼 <b style="color:var(--gold)">${G.awRefund(S, id).toLocaleString()}</b></p><p class="note" style="margin-top:8px">되돌리면 한도를 다시 넘길 수 없습니다.</p><div class="two"><button class="btn alt" data-a="hero" data-id="${id}">그대로 두기</button><button class="btn soulb" data-a="aw-back2" data-id="${id}">되돌리기</button></div>`); heroOpen = id;
  },
  'aw-back2'(d) { const n = G.awBack(S, d.id); if (n) { SFX.play('up'); toast(`혼 ${n.toLocaleString()}개를 돌려받았습니다`); } heroDlg(d.id); },
  'h-go'(d) { heroGo(+d.n); }, 'h-tab'(d) { heroTab = d.n; heroDlg(heroOpen); $('#dlg').firstElementChild.scrollTop = 0; }, 'g-best'() { const id = heroOpen; if (G.autoEquip(S, [id])) SFX.play('up'); heroDlg(id); cheer(9); },
  'r-lv'(d) { runD = Math.max(1, Math.min(S.rg.top, runLv() + +d.n)); },
  'r-auto'() { S.rg.team = []; G.runTeam(S); held = null; toast('강한 영웅으로 채우고 튼튼한 영웅을 앞줄에 세웠습니다'); },
  'r-start'() { close(); held = null; mode = 'run'; tab = 'war'; if (!G.runStart(S, runLv(), Date.now(), Math.random() * 2 ** 31)) return toast('아직 시작할 수 없습니다'); fight('run'); },
  'r-fight'() { if (S.run?.pick) return pickDlg(); fight('run'); },
  'r-pick'(d) { if (!G.runPick(S, d.id)) return; close(); toast(`${G.CARDS[d.id].n}, ${G.CARDS[d.id].d}`); SFX.play('up'); },
  'r-roll'() { if (G.runRoll(S)) { SFX.play('arrow'); pickDlg(); } },
  'r-cards'() { dlg(`<h2>가진 카드</h2>${cardList(S.run?.cards || {}, 1)}<button class="btn alt" style="width:100%;margin-top:12px" data-a="close">닫기</button>`); },
  'r-quit'() { dlg(`<h2>이 판을 그만둘까요?</h2><p style="margin:10px 0">모은 카드는 사라집니다. 지금까지 받은 보상은 그대로입니다.</p><div class="two"><button class="btn alt" data-a="close">계속하기</button><button class="btn" data-a="r-quit2">그만두기</button></div>`); },
  'r-quit2'() { S.run = null; close(); },
  'to-land'() { close(); go('land'); setTimeout(() => builtFx(Object.keys(BLD)), 120); },
  'to-kit'() { close(); go('hero'); heroTab = 'skill'; heroDlg(byPower(crew())[0]); },
  'to-run'() { close(); mode = 'run'; go('war'); },
  bag() { bagDlg(); }, 'to-bag'() { close(); go('hero'); bagDlg(); }, gear(d) { gearDlg(d.n); },
  eq(d) { const id = heroOpen; if (G.equip(S, id, +d.i)) SFX.play('up'); heroDlg(id); }, uneq(d) { const id = heroOpen; G.unequip(S, id, d.n); heroDlg(id); },
  'b-wear'() { if (G.autoEquip(S, crew())) { SFX.play('up'); toast('편성한 영웅에게 좋은 것부터 끼웠습니다'); } else toast('지금 끼운 것이 가장 좋습니다'); bagDlg(); },
  'b-merge'() { const wore = gearDot() && G.autoEquip(S, crew()), l = G.mergeAll(S); if (!l.length) { toast(wore ? '편성에 먼저 끼웠더니 합칠 것이 없습니다' : '같은 등급이 셋 있어야 합니다'); return bagDlg(); } if (wore) toast('편성에 좋은 것을 끼우고 나머지를 합쳤습니다'); SFX.play('sr'); bagDlg(l.sort((a, b) => b.g - a.g)); },
  'aw-forms'() { const id = heroOpen, d = H[id], h = S.h[id], t = G.tier(h); dlg(`<h2>${d.n}의 각성</h2><p class="note" style="margin-top:4px">별 5개를 채운 뒤 혼으로 각성합니다.</p><div class="forms" aria-label="각성하면 바뀌는 모습">${[1, 2, 3].map(k => `<div class="${d.r} aw a${k}${t >= k ? ' got1' : ''}">${ART.hero(id, 0, k)}<span>${t === k ? '지금 모습' : t > k ? '달성' : `각성 ${k * 5 - 4}`}<br>${PERK[k]}</span></div>`).join('')}</div><button class="btn alt" style="width:100%;margin-top:12px" data-a="hero" data-id="${id}">돌아가기</button>`); },
  install() { ask?.prompt(); ask = null; close(); },
  'h-auto'() { S.hunt.team = []; G.huntTeam(S); held = null; toast('강한 영웅으로 채우고 튼튼한 영웅을 앞줄에 세웠습니다'); },
  'h-fight'() { const H1 = G.hunt(S, Date.now()); if (H1.left < 1) return toast('오늘 도전을 모두 썼습니다. 내일 다시 할 수 있습니다'); fight('hunt'); },
  tip(d) { const tw = B?.st.tower; if (B) leave(); if (d.n === 'swap') { put(d.id, +d.i, S.team); mode = 'stage'; tab = 'war';  } else if (d.n === 'hero') { tab = 'war'; heroDlg(d.id); } else if (d.n === 'gear') { const t = d.id === 'tower' ? S.tteam.filter(Boolean) : crew(); tab = 'war'; if (G.autoEquip(S, t)) { SFX.play('up'); toast('좋은 장비로 바꿔 끼웠습니다'); } } else if (d.n === 'pull') go('pull'); else { sel = d.id; go('land'); $('#b-' + sel)?.scrollIntoView({ block: 'center' }); } },
  'g-gate'() { gateOpen(); }, flip(d) { if (!GA.run) flip(+d.i); }, 'g-rv'() { GA.rv?.(); }, 'g-close'() { GA = null; $('#gacha').hidden = true; $('#gacha').innerHTML = ''; },
  async 'g-all'() { const me = GA; if (me.run) { me.skip = true; me.g.forEach((_, i) => flip(i, true)); return; } me.run = true; gbar(); for (let i = 0; i < me.g.length && GA === me && !me.skip; i++) if (!me.open.has(i)) { await flip(i); await wait(170); } if (GA === me) { me.run = false; gbar(); } },
  snd() { S.snd = S.snd === false; SFX.set(S.snd); if (S.snd) SFX.play('win'); $('#dlg [data-a=snd]').textContent = S.snd ? '소리 켜짐' : '소리 꺼짐'; },
  'b-go'() { if (B) B.hold = 0; },
  mode(d) { if ((d.id === 'tower' || d.id === 'hunt' || d.id === 'run' || d.id === 'wall') && S.stage < G.TOWER_AT) return toast(`${G.TOWER_AT}단계를 돌파하면 열립니다`); mode = d.id; held = null; },
  'tw-auto'() { held = null; S.tteam = G.towerTeam(S, G.floor(S.tower + 1)); toast('강한 영웅으로 채우고 튼튼한 영웅을 앞줄에 세웠습니다'); },
  'tw-fight'() { fight('tower'); },
  goto(d) { if (d.id === 'send') mode = 'exp'; else if (d.id === 'war') mode = 'stage'; go(d.id === 'send' ? 'war' : d.id); }, none() {},
  'claim-all'() { const r = claimAll(); if (!r) return; SFX.play(r.w.token > 4 ? 'sr' : 'coin'); dlg(`<h2 class="won">보상을 모두 받았어요</h2><div class="rew" style="font-size:21px">${list(Object.fromEntries(['token', 'soul', ...Object.keys(RES)].filter(k => r.w[k]).map(k => [k, r.w[k]])))}</div><p class="note">${r.from.join(', ')}</p><div class="two"><button class="btn alt" data-a="close">확인</button><button class="btn" data-a="to-pull">영입하러 가기</button></div>`); },
  daily() { const w = G.claimDaily(S, Date.now()); if (w) { SFX.play('coin'); toast(got(w)); } },
  place(d) { if (!G.expOpen(S)) return toast(`본성 ${G.EXP_AT}레벨부터 보낼 수 있습니다`); placeDlg(d.id); }, hrs(d) { S.hrs = +d.n; placeDlg(d.id); },
  send(d) { const h = S.hrs = hours(); if (G.send(S, d.i, d.id, h, Date.now())) { G.count(S, Date.now(), 'send'); toast(`${H[d.id].n}, ${h}시간 파견`); } close(); },
  collect(d) { const w = G.collect(S, d.id, Date.now()); if (w) { SFX.play('coin'); toast(got(w)); } },
  recall(d) { const e = S.exp[d.id]; if (e) dlg(`<h2>${H[e.id].n}${(H[e.id].n.at(-1).charCodeAt() - 44032) % 28 ? '을' : '를'} 불러들일까요?</h2><p style="margin:10px 0">지금 돌아오면 보상이 없습니다.</p><div class="two"><button class="btn alt" data-a="close">계속 보내기</button><button class="btn" data-a="recall2" data-id="${d.id}">불러들이기</button></div>`); },
  recall2(d) { delete S.exp[d.id]; close(); },
  'day-seg'(d) { daySeg = d.id; },
  ach(d) { const w = G.claimAch(S, d.id); if (w) { SFX.play('coin'); toast(got(w)); } },
  'to-ach'() { close(); daySeg = 'ach'; go('day'); },
  goal(d) { const g = G.goals(S).find(g => g.k === d.id); if (!g) return; const w = g.done && G.claimGoals(S, g.k); if (w) { SFX.play('coin'); return toast(got(w)); }
    if (g.k === 'land') { sel = g.id; go('land'); $('#b-' + sel)?.scrollIntoView({ block: 'center' }); } else if (g.k === 'send') { mode = 'exp'; go('war'); } else { const w = ['war', 'tower', 'hunt'].includes(g.tab); if (w) mode = g.tab === 'war' ? 'stage' : g.tab; go(w ? 'war' : g.tab); } },
  quest() { const r = G.claim(S); if (r) toast(`보상: 영입패 1, 군량 ${fmt(r.food)}, 목재 ${fmt(r.wood)}, 철 ${fmt(r.iron)}, 병서 ${fmt(r.book)}`); else go(G.quest(S).tab); },
  build(d) { const w = G.block(S, d.id); sel = d.id; if (w) toast(w); else if (G.build(S, d.id, Date.now())) { grew(); ord = null; } },
  'b-info'(d) { sel = sel === d.id ? '' : d.id; if (sel) setTimeout(() => look1(sel), 30); },
  take(d) { const w = {}, it = []; for (const i of d.id ? [d.id] : Object.keys(G.MAKE)) { const r = G.take(S, i, Date.now()); if (!r) continue; it.push(...r.items); for (const k in r.w) w[k] = (w[k] || 0) + r.w[k]; }
    if (!it.length && !Object.keys(w).length) return; SFX.play(w.token || it.some(x => x.g > 2) ? 'sr' : 'coin');
    if (it.length) dlg(`<h2>모인 것을 받았어요</h2>${Object.keys(w).length ? `<div class="rew">${list(w)}</div>` : ''}${items(it)}<button class="btn" style="width:100%;margin-top:12px" data-a="close">확인</button>`); else toast(Object.entries(w).map(([k, v]) => `${k === 'soul' ? '혼' : '영입패'} ${v}`).join(', ') + ' 받음'); },
  'auto-team'() { held = null; G.autoTeam(S); toast('강한 영웅으로 채우고 튼튼한 영웅을 앞줄에 세웠습니다'); },
  's-slot'(d) { const i = +d.i, h = held; held = null; if (!h) held = { i }; else if (h.id) put(h.id, i); else if (h.i !== i) swap(h.i, i); },
  's-pick'(d) { const id = d.id, at = cur().indexOf(id), h = held; if (at >= 0) return act['s-slot']({ i: at });
      held = null; if (h && !h.id) return put(id, h.i); if (h?.id === id) return; const e = room(id); if (e >= 0) put(id, e); else held = { id }; },
  's-out'() { const i = held.i; out1(i); held = null; },
  's-cancel'() { held = null; },
  hero(d) { heroDlg(d.id); }, lv(d) { const lvR = G.prank(S, heroOpen); let n = 0; while (n < d.n && G.levelUp(S, heroOpen)) n++; const r0 = lvR; if (n) { grew(n); SFX.play('up'); } if (!n) toast(G.lvOf(S, heroOpen) >= G.cap(S) ? '본성 레벨이 부족합니다' : '자원 부족'); heroDlg(heroOpen); if (n) cheer(r0); },
  star() { const b = S.soul, r0 = G.prank(S, heroOpen), s0 = S.h[heroOpen].star; if (!G.starUp(S, heroOpen)) toast('같은 영웅이 더 필요합니다'); else { grew(); if (S.soul > b) toast(`남은 재료가 혼 ${S.soul - b}개로 바뀌었습니다`); } heroDlg(heroOpen); if (S.h[heroOpen].star > s0) { SFX.play('sr'); cheer(r0); } },
  buy() { if (!G.buyDup(S, heroOpen)) toast('혼이 부족합니다'); heroDlg(heroOpen); },
  awaken() { const id = heroOpen, p = G.power(S, id), t = G.tier(S.h[id]); if (!G.awaken(S, id)) return toast(G.awFull(S, id) ? `${H[id].r} 영웅은 각성 ${G.awCap(id)}까지입니다` : '혼이 부족합니다'); grew(); awShow(id, p, t); }, join() { const id = heroOpen; join(id); if (heroOpen) heroDlg(id); }, close,
  fight() { fight('stage'); },
  'sync-info'() { const lv = G.syncLv(S); dlg(`<h2>공명과 혼</h2><h3 style="margin-top:14px">레벨 공명</h3><p style="margin:6px 0">레벨이 높은 다섯 명만 키우면 됩니다. 나머지 영웅은 다섯 번째로 높은 영웅의 레벨까지 저절로 따라옵니다.</p><p>${lv >= G.cap(S) ? '지금 모두 최고 레벨입니다. 본성을 올리면 더 키울 수 있습니다.' : `다섯 명이 ${lv + 1}레벨이 되면 모두 ${lv + 1}레벨이 됩니다. 지금 ${G.ahead(S)}명이 넘었습니다.`}</p><h3 style="margin-top:16px">혼</h3><p style="margin:6px 0">별 5개를 채운 영웅이 또 나오면 쌓입니다. 별 재료를 사거나 각성하는 데 씁니다.</p><button class="btn" style="width:100%;margin-top:14px" data-a="close">닫기</button>`); },
  forms() { dlg(`<h2>진형 보너스</h2><p class="note" style="margin:6px 0 4px">다섯 명의 병종을 어떻게 모았는지에 따라 팀 전체가 강해집니다.</p><table class="rates"><tr><td><b>외길진</b><br>한 병종 넷 이상</td><td>공격 +20%, 체력 +20%</td></tr><tr><td><b>쌍두진</b><br>셋과 둘</td><td>공격 +15%, 체력 +15%</td></tr><tr><td><b>세모진</b><br>한 병종 셋</td><td>공격 +15%</td></tr><tr><td><b>균형진</b><br>둘, 둘, 하나</td><td>체력 +15%</td></tr></table><h3 style="margin-top:16px">상성</h3><p>보병이 기병에게, 기병이 궁병에게, 궁병이 보병에게 강합니다. 유리하면 피해 60% 증가, 불리하면 35% 감소입니다.</p><button class="btn" style="width:100%;margin-top:14px" data-a="close">닫기</button>`); }, leave() { leave(); go('war'); }, again() { const t = B.st.tower ? 'tower' : B.st.hunt ? 'hunt' : 'stage'; leave(); fight(t); },
  'b-hand'() { if (S.auto) { act['b-auto'](); const e = $('#fld .chb span'); if (e) e.textContent = '이제 필살기를 직접 누르세요'; } },
  'b-auto'() { S.auto = !S.auto; B.b.auto = S.auto; bctl(); }, 'b-spd'() { S.spd = S.spd % 3 + 1; bctl(); }, 'b-skip'() { if (ended) return; ended = true; B.hold = 0; B.b.auto = true; B.b.run(); draw(); finish(); }, cast(d) { B?.b.cast(+d.i); },
  gift() { const g = G.takeGift(S, Date.now()); if (g) dlg(`<h2>${g.hi}</h2><p style="margin:10px 0">영입패 ${g.token}장을 받았습니다. 10명을 한 번에 영입할 수 있어요.</p><div class="two"><button class="btn alt" data-a="close">닫기</button><button class="btn" data-a="to-pull">영입하러 가기</button></div>`); },
  'to-spot'(d) { mode = 'stage'; go('war'); held = { i: +d.i }; },
  reload() { save(); location.reload(); },
  'to-hunt'() { close(); mode = 'hunt'; go('war'); },
  'to-war'() { close(); mode = 'stage'; go('war'); },
  'to-day'() { close(); go('day'); },
  'to-pull'() { close(); go('pull'); },
  free() { if (Date.now() < S.freeAt) return; S.token++; S.freeAt = Date.now() + G.T.free; G.count(S, Date.now(), 'free'); },
  pull(d) { const n = +d.n; if (S.token < n) return toast('영입패가 부족합니다'); S.token -= n; G.count(S, Date.now(), 'pull', n); const g = [...Array(n)].map(() => G.pull(S, Math.random));
    gacha(g); },
  copy() { const v = $('#code').value; navigator.clipboard?.writeText(v).then(() => toast('복사했습니다'), () => { $('#code').select(); toast('코드를 길게 눌러 복사하세요'); }); },
  load() { try { const d = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!valid(d) || !clean(d)) throw 0; close(); adopt(d); toast('불러왔습니다'); } catch { toast('저장 코드가 올바르지 않습니다'); } },
  reset() { dlg(`<h2>처음부터 다시 할까요?</h2><p style="margin:10px 0">지금까지 키운 성과 영웅이 모두 사라집니다.${cloudOn && C.code ? ` 지금 기록은 코드 <b>${showCode(C.code)}</b>로 클라우드에 남으니, 적어 두면 나중에 되살릴 수 있습니다.` : ' 되돌릴 수 없습니다.'}</p><div class="two"><button class="btn alt" data-a="close">그대로 두기</button><button class="btn" data-a="reset2">모두 지우기</button></div>`); },
  async reset2() { if (C.code) await cloudSave(); C = {}; clash = null; keepC(); S = G.newState(Date.now()); save(); close(); go('land'); },
};
Object.assign(act, Wl.act);
addEventListener('click', e => {
  if (Date.now() - noClick < 60) return;                               // 끌어 놓은 직후의 눌림은 무시
  const t = e.target.closest('[data-tab]'); if (t && t.id !== 'app') return go(t.dataset.tab);
  const m = e.target.closest('#scene [data-take]'); if (m) { act.take({ id: m.dataset.take }); touch(); render(); return save(); }
  const b = e.target.closest('#scene [data-b]'); if (b) { sel = b.dataset.b; tab = 'land'; render(); return $('#b-' + sel)?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
  if (e.target.closest('#gear')) return setDlg();
  const a = e.target.closest('[data-a]'); if (!a) { if (e.target.id === 'dlg' && !B) close(); return; }
  G.settle(S, Date.now()); const was = snap(); act[a.dataset.a](a.dataset); if (/^(s-slot|s-pick|s-out|auto-team|tip|join)$/.test(a.dataset.a)) changed(was); if (!/^(close|copy|snd|c-.*)$/.test(a.dataset.a)) touch(); if (!B) { render(); save(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dlg').hidden && !B) close(); });

// 배포된 버전이 지금 화면보다 새것이면 새로고침 단추를 띄운다
const VER = +(document.querySelector('script[src*="ui.js"]')?.src.match(/v=(\d+)/)?.[1] || 0); let asked = 0;
async function newer() { if (Date.now() - asked < 6e4) return; asked = Date.now(); try { const t = await (await fetch(location.pathname, { cache: 'no-store' })).text(), v = +(t.match(/ui\.js\?v=(\d+)/)?.[1] || 0); if (v > VER) $('#upd').hidden = false; } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) newer(); });
/* 클라우드 저장: 가입 없이 이어하기 코드(12자)로 구분한다. 브라우저 저장은 그대로 두고 서버에 한 벌을 더 둔다.
   서버에는 코드의 해시만 남으므로 코드를 잃으면 찾아줄 수 없다 */
const CK = 'bonghwa-cloud', AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', EVERY = 5 * 60e3;
let C = {}, cloudOn = location.hostname === 'ysuh89.github.io', cBusy = false, clash = null, cErr = false;
try { C = JSON.parse(localStorage.getItem(CK)) || {}; if (localStorage.getItem('bonghwa-cloud-test')) cloudOn = true; } catch {}
const keepC = () => { try { localStorage.setItem(CK, JSON.stringify(C)); } catch {} };
const showCode = c => c.replace(/(.{4})(?=.)/g, '$1-'), readCode = t => t.toUpperCase().replace(/[^0-9A-Z]/g, '');
const makeCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map(x => AB[x & 31]).join('');
async function rpc(fn, body, keepalive) { const x = await fetch('https://jftjdzrhuxvqbxsnuxky.supabase.co/rest/v1/rpc/bonghwa_' + fn, { method: 'POST', keepalive, headers: { apikey: 'sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!x.ok) throw new Error(x.status); return x.json(); }
// 밖에서 온 기록은 화면에 그대로 그려지므로 글자가 이름·숫자뿐인지 확인한다
const clean = v => typeof v === 'string' ? /^[\w가-힣 -]{0,24}$/.test(v) : v && typeof v === 'object' ? Object.entries(v).every(([k, x]) => clean(k) && clean(x)) : v === null || typeof v === 'boolean' || Number.isFinite(v);
function adopt(d) { G.migrate(d); S = d; const at = Date.now(); S.last = Math.min(S.last, at); S.freeAt = Math.min(S.freeAt, at + G.T.free); G.settle(S, at); held = null; save(); render('top'); }
const touch = () => { if (cloudOn && !C.dirty) { C.dirty = 1; keepC(); } };
async function cloudSave(leaving) {
  if (!cloudOn || cBusy || clash || S.stage < 1 || !(C.dirty || !C.code)) return false;
  const c = C;                                                       // 저장하는 사이 코드가 바뀌어도 결과가 새 코드에 섞이지 않게 잡아 둔다
  cBusy = true; if (!c.code) { c.code = makeCode(); c.rev = 0; } c.sent = S.last; c.dirty = 0; keepC();
  try {
    let x = await rpc('save', { p_code: c.code, p_data: S, p_rev: c.rev }, leaving);
    if (x.conflict && x.data.last === c.was) x = await rpc('save', { p_code: c.code, p_data: S, p_rev: x.rev });   // 화면을 닫으며 보낸 내 기록이라 답을 못 받았던 경우
    if (x.conflict && x.data.last !== c.sent) { c.dirty = 1; if (c === C) clash = x; return false; }
    if (x.error || x.wait) { c.dirty = 1; cErr = !!x.error; return false; }
    c.rev = x.rev; c.at = Date.now(); c.was = c.sent; cErr = false; return true;
  } catch { c.dirty = 1; c.was = c.sent; cErr = true; return false; } finally { cBusy = false; keepC(); }
}
async function cloudCheck() {                                          // 켤 때: 다른 기기에서 더 진행했으면 가져온다
  if (!cloudOn || !C.code) return cloudSave();
  try { const x = await rpc('load', { p_code: C.code }); if (!x) { C.rev = 0; C.dirty = 1; return cloudSave(); }
    if (x.rev === C.rev) return cloudSave(); if (x.data.last === C.sent || x.data.last === C.was) { C.rev = x.rev; keepC(); return cloudSave(); }
    if (!valid(x.data) || !clean(x.data)) return; if (!C.dirty && !B && !GA) { C.rev = x.rev; C.was = x.data.last; C.at = Date.now(); keepC(); adopt(x.data); toast('다른 기기에서 하던 기록을 이어왔습니다'); } else clash = x;
  } catch { cErr = true; }
}
const sum = d => `${d.stage}단계 돌파, 영웅 ${Object.keys(d.h).length}명, 본성 ${d.b.castle}레벨`, ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${m / 60 | 0}시간 전` : `${m / 1440 | 0}일 전`; };
function clashDlg() { dlg(`<h2>어느 기록으로 이어할까요?</h2><p class="note" style="margin:8px 0">다른 기기에서도 같은 코드로 진행했습니다. 고르지 않은 기록은 사라집니다.</p><div class="pickc"><button data-a="c-cloud"><b>클라우드 기록</b>${sum(clash.data)}<small>${ago(Date.parse(clash.at))} 저장</small></button><button data-a="c-mine"><b>이 기기 기록</b>${sum(S)}<small>지금</small></button></div>`); }
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
const codeBox = () => `<div class="codeb"><span>이어하기 코드</span><b>${showCode(C.code)}</b></div>`;
function setDlg() {
  const cl = cloudOn ? `${C.code ? `${codeBox()}<p class="note">${cErr ? '지금은 클라우드에 연결할 수 없습니다. 이 브라우저에는 저장되고 있습니다.' : `클라우드에 자동으로 저장됩니다.${C.at ? ` 마지막 저장은 ${ago(C.at)}입니다.` : ''}`} 코드를 잃으면 찾아드릴 수 없으니 화면을 캡처해 두세요.</p><div class="two"><button class="btn" data-a="c-copy">코드 복사</button><button class="btn alt" data-a="c-now">지금 저장</button></div>` : '<p class="note">1단계를 돌파하면 이어하기 코드가 만들어집니다.</p>'}<button class="btn alt" style="width:100%;margin-top:8px" data-a="c-open">다른 기기 기록 이어하기</button>` : '';
  dlg(`<h2>설정</h2>${cl}${ask ? '<button class="btn gold" style="width:100%;margin-top:8px" data-a="install">홈 화면에 앱으로 추가</button>' : ''}<button class="btn alt" style="width:100%;margin-top:8px" data-a="snd">${S.snd === false ? '소리 꺼짐' : '소리 켜짐'}</button><details class="bk2"><summary>글자로 백업하기</summary><p class="note">인터넷 없이 옮길 때 쓰세요. 복사한 글자를 다른 기기의 같은 칸에 붙여 넣으면 됩니다.</p><textarea id="code" aria-label="백업 글자">${btoa(unescape(encodeURIComponent(JSON.stringify(S))))}</textarea><div class="two"><button class="btn alt" data-a="copy">글자 복사</button><button class="btn alt" data-a="load">글자 불러오기</button></div></details><div class="two"><button class="btn alt" data-a="reset">처음부터 다시</button><button class="btn" data-a="close">닫기</button></div><p class="note" style="text-align:center;margin-top:8px">버전 ${VER}</p>`);
}
Object.assign(act, {
  'c-open'() { dlg(`<h2>하던 기록 이어하기</h2><p style="margin:8px 0">다른 기기의 설정에 있는 이어하기 코드를 입력하세요.</p><input id="cin" class="cin" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="16" placeholder="ABCD-EFGH-JKLM" aria-label="이어하기 코드"><div class="two"><button class="btn alt" data-a="close">취소</button><button class="btn" data-a="c-find">찾기</button></div>`); $('#cin').focus(); },
  async 'c-find'() { const c = readCode($('#cin').value); if (!/^[2-9A-HJ-NP-Z]{12}$/.test(c)) return toast('코드는 12자입니다. 다시 확인해 주세요'); if (c === C.code) return toast('이 기기에서 쓰고 있는 코드입니다'); toast('찾는 중입니다'); let x; try { x = await rpc('load', { p_code: c }); } catch { return toast('연결하지 못했습니다. 잠시 뒤 다시 해 주세요'); }
    if (!x || !valid(x.data) || !clean(x.data)) return toast('기록을 찾지 못했습니다. 코드를 확인해 주세요'); found = { c, x };
    dlg(`<h2>이 기록으로 이어할까요?</h2><p style="margin:10px 0"><b>${sum(x.data)}</b><br>${ago(Date.parse(x.at))} 저장</p>${S.stage && C.code ? `<p class="note">지금 이 기기의 기록은 코드 ${showCode(C.code)}로 클라우드에 남습니다.</p>` : ''}<div class="two"><button class="btn alt" data-a="close">취소</button><button class="btn" data-a="c-take">이어하기</button></div>`); },
  async 'c-take'() { const f = found; if (!f) return; found = null; if (S.stage && C.code) await cloudSave(); C = { code: f.c, rev: f.x.rev, at: Date.now(), was: f.x.data.last, sent: f.x.data.last, told: 1 }; clash = null; cErr = false; keepC(); close(); adopt(f.x.data); toast('기록을 이어왔습니다'); },
  'c-copy'() { navigator.clipboard?.writeText(showCode(C.code)).then(() => toast('코드를 복사했습니다'), () => toast('복사하지 못했습니다. 화면을 캡처해 주세요')); },
  async 'c-now'() { C.dirty = 1; const ok = await cloudSave(); toast(ok ? '클라우드에 저장했습니다' : clash ? '다른 기기의 기록과 달라 확인이 필요합니다' : '방금 저장했거나 연결되지 않습니다'); if (!$('#dlg').hidden && !clash) setDlg(); },
  'c-cloud'() { const x = clash; clash = null; if (!valid(x.data) || !clean(x.data)) { close(); return toast('클라우드 기록을 읽을 수 없습니다'); } C.rev = x.rev; C.was = x.data.last; C.dirty = 0; keepC(); close(); adopt(x.data); toast('클라우드 기록으로 이어갑니다'); },
  'c-mine'() { C.rev = clash.rev; clash = null; C.dirty = 1; keepC(); close(); cloudSave(); toast('이 기기 기록으로 이어갑니다'); },
});
let found = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) cloudSave(true); });
function start(d) {
  newer();
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const c = [d && d.s, s].filter(valid).sort((a, b) => b.last - a.last)[0], now = Date.now();
  S = c || G.newState(now); const isOld = c && !c.exp, soul0 = G.migrate(S); if (c && S.stage && (S.nv || 0) < 2) S.news = isOld ? 1 : 2; if (c && (S.nv || 0) < 3) S.an = 1; S.nv = 3; const away = now - S.last, was = { ...S.res }, done = G.settle(S, now); if (d && ['land', 'hero', 'war', 'day', 'pull'].includes(d.tab)) tab = d.tab;
  SFX.set(S.snd !== false); render(); save(); addEventListener('resize', () => { fitW = 0; fit(); });
  { const el = $('#scene'); let x0 = null, s0 = 0, mv = 0;                 // 컴퓨터에서는 마우스로 끌어서 옆으로 본다
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x0 = e.clientX; s0 = el.scrollLeft; mv = 0; } });
    addEventListener('pointermove', e => { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 5) mv = 1; if (mv) el.scrollLeft = s0 - e.clientX + x0; });
    addEventListener('pointerup', () => { if (x0 != null && mv) noClick = Date.now(); x0 = null; }); }
  if (away > 5 * 60e3) dlg(`<h2>다녀오셨어요</h2><p style="margin:8px 0">${dur(Math.min(away, G.T.offline))} 동안 모은 자원입니다. 최대 8시간까지 쌓입니다.</p><div class="rew">${list(Object.fromEntries(Object.keys(RES).map(r => [r, S.res[r] - was[r]])))}</div>${Object.values(S.exp).some(e => e.end <= now) ? '<p>파견 간 영웅이 돌아왔습니다. 할 일에서 보상을 받으세요.</p>' : ''}${done.length ? `<p>공사 완료: ${done.map(i => BLD[i].n).join(', ')}</p>` : ''}<button class="btn" style="width:100%;margin-top:10px" data-a="close">확인</button>`);
  if (soul0) toast(`남아 있던 별 재료가 혼 ${soul0}개로 바뀌었습니다`);
  giftNews(); cloudCheck(); let tick = 0;
  setInterval(() => { if (++tick % 20 === 0 && !document.hidden && Date.now() - (C.at || 0) > EVERY) cloudSave(); giftNews(); const x = G.settle(S, Date.now()); if (x.length) ord = null; if (x.length && !B && !GA) SFX.play('done'); if (x.length && !B) setTimeout(() => builtFx(x), 60); if (x.length && !B) toast(x.map(i => `${BLD[i].n} ${S.b[i]}레벨 완성`).join(', ')); if (!B) render(); save(); }, 1000);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ s: S, tab }));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
