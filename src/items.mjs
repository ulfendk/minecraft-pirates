// The pirates' gear: sabres, flintlocks and their shot, the cannon and its balls,
// the ships, flags, hats and coat, rum, treasure maps, pieces of eight and the
// parrot's crackers. Icons are 16x16 pixel art drawn in code.
//
// Each item has a `kind` that both editions understand:
//   basic, sword, gun, ammo, cannon, ship, flag, hat, armor, drink, map, treat.
import { PNG } from 'pngjs';

import { NS } from './lib/constants.mjs';
import { hex, mix, pixelIcon, shade } from './lib/texture.mjs';
import { FLAG_DESIGNS, FLAGS, GUNNERY, SHIPS } from './vessels.mjs';
import { HATS } from './hats.mjs';

// ---------------------------------------------------------------- icon helpers

function canvas(draw) {
  const png = new PNG({ width: 16, height: 16 });
  png.data.fill(0);
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x > 15 || y > 15) return;
    png.data.set(hex(c), (y * 16 + x) * 4);
  };
  draw(set);
  return PNG.sync.write(png);
}

const css = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** A flag on a short pole, the cloth sampled from its design. */
function flagIcon(design) {
  return canvas((set) => {
    for (let y = 1; y < 16; y++) set(2, y, y === 1 ? '#e8b830' : '#6a4426');
    for (let y = 2; y < 11; y++) set(3, y, '#4a2e18');
    for (let y = 2; y < 11; y++)
      for (let x = 4; x < 16; x++) {
        const wave = Math.round(Math.sin((x - 4) / 2.2) * 0.6);
        const yy = y + wave;
        if (yy < 2 || yy > 10) continue;
        const X = ((x - 4 + 0.5) / 12) * 24, Y = ((y - 2 + 0.5) / 9) * 16;
        set(x, yy, FLAG_DESIGNS[design](Math.min(23.9, X), Math.min(15.9, Y)));
      }
  });
}

