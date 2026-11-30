// Hats you can wear: the Tricorne, the Captain's Hat, the Bandana and the Eyepatch.
// They are helmets (head armour) - also the ones a defeated pirate leaves behind.
// Each is a small 3D model around the player's head, in Bedrock player pixels: the
// head is the box x -4..4, y 24..32, z -4..4, facing -z.
//
// Bedrock wears the model as an attachable bound to the player's head bone
// (tools/build.mjs); Java draws the same cubes as the item's model when it is on
// someone's head (tools/java.mjs converts them to block-model elements).
import { bandana, tricorne } from './creatures/pirates.mjs';
import { mottle, region } from './lib/texture.mjs';

const TOP = 32;
const head = (cubes) => ({ bones: [{ name: 'head', pivot: [0, 24, 0], cubes }] });

/** A strap round the head, standing half a pixel off it. */
const strap = (y, mat) => [
  { origin: [-4.5, y, -4.5], size: [9, 1, 1], mat },
  { origin: [-4.5, y, 3.5], size: [9, 1, 1], mat },
  { origin: [-4.5, y, -3.5], size: [1, 1, 7], mat },
  { origin: [3.5, y, -3.5], size: [1, 1, 7], mat },
];

export const HATS = {
  tricorne: {
    name: 'Tricorne',
    armor: 2,
    model: head(tricorne(TOP)),
    materials: {
      hat: { base: '#2a2220', layers: [mottle(0.06)] },
      trim: { base: '#3a2e28', layers: [mottle(0.06), region('#d8b040', ({ face }) => face === 'top')] },
    },
  },
  captains_hat: {
    name: "Captain's Hat",
    armor: 3,
    model: head([
      ...tricorne(TOP, { big: true }),
      { origin: [3, TOP + 2, -2], size: [1, 4, 5], mat: 'plume' },
      { origin: [-1, TOP + 1, -6.5], size: [2, 2, 1], mat: 'skull' },
    ]),
    materials: {
      hat: { base: '#161414', layers: [mottle(0.05)] },
      trim: { base: '#161414', layers: [mottle(0.05), region('#e8b830', ({ j }) => j === 0)] },
      plume: { base: '#f4f0ea', layers: [mottle(0.06)] },
      skull: { base: '#f0ece0', layers: [region('#141010', ({ face, j }) => face === 'front' && j === 0)] },
    },
  },
  bandana: {
    name: 'Bandana',
    armor: 1,
    model: head(bandana(TOP)),
    materials: {
      bandana: { base: '#b8262a', layers: [mottle(0.08), region('#f0e8d8', ({ i, j }) => (i * 3 + j * 5) % 11 === 0)] },
    },
  },
  eyepatch: {
    name: 'Eyepatch',
    armor: 1,
    model: head([
      ...strap(28, 'strap'),
      { origin: [-3.5, 26, -5], size: [3, 3, 1], mat: 'patch' },
    ]),
    materials: {
      strap: { base: '#3a2a1e', layers: [mottle(0.08)] },
      patch: { base: '#141010', layers: [mottle(0.1)] },
    },
  },
};
