// 성벽 방어전 화면. 규칙은 siege.js. X는 ui.js가 넘겨주는 도구 모음
const WALL = X => {
  const { $, H, CLS, SFX, calm, dlg, close, toast, list, items, mark, rar, acls, josa } = X, G0 = G;
  let O = null, sel = null, pickN = 0, raf = 0;
  const W = () => X.S.wall, HINT = ['들판을 누르면 그 자리에 <b>화살비</b>가 쏟아집니다', '빛나는 영웅을 누르면 <b>필살기</b>를 씁니다', '성벽에 몰리면 <b>끓는 기름</b>을 부으세요'];
  const buzz = n => { if (W().vib !== false) try { navigator.vibrate?.(n); } catch {} };
  const lead = (S, l) => G0.lineup(S, l), open = () => X.S.stage >= G0.TOWER_AT;
  const EX = {                                                         // 도깨비 위에 얹는 소품
    keg: '<g transform="translate(26 62)"><path d="M0 4q22-8 44 0 6 20 0 42-22 8-44 0-6-22 0-42z" fill="#8a4a24"/><path d="M-2 14q24 7 48 0M-2 36q24 7 48 0" stroke="#d9a441" stroke-width="5" fill="none"/><path d="M22-2q2-12 12-12" stroke="#4a2c1c" stroke-width="4" fill="none"/><circle class="spk" cx="36" cy="-14" r="6" fill="#ffd34a"/></g>',
    pot: '<path d="M12 34q0-32 36-32t36 32z" fill="#3b3f46"/><path d="M48 2q36 0 36 32H60q4-22-12-32z" fill="#24272c"/><path d="M6 32h84v9H6z" fill="#565c66"/><path d="M42-4h12v8H42z" fill="#565c66"/>',
    big: '<path transform="translate(0 11)" d="M26 20q22-10 44 0" stroke="#c2321f" stroke-width="7" fill="none"/>',
    king: '<path transform="translate(0 9)" d="M22 20l-3-22 14 10 15-17 15 17 14-10-3 22z" fill="#f2b632"/><circle cx="48" cy="17" r="5" fill="#e2452b"/>',
  };
  const foe = k => { const K = SG.KIND[k], look = k === 'big' ? 2 : k === 'king' ? 4 : 0; return ART.foe(K.c, k === 'pot' ? 0 : look).replace(/<\/svg>$/, (EX[k] || '') + '</svg>'); };
  const team = () => { const S = X.S, w = W(), ok = Array.isArray(w.team) && w.team.length === 5 && w.team.every(i => !i || S.h[i]) && new Set(w.team.filter(Boolean)).size === w.team.filter(Boolean).length && w.team.some(Boolean); if (!ok) w.team = auto(); return w.team; };
  const auto = () => { const S = X.S, l = Object.keys(S.h).sort((a, b) => G0.power(S, b) - G0.power(S, a)).slice(0, 5); return SG.place(l.map(id => ({ id, c: H[id].c }))).map(u => u && u.id); };
  const init = () => { const S = X.S; S.wall ??= { st: {} }; S.wall.st ??= {}; };
  const cleared = () => { let n = 0; while (W().st[n + 1]) n++; return n; };
  const nowN = () => { const c = Math.min(10, cleared() + 1); return pickN && pickN <= c ? pickN : c; };
  const st3 = n => `<span class="s3" aria-label="별 ${n}개">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;
  const stone = '<svg class="wl" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22h400v68H0z" fill="#8f8a80"/><path d="M0 50h400v40H0z" fill="#6f6a62"/><path d="M0 22h400v6H0z" fill="#b5afa2"/><path d="M0 50h400M0 70h400M40 28v22m80-22v22m80-22v22m80-22v22m80-22v22M20 50v20m70-20v20m90-20v20m70-20v20m80-20v20m50-20v20" stroke="#5a554e" stroke-width="2"/></svg>';
  const ground = '<svg class="gd" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h400v600H0z" fill="#3f6b9c"/><path d="M0 0h400v70q-200 46-400 0z" fill="#233e5d"/><path d="M140 40q60 120 20 260t30 300h70q-60-160-20-300T260 40z" fill="#5d6a4a" opacity=".75"/><g fill="#2c517b">' + [[30, 160], [360, 210], [50, 330], [345, 400], [24, 480], [310, 120]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="15"/>`).join('') + '</g><image href="cg/wf.webp?v=2" width="400" height="600" preserveAspectRatio="xMidYMax slice"/></svg>';
  const trees = '<svg class="tr" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wfm" x2="0" y2="1"><stop offset="0" stop-color="#1b2c48"/><stop offset=".45" stop-color="#2b4160" stop-opacity=".85"/><stop offset="1" stop-color="#3a5474" stop-opacity="0"/></linearGradient></defs><path d="M0 0h400v90H0z" fill="url(#wfm)"/></svg>';

  function view() {
    init(); const S = X.S, w = W(), n = nowN(), c = cleared(), N = SG.NIGHTS[n - 1], t = team(), kinds = [...new Set(N[1].map(x => x[1]))], has = w.st[n] || 0;
    const bench = Object.keys(S.h).filter(i => !t.includes(i)).sort((a, b) => G0.power(S, b) - G0.power(S, a));
    return `<div class="nights">${SG.NIGHTS.map((_, i) => `<button data-a="w-night" data-n="${i + 1}" aria-pressed="${i + 1 === n}" class="${i < c ? 'd' : i === c ? 'n' : 'x'}" aria-label="${i + 1}번째 밤"><b>${i + 1}</b>${st3(w.st[i + 1] || 0)}</button>`).join('')}</div>
    <div class="head" style="margin:10px 0 6px"><div><h2>${N[0]}</h2><p>${n}번째 밤</p></div><button class="btn alt" data-a="w-auto">알아서 세우기</button></div>
    <div class="kinds">${kinds.map(k => `<div><span>${foe(k)}</span><p><b>${SG.KIND[k].n}</b>${mark(SG.KIND[k].c)}${SG.KIND[k].d ? `<br>${SG.KIND[k].d}` : ''}</p></div>`).join('')}</div>
    <p class="say2">${sel ? sel.id ? `<b>${H[sel.id].n}</b>${josa(H[sel.id].n)} 세울 자리를 누르세요` : '바꿀 자리나 아래 영웅을 누르세요' : '자리를 누르면 바꿀 수 있습니다'}</p>
    <div class="wset">${t.map((id, i) => `<button data-a="w-slot" data-i="${i}" class="${sel && sel.i === i ? 'on' : ''}" aria-label="${i + 1}번 자리 ${id ? H[id].n : '비어 있음'}">${id ? X.pic(id) + mark(H[id].c) + `<b>${H[id].n}</b>` : '<b>빈 자리</b>'}</button>`).join('')}${stone}</div>
    <p class="note rch">${mark('inf')} 성벽 바로 앞을 세게 치고 그 자리의 피해를 크게 줄임<br>${mark('cav')} 앞쪽 가까운 적에게 달려가 침<br>${mark('arc')} 어디서든 온 들판을 쏨</p>
    ${bench.length ? `<div class="bench">${bench.map(id => `<button data-a="w-pick" data-id="${id}" class="${rar(id)}${acls(id)}${sel?.id === id ? ' on' : ''}" aria-label="${H[id].n}">${X.pic(id, 1)}${mark(H[id].c)}<b>${H[id].n}</b></button>`).join('')}</div>` : ''}
    <div class="wrw">${SG.REW.map((r, i) => `<span class="${i < has ? 'got' : ''}">${st3(i + 1)}${r.g ? X.ic('gear') + ' ' + G0.GR[r.g] + ' 장비' : list(r)}${i < has ? ' 받음' : ''}</span>`).join('')}</div><p class="note">성벽이 70% 넘게 남으면 별 셋, 35%가 넘으면 별 둘입니다. 횟수 제한은 없습니다.</p>
    <div class="fbar"><button class="btn go" data-a="w-go">성벽에 오르기</button></div>`;
  }

  /* 전투 */
  let cv, cx, cw = 0, ch = 0, wallY = 0, P = [], rings = [], nums = [], arrows = [], slowT = 0, slowK = 1, hid = false, last = 0, tips = 0, tipT = 0, shakeT = 0, seen = 0, lastRain = 0;
  const px = e => [e.x / 100 * cw, 14 + e.y / 100 * (wallY - 14)];
  function begin(n) {
    init(); const S = X.S, w = W(), t = team(); if (!t.some(Boolean)) return toast('세운 영웅이 없습니다');
    if (!w.p) { const top = G0.lineup(S, Object.keys(S.h).sort((a, b) => G0.power(S, b) - G0.power(S, a)).slice(0, 5)); w.p = Math.max(2000, G0.teamPower(S, top)); }
    const ids = t.filter(Boolean), un = Object.fromEntries(G0.units(S, ids).filter(Boolean).map(u => [u.id, u])); G0.count(S, Date.now(), 'fight'); X.save();
    O = SG.make(t.map(id => id ? un[id] : null), n, w.p); X.battle({ siege: 1 }); sel = null; P = []; rings = []; nums = []; arrows = []; slowT = 0; slowK = 1; hid = false; shakeT = 0; tips = w.tut || 0; tipT = 0; seen = 0;
    $('#war').innerHTML = `<header><h2>${n}번째 밤</h2><div class="prg"><i></i></div><button class="btn alt" data-a="w-pause">잠깐</button></header><div id="sg">${ground}<div id="ens"></div>${trees}<div id="hs"></div>${stone}<div class="whp"><i></i><em></em><b></b></div><canvas></canvas><p id="tipb" hidden></p><div id="cmb"></div></div><div id="sgb"><div class="rnb"><span>화살비</span><div>${'<i><u></u></i>'.repeat(3)}</div></div><button id="oil" data-a="w-oil"><i></i><b>끓는 기름</b><small></small></button></div>`;
    $('#war').classList.add('siege'); $('#war').hidden = false; heroesDraw(); cv = $('#sg canvas'); cx = cv.getContext('2d'); size(); bind(); SFX.play('gong'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function size() { const r = $('#sg').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cw = r.width; ch = r.height; wallY = ch - 116; cv.width = cw * d; cv.height = ch * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  function heroesDraw() { $('#hs').innerHTML = O.hs.map((u, i) => `<div class="hh${u ? '' : ' em'}" data-i="${i}" style="left:${SG.X[i]}%">${u ? `${ART.hero(u.id, 0, u.tier)}<span class="bar"><i></i></span><b>${u.n}</b>` : ''}</div>`).join(''); O.hs.forEach((u, i) => { if (u) u.el = $('#hs').children[i]; }); }
  function bind() {
    const el = $('#sg'); let d = null;
    el.addEventListener('pointerdown', e => {
      if (!O || O.over || hid) return; const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, h = e.target.closest('.hh'); e.preventDefault();
      if (h && !h.classList.contains('em')) { d = { i: +h.dataset.i, x: e.clientX, h, m: 0, id: e.pointerId }; try { el.setPointerCapture(e.pointerId); } catch {} return; }
      if (y > wallY + 26) return; const fx = x / cw * 100, fy = Math.min(97, (y - 14) / (wallY - 14) * 100);
      if (O.doRain(fx, fy)) { buzz(8); step1(0); } else if (Date.now() - lastRain > 700) { lastRain = Date.now(); num(x, y, '화살 없음', '#c4d3d8', 15); const b = $('#sgb .rnb'); if (!calm) b.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 160); }
    });
    el.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 18) d.m = 1; if (d.m) { d.h.style.zIndex = 9; d.h.style.translate = `${dx}px -12px`; const to = near5(e); [...$('#hs').children].forEach((c, i) => c.classList.toggle('to', i === to && i !== d.i)); } });
    const near5 = e => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(4, Math.floor((e.clientX - r.left) / r.width * 5))); };
    const up = e => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; q.h.style.translate = ''; q.h.style.zIndex = ''; if (!O || O.over) return; if (q.m) { if (e.type === 'pointerup') { const to = near5(e); if (to !== q.i) { O.swap(q.i, to); heroesDraw(); SFX.play('flip'); buzz(12); } } [...$('#hs').children].forEach(c => c.classList.remove('to')); return; }
      const u = O.hs[q.i]; if (O.cast(q.i)) { buzz(20); step1(1); } else if (u) { const p = pos(q.i); num(p[0], p[1] - 40, u.rage >= 100 ? '적이 없음' : `기력 ${Math.floor(u.rage)}%`, '#c4d3d8', 15); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  const pos = i => [SG.X[i] / 100 * cw, wallY - 4];
  function step1(k) { if (tips === k) { tips = k + 1; W().tut = tips; $('#tipb').hidden = true; tipT = 0; } }
  const num = (x, y, t, c = '#fff', s = 17) => { if (nums.length < 40) nums.push({ x, y, t, c, s, a: 1 }); };
  const ring = (x, y, r, c, w = 5, d = .35) => rings.push({ x, y, r, c, w, t: 0, d });
  function spray(x, y, n, c, sp = 130, g = 260) { if (calm) return; for (let i = 0; i < n && P.length < 260; i++) { const a = Math.random() * 6.28, v = sp * (.35 + Math.random() * .8); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 2 + Math.random() * 4, c: Array.isArray(c) ? c[i % c.length] : c, t: .35 + Math.random() * .35, g }); } }
  const quake = v => { if (!calm) shakeT = Math.max(shakeT, v); }, stopT = (t, k = .12) => { if (!calm && t > slowT) { slowT = t; slowK = k; } };
  function show(ev) {
    let hits = 0;
    for (const e of ev) {
      if (e.k === 'warn') { const [, k, m, l] = e.w, xs = l === 'A' ? [20, 50, 80] : [l === 'L' ? 20 : l === 'R' ? 80 : 50]; for (const x of xs) num(x / 100 * cw, 60, '▼', '#ff8a6a', 30); if (SG.KIND[k].boss) { SFX.play('boss'); banner(SG.KIND[k].n); quake(5); } else if (e.i) SFX.play('foe'); }
      else if (e.k === 'rain') { const [x, y] = px(e); for (let i = 0; i < 11; i++) arrows.push({ x: x + (Math.random() - .5) * cw * .24, y: y + (Math.random() - .5) * 70, t: -Math.random() * .1, d: .36, rain: 1 }); ring(x, y, cw * .13, '#ffe9a855', 3, .38); SFX.play('rain'); }
      else if (e.k === 'land') { const [x, y] = px(e); ring(x, y, cw * .15, '#ffd96b', 6, .28); spray(x, y, 12, ['#ffe9a8', '#c9a86a'], 120); SFX.play('hit'); quake(2.5); }
      else if (e.k === 'atk') { const u = e.u, [x, y] = px(e.e), p = pos(u.i); if (u.c === 'arc') arrows.push({ x0: p[0], y0: p[1] - 40, x, y, t: 0, d: .13, c: u.k === 'herb' ? '#9ae07a' : u.k === 'flame' ? '#ff8a3c' : u.k === 'string' ? '#ff9ccb' : '#fff3cf' }); else if (u.c === 'cav') { arrows.push({ x0: p[0], y0: p[1] - 30, x, y, t: 0, d: .16, c: '#9fe0ff', w: 7 }); } else { ring(x, y, 34, '#ffe0a0', 8, .2); } const s = u.el?.firstElementChild; if (s && !calm) s.animate([{ transform: 'none' }, { transform: `translate(${(x - p[0]) * .06}px,-9px) scale(1.06)` }, { transform: 'none' }], 170); }
      else if (e.k === 'hit') { const el = e.e.el; if (el && !calm && e.by !== 'burn') { e.e.fl = .09; } if (hits++ < 5 && (e.by === 'ult' || e.by === 'oil')) { const [x, y] = px(e.e); num(x + (Math.random() - .5) * 20, y - 26, X.fmt(e.v), '#ffe07a', 20); } }
      else if (e.k === 'die') { const [x, y] = px(e.e), el = e.e.el; spray(x, y - 12, e.e.K.boss ? 40 : 8, ['#fff', '#d9c9ff', '#8fb0a0'], e.e.K.boss ? 260 : 120); if (el) { e.e.el = null; if (calm) el.remove(); else { const dx = (Math.random() - .5) * 90; el.animate([{ transform: el.style.transform, opacity: 1 }, { transform: `${el.style.transform} translate(${dx}px,-70px) rotate(${dx * 3}deg) scale(.6)`, opacity: 0 }], { duration: 380, easing: 'ease-out' }).onfinish = () => el.remove(); } } SFX.play('die'); if (e.e.K.boss) { stopT(.7, .25); quake(9); buzz([30, 40, 60]); SFX.play('crit'); } if (e.c >= 3) combo(e.c); }
      else if (e.k === 'boom') { const [x, y] = px(e); ring(x, y, cw * .2, '#ff8a3c', 14, .4); ring(x, y, cw * .13, '#ffe27a', 20, .3); spray(x, y, 30, ['#ff8a3c', '#ffe27a', '#5a4a44'], 260); SFX.play('boom'); quake(9); stopT(.09); buzz(35); }
      else if (e.k === 'combo') { num(cw / 2, 130, '화살 +1', '#ffe07a', 22); stopT(.1); SFX.play('coin'); }
      else if (e.k === 'charge') { const [x, y] = px(e.e); num(x, y - 70, '막아!', '#ff8a6a', 24); SFX.play('foe'); }
      else if (e.k === 'cut') { const [x, y] = px(e.e); num(x, y - 74, '끊었다!', '#ffe07a', 28); ring(x, y - 20, 80, '#ffe27a', 12, .4); stopT(.16, .06); quake(6); buzz([20, 30, 20]); SFX.play('crit'); }
      else if (e.k === 'throw') { const [x, y] = px(e.e); arrows.push({ x0: x, y0: y - 60, x: cw / 2 + (x - cw / 2) * .5, y: wallY + 30, t: 0, d: .25, c: '#8f9296', w: 30, rock: 1 }); setTimeout(() => { if (!O) return; quake(12); buzz(70); SFX.play('boom'); red(); }, 240); }
      else if (e.k === 'bite') { const [x, y] = px(e.e); if (e.e.K.stop) arrows.push({ x0: x, y0: y - 16, x, y: wallY + 26, t: 0, d: .3, c: '#b8b4aa', w: 9, rock: 1 }); else { spray(x, wallY + 20, 3, '#b5afa2', 80); quake(1.2); } if (e.e.el && !calm) e.e.lunge = .16; if (Date.now() - seen > 420) { seen = Date.now(); SFX.play('hit'); } }
      else if (e.k === 'oil') { for (let i = 0; i < 16; i++) ring(cw * (i + .5) / 16, wallY - 10 - Math.random() * 40, 34, i % 2 ? '#ff7a2c' : '#ffc84a', 14, .5); spray(cw / 2, wallY, 0, ''); for (let i = 0; i < 9; i++) spray(cw * (i + .5) / 9, wallY - 10, 6, ['#ff7a2c', '#ffc84a', '#ffe27a'], 190); SFX.play('oil'); quake(8); stopT(.1); buzz(45); }
      else if (e.k === 'ult') { const u = e.u, p = pos(u.i), k = u.u.k; ring(p[0], p[1] - 30, 70, '#fff3c0', 9, .4); spray(p[0], p[1] - 30, 14, ['#ffe27a', '#fff'], 190); banner(u.tier > 2 && u.evo ? u.evo.n : u.u.n, ART.hero(u.id, 1, u.tier)); SFX.play(k === 'heal' || k === 'shield' || k === 'rally' ? k : k === 'taunt' ? 'gong' : k === 'dusk' ? 'dusk' : 'ult'); quake(4); const h = u.el; if (h) { h.classList.add('fs'); setTimeout(() => h.classList.remove('fs'), 900); } }
      else if (e.k === 'mend') { num(cw / 2, wallY + 10, '성벽 수리', '#a8f08e', 22); }
    }
  }
  function banner(t, a = '') { const e = document.createElement('div'); e.className = 'bn2'; e.innerHTML = `${a}<b>${t}</b>`; $('#sg').append(e); setTimeout(() => e.remove(), 1000); }
  function combo(c) { const e = $('#cmb'); e.innerHTML = `<b>${c}</b> 연속`; e.className = c >= 10 ? 'on hi' : 'on'; if (!calm) e.animate([{ transform: 'translateX(-50%) scale(1.5)' }, { transform: 'translateX(-50%) scale(1)' }], 140); clearTimeout(e.t); e.t = setTimeout(() => e.className = '', 900); SFX.play('c' + Math.min(6, Math.floor(c / 2))); }
  function red() { const e = document.createElement('div'); e.className = 'rd'; $('#sg').append(e); setTimeout(() => e.remove(), 350); }

  function loop(t) {
    if (!O) return; raf = requestAnimationFrame(loop); const real = Math.min(.05, (t - last) / 1000); last = t; if (hid) return;
    let dt = real; if (slowT > 0) { slowT -= real; dt *= slowK; } if (!O.over) { let a = dt; while (a > 1e-6 && !O.over) { const q = Math.min(.034, a); a -= q; show(O.step(q)); } }
    draw(real, dt); if (O.over && !O.end) { O.end = 1; SFX.play(O.win ? 'win' : 'lose'); if (O.win) $('#war').classList.add('fj'); else { quake(14); red(); } setTimeout(finish, O.win ? 1100 : 900); }
  }
  function draw(real, dt) {
    const box = $('#ens');
    for (const e of O.es) {
      if (!e.el) { const d = document.createElement('div'); d.className = 'en ' + e.k; d.innerHTML = foe(e.k); box.append(d); e.el = d; }
      const [x, y] = px(e), hop = e.st > 0 || e.y >= (e.K.stop || 95) ? 0 : Math.abs(Math.sin(O.t * (e.K.boss ? 4 : 8) + e.wob)) * (e.K.boss ? 3 : 6); if (e.lunge > 0) e.lunge -= real;
      e.el.style.transform = `translate(${x.toFixed(1)}px,${(y - hop + (e.lunge > 0 ? 9 : 0)).toFixed(1)}px)${x > cw / 2 ? ' scaleX(-1)' : ''}`; e.el.style.zIndex = Math.round(e.y);
      if (e.fl > 0) { e.fl -= real; e.el.classList.toggle('wh', e.fl > 0); } const c = (e.st > 0 ? 1 : 0) + (e.sl > 0 ? 2 : 0) + (e.ch > 0 ? 4 : 0) + (e.bn > 0 ? 8 : 0); if (c !== e.cl) { e.cl = c; e.el.classList.toggle('st', !!(c & 1)); e.el.classList.toggle('sl', !!(c & 2)); e.el.classList.toggle('chg', !!(c & 4)); e.el.classList.toggle('bn', !!(c & 8)); }
    }
    O.hs.forEach(u => { if (!u?.el) return; const b = u.el.querySelector('.bar i'); b.style.width = u.rage + '%'; u.el.classList.toggle('rdy', u.rage >= 100); u.el.classList.toggle('pw', u.up > 0); });
    const r = Math.max(0, O.hp / O.max), hp = $('.whp'); hp.children[0].style.width = r * 100 + '%'; hp.children[0].style.background = r >= .7 ? '#8fdc7a' : r >= .35 ? '#f6cf5b' : '#ff6a4a'; hp.children[1].style.width = Math.min(1, O.sh / O.max) * 100 + '%'; hp.lastElementChild.textContent = `성벽 ${Math.ceil(r * 100)}%`;
    $('#war .prg i').style.width = O.kills / O.total * 100 + '%'; [...$('#sgb .rnb div').children].forEach((c, i) => { const v = Math.max(0, Math.min(1, O.rain - i)); c.firstElementChild.style.height = v * 100 + '%'; c.className = v >= 1 ? 'f' : ''; });
    const oil = $('#oil'); oil.firstElementChild.style.width = (1 - O.oilCd / SG.T.oilT) * 100 + '%'; oil.className = O.oilCd > 0 ? '' : 'rdy'; oil.lastElementChild.textContent = O.oilCd > 0 ? `${Math.ceil(O.oilCd)}초` : '지금 부을 수 있음';
    // 처음 하는 사람에게만 한 줄씩 알려 준다
    if (tips < 3) { tipT += real; const ok = tips === 0 ? O.es.length > 1 : tips === 1 ? O.hs.some(u => u && u.rage >= 100) && O.es.length : O.oilCd <= 0 && O.es.some(e => e.y > 78), b = $('#tipb'); if (ok && b.hidden) { b.innerHTML = HINT[tips]; b.hidden = false; tipT = 0; } else if (!b.hidden && tipT > 5) step1(tips); }
    if (shakeT > .2) { $('#sg').style.transform = `translate(${(Math.random() - .5) * shakeT}px,${(Math.random() - .5) * shakeT}px)`; shakeT *= .86; } else if (shakeT) { shakeT = 0; $('#sg').style.transform = ''; }
    cx.clearRect(0, 0, cw, ch); cx.lineCap = 'round';
    for (const e of O.es) { const [x, y] = px(e), s = e.K.boss ? e.K.king ? 62 : 46 : 20; if (e.hp < e.max) { const h = e.K.boss ? 7 : 4, Y = y - (e.K.king ? 118 : e.K.boss ? 88 : 48); cx.fillStyle = '#0008'; cx.fillRect(x - s, Y, s * 2, h); cx.fillStyle = '#ff6a4a'; cx.fillRect(x - s, Y, s * 2 * Math.max(0, e.hp / e.max), h); }
      if (e.ch > 0) { const q = e.ch / SG.T.chg; cx.strokeStyle = '#ff5a3a'; cx.lineWidth = 6; cx.beginPath(); cx.arc(x, y - 34, 34 + q * 60, 0, 7); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y - 34, 34, 0, 7); cx.stroke(); cx.fillStyle = '#8f9296'; cx.beginPath(); cx.arc(x, y - (e.K.king ? 130 : 98), 20, 0, 7); cx.fill(); } }
    arrows = arrows.filter(a => (a.t += dt) < a.d); for (const a of arrows) { if (a.t < 0) continue; const q = a.t / a.d; if (a.rain) { const y = a.y - (1 - q) * 230, x = a.x - (1 - q) * 60; cx.strokeStyle = '#ffe9a8'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x - 7, y - 26); cx.lineTo(x, y); cx.stroke(); continue; }
      const x = a.x0 + (a.x - a.x0) * q, y = a.y0 + (a.y - a.y0) * q - (a.rock ? Math.sin(q * 3.14) * 50 : 0); if (a.rock) { cx.fillStyle = a.c; cx.beginPath(); cx.arc(x, y, a.w / 2, 0, 7); cx.fill(); } else { const l = Math.hypot(a.x - a.x0, a.y - a.y0) || 1; cx.strokeStyle = a.c; cx.lineWidth = a.w || 4; cx.beginPath(); cx.moveTo(x - (a.x - a.x0) / l * 24, y - (a.y - a.y0) / l * 24); cx.lineTo(x, y); cx.stroke(); } }
    rings = rings.filter(a => (a.t += dt) < a.d); for (const a of rings) { const q = a.t / a.d; cx.globalAlpha = 1 - q; cx.strokeStyle = a.c; cx.lineWidth = a.w * (1 - q) + 1; cx.beginPath(); cx.ellipse(a.x, a.y, a.r * (.3 + .7 * q), a.r * (.3 + .7 * q) * .8, 0, 0, 7); cx.stroke(); }
    P = P.filter(a => (a.t -= dt) > 0); for (const a of P) { a.vy += a.g * dt; a.x += a.vx * dt; a.y += a.vy * dt; cx.globalAlpha = Math.min(1, a.t * 3); cx.fillStyle = a.c; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 7); cx.fill(); }
    nums = nums.filter(a => (a.a -= real * 1.3) > 0); cx.textAlign = 'center'; cx.lineJoin = 'round'; for (const a of nums) { a.y -= real * 34; cx.globalAlpha = Math.min(1, a.a * 2.2); cx.font = `400 ${a.s}px "Black Han Sans",sans-serif`; const X1 = Math.max(40, Math.min(cw - 40, a.x)); cx.strokeStyle = '#0009'; cx.lineWidth = 4; cx.strokeText(a.t, X1, a.y); cx.fillStyle = a.c; cx.fillText(a.t, X1, a.y); } cx.globalAlpha = 1;
  }
  function pause(on = true) { if (!O || O.over || hid === on) return; hid = on; last = performance.now(); if (on) dlg(`<h2>잠깐 멈춤</h2><p style="margin:8px 0">성벽 ${Math.ceil(O.hp / O.max * 100)}%, 물리친 도깨비 ${O.kills}마리</p><button class="btn alt" style="width:100%;margin-bottom:8px" data-a="w-vib">진동 ${W().vib === false ? '꺼짐' : '켜짐'}</button><div class="two"><button class="btn alt" data-a="w-quit">그만두기</button><button class="btn" data-a="w-resume">계속하기</button></div>`); else close(); }
  function finish() {
    if (!O) return; const S = X.S, o = O, r = SG.done(W(), o), its = []; if (o.win) { X.gain(r.w); for (let i = 0; i < r.g; i++) its.push(G0.drop(S, 3)); } X.save(); X.touch();
    const us = o.hs.filter(Boolean).sort((a, b) => b.dmg - a.dmg), mx = Math.max(1, ...us.map(u => u.dmg)), last10 = o.n === 10;
    dlg(`<h2${o.win ? ' class="won"' : ''}>${o.win ? last10 ? '열 번의 밤을 모두 지켰습니다' : `${o.n}번째 밤을 지켰습니다` : '성벽이 무너졌습니다'}</h2>${o.win ? `<div class="bs3">${st3(o.stars)}</div>` : ''}<p style="margin:6px 0">${o.win ? `남은 성벽 ${Math.ceil(o.hp / o.max * 100)}%, ` : ''}물리친 도깨비 ${o.kills}마리, 최고 ${o.best}연속</p>${Object.keys(r.w).length ? `<div class="rew">${list(r.w)}</div>` : ''}${items(its)}${o.win ? '' : `<p style="color:var(--sub);margin-bottom:8px">${o.es.some(e => e.K.boss) ? '큰 도깨비가 바위를 들어 올릴 때 화살비를 아껴 두었다가 맞혀 보세요.' : o.es.some(e => e.k === 'pot') ? '솥 쓴 도깨비에게는 기름과 필살기를 쓰세요.' : o.es.some(e => e.k === 'rock') ? '돌팔매 도깨비는 멀리 서 있습니다. 화살비로 먼저 잡으세요.' : '도깨비가 뭉쳤을 때 화살비를 쏘고, 기력이 찬 영웅을 바로바로 누르세요.'}</p>`}<p class="note">입힌 피해</p>${us.map(u => `<div class="dmr"><span>${u.n}</span><div class="bar"><i style="width:${u.dmg / mx * 100}%"></i></div><b class="num">${X.fmt(u.dmg)}</b></div>`).join('')}
    <div class="two" style="margin-top:12px"><button class="btn alt" data-a="w-out">돌아가기</button>${o.win && !last10 ? '<button class="btn" data-a="w-next">다음 밤</button>' : '<button class="btn" data-a="w-again">다시 막기</button>'}</div>`);
  }
  function quit() { cancelAnimationFrame(raf); O = null; $('#war').classList.remove('siege', 'fj'); X.leave(); sel = null; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('resize', () => { if (O) size(); });
  const act = {
    'w-night'(d) { init(); if (+d.n > cleared() + 1) return toast(`${cleared() + 1}번째 밤을 먼저 지켜야 합니다`); pickN = +d.n; }, 'w-auto'() { W().team = auto(); sel = null; toast('병종에 맞춰 세웠습니다'); },
    'w-slot'(d) { const t = team(), i = +d.i; if (!sel) sel = { i }; else if (sel.id) { t[i] = sel.id; sel = null; } else { const a = t[sel.i]; t[sel.i] = t[i]; t[i] = a; sel = null; } },
    'w-pick'(d) { const t = team(); if (sel && sel.i != null) { t[sel.i] = d.id; sel = null; } else sel = sel?.id === d.id ? null : { id: d.id }; },
    'w-go'() { begin(nowN()); }, 'w-oil'() { if (O && !hid && O.doOil()) step1(2); }, 'w-pause'() { pause(); }, 'w-resume'() { pause(false); }, 'w-vib'() { W().vib = W().vib === false; X.save(); hid = false; pause(); buzz(30); },
    'w-quit'() { close(); quit(); }, 'w-out'() { close(); pickN = 0; quit(); }, 'w-again'() { const n = O.n; close(); quit(); begin(n); }, 'w-next'() { const n = O.n + 1; close(); quit(); pickN = n; }, 'to-wall'() { close(); X.toWall(); },
  };
  const news = () => { if (!open()) return false; dlg(`<h2>성벽 방어전이 열렸어요</h2><div class="nwf">${foe('boar')}${foe('keg')}${foe('big')}</div><div class="news" style="text-align:left"><p>밤마다 몰려오는 도깨비를 <b>손으로 직접</b> 막습니다. 한 판에 1분 남짓입니다.</p><p>들판을 누르면 화살비, 단추를 누르면 끓는 기름, 빛나는 영웅을 누르면 필살기입니다. 영웅을 끌면 자리를 바꿉니다.</p><p>아직 시험판이라 열 밤까지 있습니다.</p></div><div class="two"><button class="btn alt" data-a="close">나중에</button><button class="btn" data-a="to-wall">해 보기</button></div>`); return true; };
  return { view, act, news, open, left: () => { init(); return cleared() < 10; }, get on() { return !!O; }, get o() { return O; } };
};