const ICONS = {
  cutlass: [[
    '................',
    '...............W',
    '..............WS',
    '.............WS.',
    '............WS..',
    '...........WS...',
    '..........WS....',
    '.........WS.....',
    '........WS......',
    '...GG..WS.......',
    '...G.GWS........',
    '...G.GG.........',
    '....HGGG........',
    '...HH...........',
    '..HH............',
    '.P..............',
  ], { W: '#f0f2f6', S: '#a8acb4', G: '#d8a830', H: '#5a3a22', P: '#d8a830' }],
  captains_sabre: [[
    '...............W',
    '..............WS',
    '.............WS.',
    '............WS..',
    '...........WS...',
    '..........WS....',
    '.........WS.....',
    '........WS......',
    '.......WS.......',
    '..GGG.WS........',
    '..G..GS.........',
    '..G.GBG.........',
    '..GGGGGG........',
    '...HH...........',
    '..HH............',
    '.GG.............',
  ], { W: '#ffffff', S: '#b8c0cc', G: '#f2c230', H: '#2a1a10', B: '#2a6ad8' }],
  boarding_axe: [[
    '................',
    '.........SSS....',
    '........SWWSS...',
    '.......SWWSSSS..',
    '.......SWSSSHS..',
    '........SSSH.S..',
    '.........HH.....',
    '........HH......',
    '.......HH.......',
    '......HH........',
    '.....HH.........',
    '....HH..........',
    '...HH...........',
    '..HH............',
    '.II.............',
    '................',
  ], { S: '#8a8e96', W: '#d8dce2', H: '#7a5230', I: '#3a3a40' }],
  flintlock_pistol: [[
    '................',
    '................',
    '................',
    '................',
    '.....K..........',
    '...KKBBBBBBBBBBG',
    '..WWWWSSSSSSSSSG',
    '.WWWWWWBBBB.....',
    '.WWWWW..T.......',
    '..WWWW..........',
    '...WWW..........',
    '...WWW..........',
    '....GG..........',
    '................',
    '................',
    '................',
  ], { W: '#7a4a26', B: '#3a3a40', S: '#5a5e66', G: '#d8a830', K: '#2a2a2e', T: '#2a2a2e' }],
  musket: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '.........K......',
    '.......BBBBBBBBG',
    'WW....WSSSSSSSSG',
    'WWWWWWWWWBBB....',
    'WWWWWWWW.T......',
    'WWWW............',
    'GW..............',
    '................',
    '................',
    '................',
    '................',
  ], { W: '#7a4a26', B: '#3a3a40', S: '#5a5e66', G: '#d8a830', K: '#2a2a2e', T: '#2a2a2e' }],
  lead_shot: [[
    '................',
    '................',
    '................',
    '....PPPPP.......',
    '...PPPPPPP......',
    '...PPPPPPP......',
    '....PPPPP.......',
    '................',
    '.........LL.....',
    '...LL...LHLL....',
    '..LHLL..LLLL....',
    '..LLLL...LL.....',
    '...LL...........',
    '................',
    '................',
    '................',
  ], { P: '#e8dcc0', L: '#5a5e66', H: '#9aa0a8' }],
  cannonball: [[
    '................',
    '................',
    '................',
    '......BBBB......',
    '....BBHHBBBB....',
    '...BBHHBBBBBB...',
    '...BHHBBBBBBB...',
    '..BBBBBBBBBBDB..',
    '..BBBBBBBBBBDB..',
    '...BBBBBBBBDB...',
    '...BBBBBBBDDB...',
    '....BBBBDDBB....',
    '......BBBB......',
    '................',
    '................',
    '................',
  ], { B: '#2a2a2e', H: '#6a6a72', D: '#141416' }],
  chain_shot: [[
    '................',
    '................',
    '..BBB...........',
    '.BHBBB..........',
    '.BBBBB..........',
    '..BBBC..........',
    '......C.........',
    '.......CC.......',
    '.........C......',
    '..........CBBB..',
    '..........BHBBB.',
    '..........BBBBB.',
    '...........BBB..',
    '................',
    '................',
    '................',
  ], { B: '#2a2a2e', H: '#6a6a72', C: '#8a8e96' }],
  cannon: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '...........BB...',
    '.......BBBBBBBB.',
    '.R...BBBBBBBBBB.',
    '.RBBBBBBBBBBB...',
    '..WWWWWWWWWW....',
    '..WWWWWWWWWW....',
    '..IOI....IOI....',
    '..OIO....OIO....',
    '..IOI....IOI....',
    '................',
    '................',
  ], { B: '#2a2a2e', R: '#3e3e44', W: '#7a5230', I: '#3a3a40', O: '#6a4426' }],
  rowboat: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.....O..........',
    '......O.........',
    'R......O.......R',
    'RRRRRRRRRRRRRRRR',
    '.HHHHHHHHHHHHHH.',
    '..HHHHHHHHHHHH..',
    '...HHHHHHHHHH...',
    '..........O.....',
    '................',
    '................',
  ], { R: '#4a2e18', H: '#7a5230', O: '#c8a070' }],
  pirate_sloop: [[
    '.......F........',
    '.......FFF......',
    '.......M........',
    '....SSSSSS......',
    '...SSSSSSSS.....',
    '...SSSSSSSS.....',
    '.......M........',
    '..SSSSSSSSSS....',
    '..SSSSSSSSSS....',
    '..SSSSSSSSSS....',
    '.......M........',
    'RRRRRRRRRRRRRRRR',
    '.HHHHHHHHHHHHHH.',
    '..KKKKKKKKKKKK..',
    '...HHHHHHHHHH...',
    '................',
  ], { F: '#141414', M: '#5a3a22', S: '#e8e0c8', R: '#4a2e18', H: '#7a5230', K: '#141414' }],
  pirate_galleon: [[
    '......F.........',
    '......FFF.......',
    '..M...M....M....',
    '.SSS.SSSSS.SS...',
    '.SSS.SWSWS.SS...',
    '.SSS.SSWSS.SS...',
    '..M..SWSWS..M...',
    'SSSSSSSSSSSSSSS.',
    'SSSSSSSSSSSSSSS.',
    '..M...M.....M...',
    'R.........RRRRRR',
    'RRRRRRRRRRRRRRRR',
    '.HKHKHKHKHKHKHH.',
    '..HHHHHHHHHHHH..',
    '...HHHHHHHHHH...',
    '................',
  ], { F: '#141414', M: '#5a3a22', S: '#2a2624', W: '#e8e0d0', R: '#4a2e18', H: '#8a1a1a', K: '#141414' }],
  tricorne: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '.......G........',
    '......BBB.......',
    '.....BBBBB......',
    '....BBBBBBB.....',
    '.GBBBBBBBBBBBG..',
    '..GBBBBBBBBBG...',
    '...GGBBBBBGG....',
    '.....GGGGG......',
    '................',
    '................',
    '................',
  ], { B: '#2a2220', G: '#d8b040' }],
  captains_hat: [[
    '................',
    '...........WW...',
    '..........WWW...',
    '.........WWW....',
    '........WWW.....',
    '......BBWBB.....',
    '.....BBBBBBB....',
    '....BBBSSBBBB...',
    '...BBBBSSBBBBB..',
    'GBBBBBBBBBBBBBBG',
    '.GBBBBBBBBBBBBG.',
    '..GGBBBBBBBBGG..',
    '....GGGGGGGG....',
    '................',
    '................',
    '................',
  ], { B: '#161414', G: '#e8b830', W: '#f4f0ea', S: '#f0ece0' }],
  bandana: [[
    '................',
    '................',
    '................',
    '................',
    '.....RRRRRR.....',
    '...RRWRRRRWRR...',
    '..RRRRRRWRRRRR..',
    '..RWRRRRRRRRWR..',
    '..RRRRWRRRWRRR..',
    '...RRRRRRRRRR...',
    '............RR..',
    '...........RRRR.',
    '...........R..R.',
    '..........R.....',
    '................',
    '................',
  ], { R: '#b8262a', W: '#f0e8d8' }],
  eyepatch: [[
    '................',
    '................',
    '................',
    'S...............',
    '.S..............',
    '..S.............',
    '...SS......SSSSS',
    '.....SKKKKS.....',
    '.....KKKKKK.....',
    '.....KKHKKK.....',
    '.....KKKKKK.....',
    '......KKKK......',
    '................',
    '................',
    '................',
    '................',
  ], { S: '#3a2a1e', K: '#141010', H: '#3a3434' }],
  pieces_of_eight: [[
    '................',
    '................',
    '................',
    '.....GGGG.......',
    '....GHHGGG......',
    '...GHGGGGDG.....',
    '...GGG8GGDG.....',
    '...GGGGGGDG.GGG.',
    '....GGGGDGGHHGGG',
    '.....GGGGGHGG8GD',
    '..........GGGGDG',
    '...........GGDG.',
    '............GG..',
    '................',
    '................',
    '................',
  ], { G: '#e8b830', H: '#fff0a0', D: '#a87818', 8: '#8a5a10' }],
  rum: [[
    '................',
    '.......CC.......',
    '.......CC.......',
    '.......BB.......',
    '.......BB.......',
    '......BBBB......',
    '.....BBBBBB.....',
    '....BBHBBBBB....',
    '....BHBLLLLB....',
    '....BHLLXLLB....',
    '....BBLLLLLB....',
    '....BBBLLLBB....',
    '....BBBBBBBB....',
    '.....BBBBBB.....',
    '................',
    '................',
  ], { C: '#c8a070', B: '#5a3a1a', H: '#9a6a3a', L: '#e8dcc0', X: '#141010' }],
  treasure_map: [[
    '................',
    '..PPPPPPPPPPPP..',
    '.PPDPPPPPPPPPPP.',
    '.PPPPDPPPPPPPP..',
    '..PPPPDPPPPPPPP.',
    '.PPPPPPDDPPPPPP.',
    '..PPPPPPPPDPPPP.',
    '.PPPPPPPPPPDPP..',
    '..PPPPPPPPPPDPP.',
    '.PPGGPPPPPRPPRP.',
    '..PGGGPPPPPRRPP.',
    '.PPPGPPPPPPRRPP.',
    '..PPPPPPPPRPPRP.',
    '.PPPPPPPPPPPPPP.',
    '..PPPPPPPPPPPP..',
    '................',
  ], { P: '#e0c890', D: '#7a5a32', R: '#c82020', G: '#5a8a3a' }],
  cracker: [[
    '................',
    '................',
    '................',
    '...TTTTTTTTTT...',
    '..TBBBBBBBBBBT..',
    '..TBDBBDBBDBBT..',
    '..TBBBBBBBBBBT..',
    '..TBBDBBDBBDBT..',
    '..TBBBBBBBBBBT..',
    '..TBDBBDBBDBBT..',
    '..TBBBBBBBBBBT..',
    '...TTTTTTTTTT...',
    '................',
    '................',
    '................',
    '................',
  ], { T: '#b8884a', B: '#e0b870', D: '#8a5a2a' }],
  pirate_coat: [[
    '................',
    '..AAA......AAA..',
    '.ABBAA....AABBA.',
    '.ABBBAAWWAABBBA.',
    '.ABBBBBWWBBBBBA.',
    '..AABBBWWBBBAA..',
    '....ABGWWGBA....',
    '....ABBWWBBA....',
    '....ABGWWGBA....',
    '....ABBBBBBA....',
    '....ABBBBBBA....',
    '...ABBBAABBBA...',
    '...AAAA..AAAA...',
    '................',
    '................',
    '................',
  ], { A: '#0e1230', B: '#1e2448', W: '#f0e8d8', G: '#e8b830' }],
};

