// 봉화성 엔진: 화면과 무관한 규칙·수치만 둔다. Node에서도 그대로 돌아간다(balance.js 참고).
const G = (() => {
  const CLS = { inf: '보병', cav: '기병', arc: '궁병' };
  const BEATS = { inf: 'cav', cav: 'arc', arc: 'inf' };           // 보병 > 기병 > 궁병 > 보병
  const ADV = 1.6, DIS = 0.65;
  // 진형 보너스: 병종을 어떻게 모았는지에 따라 팀 전체가 강해진다. [공격, 체력]
  const FORMS = { 5: ['외길진', .2, .2], 41: ['외길진', .2, .2], 32: ['쌍두진', .15, .15], 311: ['세모진', .15, 0], 221: ['균형진', 0, .15], 4: ['외길진', .2, .2], 3: ['세모진', .15, 0] };
  const formOf = t => { const c = {}; for (const id of t) if (id) c[HEROES[id].c] = (c[HEROES[id].c] || 0) + 1; const k = Object.values(c).sort((a, b) => b - a), key = k.join(''); const f = FORMS[key] || (k[0] >= 3 ? FORMS[3] : null); return f ? { n: f[0], atk: f[1], hp: f[2] } : { n: '', atk: 0, hp: 0 }; };

  // hp/atk: 1레벨 능력치, iv: 공격 간격(초), p: 실제 승률에 맞춘 전투력 보정(보호막·회복 같은 가치를 반영)
  const HEROES = {
    dol:   { n: '돌쇠', r: 'R',   c: 'inf', hp: 705, atk: 49, iv: 1.9, p: 1.159, u: { k: 'stun',  n: '떡메치기',   m: 2.4, d: '앞의 적이나 주술사를 크게 때려 2초 기절시키고 기력을 없앱니다.' } },
    baram: { n: '바람', r: 'R',   c: 'cav', hp: 485, atk: 52.5, iv: 1.2, p: 1.117, u: { k: 'nuke',  n: '질풍 돌파',   m: 3.9, d: '체력이 가장 낮은 적에게 돌진합니다.' } },
    cho:   { n: '초롱', r: 'R',   c: 'arc', hp: 540, atk: 73.5, iv: 1.3, p: 0.916, u: { k: 'row',   n: '불화살',     m: 1.9, d: '앞줄의 적 모두에게 불화살을 쏩니다.' } },
    muso:  { n: '무소', r: 'SR',  c: 'inf', hp: 795, atk: 41.5, iv: 1.6, p: 1.281, u: { k: 'shield',n: '철벽진',     m: 2.7, d: '아군 모두에게 피해를 막는 보호막을 씌웁니다.' } },
    maru:  { n: '마루', r: 'SR',  c: 'cav', hp: 665, atk: 62.5, iv: 1.2, p: 0.957, u: { k: 'drain', n: '범의 이빨',   m: 4.0, d: '적 하나를 물어뜯고 준 피해의 절반만큼 회복합니다.' } },
    sol:   { n: '솔개', r: 'SR',  c: 'arc', hp: 620, atk: 89, iv: 1.75, p: 1.030, u: { k: 'snipe', n: '매의 눈',     m: 4.6, d: '주술사나 공격력이 가장 높은 적을 꿰뚫습니다.' } },
    yeon:  { n: '연두', r: 'SR',  c: 'arc', hp: 505, atk: 50, iv: 1.3, p: 1.278, u: { k: 'heal',  n: '약초 달이기', m: 3.2, d: '아군 모두의 체력을 회복합니다.' } },
    dan:   { n: '단야', r: 'SSR', c: 'inf', hp: 875, atk: 62, iv: 1.3, p: 1.012, u: { k: 'row',   n: '달구벼락',   m: 2.8, d: '앞줄의 적 모두를 달군 칼로 벱니다.' }, evo: { n: '쌍 달구벼락', d: '앞줄을 벤 칼바람이 뒷줄까지 절반의 피해로 휩쓉니다.' } },
    seori: { n: '서리', r: 'SSR', c: 'cav', hp: 720, atk: 73.5, iv: 1.1, p: 0.925, u: { k: 'nuke',  n: '서릿발 창',   m: 5.0, d: '체력이 가장 낮은 적을 꿰뚫습니다.' }, evo: { n: '서릿발 연창', d: '꿰뚫은 뒤 다음으로 지친 적을 한 번 더 찌릅니다.' } },
    hani:  { n: '하늬', r: 'SSR', c: 'arc', hp: 705, atk: 84, iv: 1.2, p: 0.948, u: { k: 'all',   n: '별똥 화살비', m: 1.8, d: '모든 적에게 화살비를 내립니다.' }, evo: { n: '별똥 소나기', d: '화살비가 약하게 한 번 더 쏟아집니다.' } },
    // from: 공개 시각. 그 전에는 영입에 나오지 않고 그림자로만 예고된다. 공개 뒤 3일은 같은 등급의 절반이 이 영웅이다
    byeol: { n: '한별', r: 'SR',  c: 'cav', hp: 590, atk: 56.5, iv: 1.2, p: 1.082, from: Date.parse('2026-12-25T00:00+09:00'), u: { k: 'rally', n: '새벽 깃발', m: .35, d: '깃발을 올려 6초 동안 아군 모두의 공격력을 35% 높입니다.' } },
    bau:   { n: '바우', r: 'R',   c: 'inf', hp: 745, atk: 46, iv: 1.5, p: 1.032, from: Date.parse('2026-12-28T00:00+09:00'), u: { k: 'taunt', n: '징 울리기', m: 5, d: '징을 쳐서 5초 동안 적의 눈길을 모두 끕니다. 그동안 받는 피해가 45% 줄어듭니다.' } },
    noeul: { n: '노을', r: 'SSR', c: 'arc', hp: 625, atk: 64.5, iv: 1.3, p: 1.175, from: Date.parse('2026-12-31T00:00+09:00'), u: { k: 'dusk', n: '해질녘 가락', m: 1.4, d: '비파를 울려 모든 적을 때리고 5초 동안 느리게 만듭니다. 느려진 적은 광폭해지지 못합니다.' }, evo: { n: '밤을 부르는 가락', d: '필살기에 맞은 적은 느려진 동안 공격력도 20% 줄어듭니다.' } },
    geum:  { n: '그믐', r: 'R',   c: 'cav', hp: 360, atk: 35.5, iv: 1.15, p: 1.518, from: Date.parse('2027-01-03T00:00+09:00'), u: { k: 'steal', n: '기력 훔치기', m: 2.5, d: '기력이 가장 많은 적을 베고, 그 기력의 절반 이상을 빼앗아 아군에게 나눠 줍니다. 대장에게서는 거의 다 빼앗습니다.' } },
    nuri:  { n: '누리', r: 'SSR', c: 'inf', hp: 680, atk: 53, iv: 1.35, p: 1.267, from: Date.parse('2027-01-06T00:00+09:00'), u: { k: 'dawn', n: '해돋이', m: 2.6, d: '앞줄의 적 모두를 월도로 베고, 자신에게 보호막을 두릅니다.' }, evo: { n: '한낮의 해돋이', d: '보호막을 아군 모두에게 나눠 줍니다.' } },
  };
  const DAY = 864e5, UP_MS = 3 * DAY;
  const released = (id, now = Date.now()) => !(HEROES[id].from > now);
  const pickup = (now = Date.now()) => Object.keys(HEROES).find(k => HEROES[k].from <= now && now < HEROES[k].from + UP_MS);
  const upcoming = (now = Date.now()) => Object.keys(HEROES).filter(k => !released(k, now)).sort((a, b) => HEROES[a].from - HEROES[b].from);
  const RATE = { R: 0.6, SR: 0.32, SSR: 0.08 }, PITY = 20;
  const STAR_COST = [1, 2, 3, 4, 5];
  // 별 5개를 채운 영웅의 남는 재료는 혼이 된다. 혼으로 다른 영웅의 별 재료를 사거나, 별 5개 영웅을 끝없이 각성시킨다
  const SOUL = { R: 1, SR: 3, SSR: 10 }, SOUL_BUY = { R: 3, SR: 10, SSR: 30 };

  // 기본 공격 k와 늘 켜져 있는 특성 v(1단계 값). 특성은 10레벨에 열리고 별과 각성으로 강해진다
  const KIT = {
    dan: { k: 'cleave', b: ['크게 휘두르기', '앞의 적을 베고, 옆의 적에게도 3분의 1의 피해를 줍니다.'], n: '달아오른 피', v: .35, d: v => `체력을 잃을수록 세집니다. 바닥에 가까우면 피해 +${v}%` },
    seori: { k: 'pierce', b: ['꿰뚫는 창', '앞의 적을 찌르고, 뒤에 선 적까지 40%의 피해로 꿰뚫습니다.'], n: '연속 처형', v: .35, d: v => `적을 쓰러뜨릴 때마다 기력이 ${v}% 찹니다` },
    hani: { k: 'triple', b: ['세 갈래 화살', '화살 세 발을 여러 적에게 흩뿌립니다.'], n: '별무리', v: .05, d: v => `살아 있는 적 하나마다 피해 +${v}%` },
    muso: { k: 'bash', b: ['방패 밀치기', '방패로 밀쳐 적의 기력을 조금 깎습니다.'], n: '든든한 등', v: .1, d: v => `무소가 서 있으면 뒷줄 아군이 받는 피해 -${v}%` },
    maru: { k: 'combo', b: ['두 번 할퀴기', '발톱으로 빠르게 두 번 할큅니다.'], n: '궁지의 범', v: .3, d: v => `체력이 절반 아래면 공격 속도 +${v}%` },
    sol: { k: 'aim', b: ['조준 사격', '느리지만 아주 센 화살로 공격력이 가장 높은 적을 노립니다.'], n: '집중', v: .15, d: v => `같은 적을 계속 쏘면 한 발마다 피해 +${v}% (다섯 번까지)` },
    yeon: { k: 'herb', b: ['약초 화살', '적을 맞히고, 가장 지친 아군을 조금 회복시킵니다.'], n: '응급 처치', v: .1, d: v => `체력이 30% 아래로 떨어진 아군을 한 번씩 ${v}% 회복` },
    dol: { k: 'smash', b: ['내려찍기', '느리지만 묵직하게 찍고, 가끔 적을 잠깐 기절시킵니다.'], n: '맷집', v: .3, d: v => `필살기로 받는 피해 -${v}%` },
    baram: { k: 'dash', b: ['기습', '어디에 있든 체력이 가장 낮은 적에게 달려가 찌릅니다.'], n: '첫바람', v: .25, d: v => `싸움을 시작하고 6초 동안 공격 속도 +${v}%` },
    cho: { k: 'flame', b: ['불씨 화살', '맞은 적이 3초 동안 조금씩 불탑니다.'], n: '부채질', v: .16, d: v => `불타는 적에게 주는 피해 +${v}%` },
    byeol: { k: 'flag', b: ['깃대 휘두르기', '적을 때리고, 아군 하나의 기력을 조금 채웁니다.'], n: '새벽 북소리', v: .05, d: v => `한별이 서 있으면 팀 전체 공격 +${v}%` },
    bau: { k: 'gong', b: ['징 울림', '징 소리로 앞줄의 적을 모두 때립니다.'], n: '되갚기', v: .1, d: v => `받은 피해의 ${v}%를 되돌려줍니다` },
    noeul: { k: 'string', b: ['비파 소리', '적 둘을 울려 때리고, 2초 동안 조금 느리게 만듭니다.'], n: '긴 그림자', v: .04, d: v => `느려진 적에게 팀 전체가 주는 피해 +${v}%` },
    geum: { k: 'pinch', b: ['슬쩍 베기', '적을 베면서 기력을 조금 훔쳐 자기 것으로 만듭니다.'], n: '빈 주머니', v: .12, d: v => `기력이 절반이 안 되는 적에게 주는 피해 +${v}%, 대장에게는 언제나 그 세 배` },
    nuri: { k: 'glaive', b: ['월도 춤', '세 번째 공격마다 크게 내려쳐 두 배 가까운 피해를 줍니다.'], n: '다시 뜨는 해', v: .25, d: v => `쓰러지면 싸움마다 한 번, 체력 ${v}%로 다시 일어납니다` },
  };
  // 특성 단계: [조건 이름, 달성했는지]
  const PSTEP = [['10레벨', (S, id) => lvOf(S, id) >= 10], ['별 2개', (S, id) => S.h[id].star >= 2], ['별 4개', (S, id) => S.h[id].star >= 4], ['각성 1', (S, id) => (S.h[id].aw || 0) >= 1], ['각성 6', (S, id) => (S.h[id].aw || 0) >= 6]], PMUL = [0, 1, 1.25, 1.5, 1.8, 2.1];
  const prank = (S, id) => { let n = 0; while (n < 5 && PSTEP[n][1](S, id)) n++; return n; }, pval = (id, n) => KIT[id].v * PMUL[n], pText = (id, n) => KIT[id].d(+(pval(id, n) * 100).toFixed(1));
  // 역할 이름, 한 줄 설명, 언제 쓰면 좋은지
  const ROLES = {
    dol: ['방해꾼', '떡메로 때려 기절시켜 적의 필살기를 막습니다.', '주술사나 필살기가 무서운 적에게 좋습니다.'],
    baram: ['추격수', '이미 지친 적을 쫓아가 마무리합니다.', '적의 수를 빨리 줄이고 싶을 때 좋습니다.'],
    cho: ['앞줄 사냥꾼', '앞줄의 적을 한꺼번에 맞힙니다.', '앞줄에 단단한 적이 버티고 있을 때 좋습니다.'],
    muso: ['수호자', '보호막으로 팀 전체를 지킵니다.', '필살기를 몰아치는 적이나 광폭한 적을 버틸 때 좋습니다.'],
    maru: ['싸움꾼', '물어뜯은 만큼 회복하며 혼자 오래 버팁니다.', '치유할 영웅이 없는 팀에 좋습니다.'],
    sol: ['저격수', '가장 위험한 적을 먼저 꿰뚫습니다.', '뒷줄에 숨은 주술사나 공격력이 높은 적에게 좋습니다.'],
    yeon: ['치유사', '팀 전체의 체력을 채웁니다.', '긴 싸움, 특히 대장과 싸울 때 좋습니다.'],
    dan: ['돌격대장', '맨 앞에서 버티며 앞줄을 통째로 벱니다.', '어느 팀에 넣어도 든든한 앞줄입니다.'],
    seori: ['처형자', '약해진 적 하나를 아주 세게 찔러 끝냅니다.', '한 명씩 확실하게 쓰러뜨리는 팀에 좋습니다.'],
    hani: ['포격수', '모든 적에게 한꺼번에 피해를 줍니다.', '적이 많을 때, 앞뒤를 가리지 않고 때릴 때 좋습니다.'],
    byeol: ['응원단장', '깃발을 올려 팀 전체의 공격력을 높입니다.', '공격력이 높은 영웅이 많을수록 좋습니다.'],
    bau: ['방패막이', '적의 눈길을 모두 끌어 혼자 맞아 줍니다.', '뒷줄을 노리는 돌격대에게 좋습니다.'],
    noeul: ['악사', '비파 가락으로 모든 적을 느리게 만듭니다.', '광폭한 적이나 숫자가 많은 적에게 좋습니다.'],
    geum: ['기력 도둑', '적의 기력을 빼앗아 아군에게 나눠 줍니다.', '필살기가 무서운 대장과 싸울 때 좋습니다.'],
    nuri: ['불사신', '쓰러져도 한 번 다시 일어납니다.', '오래 버텨야 하는 앞줄에 좋습니다.'],
  };
  const FOES = {
    inf: { n: '방망이 도깨비', c: 'inf', hp: 560, atk: 40, iv: 1.5, u: { k: 'stun', n: '방망이질', m: 2 } },
    cav: { n: '멧돼지 도깨비', c: 'cav', hp: 450, atk: 46, iv: 1.2, u: { k: 'nuke', n: '들이받기', m: 3.2 } },
    arc: { n: '돌팔매 도깨비', c: 'arc', hp: 360, atk: 50, iv: 1.3, u: { k: 'snipe', n: '왕돌 던지기', m: 3.2 } },
  };
  FOES.sha = { n: '주술사 도깨비', c: 'arc', art: 'sha', sha: 1, hp: 420, atk: 38, iv: 1.4, u: { k: 'heal', n: '도깨비 부적', m: 4 } };
  // 적 특성: 11단계부터 단계마다 하나씩. d는 효과, tip은 두 번 진 뒤에 보여주는 풀이
  const TRAITS = {
    raid: { n: '돌격대', d: '앞줄을 지나쳐 뒷줄부터 공격합니다.', tip: '뒷줄에도 튼튼한 영웅을 두거나, 무소의 보호막과 연두의 회복으로 버텨 보세요.' },
    fury: { n: '광폭', d: '12초가 지나면 공격력이 두 배가 됩니다.', tip: '오래 끌면 집니다. 서리, 솔개, 하늬처럼 공격이 강한 영웅으로 빨리 끝내 보세요.' },
    sha: { n: '주술사', d: '뒤에 숨은 주술사가 동료를 계속 회복시킵니다.', tip: '돌쇠의 떡메치기는 주술사를 기절시켜 기술을 끊고, 솔개의 매의 눈은 주술사부터 노립니다.' },
    thorn: { n: '가시 갑옷', d: '보병과 기병이 때리면 피해의 일부를 되돌려받습니다.', tip: '궁병은 가시에 찔리지 않습니다. 가까이 붙어야 한다면 회복을 넉넉히 준비하세요.' },
    shade: { n: '그림자', d: '처음 8초 동안 받는 피해가 65% 줄어듭니다.', tip: '기술을 직접 써 보세요. 8초가 지난 뒤에 필살기를 몰아 쓰면 훨씬 세게 들어갑니다.' },
    wall: { n: '밀집 대형', d: '앞줄이 받는 피해가 60% 줄어듭니다.', tip: '단야와 초롱의 앞줄 기술은 대형을 무시합니다. 기병은 뒷줄을 먼저 칠 수 있습니다.' },
  };
  // 지역마다 다른 대장. f는 대장끼리 난이도를 고르게 하는 보정
  const BOSSES = [
    { n: '멧돼지왕 쿵이', f: 1, u: { k: 'back', n: '산울림 돌진', m: 1.9 }, d: '뒷줄 전체를 들이받습니다.', tip: '뒷줄에 튼튼한 영웅을 두거나 보호막과 회복으로 버텨 보세요.' },
    { n: '물귀신 장수', f: .98, u: { k: 'tide', n: '밀물', m: .95 }, d: '모두를 덮치고 기력을 절반으로 줄입니다.', tip: '필살기가 자주 끊기니 평소 공격이 강한 영웅이 유리합니다.' },
    { n: '쇳물 대장', f: .97, u: { k: 'burn', n: '쇳물 붓기', m: .5 }, d: '앞줄에 불을 붙여 5초 동안 계속 피해를 줍니다.', tip: '앞줄에 체력이 높은 영웅을 세우고 연두의 회복을 준비하세요.' },
    { n: '서리 할멈', f: 1, u: { k: 'freeze', n: '눈보라', m: 1.1 }, d: '공격이 가장 강한 두 명을 3초 동안 얼립니다.', tip: '한 명에게 기대지 말고 공격이 고른 팀을 짜 보세요.' },
    { n: '무너진 성주', f: 1.02, u: { k: 'raise', n: '망자의 북', m: .9 }, d: '쓰러진 부하를 되살립니다. 없으면 모두를 공격합니다.', tip: '부하보다 성주를 먼저 쓰러뜨리는 게 좋습니다. 솔개가 가장 강한 적을 노립니다.' },
    { n: '도깨비 왕', f: .98, king: 1, u: { k: 'all', n: '도깨비불', m: 1.2 }, d: '모두를 공격합니다. 체력이 절반 아래로 내려가면 분노해 공격력이 1.5배가 됩니다.', tip: '분노하기 전에 기력을 모았다가 한꺼번에 몰아치세요.' },
    { n: '저승 뱃사공', f: 1, u: { k: 'drown', n: '삼도천 물결', m: 2.2 }, d: '가장 지친 두 명을 물속으로 끌어당깁니다.', tip: '한 명만 지치지 않게 보호막과 회복으로 체력을 고르게 지키세요.' },
    { n: '구름 이무기', f: 1.05, u: { k: 'storm', n: '벼락비', m: 1.1 }, d: '아무에게나 벼락을 여섯 번 떨어뜨립니다.', tip: '벼락은 머릿수가 적을수록 한 명에게 몰립니다. 다섯 명을 끝까지 살려 두세요.' },
  ];
  const CH = ['솔숲 고개', '안개 나루', '붉은 협곡', '얼음 고원', '무너진 성터', '도깨비 궁', '저승 강가', '구름 신단'];

  const BLD = {
    castle: { n: '본성',   d: '모든 건물과 영웅의 최고 레벨을 올립니다.', cost: { wood: 120, iron: 60 },  t: 6 },
    field:  { n: '논',     d: '군량을 거둡니다.',        res: 'food', cost: { wood: 60 },            t: 3 },
    lumber: { n: '벌목장', d: '목재를 모읍니다.',        res: 'wood', cost: { food: 60, wood: 25 },  t: 3 },
    mine:   { n: '철광',   d: '철을 캡니다.',            res: 'iron', cost: { food: 50, wood: 50 },  t: 3 },
    camp:   { n: '병영',   d: '모든 영웅의 능력치를 올립니다.', cost: { food: 80, iron: 50 },         t: 4 },
    school: { n: '서당',   d: '영웅을 키우는 병서를 씁니다.', res: 'book', cost: { food: 70, wood: 70 }, t: 4 },
    // 나중에 짓는 건물: at은 지을 수 있는 본성 레벨. 레벨 0은 빈 터다. 시간이 지나면 물건이 모이고 눌러서 받는다
    smith:  { n: '대장간', at: 8,  t: 3,  cost: { wood: 70, iron: 60 }, d: '시간이 지나면 장비를 만들어 둡니다. 레벨이 오르면 더 좋은 장비를 만듭니다.' },
    altar:  { n: '혼 제단', at: 11, t: 3,  cost: { wood: 60, iron: 70 }, d: '시간이 지나면 혼이 모입니다. 레벨이 오르면 더 빨리 모입니다.' },
    inn:    { n: '주막', at: 14, t: 3,  cost: { wood: 90, food: 90 }, d: '나그네가 묵고 가며 영입패를 두고 갑니다. 레벨이 오르면 더 자주 들릅니다.' },
  };
  // 건물 모습은 이 레벨마다 바뀐다. 처음 바뀔 때마다 영입패 한 장(본성은 두 장)
  const LOOK = [1, 3, 6, 9, 12, 15, 20, 25, 30], lookOf = l => LOOK.filter(x => l >= x).length - 1;
  const looksUp = S => Object.keys(BLD).map(id => ({ id, from: S.look[id] || 0, to: lookOf(S.b[id]) })).filter(x => x.to > x.from), lookPay = l => l.reduce((a, x) => a + (x.to - x.from) * (x.id === 'castle' ? 2 : 1), 0);
  const looksTake = S => { const l = looksUp(S), t = lookPay(l); l.forEach(x => S.look[x.id] = x.to); S.token += t; return { l, t }; };
  const RES = { food: '군량', wood: '목재', iron: '철', book: '병서' };
  const BASE = { food: 90, wood: 80, iron: 50, book: 30 };          // 1레벨 분당 생산량
  const T = { maxB: 30, timeL: 1.06, costG: 1.72, prodG: 1.34, timeG: 1.85, lvG: 1.085, bookG: 1.17, star: .16, aw: .05, awC: 6, awG: 1.17, ultUp: .15, evoR: .5, evoA: .3, evoN: .3, rage0: 20, camp: .06, chAt: 78, chT: 2, cutStun: 2, cutVul: 4, vul: 1.35, thorn: .1, shade: 8, huntT: 60, huntUp: 1.35, huntHp: 1, huntAtk: 1, runF: 1.9,
              fury: 12, twA: 12, twB: 1.6, twF: 40, dayM: 10, twS: 1, exp: .15, foeE: 1.16, foeG: 1.08, foeBase: .53, rewG: 1.06, timeM: 2, questG: 1.2, goalM: 2, offline: 8 * 3600e3, free: 30 * 60e3 };

  // 나중에 생긴 항목을 예전 저장에도 채운다
  const migrate = S => {
    // 장비가 생기기 전에 돌파한 단계와 탑의 몫을 한 번만 돌려준다
    if (!S.bag) { S.bag = []; const a = Math.min(30, Math.max(0, Math.floor((S.stage - 10) / 2)) + (S.tower || 0) - Math.floor((S.tower || 0) / 5)), b = Math.min(20, Math.floor(S.stage / 10) * 2 * (S.stage > 10 ? 1 : 0) + Math.floor((S.tower || 0) / 5)); for (let i = 0; i < a; i++) drop(S, 1); for (let i = 0; i < b; i++) drop(S, 2); if (a + b) S.gw = a + b; } S.hunt ??= { w: 0, n: 0, best: 0, day: '', t: 0, team: [] };
    S.mk ??= {}; for (const k in BLD) S.b[k] ??= 0; S.look ??= {}; S.rg ??= { top: 1, best: {}, day: '', got: 0, clear: 0, team: [] }; S.run ??= null;
    S.soul ??= 0; S.exp ??= {}; S.tower ??= 0; S.tteam ??= []; S.n ??= { back: 0, form: {} }; S.n.hunt ??= 0; S.goals ??= []; S.gi ??= 0; S.ach ??= {};
    // 예전 임무(15단계부터 5단계마다 영입패 1장) 중 받지 않고 지나간 것을 한 번만 돌려준다
    if (!S.paid) { S.paid = 1; if (S.quest >= 12) { const n = Math.floor((S.stage - 15) / 5) + 1 - (S.quest - 12); if (n > 0) { S.token += n; S.owed = n; } } } S.day ??= { k: '', c: {}, got: [], total: 0 };
    // 자리를 직접 정하게 되기 전의 편성(자리 구분이 없던 목록)을 한 번만 알맞은 줄에 세운다
    if (!S.pos) { S.pos = 1; for (const o of [[S.hunt, 'team'], [S, 'tteam'], [S.rg, 'team']]) if (o[0][o[1]].length) o[0][o[1]] = arrange(S, o[0][o[1]]); }
    return meltAll(S); };
  const newState = now => ({ v: 1, pos: 1, mk: {}, look: {}, bag: [], rg: { top: 1, best: {}, day: '', got: 0, clear: 0, team: [] }, run: null, hunt: { w: 0, n: 0, best: 0, day: '', t: 0, team: [] }, exp: {}, tower: 0, tteam: [], n: { back: 0, hunt: 0, form: {} }, goals: [], gi: 0, paid: 1, ach: {}, day: { k: '', c: {}, got: [], total: 0 }, res: { food: 200, wood: 260, iron: 120, book: 60 }, token: 2, soul: 0,
    b: { castle: 1, field: 1, lumber: 1, mine: 1, camp: 1, school: 1, smith: 0, altar: 0, inn: 0 }, q: [],
    h: { dol: { lv: 1, star: 0, dup: 0 }, baram: { lv: 1, star: 0, dup: 0 }, cho: { lv: 1, star: 0, dup: 0 } },
    team: ['dol', null, 'cho', 'baram', null], stage: 0, last: now, freeAt: now, pity: 0, pulls: 0, quest: 0, auto: true, spd: 1 });

  const rate = (S, r) => { const id = Object.keys(BLD).find(k => BLD[k].res === r); return BASE[r] * T.prodG ** (S.b[id] - 1); };
  function accrue(S, t) {
    const dt = Math.min(Math.max(0, t - S.last), T.offline) / 60e3;
    for (const r in RES) S.res[r] += rate(S, r) * dt;
    S.last = Math.max(S.last, t);
  }
  function settle(S, now) {                                         // 자리를 비운 사이의 생산과 공사 완료를 순서대로 반영
    const done = [];
    S.q.sort((a, b) => a.end - b.end);
    while (S.q.length && S.q[0].end <= now) { const j = S.q.shift(); accrue(S, j.end); S.b[j.id]++; if (BLD[j.id].at && S.b[j.id] === 1) S.mk[j.id] = j.end; done.push(j.id); }
    accrue(S, now);
    return done;
  }
  // 모이는 물건: 한 개가 모이는 시간(시간)과 최대로 쌓이는 개수
  const MAKE = {
    smith: { w: 'gear', h: l => 6 - l / 15, max: () => 3, g: l => l >= 27 ? 5 : l >= 20 ? 4 : l >= 12 ? 3 : l >= 6 ? 2 : 1 },
    altar: { w: 'soul', h: l => 1 / (.3 + .12 * l), max: l => Math.round((.3 + .12 * l) * 10) },
    inn:   { w: 'token', h: l => 10 - l / 6, max: () => 2 },
  };
  const made = (S, id, now) => { const l = S.b[id], m = MAKE[id]; return l < 1 ? 0 : Math.max(0, Math.min(m.max(l), Math.floor((now - (S.mk[id] ?? now)) / (m.h(l) * 36e5)))); };
  const madeFull = (S, id, now) => S.b[id] > 0 && made(S, id, now) >= MAKE[id].max(S.b[id]);
  function take(S, id, now, rnd) {
    const n = made(S, id, now), m = MAKE[id], u = m.h(S.b[id]) * 36e5; if (!n) return null; const out = { n, w: {}, items: [] };
    S.mk[id] = madeFull(S, id, now) ? now : S.mk[id] + n * u;
    if (m.w === 'gear') for (let i = 0; i < n; i++) out.items.push(drop(S, m.g(S.b[id]), rnd)); else { out.w[m.w] = n; gain(S, out.w); }
    return out;
  }
  const slots = S => S.b.castle >= 16 ? 3 : S.b.castle >= 5 ? 2 : 1;
  const eff = (S, id) => BLD[id].at ? 10 + S.b[id] * .65 : S.b[id];         // 나중에 짓는 건물은 비용과 시간이 10레벨쯤에서 시작한다
  const cost = (S, id) => Object.fromEntries(Object.entries(BLD[id].cost).map(([r, v]) => [r, Math.round(v * T.costG ** (eff(S, id) - 1))]));
  const time = (S, id) => { if (!S.b[id]) return 6e4; const e = eff(S, id); return Math.round(BLD[id].t * (e > 1 ? T.timeM : 1) * T.timeG ** (Math.min(14, e) - 1) * T.timeL ** Math.max(0, e - 14)) * 1e3; };
  const can = (S, c) => Object.entries(c).every(([r, v]) => S.res[r] >= v);
  const pay = (S, c) => { for (const r in c) S.res[r] -= c[r]; };
  const others = S => Object.keys(BLD).reduce((a, k) => a + (k === 'castle' || BLD[k].at ? 0 : S.b[k]), 0), allLv = S => Object.keys(BLD).reduce((a, k) => a + S.b[k], 0);
  const needSum = S => S.b.castle * 5 - 1;
  function block(S, id) {                                            // 지을 수 없는 이유. 없으면 ''
    if (S.b[id] >= T.maxB) return '최고 레벨';
    if (S.q.some(j => j.id === id)) return '공사 중';
    if (BLD[id].at > S.b.castle) return `본성 ${BLD[id].at}레벨 필요`;
    if (id !== 'castle' && S.b[id] >= S.b.castle) return `본성 ${S.b.castle + 1}레벨 필요`;
    if (id === 'castle' && others(S) < needSum(S)) return `다른 건물 레벨 합 ${needSum(S)} 필요 (지금 ${others(S)})`;
    if (S.q.length >= slots(S)) return '일꾼이 모두 공사 중';
    if (!can(S, cost(S, id))) return '자원 부족';
    return '';
  }
  function build(S, id, now) { if (block(S, id)) return false; const t = time(S, id); pay(S, cost(S, id)); S.q.push({ id, end: now + t, t }); return true; }

  const cap = S => S.b.castle * 5;
  const lvCost = lv => ({ book: Math.round(14 * T.bookG ** (lv - 1)), food: Math.round(18 * T.bookG ** (lv - 1)) });
  // 공명으로 따라온 영웅도 보이는 레벨에서 바로 이어 올린다. 드는 값은 다섯 번째 영웅을 올릴 때와 같다
  function levelUp(S, id) { const h = S.h[id], lv = lvOf(S, id), c = lvCost(lv); if (lv >= cap(S) || !can(S, c)) return false; pay(S, c); h.lv = lv + 1; return true; }
  function starUp(S, id) { const h = S.h[id], c = STAR_COST[h.star]; if (!c || h.dup < c) return false; h.dup -= c; h.star++; melt(S, id); return true; }
  function melt(S, id) { const h = S.h[id]; if (h.star < 5 || !h.dup) return 0; const n = h.dup * SOUL[HEROES[id].r]; S.soul = (S.soul || 0) + n; h.dup = 0; return n; }
  const meltAll = S => Object.keys(S.h).reduce((a, id) => a + melt(S, id), 0);
  function buyDup(S, id) { const h = S.h[id], c = SOUL_BUY[HEROES[id].r]; if (h.star >= 5 || (S.soul || 0) < c) return false; S.soul -= c; h.dup++; return true; }
  // 등급마다 각성의 끝이 다르다. 한도가 생기기 전에 넘긴 영웅은 그대로 두고, 원하면 넘친 만큼 쓴 혼을 모두 돌려받는다
  const AWCAP = { R: 5, SR: 10, SSR: Infinity }, awCap = id => AWCAP[HEROES[id].r], awFull = (S, id) => (S.h[id].aw || 0) >= awCap(id), awOver = (S, id) => Math.max(0, (S.h[id].aw || 0) - awCap(id)) || 0;
  const awRefund = (S, id) => { let n = 0; for (let a = awCap(id); a < (S.h[id].aw || 0); a++) n += awCost({ aw: a }); return n; };
  function awBack(S, id) { const k = awOver(S, id), n = awRefund(S, id); if (!k) return 0; S.h[id].aw = awCap(id); S.soul += n; S.back = (S.back || 0) + k; return n; }
  const awCost = h => Math.round(T.awC * T.awG ** (h.aw || 0));
  const tier = h => h && h.aw ? Math.min(3, Math.ceil(h.aw / 5)) : 0;       // 겉모습 단계: 각성 1, 6, 11에서 바뀐다
  function awaken(S, id) { const h = S.h[id], c = awCost(h); if (h.star < 5 || awFull(S, id) || (S.soul || 0) < c) return false; S.soul -= c; h.aw = (h.aw || 0) + 1; return true; }
  // 레벨 공명: 가장 높은 다섯 명 중 막내의 레벨까지 나머지 영웅이 따라온다. 그래서 편성을 마음껏 바꿀 수 있다
  const syncLv = S => Object.values(S.h).map(h => h.lv).sort((a, b) => b - a)[4] || 1;
  const lvOf = (S, id) => Math.max(S.h[id].lv, syncLv(S));
  const ahead = S => Object.values(S.h).filter(h => h.lv > syncLv(S)).length;    // 공명 레벨을 넘어선 영웅 수. 다섯이 되면 모두 오른다
  const mult = (S, id) => T.lvG ** (lvOf(S, id) - 1) * (1 + T.star * S.h[id].star + T.aw * (S.h[id].aw || 0)) * (1 + T.camp * (S.b.camp - 1));
  // 장비: 무기와 갑옷을 하나씩. 등급이 기본 능력치를, 종류가 성격을 정한다. 같은 등급 셋을 합치면 한 등급 위가 된다
  const GR = ['', '낡은', '쓸 만한', '빼어난', '이름난', '전설의', '신령한', '하늘의', '봉황의'], MAIN = [0, .04, .07, .11, .16, .22, .29, .37, .46], GMAX = 8;
  const GEAR = {
    w: { crit: { n: '매서운 칼날', v: [.04, .07, .1, .15, .2, .25, .3, .35], d: v => `치명타 확률 +${v}%` }, spd: { n: '날랜 창', v: [.03, .05, .08, .12, .16, .19, .22, .25], d: v => `공격 속도 +${v}%` }, ls: { n: '피 묻은 도끼', v: [.03, .05, .08, .11, .15, .18, .21, .24], d: v => `준 피해의 ${v}% 회복` }, adv: { n: '사냥꾼의 활', v: [.06, .1, .16, .23, .32, .4, .48, .56], d: v => `유리한 상대에게 피해 +${v}%` } },
    a: { guard: { n: '두꺼운 갑옷', v: [.03, .05, .07, .1, .13, .16, .19, .22], d: v => `받는 피해 -${v}%` }, rage: { n: '기운찬 도포', v: [.1, .16, .24, .32, .4, .48, .56, .64], d: v => `기력 ${v}%로 시작` }, regen: { n: '약초 두루마기', v: [.002, .0035, .005, .0075, .01, .0125, .015, .0175], d: v => `1초마다 체력 ${v}% 회복` }, th: { n: '가시 갑옷', v: [.04, .07, .11, .16, .22, .28, .34, .4], d: v => `받은 피해의 ${v}%를 되돌림` } },
  };
  // 신령한 등급부터는 짝이 되는 능력이 하나 더 붙는다. 세기는 네 등급 아래의 것과 같다
  const PAIR = { crit: 'spd', spd: 'ls', ls: 'adv', adv: 'crit', guard: 'regen', regen: 'th', th: 'rage', rage: 'guard' };
  const gEff = i => [[i.k, i.g], ...(i.g > 5 ? [[PAIR[i.k], i.g - 4]] : [])].map(([k, g]) => [k, GEAR[i.s][k].v[g - 1]]);
  const BAG = 80, gText = i => gEff(i).map(([k, v]) => GEAR[i.s][k].d(+(v * 100).toFixed(2))).join(', '), gName = i => `${GR[i.g]} ${GEAR[i.s][i.k].n}`;
  const eq = (S, id) => S.h[id].eq || {}, gx = (S, id) => { const e = eq(S, id), o = {}; for (const k in e) if (e[k]) for (const [n, v] of gEff(e[k])) o[n] = v; return o; };
  const main = (S, id, s) => 1 + (eq(S, id)[s] ? MAIN[eq(S, id)[s].g] : 0);
  function drop(S, g, rnd = Math.random) { const s = rnd() < .5 ? 'w' : 'a', ks = Object.keys(GEAR[s]), i = { s, g, k: ks[Math.floor(rnd() * ks.length)] }; if (S.bag.length >= BAG) mergeAll(S, rnd); S.bag.push(i); return i; }
  function merge(S, s, g, rnd = Math.random) {                         // 같은 종류가 둘 이상이면 그 종류로, 아니면 셋 중 하나로 나온다
    const l = S.bag.filter(i => i.s === s && i.g === g); if (g >= GMAX || l.length < 3) return null;
    const n = {}; l.forEach(i => n[i.k] = (n[i.k] || 0) + 1); l.sort((a, b) => n[b.k] - n[a.k] || (a.k < b.k ? -1 : 1)); const u = l.slice(0, 3), k = u[0].k === u[1].k ? u[0].k : u[Math.floor(rnd() * 3)].k;
    S.bag = S.bag.filter(i => !u.includes(i)); const o = { s, g: g + 1, k }; S.bag.push(o); return o;
  }
  function mergeAll(S, rnd = Math.random) { const out = []; for (let g = 1; g < GMAX; g++) for (const s of ['w', 'a']) for (let o; (o = merge(S, s, g, rnd));) out.push(o); return out.filter(o => S.bag.includes(o)); }
  function equip(S, id, i) { const it = S.bag[i], h = S.h[id]; if (!it || !h) return false; S.bag.splice(i, 1); h.eq ??= {}; if (h.eq[it.s]) S.bag.push(h.eq[it.s]); h.eq[it.s] = it; return true; }
  function unequip(S, id, s) { const h = S.h[id]; if (!h?.eq?.[s]) return false; S.bag.push(h.eq[s]); delete h.eq[s]; return true; }
  const LIKE = { inf: { w: ['ls', 'crit', 'spd', 'adv'], a: ['guard', 'th', 'regen', 'rage'] }, cav: { w: ['spd', 'ls', 'crit', 'adv'], a: ['regen', 'guard', 'rage', 'th'] }, arc: { w: ['crit', 'adv', 'spd', 'ls'], a: ['rage', 'regen', 'guard', 'th'] } };
  function autoEquip(S, ids) {                                         // 좋은 등급부터 주력에게. 등급이 같으면 병종에 어울리는 것을 고른다
    const key = id => JSON.stringify(eq(S, id)), was = ids.map(key).join(); for (const id of ids) for (const s of ['w', 'a']) unequip(S, id, s);
    for (const s of ['w', 'a']) for (const id of [...ids].sort((a, b) => power(S, b) - power(S, a))) { const L = LIKE[HEROES[id].c][s]; let b = -1; S.bag.forEach((i, x) => { if (i.s === s && (b < 0 || i.g > S.bag[b].g || i.g === S.bag[b].g && L.indexOf(i.k) < L.indexOf(S.bag[b].k))) b = x; }); if (b >= 0) equip(S, id, b); }
    return was !== ids.map(key).join();
  }
  const gearUp = (S, ids) => ids.some(id => ['w', 'a'].some(s => S.bag.some(i => i.s === s && i.g > (eq(S, id)[s]?.g || 0))));
  const stat = (S, id) => { const m = mult(S, id), d = HEROES[id]; return { hp: d.hp * m * main(S, id, 'a'), atk: d.atk * m * main(S, id, 'w') }; };
  const GP = [0, .012, .025, .04, .063, .08, .128, .157, .195];          // 장비 능력이 전투력에 보태는 몫 (전투를 돌려 잰 값)
  const pw = d => Math.sqrt(d.hp * d.atk / d.iv) * 1.6;
  const power = (S, id) => Math.round(pw(HEROES[id]) * HEROES[id].p * mult(S, id) * Math.sqrt(main(S, id, 'w') * main(S, id, 'a')) * (1 + GP[eq(S, id).w?.g || 0] + GP[eq(S, id).a?.g || 0]) * (1 + prank(S, id) * .02) * (HEROES[id].evo && tier(S.h[id]) > 2 ? 1.06 : 1));
  const teamPower = (S, t = S.team) => { const f = formOf(t); return Math.round(t.reduce((a, id) => a + (id ? power(S, id) : 0), 0) * Math.sqrt((1 + f.atk) * (1 + f.hp))); };
  // 파견: 영웅을 보내 자원과 혼을 얻는다. 파견 간 영웅도 전투에는 그대로 나온다. 어울리는 병종이면 30% 더 얻는다
  const PLACES = { mine: { n: '버려진 광산', c: 'inf', res: ['wood', 'iron'] }, road: { n: '역참 길', c: 'cav', res: ['food', 'book'] }, shrine: { n: '달빛 사당', c: 'arc', soul: 1 } };
  const HOURS = { 1: 1, 4: 3.6, 8: 6.4 }, SOUL_H = { 1: 1, 4: 3, 8: 5 };       // 자주 보낼수록 시간당 조금 더 얻는다
  const EXP_AT = 3;
  const away = (S, id) => Object.values(S.exp || {}).some(e => e.id === id);
  const expOpen = S => S.b.castle >= EXP_AT;
  function expReward(S, p, id, h) {
    const P = PLACES[p], d = HEROES[id], m = (P.c === d.c ? 1.3 : 1) * ({ R: 1, SR: 1.15, SSR: 1.3 })[d.r];
    return P.soul ? { soul: Math.round(SOUL_H[h] * m) } : Object.fromEntries(P.res.map(r => [r, Math.round(rate(S, r) * 60 * HOURS[h] * T.exp * m)]));
  }
  function send(S, p, id, h, now) { if (!expOpen(S) || S.exp[p] || !S.h[id] || away(S, id) || !HOURS[h]) return false; S.exp[p] = { id, h, end: now + h * 3600e3 }; return true; }
  function collect(S, p, now) { const e = S.exp[p]; if (!e || e.end > now) return null; const w = expReward(S, p, e.id, e.h); delete S.exp[p]; S.n.back++; gain(S, w); return w; }
  const gain = (S, w) => { for (const k in w) if (k in S.res) S.res[k] += w[k]; else S[k] += w[k]; };

  // 일일 임무: 기기 날짜가 바뀌면 새로 시작한다. 날짜를 되돌려도 다시 받지는 못한다
  const DAILY = [['fight', '전투 3번 하기', 3, 'war'], ['grow', '건물이나 영웅 3번 키우기', 3, 'land'], ['pull', '영웅 1명 영입하기', 1, 'pull'], ['free', '무료 영입패 받기', 1, 'pull'], ['send', '파견 1번 보내기', 1, 'day']];
  const dayKey = now => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function today(S, now) { const k = dayKey(now); if (k > S.day.k) S.day = { k, c: {}, got: [], total: S.day.total }; return S.day; }
  const count = (S, now, key, n = 1) => { const c = today(S, now).c; c[key] = (c[key] || 0) + n; };
  const dailyReward = S => Object.fromEntries(Object.keys(RES).map(r => [r, Math.round(rate(S, r) * T.dayM)]));
  function claimDaily(S, now) {                                       // 끝낸 임무를 한꺼번에 받는다. 다섯 개를 다 하면 영입패 3장, 7일치마다 10장 더
    const D = today(S, now), w = {}, add = x => { for (const k in x) w[k] = (w[k] || 0) + x[k]; }; let n = 0;
    for (const [k, , m] of DAILY) if ((D.c[k] || 0) >= m && !D.got.includes(k)) { D.got.push(k); add(dailyReward(S)); n++; }
    if (n && D.got.length === DAILY.length) { D.total++; add({ token: 3 }); if (D.total % 7 === 0) add({ token: 10 }); }
    gain(S, w); return n ? w : null;
  }
  const dailyReady = (S, now) => DAILY.some(([k, , m]) => (today(S, now).c[k] || 0) >= m && !S.day.got.includes(k));

  // 도깨비 탑: 층마다 편성 조건이 다르다. f는 조건에 맞는 팀의 세기에 맞춘 적 보정(balance.js의 rules)
  const RULES = [
    { t: '세 명만', max: 3, foes: ['inf', 'cav', 'arc'], f: 0.99 }, { t: '보병만', c: 'inf', foes: ['cav', 'cav', 'inf', 'cav'], f: 0.59 }, { t: 'SSR 없이', r: ['R', 'SR'], foes: ['inf', 'cav', 'arc', 'arc', 'cav'], f: 1.11 },
    { t: '궁병만', c: 'arc', foes: ['inf', 'inf', 'inf', 'cav'], f: 0.87 }, { t: '제한 없음', boss: 'inf', foes: ['inf', 'inf', 'arc', 'arc'], f: 1.25 },
    { t: '기병만', c: 'cav', foes: ['arc', 'arc', 'arc', 'inf'], f: 0.67 }, { t: 'R 영웅만', r: ['R'], foes: ['cav', 'inf', 'arc'], f: 0.87 }, { t: '두 명만', max: 2, foes: ['arc', 'cav'], f: 1.22 },
    { t: '병종마다 한 명씩', one: 1, max: 3, foes: ['inf', 'inf', 'cav', 'arc'], f: 0.76 }, { t: '세 명만', max: 3, boss: 'cav', foes: ['cav', 'inf', 'arc'], f: 0.76 }];
  const TOWER_AT = 10;
  const curve = n => T.foeBase * T.foeE ** Math.min(n - 1, 20) * T.foeG ** Math.max(0, n - 21);
  function mkFoes(list, base, boss) { return list.map((c, i) => { const f = { ...FOES[c], look: 5 }; return i || !boss ? { ...f, hp: f.hp * base, atk: f.atk * base } : { ...FOES[boss], look: 5, n: '대장 ' + FOES[boss].n, boss: true, hp: FOES[boss].hp * base * 2.3, atk: FOES[boss].atk * base * 1.35, u: { k: 'all', n: '도깨비불', m: 1.2 } }; }); }
  function floor(n) {
    const rule = RULES[(n - 1) % 10], w = T.rewG ** (T.twB * (n - 1) + T.twA);
    return { n, tower: true, rule, boss: !!rule.boss, foes: mkFoes(rule.foes, curve(T.twA + T.twB * (n - 1)) * rule.f, rule.boss),
      reward: { food: Math.round(T.twF * w), book: Math.round(T.twF * .6 * w), soul: T.twS + Math.floor(n / 10), token: n % 5 ? 0 : 2 } };
  }
  const fits = (rule, id) => (!rule.c || HEROES[id].c === rule.c) && (!rule.r || rule.r.includes(HEROES[id].r));
  const okTeam = (S, rule, T) => { const t = T.filter(Boolean); return t.length > 0 && t.length <= (rule.max || 5) && t.every(id => S.h[id] && fits(rule, id)) && (!rule.one || new Set(t.map(id => HEROES[id].c)).size === t.length); };
  function towerTeam(S, fl) {                                         // 조건에 맞는 영웅을 전투력 순으로 채운다. 상성은 플레이어가 고민할 몫이라 반영하지 않는다
    const val = id => power(S, id), t = []; for (const id of Object.keys(S.h).filter(id => fits(fl.rule, id)).sort((a, b) => val(b) - val(a))) if (okTeam(S, fl.rule, [...t, id])) t.push(id);
    return arrange(S, t);
  }
  // 알아서 세우기: 앞 두 자리는 보병, 기병, 궁병 순서로 채우고 회복 영웅은 아무리 키웠어도 맨 뒤로 보낸다. 언제나 다섯 칸짜리 배열을 돌려준다
  const FRONT = { inf: 3, cav: 2, arc: 1 };
  function arrange(S, t) { const v = id => (HEROES[id].u.k === 'heal' ? 0 : FRONT[HEROES[id].c]) * 1e12 + stat(S, id).hp, l = t.filter(id => id && S.h[id]).sort((a, b) => v(b) - v(a)); return [0, 1, 2, 3, 4].map(i => l[i] || null); }
  const lineup = (S, t) => t.length === 5 ? t : arrange(S, t);          // 다섯 칸이면 플레이어가 정한 자리 그대로
  const strong5 = S => Object.keys(S.h).sort((a, b) => power(S, b) - power(S, a)).slice(0, 5);
  const slots5 = (S, t) => { const ok = t.map(id => id && S.h[id] ? id : null); return !ok.some(Boolean) ? arrange(S, strong5(S)) : ok.length === 5 ? ok : arrange(S, ok); };
  const units = (S, t) => { const f = formOf(t); return t.map(id => { if (!id) return id; const s = stat(S, id), x = gx(S, id); return { ...HEROES[id], id, k: KIT[id].k, pv: pval(id, prank(S, id)), gx: x, iv: HEROES[id].iv / (1 + (x.spd || 0)), tier: tier(S.h[id]), hp: s.hp * (1 + f.hp), atk: s.atk * (1 + f.atk) }; }); };
  const odds = (us, foes, n = 30) => { let w = 0; for (let i = 0; i < n; i++) w += battle(us, foes, i * 7919 + 13).run().win; return w / n; };
  const won = (S, t) => { const n = formOf(t).n; if (n) S.n.form[n] = (S.n.form[n] || 0) + 1; };
  function winTower(S, fl) { if (fl.n !== S.tower + 1) return; won(S, S.tteam); S.tower = fl.n; S.tteam = []; gain(S, fl.reward); return [drop(S, fl.n % 5 ? 1 : 2)]; }

  // 주간 토벌: 월요일 0시(한국 시각)마다 대장이 바뀐다. 그 주 첫 도전 때의 단계로 세기가 정해지고(그 뒤로 많이 크면 조금 뒤에서 따라온다), 60초 동안 무너뜨린 겹 수로 보상을 받는다
  const HUNT_AT = 10, TRY = 3, weekOf = now => Math.floor((now + 9 * 36e5 + 3 * DAY) / (7 * DAY)), weekEnd = now => (weekOf(now) + 1) * 7 * DAY - 9 * 36e5 - 3 * DAY;
  const HREW = [[1, { token: 1 }], [2, { soul: 2 }], [3, { g: 2 }], [4, { token: 2 }], [5, { soul: 4 }], [6, { g: 3 }], [8, { token: 3 }], [10, { soul: 6 }], [12, { g: 3 }], [15, { g: 4 }]];
  function hunt(S, now) {
    const w = weekOf(now), k = dayKey(now), h = S.hunt; if (w > h.w) Object.assign(h, { w, n: 0, best: 0 }); if (k > h.day) { h.day = k; h.t = 0; }
    const n = h.n ? Math.max(h.n, S.stage - 6) : Math.max(HUNT_AT, S.stage), bi = h.w % 8, c = ['inf', 'cav', 'arc'][h.w % 3], b = BOSSES[bi], f = FOES[c], base = curve(n) * 1.15, unit = f.hp * base * 2.3 * T.huntHp;
    return { hunt: true, n, bi, c, unit, left: TRY - h.t, best: h.best, end: weekEnd(now), foes: [{ ...f, n: b.n, boss: true, bi, d: b.king ? '모두를 공격합니다.' : b.d, tip: b.tip, king: 0, look: bi, hp: unit * 1e4, atk: f.atk * base * 1.35 * T.huntAtk, u: b.u }] };
  }
  const huntTeam = S => S.hunt.team = slots5(S, S.hunt.team);
  function huntGo(S, now) { const H = hunt(S, now); if (S.stage < HUNT_AT || H.left < 1) return null; S.hunt.n = H.n; S.hunt.t++; S.n.hunt++; return H; }
  const huntBars = b => { const u = b.us.find(x => x.side); return (u.max - u.hp) / u.max * 1e4; };
  function huntEnd(S, bars, rnd) {                                     // 이번에 처음 넘은 칸의 보상과, 도전할 때마다 주는 장비 하나
    const o = S.hunt.best, w = {}, items = [drop(S, 1, rnd)]; for (const [at, r] of HREW) if (bars >= at && o < at) for (const k in r) if (k === 'g') items.push(drop(S, r[k], rnd)); else w[k] = (w[k] || 0) + r[k];
    S.hunt.best = Math.max(o, Math.floor(bars * 100) / 100); gain(S, w); return { w, items, rec: bars > o };
  }

  function autoTeam(S, st) {                                         // 다음 적과의 상성까지 고려한 추천 편성
    const foes = st ? st.foes.map(f => f.c) : [];
    const val = id => power(S, id) * (1 + foes.reduce((a, c) => a + (BEATS[HEROES[id].c] === c ? .05 : BEATS[c] === HEROES[id].c ? -.05 : 0), 0));
    const best = Object.keys(S.h).sort((a, b) => val(b) - val(a)).slice(0, 5);
    S.team = arrange(S, best);
  }

  function pull(S, rnd, now = Date.now()) {
    S.pulls++; S.pity++;
    let r, id;
    const lack = ['yeon', 'muso'].filter(k => !S.h[k]);
    if (S.pulls <= 2 && lack.length) id = lack[0];                    // 처음 두 번은 회복·방패 영웅 확정
    else {
      const x = rnd();
      r = S.pity >= PITY || x < RATE.SSR ? 'SSR' : x < RATE.SSR + RATE.SR ? 'SR' : 'R';
      const l = Object.keys(HEROES).filter(k => HEROES[k].r === r && released(k, now)), up = pickup(now);
      id = up && HEROES[up].r === r && rnd() < .5 ? up : l[Math.floor(rnd() * l.length)];
    }
    if (HEROES[id].r === 'SSR') S.pity = 0;
    const isNew = !S.h[id]; let soul = 0;
    if (isNew) { S.h[id] = { lv: 1, star: 0, dup: 0 }; const e = HEROES[id].c === 'arc' ? S.team.lastIndexOf(null) : S.team.indexOf(null); if (e >= 0) S.team[e] = id; }
    else { S.h[id].dup++; soul = melt(S, id); }
    return { id, isNew, soul };
  }

  const MIX = [['inf','inf','arc'], ['cav','inf','cav','arc'], ['inf','arc','arc','arc'], ['cav','cav','cav','inf','arc'], ['inf','inf','inf','arc','cav'], ['arc','inf','arc','cav','arc'], ['cav','cav','arc','cav','inf']];
  // 병종·특성마다 다른 난이도를 고르게 하는 보정: [없음, 돌격대, 광폭, 주술사, 밀집 대형, 가시, 그림자]
  const DIFF = {cav: [1.19, 1.02, 1.12, 1.13, 1, 1.14, .89], inf: [1.28, 1.29, 1.21, 1.22, 1.02, 1.26, .94], arc: [1.22, 1.21, 1.14, 1.21, 0.93, 1.11, .86]};
  function stage(n) {
    const boss = n % 10 === 0, k = n - 11, dom = ['cav', 'inf', 'arc'][((k % 3) + 3) % 3], tr = n > 10 && !boss ? n > 60 ? ['shade', 'raid', 'sha', 'fury', 'wall', 'thorn', 'shade'][n % 7] : ['', 'raid', 'fury', 'sha', 'wall'][n % 5] : '';
    const base = T.foeBase * T.foeE ** Math.min(n - 1, 20) * T.foeG ** Math.max(0, n - 21) * (n > 10 ? DIFF[dom][['', 'raid', 'fury', 'sha', 'wall', 'thorn', 'shade'].indexOf(tr)] : 1);
    // 11단계부터는 한 병종이 셋이나 넷으로 몰려 나온다. 둘째 병종은 그 병종의 천적을 노리는 쪽이라 한 병종만 몰기 어렵다
    const alt = BEATS[BEATS[dom]], mix = n < 3 ? MIX[0].slice(0, 2) : n < 6 ? MIX[(n - 3) % 3].slice(0, 3) : n < 11 ? MIX[n % 7].concat('inf').slice(0, n < 10 ? 4 : 5) : n % 2 ? [dom, dom, dom, dom, alt] : [dom, dom, dom, alt, alt];
    let foes = mix.map(c => ({ ...FOES[c], hp: FOES[c].hp * base, atk: FOES[c].atk * base }));
    if (tr === 'sha') foes[4] = { ...FOES.sha, hp: FOES.sha.hp * base, atk: FOES.sha.atk * base };
    else if (tr) foes.forEach(f => f[tr] = 1);
    if (boss) {
      const c = n > 10 ? dom : ['inf', 'cav', 'arc'][(n / 10) % 3], f = FOES[c];
      foes = foes.slice(0, 4);
      const bi = (n / 10 - 1) % 8, bd = BOSSES[bi];
      foes[0] = { ...f, n: bd.n, boss: true, bi, d: bd.d, tip: bd.tip, king: bd.king, hp: f.hp * base * 2.3 * bd.f, atk: f.atk * base * 1.35 * bd.f, u: bd.u };
    }
    foes.forEach(f => f.look = Math.floor((n - 1) / 10) % 8);
    const w = T.rewG ** (n - 1);
    return { n, boss, foes, dom, trait: tr, ch: n > 80 ? '끝없는 전선' : CH[Math.floor((n - 1) / 10)], power: Math.round(foes.reduce((a, f) => a + pw(f), 0)),
      reward: { food: Math.round(90 * w), wood: Math.round(90 * w), iron: Math.round(60 * w), book: Math.round(50 * w), token: boss ? 3 : 1 } };
  }
  function win(S, st) { if (st.n !== S.stage + 1) return; won(S, S.team); S.stage = st.n; for (const r in RES) S.res[r] += st.reward[r]; S.token += st.reward.token; return st.n <= 10 ? [] : st.boss ? [drop(S, st.n >= 60 ? 3 : 2), drop(S, 2)] : st.n % 2 ? [] : [drop(S, st.n > 60 ? 2 : 1)]; }

  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // 전투: step(dt)이 그 사이 일어난 일(ev)을 돌려준다
  function battle(A, B, seed, auto = true, hunt = false, M = null) {
    const R = rng(seed), us = [];                                      // M: 백귀야행에서 고른 카드 {이름: 장수}. 없으면 평소 전투와 똑같다
    const add = (d, side, slot) => us.push({ i: us.length, d, side, slot, row: slot < 2 ? 0 : 1, c: d.c, max: d.hp, hp: d.hp0 ?? d.hp, atk: d.atk, cd: .4 + R() * d.iv, rage: (d.tier > 2 && !d.run ? T.rage0 : 0) + (d.gx?.rage || 0) * 100, ch: 0, vul: 0, stun: 0, sh: 0, up: 0, upT: 0, tT: 0, bn: 0, bnT: 0, bnA: 0, dmg: 0, slT: 0, sl: 0, wk: 0 });
    A.forEach((d, i) => d && add(d, 0, i)); B.forEach((d, i) => d && add(d, 1, i));
    const o = { us, t: 0, over: false, win: false, auto }, by = {}; let fx = '';
    for (const u of us) if (!u.side && u.d.pv) by[u.d.id] = u;            // 특성이 켜진 영웅. 같은 영웅은 한 명뿐이다
    const up = k => by[k] && by[k].hp > 0 ? by[k].d.pv : 0;
    if (M) for (const u of us) if (!u.side) { if (M.drum) u.rage = 30; if (M.shell) u.sh = u.max * .13 * M.shell; }
    let ev = [];
    const live = s => us.filter(u => u.side === s && u.hp > 0);
    const front = s => { const l = live(s), f = l.filter(u => u.row === 0); return f.length ? f : l; };
    const pick = l => l[Math.floor(R() * l.length)];
    const lure = (e, b) => us.find(u => u.side === e && u.hp > 0 && u.tT > 0) || b;      // 도발 중인 상대가 있으면 그쪽을 친다
    const down = b => {                                                // 체력이 다한 뒤 처리: 마지막 불꽃, 복수, 번지는 불
      if (M?.last && !b.side && !o.saved) { o.saved = 1; b.hp = 1; b.sh = b.max * .35; ev.push({ k: 'save', b: b.i }); return; }
      if (b.d.id === 'nuri' && b.d.pv && !b.side && !b.rise) { b.rise = 1; b.hp = b.max * b.d.pv; b.stun = 0; b.bnT = 0; ev.push({ k: 'rise', b: b.i }); return; }
      b.hp = 0; ev.push({ k: 'die', b: b.i }); if (!M) return;
      if (M.venge && !b.side) live(0).forEach(u => { u.rv = (u.rv || 0) + .5; ev.push({ k: 'rally', b: u.i }); });
      if (M.spread && b.side && b.bnT > 0) live(1).filter(u => !(u.bnT > 0)).forEach(u => { u.bn = b.bn; u.bnT = 4; u.by = b.by; ev.push({ k: 'fire', b: u.i }); });
    };
    const slow = (b, v, t) => { v *= b.d.boss ? .6 : 1; if (!(b.slT > 0)) b.sl = b.wk = 0; b.sl = Math.max(b.sl, v); b.slT = Math.max(b.slT, t); };
    const lose = (u, v) => { const s = Math.min(u.sh, v); u.sh -= s; u.hp -= v - s; if (u.hp <= 0) down(u); };
    function hit(a, b, m, ult) {
      if (!b || b.hp <= 0) return 0;
      const my = M && !a.side; if (M?.mist && !b.side && !ult && R() < .18 * M.mist) { ev.push({ k: 'miss', b: b.i }); return 0; }
      const adv = BEATS[a.c] === b.c ? 1 : BEATS[b.c] === a.c ? -1 : 0, crit = R() < .12 + (a.d.gx?.crit || 0) + (my && M.eye ? .2 * M.eye : 0);
      let v = a.atk * m * (adv > 0 ? ADV + (a.d.gx?.adv || 0) : adv < 0 ? DIS : 1) * (.92 + R() * .16) * (crit ? my && M.vital ? 2.8 : 1.5 : 1) * (a.d.fury && o.t >= T.fury && !(a.slT > 0) ? 2 : 1) * (a.slT > 0 && a.wk ? .8 : 1) * (a.upT > 0 ? 1 + a.up : 1), wall = b.d.wall && b.row === 0 && ult !== 2;
      if (wall) v *= .4; if (b.tT > 0) v *= .55; if (b.d.shade && o.t < T.shade) v *= .35; if (b.vul > 0) v *= T.vul; if (b.d.gx?.guard) v *= 1 - b.d.gx.guard; if (hunt && a.side) v *= T.huntUp ** (o.t / 10);
      if (my) v *= (M.blood && a.hp < a.max / 2 ? 2 : 1) * (1 + (a.rv || 0)) * (M.first && o.t < 6 ? 1.5 : 1) * (M.ember && b.bnT > 0 ? 1.6 : 1) * (M.spirit && ult ? 1 + .5 * M.spirit : 1) * (M.giant && b.d.boss ? 1.8 : 1);
      if (!a.side) {
        const p = a.d.pv, id = a.d.id; v *= 1 + up('byeol'); if (b.slT > 0) v *= 1 + up('noeul');
        if (p) { if (id === 'dan') v *= 1 + p * (1 - a.hp / a.max); else if (id === 'hani') v *= 1 + p * live(1).length; else if (id === 'geum') { if (b.d.boss) v *= 1 + 3 * p; else if (b.rage < 50) v *= 1 + p; } else if (id === 'cho') { if (b.bnT > 0) v *= 1 + p; } else if (id === 'sol' && !ult) { a.tn = a.tg === b.i ? Math.min(5, a.tn + 1) : 0; a.tg = b.i; v *= 1 + p * a.tn; } }
      } else { if (ult && b.d.id === 'dol') v *= 1 - (b.d.pv || 0); if (b.row === 1) v *= 1 - up('muso'); }
      a.dmg += v; const s = Math.min(b.sh, v); b.sh -= s; b.hp -= v - s;
      b.rage = Math.min(100, b.rage + v / b.max * 60);
      ev.push({ k: 'hit', a: a.i, b: b.i, v, adv, crit, ult, wall, f: ult ? '' : fx });
      if (b.hp <= 0) { down(b); if (a.d.id === 'seori' && a.d.pv && b.hp <= 0) a.rage = Math.min(100, a.rage + a.d.pv * 100); }
      else if (!b.side && !b.aid && b.hp < b.max * .3 && up('yeon')) { b.aid = 1; const h = b.max * up('yeon'); b.hp += h; ev.push({ k: 'heal', b: b.i, v: h }); }
      else if (b.d.king && b.hp < b.max / 2 && !b.rg) { b.rg = 1; b.up = .5; b.upT = 1e9; ev.push({ k: 'wrath', b: b.i }); }
      if (a.d.gx?.ls && a.hp > 0) a.hp = Math.min(a.max, a.hp + v * a.d.gx.ls);
      if (my) {
        if (M.fire && a.c === 'arc' && b.hp > 0) { const d = a.atk * .6 * (M.oil ? 2 : 1); if (!(b.bnT > 0)) ev.push({ k: 'fire', b: b.i }); b.bn = Math.max(b.bnT > 0 ? b.bn : 0, d); b.bnT = 4; b.by = a.i; }
        if (M.frost && !ult && b.hp > 0 && !(b.stun > 0) && R() < .12 * M.frost * (b.d.boss ? .4 : 1)) { b.stun = 1.3; b.ice = 1; b.ch = 0; }
        if (M.leech && a.hp > 0) a.hp = Math.min(a.max, a.hp + v * .12 * M.leech);
      }
      const th = M?.hedge && !b.side ? .3 * M.hedge : b.d.thorn && a.c !== 'arc' ? T.thorn : (b.d.gx?.th || 0) + (b.d.id === 'bau' ? b.d.pv || 0 : 0); if (th && a.hp > 0) { ev.push({ k: 'prick', b: a.i, v: v * th }); if (!b.side) b.dmg += v * th; lose(a, v * th); }
      return v;
    }
    // 영웅마다 다른 기본 공격. b는 평소 규칙대로 고른 상대
    function strike(a, b, e) {
      const k = a.d.k, row0 = () => live(e).filter(u => u.row === 0); fx = k || '';
      if (!k) hit(a, b, 1);
      else if (k === 'cleave') { const s = live(e).find(u => u !== b && u.row === b.row); hit(a, b, .85); if (s) hit(a, s, .33); }
      else if (k === 'pierce') { hit(a, b, .85); const s = live(e).filter(u => u !== b && u.row === 1); if (s.length) hit(a, pick(s), .4); }
      else if (k === 'triple') for (let i = 0; i < 3; i++) { const l = live(e); if (l.length) hit(a, pick(l), .36); }
      else if (k === 'bash') { hit(a, b, 1); if (b && b.hp > 0) b.rage = Math.max(0, b.rage - 6); }
      else if (k === 'combo') { hit(a, b, .5); hit(a, b && b.hp > 0 ? b : pick(live(e)), .55); }
      else if (k === 'aim') { const l = live(e), s = l.find(u => u.i === a.tg); hit(a, lure(e, s || [...l].sort((x, y) => y.atk - x.atk)[0]), 1.45); }
      else if (k === 'herb') { const v = hit(a, b, .85), w = live(a.side).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (w && w.hp < w.max) { const h = Math.min(w.max - w.hp, a.atk * .16); w.hp += h; ev.push({ k: 'heal', b: w.i, v: h }); } }
      else if (k === 'smash') { hit(a, b, 1.35); if (b && b.hp > 0 && !b.d.boss && R() < .15) b.stun = Math.max(b.stun, .7); }
      else if (k === 'dash') hit(a, lure(e, [...live(e)].sort((x, y) => x.hp / x.max - y.hp / y.max)[0]), .92);
      else if (k === 'flame') { hit(a, b, .9); if (b && b.hp > 0) { if (!(b.bnT > 0)) { b.bn = 0; ev.push({ k: 'fire', b: b.i, s: 1 }); } b.bn = Math.max(b.bn, a.atk * .13); b.bnT = Math.max(b.bnT, 3); b.by = a.i; } }
      else if (k === 'flag') { hit(a, b, 1); const l = live(a.side).filter(u => u !== a); if (l.length) { const w = pick(l); w.rage = Math.min(100, w.rage + 7); } }
      else if (k === 'gong') { const l = row0(); (l.length ? l : live(e).slice(0, 1)).forEach(u => hit(a, u, l.length > 1 ? .52 : .9)); }
      else if (k === 'string') { const s = live(e).filter(u => u !== b); hit(a, b, .75); if (b && b.hp > 0) slow(b, .15, 2); if (s.length) { const c = pick(s); hit(a, c, .4); if (c.hp > 0) slow(c, .15, 2); } }
      else if (k === 'pinch') { hit(a, b, 1); if (b && b.hp > 0) { const q = Math.min(b.d.boss ? 9 : 4, b.rage); b.rage -= q; a.rage = Math.min(100, a.rage + q); } }
      else if (k === 'glaive') { a.n3 = (a.n3 || 0) + 1; if (a.n3 % 3) hit(a, b, .85); else { fx = 'glaive3'; hit(a, b, 1.9); } }
      fx = '';
    }
    // 대장은 기력이 차면 잠깐 큰 기술을 모은다. 그 사이 직접 누른 공격 필살기가 닿으면 기술이 끊기고 빈틈이 생긴다
    const CUTS = { nuke: 1, snipe: 1, drain: 1, stun: 1, row: 1, all: 1, dusk: 1, steal: 1, dawn: 1 };
    function ult(a, man, again) {
      const u = a.d.u, evo = !a.side && a.d.evo && a.d.tier > 2 && !a.d.run, m = u.m * (a.d.tier > 1 && !a.d.run ? 1 + T.ultUp : 1), e = 1 - a.side, l = live(e); if (!l.length) return;
      if (!again) a.rage = 0; ev.push({ k: 'ult', a: a.i, n: again ? '메아리!' : evo ? a.d.evo.n : u.n });
      const cut = man && CUTS[u.k] && l.find(x => x.ch > 0), low = cut || [...l].sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
      if (u.k === 'all') l.forEach(b => hit(a, b, m, 1));
      else if (u.k === 'row') front(e).forEach(b => hit(a, b, m, 2));
      else if (u.k === 'stun') { const b = cut || lure(e, l.find(x => x.d.sha) || pick(front(e))); hit(a, b, m, 1); b.stun = 2; b.rage = 0; b.ch = 0; }
      else if (u.k === 'nuke') hit(a, lure(e, low), m, 1);
      else if (u.k === 'snipe') hit(a, cut || lure(e, l.find(x => x.d.sha) || [...l].sort((x, y) => y.atk - x.atk)[0]), m, 1);
      else if (u.k === 'drain') { const v = hit(a, cut || lure(e, pick(front(e))), m, 1); a.hp = Math.min(a.max, a.hp + v / 2); ev.push({ k: 'heal', b: a.i, v: v / 2 }); }
      else if (u.k === 'heal') live(a.side).forEach(b => { const v = Math.min(b.max - b.hp, a.atk * m); b.hp += v; ev.push({ k: 'heal', b: b.i, v }); });
      else if (u.k === 'taunt') { a.tT = m; ev.push({ k: 'taunt', b: a.i }); }
      else if (u.k === 'dusk') l.forEach(b => { hit(a, b, m, 1); if (b.hp > 0) { slow(b, .3, 5); if (evo) b.wk = 1; ev.push({ k: 'slow', b: b.i }); } });
      else if (u.k === 'steal') { const b = cut || lure(e, [...l].sort((x, y) => y.rage - x.rage || y.atk - x.atk)[0]), q = b.rage * (b.d.boss ? .9 : .6), w = live(a.side).filter(x => x !== a); hit(a, b, m, 1); if (b.hp > 0) b.rage = Math.max(0, Math.min(b.rage, 100) - q); w.forEach(x => { x.rage = Math.min(100, x.rage + q / w.length); }); ev.push({ k: 'steal', b: b.i, v: q }); }
      else if (u.k === 'dawn') { front(e).forEach(b => hit(a, b, m, 2)); (evo ? live(a.side) : [a]).forEach(b => { b.sh = Math.max(b.sh, a.max * (b === a ? .2 : .1)); ev.push({ k: 'shield', b: b.i }); }); }
      else if (u.k === 'back') { const k = l.filter(b => b.row === 1); (k.length ? k : l).forEach(b => hit(a, b, m, 1)); }
      else if (u.k === 'tide') l.forEach(b => { hit(a, b, m, 1); b.rage /= 2; });
      else if (u.k === 'drown') [...l].sort((x, y) => x.hp / x.max - y.hp / y.max).slice(0, 2).forEach(b => hit(a, b, m, 1));
      else if (u.k === 'storm') for (let i = 0; i < 6; i++) { const k = live(e); if (k.length) hit(a, pick(k), m, 1); }
      else if (u.k === 'burn') front(e).forEach(b => { b.bn = a.atk * m; b.bnT = 5; ev.push({ k: 'fire', b: b.i }); });
      else if (u.k === 'freeze') [...l].sort((x, y) => y.atk - x.atk).slice(0, 2).forEach(b => { hit(a, b, m, 1); if (b.hp > 0) { b.stun = 3; b.ice = 1; } });
      else if (u.k === 'raise') { const b = us.find(x => x.side === a.side && x.hp <= 0 && !x.d.boss); if (b) { b.hp = b.max * .5; b.rage = 0; b.stun = 0; ev.push({ k: 'raise', b: b.i }); } else l.forEach(b => hit(a, b, m, 1)); }
      else if (u.k === 'rally') live(a.side).forEach(b => { b.up = m; b.upT = 6; ev.push({ k: 'rally', b: b.i }); });
      else if (u.k === 'shield') live(a.side).forEach(b => { b.sh = Math.max(b.sh, a.atk * m); ev.push({ k: 'shield', b: b.i }); });
      if (evo) {                                                       // SSR 각성 11: 필살기 진화
        if (a.d.id === 'dan') live(e).filter(b => b.row === 1).forEach(b => hit(a, b, m * T.evoR, 2));
        else if (a.d.id === 'hani') live(e).forEach(b => hit(a, b, m * T.evoA, 1));
        else if (a.d.id === 'seori') { const b = live(e).filter(x => x !== low).sort((x, y) => x.hp / x.max - y.hp / y.max)[0] || live(e)[0]; if (b) hit(a, b, m * T.evoN, 1); }
      }
      if (cut && cut.hp > 0) { cut.ch = 0; cut.rage = 0; cut.stun = Math.max(cut.stun, T.cutStun); cut.vul = T.cutVul; ev.push({ k: 'cut', a: a.i, b: cut.i }); }
      if (M && !a.side && a.hp > 0) {
        if (M.bolt) for (let i = 0; i < M.bolt; i++) { const k = live(1); if (k.length) { const b = pick(k); ev.push({ k: 'bolt', b: b.i }); hit(a, b, 2.3, 1); } }
        if (M.share && !again) live(0).forEach(b => { if (b !== a) b.rage = Math.min(100, b.rage + 16 * M.share); });
        if (M.echo && !again && live(1).length && R() < .5 * M.echo) ult(a, false, true);
      }
    }
    o.cast = i => { const a = us[i]; if (a.hp > 0 && a.rage >= 100 && !a.stun && !o.over) { a.want = true; } };
    o.step = dt => {
      ev = []; if (o.over) return ev; o.t += dt;
      if (o.t >= T.fury && o.t - dt < T.fury && live(1).some(u => u.d.fury)) ev.push({ k: 'fury' });
      for (const a of us) {
        if (a.hp <= 0) continue;
        if (a.upT > 0) a.upT -= dt; if (a.tT > 0) a.tT -= dt; if (a.vul > 0) a.vul -= dt; if (a.slT > 0) a.slT -= dt; if (a.d.gx?.regen) a.hp = Math.min(a.max, a.hp + a.max * a.d.gx.regen * dt);
        if (a.bnT > 0) { a.bnT -= dt; a.bnA += a.bn * dt; if (a.bnA >= a.bn * .5) { const v = a.bnA, s = Math.min(a.sh, v); a.bnA = 0; a.sh -= s; a.hp -= v - s; if (a.by !== undefined) us[a.by].dmg += v; ev.push({ k: 'burn', b: a.i, v }); if (a.hp <= 0) { down(a); if (a.hp <= 0) continue; } } }
        if (a.stun > 0) { a.stun = Math.max(0, a.stun - dt); continue; }
        if (a.d.boss) { if (a.ch > 0) { a.ch -= dt; if (a.ch <= 0) { a.ch = 0; ult(a); a.cd = Math.max(a.cd, .5); continue; } } else if (a.rage >= T.chAt) { a.ch = T.chT; ev.push({ k: 'charge', b: a.i }); } }
        else if (a.rage >= 100 && (a.side === 1 || o.auto || a.want)) { const man = a.want; a.want = false; ult(a, man); a.cd = Math.max(a.cd, .5); continue; }
        a.cd -= a.slT > 0 ? dt * (1 - a.sl) : dt;
        if (a.hp > 0 && a.cd <= 0) {
          a.cd += a.d.iv / (!a.side && a.d.pv && (a.d.id === 'baram' && o.t < 6 || a.d.id === 'maru' && a.hp < a.max / 2) ? 1 + a.d.pv : 1); a.rage = Math.min(100, a.rage + 17);
          const e = 1 - a.side, back = live(e).filter(u => u.row === 1);
          strike(a, lure(e, back.length && R() < (a.d.raid ? .85 : a.c === 'cav' ? .5 : 0) ? pick(back) : pick(front(e))), e); if (M?.twin && !a.side && R() < .25 * M.twin) hit(a, pick(front(e)), 1);    // 기병은 절반, 돌격대는 대부분 뒷줄을 노린다
        }
      }
      if (M && o.t < .06 && M.oni) live(1).forEach(b => { b.hp *= .8; });
      if (!live(1).length) { o.over = o.win = true; } else if (!live(0).length || o.t >= (hunt ? T.huntT : 90)) o.over = true;
      return ev;
    };
    o.run = () => { while (!o.over) o.step(.05); return o; };
    return o;
  }
  const army = S => units(S, S.team);

  // 백귀야행: 레벨·별·장비를 빼고 모두 같은 힘으로 시작해, 이길 때마다 카드 셋 중 하나를 골라 열 번을 버틴다. 체력은 다음 싸움으로 이어진다
  // g: 귀한 정도(1 보통, 2 귀함, 3 신묘), max: 겹칠 수 있는 장수, tag: 어울리는 묶음, c: 그 병종이 있어야 나온다, need: 그 카드를 먼저 가져야 나온다
  const CARDS = {
    blade: { n: '날 선 칼', g: 1, max: 5, tag: 'atk', i: 'crit', d: '모두 공격력 +18%' },
    coat: { n: '솜 누비옷', g: 1, max: 5, tag: 'def', i: 'guard', d: '모두 최대 체력 +22%' },
    wind: { n: '바람 부적', g: 1, max: 4, tag: 'atk', i: 'spd', d: '모두 공격 속도 +15%' },
    inf: { n: '보병의 맹세', g: 1, max: 3, c: 'inf', tag: 'def', i: 'guard', d: '보병 체력 +35%, 공격력 +25%' },
    cav: { n: '기병의 박차', g: 1, max: 3, c: 'cav', tag: 'atk', i: 'spd', d: '기병 공격력 +35%, 체력 +15%' },
    arc: { n: '궁병의 시위', g: 1, max: 3, c: 'arc', tag: 'fire', i: 'adv', d: '궁병 공격력 +35%, 체력 +15%' },
    eye: { n: '매서운 눈매', g: 1, max: 3, tag: 'crit', i: 'crit', d: '치명타 확률 +20%' },
    shell: { n: '거북 등껍질', g: 1, max: 3, tag: 'def', i: 'guard', d: '싸움을 시작할 때 최대 체력의 13%만큼 보호막' },
    mist: { n: '안개 걸음', g: 1, max: 2, tag: 'def', i: 'mist', d: '적의 평타를 18% 확률로 피함' },
    frost: { n: '서리 부적', g: 1, max: 2, tag: 'def', i: 'ice', d: '평타가 12% 확률로 적을 얼림. 대장은 덜 얼어붙음' },
    herb: { n: '약초 보따리', g: 1, max: 9, tag: 'def', i: 'regen', d: '고르는 즉시 모두 체력 40% 회복' },
    fire: { n: '불화살', g: 2, max: 1, c: 'arc', tag: 'fire', i: 'fire', d: '궁병이 때린 적이 4초 동안 불탐' },
    oil: { n: '기름 단지', g: 1, max: 1, need: 'fire', tag: 'fire', i: 'fire', d: '불타는 피해가 두 배' },
    spread: { n: '번지는 불', g: 2, max: 1, need: 'fire', tag: 'fire', i: 'fire', d: '불타는 적이 쓰러지면 다른 적 모두에게 옮겨붙음' },
    ember: { n: '잿불', g: 2, max: 1, need: 'fire', tag: 'fire', i: 'fire', d: '불타는 적에게 주는 피해 +60%' },
    leech: { n: '흡혈 부적', g: 2, max: 2, tag: 'blood', i: 'ls', d: '준 피해의 12%만큼 체력 회복' },
    blood: { n: '피의 맹세', g: 2, max: 1, tag: 'blood', i: 'ls', d: '체력이 절반 아래인 영웅은 주는 피해가 두 배' },
    venge: { n: '복수', g: 2, max: 1, tag: 'blood', i: 'ls', d: '아군이 쓰러질 때마다 남은 영웅의 피해 +50%' },
    hedge: { n: '가시 울타리', g: 2, max: 2, tag: 'def', i: 'th', d: '받은 피해의 30%를 되돌려줌' },
    twin: { n: '연달아 치기', g: 2, max: 2, tag: 'atk', i: 'crit', d: '평타가 25% 확률로 한 번 더 나감' },
    first: { n: '선제공격', g: 2, max: 1, tag: 'atk', i: 'spd', d: '처음 6초 동안 주는 피해 +50%' },
    vital: { n: '급소 찌르기', g: 2, max: 1, need: 'eye', tag: 'crit', i: 'crit', d: '치명타 피해가 1.5배에서 2.8배로' },
    drum: { n: '북소리', g: 2, max: 1, tag: 'ult', i: 'rage', d: '기력 30%를 채우고 싸움을 시작' },
    spirit: { n: '신명', g: 2, max: 2, tag: 'ult', i: 'rage', d: '필살기 피해 +50%' },
    share: { n: '기운 나눔', g: 2, max: 2, tag: 'ult', i: 'rage', d: '누가 필살기를 쓰면 나머지 기력 +16' },
    bolt: { n: '천둥 부적', g: 2, max: 2, tag: 'ult', i: 'bolt', d: '필살기를 쓸 때마다 적 하나에게 벼락' },
    giant: { n: '거인 사냥', g: 2, max: 1, tag: 'atk', i: 'adv', d: '대장에게 주는 피해 +80%' },
    echo: { n: '메아리', g: 3, max: 2, tag: 'ult', i: 'bolt', d: '필살기가 50% 확률로 한 번 더 나감' },
    last: { n: '마지막 불꽃', g: 3, max: 1, tag: 'blood', i: 'soul', d: '싸움마다 처음 쓰러질 영웅이 보호막을 두르고 버팀' },
    oni: { n: '도깨비 방망이', g: 3, max: 1, tag: 'atk', i: 'hunt', d: '모든 적이 체력 20%를 잃고 시작' },
    peach: { n: '천도복숭아', g: 3, max: 2, tag: 'def', i: 'regen', d: '즉시 모두 완전히 회복하고 최대 체력 +15%' },
  };
  const RUN_AT = 10, RUN_N = 10, RQ = { R: 1.08, SR: 1, SSR: .93 }, RUNF = [.42, .58, .64, .69, .78, .85, .98, 1.14, 1.33, 1.75], RREW = { 1: { food: 1 }, 2: { token: 1 }, 3: { book: 1 }, 4: { soul: 2 }, 5: { g: 2 }, 6: { wood: 1 }, 7: { token: 1 }, 8: { soul: 3 }, 9: { iron: 1 }, 10: { token: 2, g: 3 } };
  const runMul = d => T.runF * 1.1 ** (d - 1);
  const runTeam = S => S.rg.team = slots5(S, S.rg.team);
  function runDay(S, now) { const k = dayKey(now); if (k > S.rg.day) { S.rg.day = k; S.rg.got = 0; } return S.rg; }
  function runStart(S, d, now, seed) { runDay(S, now); if (S.stage < RUN_AT || d < 1 || d > S.rg.top) return null; const team = [...runTeam(S)]; return S.run = { d, n: 1, seed: seed | 0, team, hp: team.map(() => 1), cards: {}, pick: null, re: 1 }; }
  function runFoes(run) {                                              // 씨앗이 같으면 같은 적이 나온다
    const n = run.n, R = rng(run.seed * 31 + n * 977), one = l => l[Math.floor(R() * l.length)], boss = n % 5 === 0, dom = one(['inf', 'cav', 'arc']), alt = BEATS[BEATS[dom]], look = Math.floor(R() * 8), tr = n > 2 && !boss ? one(['', 'raid', 'fury', 'sha', 'wall', 'thorn']) : '';
    const base = runMul(run.d) * RUNF[n - 1], list = boss ? [dom, dom, alt] : n < 2 ? [dom, dom, alt] : n < 4 ? [dom, dom, dom, alt] : [dom, dom, dom, alt, alt], mk = f => ({ ...f, look, hp: f.hp * base, atk: f.atk * base });
    const foes = list.map(c => mk(FOES[c])); if (tr === 'sha') foes[foes.length - 1] = mk(FOES.sha); else if (tr) foes.forEach(f => f[tr] = 1);
    if (boss) { const bi = Math.floor(R() * BOSSES.length), b = BOSSES[bi], f = FOES[dom]; foes[0] = { ...f, look, n: b.n, boss: true, bi, d: b.d, tip: b.tip, king: b.king, hp: f.hp * base * 2.6 * b.f, atk: f.atk * base * 1.3 * b.f, u: b.u }; }
    return { run: true, n, d: run.d, boss, dom, trait: tr, look, foes };
  }
  function runUnits(S, run) {
    const f0 = formOf(run.team), f = { atk: Math.min(.13, f0.atk), hp: Math.min(.13, f0.hp) }, M = run.cards, c = k => M[k] || 0;
    return run.team.map((id, i) => { if (!id) return null; const h = HEROES[id], q = RQ[h.r], hp = h.hp * q * (1 + f.hp) * (1 + .22 * c('coat') + .15 * c('peach')) * (1 + (h.c === 'inf' ? .35 : .15) * c(h.c)), atk = h.atk * q * (1 + f.atk) * (1 + .18 * c('blade')) * (1 + (h.c === 'inf' ? .25 : .35) * c(h.c));
      return { ...h, id, k: KIT[id].k, pv: pval(id, 2), run: 1, tier: S.h[id] ? tier(S.h[id]) : 0, iv: h.iv / (1 + .15 * c('wind')), hp, atk, hp0: hp * run.hp[i] }; });
  }
  const runBattle = (S, run, auto = true, seed = run.seed * 7 + run.n) => battle(runUnits(S, run), runFoes(run).foes, seed, auto, false, run.cards);
  function runDeal(run, extra = 0) {                                   // 가진 카드와 같은 묶음은 조금 더 잘 나온다. 대장을 이기면 한 장은 귀한 것 이상
    const R = rng(run.seed * 13 + run.n * 401 + extra * 7919), cls = new Set(run.team.filter(Boolean).map(i => HEROES[i].c)), tags = {}; for (const k in run.cards) tags[CARDS[k].tag] = (tags[CARDS[k].tag] || 0) + run.cards[k];
    let l = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return (run.cards[k] || 0) < c.max && (!c.c || cls.has(c.c)) && (!c.need || run.cards[c.need]) && !(k === 'herb' && run.hp.every(h => h > .85)); }); const out = [];
    for (let i = 0; i < 3 && l.length; i++) { const p = i || (run.n - 1) % 5 || run.n < 2 ? l : l.filter(k => CARDS[k].g > 1), w = p.map(k => [0, 10, 6, 2][CARDS[k].g] * (1 + Math.min(3, tags[CARDS[k].tag] || 0) * .3) * (CARDS[k].need ? 1.8 : 1)); let x = R() * w.reduce((a, b) => a + b, 0), j = 0; while (j < p.length - 1 && (x -= w[j]) > 0) j++; out.push(p[j]); l = l.filter(k => k !== p[j]); }
    return out;
  }
  function runPick(S, k) { const r = S.run; if (!r?.pick?.includes(k)) return false; r.cards[k] = (r.cards[k] || 0) + 1; if (k === 'herb') r.hp = r.hp.map(h => Math.min(1, h + .4)); if (k === 'peach') r.hp = r.hp.map(() => 1); r.pick = null; return true; }
  function runRoll(S) { const r = S.run; if (!r?.pick || r.re < 1) return false; r.re--; r.pick = runDeal(r, 1); return true; }
  // 한 싸움이 끝난 뒤: 체력을 이어 붙이고, 오늘 처음 넘은 칸의 보상을 준다
  function runEnd(S, b, now, rnd) {
    const r = S.run, g = runDay(S, now), w = {}, items = [], us = b.us.filter(u => !u.side), out = { won: b.win, n: r.n, d: r.d, w, items, cards: r.cards, team: r.team, over: !b.win, clear: false };
    if (!b.win) { g.best[r.d] = Math.max(g.best[r.d] || 0, r.n - 1); S.run = null; return out; }
    r.hp = r.team.map((_, i) => { const u = us.find(u => u.slot === i); return !u ? 1 : Math.min(1, u.hp > 0 ? u.hp / u.max + .15 : .3); }); g.best[r.d] = Math.max(g.best[r.d] || 0, r.n);
    if (r.n > g.got) { g.got = r.n; const q = RREW[r.n]; for (const k in q) if (k === 'g') items.push(drop(S, q[k], rnd)); else w[k] = k in RES ? Math.round(rate(S, k) * 20) : q[k]; }
    if (r.n >= RUN_N) { out.over = out.clear = true; if (r.d === g.top) { g.top++; out.up = g.top; w.token = (w.token || 0) + 5; w.soul = (w.soul || 0) + 10; } g.clear++; S.run = null; }
    else { r.n++; r.pick = runDeal(r); }
    gain(S, w); return out;
  }

  const Q = [
    ['본성을 2레벨로 올리기', S => S.b.castle >= 2, 'land'], ['영웅 1명 영입하기', S => S.pulls >= 1, 'pull'], ['1단계 돌파하기', S => S.stage >= 1, 'war'],
    ['영웅을 3레벨로 키우기', S => Object.values(S.h).some(h => h.lv >= 3), 'hero'], ['영웅 5명 모으기', S => Object.keys(S.h).length >= 5, 'pull'],
    ['논을 2레벨로 올리기', S => S.b.field >= 2, 'land'], ['5단계 돌파하기', S => S.stage >= 5, 'war'], ['병영을 3레벨로 올리기', S => S.b.camp >= 3, 'land'],
    ['영웅을 10레벨로 키우기', S => Object.values(S.h).some(h => h.lv >= 10), 'hero'], ['10단계 대장 쓰러뜨리기', S => S.stage >= 10, 'war'],
    ['영웅 별 1개 올리기', S => Object.values(S.h).some(h => h.star), 'hero'], ['본성을 5레벨로 올려 일꾼 2명 쓰기', S => S.b.castle >= 5, 'land'],
  ];
  // 처음 12개는 순서대로 안내하고, 그 뒤에는 종류별 목표를 모두 함께 띄운다
  const quest = S => { const q = Q[S.quest]; if (!q) return null; const [t, f, tab] = q, w = T.questG ** S.quest;
    return { t, done: f(S), tab, reward: { food: Math.round(80 * w), wood: Math.round(100 * w), iron: Math.round(50 * w), book: Math.round(35 * w), token: 1 } }; };
  function claim(S) { const q = quest(S); if (!q || !q.done) return null; gain(S, q.reward); S.quest++; return q.reward; }
  const starSum = S => Object.values(S.h).reduce((a, h) => a + h.star + (h.aw || 0), 0) + (S.back || 0);
  // now: 지금 값, make: 새 목표(지금 줄 수 없으면 null)
  const GOALS = {
    land: { now: (S, g) => S.b[g.id], make: S => { const l = Object.keys(BLD).filter(k => S.b[k] < T.maxB && !(BLD[k].at > S.b.castle) && !S.q.some(j => j.id === k) && (k === 'castle' ? others(S) >= needSum(S) : S.b[k] < S.b.castle)).sort((a, b) => S.b[a] - S.b[b]); return l[0] ? { id: l[0], to: S.b[l[0]] + 1 } : null; }, t: g => `${BLD[g.id].n} ${g.to}레벨로 올리기`, tab: 'land' },
    war: { now: S => S.stage, make: S => ({ to: S.stage + 5 }), t: g => `${g.to}단계 돌파하기`, tab: 'war' },
    send: { now: S => S.n.back, make: S => expOpen(S) ? { to: S.n.back + 2 } : null, t: () => '파견 보상 2번 받기', tab: 'day', span: 2, soul: 1 },
    level: { now: S => syncLv(S), make: S => syncLv(S) < cap(S) ? { to: Math.min(cap(S), syncLv(S) + 3) } : null, t: g => `영웅 다섯 명을 ${g.to}레벨로 키우기`, tab: 'hero' },
    tower: { now: S => S.tower, make: S => S.stage >= TOWER_AT ? { to: S.tower + 3 } : null, t: g => `도깨비 탑 ${g.to}층 오르기`, tab: 'tower' },
    hunt: { now: S => S.n.hunt, make: S => S.stage >= HUNT_AT ? { to: S.n.hunt + 3 } : null, t: () => '토벌 3번 도전하기', tab: 'hunt', span: 3, soul: 1 },
    star: { now: S => starSum(S), make: S => Object.keys(S.h).some(k => S.h[k].star < 5 ? S.h[k].dup : !awFull(S, k)) || S.soul >= 10 ? { to: starSum(S) + 2, two: 1 } : null, t: () => '별이나 각성 두 번 올리기', tab: 'hero' },
    pull: { now: S => S.pulls, make: S => ({ to: S.pulls + 10 }), t: () => '영웅 10명 영입하기', tab: 'pull', span: 10 },
    form: { now: (S, g) => S.n.form[g.id] || 0, make: S => { if (Object.keys(S.h).length < 7) return null; const l = ['쌍두진', '세모진', '균형진'], id = l.sort((a, b) => (S.n.form[a] || 0) - (S.n.form[b] || 0))[0]; return { id, to: (S.n.form[id] || 0) + 1 }; }, t: g => `${g.id}으로 한 번 이기기`, tab: 'war', soul: 1 },
  };
  function goals(S) {                                                 // 지금 할 수 있는 종류마다 하나씩, 전부 함께 진행된다
    for (const k in GOALS) if (!S.goals.some(g => g.k === k)) { const m = GOALS[k].make(S); if (m) S.goals.push({ k, ...m }); }
    const keys = Object.keys(GOALS); for (const g of S.goals) if (g.k === 'star' && !g.two) { g.two = 1; g.to = Math.max(g.to, (g.from ?? g.to - 1) + 2); }
    S.goals.sort((a, b) => keys.indexOf(a.k) - keys.indexOf(b.k));
    return S.goals.map(g => { const d = GOALS[g.k], v = d.now(S, g); g.from ??= d.span ? g.to - d.span : Math.min(v, g.to - 1);
      return { ...g, text: d.t(g), tab: d.tab, done: v >= g.to, cur: Math.max(0, Math.min(v, g.to) - g.from), max: g.to - g.from, reward: { ...Object.fromEntries(Object.keys(RES).map(r => [r, Math.round(rate(S, r) * T.goalM)])), [d.soul ? 'soul' : 'token']: d.soul ? 3 : 1 } }; });
  }
  function claimGoals(S, k) {                                         // k를 주면 그것만, 없으면 끝낸 것을 모두 받는다
    const w = {}; for (const g of goals(S)) if (g.done && (!k || g.k === k)) { for (const r in g.reward) w[r] = (w[r] || 0) + g.reward[r]; S.goals = S.goals.filter(o => o.k !== g.k); }
    if (!Object.keys(w).length) return null; gain(S, w); goals(S); return w;
  }

  // 업적: 게임을 시작한 뒤로 이룬 것 전부. 이미 지나온 단계도 소급해서 받는다. S.ach[k]는 받은 칸 수
  const every = n => i => (i + 1) * n, steps = l => i => l[i];
  const ACH = {
    stage: { t: v => `${v}단계 돌파`, now: S => S.stage, at: every(10), w: { token: 2 } },
    castle: { t: v => `본성 ${v}레벨`, now: S => S.b.castle, at: steps([3, 5, 7, 9, 11, 13, 15, 17, 20, 23, 26, 30]), w: { token: 2 } },
    build: { t: v => `건물 레벨 합 ${v}`, now: allLv, at: steps([20, 35, 50, 65, 80, 90, 120, 150, 190, 230, 270]), w: { token: 1 } },
    hero: { t: v => `영웅 ${v}명 모으기`, now: S => Object.keys(S.h).length, at: steps([5, 7, 10]), w: { token: 2 } },
    level: { t: v => `영웅 다섯 명 ${v}레벨`, now: S => syncLv(S), at: every(10), w: { token: 2 } },
    star: { t: v => `별 모두 합쳐 ${v}개`, now: S => Object.values(S.h).reduce((a, h) => a + h.star, 0), at: steps([5, 10, 20, 30, 40, 50]), w: { soul: 5 } },
    awake: { t: v => `한 영웅 각성 ${v}`, now: S => Math.max(0, ...Object.values(S.h).map(h => h.aw || 0)), at: steps([1, 6, 11, 16, 21]), w: { soul: 10 } },
    tower: { t: v => `도깨비 탑 ${v}층`, now: S => S.tower, at: every(10), w: { token: 2 } },
    gear: { t: v => `${GR[v]} 장비 얻기`, now: S => Math.max(0, ...S.bag.map(i => i.g), ...Object.values(S.h).flatMap(h => Object.values(h.eq || {}).map(i => i.g))), at: steps([2, 3, 4, 5, 6, 7, 8]), w: { token: 2 } },
    hunt: { t: v => `토벌 ${v}번 도전`, now: S => S.n.hunt, at: steps([5, 20, 50, 100, 200]), w: { soul: 5 } },
    run: { t: v => `백귀야행 ${v}단 완주`, now: S => S.rg.top - 1, at: every(1), w: { soul: 5 } },
    pull: { t: v => `영웅 ${v}번 영입`, now: S => S.pulls, at: steps([30, 100, 200, 400, 700, 1000]), w: { token: 3 } },
  };
  const achs = S => Object.entries(ACH).map(([k, a]) => {
    const v = a.now(S), got = S.ach[k] || 0; let n = got; while (a.at(n) !== undefined && v >= a.at(n)) n++;
    const ready = n - got, to = a.at(ready ? n - 1 : got), end = to === undefined; return { k, ready, end, got, cur: end ? v : Math.min(v, to), max: end ? v : to, text: end ? `${a.t(a.at(got - 1))} (모두 달성)` : a.t(to), reward: Object.fromEntries(Object.entries(a.w).map(([r, x]) => [r, x * Math.max(1, ready)])) };
  });
  function claimAch(S, k) { const w = {}; for (const a of achs(S)) if (a.ready && (!k || a.k === k)) { for (const r in a.reward) w[r] = (w[r] || 0) + a.reward[r]; S.ach[a.k] = a.got + a.ready; } if (!Object.keys(w).length) return null; gain(S, w); return w; }

  // 기간 선물: 한 줄 추가하면 기간 안에 접속한 사람이 저장마다 한 번씩 받는다. 받은 기록은 S.gift[id]
  const GIFTS = [{ id: 'xmas2026', n: '크리스마스 선물', hi: '메리 크리스마스', token: 10, from: Date.parse('2026-12-23T00:00+09:00'), to: Date.parse('2027-01-01T00:00+09:00'), until: '12월 31일까지' },
    { id: 'newyear2027', n: '새해 선물', hi: '새해 복 많이 받으세요', token: 10, from: Date.parse('2027-01-01T00:00+09:00'), to: Date.parse('2027-01-08T00:00+09:00'), until: '1월 7일까지' }];
  const gift = (S, now) => GIFTS.find(g => now >= g.from && now < g.to && !S.gift?.[g.id]);
  function takeGift(S, now) { const g = gift(S, now); if (g) { (S.gift ??= {})[g.id] = 1; S.token += g.token; } return g; }

  return { MAKE, made, madeFull, take, awCap, awFull, awOver, awRefund, awBack, LOOK, lookOf, looksUp, looksTake, KIT, PSTEP, prank, pText, ROLES, CARDS, RUN_AT, RUN_N, RREW, runTeam, runDay, runStart, runFoes, runUnits, runBattle, runDeal, runPick, runRoll, runEnd, GR, GMAX, PAIR, MAIN, GEAR, BAG, gText, gName, eq, drop, merge, mergeAll, equip, unequip, autoEquip, gearUp, HUNT_AT, TRY, HREW, hunt, huntTeam, huntGo, huntBars, huntEnd, weekOf, BOSSES, released, pickup, upcoming, UP_MS, achs, claimAch, goals, claimGoals, lvOf, syncLv, ahead, DIFF, TRAITS, FORMS, formOf, migrate, PLACES, HOURS, EXP_AT, away, expOpen, expReward, send, collect, DAILY, today, count, dailyReward, claimDaily, dailyReady, RULES, TOWER_AT, floor, fits, okTeam, towerTeam, arrange, lineup, units, odds, winTower, SOUL, SOUL_BUY, meltAll, buyDup, awCost, tier, awaken, gift, takeGift, CLS, BEATS, HEROES, RATE, PITY, STAR_COST, FOES, BLD, RES, T, newState, rate, settle, slots, cost, time, can, block, build, cap, lvCost, levelUp, starUp, stat, power, teamPower, autoTeam, pull, stage, win, battle, army, quest, claim, rng };
})();
if (typeof module !== 'undefined') module.exports = G;
