// The crew: Deckhands with cutlasses, Gunners with flintlock pistols, the Captain
// in a long coat and plumed hat, and the Skeleton Pirates who come up out of the
// sand at night. Built with humanoid() (src/lib/giant.mjs), facing -z.
import { beingAnims } from '../lib/anim.mjs';
import { addCubes, hold, humanoid } from '../lib/giant.mjs';
import { bone, face } from '../lib/parts.mjs';
import { mottle, region } from '../lib/texture.mjs';
import { belt, BONE, buttons, GOLD, sailorStripes, SKIN, STEEL, STEEL_DARK, WOOD } from './common.mjs';

const LEGS = bone('leg_l', 'leg_r', 'shin_l', 'shin_r');
const ARMS = bone('arm_l', 'arm_r', 'forearm_l', 'forearm_r');

/** Eyes (and an eyepatch over the right one) on an 8-wide face. */
const pirateFace = ({ patch = false, beard = false, skin = SKIN[0], eye = '#1a1410' } = {}) => [
  { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 2, y: 3, color: eye },
  { face: 'front', x: 5, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 5, y: 3, color: eye },
  { face: 'front', x: 3, y: 5, w: 2, h: 1, color: beard ? '#2a1a10' : '#7a4a30' },
  ...(patch ? [
    { face: 'front', x: 1, y: 2, w: 3, h: 2, color: '#141010' },
    { face: 'front', x: 0, y: 1, w: 8, h: 1, color: '#141010' },
    { face: 'left', x: 0, y: 1, w: 8, h: 1, color: '#141010' },
    { face: 'right', x: 0, y: 1, w: 8, h: 1, color: '#141010' },
    { face: 'back', x: 0, y: 1, w: 8, h: 1, color: '#141010' },
  ] : []),
  { face: 'front', x: 0, y: 7, w: 8, h: 1, color: skin },
];

/** A tricorne: a crown on the head and a brim turned up on three sides. */
export function tricorne(top, { mat = 'hat', trim = 'trim', big = false } = {}) {
  const a = big ? 6 : 5, h = big ? 3 : 2;
  return [
    { origin: [-4, top, -4], size: [8, big ? 3 : 2, 8], mat },
    { origin: [-a, top - 1, -a], size: [2 * a, 1, 2 * a], mat },
    { origin: [-a, top, -a], size: [1, h, 2 * a], mat: trim },
    { origin: [a - 1, top, -a], size: [1, h, 2 * a], mat: trim },
    { origin: [-a + 1, top, a - 1], size: [2 * a - 2, h, 1], mat: trim },
    { origin: [-1, top, -a - 1], size: [2, 1, 1], mat: trim },
  ];
}

/** A knotted bandana over the top of the head, tails hanging at the back. */
export function bandana(top, mat = 'bandana') {
  return [
    { origin: [-4.5, top - 3, -4.5], size: [9, 4, 9], mat },
    { origin: [-1, top - 4, 4.5], size: [2, 2, 1], mat },
    { origin: [-1.5, top - 7, 4.6], size: [1, 3, 1], mat },
    { origin: [0.5, top - 6, 4.6], size: [1, 2, 1], mat },
  ];
}

// ---------------------------------------------------------------- Deckhand

const deck = humanoid({ headMarks: pirateFace({ skin: SKIN[1] }) });
{
  const { headTop } = deck.at;
  addCubes(deck, 'head', bandana(headTop));
  hold(deck, 'sword', { length: 10 });
}

const crewSounds = { ambient: 'mob.pillager.idle', hurt: 'mob.pillager.hurt', death: 'mob.pillager.death', step: 'step.cloth', pitch: [0.9, 1.1], interval: 14 };
const crewSpawn = (weight, group) => [
  { biomes: ['beach'], placement: 'any', weight, group },
];

export const deckhand = {
  id: 'pirate_deckhand',
  name: 'Pirate Deckhand',
  kind: 'hostile',
  size: [0.6, 1.9],
  health: 22,
  speed: 0.28,
  attack: 5,
  followRange: 20,
  xp: 6,
  weapon: { type: 'cutlass' },
  traits: {},
  spawn: crewSpawn(6, [2, 3]),
  loot: [
    { item: 'pirates:pieces_of_eight', min: 0, max: 3 },
    { item: 'pirates:bandana', min: 1, max: 1, chance: 0.2 },
    { item: 'pirates:cutlass', min: 1, max: 1, chance: 0.05 },
    { item: 'pirates:rum', min: 1, max: 1, chance: 0.1 },
  ],
  sounds: crewSounds,
  egg: ['#e8e4d8', '#b8262a'],
  model: deck,
  materials: {
    head: { base: SKIN[1], layers: [mottle(0.05)] },
    bandana: { base: '#b8262a', layers: [mottle(0.08), region('#f0e8d8', ({ i, j }) => (i * 3 + j * 5) % 11 === 0)] },
    body: { base: '#e8e4d8', layers: [mottle(0.05), sailorStripes('#2a3a6a'), belt('#4a2e18', 13, 2)] },
    limb: { base: SKIN[1], layers: [mottle(0.05), region('#5a4632', LEGS), region('#e8e4d8', ({ cube, p }) => ARMS({ cube }) && p[1] > 17)] },
    hand: SKIN[1],
    foot: '#2a1e14',
    hilt: GOLD,
    blade: STEEL,
  },
  anims: beingAnims(deck, { swing: 30, hold: true, slash: true }),
};