// ---------------------------------------------------------------- the items

/** Gun numbers: seconds to reload, damage, ball speed (blocks/tick), spread (degrees). */
export const GUNS = {
  flintlock_pistol: { cooldown: 1.6, damage: 9, speed: 3.0, spread: 2.0 },
  musket: { cooldown: 2.6, damage: 15, speed: 4.2, spread: 0.6 },
};

/** Sword numbers: damage (fist included), attack speed, durability, tier. */
export const SWORDS = {
  cutlass: { damage: 6, speed: -2.2, durability: 450, tier: 'iron', repair: 'iron_ingot', enchant: 14 },
  captains_sabre: { damage: 8, speed: -2.1, durability: 1400, tier: 'diamond', repair: 'gold_ingot', enchant: 22 },
  boarding_axe: { damage: 9, speed: -3.0, durability: 500, tier: 'iron', repair: 'iron_ingot', enchant: 14 },
};

/** Rum: what drinking it does (both editions). */
export const RUM = { effects: [{ id: 'nausea', seconds: 8, amplifier: 0 }, { id: 'strength', seconds: 30, amplifier: 0 }], hunger: 1 };

/** Treasure maps: how far away the treasure is buried, and how close you must be before it is. */
export const TREASURE = { min: 250, max: 600, buryWithin: 40, digWithin: 3, depth: 3 };

