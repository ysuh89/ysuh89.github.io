// src/types.ts
var COLORS = ["red", "yellow", "blue", "black"];

// src/cards.ts
var CARD_LIST = [
  { "id": 101, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["yellow"], "mode": "toAny" } },
  { "id": 102, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["red"], "mode": "toAny" } },
  { "id": 103, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["black"], "mode": "toAny" } },
  { "id": 104, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["blue"], "mode": "toAny" } },
  { "id": 105, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["red"], "mode": "toAny" } },
  { "id": 106, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["yellow"], "mode": "toAny" } },
  { "id": 107, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["blue"], "mode": "toAny" } },
  { "id": 108, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "converter", "from": ["black"], "mode": "toAny" } },
  { "id": 109, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["blue"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 110, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["red"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 111, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["yellow"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 112, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["black"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 113, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["yellow"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 114, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["black"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 115, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["blue"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 116, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "pick", "colors": ["red"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 117, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "pick", "n": 1 } } },
  { "id": 118, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "pick", "n": 1 } } },
  { "id": 119, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "pick", "n": 1 } } },
  { "id": 120, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "pick", "n": 1 } } },
  { "id": 121, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "research": 1 } },
  { "id": 122, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "research": 1 } },
  { "id": 123, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "research": 1 } },
  { "id": 124, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "research": 1 } },
  { "id": 125, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "archive": 1 } },
  { "id": 126, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "archive": 1 } },
  { "id": 127, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "archive": 1 } },
  { "id": 128, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "upgrade", "energy": 1, "archive": 1 } },
  { "id": 129, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["blue"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 130, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 131, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["black"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 132, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["red"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 133, "tier": 1, "color": "black", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["red"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 134, "tier": 1, "color": "blue", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["black"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 135, "tier": 1, "color": "red", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 136, "tier": 1, "color": "yellow", "cost": 1, "vp": 1, "effect": { "kind": "trigger", "on": "build", "colors": ["blue"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 201, "tier": 2, "color": "black", "cost": 3, "vp": 3, "effect": { "kind": "upgrade", "energy": 2, "archive": 1, "research": 2 } },
  { "id": 202, "tier": 2, "color": "blue", "cost": 3, "vp": 3, "effect": { "kind": "upgrade", "energy": 2, "archive": 1, "research": 2 } },
  { "id": 203, "tier": 2, "color": "red", "cost": 3, "vp": 3, "effect": { "kind": "upgrade", "energy": 2, "archive": 1, "research": 2 } },
  { "id": 204, "tier": 2, "color": "yellow", "cost": 3, "vp": 3, "effect": { "kind": "upgrade", "energy": 2, "archive": 1, "research": 2 } },
  { "id": 205, "tier": 2, "color": "black", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 206, "tier": 2, "color": "blue", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 207, "tier": 2, "color": "red", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 208, "tier": 2, "color": "yellow", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 209, "tier": 2, "color": "black", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "pick", "colors": ["yellow", "red"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 210, "tier": 2, "color": "blue", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "pick", "colors": ["yellow", "black"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 211, "tier": 2, "color": "red", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "pick", "colors": ["blue", "black"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 212, "tier": 2, "color": "yellow", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "pick", "colors": ["red", "blue"], "reward": { "kind": "draw", "n": 1 } } },
  { "id": 213, "tier": 2, "color": "black", "cost": 2, "vp": 2, "effect": { "kind": "converter", "from": ["blue"], "mode": "toAny2" } },
  { "id": 214, "tier": 2, "color": "blue", "cost": 2, "vp": 2, "effect": { "kind": "converter", "from": ["black"], "mode": "toAny2" } },
  { "id": 215, "tier": 2, "color": "red", "cost": 2, "vp": 2, "effect": { "kind": "converter", "from": ["yellow"], "mode": "toAny2" } },
  { "id": 216, "tier": 2, "color": "yellow", "cost": 2, "vp": 2, "effect": { "kind": "converter", "from": ["red"], "mode": "toAny2" } },
  { "id": 217, "tier": 2, "color": "black", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["yellow"], "mode": "double" } },
  { "id": 218, "tier": 2, "color": "blue", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["red"], "mode": "double" } },
  { "id": 219, "tier": 2, "color": "red", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["blue"], "mode": "double" } },
  { "id": 220, "tier": 2, "color": "yellow", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["black"], "mode": "double" } },
  { "id": 221, "tier": 2, "color": "black", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["red"], "mode": "double" } },
  { "id": 222, "tier": 2, "color": "blue", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["yellow"], "mode": "double" } },
  { "id": 223, "tier": 2, "color": "red", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["black"], "mode": "double" } },
  { "id": 224, "tier": 2, "color": "yellow", "cost": 3, "vp": 3, "effect": { "kind": "converter", "from": ["blue"], "mode": "double" } },
  { "id": 225, "tier": 2, "color": "black", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["red", "blue"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 226, "tier": 2, "color": "blue", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "black"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 227, "tier": 2, "color": "red", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "yellow"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 228, "tier": 2, "color": "yellow", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["black", "red"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 229, "tier": 2, "color": "black", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "red"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 230, "tier": 2, "color": "blue", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "red"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 231, "tier": 2, "color": "red", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "black"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 232, "tier": 2, "color": "yellow", "cost": 2, "vp": 2, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "black"], "reward": { "kind": "pick", "n": 1 } } },
  { "id": 233, "tier": 2, "color": "black", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "yellow"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 234, "tier": 2, "color": "blue", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "colors": ["black", "red"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 235, "tier": 2, "color": "red", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "black"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 236, "tier": 2, "color": "yellow", "cost": 3, "vp": 3, "effect": { "kind": "trigger", "on": "build", "colors": ["red", "blue"], "reward": { "kind": "vp", "n": 1 } } },
  { "id": 301, "tier": 3, "color": "black", "cost": 4, "vp": 4, "effect": { "kind": "upgrade", "energy": 4 } },
  { "id": 302, "tier": 3, "color": "blue", "cost": 4, "vp": 4, "effect": { "kind": "upgrade", "energy": 4 } },
  { "id": 303, "tier": 3, "color": "red", "cost": 4, "vp": 4, "effect": { "kind": "converter", "from": "any", "mode": "toAny" } },
  { "id": 304, "tier": 3, "color": "yellow", "cost": 4, "vp": 4, "effect": { "kind": "converter", "from": "any", "mode": "toAny" } },
  { "id": 305, "tier": 3, "color": "black", "cost": 5, "vp": 5, "effect": { "kind": "converter", "from": ["blue", "yellow"], "mode": "double" } },
  { "id": 306, "tier": 3, "color": "blue", "cost": 5, "vp": 5, "effect": { "kind": "converter", "from": ["black", "red"], "mode": "double" } },
  { "id": 307, "tier": 3, "color": "red", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "vp", "n": 2 } } },
  { "id": 308, "tier": 3, "color": "yellow", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "fromArchive": true, "reward": { "kind": "vp", "n": 2 } } },
  { "id": 309, "tier": 3, "color": "black", "cost": 4, "vp": 4, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "vp", "n": 1 } } },
  { "id": 310, "tier": 3, "color": "red", "cost": 4, "vp": 4, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "vp", "n": 1 } } },
  { "id": 311, "tier": 3, "color": "blue", "cost": 4, "vp": 4, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 3 } } },
  { "id": 312, "tier": 3, "color": "yellow", "cost": 4, "vp": 4, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 3 } } },
  { "id": 313, "tier": 3, "color": "black", "cost": 6, "vp": 6, "effect": { "kind": "trigger", "on": "build", "level": 2, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 314, "tier": 3, "color": "red", "cost": 6, "vp": 6, "effect": { "kind": "trigger", "on": "build", "level": 2, "reward": { "kind": "pick", "n": 2 } } },
  { "id": 315, "tier": 3, "color": "blue", "cost": 5, "vp": 5, "effect": { "kind": "upgrade", "special": "discountLevel2" } },
  { "id": 316, "tier": 3, "color": "yellow", "cost": 5, "vp": 5, "effect": { "kind": "upgrade", "special": "discountLevel2" } },
  { "id": 317, "tier": 3, "color": "black", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "colors": ["red", "blue"], "reward": { "kind": "vp", "n": 2 } } },
  { "id": 318, "tier": 3, "color": "red", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "black"], "reward": { "kind": "vp", "n": 2 } } },
  { "id": 319, "tier": 3, "color": "blue", "cost": 6, "vp": 6, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "red"], "reward": { "kind": "buildFreeL1" } } },
  { "id": 320, "tier": 3, "color": "yellow", "cost": 6, "vp": 6, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "black"], "reward": { "kind": "buildFreeL1" } } },
  { "id": 321, "tier": 3, "color": "black", "cost": 4, "vp": 8, "effect": { "kind": "upgrade", "special": "noResearch" } },
  { "id": 322, "tier": 3, "color": "yellow", "cost": 4, "vp": 8, "effect": { "kind": "upgrade", "special": "noResearch" } },
  { "id": 323, "tier": 3, "color": "blue", "cost": 4, "vp": 7, "effect": { "kind": "upgrade", "special": "noFile" } },
  { "id": 324, "tier": 3, "color": "red", "cost": 4, "vp": 7, "effect": { "kind": "upgrade", "special": "noFile" } },
  { "id": 325, "tier": 3, "color": "black", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "yellow"], "reward": { "kind": "file" } } },
  { "id": 326, "tier": 3, "color": "yellow", "cost": 5, "vp": 5, "effect": { "kind": "trigger", "on": "build", "colors": ["black", "red"], "reward": { "kind": "file" } } },
  { "id": 327, "tier": 3, "color": "blue", "cost": 5, "vp": 5, "effect": { "kind": "upgrade", "special": "discountFromArchive" } },
  { "id": 328, "tier": 3, "color": "red", "cost": 5, "vp": 5, "effect": { "kind": "upgrade", "special": "discountFromArchive" } },
  { "id": 329, "tier": 3, "color": "black", "cost": 6, "vp": 6, "effect": { "kind": "upgrade", "special": "discountFromResearch" } },
  { "id": 330, "tier": 3, "color": "yellow", "cost": 6, "vp": 6, "effect": { "kind": "upgrade", "special": "discountFromResearch" } },
  { "id": 331, "tier": 3, "color": "blue", "cost": 7, "vp": 7, "effect": { "kind": "trigger", "on": "build", "colors": ["yellow", "red"], "reward": { "kind": "research" } } },
  { "id": 332, "tier": 3, "color": "red", "cost": 7, "vp": 7, "effect": { "kind": "trigger", "on": "build", "colors": ["blue", "black"], "reward": { "kind": "research" } } },
  { "id": 333, "tier": 3, "color": "multi", "cost": 7, "vp": 0, "effect": { "kind": "upgrade", "special": "scoreEnergy" } },
  { "id": 334, "tier": 3, "color": "multi", "cost": 7, "vp": 0, "effect": { "kind": "upgrade", "special": "scoreEnergy" } },
  { "id": 335, "tier": 3, "color": "multi", "cost": 7, "vp": 0, "effect": { "kind": "upgrade", "special": "scoreTokens" } },
  { "id": 336, "tier": 3, "color": "multi", "cost": 7, "vp": 0, "effect": { "kind": "upgrade", "special": "scoreTokens" } },
  { "id": 901, "tier": 0, "color": "none", "cost": 0, "vp": 0, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 1 } } },
  { "id": 902, "tier": 0, "color": "none", "cost": 0, "vp": 0, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 1 } } },
  { "id": 903, "tier": 0, "color": "none", "cost": 0, "vp": 0, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 1 } } },
  { "id": 904, "tier": 0, "color": "none", "cost": 0, "vp": 0, "effect": { "kind": "trigger", "on": "file", "reward": { "kind": "draw", "n": 1 } } }
];
var CARDS = Object.fromEntries(CARD_LIST.map((c) => [c.id, c]));
var STARTER_IDS = CARD_LIST.filter((c) => c.tier === 0).map((c) => c.id);

