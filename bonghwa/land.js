/* 봉화성 영지 그림. 건물마다 여섯 가지 모습이 있고(LV), 그 사이 레벨에서도 볏단·통나무·수정·깃발이 하나씩 늘어난다.
   실제 시각에 따라 아침·낮·노을·밤이 바뀌고, 편성한 영웅과 마을 사람들이 돌아다닌다 */
(() => {
  const LV = G.LOOK, T6 = G.lookOf, tr = l => Math.min(5, T6(l)), hi = l => Math.max(0, T6(l) - 5);   // tr: 처음 여섯 모습, hi: 20·25·30레벨에서 더해지는 단계
  const NAME = {
    castle: ['초가 관아', '기와 관아', '이층 누각', '날개 누각', '삼층 대궐', '황금 봉화성', '옥빛 궁궐', '쌍탑 황궁', '하늘 봉화성'], field: ['새싹 논', '허수아비 논', '물레방아 논', '황금 들녘', '풍년 들녘', '천석꾼 들녘', '과수원 들녘', '풍차 들녘', '무지개 들녘'],
    lumber: ['나무꾼 터', '나무꾼 오두막', '장작 마당', '물레 제재소', '큰 제재소', '숲의 공방', '대나무 공방', '거목의 숲', '세계수의 숲'], mine: ['작은 굴', '수레 갱도', '쌍굴 광산', '용광로', '큰 용광로', '빛나는 광맥', '옥 광산', '자수정 광산', '하늘 수정 광산'],
    camp: ['모닥불 야영지', '천막 병영', '훈련장', '망루 병영', '기와 병영', '철벽 요새', '옥기와 요새', '포루 요새', '용문 요새'], school: ['초가 서당', '기와 서당', '별채 서당', '이층 서당', '책탑 서원', '별빛 서원', '사층 서원', '천문대 서원', '하늘 서원'],
  };
  Object.assign(NAME, {
    smith: ['화덕 움막', '돌화로 대장간', '기와 대장간', '쌍화로 대장간', '큰 대장간', '명장의 대장간', '옥빛 대장간', '번개 대장간', '용의 대장간'],
    altar: ['돌무지', '작은 제단', '촛불 제단', '선돌 제단', '푸른 불 제단', '황금 제단', '옥빛 제단', '달의 제단', '하늘 제단'],
    inn: ['초가 주막', '평상 주막', '기와 주막', '이층 주막', '등불 객주', '황금 객주', '옥빛 객주', '꽃등 객주', '하늘 객주'],
  });
  const HC = ['#e0a52e', '#1fa08f', '#7a55d0', '#f2b632'];               // 황금, 옥빛, 자수정, 하늘 황금
  const BOX = { smith: '404 246 116 94', altar: '-122 156 108 92', inn: '-122 262 112 82', castle: '48 34 304 192', field: '-8 244 134 84', lumber: '284 236 132 92', mine: '288 180 126 86', camp: '72 226 100 74', school: '212 212 106 90' };
  const rep = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join('');
  const roof = (x, y, w, h, c) => `<path d="M${x - w * .14} ${y}q${w * .13} ${-h * .1} ${w * .24} ${-h}h${w * .8}q${w * .11} ${h * .9} ${w * .24} ${h}q${-w * .64} ${-h * .32} ${-w * 1.28} 0" fill="${c}"/><path d="M${x + w * .62} ${y - h}h${w * .28}q${w * .11} ${h * .9} ${w * .24} ${h}q${-w * .25} ${-h * .13} ${-w * .4} ${-h * .15}z" fill="#000" opacity=".2"/><path d="M${x + w * .08} ${y - h}h${w * .84}" stroke="${HC.includes(c) ? '#fff3c0' : '#f4e9cf'}" stroke-width="${Math.max(2, h * .14)}" stroke-linecap="round"/>`;
  const thatch = (x, y, w, h) => `<path d="M${x - 7} ${y + 3}q${w * .1} ${-h * 1.3} ${w * .5 + 7} ${-h - 3}q${w * .4} ${-h * .1} ${w * .5 + 7} ${h + 3}q${-w * .5} -5 ${-w - 14} 0" fill="#d6a94e"/><path d="M${x + w * .55} ${y - h + 1}q${w * .36} 2 ${w * .45 + 7} ${h + 2}l${-w * .3} -3z" fill="#b0822f"/><path d="M${x + 4} ${y - 1}q${w * .1} -9 ${w * .25} -13m${w * .1} 12q2 -9 ${w * .08} -14" stroke="#f0cd7c" stroke-width="2" fill="none"/>`;
  const wins = (x, y, w, h) => `<g class="win"><rect x="${x + w * .16}" y="${y + h * .3}" width="${w * .13}" height="${h * .38}"/><rect x="${x + w * .72}" y="${y + h * .3}" width="${w * .13}" height="${h * .38}"/></g>`;
  const house = (x, y, w, h, c, post = '#b8402c') => { const n = Math.max(2, Math.round(w / 17)); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7e7c6"/><rect x="${x + w * .6}" y="${y}" width="${w * .4}" height="${h}" fill="#d9b98c"/>${rep(n + 1, i => `<rect x="${x + i * (w - 4) / n}" y="${y}" width="4" height="${h}" fill="${post}"/>`)}${wins(x, y, w, h)}<rect x="${x + w / 2 - w * .08}" y="${y + h * .28}" width="${w * .16}" height="${h * .72}" fill="#5a3324"/><rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="4" fill="#c4b8a0"/>` + (c ? roof(x, y + 2, w, h * .85, c) : thatch(x, y + 1, w, h * .85)); };
  const pine = (x, y, s, c = '#1f5b50') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0q3-20 0-38h5q-2 18 2 38z" fill="#6d3f2a"/><ellipse cx="-7" cy="-26" rx="17" ry="7" fill="${c}"/><ellipse cx="9" cy="-35" rx="17" ry="7" fill="${c}"/><ellipse cx="-1" cy="-46" rx="14" ry="7" fill="${c}"/><path d="M-14-28q8-5 14-3M0-37q8-5 14-3" stroke="#6fb08a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const stump = (x, y) => `<path d="M${x - 4} ${y}v-6h8v6z" fill="#7a4f30"/><ellipse cx="${x}" cy="${y - 6}" rx="4" ry="2" fill="#d9a870"/>`;
  const flag = (x, y, h, c, k = 0) => `<path d="M${x} ${y}v${-h}" stroke="#5a3324" stroke-width="2.200"/><path class="flg f${k % 3}" d="M${x + 1} ${y - h}q7-3 14 1-5 3-4 8-6-2-10 0z" fill="${c}"/>`;
  const smoke = (x, y, s = 1) => `<g class="smk" transform="translate(${x} ${y}) scale(${s})"><circle r="4"/><circle r="4"/><circle r="4"/></g>`;
  const wheel = (x, y, r) => `<g transform="translate(${x} ${y})"><g class="whl"><circle r="${r}" fill="none" stroke="#7a4f30" stroke-width="3"/>${rep(6, i => `<path d="M0 0V${-r - 2}" stroke="#9a6a40" stroke-width="2.500" transform="rotate(${i * 60})"/>`)}</g><circle r="2.500" fill="#5a3324"/></g>`;
  const gem = (x, y, s, c = '#7fd8ee') => `<path class="gem" d="M${x} ${y}l${-4 * s} ${-5 * s} ${3 * s} ${-9 * s} ${4 * s} ${-1 * s} ${3 * s} ${8 * s} ${-3 * s} ${7 * s}z" fill="${c}"/><path d="M${x} ${y}l${2 * s} ${-8 * s} ${1 * s} ${-7 * s} ${3 * s} ${8 * s} ${-3 * s} ${7 * s}z" fill="#000" opacity=".18"/>`;

  // 건물 하나를 그린다. 돌려주는 L은 밤에 켜질 불빛 자리 [x, y, 크기]
  const D = {
    castle(l) {
      const t = tr(l), x = hi(l), L = [], gold = t > 4, c = gold ? HC[x] : '#24504f', f = [0, 0, 1, 1, 2, 2][t] + (x > 0) + (x > 2), W = [66, 92, 98, 100, 104, 110][t] + x * 6, base = 164, st = [34, 28, 27, 23][x], fh = [22, 18, 17, 14][x]; let s = '';
      if (x > 2) s += '<path d="M150 170 176 30h48l26 140z" fill="#fff3b0" opacity=".28"/>';
      if (x > 1) for (const m of [58, 320]) { for (let i = 0; i < 3; i++) s += house(m + i * 2.500, 176 - i * 21, 24 - i * 5, 13, c); L.push([m + 12, 160, 20]); s += flag(m + 12, 120, 15, '#e2452b', m % 3); }
      if (t > 2) for (const [x, m] of [[78, 0], [270, 1]]) { s += house(x, 170, 52, 18, c); L.push([x + 26, 178, 17]); if (t > 3) s += flag(m ? 326 : 74, 176, 34, gold ? '#ffd36b' : '#e2452b', m); }
      for (let i = 0; i <= f; i++) { const w = W - i * (x ? 21 : 25), y = base - st * i; s += house(200 - w / 2, y, w, fh, t ? c : ''); L.push([200, y + 11, w * .33]); }
      const top = base + 2 - st * f - fh * .82;
      if (gold) s += `<path d="M${200 - W * .2} ${top}q-9-3-9-11 5 5 10 4zM${200 + W * .2} ${top}q9-3 9-11-5 5-10 4z" fill="#ffe08a"/>`;
      s += `<path d="M197.500 ${top}h5v-8h-5z" fill="#7a4a30"/><path d="M191 ${top - 8}h18l-3 5h-12z" fill="${gold ? '#c98a1c' : '#5a3324'}"/><g transform="translate(200 ${top - 8}) scale(${.55 + Math.min(15, l) * .035 + x * .06})"><path class="fire" d="M0-24q13 13 6 23H-6q-8-10 6-23" fill="#f0502f"/><path class="fire" d="M0-15q7 8 3 14h-6q-4-6 3-14" fill="#ffd36b"/></g>`; L.push([200, top - 18, 20 + l]);
      if (!t) s += rep(19, i => `<path d="M${80 + i * 13.300} 217v-20l3-5 3 5v20z" fill="${i % 2 ? '#9a6a40' : '#ab7a4c'}"/>`) + '<path d="M78 205h244" stroke="#7a4f30" stroke-width="3"/>';
      else { const h = [0, 13, 19, 23, 26, 28][t], y = 218 - h, st = gold ? ['#e6dcc4', '#c6b795'] : ['#c9bc9f', '#a8987c']; s += `<path d="M62 ${y}h276l8 ${h}H54z" fill="${st[0]}"/><path d="M212 ${y}h126l8 ${h}H212z" fill="${st[1]}"/>${rep(17, i => `<rect x="${72 + i * 15.400}" y="${y - 7}" width="10" height="8" rx="1" fill="${gold && i % 2 ? '#ffd96b' : '#d8ccb2'}"/>`)}<path d="M84 ${y + 6}h28m24 ${h * .4}h28m80-${h * .3}h32m-60 ${h * .35}h24" stroke="#8d7d62" stroke-width="1.500"/>`; }
      s += `<path d="M184 219v-13a16 13 0 0 1 32 0v13z" fill="#4a2c22"/><path d="M200 194v25" stroke="#2c1812" stroke-width="1.500"/>`;
      if (t > 1) { s += house(180, 186, 40, 9, c); L.push([172, 205, 12], [228, 205, 12]); s += '<g fill="#e2452b"><ellipse cx="172" cy="205" rx="4" ry="5"/><ellipse cx="228" cy="205" rx="4" ry="5"/></g>'; }
      s += rep(Math.min(10, l - 1), i => flag([98, 302, 128, 272, 154, 246, 84, 316, 112, 288][i], t ? 213 - [0, 13, 19, 23, 26, 28][t] : 197, 17, ['#e2452b', '#ffd36b', '#4aa3c7'][i % 3], i));
      if (x > 2) s += '<g fill="#fff"><path d="M40 196q6-16 24-12 10-14 28-4 16-4 18 12 10 2 8 10H34q-2-6 6-6zM286 200q4-14 20-12 10-14 28-4 18-4 20 12 10 2 8 8H284z" opacity=".9"/></g><g class="cld"><path d="M112 150q12-10 24 0t24 0 24 0 24 0 24 0 24 0 20-4" fill="none" stroke="#ffe08a" stroke-width="6" stroke-linecap="round"/><path d="M278 146q10-8 16 0 0 9-10 10l-10-4z" fill="#ffe08a"/><path d="M284 142l4-9m2 11 9-6" stroke="#ffe08a" stroke-width="2.500"/><circle cx="286" cy="148" r="1.600" fill="#4a2c22"/></g>';
      return { s, L };
    },
    field(l) {
      const t = tr(l), n = Math.min(9, 2 + Math.ceil(l * .5)), L = []; let s = '';
      s += rep(n, i => { const r = Math.floor(i / 3), k = i % 3, x = 10 + k * 38 - r * 5, y = 254 + r * 21, ripe = t > 2 || (t > 0 && (r + k) % 2); return `<path d="M${x} ${y}h33l-4 16h-33z" fill="${t > 2 ? (r + k) % 2 ? '#f2c544' : '#e8b23a' : ripe ? '#d9c25a' : '#6fae5a'}"/>${rep(t > 1 ? 3 : 2, q => `<path d="M${x + 3 - q} ${y + 4 + q * 4.500}h25" stroke="${t > 2 ? '#b57d1c' : '#4a7a3a'}" stroke-width="2.200" stroke-dasharray="2.500 2.500"/>`)}`; });
      if (t > 0) s += '<g class="sway"><path d="M46 274v-26M36 255h20" stroke="#7a4f30" stroke-width="2.500"/><path d="M38 253h16l2 12H36z" fill="#c2583f"/><circle cx="46" cy="246" r="5" fill="#f4dcae"/><path d="M36 244q10-11 20 0z" fill="#d6a94e"/></g>';
      if (t > 1) { s += `<path d="M-60 250q50-6 72 4" stroke="#6fc3dd" stroke-width="7" fill="none"/>${wheel(4, 250, 13)}`; }
      if (t > 3) s += rep(Math.min(5, l - 10), i => `<path d="M${84 + (i % 3) * 13 - (i > 2 ? 6 : 0)} ${i > 2 ? 247 : 254}q1-11 6-13 6 2 7 13z" fill="#f6d264"/><path d="M${85 + (i % 3) * 13 - (i > 2 ? 6 : 0)} ${i > 2 ? 242 : 249}h11" stroke="#b57d1c" stroke-width="1.800"/>`);
      if (t > 2) s += '<g class="ox"><ellipse cx="96" cy="306" rx="11" ry="6.500" fill="#a9693c"/><circle cx="108" cy="301" r="5" fill="#b87a48"/><path d="M105 297q-1-5 2-5m5 4q3-4 1-6" stroke="#f4e9cf" stroke-width="2" fill="none"/><path d="M89 311v6m5-6v6m6-6v6m4-7v7" stroke="#7a4a2c" stroke-width="2.500"/></g>';
      if (t > 4) { s += house(-34, 268, 30, 15, ''); L.push([-19, 276, 14]); }
      { const x = hi(l); if (x > 0) s += rep(3 + Math.min(2, x), i => `<g transform="translate(${-30 + i * 17} ${326 + i % 2 * 4})"><path d="M-2 0v-12h4v12z" fill="#7a4f30"/><circle cy="-17" r="9" fill="#4f9a55"/><g fill="${['#ff6a4a', '#ffd96b'][i % 2]}"><circle cx="-4" cy="-18" r="2.200"/><circle cx="3" cy="-14" r="2.200"/><circle cx="2" cy="-21" r="2.200"/></g></g>`);
      if (x > 1) s += '<path d="M-22 250l4-30h12l4 30z" fill="#f4ead2"/><path d="M-18 220q6-9 12 0z" fill="#7a55d0"/><g transform="translate(-12 222)"><g class="whl"><path d="M0 0l-4-26h8zM0 0l26-4v8zM0 0l4 26h-8zM0 0l-26 4v-8z" fill="#fff" stroke="#c9b48a"/></g><circle r="2.500" fill="#5a3324"/></g>';
      if (x > 2) s += '<g fill="none" stroke-width="4" opacity=".85"><path d="M-6 262a62 44 0 0 1 124 0" stroke="#ff7a6b"/><path d="M-2 262a58 40 0 0 1 116 0" stroke="#ffd96b"/><path d="M2 262a54 36 0 0 1 108 0" stroke="#7fe0a8"/><path d="M6 262a50 32 0 0 1 100 0" stroke="#7fb8ff"/></g>'; }
      return { s, L };
    },
    lumber(l) {
      const t = tr(l), L = []; let s = pine(386, 304, 1.05) + (t < 4 ? pine(306, 302, .9) : '') + pine(372, 282, .8, '#2a6e5c') + (t < 2 ? pine(334, 286, .75, '#2a6e5c') : '') + stump(300, 318) + (t ? stump(392, 318) : '');
      if (t > 3) { s += house(294, 282, 26, 15, '#5b3b2a', '#8a5a3c'); L.push([307, 290, 13]); }
      if (t === 0) s += '<path d="M322 314h30" stroke="#8a5a3c" stroke-width="5"/><path d="m340 312 8-18" stroke="#a9693c" stroke-width="3"/><path d="m344 292 9 3-3 8-8-4z" fill="#cfd8dc"/>';
      else { const w = [0, 34, 38, 44, 50, 52][t]; s += `<path d="M${342 - w / 2} 292h${w}v20h${-w}z" fill="#8a5a3c"/>${rep(3, i => `<path d="M${342 - w / 2} ${297 + i * 5}h${w}" stroke="#6d4329" stroke-width="1.200"/>`)}${t > 4 ? roof(342 - w / 2, 294, w, 17, '#e0a52e') : t > 2 ? roof(342 - w / 2, 294, w, 17, '#5b3b2a') : thatch(342 - w / 2, 293, w, 14)}<path d="M336 312v-13h12v13z" fill="#3d2417"/>`; L.push([342, 304, 16]); }
      if (t > 2) s += wheel(372, 304, 12) + `<path d="M358 316h34" stroke="#6fc3dd" stroke-width="5" stroke-linecap="round"/>`;
      const k = Math.min(10, l); s += `<g fill="#d09a62" stroke="#7a4f30" stroke-width="1.400">${rep(k, i => { const [r, q] = i < 4 ? [0, i] : i < 7 ? [1, i - 4] : i < 9 ? [2, i - 7] : [3, 0]; return `<circle cx="${296 + q * 9 + r * 4.500}" cy="${321 - r * 7.500}" r="4.500"/>`; })}</g>`;
      if (t > 3) s += '<path d="M362 290v-40h26" stroke="#7a4f30" stroke-width="3.500" fill="none"/><g class="sway top"><path d="M386 250v18" stroke="#4a2c22" stroke-width="1.500"/><path d="M376 271h20" stroke="#c08a56" stroke-width="6" stroke-linecap="round"/></g>';
      { const x = hi(l); if (x > 0) s += rep(5, i => `<path d="M${388 + i * 5} 300q${i % 2 ? 2 : -2}-24 ${i % 2 ? 1 : -1}-${40 + i % 3 * 8}" stroke="${i % 2 ? '#8fd07a' : '#5fae6a'}" stroke-width="3.500" fill="none"/><path d="M${388 + i * 5} ${268 - i % 3 * 6}l8-5-3 7z" fill="#8fd07a"/>`);
      if (x > 1) { const g = x > 2; s += `<path d="M318 290q8-26 1-${g ? 70 : 52}h12q-5 ${g ? 44 : 26} 4 ${g ? 70 : 52}z" fill="#7a4f30"/><g fill="${g ? '#8ff0c4' : '#3f9a68'}"><ellipse cx="310" cy="${g ? 218 : 236}" rx="20" ry="13"/><ellipse cx="342" cy="${g ? 214 : 234}" rx="20" ry="13"/><ellipse cx="326" cy="${g ? 202 : 224}" rx="23" ry="15"/></g>`; if (g) { s += rep(6, i => `<circle class="gem" cx="${304 + i * 9}" cy="${206 + i % 3 * 8}" r="2.600" fill="#fff6b0"/>`); L.push([326, 210, 34]); } } }
      return { s, L };
    },
    mine(l) {
      const t = tr(l), L = []; let s = `<path d="m298 254 16-36 20-16 26 6 16-8 34 44v12z" fill="#7d7480"/><path d="m360 208 16-8 34 44v12h-34z" fill="#5c5562"/><path d="m334 202 26 6-14 14z" fill="#958b98"/><path d="M328 256v-15a14 14 0 0 1 28 0v15z" fill="#221a20"/><path d="M326 256v-17h4v17m24 0v-17h4v17M324 238h36" stroke="#a9764a" stroke-width="4"/>`; L.push([342, 246, 13]);
      s += rep(Math.min(9, Math.ceil(l * .65)), i => { const [x, y, z] = [[316, 238, .9], [368, 232, 1], [324, 222, .7], [386, 240, .9], [350, 220, .8], [306, 252, .8], [378, 216, .7], [396, 252, .9], [338, 212, .7]][i]; return gem(x, y, z, t > 4 ? '#ffd96b' : i % 3 === 2 ? '#ffb27a' : '#7fd8ee'); });
      if (t > 0) s += `<path d="M330 262h52M334 259v6m10-6v6m10-6v6m10-6v6m10-6v6" stroke="#4a4048" stroke-width="2"/><g class="crt"><path d="M360 247h20l-3 11h-14z" fill="#6d4a34"/><path d="M361 247q9-9 18 0z" fill="${t > 4 ? '#ffd96b' : '#aeb9c0'}"/><circle cx="365" cy="260" r="3" fill="#2c2228"/><circle cx="375" cy="260" r="3" fill="#2c2228"/></g>`;
      if (t > 1) { s += '<path d="M302 256v-9a8 8 0 0 1 16 0v9z" fill="#221a20"/><path d="M300 256v-11h20v11" stroke="#a9764a" stroke-width="3" fill="none"/>'; L.push([310, 250, 9]); }
      if (t > 2) { const h = t > 3 ? 46 : 32; s += `<path d="M388 256v${-h}h16v${h}z" fill="#9a5a48"/><path d="M397 256v${-h}h7v${h}z" fill="#743f32"/><path d="M386 ${256 - h}h20v5h-20z" fill="#c4b8a0"/><path class="fire" d="M392 256v-8a4 4 0 0 1 8 0v8z" fill="#ff9a3c"/>${smoke(396, 252 - h, t > 3 ? 1.2 : .9)}`; L.push([396, 250, 17]); }
      { const x = hi(l); const gc = ['', '#59dcb8', '#c08aff', '#8fe6ff'][x]; if (x > 0) { s += gem(322, 214, 1.500, gc) + gem(378, 208, 1.300, gc) + gem(346, 206, 1.900, gc); L.push([346, 196, 24]); }
      if (x > 1) s += gem(304, 242, 1.700, gc) + gem(394, 236, 1.500, gc) + '<path d="M286 250q14-12 30 0" stroke="#a9764a" stroke-width="3.500" fill="none"/>';
      if (x > 2) { s += `<g class="sway">${gem(330, 176, 1.300, '#fff3b0')}${gem(352, 164, 1.700, gc)}${gem(372, 178, 1.200, '#fff3b0')}</g><ellipse cx="350" cy="182" rx="42" ry="7" fill="none" stroke="${gc}" stroke-width="2.500" opacity=".8"/>`; L.push([350, 168, 30]); } }
      return { s, L };
    },
    camp(l) {
      const t = tr(l), L = [], tent = (x, y, z, c, d) => `<g transform="translate(${x} ${y}) scale(${z})"><path d="M-27 0 0-36 27 0z" fill="${c}"/><path d="M0-36 27 0H10z" fill="${d}"/><path d="m-6 0 6-20 7 20z" fill="#3d1712"/></g>`; let s = '';
      if (t > 2) { s += `<path d="M88 288v-44m14 44v-44M88 270l14-12m-14 0 14 12" stroke="#7a4f30" stroke-width="3"/><path d="M83 246h24v-12H83z" fill="#9a6a40"/>${roof(85, 235, 20, 8, t > 4 ? '#e0a52e' : '#8e2317')}`; L.push([95, 240, 12]); }
      if (t < 4) s += (t ? tent(146, 284, .62, '#d9a23a', '#a87820') : '') + tent(121, 291, t ? 1 : .82, '#c2321f', '#8e2317') + (t > 1 ? tent(99, 294, .5, '#3f7fa5', '#2b5c7c') : '');
      else { s += house(104, 268, 46, 22, t > 4 ? '#e0a52e' : '#8e2317'); L.push([127, 280, 20]); if (t > 4) s += '<path d="M76 296h92v-11h-7v-4h-7v4h-8v-4h-7v4h-28v-4h-7v4h-8v-4h-7v4h-13z" fill="#a8987c"/>'; }
      if (t > 1) s += '<path d="M160 293v-20M153 279h14" stroke="#7a4f30" stroke-width="3"/><circle cx="160" cy="271" r="4.500" fill="#e8d3a0"/><path d="M155 279h10v9h-10z" fill="#d6a94e"/>';
      s += flag(t > 3 ? 127 : 121, t > 3 ? 252 : t ? 256 : 262, 19, '#ffd36b') + rep(Math.min(7, Math.floor(l / 2)), i => flag([80, 168, 88, 174, 74, 164, 96][i], 300 - (i % 2) * 3, 18, i % 2 ? '#e2452b' : '#4aa3c7', i));
      s += `<path d="m142 299 10-4m-10 0 10 4" stroke="#7a4f30" stroke-width="3"/><path class="fire" d="M147 283q8 7 4 13h-8q-4-6 4-13" fill="#ff8a3c"/>`; L.push([147, 291, 17]);
      { const x = hi(l); if (x > 0) { const c = HC[x]; s += house(104, 268, 46, 22, c) + `<path d="M156 288v-38m12 38v-38" stroke="#7a4f30" stroke-width="3"/><path d="M151 250h22v-10h-22z" fill="#9a6a40"/>${roof(153, 241, 18, 8, c)}` + roof(85, 235, 20, 8, c); L.push([162, 245, 12]); }
      if (x > 1) s += rep(3, i => `<g transform="translate(${84 + i * 34} 284)"><path d="M0-4l15-8 3 5-14 9z" fill="#4a5560"/><circle cx="2" cy="0" r="4" fill="#7a4f30"/></g>`);
      if (x > 2) s += '<path d="M112 296v-19h30v19h-6v-13h-18v13z" fill="#c2321f"/><path d="M104 279q22-8 46 0l4-7q-26-8-54 0z" fill="#f2b632"/><g class="sway"><path d="M172 272q14-10 6-24-8-10-16-2 10 2 8 10t-10 12z" fill="#e2452b"/><path d="M160 246q-2-8 6-10 8 2 7 8l-6 5z" fill="#f2b632"/><circle cx="166" cy="242" r="1.500" fill="#221a20"/></g>'; }
      return { s, L };
    },
    school(l) {
      const t = tr(l), L = [], c = t > 4 ? '#e0a52e' : '#4b4458', f = t > 3 ? 2 : t > 2 ? 1 : 0; let s = '';
      if (t > 1) { s += house(282, 277, 26, 14, c); L.push([295, 285, 12]); }
      for (let i = 0; i <= f; i++) { const w = 54 - i * 14, y = 270 - i * 25; s += house(255 - w / 2, y, w, f ? 18 : 21, t ? c : ''); L.push([255, y + 10, w * .36]); }
      if (t > 3) s += `<path d="M253 ${270 - f * 25 - 15}h4v-9h-4z" fill="#c98a1c"/><circle cx="255" cy="${270 - f * 25 - 26}" r="4" fill="#ffd96b"/>`;
      s += `<g><path d="M226 296q3-14 0-24h5q-2 12 2 24z" fill="#6d3f2a"/><g fill="${t > 4 ? '#ffd96b' : '#ff9fb0'}">${rep(Math.min(8, 1 + Math.floor(l / 2)), i => `<circle cx="${[228, 221, 235, 226, 217, 238, 231, 223][i]}" cy="${[266, 271, 270, 259, 264, 263, 256, 275][i]}" r="6.500"/>`)}</g></g>`;
      s += rep(Math.min(6, Math.floor(l / 2)), i => `<rect x="${280 + (i > 2 ? 13 : 0)}" y="${294 - (i % 3) * 4}" width="12" height="3.600" rx="1" fill="${['#c2321f', '#3f7fa5', '#e8b23a'][i % 3]}"/>`);
      { const x = hi(l); if (x > 1) { s += '<path d="M280 279h30v-12h-30z" fill="#f4ead2"/><path d="M278 268a17 15 0 0 1 34 0z" fill="#5b6fd0"/><path d="M293 262l14-17 5 4-13 16z" fill="#cfd8dc"/>'; L.push([295, 270, 16]); }
      if (x > 2) s += '<g fill="none" stroke="#ffe08a" stroke-width="2"><ellipse cx="255" cy="216" rx="40" ry="9"/><ellipse cx="255" cy="216" rx="40" ry="9" transform="rotate(28 255 216)"/></g><g class="sway">' + rep(4, i => `<path d="M${214 + i * 26} ${206 + i % 2 * 14}l8-3 8 3v7l-8-3-8 3z" fill="#fff" stroke="#7a55d0"/>`) + '</g>'; }
      return { s, L };
    },
    smith(l) {
      const t = tr(l), x = hi(l), L = [], c = x ? HC[x] : t > 4 ? HC[0] : '#5a4a46'; let s = '';
      if (t > 3) { s += house(410, 288, 34, 17, c); L.push([427, 297, 14]); }
      s += t ? house(440, 290 - (t > 2 ? 4 : 0), t > 1 ? 50 : 42, t > 2 ? 26 : 22, t > 1 ? c : '', '#7a4f30') : thatch(438, 306, 46, 20) + '<path d="M442 318v-14m38 14v-14" stroke="#7a4f30" stroke-width="4"/>';
      const ch = (a, h) => `<path d="M${a} 316v${-h}h13v${h}z" fill="#9a5a48"/><path d="M${a + 8} 316v${-h}h5v${h}z" fill="#743f32"/><path class="fire" d="M${a + 2} 316v-8a4.500 4.500 0 0 1 9 0v8z" fill="#ff9a3c"/>${smoke(a + 6, 312 - h, .9)}`;
      s += ch(492, t > 1 ? 44 : 28); L.push([498, 310, 20]); if (t > 2) { s += ch(506, 34); L.push([512, 310, 15]); }
      s += `<path d="M456 326h20l4-7h-28zM462 326v6h8v-6" fill="${x > 2 ? '#e8b23a' : '#4a5560'}"/><g transform="translate(474 316)"><g class="ham"><path d="M0 0v-14" stroke="#7a4f30" stroke-width="2.500"/><path d="M-6-18h12v7H-6z" fill="#cfd8dc"/></g></g>`; L.push([466, 318, 12]);
      s += rep(Math.min(7, Math.ceil(l / 2)), i => `<path d="M${418 + i * 5} 330l2-18 2 18z" fill="${x ? '#bff5ea' : '#e6eef0'}"/><path d="M${416.500 + i * 5} 330h7" stroke="#e8b23a" stroke-width="2"/>`);
      if (x > 1) s += '<path d="M462 262l-8 14h6l-3 11 12-15h-7l5-10z" fill="#ffe27a" class="gem"/>'; if (x > 2) s += '<g class="sway"><path d="M440 270q22-18 44-4 12 8 22-4 2 14-14 14-20-4-26-2-14 4-26-4z" fill="#e2452b"/><path d="M438 266q-10-2-10 8 8 6 16 0z" fill="#f2b632"/><circle cx="434" cy="271" r="1.600" fill="#221a20"/></g>';
      return { s, L };
    },
    altar(l) {
      const t = tr(l), x = hi(l), L = [], q = t > 4 ? ['#f1dfae', '#cfae62'] : ['#b9b3c4', '#8f889c'], n = [1, 2, 2, 3, 3, 3][t], fc = x > 2 ? '#fff3b0' : x > 1 ? '#c9a2ff' : x ? '#7ff0d0' : '#8fe6ff'; let s = '';
      for (let i = 0; i < n; i++) { const w = 74 - i * 18, y = 236 - i * 9; s += `<path d="M${-68 - w / 2} ${y}h${w}v9h${-w}z" fill="${q[0]}"/><path d="M${-68 + w * .15} ${y}h${w * .35}v9h${-w * .35}z" fill="${q[1]}"/>`; }
      const top = 236 - (n - 1) * 9; s += `<path d="M-76 ${top}l2-9h12l2 9z" fill="${x > 2 ? '#f2b632' : '#5a5266'}"/><g transform="translate(-68 ${top - 8}) scale(${.55 + Math.min(20, l) * .03})"><path class="fire" d="M0-24q13 13 6 23H-6q-8-10 6-23" fill="${fc}"/><path class="fire" d="M0-14q7 8 3 13h-6q-4-6 3-13" fill="#fff"/></g>`; L.push([-68, top - 18, 26 + l * .4]);
      s += rep(Math.min(6, Math.ceil(l / 2)), i => { const a = -68 + (i % 2 ? 1 : -1) * (26 + Math.floor(i / 2) * 10), y = 246 - Math.floor(i / 2) * 3, h = 16 + (i % 3) * 5; return t > 2 || i > 1 ? `<path d="M${a - 4} ${y}l1-${h} 5-3 4 4v${h - 1}z" fill="${q[0]}"/><path d="M${a + 1} ${y}v-${h + 2}l5 3v${h - 1}z" fill="${q[1]}"/>` : `<path d="M${a - 2} ${y}v-9h4v9z" fill="#fff3d8"/><circle cx="${a}" cy="${y - 11}" r="2.500" fill="#ffb84a"/>`; });
      if (t > 3) s += `<path d="M-108 246v-44h6v44zm74 0v-44h6v44z" fill="${x ? HC[x] : '#c2321f'}"/><path d="M-114 200q46-12 92 0v6q-46-10-92 0z" fill="${x ? HC[x] : '#c2321f'}"/><path d="M-106 212h76v4h-76z" fill="${x ? '#fff3c0' : '#8e2317'}"/>`;
      if (x > 1) s += `<circle cx="-68" cy="176" r="12" fill="#fff6d8"/><circle cx="-63" cy="173" r="10.500" fill="#7a55d0" opacity=".55"/>`; if (x > 2) s += `<g class="gem" fill="${fc}"><circle cx="-100" cy="184" r="3"/><circle cx="-36" cy="180" r="3"/><circle cx="-88" cy="170" r="2.400"/><circle cx="-46" cy="166" r="2.400"/></g>`;
      return { s, L };
    },
    inn(l) {
      const t = tr(l), x = hi(l), L = [], c = x ? HC[x] : t > 4 ? HC[0] : '#6b4a3a'; let s = '';
      if (t > 2) { s += house(-92, 283, 40, 15, c); L.push([-72, 291, 18]); }
      s += house(-102, 304, 60, 20, t > 1 ? c : '', '#7a4f30'); L.push([-72, 314, 24]);
      if (x > 1) { s += house(-36, 306, 22, 17, c); L.push([-25, 314, 12]); }
      s += '<path d="M-110 334v-34" stroke="#7a4f30" stroke-width="2.500"/><g class="sway top"><path d="M-117 302h14v16h-14z" fill="#fff3d8"/><path d="M-114 307h8m-8 4h8" stroke="#c2321f" stroke-width="2"/></g>';
      if (t > 0) s += '<path d="M-96 334h26v4h-26z" fill="#a9693c"/><path d="M-94 338v4m22-4v4" stroke="#7a4f30" stroke-width="2.500"/><path d="M-88 334v-5h5v5zm9 0v-4h6v4z" fill="#f4ead2"/>';
      s += rep(Math.min(8, Math.ceil(l * .5)), i => { const a = -100 + i * 11 + (i > 5 ? 8 : 0), y = 299 + Math.abs(i - 3) * .8; L.push([a, y + 6, 8]); return `<path d="M${a} ${y}v3" stroke="#5a3324"/><ellipse cx="${a}" cy="${y + 7}" rx="3.600" ry="4.600" fill="${x > 1 && i % 2 ? '#ff9fd0' : '#e2452b'}"/>`; });
      if (x > 2) s += '<g fill="#fff" opacity=".92"><path d="M-124 340q4-10 16-8 8-8 20-2 14-4 18 6 12-2 12 8h-66z"/></g><path d="M-72 268l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffe08a" class="gem"/>';
      return { s, L };
    },
  };
  const scaf = { castle: [140, 120, 120, 78], field: [10, 246, 100, 50], lumber: [312, 270, 60, 44], mine: [310, 206, 70, 50], camp: [94, 250, 60, 44], school: [226, 244, 60, 48], smith: [436, 284, 60, 44], altar: [-104, 200, 72, 46], inn: [-104, 292, 64, 40] };
  const works = id => { const [x, y, w, h] = scaf[id]; return `<g class="scf"><path d="M${x} ${y + h}V${y}m${w / 2} ${h}V${y}m${w / 2} ${h}V${y}M${x - 4} ${y + h * .3}h${w + 8}M${x - 4} ${y + h * .7}h${w + 8}" stroke="#d9a35c" stroke-width="3" fill="none"/><g transform="translate(${x + w * .7} ${y + h * .3 - 2})"><g class="ham"><path d="M0 0v-17" stroke="#7a4f30" stroke-width="3"/><path d="M-8-22h15v8H-8z" fill="#cfd8dc"/></g></g></g>`; };
  // 아직 안 지은 건물: 지을 수 있으면 말뚝 친 빈 터, 아니면 풀숲
  const LOT = { smith: [464, 322], altar: [-68, 242], inn: [-70, 332] };
  const lot = (id, ok) => { const [x, y] = LOT[id]; return { L: [], s: ok ? `<ellipse cx="${x}" cy="${y - 4}" rx="44" ry="12" fill="#c9a86a"/><path d="M${x - 38} ${y}v-13m76 13v-13m-62 4v-12m48 12v-12M${x - 38} ${y - 9}q38 7 76 0" stroke="#7a4f30" stroke-width="2.500" fill="none"/><path d="M${x - 3} ${y}v-24h6v24z" fill="#7a4f30"/><path d="M${x - 20} ${y - 40}h40v18h-40z" fill="#f4ead2" stroke="#7a4f30" stroke-width="2"/><path d="M${x} ${y - 37}v12m-6-6h12" stroke="#e2452b" stroke-width="3.500"/>` : rep(5, i => `<ellipse cx="${x - 30 + i * 15}" cy="${y - 4 - i % 2 * 5}" rx="13" ry="9" fill="${i % 2 ? '#2f6a4c' : '#3a7a56'}"/>`) }; };
  const folk = (i, x, y, d) => { const c = ['#f3ead2', '#7fb0c9', '#e2a05b', '#b9c95a', '#d98a78', '#c9b6e0'][i % 6]; return `<g transform="translate(${x} ${y})"><g class="wk w${i % 4}" style="--d:${d}px"><path d="M-4 0q-1-10 4-10t4 10z" fill="${c}"/><circle cy="-12.500" r="3.600" fill="#f4c9a4"/><path d="${i % 3 ? 'M-3.500-14q3.500-4 7 0z' : 'M-7-14q7-6 14 0z'}" fill="${i % 3 ? '#2c2228' : '#d6a94e'}"/>${i % 2 ? '<path d="M4-8h5v5H4z" fill="#a9693c"/>' : ''}</g></g>`; };
  const PH = { dawn: ['#e79aa0', '#ffe3bd', '#c98f9a', '#8d7a90', '', 0], day: ['#62b7de', '#dff3e6', '#8fb6c4', '#6f93a0', '', 0], dusk: ['#f0785f', '#ffdca8', '#d98a78', '#8a7078', '', 0], night: ['#121a3c', '#46598f', '#33416e', '#28355c', '#0a1238', .5] };
  const phase = h => h < 5 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk';

  function land(b, o = {}) {
    const p = o.phase || phase(new Date().getHours()), P = PH[p], n = p === 'night', L = [], up = o.up || [], ct = tr(b.castle);
    const g = (id, x, y) => { const r = b[id] ? D[id](b[id]) : lot(id, b.castle >= G.BLD[id].at); L.push(...r.L); return `<g data-b="${id}" tabindex="-1"><g class="bd">${r.s}</g>${works(id)}</g>`; };
    const tag = (id, x, y) => `<g class="tag" data-b="${id}" transform="translate(${x} ${y})"><rect x="-39" y="-11.500" width="78" height="23" rx="11.500"/><text y="5.300" text-anchor="middle">${b[id] ? `${G.BLD[id].n} ${b[id]}` : b.castle >= G.BLD[id].at ? '빈 터' : `본성 ${G.BLD[id].at}`}</text></g>`;
    const B1 = g('castle'), B2 = ['altar', 'mine', 'inn', 'field', 'smith', 'lumber', 'camp', 'school'].map(i => g(i)).join('');
    const road = ct > 2 ? '#d8ccb2' : '#e9cf9f', ppl = Math.min(8, 1 + Math.floor(Object.values(b).reduce((a, x) => a + x, 0) / 9)), spots = [[178, 262, 44], [212, 330, -40], [150, 240, 50], [66, 250, 60], [330, 326, 46], [240, 248, -34], [28, 316, 60], [290, 262, 40]];
    return `<svg class="${n ? 'nt' : ''}" viewBox="-130 22 660 328" preserveAspectRatio="xMidYMax meet" role="img" aria-label="봉화성 영지, ${{ dawn: '아침', day: '낮', dusk: '노을', night: '밤' }[p]}"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="1" stop-color="${P[1]}"/></linearGradient><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[4] || '#000'}" stop-opacity="0"/><stop offset=".4" stop-color="${P[4] || '#000'}" stop-opacity="${P[5]}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset=".4" stop-color="#ffb84a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
    <rect x="-400" y="0" width="1200" height="240" fill="url(#sk)"/><rect y="-1400" x="-400" width="1200" height="1401" fill="${P[0]}"/>
    ${n ? `<circle cx="318" cy="72" r="19" fill="#fdf3d0"/><circle cx="310" cy="67" r="17" fill="${P[0]}"/>${rep(26, i => `<circle class="st s${i % 3}" cx="${(i * 83) % 660 - 130}" cy="${44 + (i * 37) % 74}" r="${1 + i % 3 * .4}" fill="#fff"/>`)}` : `<circle cx="${p === 'dawn' ? 78 : 312}" cy="${p === 'day' ? 66 : 82}" r="${p === 'day' ? 21 : 27}" fill="${p === 'day' ? '#fff6c9' : '#fff1cf'}"/><g class="cld" fill="#fff" opacity="${p === 'day' ? .9 : .7}"><path d="M20 70q14-12 30-3 14-13 32 0 16-4 22 8H8q2-6 12-5M262 58q12-9 24-2 14-9 24 3 12 0 14 7h-74q3-8 12-8"/></g>`}
    <path d="M-400 150-300 96l90 60 90-70 70 54 50-58 48-0l30 32 46-54 44 58 52-42 46 50 50-40 36 36 90-50 90 60 90-60 78 50v110h-1200z" fill="${P[2]}"/><path d="M-400 190q100-60 200-20 100-40 200 2 40-46 84-26 40-46 92-8 50-34 100-4 50-34 124 0 100-50 200 0 100-30 200 10v90h-1200z" fill="${P[3]}"/>
    <path d="M-400 214q200-30 400-14 90-40 200-26 120-14 200 22 200-20 400 10v154h-1200z" fill="${p === 'day' ? '#5aa06a' : '#3c7a68'}"/><path d="M-400 240q200-20 400-4 110-30 210-10 100-22 190 6 200-16 400 8v118h-1200z" fill="${p === 'day' ? '#4a8d5e' : '#2f6a5c'}"/>
    ${pine(20, 208, .8)}${pine(382, 204, .85)}${pine(-122, 214, 1)}${pine(446, 222, 1)}${pine(506, 244, 1.2)}${pine(-150, 300, 1.3)}${pine(548, 330, 1.4)}
    ${B1}<path d="M172 350q-14-40 16-70 18-22 5-61h14q14 37-3 65-20 30 14 66z" fill="${road}"/>${ct > 2 ? `<g fill="#b3a484">${rep(9, i => `<ellipse cx="${[200, 203, 205, 201, 196, 190, 187, 190, 197][i]}" cy="${226 + i * 14}" rx="${4 + i * .5}" ry="2.400"/>`)}</g>` : ''}
    ${B2}${ct > 0 ? rep(ct + 1, i => { const x = i % 2 ? 216 + i * 4 : 172 - i * 3, y = 240 + i * 17; L.push([x, y - 14, 11]); return `<path d="M${x} ${y}v-11" stroke="#7d7480" stroke-width="3"/><path d="M${x - 5} ${y - 11}h10v-7h-10z" fill="#c4b8a0"/><path d="M${x - 7} ${y - 18}h14l-7-5z" fill="#8a7f6c"/>`; }) : ''}
    ${rep(ppl, i => folk(i, ...spots[i]))}
    ${n ? `<rect x="-400" y="60" width="1200" height="300" fill="url(#ng)" pointer-events="none"/><g pointer-events="none">${L.map(([x, y, r]) => `<circle class="glw" cx="${x}" cy="${y}" r="${r * 1.35}" fill="url(#gl)"/>`).join('')}${rep(9, i => `<circle class="ffl s${i % 3}" cx="${20 + i * 43}" cy="${236 + (i * 29) % 90}" r="1.900" fill="#e9ff9a"/>`)}</g>` : `<g class="brd" fill="none" stroke="#fff6e0" stroke-width="2" stroke-linecap="round"><path d="M100 84q5-6 9 0 5-6 9 0M130 72q4-5 7 0 4-5 7 0M86 66q3-4 6 0 3-4 6 0"/></g>`}
    ${(o.team || []).map(([id, t], i) => `<g transform="translate(${[158, 226, 192][i]} ${[284, 296, 318][i]})"><g class="wk h${i}" style="--d:${[26, -22, 20][i]}px;--s:${[1, -1, 1][i]}">${ART.hero(id, 0, t).replace('<svg ', '<svg x="-17" y="-36" width="34" height="38" ')}</g></g>`).join('')}
    ${tag('castle', 200, 232)}${tag('mine', 354, 268)}${tag('field', 46, 334)}${tag('camp', 122, 308)}${tag('school', 262, 309)}${tag('lumber', 346, 337)}${tag('altar', -68, 256)}${tag('inn', -66, 340)}${tag('smith', 466, 340)}${[['altar', -68, 178], ['inn', -72, 299], ['smith', 456, 258]].map(([k, x, y]) => o.got && o.got[k] ? `<g data-take="${k}" transform="translate(${x} ${y})"><g class="bub"><path d="M-24-14a14 14 0 0 1 14-14h20a14 14 0 0 1 0 28H5l-5 7-5-7h-5a14 14 0 0 1-14-14z" fill="#fffaf0"/>${ART.icon({ altar: 'soul', inn: 'token', smith: 'gear' }[k]).replace('<svg ', '<svg x="-20" y="-23" width="18" height="18" color="#c2321f" ')}<text x="10" y="-8.500" text-anchor="middle">${o.got[k]}</text></g></g>` : '').join('')}</svg>`;
  }
  // 건물 하나만 작은 그림으로
  const memo = {}, look = (id, l) => memo[id + l] ??= `<svg class="lk1" viewBox="${BOX[id]}" aria-hidden="true">${D[id](l).s}</svg>`;
  Object.assign(ART, { land, look, works, LOOK_LV: LV, LOOK_NAME: NAME, lookOf: tr, phase });
})();