export const COAT = { protection: 4, durability: 220, repair: 'leather' };

const NAMES = {
  cutlass: 'Cutlass', captains_sabre: "Captain's Sabre", boarding_axe: 'Boarding Axe',
  flintlock_pistol: 'Flintlock Pistol', musket: 'Musket', lead_shot: 'Lead Shot',
  cannonball: 'Cannonball', chain_shot: 'Chain Shot', cannon: 'Cannon',
  pieces_of_eight: 'Pieces of Eight', rum: 'Rum', treasure_map: 'Treasure Map', cracker: 'Cracker',
  pirate_coat: 'Pirate Coat',
};

export const items = [
  ...Object.entries(SWORDS).map(([id, s]) => ({ id, kind: 'sword', name: NAMES[id], category: 'equipment', stack: 1, sword: s, icon: pixelIcon(...ICONS[id]) })),
  ...Object.entries(GUNS).map(([id, g]) => ({ id, kind: 'gun', name: NAMES[id], category: 'equipment', stack: 1, gun: g, icon: pixelIcon(...ICONS[id]) })),
  { id: 'lead_shot', kind: 'ammo', name: NAMES.lead_shot, category: 'items', icon: pixelIcon(...ICONS.lead_shot) },
  { id: 'cannon', kind: 'cannon', name: NAMES.cannon, category: 'equipment', stack: 16, icon: pixelIcon(...ICONS.cannon) },
  { id: 'cannonball', kind: 'ammo', name: NAMES.cannonball, category: 'items', stack: 16, icon: pixelIcon(...ICONS.cannonball) },
  { id: 'chain_shot', kind: 'ammo', name: NAMES.chain_shot, category: 'items', stack: 16, icon: pixelIcon(...ICONS.chain_shot) },
  ...SHIPS.map((s) => ({ id: s.id, kind: 'ship', name: s.name, category: 'equipment', stack: 1, icon: pixelIcon(...ICONS[s.id]) })),
  ...FLAGS.map((f) => ({ id: f.id, kind: 'flag', name: f.name, category: 'items', stack: 16, icon: flagIcon(f.design) })),
  ...Object.entries(HATS).map(([id, h]) => ({ id, kind: 'hat', name: h.name, category: 'equipment', stack: 1, hat: { armor: h.armor }, icon: pixelIcon(...ICONS[id]) })),
  {
    id: 'pirate_coat', kind: 'armor', name: NAMES.pirate_coat, category: 'equipment', stack: 1,
    armor: { set: 'pirate', piece: 'chestplate', slot: 'slot.armor.chest', enchant: 'armor_torso', ...COAT },
    icon: pixelIcon(...ICONS.pirate_coat),
  },
  { id: 'rum', kind: 'drink', name: NAMES.rum, category: 'items', stack: 16, icon: pixelIcon(...ICONS.rum) },
  { id: 'treasure_map', kind: 'map', name: NAMES.treasure_map, category: 'items', stack: 1, icon: pixelIcon(...ICONS.treasure_map) },
  { id: 'pieces_of_eight', kind: 'basic', name: NAMES.pieces_of_eight, category: 'items', icon: pixelIcon(...ICONS.pieces_of_eight) },
  { id: 'cracker', kind: 'treat', name: NAMES.cracker, category: 'items', icon: pixelIcon(...ICONS.cracker) },
];