// ---------------------------------------------------------------- Gunner

const gun = humanoid({ headMarks: pirateFace({ patch: true, skin: SKIN[2] }) });
{
  const { headTop } = gun.at;
  addCubes(gun, 'head', tricorne(headTop));
  // A powder horn on a strap.
  addCubes(gun, 'chest', [{ origin: [3.5, 15, -2.5], size: [2, 3, 2], mat: 'horn' }]);
  hold(gun, 'blaster', { length: 8 });
}

export const gunner = {
  id: 'pirate_gunner',
  name: 'Pirate Gunner',
  kind: 'hostile',
  size: [0.6, 1.9],
  health: 20,
  speed: 0.26,
  attack: 3,
  followRange: 24,
  xp: 7,
  weapon: { type: 'gun', interval: [2.5, 3.5], range: 14, burst: 1, spread: 3, damage: 5 },
  traits: {},
  spawn: crewSpawn(4, [1, 2]),
  loot: [
    { item: 'pirates:lead_shot', min: 0, max: 4 },
    { item: 'gunpowder', min: 0, max: 2 },
    { item: 'pirates:tricorne', min: 1, max: 1, chance: 0.2 },
    { item: 'pirates:eyepatch', min: 1, max: 1, chance: 0.15 },
    { item: 'pirates:flintlock_pistol', min: 1, max: 1, chance: 0.05 },
  ],
  sounds: crewSounds,
  egg: ['#3a2a1e', '#d8b040'],
  model: gun,
  materials: {
    head: { base: SKIN[2], layers: [mottle(0.05)] },
    hat: { base: '#2a2220', layers: [mottle(0.06)] },
    trim: { base: '#3a2e28', layers: [mottle(0.06), region('#d8b040', face('top'))] },
    horn: { base: '#e8dcc0', layers: [mottle(0.1)] },
    body: { base: '#7a1e22', layers: [mottle(0.08), belt('#2a1a10', 13, 2), buttons('#d8b040', { from: 15, to: 22 })] },
    limb: { base: '#7a1e22', layers: [mottle(0.08), region('#3a3024', LEGS)] },
    hand: SKIN[2],
    foot: '#1a1410',
    blaster: WOOD,
    blaster_dark: STEEL_DARK,
  },
  anims: beingAnims(gun, { swing: 26, hold: true, shoot: true }),
};

// ---------------------------------------------------------------- Captain

const cap = humanoid({ headMarks: pirateFace({ beard: true, skin: SKIN[3] }), chestW: 9, pelvisW: 9 });
{
  const { headTop, headBottom, headFront, hipY } = cap.at;
  addCubes(cap, 'head', [
    ...tricorne(headTop, { big: true }),
    // A white plume and a skull on the front of the hat.
    { origin: [3, headTop + 2, -2], size: [1, 4, 5], mat: 'plume' },
    { origin: [-1, headTop + 1, -6.5], size: [2, 2, 1], mat: 'skull' },
    // A big black beard.
    { origin: [-3, headBottom - 2, headFront - 1], size: [6, 4, 1], mat: 'beard' },
  ]);
  // Long coat tails behind the legs.
  addCubes(cap, 'body', [{ origin: [-4.5, hipY - 7, 1.5], size: [9, 8, 1], mat: 'coat' }]);
  hold(cap, 'sword', { length: 12 });
}

