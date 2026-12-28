// 성벽 방어전 규칙(화면 없음). 들판은 가로 0~100, 세로 0(숲)~100(성벽). 화면 코드는 wall.js
const SG = (() => {
  const X = [10, 30, 50, 70, 90];                                       // 성벽 위 다섯 자리
  // 적: hp·dm은 기준 영웅의 공격력·체력에 대한 배수, sp는 1초에 움직이는 거리
  const KIND = {
    imp:  { n: '방망이 도깨비', c: 'inf', hp: 3.4, dm: .032, sp: 7.2, r: 4 },
    boar: { n: '멧돼지 도깨비', c: 'cav', hp: 2.7, dm: .04, sp: 13, r: 4, d: '빠르게 달려옵니다.' },
    rock: { n: '돌팔매 도깨비', c: 'arc', hp: 3, dm: .05, sp: 6.5, r: 4, stop: 58, d: '멀리 서서 성벽에 돌을 던집니다. 궁병이나 화살비로 잡으세요.' },
    keg:  { n: '화약통 도깨비', c: 'inf', hp: 1.5, dm: .3, sp: 8, r: 4, d: '쓰러지면 터져서 옆의 도깨비까지 날립니다. 성벽에 닿기 전에 터뜨리세요.' },
    pot:  { n: '솥 쓴 도깨비', c: 'inf', hp: 6.5, dm: .045, sp: 5.6, r: 4.5, d: '화살비가 거의 안 통합니다. 기름이나 필살기를 쓰세요.' },
    big:  { n: '큰 도깨비', c: 'inf', hp: 34, dm: .1, sp: 3.6, r: 8, boss: 1, cast: 8, th: .26, d: '바위를 들어 올릴 때 화살비를 맞히면 끊깁니다.' },
    king: { n: '도깨비 대왕', c: 'inf', hp: 105, dm: .14, sp: 2.3, r: 10, boss: 1, king: 1, cast: 7, th: .3, d: '바위를 던지고 졸개를 부릅니다. 들어 올리는 순간을 노리세요.' },
  };
  // 밤마다 오는 무리: [몇 초에, 누가, 몇 명, 어디로(L 왼쪽 C 가운데 R 오른쪽 A 여기저기), 나오는 간격]
  const NIGHTS = [
    ['첫 봉화', [[1, 'imp', 5, 'C', .9], [10, 'imp', 6, 'L', .7], [19, 'imp', 6, 'R', .7], [30, 'imp', 12, 'A', .55]]],
    ['멧돼지 떼', [[1, 'imp', 6, 'A', .8], [9, 'boar', 5, 'L', .6], [18, 'boar', 5, 'R', .6], [27, 'imp', 8, 'C', .5], [35, 'boar', 9, 'A', .5]]],
    ['화약 냄새', [[1, 'imp', 6, 'C', .5], [4, 'keg', 1, 'C', 1], [12, 'imp', 7, 'L', .35], [14, 'keg', 1, 'L', 1], [22, 'imp', 7, 'R', .35], [24, 'keg', 1, 'R', 1], [33, 'imp', 12, 'A', .4], [35, 'keg', 3, 'A', 1.6]]],
    ['돌팔매 언덕', [[1, 'rock', 3, 'A', 1], [8, 'imp', 8, 'C', .5], [17, 'rock', 4, 'L', .6], [21, 'boar', 6, 'R', .5], [31, 'rock', 4, 'R', .6], [34, 'imp', 10, 'A', .45], [39, 'keg', 2, 'C', 1.5]]],
    ['큰 도깨비', [[1, 'imp', 7, 'A', .6], [9, 'boar', 6, 'A', .5], [18, 'big', 1, 'C', 1], [24, 'imp', 6, 'L', .5], [32, 'imp', 6, 'R', .5], [38, 'keg', 2, 'C', 2], [44, 'boar', 6, 'A', .5]]],
    ['솥단지 행렬', [[1, 'pot', 3, 'C', 1.2], [10, 'imp', 8, 'L', .4], [12, 'pot', 2, 'R', 1.2], [22, 'boar', 8, 'A', .4], [30, 'pot', 4, 'A', .9], [36, 'rock', 4, 'A', .7], [42, 'imp', 9, 'C', .4]]],
    ['양쪽에서', [[1, 'boar', 6, 'L', .4], [7, 'boar', 6, 'R', .4], [15, 'imp', 9, 'L', .3], [16, 'keg', 1, 'L', 1], [23, 'imp', 9, 'R', .3], [24, 'keg', 1, 'R', 1], [32, 'pot', 3, 'L', .8], [34, 'pot', 3, 'R', .8], [42, 'boar', 12, 'A', .3]]],
    ['불꽃놀이', [[1, 'imp', 12, 'C', .25], [3, 'keg', 2, 'C', 1.2], [12, 'rock', 5, 'A', .5], [18, 'imp', 12, 'L', .25], [20, 'keg', 2, 'L', 1.2], [29, 'imp', 12, 'R', .25], [31, 'keg', 2, 'R', 1.2], [41, 'pot', 4, 'A', .6], [44, 'keg', 4, 'A', .9]]],
    ['두 거인', [[1, 'boar', 8, 'A', .4], [9, 'big', 1, 'L', 1], [15, 'imp', 9, 'R', .35], [23, 'rock', 4, 'C', .5], [28, 'big', 1, 'R', 1], [35, 'imp', 9, 'L', .35], [41, 'keg', 3, 'A', 1], [47, 'boar', 8, 'A', .35]]],
    ['도깨비 대왕', [[1, 'imp', 9, 'A', .4], [8, 'boar', 7, 'A', .4], [15, 'king', 1, 'C', 1], [23, 'pot', 3, 'L', .8], [31, 'keg', 2, 'C', 1.5], [36, 'imp', 10, 'R', .3], [45, 'rock', 5, 'A', .5], [52, 'boar', 9, 'A', .35]]],
  ];
  const T = { D: [1.2, 1.6, 2.1, 2.6, 2.9, 3, 3.7, 4.3, 2.9, 2.3], rainMax: 3, rainT: 3.6, rain: 1.7, rainR: 13, oil: 4.5, oilT: 20, oilY: 74, boom: 6, boomR: 17, wall: .8, chg: 2.3, arc: .8, cav: 1.7, inf: 3.3 };
  const diff = n => T.D[n - 1];                                         // 밤마다 적의 세기. 봇으로 맞춘 값
  const REW = [{ token: 1 }, { soul: 2 }, { g: 3 }];                    // 별 하나, 둘, 셋을 처음 얻을 때
  const BEATS = { inf: 'cav', cav: 'arc', arc: 'inf' };
  const REACH = { arc: [24, 100], cav: [40, 27], inf: [58, 21] }, OUT = 11;   // OUT: 숲에서 나온 뒤부터 맞는다        // [여기부터 닿는다, 좌우로 닿는 거리]
  const place = us => {                                                 // 알아서 세우기: 보병은 가운데, 기병은 그 옆, 궁병은 바깥
    const o = Array(5).fill(null), P = { inf: [2, 1, 3, 0, 4], cav: [1, 3, 2, 0, 4], arc: [0, 4, 1, 3, 2] };
    for (const c of ['inf', 'cav', 'arc']) for (const u of us.filter(u => u.c === c)) o[P[c].find(i => !o[i])] = u; return o;
  };
  // us: 다섯 자리의 영웅(빈자리는 null), p: 기준 전투력, n: 몇 번째 밤
  function make(us, n, p, rnd = Math.random) {
    const s = p / 5 / 289 * diff(n), ra = 62 * s, rh = 660 * s, [name, waves] = NIGHTS[n - 1];
    const hs = us.map((u, i) => u && { ...u, i, x: X[i], cd: .3 + rnd() * .5, rage: 25, up: 0, dmg: 0 }), A = hs.filter(Boolean).reduce((a, u) => a + u.atk, 0) / 5;
    const max = hs.reduce((a, u) => a + (u ? u.hp : 0), 0) * T.wall, q = [];
    waves.forEach(([t, k, m, l, g], w) => { for (let i = 0; i < m; i++) q.push({ t: t + 1.5 + i * g, k, x: l === 'L' ? 9 + rnd() * 24 : l === 'R' ? 67 + rnd() * 24 : l === 'C' ? 38 + rnd() * 24 : 8 + rnd() * 84, w }); });
    q.sort((a, b) => a.t - b.t);
    const o = { n, name, t: 0, hs, es: [], hp: max, max, sh: 0, rain: T.rainMax, oilCd: 6, fire: 0, over: false, win: false, kills: 0, total: q.length, best: 0, waves, A }; let ev = [], id = 0, wi = 0, drops = [], cmb = 0, cmbT = 0;
    const spawn = (k, x, y = -4) => { const K = KIND[k]; o.es.push({ id: ++id, k, K, x, y, hp: K.hp * ra, max: K.hp * ra, cd: .6, st: 0, kb: 0, sl: 0, bn: 0, ch: 0, cc: K.cast || 0, wob: rnd() * 6 }); };
    const near = (x, y, r) => o.es.filter(e => e.hp > 0 && e.y >= OUT && Math.hypot(e.x - x, (e.y - y) * 1.15) <= r + e.K.r);
    const wallHit = v => { const a = Math.min(o.sh, v); o.sh -= a; o.hp -= v - a; };
    function kill(e, by) {
      e.hp = 0; o.kills++; cmb = cmbT > 0 ? cmb + 1 : 1; cmbT = 1; o.best = Math.max(o.best, cmb); ev.push({ k: 'die', e, by, c: cmb });
      if (e.k === 'keg') { ev.push({ k: 'boom', x: e.x, y: e.y }); for (const b of near(e.x, e.y, T.boomR)) hurt(b, T.boom * ra * (b.K.boss ? .8 : 1), 'boom', 7); if (e.y > 86) wallHit(e.K.dm * rh * .5); }
      if (cmb === 5 || cmb === 10 || cmb === 15) { o.rain = Math.min(T.rainMax, o.rain + 1); ev.push({ k: 'combo', c: cmb }); }
    }
    function hurt(e, v, by, kb = 0) {
      if (e.hp <= 0) return; if (by === 'rain' && e.k === 'pot') { v *= .15; kb = 0; }
      e.hp -= v; if (kb && !e.K.boss) e.kb = Math.max(e.kb, kb); ev.push({ k: 'hit', e, v, by });
      if (e.ch > 0 && (by === 'rain' || by === 'ult')) { e.ch = 0; e.cc = e.K.cast; e.st = 2.6; ev.push({ k: 'cut', e }); }
      if (e.hp <= 0) kill(e, by);
    }
    function shot(u, e, m, by = 'hero') {
      const g = u.gx || {}, adv = BEATS[u.c] === e.K.c ? 1.3 + (g.adv || 0) : BEATS[e.K.c] === u.c ? .8 : 1, cr = rnd() < .12 + (g.crit || 0), v = u.atk * m * adv * (cr ? 1.5 : 1) * (.92 + rnd() * .16) * (u.up > 0 ? 1.35 : 1) * (e.sl > 0 ? 1.05 : 1); u.dmg += v; hurt(e, v, by, by === 'ult' ? 5 : u.c === 'inf' ? 1.5 : 0); if (g.ls) o.hp = Math.min(o.max, o.hp + v * g.ls * .15); return v;
    }
    o.reach = (u, e) => { const [y, dx] = REACH[u.c]; return e.hp > 0 && e.y >= y && Math.abs(e.x - u.x) <= dx + e.K.r * .5; };
    function strike(u) {
      const l = o.es.filter(e => o.reach(u, e)); if (!l.length) return false;
      l.sort((a, b) => (b.y - Math.abs(b.x - u.x) * .35) - (a.y - Math.abs(a.x - u.x) * .35)); const e = l[0]; ev.push({ k: 'atk', u, e });
      if (u.k === 'triple') l.slice(0, 3).forEach((b, i) => shot(u, b, (i ? .36 : .5) * T.arc));
      else if (u.c === 'inf') { shot(u, e, T.inf); near(e.x, e.y, u.k === 'gong' ? 14 : 10).filter(b => b !== e).forEach(b => shot(u, b, u.k === 'cleave' || u.k === 'gong' ? 1 : .7)); if (u.k === 'smash' && !e.K.boss && rnd() < .25) e.st = Math.max(e.st, .8); }
      else if (u.c === 'cav') { shot(u, e, T.cav); const b = l.find(b => b !== e && Math.abs(b.x - e.x) < 10); if (b) shot(u, b, .55); }
      else shot(u, e, T.arc);
      if (u.k === 'flame') { e.bn = 3; e.bv = u.atk * .15; } if (u.k === 'string') e.sl = Math.max(e.sl, 2); if (u.k === 'herb') o.hp = Math.min(o.max, o.hp + u.atk * .25);
      return true;
    }
    // 들판을 누르면 화살비, 단추를 누르면 기름, 기력이 찬 영웅을 누르면 필살기
    o.doRain = (x, y) => { if (o.over || o.rain < 1) return false; o.rain--; drops.push({ x, y, t: .38 }); ev.push({ k: 'rain', x, y }); return true; };
    o.doOil = () => { if (o.over || o.oilCd > 0) return false; o.oilCd = T.oilT; o.fire = 3; ev.push({ k: 'oil' }); for (const e of [...o.es]) if (e.y > T.oilY && e.hp > 0) { hurt(e, T.oil * A, 'oil', 15); e.bn = 3; e.bv = A * .5; } return true; };
    o.cast = i => {
      const u = hs[i]; if (!u || o.over || u.rage < 100) return false; const l = o.es.filter(e => e.hp > 0 && e.y >= OUT), k = u.u.k, m = u.u.m * (u.tier > 1 ? 1.15 : 1) * (u.tier > 2 && u.evo ? 1.2 : 1), one = () => l.find(e => e.ch > 0) || [...l].sort((a, b) => b.hp - a.hp || b.y - a.y)[0];
      const help = k === 'heal' || k === 'shield' || k === 'rally'; if (!help && !l.length) return false; u.rage = 0; ev.push({ k: 'ult', u });
      if (k === 'heal') { o.hp = Math.min(o.max, o.hp + o.max * .22); ev.push({ k: 'mend' }); } else if (k === 'shield') { o.sh = Math.max(o.sh, o.max * .28); ev.push({ k: 'mend' }); }
      else if (k === 'rally') hs.forEach(h => { if (h) h.up = 6; });
      else if (k === 'row' || k === 'dawn') { const f = l.filter(e => e.y > 45 && Math.abs(e.x - u.x) < 38); (f.length ? f : l.slice(0, 3)).forEach(e => shot(u, e, m, 'ult')); if (k === 'dawn') o.sh = Math.max(o.sh, o.max * .08); }
      else if (k === 'all' || k === 'dusk') l.forEach(e => { shot(u, e, m * .85, 'ult'); if (k === 'dusk') e.sl = 5; });
      else if (k === 'taunt') { l.filter(e => e.y > 40).forEach(e => { if (!e.K.boss) { e.kb = 20; e.st = Math.max(e.st, 1.2); } else if (e.ch > 0) hurt(e, 1, 'ult'); }); o.sh = Math.max(o.sh, o.max * .08); }
      else if (k === 'stun') { const e = l.find(e => e.ch > 0) || [...l].sort((a, b) => b.y - a.y)[0]; near(e.x, e.y, 17).forEach(b => { shot(u, b, m, 'ult'); b.st = Math.max(b.st, b.K.boss ? 1.5 : 2.5); }); }
      else { const e = one(), v = shot(u, e, m * 1.9, 'ult'); near(e.x, e.y, 8).filter(b => b !== e).forEach(b => shot(u, b, m * .7, 'ult')); if (k === 'drain') o.hp = Math.min(o.max, o.hp + v * .25); if (k === 'steal') hs.forEach(h => { if (h && h !== u) h.rage = Math.min(100, h.rage + 15); }); }
      return true;
    };
    o.swap = (i, j) => { if (i === j || o.over) return; const a = hs[i], b = hs[j]; hs[i] = b; hs[j] = a; for (const [h, k] of [[b, i], [a, j]]) if (h) { h.i = k; h.x = X[k]; h.cd = Math.max(h.cd, .5); } ev.push({ k: 'swap' }); };
    o.step = dt => {
      const out = () => { const r = ev; ev = []; return r; }; if (o.over) return out(); o.t += dt;
      while (wi < waves.length && waves[wi][0] <= o.t) { ev.push({ k: 'warn', w: waves[wi], i: wi }); wi++; }
      while (q.length && q[0].t <= o.t) { const e = q.shift(); spawn(e.k, e.x); }
      o.rain = Math.min(T.rainMax, o.rain + dt / T.rainT); o.oilCd = Math.max(0, o.oilCd - dt); o.fire = Math.max(0, o.fire - dt); if (cmbT > 0) cmbT -= dt;
      for (const d of drops) if ((d.t -= dt) <= 0) { ev.push({ k: 'land', x: d.x, y: d.y }); near(d.x, d.y, T.rainR).forEach(e => hurt(e, T.rain * A, 'rain', 4)); } drops = drops.filter(d => d.t > 0);
      for (const u of hs) if (u) { u.up -= dt; u.rage = Math.min(100, u.rage + 2.6 * dt); u.cd -= dt; if (u.cd <= 0) { if (strike(u)) { u.cd = u.iv; u.rage = Math.min(100, u.rage + 7); } else u.cd = .08; } }
      for (const e of [...o.es]) {
        if (e.hp <= 0) continue; if (e.bn > 0) { e.bn -= dt; e.hp -= e.bv * dt; if (e.hp <= 0) { kill(e, 'burn'); continue; } }
        if (e.kb > 0) { const d = Math.min(e.kb, 60 * dt); e.kb -= d; e.y = Math.max(0, e.y - d); }
        if (e.sl > 0) e.sl -= dt; if (e.st > 0) { e.st -= dt; continue; }
        const v = e.sl > 0 ? .65 : 1, stop = e.K.stop || 96 - e.K.r * .4;
        if (e.K.boss && e.y > 12) { if (e.ch > 0) { e.ch -= dt; if (e.ch <= 0) { e.ch = 0; e.cc = e.K.cast; wallHit(e.K.th * rh * 5 * .32); ev.push({ k: 'throw', e }); if (e.K.king) for (let i = 0; i < 4; i++) { spawn('imp', 15 + rnd() * 70, e.y * .5); o.total++; } } continue; } if ((e.cc -= dt * v) <= 0) { e.ch = T.chg; ev.push({ k: 'charge', e }); continue; } }
        if (e.y < stop) { e.y += e.K.sp * v * dt; e.x += Math.sin(o.t * 1.6 + e.wob) * dt * 1.2; }
        else if (e.k === 'keg') { ev.push({ k: 'boom', x: e.x, y: e.y }); wallHit(e.K.dm * rh); e.hp = 0; o.kills++; ev.push({ k: 'die', e, by: 'self', c: 0 }); }
        else if ((e.cd -= dt * v) <= 0) { e.cd = e.K.stop ? 2.2 : 1; const g = hs.some(u => u && u.c === 'inf' && Math.abs(u.x - e.x) <= 21); wallHit(e.K.dm * rh * (e.K.stop ? 1.6 : g ? .4 : 1) * 5 * .32); ev.push({ k: 'bite', e }); }
      }
      o.es = o.es.filter(e => e.hp > 0);
      if (o.hp <= 0) { o.hp = 0; o.over = true; } else if (!q.length && !o.es.length) { o.over = o.win = true; const r = o.hp / o.max; o.stars = r >= .7 ? 3 : r >= .35 ? 2 : 1; }
      return out();
    };
    return o;
  }
  // 이긴 뒤: 처음 얻은 별만큼 보상
  function done(W, o) { const was = W.st[o.n] || 0, w = {}; let g = 0; if (!o.win) return { was, w, g }; for (let i = was; i < o.stars; i++) for (const k in REW[i]) if (k === 'g') g++; else w[k] = (w[k] || 0) + REW[i][k]; W.st[o.n] = Math.max(was, o.stars); return { was, w, g }; }
  return { X, KIND, NIGHTS, T, REW, REACH, diff, make, place, done };
})();
if (typeof module !== 'undefined') module.exports = SG;