export const itemById = Object.fromEntries(items.map((i) => [i.id, i]));

// ---------------------------------------------------------------- recipes

const ref = (name) => (name.includes(':') ? name : `minecraft:${name}`);
const own = (id) => `${NS}:${id}`;

const shaped = (id, pattern, key, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shaped': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    pattern,
    key: Object.fromEntries(Object.entries(key).map(([k, v]) => [k, { item: ref(v) }])),
    result: { item: result, count },
  },
});

const shapeless = (id, ingredients, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shapeless': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    ingredients: ingredients.map((i) => ({ item: ref(i) })),
    result: { item: result, count },
  },
});

const FLAG_DYES = { jolly_roger: ['black_wool', 'bone'], crossed_sabres: ['black_wool', 'iron_ingot'], red_flag: ['red_wool', 'red_dye'], navy_flag: ['blue_wool', 'white_dye'] };

export const recipes = [
  shaped('cutlass', ['  I', ' I ', 'GS '], { I: 'iron_ingot', G: 'gold_nugget', S: 'stick' }),
  shaped('captains_sabre', ['  D', ' I ', 'GS '], { D: 'diamond', I: 'iron_ingot', G: 'gold_ingot', S: 'stick' }),
  shaped('boarding_axe', ['IIF', 'IS ', ' S '], { I: 'iron_ingot', F: 'flint', S: 'stick' }),
  shaped('flintlock_pistol', ['III', ' FP'], { I: 'iron_ingot', F: 'flint', P: 'oak_planks' }),
  shaped('musket', ['III', 'PFI', 'PP '], { I: 'iron_ingot', F: 'flint', P: 'oak_planks' }),
  shapeless('lead_shot', ['iron_nugget', 'iron_nugget', 'gunpowder', 'paper'], { count: 4 }),
  shaped('cannon', ['  B', 'III', 'L L'], { B: 'iron_block', I: 'iron_ingot', L: 'oak_log' }),
  shaped('cannonball', [' I ', 'IGI', ' I '], { I: 'iron_ingot', G: 'gunpowder' }, { count: 4 }),
  shapeless('chain_shot', [own('cannonball'), own('cannonball'), 'iron_ingot'], { count: 2 }),
  shaped('rowboat', ['S S', 'PPP'], { S: 'stick', P: 'oak_planks' }),
  shaped('pirate_sloop', [' W ', 'IWI', 'PPP'], { W: 'white_wool', I: 'iron_ingot', P: 'oak_planks' }),
  shaped('pirate_galleon', ['WWW', 'CBC', 'LLL'], { W: 'black_wool', C: own('cannon'), B: own('pirate_sloop'), L: 'dark_oak_log' }),
  ...FLAGS.map((f) => shaped(f.id, ['WD', 'S ', 'S '], { W: FLAG_DYES[f.design][0], D: FLAG_DYES[f.design][1], S: 'stick' })),
  shaped('tricorne', [' W ', 'WLW'], { W: 'black_wool', L: 'leather' }),
  shaped('captains_hat', ['F G', 'WTW'], { F: 'feather', G: 'gold_ingot', W: 'black_wool', T: own('tricorne') }),
  shaped('bandana', ['RRR', 'R R'], { R: 'red_wool' }),
  shaped('eyepatch', ['SSS', ' L '], { S: 'string', L: 'leather' }),
  shaped('pirate_coat', ['L L', 'WGW', 'WWW'], { L: 'leather', W: 'blue_wool', G: 'gold_nugget' }),
  shapeless('rum', ['sugar_cane', 'sugar', 'glass_bottle']),
  shapeless('cracker', ['wheat', 'wheat_seeds'], { count: 2 }),
  shapeless('gold_from_pieces', Array(9).fill(own('pieces_of_eight')), { result: 'minecraft:gold_ingot', name: 'gold_ingot_from_pieces_of_eight' }),
];

