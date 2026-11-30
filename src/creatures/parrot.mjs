// The Pirate Parrot: a scarlet macaw. Tame it with crackers; then it follows you,
// sits when told, rides on your shoulder (sneak and use it), and squawks when
// something hostile comes near.
import { parrotAnims } from '../lib/anim.mjs';
import { mottle, region } from '../lib/texture.mjs';

const RED = '#d42a22';
const model = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 3, 0], rotation: [-12, 0, 0], cubes: [{ origin: [-2, 3, -2], size: [4, 6, 4], mat: 'body' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 9, -0.5],
      cubes: [
        { origin: [-1.5, 9, -2.5], size: [3, 3, 3], mat: 'head', marks: [
          { face: 'left', x: 0, y: 1, color: '#f4f0ea' }, { face: 'left', x: 0, y: 1, w: 1, h: 1, color: '#141010' },
          { face: 'right', x: 2, y: 1, color: '#141010' },
        ] },
        { origin: [-0.5, 9.5, -3.5], size: [1, 2, 1], mat: 'beak' },
        { origin: [-0.5, 11.5, -1.5], size: [1, 1, 3], mat: 'head' },
      ],
    },
    { name: 'wing_l', parent: 'body', pivot: [2, 8, 0], cubes: [{ origin: [2, 3, -1.5], size: [1, 5, 4], mat: 'wing' }] },
    { name: 'wing_r', parent: 'body', pivot: [-2, 8, 0], cubes: [{ origin: [-3, 3, -1.5], size: [1, 5, 4], mat: 'wing' }] },
    { name: 'tail', parent: 'body', pivot: [0, 4, 2], rotation: [25, 0, 0], cubes: [{ origin: [-1, -1, 1.5], size: [2, 5, 1], mat: 'tail' }] },
    { name: 'leg_l', parent: 'root', pivot: [1, 3, 0], cubes: [{ origin: [0.5, 0, -0.5], size: [1, 3, 1], mat: 'leg' }] },
    { name: 'leg_r', parent: 'root', pivot: [-1, 3, 0], cubes: [{ origin: [-1.5, 0, -0.5], size: [1, 3, 1], mat: 'leg' }] },
  ],
};

export const parrot = {
  id: 'pirate_parrot',
  name: 'Pirate Parrot',
  kind: 'companion',
  size: [0.5, 0.8],
  health: 8,
  speed: 0.3,
  followRange: 16,
  xp: 2,
  tame: { items: ['pirates:cracker'], chance: 0.34 },
  shoulder: true,
  power: 'lookout',
  lookout: { radius: 12, cooldown: 8 },
  traits: { noFall: true },
  spawn: [{ biomes: ['jungle', 'beach'], placement: 'day', weight: 6, group: [1, 2] }],
  loot: [{ item: 'feather', min: 1, max: 2 }],
  sounds: { ambient: 'mob.parrot.idle', hurt: 'mob.parrot.hurt', death: 'mob.parrot.death', step: 'mob.parrot.step', pitch: [0.9, 1.2], interval: 8 },
  egg: [RED, '#2a5ad8'],
  model,
  materials: {
    body: { base: RED, layers: [mottle(0.08)] },
    head: { base: RED, layers: [mottle(0.06), region('#f4f0ea', ({ face, j }) => (face === 'left' || face === 'right') && j >= 1)] },
    beak: { base: '#e8dcc0', layers: [region('#2a2420', ({ p }) => p[1] < 10.5)] },
    wing: { base: RED, layers: [mottle(0.06), region('#f0c020', ({ p }) => p[1] > 6.5), region('#2a5ad8', ({ p }) => p[1] < 5)] },
    tail: { base: RED, layers: [region('#2a5ad8', ({ p }) => p[1] < 2)] },
    leg: '#5a5450',
  },
  anims: parrotAnims(),
};
