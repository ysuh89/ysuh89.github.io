// 소리: 파일 없이 브라우저가 직접 만든다. 가락은 가야금처럼 뜯는 소리(카플러스-스트롱)와 북, 음계는 오음계만 쓴다
const SFX = (() => {
  let ctx, out, on = true; const last = {}, bufs = {};
  const N = { D3: 146.83, G3: 196, A3: 220, D4: 293.66, E4: 329.63, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880, D6: 1174.66 };
  function ready() {                                                  // 첫 터치 뒤에만 소리를 낼 수 있다
    if (!on) return false;
    try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .5; out.connect(c); c.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return true; } catch { return false; }
  }
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function pluck(n, at = 0, v = .5, len = 1.3) {
    const f = N[n], k = n + len; if (!bufs[k]) { const sr = ctx.sampleRate, L = sr * len | 0, p = Math.round(sr / f), b = ctx.createBuffer(1, L, sr), d = b.getChannelData(0), r = Float32Array.from({ length: p }, () => Math.random() * 2 - 1); for (let i = 0; i < L; i++) { const j = i % p, y = r[j]; d[i] = y * (1 - i / L); r[j] = (y + r[(j + 1) % p]) * .4985; } bufs[k] = b; }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[k]; g.gain.value = v; s.connect(g).connect(out); s.start(ctx.currentTime + at);
  }
  function drum(at = 0, v = .8, f = 120, d = .28) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .4, t + d); env(g, t, .004, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); noise(at, v * .25, 900, .05); }
  function noise(at = 0, v = .3, f = 1500, d = .1, type = 'bandpass', to) {
    if (!bufs.n) { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; bufs.n = b; }
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bufs.n; q.type = type; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .005, v, d); s.connect(q).connect(g).connect(out); s.start(t, Math.random() * .5, d + .1);
  }
  function tone(f, at = 0, v = .2, d = .3, type = 'sine', to) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, .01, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); }
  const run = (l, gap, v = .5) => l.split(' ').forEach((n, i) => pluck(n, i * gap, v));
  const S = {
    hit: () => { noise(0, .22, 700, .07); drum(0, .22, 150, .09); }, arrow: () => noise(0, .13, 3200, .09, 'bandpass', 1200), crit: () => { drum(0, .7, 170, .16); noise(0, .4, 2200, .12); },
    ult: () => { drum(0, .8, 110, .3); noise(0, .3, 500, .35, 'bandpass', 3000); pluck('D5', .02, .4, .8); }, foe: () => { drum(0, .6, 80, .35); tone(150, 0, .12, .3, 'sawtooth', 70); },
    heal: () => run('G4 B4 D5', .06, .35), shield: () => { tone(520, 0, .14, .35, 'triangle', 780); pluck('A4', 0, .35, .8); }, rally: () => { drum(0, .7, 130); drum(.12, .8, 130); run('D4 A4 D5', .07, .4); }, fury: () => { [0, .14, .28].forEach(t => drum(t, .9, 90)); tone(90, 0, .2, .7, 'sawtooth', 60); },
    rain: () => { noise(0, .16, 3600, .3, 'bandpass', 900); for (let i = 0; i < 4; i++) noise(.2 + i * .035, .16, 2600 - i * 300, .05); }, oil: () => { noise(0, .5, 300, .8, 'lowpass', 1800); drum(0, .9, 90, .5); noise(.1, .22, 5000, .7, 'highpass'); }, boom: () => { drum(0, 1, 70, .5); noise(0, .55, 900, .4, 'lowpass', 120); noise(0, .3, 2500, .12); },
    c1: () => pluck('D5', 0, .3, .4), c2: () => pluck('E5', 0, .33, .4), c3: () => pluck('G5', 0, .36, .4), c4: () => pluck('A5', 0, .4, .5), c5: () => pluck('D6', 0, .42, .5), c6: () => { pluck('D6', 0, .42, .6); pluck('A5', .04, .3, .5); },
    dusk: () => { run('D5 A4 G4 E4 D4', .09, .5); pluck('D4', .5, .45, 2); tone(294, .1, .08, 1.2, 'sine', 220); },
    gong: () => { [196, 233, 294, 415].forEach((f, i) => tone(f, 0, .16 - i * .025, 1.6, 'triangle', f * .97)); drum(0, .7, 100, .3); noise(0, .15, 1200, .5); },
    die: () => { tone(320, 0, .15, .3, 'triangle', 90); noise(.03, .15, 500, .2); }, boss: () => { [0, .3, .6, .75, .9].forEach((t, i) => drum(t, .7 + i * .07, 75, .4)); tone(73, .9, .25, .9, 'sawtooth', 55); },
    win: () => { run('D4 G4 A4 D5 E5 G5', .1, .55); pluck('D5', .72, .6, 2); pluck('A4', .72, .45, 2); pluck('D4', .72, .5, 2); drum(.72, .8, 110); }, lose: () => { run('A4 G4 E4 D4', .2, .45); drum(.8, .5, 70, .5); },
    gate: () => { tone(70, 0, .3, 1, 'sawtooth', 48); noise(0, .16, 220, .95, 'lowpass'); drum(.95, .9, 90, .4); }, deal: () => noise(0, .12, 2600, .05), flip: () => { noise(0, .17, 1800, .07, 'bandpass', 3600); pluck('D4', .04, .3, .7); },
    sr: () => { noise(0, .17, 1800, .07); run('A4 D5 A5', .06, .42); }, ssr: () => { drum(0, 1, 90, .5); run('D4 G4 A4 D5 E5 G5 A5 D6', .07, .5); ['D4', 'A4', 'D5', 'G5'].forEach(n => pluck(n, .62, .5, 2.4)); drum(.62, .9, 110, .4); noise(.6, .12, 6000, .9, 'highpass'); },
    up: () => run('D5 G5', .07, .35), done: () => run('G4 D5 G5', .09, .4), coin: () => run('A5 D6', .05, .3),
  };
  const GAP = { hit: 70, arrow: 90, crit: 80, die: 80, heal: 200, shield: 200, foe: 120, ult: 90, rally: 300, gong: 400, rain: 60, oil: 300, boom: 90, dusk: 400, deal: 40 };   // 한꺼번에 울려 시끄러워지지 않게
  const play = k => { const t = performance.now(); if (t - (last[k] || -1e9) < (GAP[k] || 0) || !ready()) return; last[k] = t; try { S[k]?.(); } catch {} };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { play, names: Object.keys(S), set: v => { on = v; if (!v && ctx) ctx.suspend(); } };
})();