// ---------------------------------------------------------------- Bedrock

/** Bedrock item JSON. */
export function buildItem(item) {
  const c = {
    'minecraft:icon': `${NS}_${item.id}`,
    'minecraft:display_name': { value: `item.${NS}:${item.id}.name` },
    'minecraft:max_stack_size': item.stack ?? 64,
  };
  if (item.kind === 'sword') {
    const s = item.sword;
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:damage'] = { value: s.damage - 1 };
    c['minecraft:durability'] = { max_durability: s.durability };
    c['minecraft:enchantable'] = { slot: 'sword', value: s.enchant };
    c['minecraft:repairable'] = { repair_items: [{ items: [ref(s.repair)], repair_amount: Math.round(s.durability / 4) }] };
    c['minecraft:can_destroy_in_creative'] = { value: false };
  }
  if (item.kind === 'gun') {
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:cooldown'] = { category: `${NS}_${item.id}`, duration: item.gun.cooldown };
  }
  if (item.kind === 'ship') {
    c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}`, use_on: ['minecraft:water', 'minecraft:flowing_water'] };
    c['minecraft:liquid_clipped'] = { value: true };
  }
  if (item.kind === 'cannon' || item.kind === 'flag') c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}` };
  if (item.kind === 'hat') {
    c['minecraft:wearable'] = { slot: 'slot.armor.head', protection: item.hat.armor };
  }
  if (item.kind === 'armor') {
    const a = item.armor;
    c['minecraft:wearable'] = { slot: a.slot, protection: a.protection };
    c['minecraft:durability'] = { max_durability: a.durability };
    c['minecraft:repairable'] = { repair_items: [{ items: [ref(a.repair)], repair_amount: Math.round(a.durability / 4) }] };
    c['minecraft:enchantable'] = { slot: a.enchant, value: 15 };
  }
  if (item.kind === 'drink') {
    c['minecraft:food'] = { nutrition: RUM.hunger, saturation_modifier: 0.1, can_always_eat: true, using_converts_to: 'minecraft:glass_bottle' };
    c['minecraft:use_animation'] = 'drink';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
  }
  if (item.kind === 'map') c['minecraft:glint'] = { value: false };
  return {
    format_version: '1.21.90',
    'minecraft:item': {
      description: { identifier: `${NS}:${item.id}`, menu_category: { category: item.category ?? 'items' } },
      components: c,
    },
  };
}