// src/engine.ts
var RULES = {
  rowSize: 6,
  energyPerColor: 13,
  tier3InGame: 16,
  // 레벨 III는 36장 중 16장만 랜덤으로 사용
  displaySize: { 1: 4, 2: 3, 3: 2 },
  base: { energy: 5, archive: 1, research: 3 },
  endTier3: 4,
  endTotal: 16,
  // 시작 기즈모 포함
  maxTurns: 200
  // 안전장치
};
var TIERS = [1, 2, 3];
var E0 = () => ({ red: 0, yellow: 0, blue: 0, black: 0 });
var total = (e) => COLORS.reduce((s2, c) => s2 + e[c], 0);
var card = (id) => {
  const c = CARDS[id];
  if (!c) throw new Error(`unknown card ${id}`);
  return c;
};
var has = (p, sp) => p.gizmos.filter((id) => {
  const e = card(id).effect;
  return e.kind === "upgrade" && e.special === sp;
}).length;
function rand(s2) {
  let t = s2.seed = s2.seed + 1831565813 | 0;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function shuffle(s2, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s2) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function drawEnergy(s2) {
  let r = Math.floor(rand(s2) * total(s2.dispenser));
  for (const c of COLORS) {
    if (r < s2.dispenser[c]) {
      s2.dispenser[c]--;
      return c;
    }
    r -= s2.dispenser[c];
  }
  return null;
}
function refillRow(s2) {
  while (s2.row.length < RULES.rowSize) {
    const c = drawEnergy(s2);
    if (!c) break;
    s2.row.push(c);
  }
}
function refillDisplay(s2) {
  for (const t of TIERS)
    while (s2.display[t].length < RULES.displaySize[t] && s2.decks[t].length) s2.display[t].push(s2.decks[t].shift());
}
function limits(p) {
  const l = { ...RULES.base };
  for (const id of p.gizmos) {
    const e = card(id).effect;
    if (e.kind === "upgrade") {
      l.energy += e.energy ?? 0;
      l.archive += e.archive ?? 0;
      l.research += e.research ?? 0;
    }
  }
  return l;
}
var canFile = (p) => !has(p, "noFile") && p.archive.length < limits(p).archive;
var canResearch = (p) => !has(p, "noResearch");
var hasRoom = (p) => total(p.energy) < limits(p).energy;
function score(p) {
  let sc = p.vpTokens + p.gizmos.reduce((s2, id) => s2 + card(id).vp, 0);
  sc += has(p, "scoreEnergy") * total(p.energy);
  sc += has(p, "scoreTokens") * p.vpTokens;
  return sc;
}
function ranking(s2) {
  const key = (p) => [score(p), p.gizmos.length, total(p.energy), p.id];
  return [...s2.players].sort((a, b) => {
    const ka = key(a), kb = key(b);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return kb[i] - ka[i];
    return 0;
  });
}
function createGame(numPlayers = 2, seed = Date.now()) {
  const dispenser = E0();
  for (const c of COLORS) dispenser[c] = RULES.energyPerColor;
  const s2 = {
    seed,
    turn: 1,
    current: 0,
    row: [],
    dispenser,
    players: [],
    decks: { 1: [], 2: [], 3: [] },
    display: { 1: [], 2: [], 3: [] },
    phase: "main",
    researchCards: [],
    pendingPicks: 0,
    endTriggered: false,
    log: []
  };
  const starters = shuffle(s2, [...STARTER_IDS]);
  s2.players = Array.from({ length: numPlayers }, (_, id) => ({
    id,
    energy: E0(),
    gizmos: [starters[id]],
    archive: [],
    vpTokens: 0,
    triggered: [],
    used: []
  }));
  for (const t of TIERS) s2.decks[t] = shuffle(s2, CARD_LIST.filter((c) => c.tier === t).map((c) => c.id));
  s2.decks[3] = s2.decks[3].slice(0, RULES.tier3InGame);
  refillDisplay(s2);
  refillRow(s2);
  return s2;
}
function discount(p, c, ctx) {
  return (c.tier === 2 ? has(p, "discountLevel2") : 0) + (ctx.fromArchive ? has(p, "discountFromArchive") : 0) + (ctx.fromResearch ? has(p, "discountFromResearch") : 0);
}
function findPayment(p, target, ctx = {}) {
  const need = Math.max(0, target.cost - discount(p, target, ctx));
  const multi = target.color === "multi";
  const convs = p.gizmos.map(card).filter((g) => g.effect.kind === "converter").filter((g) => !(multi && g.effect.mode !== "double"));
  const maxUses = convs.map((g) => g.effect.mode === "toAny2" ? 2 : 1);
  let best = null;
  let bestSpent = Infinity;
  const uses = convs.map(() => 0);
  const tryCombo = () => {
    const e = { ...p.energy };
    const spentE = E0();
    let units = 0;
    for (let i = 0; i < convs.length; i++) {
      const eff = convs[i].effect;
      const pool = eff.from === "any" ? [...COLORS] : eff.from;
      for (let k = 0; k < uses[i]; k++) {
        let cands;
        if (eff.mode === "double") cands = pool.filter((x) => multi || x === target.color);
        else cands = pool.filter((x) => x !== target.color);
        cands = cands.filter((x) => e[x] > 0).sort((a, b) => e[b] - e[a]);
        if (!cands.length) return;
        e[cands[0]]--;
        spentE[cands[0]]++;
        units += eff.mode === "double" ? 2 : 1;
      }
    }
    let rem = Math.max(0, need - units);
    if (multi) {
      if (total(e) < rem) return;
      while (rem > 0) {
        const c = [...COLORS].sort((a, b) => e[b] - e[a])[0];
        e[c]--;
        spentE[c]++;
        rem--;
      }
    } else {
      const c = target.color;
      if (e[c] < rem) return;
      spentE[c] += rem;
    }
    const spent2 = total(spentE);
    if (spent2 < bestSpent) {
      bestSpent = spent2;
      best = { energy: spentE, converters: convs.map((g, i) => ({ id: g.id, uses: uses[i] })).filter((u) => u.uses) };
    }
  };
  const rec = (i) => {
    if (i === convs.length) return tryCombo();
    for (let u = 0; u <= maxUses[i]; u++) {
      uses[i] = u;
      rec(i + 1);
    }
    uses[i] = 0;
  };
  rec(0);
  return best;
}
function matches(gizmoId, ev) {
  const e = card(gizmoId).effect;
  if (e.kind !== "trigger" || e.on !== ev.on) return false;
  if (e.fromArchive && !ev.fromArchive) return false;
  if (e.level && ev.level !== e.level) return false;
  if (e.colors && !(ev.color === "multi" || ev.color && e.colors.includes(ev.color))) return false;
  return true;
}
function emit(s2, ev) {
  const p = s2.players[s2.current];
  for (const id of p.gizmos)
    if (!p.triggered.includes(id) && !p.used.includes(id) && matches(id, ev)) p.triggered.push(id);
}
function rewardPossible(s2, p, id) {
  const e = card(id).effect;
  if (e.kind !== "trigger") return false;
  const displayAll = TIERS.flatMap((t) => s2.display[t]);
  switch (e.reward.kind) {
    case "draw":
      return hasRoom(p) && total(s2.dispenser) > 0;
    case "pick":
      return hasRoom(p) && s2.row.length > 0;
    case "vp":
      return true;
    case "file":
      return canFile(p) && displayAll.length > 0;
    case "research":
      return canResearch(p) && TIERS.some((t) => s2.decks[t].length);
    case "buildFreeL1":
      return [...s2.display[1], ...p.archive].some((id2) => card(id2).tier === 1);
  }
}
function getLegalActions(s2) {
  const p = s2.players[s2.current];
  const displayAll = TIERS.flatMap((t) => s2.display[t]);
  const pickIdx = () => [...new Map(s2.row.map((c, i) => [c, i])).values()];
  const decksLeft = TIERS.filter((t) => s2.decks[t].length);
  switch (s2.phase) {
    case "main": {
      const acts = [];
      if (canFile(p)) displayAll.forEach((cardId) => acts.push({ type: "file", cardId }));
      if (hasRoom(p)) pickIdx().forEach((index) => acts.push({ type: "pick", index }));
      for (const cardId of displayAll) {
        const payment = findPayment(p, card(cardId));
        if (payment) acts.push({ type: "build", cardId, payment });
      }
      for (const cardId of p.archive) {
        const payment = findPayment(p, card(cardId), { fromArchive: true });
        if (payment) acts.push({ type: "build", cardId, payment });
      }
      if (canResearch(p)) decksLeft.forEach((tier) => acts.push({ type: "research", tier }));
      return acts.length ? acts : [{ type: "endTurn" }];
    }
    case "research": {
      const acts = [];
      for (const cardId of s2.researchCards) {
        const payment = findPayment(p, card(cardId), { fromResearch: true });
        if (payment) acts.push({ type: "researchBuild", cardId, payment });
        if (canFile(p)) acts.push({ type: "researchFile", cardId });
      }
      acts.push({ type: "researchPass" });
      return acts;
    }
    case "triggers":
      return [
        ...p.triggered.filter((id) => !p.used.includes(id) && rewardPossible(s2, p, id)).map((gizmoId) => ({ type: "activate", gizmoId })),
        { type: "endTurn" }
      ];
    case "rewardPick":
      return [...hasRoom(p) ? pickIdx().map((index) => ({ type: "rewardPick", index })) : [], { type: "skipReward" }];
    case "rewardFile":
      return [...canFile(p) ? displayAll.map((cardId) => ({ type: "rewardFile", cardId })) : [], { type: "skipReward" }];
    case "rewardResearch":
      return [...decksLeft.map((tier) => ({ type: "rewardResearch", tier })), { type: "skipReward" }];
    case "rewardBuildFree":
      return [
        ...[...s2.display[1], ...p.archive].filter((id) => card(id).tier === 1).map((cardId) => ({ type: "rewardBuildFree", cardId })),
        { type: "skipReward" }
      ];
    case "gameover":
      return [];
  }
}
function takeFromDisplay(s2, cardId) {
  for (const t of TIERS) {
    const i = s2.display[t].indexOf(cardId);
    if (i >= 0) {
      s2.display[t].splice(i, 1);
      refillDisplay(s2);
      return true;
    }
  }
  return false;
}
function pay(s2, p, payment) {
  for (const c of COLORS) {
    if (p.energy[c] < payment.energy[c]) throw new Error("energy not enough");
    p.energy[c] -= payment.energy[c];
    s2.dispenser[c] += payment.energy[c];
  }
}
function pickFromRow(s2, p, index) {
  if (!hasRoom(p)) throw new Error("energy full");
  const [c] = s2.row.splice(index, 1);
  p.energy[c]++;
  refillRow(s2);
  emit(s2, { on: "pick", color: c });
}
function fileCard(s2, p, cardId) {
  if (!canFile(p)) throw new Error("cannot file");
  p.archive.push(cardId);
  emit(s2, { on: "file" });
}
function buildCard(s2, p, cardId, fromArchive) {
  const c = card(cardId);
  emit(s2, { on: "build", color: c.color, fromArchive, level: c.tier });
  p.gizmos.push(cardId);
  checkEnd(s2);
}
function takeForBuild(s2, p, cardId) {
  const i = p.archive.indexOf(cardId);
  if (i >= 0) {
    p.archive.splice(i, 1);
    return true;
  }
  if (!takeFromDisplay(s2, cardId)) throw new Error("not buildable");
  return false;
}
function finishResearch(s2) {
  if (s2.researchTier) s2.decks[s2.researchTier].push(...s2.researchCards);
  s2.researchCards = [];
  s2.researchTier = void 0;
  s2.phase = "triggers";
}
function startResearch(s2, p, tier) {
  if (!canResearch(p)) throw new Error("cannot research");
  s2.researchTier = tier;
  s2.researchCards = s2.decks[tier].splice(0, limits(p).research);
  s2.phase = "research";
}
function checkEnd(s2) {
  for (const p of s2.players)
    if (p.gizmos.length >= RULES.endTotal || p.gizmos.filter((id) => card(id).tier === 3).length >= RULES.endTier3)
      s2.endTriggered = true;
}
function applyAction(prev, a) {
  const s2 = structuredClone(prev);
  const p = s2.players[s2.current];
  s2.log.push(`T${s2.turn} P${p.id} ${JSON.stringify(a)}`);
  switch (a.type) {
    case "file":
    case "rewardFile":
      if (!takeFromDisplay(s2, a.cardId)) throw new Error("not in display");
      fileCard(s2, p, a.cardId);
      s2.phase = "triggers";
      break;
    case "pick":
      pickFromRow(s2, p, a.index);
      s2.phase = "triggers";
      break;
    case "rewardPick":
      pickFromRow(s2, p, a.index);
      if (--s2.pendingPicks <= 0) s2.phase = "triggers";
      break;
    case "build": {
      const ctx = { fromArchive: p.archive.includes(a.cardId) };
      const valid = findPayment(p, card(a.cardId), ctx);
      if (!valid || total(a.payment.energy) < total(valid.energy)) throw new Error("invalid payment");
      takeForBuild(s2, p, a.cardId);
      pay(s2, p, a.payment);
      buildCard(s2, p, a.cardId, ctx.fromArchive);
      s2.phase = "triggers";
      break;
    }
    case "research":
      startResearch(s2, p, a.tier);
      break;
    case "researchFile":
      s2.researchCards = s2.researchCards.filter((id) => id !== a.cardId);
      fileCard(s2, p, a.cardId);
      finishResearch(s2);
      break;
    case "researchBuild": {
      if (!findPayment(p, card(a.cardId), { fromResearch: true })) throw new Error("invalid payment");
      s2.researchCards = s2.researchCards.filter((id) => id !== a.cardId);
      pay(s2, p, a.payment);
      buildCard(s2, p, a.cardId, false);
      finishResearch(s2);
      break;
    }
    case "researchPass":
      finishResearch(s2);
      break;
    case "activate": {
      const e = card(a.gizmoId).effect;
      if (e.kind !== "trigger" || !p.triggered.includes(a.gizmoId) || p.used.includes(a.gizmoId))
        throw new Error("cannot activate");
      p.used.push(a.gizmoId);
      const r = e.reward;
      switch (r.kind) {
        case "draw":
          for (let i = 0; i < r.n && hasRoom(p); i++) {
            const c = drawEnergy(s2);
            if (c) p.energy[c]++;
          }
          break;
        case "vp":
          p.vpTokens += r.n;
          break;
        case "pick":
          s2.pendingPicks = r.n;
          s2.phase = "rewardPick";
          break;
        case "file":
          s2.phase = "rewardFile";
          break;
        case "research":
          s2.phase = "rewardResearch";
          break;
        case "buildFreeL1":
          s2.phase = "rewardBuildFree";
          break;
      }
      break;
    }
    case "rewardResearch":
      startResearch(s2, p, a.tier);
      break;
    case "rewardBuildFree": {
      if (card(a.cardId).tier !== 1) throw new Error("not level I");
      const fromArchive = takeForBuild(s2, p, a.cardId);
      buildCard(s2, p, a.cardId, fromArchive);
      s2.phase = "triggers";
      break;
    }
    case "skipReward":
      s2.pendingPicks = 0;
      s2.phase = "triggers";
      break;
    case "endTurn":
      p.used = [];
      p.triggered = [];
      s2.current = (s2.current + 1) % s2.players.length;
      if (s2.current === 0) s2.turn++;
      if (s2.endTriggered && s2.current === 0 || s2.turn > RULES.maxTurns) s2.phase = "gameover";
      else s2.phase = "main";
      break;
  }
  return s2;
}

// src/ai.ts
function value(s2, c) {
  const p = s2.players[s2.current];
  const early = s2.turn < 10 ? 1 : 0.3;
  const e = c.effect;
  let bonus = 0;
  if (e.kind === "converter") bonus = 2.5 * early;
  else if (e.kind === "trigger") bonus = 2 * early;
  else if (e.special === "scoreEnergy") bonus = limits(p).energy * 0.6;
  else if (e.special === "scoreTokens") bonus = p.vpTokens + 2;
  else if (e.special === "noResearch" || e.special === "noFile") bonus = -1;
  else bonus = 1.5 * early;
  return c.vp + bonus;
}
var byValue = (s2) => (a, b) => value(s2, card(b.cardId)) - value(s2, card(a.cardId));
function neededColor(s2) {
  const p = s2.players[s2.current];
  const pool = [...[1, 2, 3].flatMap((t) => s2.display[t]), ...p.archive].map(card);
  let best = null;
  let bestScore = -Infinity;
  for (const c of pool) {
    const have = c.color === "multi" ? total(p.energy) : p.energy[c.color];
    const deficit = Math.max(0, c.cost - have);
    if (deficit > limits(p).energy - total(p.energy) + 1) continue;
    const sc = value(s2, c) / (deficit + 1);
    if (sc > bestScore) {
      bestScore = sc;
      best = c;
    }
  }
  if (!best || best.color === "multi" || best.color === "none") return null;
  return best.color;
}
var spent = (a) => "payment" in a ? total(a.payment.energy) : 0;
var greedyPolicy = (s2, acts) => {
  const of = (t) => acts.filter((a) => a.type === t);
  const fallback = acts[acts.length - 1];
  const pickBest = (picks) => {
    const need = neededColor(s2);
    return picks.find((a) => s2.row[a.index] === need) ?? picks[0];
  };
  switch (s2.phase) {
    case "triggers":
      return of("activate")[0] ?? fallback;
    // 이득 트리거는 전부 발동
    case "rewardPick":
      return pickBest(of("rewardPick")) ?? fallback;
    case "rewardFile":
      return of("rewardFile").sort(byValue(s2))[0] ?? fallback;
    case "rewardBuildFree":
      return of("rewardBuildFree").sort(byValue(s2))[0] ?? fallback;
    case "rewardResearch": {
      const r = of("rewardResearch");
      return r.find((a) => a.tier === 3) ?? r[0] ?? fallback;
    }
    case "research":
      return of("researchBuild").sort(byValue(s2))[0] ?? of("researchFile").sort(byValue(s2))[0] ?? fallback;
    case "main": {
      const builds = of("build").sort(
        (a, b) => value(s2, card(b.cardId)) - spent(b) * 0.3 - (value(s2, card(a.cardId)) - spent(a) * 0.3)
      );
      if (builds[0]) return builds[0];
      const picks = of("pick");
      if (picks.length) return pickBest(picks);
      const files = of("file").sort(byValue(s2));
      if (files[0]) return files[0];
      const research = of("research");
      return research.find((a) => a.tier === 2) ?? research[0] ?? acts[0];
    }
    default:
      return acts[0];
  }
};
var DEFAULT_W = {
  energy: 0.45,
  matchEnergy: 0.35,
  rewardDraw: 0.55,
  rewardPick: 0.75,
  rewardFile: 0.45,
  rewardResearch: 0.5,
  rewardFree: 1.6,
  converter: 0.28,
  upEnergy: 0.12,
  upArchive: 0.1,
  upResearch: 0.06,
  discount: 0.22,
  archive: 0.35,
  horizon: 14,
  target: 0.5
};
function progress(s2) {
  return Math.max(...s2.players.map((p) => Math.max(p.gizmos.length / RULES.endTotal, p.gizmos.filter((id) => card(id).tier === 3).length / RULES.endTier3)));
}
function fireRate(c) {
  const e = c.effect;
  if (e.kind !== "trigger") return 0;
  if (e.on === "file") return 0.3;
  if (e.fromArchive) return 0.22;
  if (e.level) return 0.2;
  const k = e.colors?.length ?? 4;
  return e.on === "pick" ? 0.2 + 0.17 * k : 0.12 + 0.12 * k;
}
function gizmoValue(c, R, W = DEFAULT_W) {
  const e = c.effect;
  if (e.kind === "trigger") {
    const r = e.reward;
    const rv = r.kind === "draw" ? W.rewardDraw * Math.min(r.n, 2) : r.kind === "pick" ? W.rewardPick * r.n : r.kind === "vp" ? r.n : r.kind === "file" ? W.rewardFile : r.kind === "research" ? W.rewardResearch : W.rewardFree;
    return rv * fireRate(c) * R;
  }
  if (e.kind === "converter") return W.converter * R * (e.mode === "toAny" ? 1 : 1.4);
  let v = ((e.energy ?? 0) * W.upEnergy + (e.archive ?? 0) * W.upArchive + (e.research ?? 0) * W.upResearch) * R;
  if (e.special?.startsWith("discount")) v += W.discount * R;
  return v;
}
function evaluate(s2, pid, W = DEFAULT_W) {
  const p = s2.players[pid];
  if (s2.phase === "gameover") {
    const opp = Math.max(...s2.players.filter((q) => q.id !== pid).map(score));
    return (score(p) - opp) * 3 + (score(p) > opp ? 50 : -50);
  }
  const R = Math.max(1, (1 - progress(s2)) * W.horizon);
  let v = score(p);
  const visible = [...[1, 2, 3].flatMap((t) => s2.display[t]), ...p.archive].map(card);
  const want = {};
  for (const c of visible) if (c.color !== "multi" && c.color !== "none") want[c.color] = Math.max(want[c.color] ?? 0, c.vp);
  for (const col of COLORS) v += p.energy[col] * (W.energy + (want[col] ? W.matchEnergy : 0));
  for (const id of p.gizmos) v += gizmoValue(card(id), R, W);
  const convs = p.gizmos.filter((id) => card(id).effect.kind === "converter").length;
  const pots = visible.filter((c) => c.tier > 0).map((c) => {
    const have = c.color === "multi" ? total(p.energy) : p.energy[c.color] + Math.min(convs, 2) * 0.5;
    const frac = Math.min(1, have / Math.max(1, c.cost));
    return (c.vp + gizmoValue(c, R, W)) * frac * frac;
  }).sort((a, b) => b - a);
  v += W.target * ((pots[0] ?? 0) + 0.5 * (pots[1] ?? 0));
  for (const id of p.archive) v += W.archive + card(id).vp * 0.15;
  return v;
}
function determinize(s2) {
  const c = structuredClone({ ...s2, log: [] });
  c.seed = Math.random() * 2 ** 31 | 0;
  for (const t of [1, 2, 3]) {
    const d = c.decks[t];
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
  }
  return c;
}
function finishTurn(s2, pid) {
  let guard = 0;
  while (s2.phase !== "gameover" && s2.current === pid && guard++ < 60) {
    const acts = getLegalActions(s2);
    const a = greedyPolicy(s2, acts);
    s2 = applyAction(s2, a);
  }
  return s2;
}
function makeSearchPolicy(samples = 3, W = DEFAULT_W) {
  return (s2, acts) => {
    if (acts.length === 1) return acts[0];
    if (s2.phase === "triggers") return acts.find((a) => a.type === "activate") ?? acts[0];
    const pid = s2.current;
    let best = acts[0];
    let bestV = -Infinity;
    for (const a of acts) {
      let sum = 0;
      for (let k = 0; k < samples; k++) {
        try {
          sum += evaluate(finishTurn(applyAction(determinize(s2), a), pid), pid, W);
        } catch {
          sum += -1e9;
        }
      }
      const v = sum / samples;
      if (v > bestV) {
        bestV = v;
        best = a;
      }
    }
    return best;
  };
}
function makeLookaheadPolicy(samples = 4, turns = 4, W = DEFAULT_W) {
  return (s2, acts) => {
    if (acts.length === 1) return acts[0];
    if (s2.phase === "triggers") return acts.find((a) => a.type === "activate") ?? acts[0];
    const pid = s2.current;
    let best = acts[0];
    let bestV = -Infinity;
    for (const a of acts) {
      let sum = 0;
      for (let k = 0; k < samples; k++) {
        try {
          let t = finishTurn(applyAction(determinize(s2), a), pid);
          for (let i = 0; i < turns && t.phase !== "gameover"; i++) t = finishTurn(t, t.current);
          let v2 = evaluate(t, pid, W);
          if (t.phase !== "gameover") {
            for (const q of t.players) if (q.id !== pid) v2 -= 0.5 * evaluate(t, q.id, W);
          }
          sum += v2;
        } catch {
          sum += -1e9;
        }
      }
      const v = sum / samples;
      if (v > bestV) {
        bestV = v;
        best = a;
      }
    }
    return best;
  };
}
var searchPolicy = makeSearchPolicy(3);

// src/app.ts
var LEVELS = {
  easy: { ko: "\uC26C\uC6C0", desc: "\uB208\uC55E\uC758 \uC774\uB4DD\uB9CC \uBD10\uC694", policy: greedyPolicy },
  normal: { ko: "\uBCF4\uD1B5", desc: "\uC774\uBC88 \uD134 \uB05D\uAE4C\uC9C0 \uACC4\uC0B0\uD574\uC694", policy: makeSearchPolicy(3) },
  hard: { ko: "\uC5B4\uB824\uC6C0", desc: "\uBA87 \uD134 \uC55E\uAE4C\uC9C0 \uB0B4\uB2E4\uBD10\uC694", policy: makeLookaheadPolicy(8, 8) }
};
var HUMAN = 0;
var AI = 1;
var SAVE_KEY = "gizmos-save-v1";
var TIERS2 = [3, 2, 1];
var ROMAN = ["0", "I", "II", "III"];
var KO = { red: "\uBE68\uAC15", yellow: "\uB178\uB791", blue: "\uD30C\uB791", black: "\uAC80\uC815" };
var s;
var sheet = null;
var showOpp = false;
var showHelp = false;
var showNew = false;
var level = "hard";
var mode = null;
var aiBusy = false;
var log = [];
var app = document.getElementById("app");
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ s, log, level }));
  } catch {
  }
}
function load() {
  try {
    const t = localStorage.getItem(SAVE_KEY);
    if (!t) return false;
    const d = JSON.parse(t);
    if (!d?.s?.players) return false;
    s = d.s;
    log = d.log ?? [];
    level = d.level in LEVELS ? d.level : "easy";
    return true;
  } catch {
    return false;
  }
}
function newGame(lv = level) {
  level = lv;
  showNew = false;
  s = createGame(2, Math.random() * 2 ** 31 | 0);
  log = [];
  sheet = null;
  mode = null;
  save();
  render();
}
var dot = (c) => `<i class="m m-${c}"></i>`;
var ACT = {
  pick: { ko: "\uC9D1\uAE30", sym: "\u270B" },
  draw: { ko: "\uBF51\uAE30", sym: "\u{1F3B2}" },
  build: { ko: "\uAC74\uC124", sym: "\u{1F527}" },
  file: { ko: "\uBCF4\uAD00", sym: "\u{1F4E5}" },
  research: { ko: "\uC5F0\uAD6C", sym: "\u{1F50D}" }
};
var pill = (k, extra = "") => `<span class="act a-${k}">${ACT[k].sym}${ACT[k].ko}${extra}</span>`;
var dots = (cs) => cs.map(dot).join('<span class="or">/</span>');
function effectHTML(c) {
  const e = c.effect;
  if (e.kind === "upgrade") {
    const parts = [];
    if (e.energy) parts.push(`\uC5D0\uB108\uC9C0 \uD55C\uB3C4 +${e.energy}`);
    if (e.archive) parts.push(`${pill("file")} \uD55C\uB3C4 +${e.archive}`);
    if (e.research) parts.push(`${pill("research")} +${e.research}\uC7A5`);
    const sp = {
      discountLevel2: `II ${pill("build")} 1 \uD560\uC778`,
      discountFromArchive: `\uBCF4\uAD00\uD568 ${pill("build")} 1 \uD560\uC778`,
      discountFromResearch: `\uC5F0\uAD6C ${pill("build")} 1 \uD560\uC778`,
      noResearch: `<s>${pill("research")}</s> \uBD88\uAC00`,
      noFile: `<s>${pill("file")}</s> \uBD88\uAC00`,
      scoreEnergy: "\uC885\uB8CC \uC2DC \uB0A8\uC740 \uC5D0\uB108\uC9C0 = \uC810\uC218",
      scoreTokens: "\uC885\uB8CC \uC2DC \uD1A0\uD070 \uC218 = \uC810\uC218"
    };
    if (e.special) parts.push(sp[e.special]);
    return `<div class="kind k-up">\uC5C5\uADF8\uB808\uC774\uB4DC</div><div class="lines">${parts.join("<br>")}</div>`;
  }
  if (e.kind === "converter") {
    const from = e.from === "any" ? dot("any") : dots(e.from);
    const body = e.mode === "toAny" ? `${from} \u2192 ${dot("any")}` : e.mode === "toAny2" ? `${from} \u2192 ${dot("any")} <small>\xD72\uAE4C\uC9C0</small>` : `${from} \u2192 ${from}${from}`;
    return `<div class="kind k-cv">\uBCC0\uD658 <small>\uAC74\uC124 \uB54C</small></div><div class="lines conv">${body}</div>`;
  }
  const when = e.on === "pick" ? `${dots(e.colors ?? [])} ${pill("pick")}` : e.on === "file" ? pill("file") : e.fromArchive ? `\uBCF4\uAD00\uD568 ${pill("build")}` : e.level ? `II ${pill("build")}` : `${dots(e.colors ?? [])} ${pill("build")}`;
  const r = e.reward;
  const what = r.kind === "draw" ? pill("draw", r.n > 1 ? ` \xD7${r.n}` : "") : r.kind === "pick" ? pill("pick", r.n > 1 ? ` \xD7${r.n}` : "") : r.kind === "vp" ? `<b class="tok">\uD1A0\uD070 +${r.n}</b>` : r.kind === "file" ? pill("file") : r.kind === "research" ? pill("research") : `I ${pill("build", " \uBB34\uB8CC")}`;
  return `<div class="trig"><div class="when"><small>\uD560 \uB54C</small>${when}</div><div class="then"><small>\uD6A8\uACFC</small>${what}</div></div>`;
}
var isTrig = (c, on) => c.effect.kind === "trigger" && c.effect.on === on;
var BOARD_COLS = [
  { title: "\u2B06\uC5C5\uAE00", cls: "k-upc", f: (c) => c.effect.kind === "upgrade" },
  { title: "\u{1F504}\uBCC0\uD658", cls: "k-cvc", f: (c) => c.effect.kind === "converter" },
  { title: "\u{1F4E5}\uBCF4\uAD00", cls: "a-file", f: (c) => isTrig(c, "file") },
  { title: "\u270B\uC9D1\uAE30", cls: "a-pick", f: (c) => isTrig(c, "pick") },
  { title: "\u{1F527}\uAC74\uC124", cls: "a-build", f: (c) => isTrig(c, "build") }
];
var TYPE_SYM = (c) => c.effect.kind === "upgrade" ? "\u2B06" : c.effect.kind === "converter" ? "\u{1F504}" : ACT[c.effect.on].sym;
function compactHTML(c, cls = "", attrs = "", archived = false) {
  const e = c.effect;
  let body = "";
  if (e.kind === "upgrade") {
    const sp = {
      discountLevel2: "II\u{1F527}-1",
      discountFromArchive: "\u{1F4E5}\u{1F527}-1",
      discountFromResearch: "\u{1F50D}\u{1F527}-1",
      noResearch: "\u{1F50D}\u2715",
      noFile: "\u{1F4E5}\u2715",
      scoreEnergy: "\u{1F50B}=\uC810",
      scoreTokens: "\uD1A0\uD070=\uC810"
    };
    body = [
      e.energy && `\u{1F50B}+${e.energy}`,
      e.archive && `\u{1F4E5}+${e.archive}`,
      e.research && `\u{1F50D}+${e.research}`,
      e.special && sp[e.special]
    ].filter(Boolean).join(" ");
  } else if (e.kind === "converter") {
    const from = e.from === "any" ? dot("any") : dots(e.from);
    body = e.mode === "toAny" ? `${from}\u2192${dot("any")}` : e.mode === "toAny2" ? `${from}\u2192${dot("any")}\xD72` : `${from}\u2192\xD72`;
  } else {
    const cond = e.fromArchive ? "\u{1F4E5}" : e.level ? "II" : e.colors ? dots(e.colors) : "";
    const r = e.reward;
    const what = r.kind === "vp" ? `<b class="tok">+${r.n}</b>` : r.kind === "buildFreeL1" ? "\u{1F527}I" : `${ACT[r.kind].sym}${"n" in r && r.n > 1 ? "\xD7" + r.n : ""}`;
    body = `${cond}\u2192${what}`;
  }
  const vp = e.kind === "upgrade" && (e.special === "scoreEnergy" || e.special === "scoreTokens") ? "?" : c.vp;
  const pre = archived ? `<b class="ccost">${c.cost}</b>${TYPE_SYM(c)}` : "";
  return `<div class="cc c-${c.color} ${cls}" ${attrs}><span class="cbody">${pre}${body}</span><span class="cvp">${vp}</span></div>`;
}
function cardHTML(c, cls = "", attrs = "") {
  const cost = c.color === "multi" ? `<b class="cost cost-multi">${c.cost}</b>` : `<b class="cost">${c.cost}</b>`;
  const vp = c.effect.kind === "upgrade" && (c.effect.special === "scoreEnergy" || c.effect.special === "scoreTokens") ? "?" : String(c.vp);
  return `<div class="card c-${c.color} ${cls}" ${attrs}>
    <div class="ch">${c.tier ? cost : '<b class="cost">\uC2DC\uC791</b>'}<span class="tier">${ROMAN[c.tier]}</span><span class="vp">${vp}</span></div>
    <div class="cb">${effectHTML(c)}</div>
  </div>`;
}
function energyHTML(e) {
  return COLORS.filter((c) => e[c]).map((c) => `<span class="en">${dot(c)}${e[c]}</span>`).join("") || '<span class="mute">\uC5C6\uC74C</span>';
}
function describe(st, a) {
  const name = (id) => {
    const c = card(id);
    return `${ROMAN[c.tier]} ${c.color === "multi" ? "\uBA40\uD2F0" : KO[c.color] ?? ""}`;
  };
  switch (a.type) {
    case "pick":
    case "rewardPick":
      return `${pill("pick")} ${dot(st.row[a.index])}`;
    case "file":
    case "rewardFile":
    case "researchFile":
      return `${pill("file")} ${name(a.cardId)}`;
    case "build":
    case "researchBuild":
      return `${pill("build")} ${name(a.cardId)}`;
    case "rewardBuildFree":
      return `${pill("build", " \uBB34\uB8CC")} ${name(a.cardId)}`;
    case "research":
    case "rewardResearch":
      return `${pill("research")} \uB808\uBCA8 ${ROMAN[a.tier]}`;
    case "activate": {
      const e = card(a.gizmoId).effect;
      if (e.kind !== "trigger") return null;
      const r = e.reward;
      return `\u26A1 \uBC1C\uB3D9 \u2192 ${r.kind === "vp" ? `\uD1A0\uD070 +${r.n}` : r.kind === "buildFreeL1" ? pill("build", " \uBB34\uB8CC") : pill(r.kind)}`;
    }
    default:
      return null;
  }
}
var myTurn = () => s.current === HUMAN && s.phase !== "gameover";
var legal = () => myTurn() ? getLegalActions(s) : [];
function act(a) {
  const d = describe(s, a);
  if (d) pushLog(`\uB098: ${d}`);
  s = applyAction(s, a);
  sheet = null;
  mode = null;
  autoAdvance();
  save();
  render();
  runAI();
}
function autoAdvance() {
  if (s.current === HUMAN && s.phase === "triggers") {
    const acts = getLegalActions(s);
    if (acts.length === 1 && acts[0].type === "endTurn") s = applyAction(s, acts[0]);
  }
}
function pushLog(t) {
  log.push(t);
  if (log.length > 30) log = log.slice(-30);
}
async function runAI() {
  if (aiBusy) return;
  aiBusy = true;
  while (s.phase !== "gameover" && s.current === AI) {
    await sleep(500);
    const a = LEVELS[level].policy(s, getLegalActions(s));
    const d = describe(s, a);
    if (d) pushLog(`AI: ${d}`);
    s = applyAction(s, a);
    save();
    render();
  }
  aiBusy = false;
  render();
}
function prompt() {
  if (s.phase === "gameover") return "\uAC8C\uC784 \uC885\uB8CC";
  if (s.current === AI) return "AI \uCC28\uB840\u2026";
  switch (s.phase) {
    case "main":
      return mode === "pick" ? `${pill("pick")} \uC5D0\uB108\uC9C0 \uC904\uC5D0\uC11C \uAD6C\uC2AC\uC744 \uACE0\uB974\uC138\uC694` : mode === "build" ? `${pill("build")} \uC9C0\uC744 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694 (\uC9C4\uC5F4\uB300\xB7\uBCF4\uAD00\uD568)` : mode === "file" ? `${pill("file")} \uBCF4\uAD00\uD568\uC5D0 \uB123\uC744 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694` : mode === "research" ? `${pill("research")} \uC5F0\uAD6C\uD560 \uB371\uC744 \uACE0\uB974\uC138\uC694` : "\uC774\uBC88 \uD134\uC5D0 \uD560 \uD589\uB3D9\uC744 \uACE0\uB974\uC138\uC694";
    case "triggers":
      return "\u26A1 \uBE5B\uB098\uB294 \uAE30\uC988\uBAA8\uB97C \uB20C\uB7EC \uBC1C\uB3D9\uD558\uC138\uC694";
    case "rewardPick":
      return `${pill("pick")} \uBCF4\uC0C1: \uAD6C\uC2AC\uC744 \uACE0\uB974\uC138\uC694 (\uB0A8\uC740 ${s.pendingPicks}\uBC88)`;
    case "rewardFile":
      return `${pill("file")} \uBCF4\uC0C1: \uBCF4\uAD00\uD560 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694`;
    case "rewardResearch":
      return `${pill("research")} \uBCF4\uC0C1: \uC5F0\uAD6C\uD560 \uB371\uC744 \uACE0\uB974\uC138\uC694`;
    case "rewardBuildFree":
      return `${pill("build", " \uBB34\uB8CC")} \uBCF4\uC0C1: \uB808\uBCA8 I \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694`;
    case "research":
      return `${pill("build")} \uB610\uB294 ${pill("file")} \uD560 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694`;
    default:
      return "";
  }
}
function render() {
  const acts = legal();
  const me = s.players[HUMAN];
  const ai = s.players[AI];
  const lm = limits(me);
  const la = limits(ai);
  const pickable = new Set(
    acts.filter((a) => a.type === "pick" || a.type === "rewardPick").map((a) => s.row[a.index])
  );
  const researchable = new Set(acts.filter((a) => a.type === "research" || a.type === "rewardResearch").map((a) => a.tier));
  const inMain = s.phase === "main";
  const has2 = (types, id) => acts.some((a) => types.includes(a.type) && "cardId" in a && a.cardId === id);
  const marketCls = (id) => !inMain ? has2(["rewardFile"], id) ? "can can-file" : has2(["rewardBuildFree"], id) ? "can can-build" : "" : mode === "build" ? has2(["build"], id) ? "can can-build" : "dim" : mode === "file" ? has2(["file"], id) ? "can can-file" : "dim" : mode ? "dim" : "";
  const showPick = !inMain || mode === "pick";
  const showResearch = !inMain || mode === "research";
  const count = (t) => acts.filter((a) => a.type === t).length;
  const activatable = new Set(acts.filter((a) => a.type === "activate").map((a) => a.gizmoId));
  const footerBtns = [];
  if (inMain && myTurn()) {
    const n = {
      pick: pickable.size,
      build: count("build"),
      file: count("file"),
      research: count("research"),
      draw: 0
    };
    for (const k of ["pick", "build", "file", "research"])
      footerBtns.push(`<button class="abtn a-${k} ${mode === k ? "on" : ""}" data-mode="${k}" ${n[k] ? "" : "disabled"}>
        <span class="sym">${ACT[k].sym}</span>${ACT[k].ko}<small>${k === "research" ? "" : n[k]}</small></button>`);
  }
  if (acts.some((a) => a.type === "endTurn") && s.phase === "triggers") footerBtns.push('<button class="btn" data-do="endTurn">\uD134 \uC885\uB8CC</button>');
  if (acts.length === 1 && acts[0].type === "endTurn" && inMain) footerBtns.push('<button class="btn" data-do="endTurn">\uD328\uC2A4</button>');
  if (acts.some((a) => a.type === "skipReward")) footerBtns.push('<button class="btn ghost" data-do="skipReward">\uAC74\uB108\uB6F0\uAE30</button>');
  const board = (p, interactive) => {
    const lim = limits(p).archive;
    const cols = BOARD_COLS.map((col) => {
      const list = p.gizmos.filter((id) => col.f(card(id)));
      return `<div class="bcol ${col.cls}">${list.map((id) => {
        const on = interactive && activatable.has(id);
        const used = interactive && p.used.includes(id);
        return compactHTML(card(id), `${on ? "glow" : ""} ${used ? "used" : ""}`, `data-gizmo="${id}"`);
      }).join("")}</div>`;
    });
    const slots = Math.max(lim, p.archive.length);
    cols.push(`<div class="bcol arch">${Array.from({ length: slots }, (_, i) => {
      const id = p.archive[i];
      if (id === void 0) return '<div class="aslot"></div>';
      return compactHTML(card(id), `archived ${interactive ? marketCls(id) : ""}`, interactive ? `data-archive="${id}"` : `data-gizmo="${id}"`, true);
    }).join("")}</div>`);
    const heads = [
      ...BOARD_COLS.map((c) => `<div class="bh ${c.cls}">${c.title}</div>`),
      `<div class="bh arch">${ACT.file.sym}\uBCF4\uAD00\uD568<small>${p.archive.length}/${lim}</small></div>`
    ];
    return `<div class="board"><div class="bhead">${heads.join("")}</div><div class="bbody">${cols.join("")}</div></div>`;
  };
  const l3 = (p) => p.gizmos.filter((id) => card(id).tier === 3).length;
  app.innerHTML = `
  <header>
    <h1>\uAE30\uC988\uBAA8</h1>
    <span class="round">AI ${LEVELS[level].ko} \xB7 \uB77C\uC6B4\uB4DC ${s.turn}${s.endTriggered ? ' \xB7 <b class="last">\uB9C8\uC9C0\uB9C9 \uB77C\uC6B4\uB4DC</b>' : ""}</span>
    <button class="icon" data-do="help" aria-label="\uADDC\uCE59">?</button>
    <button class="icon" data-do="new" aria-label="\uC0C8 \uAC8C\uC784">\u21BA</button>
  </header>

  <section class="panel opp ${s.current === AI ? "turn" : ""}">
    <div class="who"><b>AI</b><span class="score">${score(ai)}\uC810</span></div>
    <div class="stats">
      <span>${energyHTML(ai.energy)} <small>${total(ai.energy)}/${la.energy}</small></span>
      <span>\uAE30\uC988\uBAA8 ${ai.gizmos.length}/16 \xB7 III ${l3(ai)}/4</span>
      <span>\uD1A0\uD070 ${ai.vpTokens}</span>
    </div>
    ${board(ai, false)}
  </section>

  <section class="rowwrap">
    <div class="rowlabel">\uC5D0\uB108\uC9C0 \uC904 <small>\uB514\uC2A4\uD39C\uC11C ${total(s.dispenser)}</small></div>
    <div class="erow">${s.row.map((c, i) => `<button class="marble m-${c} ${pickable.has(c) && showPick ? "can" : ""}" data-pick="${i}" ${pickable.has(c) ? "" : "disabled"} aria-label="${KO[c]}"></button>`).join("")}</div>
  </section>

  <section class="market">
    ${TIERS2.map((t) => `<div class="tierrow t${t}">
      <button class="deck ${researchable.has(t) && showResearch ? "can" : ""}" data-research="${t}" ${researchable.has(t) ? "" : "disabled"}>
        <b>${ROMAN[t]}</b><small>${s.decks[t].length}\uC7A5</small><span>\uC5F0\uAD6C</span>
      </button>
      <div class="cards">${s.display[t].map((id) => cardHTML(card(id), marketCls(id), `data-market="${id}"`)).join("")}</div>
    </div>`).join("")}
  </section>

  <section class="panel mine ${s.current === HUMAN ? "turn" : ""}">
    <div class="who"><b>\uB098</b><span class="score">${score(me)}\uC810</span>
      <span class="mute">\uAE30\uC988\uBAA8 ${me.gizmos.length}/16 \xB7 III ${l3(me)}/4 \xB7 \uD1A0\uD070 ${me.vpTokens}</span></div>
    <div class="myenergy">${energyHTML(me.energy)} <small>${total(me.energy)}/${lm.energy}</small>
      <span class="mute">\xB7 ${ACT.research.sym}\uC5F0\uAD6C ${lm.research}\uC7A5</span></div>
    ${board(me, true)}
  </section>

  <div class="log">${log.slice(-4).reverse().map((t) => `<div>${t}</div>`).join("")}</div>

  <footer>
    <div class="prompt">${prompt()}</div>
    <div class="fbtns">${footerBtns.join("")}</div>
  </footer>

  ${sheetHTML(acts)}
  ${s.phase === "research" && myTurn() ? researchHTML(acts) : ""}
  ${s.phase === "gameover" ? gameoverHTML() : ""}
  ${showHelp ? helpHTML() : ""}
  ${showNew ? newHTML() : ""}
  `;
}
function sheetHTML(acts) {
  if (!sheet) return "";
  const c = card(sheet.cardId);
  const build = acts.find((a) => a.type === "build" && a.cardId === c.id);
  const file = acts.find((a) => a.type === "file" && a.cardId === c.id);
  const me = s.players[HUMAN];
  let payInfo = "";
  if (build) {
    const pe = build.payment.energy;
    const spent2 = COLORS.flatMap((col) => Array(pe[col]).fill(dot(col))).join("");
    const conv = build.payment.converters.length ? ` <small>(\uBCC0\uD658\uAE30 ${build.payment.converters.length}\uAC1C \uC0AC\uC6A9)</small>` : "";
    payInfo = `<div class="pay">\uC9C0\uBD88 ${spent2 || "\uBB34\uB8CC"}${conv}</div>`;
  } else if (sheet.where !== "gizmo" && myTurn() && s.phase === "main") {
    const p = findPayment(me, c, { fromArchive: sheet.where === "archive" });
    payInfo = `<div class="pay mute">${p ? "" : "\uC5D0\uB108\uC9C0\uAC00 \uBD80\uC871\uD574\uC694"}</div>`;
  }
  return `<div class="overlay" data-do="close">
    <div class="sheet" data-stop>
      ${cardHTML(c, "big")}
      ${payInfo}
      <div class="sbtns">
        ${build ? `<button class="btn tint a-build" data-do="build">${ACT.build.sym} \uAC74\uC124</button>` : ""}
        ${file && mode !== "build" ? `<button class="btn tint a-file" data-do="file">${ACT.file.sym} \uBCF4\uAD00</button>` : ""}
        <button class="btn ghost" data-do="close">\uB2EB\uAE30</button>
      </div>
    </div>
  </div>`;
}
function researchHTML(acts) {
  return `<div class="overlay">
    <div class="sheet wide">
      <div class="stitle">\uB808\uBCA8 ${ROMAN[s.researchTier ?? 1]} \uC5F0\uAD6C</div>
      <div class="rgrid">${s.researchCards.map((id) => {
    const b = acts.find((a) => a.type === "researchBuild" && a.cardId === id);
    const f = acts.find((a) => a.type === "researchFile" && a.cardId === id);
    return `<div class="rcard">${cardHTML(card(id))}
          <div class="rbtns">
            <button class="btn sm tint a-build" data-rbuild="${id}" ${b ? "" : "disabled"}>${ACT.build.sym}\uAC74\uC124</button>
            <button class="btn sm tint a-file" data-rfile="${id}" ${f ? "" : "disabled"}>${ACT.file.sym}\uBCF4\uAD00</button>
          </div></div>`;
  }).join("")}</div>
      <div class="sbtns"><button class="btn ghost" data-do="researchPass">\uC544\uBB34\uAC83\uB3C4 \uC548 \uD568</button></div>
    </div>
  </div>`;
}
function gameoverHTML() {
  const rk = ranking(s);
  const win = rk[0].id === HUMAN;
  return `<div class="overlay">
    <div class="sheet">
      <div class="stitle big">${win ? "\uC2B9\uB9AC!" : "\uD328\uBC30"}</div>
      ${rk.map((p) => `<div class="final"><b>${p.id === HUMAN ? "\uB098" : "AI"}</b><span>${score(p)}\uC810</span><small>\uAE30\uC988\uBAA8 ${p.gizmos.length} \xB7 \uD1A0\uD070 ${p.vpTokens}</small></div>`).join("")}
      <div class="sbtns"><button class="btn" data-do="new">\uC0C8 \uAC8C\uC784</button></div>
    </div>
  </div>`;
}
function newHTML() {
  return `<div class="overlay" data-do="new">
    <div class="sheet" data-stop>
      <div class="stitle">\uC0C8 \uAC8C\uC784 \xB7 AI \uB09C\uC774\uB3C4</div>
      ${Object.keys(LEVELS).map((k) => `<button class="lvl ${k === level ? "on" : ""}" data-level="${k}">
        <b>${LEVELS[k].ko}</b><small>${LEVELS[k].desc}</small></button>`).join("")}
      <div class="sbtns"><button class="btn ghost" data-do="new">\uCDE8\uC18C</button></div>
    </div>
  </div>`;
}
function helpHTML() {
  return `<div class="overlay" data-do="help">
    <div class="sheet wide help" data-stop>
      <div class="stitle">\uADDC\uCE59 \uC694\uC57D</div>
      <p>\uB0B4 \uCC28\uB840\uC5D0 \uC544\uB798 \uBC84\uD2BC\uC73C\uB85C \uD589\uB3D9 \uD558\uB098\uB97C \uACE8\uB77C\uC694.</p>
      <p>${pill("pick")} \uC5D0\uB108\uC9C0 \uC904\uC5D0\uC11C \uAD6C\uC2AC 1\uAC1C \uAC00\uC838\uC624\uAE30<br>
      ${pill("draw")} \uB514\uC2A4\uD39C\uC11C\uC5D0\uC11C \uB79C\uB364\uC73C\uB85C \uAD6C\uC2AC \uAC00\uC838\uC624\uAE30 (\uAE30\uC988\uBAA8 \uD6A8\uACFC\uB85C\uB9CC)<br>
      ${pill("build")} \uCE74\uB4DC \uC0C9 \uC5D0\uB108\uC9C0\uB85C \uBE44\uC6A9\uC744 \uB0B4\uACE0 \uAE30\uC988\uBAA8 \uC9D3\uAE30<br>
      ${pill("file")} \uCE74\uB4DC\uB97C \uBCF4\uAD00\uD568\uC5D0 \uB450\uACE0 \uB098\uC911\uC5D0 \uC9D3\uAE30<br>
      ${pill("research")} \uB371\uC5D0\uC11C \uBA87 \uC7A5 \uBCF4\uACE0 \uD558\uB098\uB97C \uAC74\uC124\xB7\uBCF4\uAD00</p>
      <p>\uCE74\uB4DC\uC758 <b>\uD560 \uB54C</b>\uAC00 \uB0B4 \uD589\uB3D9\uACFC \uB9DE\uC73C\uBA74 \uAE30\uC988\uBAA8\uAC00 \u26A1\uBE5B\uB098\uC694. \uB20C\uB7EC\uC11C <b>\uD6A8\uACFC</b>\uB97C \uBC1B\uC544\uC694.</p>
      <p>\uD589\uB3D9 \uD6C4 \uC870\uAC74\uC774 \uB9DE\uC740 \uAE30\uC988\uBAA8\uAC00 \uBE5B\uB098\uC694. \uB20C\uB7EC\uC11C \uBC1C\uB3D9\uD558\uACE0, \uBC1C\uB3D9 \uACB0\uACFC\uB85C \uB610 \uB2E4\uB978 \uAE30\uC988\uBAA8\uAC00 \uC5F0\uC1C4 \uBC1C\uB3D9\uD560 \uC218 \uC788\uC5B4\uC694. \uAC01 \uAE30\uC988\uBAA8\uB294 \uD134\uB9C8\uB2E4 \uD55C \uBC88.</p>
      <p>\uBCC0\uD658\uAE30\uB294 \uAC74\uC124\uD560 \uB54C \uC790\uB3D9\uC73C\uB85C \uACC4\uC0B0\uD574\uC11C \uAC00\uC7A5 \uC801\uC740 \uC5D0\uB108\uC9C0\uB85C \uC9C0\uBD88\uD574\uC694.</p>
      <p>\uB204\uAD70\uAC00 \uAE30\uC988\uBAA8 16\uAC1C \uB610\uB294 \uB808\uBCA8 III 4\uAC1C\uB97C \uC9C0\uC73C\uBA74 \uADF8 \uB77C\uC6B4\uB4DC\uAE4C\uC9C0 \uD558\uACE0 \uC885\uB8CC. \uC810\uC218 = \uAE30\uC988\uBAA8 VP + \uD1A0\uD070.</p>
      <div class="sbtns"><button class="btn" data-do="help">\uB2EB\uAE30</button></div>
    </div>
  </div>`;
}
app.addEventListener("click", (ev) => {
  const t = ev.target;
  const el = t.closest("[data-do],[data-level],[data-mode],[data-pick],[data-research],[data-market],[data-archive],[data-gizmo],[data-rbuild],[data-rfile]");
  if (!el) return;
  const stop = t.closest("[data-stop]");
  if (stop && el.contains(stop)) return;
  const acts = legal();
  const d = el.dataset;
  if (d.do) {
    switch (d.do) {
      case "new":
        showHelp = false;
        showNew = !showNew;
        render();
        return;
      case "help":
        showHelp = !showHelp;
        render();
        return;
      case "opp":
        showOpp = !showOpp;
        render();
        return;
      case "close":
        sheet = null;
        render();
        return;
      case "build": {
        const a = acts.find((x) => x.type === "build" && x.cardId === sheet?.cardId);
        if (a) act(a);
        return;
      }
      case "file": {
        const a = acts.find((x) => x.type === "file" && x.cardId === sheet?.cardId);
        if (a) act(a);
        return;
      }
      default: {
        const a = acts.find((x) => x.type === d.do);
        if (a) act(a);
        return;
      }
    }
  }
  if (d.level) {
    newGame(d.level);
    return;
  }
  if (d.mode) {
    const k = d.mode;
    mode = mode === k ? null : k;
    sheet = null;
    render();
    return;
  }
  if (d.pick !== void 0) {
    const color = s.row[+d.pick];
    const a = acts.find((x) => (x.type === "pick" || x.type === "rewardPick") && s.row[x.index] === color);
    if (a) act(a);
    return;
  }
  if (d.research) {
    const tier = +d.research;
    const a = acts.find((x) => (x.type === "research" || x.type === "rewardResearch") && x.tier === tier);
    if (a) act(a);
    return;
  }
  if (d.rbuild || d.rfile) {
    const id2 = +(d.rbuild ?? d.rfile);
    const a = acts.find((x) => (d.rbuild ? x.type === "researchBuild" : x.type === "researchFile") && "cardId" in x && x.cardId === id2);
    if (a) act(a);
    return;
  }
  const id = +(d.market ?? d.archive ?? d.gizmo);
  if (d.gizmo) {
    const a = acts.find((x) => x.type === "activate" && x.gizmoId === id);
    if (a) act(a);
    else {
      sheet = { cardId: id, where: "gizmo" };
      render();
    }
    return;
  }
  const direct = acts.find((x) => (x.type === "rewardFile" || x.type === "rewardBuildFree" || mode === "file" && x.type === "file") && x.cardId === id);
  if (direct) {
    act(direct);
    return;
  }
  if (s.phase === "main" && mode && mode !== "build") return;
  sheet = { cardId: id, where: d.market ? "display" : "archive" };
  render();
});
if (!load()) s = createGame(2, Math.random() * 2 ** 31 | 0);
autoAdvance();
render();
runAI();