export const captain = {
  id: 'pirate_captain',
  name: 'Pirate Captain',
  kind: 'hostile',
  size: [0.65, 2.0],
  health: 60,
  speed: 0.27,
  attack: 8,
  knockbackResistance: 0.4,
  followRange: 24,
  xp: 30,
  weapon: { type: 'cutlass' },
  power: 'rally',
  rally: { radius: 16, seconds: 12, cooldown: 30 },
  traits: {},
  spawn: [{ biomes: ['beach'], placement: 'any', weight: 1, group: [1, 1] }],
  loot: [
    { item: 'pirates:pieces_of_eight', min: 3, max: 8 },
    { item: 'pirates:treasure_map', min: 1, max: 1, chance: 0.5 },
    { item: 'pirates:captains_hat', min: 1, max: 1, chance: 0.5 },
    { item: 'pirates:captains_sabre', min: 1, max: 1, chance: 0.15 },
    { item: 'pirates:pirate_coat', min: 1, max: 1, chance: 0.15 },
    { item: 'gold_ingot', min: 1, max: 3 },
  ],
  sounds: { ambient: 'mob.vindicator.idle', hurt: 'mob.vindicator.hurt', death: 'mob.vindicator.death', step: 'step.cloth', pitch: [0.7, 0.8], interval: 12 },
  egg: ['#1a1a2a', '#e8b830'],
  model: cap,
  materials: {
    head: { base: SKIN[3], layers: [mottle(0.05)] },
    hat: { base: '#161414', layers: [mottle(0.05)] },
    trim: { base: '#161414', layers: [mottle(0.05), region('#e8b830', ({ j }) => j === 0)] },
    plume: { base: '#f4f0ea', layers: [mottle(0.06)] },
    skull: { base: '#f0ece0', layers: [region('#141010', ({ face: f, i, j }) => f === 'front' && j === 0)] },
    beard: { base: '#1a1410', layers: [mottle(0.15)] },
    coat: { base: '#1e2448', layers: [mottle(0.06), region('#e8b830', ({ p }) => p[1] < 7)] },
    body: { base: '#1e2448', layers: [mottle(0.06), region('#f0e8d8', ({ p, face: f }) => f === 'front' && Math.abs(p[0]) < 1.5 && p[1] > 16), buttons('#e8b830', { from: 13, to: 20, x: 2.5 }), belt('#2a1a10', 13, 1)] },
    limb: { base: '#1e2448', layers: [mottle(0.06), region('#e8b830', ({ cube, p }) => ARMS({ cube }) && p[1] > 12 && p[1] < 14), region('#2a2018', LEGS)] },
    hand: SKIN[3],
    foot: '#141010',
    hilt: GOLD,
    blade: STEEL,
  },
  anims: beingAnims(cap, { swing: 26, hold: true, slash: true, cast: true }),
};

// ---------------------------------------------------------------- Skeleton Pirate

const skel = humanoid({
  legW: 2, shinW: 2, armW: 2, foreW: 2, handW: 2,
  headMarks: [
    { face: 'front', x: 1, y: 3, w: 2, h: 2, color: '#141010' },
    { face: 'front', x: 5, y: 3, w: 2, h: 2, color: '#141010' },
    { face: 'front', x: 3, y: 5, w: 2, h: 1, color: '#3a3428' },
    { face: 'front', x: 1, y: 6, w: 6, h: 1, color: '#5a5444' },
  ],
});
{
  const { headTop } = skel.at;
  addCubes(skel, 'head', bandana(headTop));
  hold(skel, 'sword', { length: 9 });
}

export const skeletonPirate = {
  id: 'skeleton_pirate',
  name: 'Skeleton Pirate',
  kind: 'hostile',
  size: [0.6, 1.9],
  health: 20,
  speed: 0.27,
  attack: 4,
  followRange: 20,
  xp: 6,
  weapon: { type: 'cutlass' },
  traits: { undead: true, burnsInDaylight: true },
  spawn: [{ biomes: ['beach', 'ocean'], placement: 'night', weight: 10, group: [2, 4] }],
  loot: [
    { item: 'bone', min: 0, max: 3 },
    { item: 'pirates:pieces_of_eight', min: 0, max: 2 },
    { item: 'pirates:treasure_map', min: 1, max: 1, chance: 0.02 },
    { item: 'pirates:cutlass', min: 1, max: 1, chance: 0.04 },
    { item: 'pirates:bandana', min: 1, max: 1, chance: 0.1 },
  ],
  sounds: { ambient: 'mob.skeleton.say', hurt: 'mob.skeleton.hurt', death: 'mob.skeleton.death', step: 'mob.skeleton.step', pitch: [0.8, 1.0], interval: 12 },
  egg: ['#d8d2c0', '#5a2a6a'],
  model: skel,
  materials: {
    head: BONE,
    bandana: { base: '#4a2a6a', layers: [mottle(0.1)] },
    body: { base: '#e6e0cc', layers: [mottle(0.08), region('#3a2e2a', ({ p, face: f }) => (f === 'front' || f === 'back') && Math.round(p[1]) % 2 === 0 && p[1] > 15), region('#4a3a2a', ({ p }) => p[1] < 14)] },
    limb: { base: '#e6e0cc', layers: [mottle(0.08), region('#4a3a2a', ({ cube, p }) => LEGS({ cube }) && p[1] > 9)] },
    hand: BONE,
    foot: BONE,
    hilt: { base: '#8a6a3a', layers: [mottle(0.1)] },
    blade: { base: '#8a8478', layers: [mottle(0.15)] },
  },
  anims: beingAnims(skel, { swing: 32, hold: true, slash: true }),
};
