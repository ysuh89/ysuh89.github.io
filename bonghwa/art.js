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
  L.bau = { c: '#6b5638', t: '#e9d9b0', hair: '#241a16', hat: 'sangtu', w: 'gong' };
  const wpn = {
    gong: '<path d="M88 34v14" stroke="#c2321f" stroke-width="4"/><circle cx="88" cy="68" r="21" fill="#a9761d"/><circle cx="87" cy="67" r="18.500" fill="#e8b23a"/><path d="M87 48.500a18.500 18.500 0 0 1 0 37q9-18 0-37" fill="#000" opacity=".14"/><circle cx="87" cy="67" r="9" fill="none" stroke="#a9761d" stroke-width="2.500"/><path d="m66 96 12-17" stroke="#6b4426" stroke-width="4.500" stroke-linecap="round"/><circle cx="80" cy="76" r="6" fill="#c2321f"/>',
    oar: '<path d="M72 112 84 40" stroke="#7b5230" stroke-width="5" stroke-linecap="round"/><path d="M80 44 82 6q10-6 14 3l-6 37q-6 4-10-2" fill="#b98a55"/><path d="m88 5-3 40" stroke="#8a6238" stroke-width="2"/>',
    trident: '<path d="M66 112 88 26" stroke="#5d6b70" stroke-width="4" stroke-linecap="round"/><path d="M79 26 82 6m8 20L95 0m2 27 9-17M79 25q10 6 20 5" stroke="#d7e6ea" stroke-width="4" fill="none" stroke-linecap="round"/>',
    axe: '<path d="M70 110 88 26" stroke="#5c3d28" stroke-width="6" stroke-linecap="round"/><path d="M84 28q14-16 26-8-2 18-12 28-8-2-17-8z" fill="#8f9aa0"/><path d="M110 20q-2 18-12 28l-3-1q9-12 10-29z" fill="#dfe8ea"/>',
    ice: '<path d="m70 98 12-46" stroke="#5b8fb0" stroke-width="7" stroke-linecap="round"/><path d="m76 54 4-34 10-18 9 22-4 32q-10 6-19-2" fill="#bfeaff"/><path d="m90 2 9 22-4 32-8 2z" fill="#7fc3e6"/><path d="m82 26 6 18" stroke="#fff" stroke-width="2.500"/>',
    mace: '<path d="m70 100 14-50" stroke="#3a2450" stroke-width="7" stroke-linecap="round"/><path d="m78 52 6-34q12-6 16 4l-8 34q-8 6-14-4" fill="#f0c040"/><path d="M92 16q6 1 8 6l-8 34-5 2z" fill="#b5811c"/><path d="m82 30-5-3m21 3 4-1m-22 14-5-2m20 5 5 0m-9-24 1-5" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>',
    snow: '<circle cx="87" cy="38" r="17" fill="#f4fbff"/><path d="M87 21a17 17 0 0 1 0 34q12-16 0-34" fill="#b9d9ea"/><path d="M78 34q3-6 8-7" stroke="#fff" stroke-width="3" fill="none"/>',
    fire: '<path d="M88 6q22 22 9 44-10 10-22 0-12-20 13-44" fill="#f0502f"/><path d="M87 26q12 12 5 24-6 5-12 0-6-10 7-24" fill="#ffd36b"/>',
    orb: '<path d="M88 4q22 24 9 46-10 10-22 0-12-22 13-46" fill="#5c6cff"/><path d="M87 24q12 12 5 26-6 5-12 0-6-12 7-26" fill="#c9f4ff"/>',
    melt: '<g transform="translate(17 2) scale(.88)"><path d="M70 106 82 46" stroke="#3a2a28" stroke-width="7" stroke-linecap="round"/><rect x="60" y="20" width="46" height="30" rx="5" fill="#4a3a3a"/><path d="M60 38h46v7a5 5 0 0 1-5 5H65a5 5 0 0 1-5-5z" fill="#ff8a1f"/><path d="M66 50q0 10 3 14 4-5 3-14m16 0q0 14 4 18 4-6 3-18" fill="#ffb84a"/><path d="M66 27h14m8 5h12" stroke="#ff8a1f" stroke-width="3"/></g>',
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
    sangtu: '<circle cx="48" cy="9" r="9" fill="#241a16"/><path d="M40 15h16" stroke="#c2321f" stroke-width="5" stroke-linecap="round"/><path d="M25 39q23-12 46 0" stroke="#e9d9b0" stroke-width="7" fill="none"/><path d="M34 58q14 12 28 0 1 13-14 14-14-1-14-14" fill="#241a16"/>',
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
  // 얼굴: 영웅마다 눈·눈썹·입이 다르다. 전투에서는 외칠 때(ms), 다쳤을 때(mh), 이겼을 때(mj) 표정이 바뀐다
  const K = '#22181a', ln = (d, w = 2.600, c = K) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye = (x, rx, ry, c, y = 47) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${K}"/>${c ? `<ellipse cx="${x}" cy="${y + ry * .3}" rx="${rx * .72}" ry="${ry * .58}" fill="${c}"/>` : ''}<circle cx="${x + rx * .32}" cy="${y - ry * .4}" r="${rx * .36}" fill="#fff"/>`;
  const eyes = (rx, ry, c, y) => eye(43, rx, ry, c, y) + eye(61, rx, ry, c, y);
  const blush = (o = .45, c = '#f08a6c') => `<circle cx="35.500" cy="54" r="4" fill="${c}" opacity="${o}"/><circle cx="67.500" cy="54" r="3.500" fill="${c}" opacity="${o}"/>`;
  const FACE = {
    // 돌쇠: 이를 다 드러내고 웃는 순박한 얼굴
    dol: { e: eyes(2.700, 3.300), b: ln('M36 40.500q6-3.500 11 0M57 40.500q6-3.500 11 0', 4.200, '#2b1d1a'), m: '<path d="M42 53.500h19q-1 9-9.500 9t-9.500-9z" fill="#7a2a22"/><path d="M43 53.500h17l-.5 3.500h-16z" fill="#fff"/>' + blush(.6) },
    // 바람: 한쪽 눈썹을 올린 건방진 웃음
    baram: { e: eyes(3.200, 3.600) + '<path d="M38.500 46.500q4.500-3.500 9 0v-4h-9z" fill="#f6cfa6"/>' + ln('M39 46q4-2 8.500 0', 2.200), b: ln('M37 43l9 .5M56 38.500q6-3.500 11 1', 2.800, '#3a2a24'), m: ln('M45 57q8 2.500 14-4.500', 2.800, '#8a3f30') + ln('M59 52l2 1.500', 2, '#8a3f30') },
    // 초롱: 눈이 동그란 호기심쟁이
    cho: { e: eyes(4.400, 5.800, '#8a5220', 47.500), b: ln('M39 38.500q4-2 7-.5M58 38q4-1.500 7 .5', 2, '#251a1f'), m: '<path d="M47 55.500h10q0 6.500-5 6.500t-5-6.500z" fill="#a33a30"/><path d="M49 60q3-2.500 6 0-3 3.500-6 0z" fill="#ff9a8a"/>' + blush(.75, '#ff7f6a') },
    // 무소: 흉터가 있는 근엄한 얼굴
    muso: { e: eyes(3, 2.600, 0, 48), b: ln('M36.500 43l10.500 1.500M57.500 44.500 68 43', 4, '#222'), m: ln('M46 58h12', 3, '#7a3f30') + ln('M65 49l3.500 9M64.500 54.500l5-1.500', 1.600, '#b0604a') + ln('M47 62.500h9', 1.400, '#dfa57a') },
    // 마루: 송곳니를 드러낸 사나운 웃음
    maru: { e: eyes(3.200, 3.400, '#e8a02c', 48) + ln('M37.500 45.500l10 1.500M66.500 45.500l-10 1.500', 2.200), b: ln('M35.500 39.500 47 44M68.500 39.500 57 44', 3.600, '#2a1d16'), m: '<path d="M41 54q11 4 21-1-1 9.500-10.500 9.500T41 54z" fill="#6b1f1c"/><path d="m44 55 2.500 5 2.500-4.200zm10 .8 2.500 4.200 2.500-5.800z" fill="#fff"/>' + ln('M31 51l6 1M31 56l6-.5M73 50l-5 1.500M73 55l-5 0', 1.800, '#a8622a') },
    // 솔개: 한쪽 눈을 감고 겨누는 얼굴
    sol: { e: ln('M37.500 48.500q5-3 9.500 0', 3) + eye(61, 3.200, 3.400, '#6a7f3a', 48) + ln('M56 45h10', 2.400), b: ln('M36.500 44l9 1M56 41.500l11-1', 3, '#1f1a18'), m: ln('M48 57.500q4-1.500 8 .5', 2.600, '#7a3f30') + '<path d="M40 59q11 9 24-2-3 8-13 8-7 0-11-6z" fill="#1f1a18" opacity=".22"/>' },
    // 연두: 눈웃음 짓는 다정한 얼굴
    yeon: { e: ln('M38 48.500q5-6 10 0M56 48.500q5-6 10 0', 3), b: ln('M39 40.500q4-2.500 8-.5M58 40q4-2 8 .5', 2, '#4a2c22'), m: ln('M46.500 55q5.500 5 11 0', 2.600, '#b0503f') + blush(.8, '#ff8f7a') },
    // 단야: 불꽃 같은 눈의 당찬 얼굴
    dan: { e: eyes(3.600, 4.400, '#d8401f') + ln('M37 43.500q6-3 11 1.500M67 43.500q-6-3-11 1.500M37 43.500l-2.500-1.500M67 43.500l2.500-1.500', 2.400), b: ln('M36 37.500l11 3.500M68 37.500 57 41', 3, '#1d1414'), m: '<path d="M46 55q8 2.500 13-2-1 7-7 7-5 0-6-5z" fill="#8e2a24"/><path d="M47.500 55.500q6 1.200 10.500-1.200l-.6 2q-4.400 1.700-9.400.7z" fill="#fff"/>' + blush(.35) },
    // 서리: 반쯤 감은 얼음빛 눈의 무표정
    seori: { e: eyes(3.900, 4.200, '#6cc4ee', 48) + '<path d="M38 47.500h10v-5H38zM56 47.500h10v-5H56z" fill="#f6cfa6"/>' + ln('M37.500 47h10.500M55.500 47h10.500M37.500 47l-2 1.500M66 47l2 1.500', 2.200), b: ln('M38 41h8M58 41h8', 1.800, '#b4c2d2'), m: ln('M49 57.500h6', 2.200, '#a55f5a') },
    // 하늬: 속눈썹이 긴 도도한 얼굴
    hani: { e: eyes(3.900, 5, '#9a55e8') + ln('M37.500 44.500q5.500-4 10.500 0M66.500 44.500q-5.500-4-10.500 0M37.500 44.500l-3.500-2M38.500 42.500l-2.500-3M66.500 44.500l3.500-2M65.500 42.500l2.500-3', 2.100), b: ln('M39 37.500q4-2.500 8-.5M57 37q4-2 8 .5', 1.800, '#2c1a3a'), m: '<path d="M47.500 56q2.500-2 4.500-.6 2-1.400 4.500.6-4.500 5-9 0z" fill="#d8304a"/><circle cx="62" cy="57.500" r="1.200" fill="#22181a"/>' + blush(.4, '#ff7fa0') },
    // 한별: 한쪽 눈을 찡긋하는 활짝 웃는 얼굴
    byeol: { e: eye(43, 3.900, 4.900, '#2f8f6c') + ln('M56 48.500q5-5.500 10 0', 3), b: ln('M38 40q4-2 8 0M58 41q4-2.500 8 0', 2.200, '#3a231c'), m: '<path d="M43 53.500q9 3 17-1-.5 10-8 10-8 0-9-9z" fill="#9a3028"/><path d="M47 60q4.500-3.500 9.500-.5-4.500 5-9.500.5z" fill="#ff9a8a"/>' + blush(.7) },
    // 바우: 수염 위로 부릅뜬 고집스러운 얼굴
    bau: { e: '<ellipse cx="43" cy="48" rx="4" ry="3.700" fill="#fff"/><ellipse cx="61" cy="48" rx="4" ry="3.700" fill="#fff"/><circle cx="44" cy="48" r="2.200" fill="#22181a"/><circle cx="60" cy="48" r="2.200" fill="#22181a"/>', b: ln('M35.500 42.500l11.500 1.500M68.500 42.500 57 44', 5, '#241a16') + ln('M50.500 43v3m3-3v3', 1.400, '#c98a60'), m: '<path d="M41 57.500q11-6 22 0-5 3-11 1.200-6 1.800-11-1.200z" fill="#3a2a22"/>' + ln('M47 63.500q5-3 10 0', 2.600, '#f0b592') },
  };
  // 웃는 얼굴도 성격대로: 활짝, 싱긋, 씩, 도도하게
  const up = (w = 3.200, c) => ln('M37.500 48.500q5.500-7 10.500 0M56 48.500q5.500-7 10.500 0', w, c), grin = '<path d="M42.500 53h19q-1 10-9.500 10t-9.500-10z" fill="#8e2a24"/><path d="M47 60.500q5-3.500 10 0-5 4.500-10 0z" fill="#ff9a8a"/>', J = (k, x) => FACE[k].j = x;
  J('dol', up(3.600) + FACE.dol.b + FACE.dol.m);
  J('baram', eyes(3.200, 3.600) + FACE.baram.b + '<path d="M44 55q9 3 17-3-1 9-9 9-6 0-8-6z" fill="#8a3f30"/><path d="M45.500 55.500q8 2 14.500-2l-.8 2.800q-6 3-12.500 1.700z" fill="#fff"/>');
  J('cho', eyes(4.600, 6, '#8a5220', 47.500) + '<circle cx="41" cy="50" r="1.300" fill="#fff"/><circle cx="59" cy="50" r="1.300" fill="#fff"/>' + FACE.cho.b + grin + blush(.9, '#ff7f6a'));
  J('muso', FACE.muso.e + FACE.muso.b + ln('M45 57q7 4 14 0', 3, '#7a3f30') + ln('M65 49l3.500 9M64.500 54.500l5-1.500', 1.600, '#b0604a'));
  J('maru', up(3.400) + FACE.maru.b + FACE.maru.m);
  J('sol', FACE.sol.e + FACE.sol.b + ln('M46 57q7 3.500 13-2.500', 2.800, '#7a3f30') + '<path d="M40 59q11 9 24-2-3 8-13 8-7 0-11-6z" fill="#1f1a18" opacity=".22"/>');
  J('yeon', up() + FACE.yeon.b + '<path d="M46 54.500h12q-.5 7-6 7t-6-7z" fill="#a33a30"/>' + blush(.95, '#ff8f7a'));
  J('dan', FACE.dan.e + FACE.dan.b + '<path d="M42.500 53q10 3 19-1-1 11-9.500 11t-9.500-10z" fill="#8e2a24"/><path d="M43 53.200q10 2.600 18-.8l-.5 3q-8.500 3-17 1z" fill="#fff"/>' + blush(.5));
  J('seori', FACE.seori.e + FACE.seori.b + ln('M48 56.500q4 2.800 8 0', 2.200, '#a55f5a') + blush(.5, '#ff9fae'));
  J('hani', up(2.800) + ln('M37.500 48.500l-3.500 1M38.500 46l-3-1.500M66.500 48.500l3.500 1M65.500 46l3-1.500', 2) + FACE.hani.b + '<path d="M46 55q6 2 12 0-1 6-6 6t-6-6z" fill="#d8304a"/><circle cx="62.500" cy="57.500" r="1.200" fill="#22181a"/>' + blush(.6, '#ff7fa0'));
  J('byeol', up() + FACE.byeol.b + FACE.byeol.m);
  J('bau', up(3) + FACE.bau.b + '<path d="M41 57.500q11-6 22 0-5 3-11 1.200-6 1.800-11-1.200z" fill="#3a2a22"/><path d="M45.500 61q6.500 2 13 0-1 6-6.500 6t-6.500-6z" fill="#8e2a24"/><path d="M46 61.200q6 1.600 12 0l-.5 2q-5.500 1.200-11 0z" fill="#fff"/>');
  const MOOD = f => `<g class="m0">${f.e}${f.b}${f.m}</g><g class="ms" display="none">${f.e}${ln('M35.500 38.500 47 43M68.500 38.500 57 43', 3.600)}<ellipse cx="52" cy="58.500" rx="6.500" ry="6" fill="#6b1f1c"/><path d="M47 55.500q5-2.500 10 0l-.8 1.500h-8.400z" fill="#fff"/><path d="M48 62q4-3 8 0-4 3.500-8 0z" fill="#ff8a7a"/></g>`
    + `<g class="mh" display="none">${ln('M38 43.500l8.500 4-8.500 4M66 43.500l-8.500 4 8.500 4', 3)}${ln('M44 60.500q3-4 5.500-1t5.500-.5 5 .5', 2.600, '#7a2a22')}<path d="M70 38q5 6.500 0 9-5-2.500 0-9z" fill="#8fdcff"/></g>`
    + `<g class="mj" display="none">${f.j}</g>`;
  function body(o) {
    const sk = o.skin || '#f6cfa6', dk = o.skin2 || '#dfa57a', foe = !!o.skin;
    const legs = o.horse ? '' : `<path d="M35 98h11v16H33zM51 98h11l2 16H51z" fill="#2d2624"/>`;
    const g = `${o.bk || ''}${legs}<path d="M33 64q15-7 30 0l8 36q-23 9-46 0z" fill="${o.c}"/><path d="M52 61q7 0 11 3l8 36q-9 4-17 4z" fill="#000" opacity=".17"/><path d="m40 62 8 13 8-13" fill="none" stroke="${o.t}" stroke-width="5"/><path d="M29 83q19 7 38 0l1 6q-20 7-40 0z" fill="${o.t}"/><path d="M34 68 24 86" stroke="${o.c}" stroke-width="11" stroke-linecap="round"/><circle cx="23" cy="88" r="5" fill="${sk}"/>`
      + `<ellipse cx="48" cy="42" rx="24" ry="23" fill="${sk}"/><path d="M66 26q12 22-6 36-10 5-19 1 27-4 25-37" fill="${dk}" opacity=".55"/>`
      + (foe ? '' : `<path d="M24 42q-2-27 24-27t24 27q-5-3-8-10-16 5-30 0-3 7-10 10" fill="${o.hair}"/>`)
      + (foe ? `<ellipse cx="44" cy="46" rx="3" ry="4.200" fill="#22181a"/><ellipse cx="61" cy="46" rx="3" ry="4.200" fill="#22181a"/><circle cx="45" cy="44.500" r="1.200" fill="#fff"/><circle cx="62" cy="44.500" r="1.200" fill="#fff"/><path d="m37 37 11 4m20-4-10 4" stroke="#22181a" stroke-width="3.500" stroke-linecap="round"/><path d="M43 55q10 6 19 0z" fill="#5b1d1d"/><path d="m46 55 2-6 3 6zm9 0 2-6 3 6z" fill="#fff"/>` : '')
      + (o.hatb || '') + (o.horn || hats[o.hat] || '') + (o.f ? MOOD(o.f) : '') + (o.x || '') + (wpn[o.w] || '') + `<path d="M62 70 74 82" stroke="${o.c}" stroke-width="10" stroke-linecap="round"/><circle cx="75" cy="83" r="5.500" fill="${sk}"/>${o.ft || ''}`;
    return o.horse ? horse(o.horse) + `<g transform="translate(9 -9) scale(.86)">${g}</g>` : g;
  }
  const F = {
    inf: { c: '#5d4a3a', t: '#d9b26a', skin: '#e2604a', skin2: '#a8362c', w: 'club', horn: '<path d="M41 22q-3-15 7-22 8 8 7 22-7 4-14 0" fill="#f4e6c0"/><path d="M50 1q7 9 5 21l-6 2z" fill="#cdb27c"/><path d="M25 34q-6-12 4-16 3 6 12 5-4 8-16 11m46 0q6-12-4-16-3 6-12 5 4 8 16 11" fill="#2b1b1b"/>' },
    cav: { c: '#3f3a55', t: '#c9a8e0', skin: '#5c8fd0', skin2: '#2f5a99', w: 'spear', horse: '#5a4438', horn: '<path d="M30 24q-9-10-5-22 9 6 13 17zM66 24q9-10 5-22-9 6-13 17z" fill="#f4e6c0"/><path d="M27 30q20-17 42 0-6-16-21-16t-21 16" fill="#20202c"/>' },
    arc: { c: '#6a5530', t: '#f0dca0', skin: '#79b061', skin2: '#46793a', w: 'rock', horn: '<path d="M42 23q-9-7-7-18 11 4 13 16 2-12 13-16 2 11-7 18z" fill="#f4e6c0"/><path d="m23 40-12-9 3 16zm50 0 12-9-3 16z" fill="#79b061"/>' },
  };
  F.sha = { c: '#4a2f6b', t: '#8fd8ff', skin: '#c79be0', skin2: '#8a5cae', w: 'staff', horn: '<path d="M20 48q-4-40 28-42t29 42q-8-14-29-14T20 48" fill="#33204d"/><path d="M30 16q-10-6-8-17 10 3 14 13zM66 16q10-6 8-17-10 3-14 13z" fill="#f4e6c0"/><circle cx="48" cy="20" r="5" fill="#8fd8ff"/>' };
  // 지역별 차림: 0 솔숲(기본), 1 나루의 삿갓, 2 협곡의 두건, 3 고원의 털모자, 4 성터의 녹슨 투구, 5 궁의 금관
  const LOOK = [null,
    { c: '#2f5a6b', t: '#cfe3d8', skin: { inf: ['#58aaa4', '#2f7470'], cav: ['#7d97c9', '#4a6396'], arc: ['#9dbb78', '#64834a'] }, w: { inf: 'oar', cav: 'trident' }, horse: '#4a5a60', hatb: '<path d="M6 33 48 1l42 32q-42 13-84 0" fill="#cfa85e"/><path d="M48 1l42 32q-20 6-42 6.500z" fill="#a47c3a"/><path d="M22 25q26 9 52 0M34 15q14 5 28 0" stroke="#8a642c" stroke-width="2" fill="none"/>' },
    { c: '#7a3420', t: '#ffcf7a', skin: { inf: ['#f08a45', '#b9551f'], cav: ['#cf5e44', '#8f3424'], arc: ['#dcab4a', '#a3761f'] }, w: { inf: 'axe', arc: 'fire' }, horse: '#7d4a2c', hatb: '<path d="M24 40q-2-28 24-28t24 28q-24-13-48 0" fill="#b3261c"/><path d="M48 12q26 0 24 28-10-6-20-7z" fill="#7c1711"/><path d="M23 38q25-13 50 0v7q-25-12-50 0z" fill="#ffcf7a"/><path d="m25 41-15 3 4 8 14-6z" fill="#b3261c"/>' },
    { c: '#dfeaf0', t: '#4f86a8', skin: { inf: ['#a9d6ea', '#6ea3c0'], cav: ['#86b0e6', '#4f7bb5'], arc: ['#bfe3dc', '#80b3aa'] }, w: { inf: 'ice', arc: 'snow' }, horse: '#c9d3da', hatb: '<path d="M22 46q-3-36 26-36t26 36q-26-14-52 0" fill="#5b7f98"/><path d="M48 10q29 0 26 36-10-6-20-7z" fill="#3e5d73"/><path d="M22 43q26-14 52 0" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M24 46v13m48-13v13" stroke="#fff" stroke-width="9" stroke-linecap="round"/>' },
    { c: '#4d4852', t: '#b08a4a', skin: { inf: ['#a5a3b3', '#6f6c7f'], cav: ['#8596a3', '#54636f'], arc: ['#a9ad8f', '#74785a'] }, w: { inf: 'sword' }, horse: '#3c3a40', hatb: '<path d="M22 43q0-33 26-33t26 33q-26-13-52 0" fill="#8a7263"/><path d="M48 10q26 0 26 33-10-5-20-6z" fill="#5f4c42"/><path d="M22 41q26-12 52 0" stroke="#b08a4a" stroke-width="5" fill="none"/><path d="m56 12-5 11 7 5-4 8" stroke="#2b2320" stroke-width="2.500" fill="none"/><circle cx="34" cy="26" r="3" fill="#c06a3a"/><circle cx="66" cy="30" r="2.500" fill="#c06a3a"/>' },
    { c: '#2f1c47', t: '#ffd36b', skin: { inf: ['#c06ad8', '#8639a3'], cav: ['#7a62d6', '#4a3796'], arc: ['#56b89a', '#2f7d66'] }, w: { inf: 'mace', arc: 'orb' }, horse: '#241a33', hatb: '<path d="m25 36-1-17 11 8 13-15 13 15 11-8-1 17q-23-11-46 0" fill="#f0c040"/><path d="m48 12 13 15 11-8-1 17q-11-5-23-5.500z" fill="#b5811c"/><circle cx="48" cy="27" r="3.500" fill="#e2452b"/>' },
    { c: '#26262e', t: '#d8d8e4', skin: { inf: ['#c3cfd0', '#8a9a9c'], cav: ['#a9b6cc', '#75829c'], arc: ['#cfc7dd', '#998fae'] }, w: { inf: 'oar', arc: 'orb' }, horse: '#1f1f27', hatb: '<path d="M4 34q44-16 88 0-44 13-88 0" fill="#17171d"/><path d="M30 29q-1-25 18-25t18 25q-18 6-36 0" fill="#24242c"/><path d="M48 4q19 0 18 25-8 3-13 3.500 2-18-5-28.500z" fill="#0d0d12"/><path d="M30 26q18 6 36 0" stroke="#b3261c" stroke-width="4" fill="none"/><path d="M27 37v22M69 37v22" stroke="#d8d8e4" stroke-width="2.500" stroke-dasharray="3 3"/>' },
    { c: '#f3f0ff', t: '#e8b23a', skin: { inf: ['#ffc7a0', '#d98f64'], cav: ['#b5d2ff', '#7ba0dc'], arc: ['#c8ecc0', '#8fbf86'] }, w: { inf: 'mace', arc: 'snow' }, horse: '#e6ecff', hatb: '<path d="M20 44q-8-12 5-17 0-14 14-14 9-13 21-1 15-1 14 14 11 6 2 18-28-14-56 0" fill="#fff"/><path d="M60 12q15-1 14 14 11 6 2 18-9-5-18-6.500 9-12 2-25.500" fill="#cfd8f4"/><path d="M22 44q26-13 52 0" stroke="#e8b23a" stroke-width="5" fill="none"/><circle cx="48" cy="37" r="4" fill="#59c3ff"/>' }];
  const HORN = '<path d="M27 26q-14-8-11-25 13 6 19 20zM69 26q14-8 11-25-13 6-19 20z" fill="#f4e6c0"/><path d="M80 1q3 17-11 25l-3-2q11-8 14-23" fill="#cdb27c"/>';
  const cape = (a, b) => `<path d="M30 64Q4 84 0 116h96Q92 84 66 64z" fill="${a}"/><path d="M62 64q28 20 34 52H72z" fill="${b}"/>`;
  // 지역 대장. 몸집은 화면에서 키우고, 여기서는 생김새만 정한다
  const BOSS = [
    { c: '#5a3b22', t: '#c9a05a', skin: ['#a5683e', '#6f4224'], w: 'club', horse: '#4a3020', hatb: '<path d="M20 48q-6-42 28-42t28 42q-28-18-56 0" fill="#4a2f1c"/><path d="m24 18-10-14 18 6zm48 0 10-14-18 6z" fill="#4a2f1c"/><path d="M30 14q18-10 36 0M26 26q22-10 44 0" stroke="#7a5232" stroke-width="3" fill="none"/>', horn: '', x: '<ellipse cx="53" cy="53" rx="11" ry="8" fill="#d99a72"/><circle cx="49" cy="53" r="2.200" fill="#5b2d1a"/><circle cx="57" cy="53" r="2.200" fill="#5b2d1a"/><path d="M40 60q-6-3-7-13m33 13q6-3 7-13" stroke="#fff3d6" stroke-width="6" fill="none" stroke-linecap="round"/>' },
    { c: '#1f4a55', t: '#8fe0d0', skin: ['#4f9fae', '#2a6673'], w: 'trident', horse: '#2f5a5c', bk: '<path d="M22 40Q4 80 10 112q14-10 20-40zM74 40q18 40 12 72-14-10-20-40z" fill="#12282c"/>', hatb: '<path d="M20 50Q14 8 48 8t28 42q-4 14-8 20-2-26-10-36-12 4-26 0-6 12-6 36-4-8-6-20" fill="#12282c"/><path d="M30 14q-8 14-8 34m44-34q10 14 8 36" stroke="#3f8f6a" stroke-width="4" fill="none" stroke-linecap="round"/>', horn: HORN },
    { c: '#3a2624', t: '#ff8a1f', skin: ['#6b3a30', '#3f1f1a'], w: 'melt', bk: cape('#7c1711', '#4f0e0a'), hatb: '<path d="M22 44q0-36 26-36t26 36q-26-12-52 0" fill="#4a3a3a"/><path d="M48 8q26 0 26 36-10-5-20-6z" fill="#2e2222"/><path d="M22 42q26-12 52 0M48 9v26" stroke="#ff8a1f" stroke-width="4.500" fill="none"/>', horn: HORN, x: '<path d="m30 50 6 5-2 7m32-8-5 5 3 6M40 72l6 8-4 8" stroke="#ffb02e" stroke-width="3" fill="none" stroke-linecap="round"/>' },
    { c: '#eaf3f8', t: '#6fb4d8', skin: ['#c5e2ef', '#8fb8cc'], w: 'ice', bk: '<path d="M22 36Q-2 78 4 114q20-6 28-44zM74 36q24 42 18 78-20-6-28-44z" fill="#f7fbfd"/>', hatb: '<path d="M22 48Q18 10 48 10t26 38q-6-16-26-17-20 1-26 17" fill="#f7fbfd"/><circle cx="48" cy="7" r="9" fill="#f7fbfd"/><path d="m34 6 28 3" stroke="#6fb4d8" stroke-width="4" stroke-linecap="round"/>', horn: HORN, x: '<path d="M34 38q5-3 9 0m16 0q5-3 9 0M34 57q4 3 7 2m27-2q-4 3-7 2" stroke="#6d95ab" stroke-width="2" fill="none"/>' },
    { c: '#3c3844', t: '#b08a4a', skin: ['#c9c6b8', '#928f80'], w: 'sword', horse: '#2a282e', bk: cape('#54303a', '#371d25'), hatb: '<path d="M20 46q0-38 28-38t28 38q-28-14-56 0" fill="#6d6470"/><path d="M48 8q28 0 28 38-10-6-22-7z" fill="#474050"/><path d="M20 44q28-13 56 0" stroke="#b08a4a" stroke-width="6" fill="none"/><path d="M46 9q-4-14 8-20 0 8 14 8-12 4-16 13z" fill="#8f2b3a"/><path d="m60 12-6 12 8 6-3 9" stroke="#1d1a20" stroke-width="3" fill="none"/>', horn: '', x: '<ellipse cx="44" cy="46" rx="6" ry="6.500" fill="#1d1a20"/><ellipse cx="61" cy="46" rx="6" ry="6.500" fill="#1d1a20"/><circle cx="45" cy="46" r="2.400" fill="#7fe0ff"/><circle cx="62" cy="46" r="2.400" fill="#7fe0ff"/><path d="M42 58h22M46 55v6m5-6v6m5-6v6m5-6v6" stroke="#4a473c" stroke-width="2"/>' },
    { c: '#7a1430', t: '#ffd36b', skin: ['#d2503f', '#8f2a24'], w: 'mace', bk: cape('#3a1d66', '#24104a'), hatb: '<path d="m20 36-4-26 15 11L48-3l17 24 15-11-4 26q-28-14-56 0" fill="#f6c93c"/><path d="m48-3 17 24 15-11-4 26q-12-6-28-7z" fill="#c08a1c"/><circle cx="48" cy="22" r="5.500" fill="#5cc8ff"/><circle cx="28" cy="27" r="3" fill="#e2452b"/><circle cx="68" cy="27" r="3" fill="#e2452b"/>', horn: HORN, x: '<path d="M28 52q2 26 24 30 20-4 20-32-6 10-12 9-8-5-14 0-10 0-18-7" fill="#2b1420"/><path d="M45 61q7 5 14 0z" fill="#fff"/>' },
    { c: '#20242e', t: '#7fe0c8', skin: ['#b7c9c6', '#7f9693'], w: 'oar', horse: '#2a3038', bk: cape('#14171e', '#090b10'), hatb: '<path d="M-2 42 48-4l50 46q-50 18-100 0" fill="#4a4336"/><path d="m48-4 50 46q-24 8.500-50 9z" fill="#2c281f"/><path d="M14 29q34 13 68 0M29 15q19 8 38 0" stroke="#766b54" stroke-width="2.500" fill="none"/>', horn: '', x: '<ellipse cx="44" cy="50" rx="5.500" ry="5" fill="#0e1218"/><ellipse cx="61" cy="50" rx="5.500" ry="5" fill="#0e1218"/><circle cx="44.500" cy="50" r="2.500" fill="#7fffd9"/><circle cx="61.500" cy="50" r="2.500" fill="#7fffd9"/><path d="M36 61q0 20 14 30 16-8 18-30-15 8-32 0" fill="#e4ebe8"/><path d="M54 64q-2 14-4 27 16-8 18-30-6 3-14 3" fill="#aebdb9"/>' },
    { c: '#3f8fb5', t: '#ffe08a', skin: ['#8fd6c4', '#4d9c90'], w: 'orb', horse: '#e6ecff', bk: '<path d="M30 70Q-14 74 2 108q14 16 40 8Q8 108 34 88z" fill="#5fb8a8"/><path d="M2 100q8 18 40 16-26-4-24-20z" fill="#3a8a80"/><path d="M66 64q36 8 32 40-6 10-20 12 12-26-14-36z" fill="#4d9c90"/><g fill="#fff"><circle cx="8" cy="110" r="10"/><circle cx="22" cy="113" r="9"/><circle cx="88" cy="112" r="11"/><circle cx="74" cy="114" r="8"/></g>', hatb: '<path d="M22 44q-4-34 26-34t26 34q-7-9-12-20-3 9-8 12-3-8-7-12-4 9-9 12-4-3-6-9-4 9-10 17" fill="#2c6fa0"/><path d="M31 20Q17 12 18-6m1 12L8 0m59 20q14-8 13-26m-1 12L90 0" stroke="#ffe9b0" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="48" cy="25" r="5" fill="#ffe08a"/>', horn: '', x: '<path d="M39 56Q22 54 16 70m50-14q18-2 24 14" stroke="#ffe9b0" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M34 66h26M36 76h26" stroke="#ffe08a" stroke-width="2.500" opacity=".7"/>' }];
  for (const k in FACE) L[k].f = FACE[k];
  const svg = (o, crop) => `<svg viewBox="${crop ? '14 -3 70 70' : '-4 -6 112 124'}" aria-hidden="true">${body(o)}</svg>`;
  // 각성 단계별 차림: 1 망토, 2 어깨 갑옷, 3 날개와 후광. 앞 단계의 것도 함께 입는다. 색을 안 봐도 윤곽으로 구분되게 한다
  const TIER = [null, ['#ff5a34', '#ffc65c'], ['#2f9be8', '#b8f1ff'], ['#9a55e8', '#f3d2ff']];
  function worn(t) {
    const [a, b] = TIER[t], dk = ['', '#a82a14', '#15599b', '#5c2aa8'][t], G2 = '#ffd96b';
    const feather = m => `<g class="wg${m < 0 ? ' r' : ''}" transform="translate(${m < 0 ? 96 : 0} 0) scale(${m} 1)"><path d="M36 76Q12 74 0 50 10 56 16 54 0 44-3 24 8 34 15 33 4 20 6 2 24 14 32 40 38 58 36 76z" fill="${a}"/><path d="M36 74Q18 70 8 54q9 4 14 1Q8 44 5 30q9 7 15 5-7-11-7-22 12 12 17 30 5 16 6 31z" fill="#f4e6ff"/></g>`;
    const cape = `<g class="cp"><path d="M33 62Q14 72 8 90 4 102-1 109q13 5 24-1 12 6 25 0 13 6 25 0 12 5 22 0Q88 100 84 88 78 70 64 62z" fill="${a}"/><path d="M48 66q-3 24 0 42 13 6 25 0 12 5 22 0-7-9-11-20Q78 70 64 62z" fill="${dk}"/><path d="M-1 109q13 5 24-1 12 6 25 0 13 6 25 0 12 5 22 0" fill="none" stroke="${G2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const pad = (x, m) => `<g transform="translate(${x} 68) scale(${m} 1)"><path d="M-12 9Q-15-9 3-9 12-7 11 6 0 3-12 9z" fill="${a}" stroke="${G2}" stroke-width="3" stroke-linejoin="round"/><circle cx="-2" cy="-1.500" r="2.600" fill="${b}"/></g>`;
    return { bk: (t > 2 ? `<circle cx="48" cy="36" r="36" fill="none" stroke="${G2}" stroke-width="4.500"/>${feather(1)}${feather(-1)}` : '') + cape, ft: t > 1 ? pad(30, 1) + pad(68, -1) : `<path d="M36 65q12 7 26 0" stroke="${G2}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="49" cy="68" r="4.500" fill="${a}" stroke="${G2}" stroke-width="2"/>` };
  }
  const hero = (id, crop, t = 0) => t ? `<svg class="aw" viewBox="${crop ? '14 -3 70 70' : '-4 -6 112 124'}" aria-hidden="true">${body({ ...L[id], t: '#ffd96b', ...worn(t) })}</svg>` : svg(L[id], crop), foe = (c, look = 0, bi) => {
    if (bi >= 0) { const b = BOSS[bi]; return svg({ ...b, skin: b.skin[0], skin2: b.skin[1], horse: c === 'cav' ? b.horse || '#3a3034' : '' }); }
    const l = LOOK[look], f = F[c]; if (!l) return svg(f); if (c === 'sha') return svg({ ...f, c: l.c, t: l.t });
    return svg({ ...f, c: l.c, t: l.t, skin: l.skin[c][0], skin2: l.skin[c][1], w: l.w[c] || f.w, hatb: l.hatb, horn: f.horn, horse: f.horse && l.horse });
  };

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
  const CHP = [['#f0906a', '#ffe0b0', '#3f7d66'], ['#9fb8bb', '#e8ead8', '#5d7f78'], ['#c4513c', '#ffc08a', '#9a5238'], ['#7fb2d0', '#eef6f8', '#c6dbe2'], ['#6d5a78', '#e8a890', '#5f5a55'], ['#3a2450', '#c04a6a', '#3f2f4c'], ['#1c2636', '#5f8f94', '#24333c'], ['#7fa6e8', '#ffe6c8', '#dfe6f7']];
  function field(ch) {
    const [a, b, c] = CHP[ch % 8];
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(a, b, 'fk')}<rect width="400" height="300" fill="url(#fk)"/><circle cx="90" cy="52" r="24" fill="#fff" opacity=".55"/><path d="M0 120 60 62l44 46 50-72 60 76 54-48 52 50 40-34 40 40v80H0z" fill="${a}" opacity=".7"/><path d="M0 142q70-40 140-10 80-36 140 0 60-24 120 0v60H0z" fill="${c}" opacity=".7"/><path d="M0 150q200-26 400 0v150H0z" fill="${c}"/><path d="M0 206q200-20 400 0v94H0z" fill="#000" opacity=".12"/>${ch % 8 === 4 ? '<path d="M20 140v-34h14v-12h16v20h14v28zM330 142v-46h18v14h12v-8h16v40z" fill="#4b4650"/>' : ch % 8 === 5 ? '<path d="m40 146 8-50 10 30 8-46 14 66zM330 146l10-60 10 36 10-26 12 50z" fill="#2a1836"/>'
      : ch % 8 === 6 ? '<path d="M0 150q100-16 200 0t200 0v52q-100-14-200 0T0 202z" fill="#4f8b90" opacity=".6"/><path d="M20 172q30-7 60 0m60 14q34-8 70 0m60-16q30-7 60 0" stroke="#bfe9e2" stroke-width="3" fill="none" opacity=".6"/><g fill="#d8301f"><circle cx="40" cy="126" r="8"/><circle cx="364" cy="120" r="9"/></g><path d="M40 134v26m324-31v32" stroke="#10151c" stroke-width="4"/><circle cx="40" cy="126" r="3.500" fill="#ffd36b"/><circle cx="364" cy="120" r="4" fill="#ffd36b"/>'
      : ch % 8 === 7 ? '<g fill="#fff"><path d="M-10 162q4-22 28-18 10-22 34-10 24-6 26 18 16 2 14 14H-10zM300 166q2-20 24-18 8-22 34-14 22-8 28 14 20 0 22 20H300z" opacity=".95"/><path d="M120 60q4-12 18-8 10-12 24-2 16-2 16 12h-58zM250 40q4-9 14-6 10-9 20 0 12-2 12 8h-46z" opacity=".8"/></g><path d="M186 146v-34h28v34z" fill="#e2c07a"/><path d="M174 114q14-3 18-14h16q4 11 18 14-26-7-52 0" fill="#4a6ab0"/>' : pine(30, 158, 1.1, ch % 8 === 3 ? '#8fb5bd' : ch % 8 === 2 ? '#6d3a2c' : '#1f5b50') + pine(368, 160, 1.25, ch % 8 === 3 ? '#8fb5bd' : ch % 8 === 2 ? '#6d3a2c' : '#1f5b50')}</svg>`;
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
    hunt: '<path d="M4 9Q3 3 7 1q1 4 5 4t5-4q4 2 3 8 1 9-8 14Q3 18 4 9" fill="currentColor"/><path d="m7 10 4 2m6-2-4 2M9 17q3-2 6 0" stroke="#0a2b2a" stroke-width="2" stroke-linecap="round" fill="none"/>',
    fire: '<path d="M13 1q8 8 7 14-2 8-8 8t-8-8q0-6 4-9 0 4 2 5 4-4 3-10" fill="#ff7a3c"/><path d="M12 12q5 4 3 8-3 3-6 0-2-4 3-8" fill="#ffd96b"/>',
    bolt: '<path d="M14 1 4 14h6l-2 9 12-14h-7z" fill="#ffd96b"/><path d="M14 1 9 14h1l-2 9 5-13z" fill="#fff3c0"/>',
    ice: '<path d="M12 1v22M2.500 6.500l19 11m0-11-19 11" stroke="#9fe0ff" stroke-width="2.600" stroke-linecap="round"/><path d="m9 3 3 3 3-3M9 21l3-3 3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    mist: '<path d="M3 8q4-4 8 0t9-1M2 13q5-4 9 0t11-1M5 18q3-3 7 0t8-1" stroke="#cfe6e4" stroke-width="2.800" fill="none" stroke-linecap="round"/>',
    gear: '<path d="M12 2 20 5v7q0 7-8 10-8-3-8-10V5z" fill="currentColor"/><path d="M12 6v11M8.500 9.500h7" stroke="#0a2b2a" stroke-width="2.400" stroke-linecap="round"/>',
    crit: '<path d="m20 2-1 5L9.500 16.500 7 14l9.500-9.500z" fill="#eef5f7"/><path d="m20 2-1 5L9.500 16.500l-1.200-1.200z" fill="#9fb4be"/><path d="m5 12 7 7M8 16l-5 5" stroke="#e8b23a" stroke-width="2.800" stroke-linecap="round"/>',
    spd: '<path d="M5 21 16 8" stroke="#a9693c" stroke-width="2.600" stroke-linecap="round"/><path d="m21 2-1.500 8-4.500-1-2-4z" fill="#eef5f7"/><path d="m21 2-1.500 8-4.500-1z" fill="#9fb4be"/><path d="M3 7h6M2 11h5" stroke="#59c3ff" stroke-width="2" stroke-linecap="round"/>',
    ls: '<path d="M6 22 14 5" stroke="#a9693c" stroke-width="2.600" stroke-linecap="round"/><path d="M12 4q6-4 10 1 0 6-5 9-3-2-7-3z" fill="#eef5f7"/><path d="M22 5q0 6-5 9l-1.500-1Q19 9 19.500 2.800z" fill="#e2452b"/>',
    adv: '<path d="M8 2q12 9 0 20" fill="none" stroke="#c08a56" stroke-width="2.800" stroke-linecap="round"/><path d="M8 2v20" stroke="#eef5f7" stroke-width="1.400"/><path d="M3 12h15" stroke="#a9693c" stroke-width="2"/><path d="m22 12-6-3.500v7z" fill="#f6cf5b"/>',
    guard: '<path d="M4 4l5-2q3 3 6 0l5 2 1 6-3 1v10H6V11l-3-1z" fill="#9fb4be"/><path d="M15 2l5 2 1 6-3 1v10h-5V4q1 0 2-2" fill="#6f8794"/><path d="M6 13h12M6 17h12" stroke="#e8b23a" stroke-width="1.800"/>',
    rage: '<path d="M4 5l5-3 3 4 3-4 5 3-1 7-2-1 2 11H5L7 11l-2 1z" fill="#5b7be0"/><path d="M15 2l5 3-1 7-2-1 2 11h-6L12 6z" fill="#3d57b5"/><path d="m13 9-4 6h3l-1 5 5-7h-3l1-4z" fill="#ffd96b"/>',
    regen: '<path d="M4 5l5-3 3 4 3-4 5 3-1 7-2-1 2 11H5L7 11l-2 1z" fill="#7fb069"/><path d="M15 2l5 3-1 7-2-1 2 11h-6L12 6z" fill="#56874a"/><path d="M12 11v8m-4-4h8" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
    th: '<path d="M4 4l5-2q3 3 6 0l5 2 1 6-3 1v10H6V11l-3-1z" fill="#8a5a8f"/><path d="M15 2l5 2 1 6-3 1v10h-5V4q1 0 2-2" fill="#643c69"/><path d="m8 9 1.500 4L11 9m2 0 1.500 4L16 9m-7.500 6 1.500 4 1.500-4m1.500 0 1.500 4 1.500-4" fill="#f4e6c0"/>',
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