/**
 * The coat as worn, in the vanilla humanoid armour layout (64x32, layer 1): a navy
 * coat with gold buttons and cuffs over a white shirt.
 */
export function armorTexture() {
  const png = new PNG({ width: 64, height: 32 });
  png.data.fill(0);
  const put = (x, y, c) => png.data.set(hex(c), (y * 64 + x) * 4);
  const box = (u, v, w, h, d, paint) => {
    for (let x = 0; x < 2 * (w + d); x++)
      for (let y = 0; y < d + h; y++) {
        const top = y < d;
        if (top && (x < d || x >= d + 2 * w)) continue;
        let face, i, j;
        if (top) {
          face = x < d + w ? 'top' : 'bottom';
          i = (x - d) % w;
          j = y;
        } else {
          j = y - d;
          if (x < d) [face, i] = ['right', x];
          else if (x < d + w) [face, i] = ['front', x - d];
          else if (x < 2 * d + w) [face, i] = ['left', x - d - w];
          else [face, i] = ['back', x - 2 * d - w];
        }
        const c = paint(face, i, j, w, h);
        if (c) put(u + x, v + y, c);
      }
  };
  const navy = (i, j) => css(shade(hex('#1e2448'), 0.94 + (((i * 7 + j * 13) % 5) / 40)));
  // Body: open at the front over a white shirt, gold buttons, a belt.
  box(16, 16, 8, 12, 4, (face, i, j) => {
    if (face === 'front' && i >= 3 && i <= 4) return j < 9 ? '#f0e8d8' : navy(i, j);
    if (face === 'front' && (i === 2 || i === 5) && j % 3 === 1 && j < 9) return '#e8b830';
    if (j === 8) return '#2a1a10';
    return navy(i, j);
  });
  // Arms with gold cuffs.
  box(40, 16, 4, 12, 4, (face, i, j) => (j >= 9 && j <= 10 ? '#e8b830' : j > 10 ? null : navy(i, j)));
  return PNG.sync.write(png);
}

/** Bedrock attachable that draws the coat with the vanilla armour geometry. */
export function armorAttachable(item) {
  return {
    format_version: '1.10.0',
    'minecraft:attachable': {
      description: {
        identifier: `${NS}:${item.id}`,
        materials: { default: 'armor', enchanted: 'armor_enchanted' },
        textures: { default: `textures/models/armor/${NS}_${item.armor.set}_1`, enchanted: 'textures/misc/enchanted_item_glint' },
        geometry: { default: 'geometry.humanoid.armor.chestplate' },
        scripts: { parent_setup: 'variable.chest_layer_visible = 0.0;' },
        render_controllers: ['controller.render.armor'],
      },
    },
  };
}

/** Lighter or darker version of a colour, for callers drawing their own icons. */
export const tint = (c, k) => css(k > 1 ? mix(hex(c), hex('#ffffff'), k - 1) : shade(hex(c), k));

/** The numbers both editions use for the cannon and the broadsides. */
export { GUNNERY };
