// 그림: 모든 캐릭터와 건물은 여기서 SVG로 직접 그린다. 빛은 왼쪽 위에서 온다.
const ART = (() => {
  const L = {
    dol:   { c: '#8a5a3c', t: '#e8c48a', hair: '#2b1d1a', hat: 'band', w: 'hammer' },
    baram: { c: '#2f7f8c', t: '#d8f0e6', hair: '#3a2a24', hat: 'jeon', w: 'spear', horse: '#a8683c' },
    cho:   { c: '#e08a2c', t: '#fff0c4', hair: '#251a1f', hat: 'braid', w: 'bow' },
    muso:  { c: '#56657a', t: '#c9d6e2', hair: '#222', hat: 'helm', w: 'shield' },
    maru:  { c: '#c9752a', t: '#2a1d16', hair: '#2a1d16', hat: 'tiger', w: 'spear', horse: '#3d3230' },
    sol:   { c: '#4b5a34', t: '#d9c68e', hair: '#1f1a18', hat: 'gat', w: 'bow' },
    yeon:  { c: '#7fb069', t: '#fdf6e0', hair: '#4a2c22', hat: 'bun', w: 'staff' },
    dan:   { c: '#c2321f', t: '#ffd36b', hair: '#1d1414', hat: 'pony', w: 'sword' },
    seori: { c: '#8fc7e0', t: '#ffffff', hair: '#e9eef5', hat: 'long', w: 'spear', horse: '#eef3f7' },
    hani:  { c: '#7a4fa3', t: '#ffd9ee', hair: '#2c1a3a', hat: 'crown', w: 'bow' },
  };
  L.byeol = { c: '#1f7a5c', t: '#fff4dc', hair: '#3a231c', hat: 'fur', w: 'flag', horse: '#9a6238' };
  const wpn = {
    flag: '<path d="M68 112 82 4" stroke="#6b4426" stroke-width="4.500" stroke-linecap="round"/><path d="M82 6q13-7 27 1l-5 31q-13-7-26-1z" fill="#d8301f"/><path d="M97 3q6 0 12 4l-5 31q-6-3-12-4z" fill="#000" opacity=".16"/><path d="m94 11 2.800 6 6.500.6-5 4.300 1.600 6.400-5.900-3.400-5.700 3.200 1.500-6.400-4.900-4.300 6.500-.5z" fill="#ffd96b"/><circle cx="82" cy="3" r="3.500" fill="#ffd96b"/>',
    hammer: '<path d="M72 104 80 44" stroke="#6b4426" stroke-width="5" stroke-linecap="round"/><rect x="62" y="28" width="36" height="21" rx="5" fill="#a9764a"/><path d="M62 42h36v2a5 5 0 0 1-5 5H67a5 5 0 0 1-5-5z" fill="#7d5231"/><path d="M69 28v21M91 28v21" stroke="#5a3a22" stroke-width="3"/>',
    spear: '<path d="M66 112 90 22" stroke="#6b4426" stroke-width="4" stroke-linecap="round"/><path d="m92 4 7 18-9 8-7-12z" fill="#e6eef2"/><path d="m92 4-2 26-7-12z" fill="#a9bac4"/><path d="M84 30q-9 5-6 15 5-7 11-8z" fill="#e2452b"/>',
    bow: '<path d="M74 36q28 27 4 66" fill="none" stroke="#7b4a28" stroke-width="5" stroke-linecap="round"/><path d="M74 36 66 70l12 32" fill="none" stroke="#fff6dd" stroke-width="1.5"/><path d="M58 70h38" stroke="#e9dfc4" stroke-width="2.5"/><path d="m94 65 8 5-8 5z" fill="#dfe8ec"/>',
    shield: '<path d="M62 60q17-9 34 0v22q0 18-17 26-17-8-17-26z" fill="#b8402c"/><path d="M79 55.500q9 0 17 4.500v22q0 18-17 26z" fill="#8e2d1f"/><path d="M62 60q17-9 34 0v22q0 18-17 26-17-8-17-26z" fill="none" stroke="#f0cf82" stroke-width="3"/><circle cx="79" cy="80" r="8" fill="#f0cf82"/><circle cx="79" cy="80" r="3.500" fill="#8e2d1f"/>',
    sword: '<path d="m73 88 17-62 8-6 0 10-18 60z" fill="#eef4f6"/><path d="m98 20 0 10-18 60-3-1z" fill="#a8b8c2"/><path d="m67 85 20 6" stroke="#f0cf82" stroke-width="5" stroke-linecap="round"/><path d="m75 90-3 12" stroke="#54301f" stroke-width="5" stroke-linecap="round"/>',
    staff: '<path d="M74 112 84 34" stroke="#7b5230" stroke-width="4.500" stroke-linecap="round"/><path d="M84 34q-12-4-9-15 9 2 9 15 3-16 14-15 0 13-14 15" fill="#a6d672"/><path d="M80 52q12 0 13 11-4 7-11 5-7-4-2-16" fill="#d79a4a"/>',
    club: '<path d="m70 98 14-50" stroke="#5c3d28" stroke-width="7" stroke-linecap="round"/><path d="m78 52 6-34q12-6 16 4l-8 34q-8 6-14-4" fill="#7b5638"/><path d="m82 30-5-3m21 3 4-1m-22 14-5-2m20 5 5 0m-9-24 1-5" stroke="#efe3c6" stroke-width="4" stroke-linecap="round"/>',
    rock: '<path d="m70 52 4-16 14-7 14 9 1 14-12 9-14-1z" fill="#8f9296"/><path d="m103 52-12 9-14-1-7-8 18 1 14-15z" fill="#66696e"/>',
  };
  const hats = {
    fur: '<path d="M20 52q-4-43 28-43t28 43l-8 7q1-23-20-23t-20 23z" fill="#c8281c"/><path d="M48 9q32 0 28 43l-8 7q1-23-12-23 0-18-8-27" fill="#8f1a12"/><path d="M24 56q-2-23 24-23t24 23" fill="none" stroke="#fff8ea" stroke-width="8" stroke-linecap="round"/><circle cx="48" cy="7" r="7" fill="#fff8ea"/><path d="M52 2a7 7 0 0 1-2 11q5-4 2-11" fill="#d9cbb0"/><path d="m48 17 2 4 4 .4-3 3 1 4-4-2-4 2 1-4-3-3 4-.4z" fill="#ffd96b"/>',
    band: '<path d="M25 38q22-10 45 0v6q-22-9-45 0z" fill="#f4ead0"/><path d="m27 40-12 4 3 7 11-7z" fill="#f4ead0"/>',
    jeon: '<ellipse cx="48" cy="33" rx="31" ry="8" fill="#23262b"/><path d="M31 33q0-23 17-23t17 23q-17 6-34 0" fill="#34393f"/><path d="M31 31q17 6 34 0v4q-17 6-34 0z" fill="#e2452b"/><path d="M48 10q8-12 19-7-8 2-12 11z" fill="#e2452b"/>',
    braid: '<path d="M25 44q-14 20-6 38 7-3 4-13 1-11 8-18z" fill="#251a1f"/><path d="m16 79 8 1 2 9-6-3-6 4z" fill="#e2452b"/><path d="M27 36q20-9 42 0" fill="none" stroke="#e2452b" stroke-width="4"/>',
    helm: '<path d="M22 45q0-34 26-34t26 34l-6-5q-20-8-40 0z" fill="#8797a8"/><path d="M48 11q26 0 26 34l-6-5q-10-4-20-4z" fill="#64748a"/><path d="M22 40q26-11 52 0v6q-26-10-52 0z" fill="#f0cf82"/><path d="M46 12V0h4v12z" fill="#f0cf82"/><path d="M50 0q12 1 12 10-6-4-12-3z" fill="#e2452b"/><path d="M22 44q-4 14 2 24l8-5-5-20z" fill="#56657a"/>',
    tiger: '<path d="M21 46q-1-36 27-36t27 36q-6-9-27-9t-27 9" fill="#e8963a"/><path d="m24 22-3-14 14 5zM72 22l3-14-14 5z" fill="#e8963a"/><path d="M48 11v11m-9-9 2 9m16-9-2 9M23 34l8 1m42-1-8 1" stroke="#2a1d16" stroke-width="3.500" stroke-linecap="round"/><path d="m33 38 3 7 4-8zm30 0-3 7-4-8z" fill="#fff"/>',
    gat: '<ellipse cx="48" cy="32" rx="37" ry="8" fill="#17171b"/><path d="M34 31 37 7h22l3 24q-14 5-28 0" fill="#26262c"/><path d="M29 38q-4 18 14 27" fill="none" stroke="#d9c68e" stroke-width="2"/>',
    bun: '<circle cx="48" cy="11" r="11" fill="#4a2c22"/><path d="m32 13 33-5" stroke="#a6d672" stroke-width="4" stroke-linecap="round"/><path d="M26 38q22-11 44 0" stroke="#fdf6e0" stroke-width="4" fill="none"/>',
    pony: '<path d="M43 14q-34-13-38 26 10-7 14-4 2-14 22-14z" fill="#1d1414"/><path d="m36 10 10 9" stroke="#ffd36b" stroke-width="6" stroke-linecap="round"/><path d="M26 38q22-10 45 0" stroke="#c2321f" stroke-width="5" fill="none"/>',
    long: '<path d="M22 40q-10 30-3 55l12-8V50z" fill="#cfdbe8"/><path d="m48 9 5 9-5 8-5-8z" fill="#5fb4dc"/><path d="M27 33q21-14 42 0" stroke="#5fb4dc" stroke-width="3" fill="none"/>',
    crown: '<path d="M24 44q-10 22-2 46l10-5V50z" fill="#2c1a3a"/><path d="m28 28 3-17 9 9 8-15 8 15 9-9 3 17q-20-9-40 0" fill="#ffd36b"/><circle cx="48" cy="17" r="3.500" fill="#e2452b"/>',
    none: '',
  };
  const horse = h => `<path d="M14 84q-14 5-9 26 7-6 12-16z" fill="#2a2020"/><path d="M12 92q4-14 26-13h28q9-5 12-21l9-5 1 6 13 12-3 8-11-1q-4 15-10 21l1 20h-9l-3-17H33l-6 17h-9l3-17q-9-3-9-10" fill="${h}"/><path d="M12 92q30 10 65-3l-2 10 1 19h-8l-3-17H33l-6 17h-9l3-17q-9-3-9-9" fill="#000" opacity=".18"/><path d="M66 79q9-6 12-21l5-2q0 15-9 26z" fill="#2a2020"/><circle cx="91" cy="66" r="1.800" fill="#1a1212"/><path d="M34 80q12-7 26 0v13q-13 5-26 0z" fill="#c2321f"/>`;
  function body(o) {
    const sk = o.skin || '#f6cfa6', dk = o.skin2 || '#dfa57a', foe = !!o.skin;
    const legs = o.horse ? '' : `<path d="M35 98h11v16H33zM51 98h11l2 16H51z" fill="#2d2624"/>`;
    const g = `${legs}<path d="M33 64q15-7 30 0l8 36q-23 9-46 0z" fill="${o.c}"/><path d="M52 61q7 0 11 3l8 36q-9 4-17 4z" fill="#000" opacity=".17"/><path d="m40 62 8 13 8-13" fill="none" stroke="${o.t}" stroke-width="5"/><path d="M29 83q19 7 38 0l1 6q-20 7-40 0z" fill="${o.t}"/><path d="M34 68 24 86" stroke="${o.c}" stroke-width="11" stroke-linecap="round"/><circle cx="23" cy="88" r="5" fill="${sk}"/>`
      + `<ellipse cx="48" cy="42" rx="24" ry="23" fill="${sk}"/><path d="M66 26q12 22-6 36-10 5-19 1 27-4 25-37" fill="${dk}" opacity=".55"/>`
      + (foe ? '' : `<path d="M24 42q-2-27 24-27t24 27q-5-3-8-10-16 5-30 0-3 7-10 10" fill="${o.hair}"/>`)
      + `<ellipse cx="44" cy="46" rx="3" ry="4.200" fill="#22181a"/><ellipse cx="61" cy="46" rx="3" ry="4.200" fill="#22181a"/><circle cx="45" cy="44.500" r="1.200" fill="#fff"/><circle cx="62" cy="44.500" r="1.200" fill="#fff"/>`
      + (foe ? `<path d="m37 37 11 4m20-4-10 4" stroke="#22181a" stroke-width="3.500" stroke-linecap="round"/><path d="M43 55q10 6 19 0z" fill="#5b1d1d"/><path d="m46 55 2-6 3 6zm9 0 2-6 3 6z" fill="#fff"/>` : `<path d="M49 55q4 3 8 0" stroke="#a5553f" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="38" cy="53" r="4" fill="#f08a6c" opacity=".45"/><circle cx="66" cy="53" r="3.500" fill="#f08a6c" opacity=".45"/>`)
      + (o.horn || hats[o.hat] || '') + (wpn[o.w] || '') + `<path d="M62 70 74 82" stroke="${o.c}" stroke-width="10" stroke-linecap="round"/><circle cx="75" cy="83" r="5.500" fill="${sk}"/>`;
    return o.horse ? horse(o.horse) + `<g transform="translate(9 -9) scale(.86)">${g}</g>` : g;
  }
  const F = {
    inf: { c: '#5d4a3a', t: '#d9b26a', skin: '#e2604a', skin2: '#a8362c', w: 'club', horn: '<path d="M41 22q-3-15 7-22 8 8 7 22-7 4-14 0" fill="#f4e6c0"/><path d="M50 1q7 9 5 21l-6 2z" fill="#cdb27c"/><path d="M25 34q-6-12 4-16 3 6 12 5-4 8-16 11m46 0q6-12-4-16-3 6-12 5 4 8 16 11" fill="#2b1b1b"/>' },
    cav: { c: '#3f3a55', t: '#c9a8e0', skin: '#5c8fd0', skin2: '#2f5a99', w: 'spear', horse: '#5a4438', horn: '<path d="M30 24q-9-10-5-22 9 6 13 17zM66 24q9-10 5-22-9 6-13 17z" fill="#f4e6c0"/><path d="M27 30q20-17 42 0-6-16-21-16t-21 16" fill="#20202c"/>' },
    arc: { c: '#6a5530', t: '#f0dca0', skin: '#79b061', skin2: '#46793a', w: 'rock', horn: '<path d="M42 23q-9-7-7-18 11 4 13 16 2-12 13-16 2 11-7 18z" fill="#f4e6c0"/><path d="m23 40-12-9 3 16zm50 0 12-9-3 16z" fill="#79b061"/>' },
  };
  F.sha = { c: '#4a2f6b', t: '#8fd8ff', skin: '#c79be0', skin2: '#8a5cae', w: 'staff', horn: '<path d="M20 48q-4-40 28-42t29 42q-8-14-29-14T20 48" fill="#33204d"/><path d="M30 16q-10-6-8-17 10 3 14 13zM66 16q10-6 8-17-10 3-14 13z" fill="#f4e6c0"/><circle cx="48" cy="20" r="5" fill="#8fd8ff"/>' };
  const svg = (o, crop) => `<svg viewBox="${crop ? '14 -3 70 70' : '-4 -6 112 124'}" aria-hidden="true">${body(o)}</svg>`;
  // 각성 단계별 겉모습: 1 불꽃 기운, 2 하늘 비단, 3 해무리 관. 앞 단계의 것도 함께 남는다
  const TIER = [null, ['#ff5a34', '#ffc65c'], ['#2f9be8', '#b8f1ff'], ['#9a55e8', '#f3d2ff']];
  function aura(t) {
    const [a, b] = TIER[t], tg = (x, w, h, c, k) => `<path class="fl${k % 3}" d="M${x - w} 108Q${x - w * 1.3} ${108 - h * .5} ${x + (k % 2 ? 4 : -4)} ${108 - h}Q${x + w * .1} ${108 - h * .55} ${x + w} 108z" fill="${c}"/>`;
    let s = [[6, 11, 84], [22, 13, 108], [74, 13, 110], [92, 11, 86], [48, 15, 112]].map(([x, w, h], i) => tg(x, w, h, a, i)).join('') + [[14, 7, 62], [30, 7, 88], [68, 7, 90], [84, 7, 64]].map(([x, w, h], i) => tg(x, w, h, b, i + 1)).join('');
    if (t > 2) { s += `<g class="halo"><circle cx="48" cy="38" r="35" fill="#fff" opacity=".25"/><circle cx="48" cy="38" r="35" fill="none" stroke="#ffd96b" stroke-width="4"/>${[...Array(16)].map((_, i) => `<path d="m44 1 4-9 4 9z" fill="#ffd96b" transform="rotate(${i * 22.5} 48 38)"/>`).join('')}</g>`; }
    if (t > 1) s += `<g fill="none" stroke-linecap="round"><path d="M32 74C-8 70-8 22 16 14M64 74c40-4 40-52 16-60" stroke="${a}" stroke-width="9"/><path d="M32 74C-8 70-8 22 16 14M64 74c40-4 40-52 16-60" stroke="${b}" stroke-width="4"/><path d="M26 84Q0 92-2 112M70 84q26 8 28 28" stroke="${b}" stroke-width="6"/></g>`;
    return s;
  }
  const spark = t => { const c = TIER[t][1]; return [[90, 14, 1], [10, 36, .8], [86, 96, .7], [24, 6, .6]].slice(0, t + 1).map(([x, y, s], i) => `<path class="sp sp${i}" d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2z" fill="${i % 2 ? c : '#fff'}" transform="translate(${x} ${y}) scale(${s})"/>`).join(''); };
  const hero = (id, crop, t = 0) => t ? `<svg class="aw" viewBox="${crop ? '14 -3 70 70' : '-4 -6 112 124'}" aria-hidden="true">${aura(t)}${body({ ...L[id], t: '#ffd96b' })}${spark(t)}</svg>` : svg(L[id], crop), foe = c => svg(F[c]);

  const roof = (x, y, w, h, c = '#2f5d62') => `<path d="M${x - w * .14} ${y}q${w * .13} ${-h * .1} ${w * .24} ${-h}h${w * .8}q${w * .11} ${h * .9} ${w * .24} ${h}q${-w * .64} ${-h * .32} ${-w * 1.28} 0" fill="${c}"/><path d="M${x + w * .62} ${y - h}h${w * .28}q${w * .11} ${h * .9} ${w * .24} ${h}q${-w * .25} ${-h * .13} ${-w * .4} ${-h * .15}z" fill="#000" opacity=".2"/><path d="M${x + w * .08} ${y - h}h${w * .84}" stroke="#f4e9cf" stroke-width="${Math.max(2, h * .13)}" stroke-linecap="round"/>`;
  const house = (x, y, w, h, c) => { const n = Math.max(3, Math.round(w / 16)); let p = ''; for (let i = 0; i <= n; i++) p += `<rect x="${x + i * (w - 4) / n}" y="${y}" width="4" height="${h}" fill="#b8402c"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7e7c6"/><rect x="${x + w * .6}" y="${y}" width="${w * .4}" height="${h}" fill="#d9b98c"/>${p}<rect x="${x + w / 2 - 6}" y="${y + h * .25}" width="12" height="${h * .75}" fill="#5a3324"/><rect x="${x - 4}" y="${y + h}" width="${w + 8}" height="5" fill="#c4b8a0"/>` + roof(x, y + 2, w, h * .85, c); };
  const pine = (x, y, s, c = '#1f5b50') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0q3-20 0-38h5q-2 18 2 38z" fill="#6d3f2a"/><ellipse cx="-7" cy="-26" rx="17" ry="7" fill="${c}"/><ellipse cx="9" cy="-35" rx="17" ry="7" fill="${c}"/><ellipse cx="-1" cy="-46" rx="14" ry="7" fill="${c}"/><path d="M-14-28q8-5 14-3M0-37q8-5 14-3M-8-48q6-4 12-2" stroke="#6fb08a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const sky = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;

  function castle(l) {
    const t = l >= 9 ? 3 : l >= 4 ? 2 : 1; let s = '';
    for (let i = 0; i < t; i++) { const w = 104 - i * 26; s += house(200 - w / 2, 150 - 40 * i, w, 26, '#24504f'); }
    const top = 152 - 40 * (t - 1) - 22;
    return `<g>${s}<path d="M197 ${top}h6v-10h-6z" fill="#7a4a30"/><path d="M190 ${top - 10}h20l-3 6h-14z" fill="#5a3324"/><path class="fire" d="M200 ${top - 34}q13 13 6 23h-12q-8-10 6-23" fill="#f0502f"/><path class="fire" d="M200 ${top - 25}q7 8 3 14h-6q-4-6 3-14" fill="#ffd36b"/></g>`;
  }
  // 영지 그림. 건물마다 data-b가 붙은 묶음이라 눌러서 고를 수 있다
  function land(b) {
    let wall = ''; for (let i = 0; i < 17; i++) wall += `<rect x="${72 + i * 15.400}" y="184" width="10" height="9" rx="1" fill="#d8ccb2"/>`;
    let rice = ''; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) rice += `<path d="M${10 + k * 38 - i * 5} ${254 + i * 21}h33l-4 16h-33z" fill="${(i + k) % 2 ? '#e8c65a' : '#b9c95a'}"/><path d="M${13 + k * 38 - i * 5} ${260 + i * 21}h25m-27 6h25" stroke="#8a9a3a" stroke-width="2" stroke-dasharray="3 3"/>`;
    const g = (id, x, y, s) => `<g data-b="${id}" tabindex="-1">${s}<g class="tag" transform="translate(${x} ${y})"><rect x="-31" y="-10" width="62" height="20" rx="10"/><text y="4.500" text-anchor="middle">${G.BLD[id].n} ${b[id]}</text></g></g>`;
    return `<svg viewBox="0 0 400 350" preserveAspectRatio="xMidYMax slice" role="img" aria-label="봉화성 영지">${sky('#f0785f', '#ffdca8', 'sk')}
    <rect y="-200" width="400" height="430" x="0" fill="url(#sk)"/><rect y="-900" x="0" width="400" height="701" fill="#f0785f"/><circle cx="305" cy="62" r="30" fill="#fff1cf"/>
    <path d="M30 60q14-12 30-3 14-13 32 0 16-4 22 8H18q2-6 12-5M250 34q12-9 24-2 14-9 24 3 12 0 14 7h-74q3-8 12-8" fill="#ffe9cc" opacity=".8"/>
    <path d="M0 140 48 82l30 32 46-62 44 66 52-50 46 58 50-44 36 40 48-24v90H0z" fill="#d98a78"/><path d="M0 172q40-46 84-26 40-46 92-8 50-34 100-4 50-34 124 0v90H0z" fill="#8a7078"/>
    <path d="M0 200q90-40 200-26 120-14 200 22v154H0z" fill="#3c7a68"/><path d="M0 236q110-30 210-10 100-22 190 6v118H0z" fill="#2f6a5c"/>
    <path d="M176 350q-14-40 14-70 18-22 6-62h18q12 38-4 66-20 30 14 66z" fill="#e9cf9f"/>
    ${pine(20, 205, .8)}${pine(382, 202, .85)}
    ${g('castle', 200, 212, castle(b.castle) + `<path d="M62 192h276l8 26H54z" fill="#c9bc9f"/><path d="M210 192h128l8 26H210z" fill="#a8987c"/>${wall}<path d="M184 218v-14a16 14 0 0 1 32 0v14z" fill="#4a2c22"/><path d="M80 201h30m20 8h32m-70 3h20m140-9h34m-60 8h26m30 0h22" stroke="#9a8b70" stroke-width="1.500"/>`)}
    ${g('field', 56, 328, rice)}
    ${g('lumber', 344, 328, pine(306, 304, .9) + pine(386, 306, 1.05) + pine(368, 282, .8, '#2a6e5c') + `<path d="M318 296h40v18h-40z" fill="#8a5a3c"/><path d="m311 298 27-17 27 17z" fill="#5b3b2a"/><g fill="#c08a56" stroke="#7a4f30" stroke-width="1.500"><circle cx="324" cy="312" r="5.500"/><circle cx="335" cy="312" r="5.500"/><circle cx="346" cy="312" r="5.500"/><circle cx="329.500" cy="303" r="5.500"/><circle cx="340.500" cy="303" r="5.500"/></g>`)}
    ${g('mine', 350, 262, `<path d="m300 252 14-34 20-16 26 6 16-8 34 44v12z" fill="#7d7480"/><path d="m360 208 16-8 34 44v12h-34z" fill="#5c5562"/><path d="M328 254v-15a14 14 0 0 1 28 0v15z" fill="#221a20"/><path d="M326 254v-17h4v17m24 0v-17h4v17M325 236h34" stroke="#a9764a" stroke-width="4"/><path d="m312 236 5-7 6 5-4 7zm62-8 5-7 6 5-4 7z" fill="#ffb27a"/>`)}
    ${g('camp', 122, 300, `<path d="m96 290 26-36 28 36z" fill="#c2321f"/><path d="m122 254 28 36h-18z" fill="#8e2317"/><path d="m116 290 6-20 7 20z" fill="#3d1712"/><path d="M122 256v-20" stroke="#5a3324" stroke-width="3"/><path d="M123 236q10-4 20 2-8 4-7 9-7-3-13 0z" fill="#ffd36b"/>`)}
    ${g('school', 264, 302, house(236, 266, 56, 22, '#4b4458'))}
    <g fill="#fff6e0" opacity=".9"><path d="M120 92q6-6 11 0 6-6 12 0-6-2-12 3-5-5-11-3M146 78q4-4 8 0 4-4 8 0-4-1-8 2-4-3-8-2"/></g></svg>`;
  }
  const CHP = [['#f0906a', '#ffe0b0', '#3f7d66'], ['#9fb8bb', '#e8ead8', '#5d7f78'], ['#c4513c', '#ffc08a', '#9a5238'], ['#7fb2d0', '#eef6f8', '#c6dbe2'], ['#6d5a78', '#e8a890', '#5f5a55'], ['#3a2450', '#c04a6a', '#3f2f4c']];
  function field(ch) {
    const [a, b, c] = CHP[ch % 6];
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(a, b, 'fk')}<rect width="400" height="300" fill="url(#fk)"/><circle cx="90" cy="52" r="24" fill="#fff" opacity=".55"/><path d="M0 120 60 62l44 46 50-72 60 76 54-48 52 50 40-34 40 40v80H0z" fill="${a}" opacity=".7"/><path d="M0 142q70-40 140-10 80-36 140 0 60-24 120 0v60H0z" fill="${c}" opacity=".7"/><path d="M0 150q200-26 400 0v150H0z" fill="${c}"/><path d="M0 206q200-20 400 0v94H0z" fill="#000" opacity=".12"/>${ch === 4 ? '<path d="M20 140v-34h14v-12h16v20h14v28zM330 142v-46h18v14h12v-8h16v40z" fill="#4b4650"/>' : ch === 5 ? '<path d="m40 146 8-50 10 30 8-46 14 66zM330 146l10-60 10 36 10-26 12 50z" fill="#2a1836"/>' : pine(30, 158, 1.1, ch === 3 ? '#8fb5bd' : ch === 2 ? '#6d3a2c' : '#1f5b50') + pine(368, 160, 1.25, ch === 3 ? '#8fb5bd' : ch === 2 ? '#6d3a2c' : '#1f5b50')}</svg>`;
  }
  // 도깨비 탑: 아래에서 위로 다섯 층. 지금 도전할 층만 불이 켜져 있다
  function tower(cur, label) {
    const lo = Math.max(1, cur - 1); let s = '';
    for (let i = 0; i < 5; i++) { const n = lo + i, w = 214 - i * 17, x = 200 - w / 2, y = 236 - i * 47, on = n === cur, dn = n < cur;
      s += `<g><rect x="${x}" y="${y}" width="${w}" height="31" fill="${on ? '#ffd36b' : dn ? '#6a5a86' : '#43305f'}"/><rect x="${x + w * .72}" y="${y}" width="${w * .28}" height="31" fill="#000" opacity=".16"/>${[0, 1].map(k => `<rect x="${x + k * (w - 7)}" y="${y}" width="7" height="31" fill="#a8362c"/>`).join('')}<text x="200" y="${y + 21}" text-anchor="middle" font-size="15" font-weight="800" fill="${on ? '#3a1408' : '#efe4ff'}">${n}층 ${label(n)}${dn ? ' 돌파' : ''}</text>${roof(x, y + 2, w, 17, on ? '#c2321f' : '#241638')}</g>`; }
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="도깨비 탑 ${cur}층 도전">${sky('#1d1136', '#a33a62', 'tk')}<rect y="-300" width="400" height="301" fill="#1d1136"/><rect width="400" height="300" fill="url(#tk)"/><circle cx="66" cy="62" r="25" fill="#ffe9b8"/><circle cx="76" cy="55" r="22" fill="#2b1840"/><g fill="#fff"><circle cx="126" cy="34" r="1.800"/><circle cx="330" cy="50" r="2"/><circle cx="356" cy="112" r="1.500"/><circle cx="30" cy="128" r="1.500"/><circle cx="292" cy="22" r="1.500"/></g><path d="M0 214q60-58 118-22 90-40 168 0 60-34 114 4v104H0z" fill="#35204d"/><path d="M0 268q200-26 400 0v32H0z" fill="#1a0f2b"/><path d="M60 270h280l14 30H46z" fill="#5b4c6e"/>${s}<g class="fire"><path d="M52 262q14 14 6 24H44q-8-11 8-24M348 262q14 14 6 24h-14q-8-11 8-24" fill="#5c8fff"/></g></svg>`;
  }
  // 파견지 세 곳
  const place = k => `<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${k === 'mine' ? '<path d="M0 0h200v110H0z" fill="#d9825c"/><path d="M40 110 78 26l38-18 44 22 40 44v36z" fill="#6f6573"/><path d="m116 8 44 22 40 44v36h-54z" fill="#544b5a"/><path d="M98 110V74a24 24 0 0 1 48 0v36z" fill="#1c151b"/><path d="M95 110V70h7v40m40 0V70h7v40M90 68h64" stroke="#a9764a" stroke-width="7"/><path d="m64 88 9-14 10 10-7 13zm104-14 8-12 10 9-6 12z" fill="#bfe3f0"/><path d="M0 100h200v10H0z" fill="#7a4a34"/>'
    : k === 'road' ? '<path d="M0 0h200v110H0z" fill="#a8d0c4"/><path d="M0 60q50-34 100-8 50-26 100 4v54H0z" fill="#5b9478"/><path d="M0 82q100-24 200 0v28H0z" fill="#3c7a5c"/><path d="M62 110q44-26 58-50h12q0 26 6 50z" fill="#ecd2a0"/>' + house(136, 58, 44, 22, '#7d3a2c') + '<path d="M118 84V44M108 48h20v12h-20z" stroke="#6b4426" stroke-width="4" fill="#d9a868"/>'
    : '<path d="M0 0h200v110H0z" fill="#2a2c5c"/><circle cx="152" cy="30" r="20" fill="#fff3cf"/><path d="M0 76q60-30 110-6 50-22 90 2v38H0z" fill="#3b3f78"/><path d="M0 92q100-14 200 0v18H0z" fill="#232548"/>' + house(92, 62, 62, 26, '#4a3a7a') + '<g fill="#8fd8ff"><circle cx="78" cy="58" r="3"/><circle cx="168" cy="72" r="2.500"/><circle cx="86" cy="36" r="2"/><circle cx="180" cy="54" r="2"/></g>'}</svg>`;
  const I = {
    tower: '<path d="M3 21h18v-3H3zM6 18h12v-5H6zM4 13h16l-3-3H7zM8 10h8V6H8zM6 6h12l-6-4z" fill="currentColor"/>',
    soul: '<path d="M13 1q9 9 7 15-2 7-8 7t-8-7q-1-5 4-9 0 4 3 5 3-4 2-11" fill="#59c3ff"/><path d="M12 12q5 4 3 8-3 3-6 0-2-4 3-8" fill="#fff"/>',
    day: '<path d="M4 4h16v17H4z" fill="currentColor"/><path d="M8 1v5m8-5v5" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/><path d="m8 13 3 3 5-6" stroke="#0a2b2a" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    food: '<path d="M12 22V9" stroke="#b98a2e" stroke-width="2"/><path d="M12 11q-6-1-6-7 6 1 6 7 0-6 6-7 0 6-6 7m0 7q-6-1-6-7 6 1 6 7 0-6 6-7 0 6-6 7" fill="#f6cf5b"/>',
    wood: '<rect x="2" y="8" width="17" height="9" rx="4.500" fill="#a9693c"/><circle cx="18" cy="12.500" r="4.500" fill="#e8bd85"/><circle cx="18" cy="12.500" r="2" fill="none" stroke="#a9693c"/>',
    iron: '<path d="m5 17 3-9h8l3 9z" fill="#b9cad2"/><path d="M16 8l3 9h-7l-1-9z" fill="#8299a5"/><path d="M8 8h8" stroke="#eef5f7" stroke-width="2"/>',
    book: '<path d="M4 5h13q3 0 3 3v11H7q-3 0-3-3z" fill="#5fb4dc"/><path d="M7 16h13v3H7q-3 0-3-3 1 0 3 0" fill="#fff"/><path d="M8 5v11" stroke="#2f7fa8" stroke-width="2"/>',
    token: '<path d="M7 3h10v15l-5 3-5-3z" fill="#f0502f"/><path d="M12 3h5v15l-5 3z" fill="#c2321f"/><circle cx="12" cy="10" r="3" fill="#ffe2a0"/>',
    land: '<path d="M2 11q5-1 6-6h8q1 5 6 6zM5 12h14v8H5z" fill="currentColor"/>', hero: '<circle cx="12" cy="8" r="5" fill="currentColor"/><path d="M3 21q0-8 9-8t9 8z" fill="currentColor"/>',
    war: '<path d="m4 3 14 14m2-14L6 17M3 15l6 6m12-6-6 6" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>', pull: '<path d="M6 2h12v17l-6 3-6-3z" fill="currentColor"/>',
  };
  // 병과 표식: 색뿐 아니라 모양도 달라 색을 구분하기 어려워도 알아볼 수 있다
  const M = {
    inf: '<path d="M3 3q9 3 18 0v10q0 7-9 10-9-3-9-10z" fill="#e2452b" stroke="#fff" stroke-width="1.800"/><path d="M12 5l1.800 2.500V14h2.700v2h-3v3h-3v-3h-3v-2h2.700V7.500z" fill="#fff"/>',
    cav: '<path d="m12 .9 11.100 11.100L12 23.100.9 12z" fill="#2c7be0" stroke="#fff" stroke-width="1.800" stroke-linejoin="round"/><path d="M8.200 18c0-4 .4-5.500 2.600-7.400L6.600 12.800 5.800 11l4.400-4.200L10.600 4.800l1.800 1.400c3.800.8 5 4 4.600 11.800z" fill="#fff"/>',
    arc: '<circle cx="12" cy="12" r="10.700" fill="#2f9a50" stroke="#fff" stroke-width="1.800"/><path d="M9 4.500q9 7.500 0 15" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M9 4.500v15M5 12h12.500" stroke="#fff" stroke-width="1.500"/><path d="m15.500 9 4.200 3-4.200 3z" fill="#fff"/>',
  };
  const mark = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${M[c]}</svg>`;
  const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  return { TIER, hero, foe, land, field, tower, place, mark, icon };
})();
