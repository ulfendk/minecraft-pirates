// The things that are not creatures: the three ships, the cannon, the four flags
// and the two shots (the cannonball and the musket ball). Models are in Bedrock
// pixels facing -z; a ship's origin is its waterline, in the middle.
import { cannonAnims, flagAnims, shipAnims } from './lib/anim.mjs';
import { hex, mottle, region, shade } from './lib/texture.mjs';

// ---------------------------------------------------------------- flag art

const dist = (x, y, cx, cy) => Math.hypot(x - cx, y - cy);
/** Distance from (x, y) to the segment a-b. */
function toSegment(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

const SKULL = '#f0ece0';
/**
 * The designs, as colour at (X, Y) on a 24 x 16 field (X from the hoist at the pole,
 * Y from the top). Any size of cloth samples them, so ship flags and big flags agree.
 */
export const FLAG_DESIGNS = {
  // Skull and crossed bones on black.
  jolly_roger: (X, Y) => {
    const bone = [[[3.5, 10.5], [20.5, 15]], [[3.5, 15], [20.5, 10.5]]];
    for (const [a, b] of bone) {
      if (toSegment(X, Y, a, b) < 0.75) return SKULL;
      for (const e of [a, b]) if (dist(X, Y, e[0], e[1] - 0.6) < 0.8 || dist(X, Y, e[0], e[1] + 0.6) < 0.8) return SKULL;
    }
    const inSkull = ((X - 12) / 4.6) ** 2 + ((Y - 6) / 4.2) ** 2 < 1 && Y < 8.6;
    const inJaw = X > 9.4 && X < 14.6 && Y >= 8.2 && Y < 10.4;
    if (inSkull || inJaw) {
      if (dist(X, Y, 10.2, 6.6) < 1.2 || dist(X, Y, 13.8, 6.6) < 1.2) return '#141414';
      if (Math.abs(X - 12) < 0.6 && Y > 8 && Y < 9) return '#141414';
      if (inJaw && Y > 9.2 && Math.floor(X) % 2 === 0) return '#141414';
      return SKULL;
    }
    return '#141414';
  },
  // Two crossed cutlasses with gold hilts, on black.
  crossed_sabres: (X, Y) => {
    const blades = [[[5, 13.5], [19, 2.5]], [[19, 13.5], [5, 2.5]]];
    for (const [[ax, ay], [bx, by]] of blades) {
      const t = (Y - ay) / (by - ay);
      if (t < 0 || t > 1) continue;
      const x = ax + t * (bx - ax);
      if (t < 0.2) {
        if (Math.abs(X - x) < 0.8) return '#d8a830';
        if (t > 0.15 && Math.abs(X - x) < 2.2) return '#d8a830';
      } else if (Math.abs(X - x - Math.sin(t * 3) * 0.6) < 0.7 + 0.25 * Math.sin(t * Math.PI)) return '#e0e4ea';
    }
    if (dist(X, Y, 12, 13.5) < 1.4) return '#b8262a';
    return '#161414';
  },
  // Blood red, no quarter given.
  red_flag: (X, Y) => (X < 1 || Y < 1 || Y >= 15 || X >= 23 ? '#6a0a0e' : (Math.floor(X + Y) % 7 === 0 ? '#9a1016' : '#b0161c')),
  // A navy ensign: a white anchor on blue.
  navy_flag: (X, Y) => {
    const ring = dist(X, Y, 12, 2.8);
    if (ring > 0.6 && ring < 1.6) return '#f4f4f0';
    if (Math.abs(X - 12) < 0.7 && Y > 3.6 && Y < 12.6) return '#f4f4f0';
    if (Math.abs(Y - 5.5) < 0.7 && X > 8.5 && X < 15.5) return '#f4f4f0';
    const arm = dist(X, Y, 12, 8.4);
    if (Y > 9 && arm > 3.4 && arm < 4.8) return '#f4f4f0';
    if ((dist(X, Y, 7.6, 9.2) < 1.2 || dist(X, Y, 16.4, 9.2) < 1.2) && Y < 10) return '#f4f4f0';
    return Y < 1 || Y >= 15 ? '#10224a' : '#1a3a7a';
  },
};

/**
 * A texture layer that paints a flag design on cloth cubes. `hoist`: z of the edge at
 * the pole; `len` and `top`/`h`: the cloth's size in pixels. The cloth runs along +z.
 */
const flagLayer = (design, { hoist, len, top, h }) => (c, { p }) => {
  const X = ((p[2] - hoist) / len) * 24, Y = ((top - p[1]) / h) * 16;
  return hex(FLAG_DESIGNS[design](Math.max(0, Math.min(23.99, X)), Math.max(0, Math.min(15.99, Y))));
};

/** Cloth bones cloth1..n hanging from the pole at (x, top, z), each `seg` pixels long. */
function clothBones(parent, [x, top, z], { segments, seg, h, mat = 'cloth', prefix = 'cloth' }) {
  const bones = [];
  for (let k = 1; k <= segments; k++) {
    const z0 = z + (k - 1) * seg;
    bones.push({ name: `${prefix}${k}`, parent: k === 1 ? parent : `${prefix}${k - 1}`, pivot: [x, top, z0], cubes: [{ origin: [x, top - h, z0], size: [0, h, seg], mat }] });
  }
  return bones;
}

// ---------------------------------------------------------------- flags

const FLAG_SEGMENTS = 4;
const flagModel = () => {
  const top = 46, seg = 6, h = 16;
  return {
    bones: [
      { name: 'root', pivot: [0, 0, 0] },
      {
        name: 'pole', parent: 'root', pivot: [0, 0, 0],
        cubes: [
          { origin: [-3, 0, -3], size: [6, 2, 6], mat: 'base' },
          { origin: [-1, 2, -1], size: [2, 46, 2], mat: 'pole' },
          { origin: [-1.5, 48, -1.5], size: [3, 2, 3], mat: 'finial' },
        ],
      },
      ...clothBones('pole', [0, top, 1], { segments: FLAG_SEGMENTS, seg, h }),
    ],
  };
};

const NAMES_FLAG = { jolly_roger: 'Jolly Roger', crossed_sabres: 'Crossed Sabres Flag', red_flag: 'Red Flag', navy_flag: 'Navy Ensign' };
export const FLAGS = Object.keys(FLAG_DESIGNS).map((design) => ({
  id: `${design}_flag`.replace('_flag_flag', '_flag'),
  design,
  name: NAMES_FLAG[design],
  size: [0.6, 3.1],
  health: 6,
  model: flagModel(),
  materials: {
    base: { base: '#5a5e66', layers: [mottle(0.08)] },
    pole: { base: '#6a4426', layers: [mottle(0.1), region('#4a2e18', ({ p }) => Math.round(p[1]) % 8 === 0)] },
    finial: { base: '#e8b830', layers: [mottle(0.1)] },
    cloth: { base: '#141414', shading: 0.04, layers: [flagLayer(design, { hoist: 1, len: 24, top: 46, h: 16 }), mottle(0.05, { scale: 3 })] },
  },
  anims: flagAnims(FLAG_SEGMENTS),
}));

// ---------------------------------------------------------------- ships

const PLANK = '#6a4426', PLANK_DARK = '#4a2e18';
/** Horizontal planking: a dark seam every `every` pixels up. */
const planks = (every = 2) => (c, { p, face }) => (face !== 'top' && face !== 'bottom' && Math.round(p[1] * 2) % (every * 2) === 0 ? hex(PLANK_DARK) : c);

/**
 * A ship's model: hull, deck, rails, a raised stern (castle), masts with yards and
 * sails, gun ports and a Jolly Roger at the main masthead. All sizes in pixels.
 */
function shipModel({ L, W, draft, deck, rail = 2, castle, masts, ports = 0, oars = false, flag = true, bowsprit = true }) {
  const h = draft + deck;
  const hull = [
    { origin: [-W / 2, -draft, -L / 2 + 4], size: [W, h, L - 8], mat: 'hull' },
    { origin: [-W / 2 + 1, -draft + 1, -L / 2 + 2], size: [W - 2, h - 1, 2], mat: 'hull' },
    { origin: [-W / 2 + 3, -draft + 2, -L / 2], size: [W - 6, h - 2, 2], mat: 'hull' },
    { origin: [-W / 2 + 5, -draft + 3, -L / 2 - 2], size: [W - 10, h - 2, 2], mat: 'hull' },
    { origin: [-W / 2 + 1, -draft + 1, L / 2 - 4], size: [W - 2, h - 1, 3], mat: 'hull' },
    // Deck and rails.
    { origin: [-W / 2 + 1, deck - 0.5, -L / 2 + 3], size: [W - 2, 0, L - 6], mat: 'deck' },
    { origin: [-W / 2, deck, -L / 2 + 4], size: [1, rail, L - 8], mat: 'rail' },
    { origin: [W / 2 - 1, deck, -L / 2 + 4], size: [1, rail, L - 8], mat: 'rail' },
    { origin: [-W / 2 + 3, deck, -L / 2 + 1], size: [W - 6, rail, 1], mat: 'rail' },
  ];
  if (bowsprit) hull.push({ origin: [-0.5, deck, -L / 2 - Math.round(L / 4)], size: [1, 1, Math.round(L / 4) + 2], mat: 'mast' });
  if (castle) {
    const z0 = L / 2 - 1 - castle.len;
    hull.push(
      { origin: [-W / 2, deck, z0], size: [W, castle.h, castle.len], mat: 'hull' },
      { origin: [-W / 2 + 1, deck + castle.h - 0.5, z0], size: [W - 2, 0, castle.len], mat: 'deck' },
      { origin: [-W / 2, deck + castle.h, z0], size: [1, rail, castle.len], mat: 'rail' },
      { origin: [W / 2 - 1, deck + castle.h, z0], size: [1, rail, castle.len], mat: 'rail' },
      { origin: [-W / 2, deck + castle.h, L / 2 - 2], size: [W, rail, 1], mat: 'rail' },
      // Stern windows and lanterns.
      { origin: [-W / 2 + 2, deck + 1, L / 2 - 1], size: [W - 4, castle.h - 2, 0], mat: 'windows' },
      { origin: [-W / 2 - 1, deck + castle.h + rail, L / 2 - 2], size: [1, 2, 1], mat: 'lantern' },
      { origin: [W / 2, deck + castle.h + rail, L / 2 - 2], size: [1, 2, 1], mat: 'lantern' },
    );
  } else {
    hull.push({ origin: [-W / 2 + 1, deck, L / 2 - 2], size: [W - 2, rail, 1], mat: 'rail' });
  }
  // Cannon muzzles out of the gun ports on both sides.
  const portZ = [];
  for (let k = 0; k < ports; k++) {
    const z = Math.round(-L / 2 + 10 + ((L - 20 - (castle?.len ?? 0) / 2) * (k + 0.5)) / ports);
    portZ.push(z);
    for (const side of [-1, 1]) hull.push({ origin: [side > 0 ? W / 2 : -W / 2 - 2, deck - 3, z - 1], size: [2, 2, 2], mat: 'gun' });
  }
  const bones = [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'hull', parent: 'root', pivot: [0, 0, 0], cubes: hull },
  ];
  // Masts, yards and sails.
  const sails = [];
  masts.forEach((m, k) => {
    const top = deck + m.h;
    bones.push({
      name: `mast${k + 1}`, parent: 'hull', pivot: [0, deck, m.z],
      cubes: [
        { origin: [-1, deck, m.z - 1], size: [2, m.h, 2], mat: 'mast' },
        ...m.yards.map((y) => ({ origin: [-y.w / 2, deck + y.at, m.z - 0.5], size: [y.w, 1, 1], mat: 'mast' })),
        ...(m.nest ? [{ origin: [-2.5, deck + m.nest, m.z - 2.5], size: [5, 2, 5], mat: 'rail' }] : []),
      ],
    });
    m.yards.forEach((y, j) => {
      const name = `sail${k + 1}_${j + 1}`;
      sails.push(name);
      bones.push({
        name, parent: `mast${k + 1}`, pivot: [0, deck + y.at, m.z],
        cubes: [{ origin: [-y.w / 2 + 1, deck + y.at - y.sail, m.z + 0.5], size: [y.w - 2, y.sail, 1], mat: m.skull === j ? 'sail_skull' : 'sail' }],
      });
    });
    if (flag && m.flag) bones.push(...clothBones(`mast${k + 1}`, [0, top - 1, m.z + 1], { segments: 3, seg: 4, h: 7, mat: 'flag' }));
  });
  if (oars) {
    for (const side of [-1, 1]) {
      const name = side > 0 ? 'oar_l' : 'oar_r';
      bones.push({
        name, parent: 'hull', pivot: [side * (W / 2), deck + 1, 0], rotation: [0, 0, side * 20],
        cubes: [
          { origin: [side > 0 ? W / 2 : -W / 2 - 14, deck + 0.5, -0.5], size: [14, 1, 1], mat: 'oar' },
          { origin: [side > 0 ? W / 2 + 10 : -W / 2 - 14, deck, -1.5], size: [4, 2, 3], mat: 'oar' },
        ],
      });
    }
  }
  const flagMast = masts.find((m) => m.flag);
  return { model: { bones }, sails, portZ, flagAt: flagMast ? { hoist: flagMast.z + 1, top: deck + flagMast.h - 1 } : null };
}

/** The materials every ship shares; `sail` is the canvas colour. */
function shipMaterials({ paint, sail, skullSail, flagAt, stripeY }) {
  const canvas = { base: sail, shading: 0.06, layers: [mottle(0.05, { scale: 4 }), region(shade(hex(sail), 0.85), ({ p }) => Math.round(p[0]) % 6 === 0)] };
  return {
    hull: { base: PLANK, layers: [mottle(0.1), planks(2), region(paint, ({ p, face }) => face !== 'top' && face !== 'bottom' && p[1] >= stripeY && p[1] < stripeY + 2), region('#2a2018', ({ p }) => p[1] < -1)] },
    deck: { base: '#a87a4a', layers: [mottle(0.08), region('#7a5432', ({ p }) => Math.round(p[0]) % 3 === 0)] },
    rail: { base: PLANK_DARK, layers: [mottle(0.08)] },
    mast: { base: '#7a5230', layers: [mottle(0.1)] },
    sail: canvas,
    sail_skull: skullSail
      ? { ...canvas, layers: [...canvas.layers, (c, { p, cube }) => {
        const [x0, y0] = cube.origin, [w, hh] = cube.size;
        const u = (p[0] - x0) / w, v = 1 - (p[1] - y0) / hh;
        const X = u * 24, Y = 1 + v * 15;
        const col = FLAG_DESIGNS.jolly_roger(Math.min(23.9, Math.max(0, X)), Math.min(15.9, Y));
        return col === SKULL ? hex(skullSail) : c;
      }] }
      : canvas,
    windows: { base: '#f0c860', shading: 0, layers: [region(PLANK_DARK, ({ i, j }) => i % 3 === 0 || j % 3 === 0)] },
    lantern: { base: '#f0c860', glow: true, shading: 0 },
    gun: '#1e1e22',
    oar: { base: '#9a7046', layers: [mottle(0.08)] },
    flag: { base: '#141414', shading: 0.04, layers: flagAt ? [flagLayer('jolly_roger', { hoist: flagAt.hoist, len: 12, top: flagAt.top, h: 7 })] : [] },
  };
}

/**
 * A ship. `sea` holds the numbers for the shared sea model (src/lib/sea.mjs):
 * top speed (blocks/tick), how fast it gets there, how fast it turns (degrees/tick),
 * and whether it is rowed (no wind) or sailed.
 */
function ship(o) {
  const built = shipModel(o.hull);
  const k = o.scale / 16;
  const blocks = (v) => Math.round(v * k * 1000) / 1000;
  return {
    id: o.id,
    name: o.name,
    scale: o.scale,
    size: o.size,
    health: o.health,
    sea: o.sea,
    // Seats in blocks from the entity's origin (the first is the helm).
    seats: o.seats.map(([x, y, z]) => [blocks(x), blocks(y), blocks(z)]),
    // Where the broadside's balls leave: blocks out to the side, up, and along.
    guns: built.portZ.map((z) => ({ out: blocks(o.hull.W / 2 + 2), up: blocks(o.hull.deck - 2), along: blocks(z) })),
    model: built.model,
    materials: shipMaterials({ ...o.paint, flagAt: built.flagAt }),
    anims: o.hull.oars
      ? { ...shipAnims({ sails: [], flag: 0 }), sail: rowing() }
      : shipAnims({ sails: built.sails, flag: built.flagAt ? 3 : 0 }),
  };
}

function rowing() {
  const keys = (side) => {
    const out = {};
    for (let i = 0; i <= 8; i++) {
      const p = i / 8, a = Math.sin(p * Math.PI * 2);
      out[(p * 1.2).toFixed(2)] = [0, side * 30 * a, side * (20 + 12 * Math.cos(p * Math.PI * 2))].map((n) => Math.round(n * 100) / 100);
    }
    return out;
  };
  return { loop: true, animation_length: 1.2, bones: { oar_l: { rotation: keys(1) }, oar_r: { rotation: keys(-1) } } };
}

export const rowboat = ship({
  id: 'rowboat',
  name: 'Rowboat',
  scale: 1,
  size: [1.6, 0.7],
  health: 40,
  sea: { top: 0.24, accel: 0.03, turn: 3.6, rowed: true, reverse: 0.5 },
  hull: { L: 36, W: 14, draft: 3, deck: 4, rail: 2, masts: [], oars: true, flag: false, bowsprit: false },
  seats: [[0, 3, 7], [0, 3, -6]],
  paint: { paint: '#2a5a8a', sail: '#e8e0c8', stripeY: 3 },
});

export const sloop = ship({
  id: 'pirate_sloop',
  name: 'Pirate Sloop',
  scale: 2,
  size: [2.6, 1.6],
  health: 120,
  sea: { top: 0.46, accel: 0.012, turn: 2.4, rowed: false, reverse: 0.08 },
  hull: {
    L: 48, W: 16, draft: 4, deck: 4, rail: 2, ports: 1,
    masts: [{ z: -4, h: 40, flag: true, yards: [{ at: 36, w: 20, sail: 15 }, { at: 18, w: 24, sail: 15 }] }],
  },
  seats: [[0, 5, 18], [3, 5, 8], [-3, 5, 2], [0, 5, -12]],
  paint: { paint: '#1a1a1a', sail: '#e8e0c8', stripeY: 2 },
});

export const galleon = ship({
  id: 'pirate_galleon',
  name: 'Pirate Galleon',
  scale: 3,
  size: [4.0, 2.4],
  health: 300,
  sea: { top: 0.4, accel: 0.007, turn: 1.4, rowed: false, reverse: 0.05 },
  hull: {
    L: 64, W: 20, draft: 5, deck: 5, rail: 2, ports: 3, castle: { len: 14, h: 5 },
    masts: [
      { z: -16, h: 34, yards: [{ at: 30, w: 18, sail: 11 }, { at: 16, w: 22, sail: 12 }] },
      { z: 2, h: 44, flag: true, nest: 36, skull: 1, yards: [{ at: 33, w: 22, sail: 12 }, { at: 18, w: 28, sail: 15 }] },
      { z: 20, h: 24, yards: [{ at: 20, w: 16, sail: 11 }] },
    ],
  },
  seats: [[0, 11, 26], [5, 11, 21], [-5, 6, 12], [5, 6, 8], [-5, 6, -2], [5, 6, -8], [-5, 6, -14], [0, 6, -24]],
  paint: { paint: '#8a1a1a', sail: '#2a2624', skullSail: '#e8e0d0', stripeY: 2 },
});

export const SHIPS = [rowboat, sloop, galleon];

// ---------------------------------------------------------------- the cannon

export const cannon = {
  id: 'cannon',
  name: 'Cannon',
  size: [1.0, 1.0],
  health: 20,
  model: {
    bones: [
      { name: 'root', pivot: [0, 0, 0] },
      {
        name: 'carriage', parent: 'root', pivot: [0, 0, 0],
        cubes: [
          { origin: [-5, 3, -8], size: [2, 5, 16], mat: 'wood' },
          { origin: [3, 3, -8], size: [2, 5, 16], mat: 'wood' },
          { origin: [-3, 3, -6], size: [6, 2, 12], mat: 'wood' },
          // Four wheels with iron rims.
          { origin: [-7, 0, -7], size: [2, 6, 6], mat: 'wheel' },
          { origin: [5, 0, -7], size: [2, 6, 6], mat: 'wheel' },
          { origin: [-7, 0, 2], size: [2, 6, 6], mat: 'wheel' },
          { origin: [5, 0, 2], size: [2, 6, 6], mat: 'wheel' },
          { origin: [-6, 2, -5], size: [12, 2, 2], mat: 'iron' },
          { origin: [-6, 2, 4], size: [12, 2, 2], mat: 'iron' },
        ],
      },
      {
        name: 'barrel', parent: 'carriage', pivot: [0, 9, 0], rotation: [-8, 0, 0],
        cubes: [
          { origin: [-3, 6, -6], size: [6, 6, 14], mat: 'bronze' },
          { origin: [-2.5, 6.5, -14], size: [5, 5, 8], mat: 'bronze' },
          { origin: [-3, 6, -15], size: [6, 6, 1], mat: 'bronze_ring' },
          { origin: [-1.5, 7.5, -15.05], size: [3, 3, 0], mat: 'bore' },
          { origin: [-1, 7.5, 8], size: [2, 3, 2], mat: 'bronze_ring' },
          { origin: [-4, 8, -1], size: [8, 2, 2], mat: 'iron' },
        ],
      },
    ],
  },
  materials: {
    wood: { base: '#7a5230', layers: [mottle(0.1), planks(3)] },
    wheel: { base: '#6a4426', layers: [mottle(0.08), region('#3a3a40', ({ i, j, fw, fh, face }) => (face === 'left' || face === 'right') && (i === 0 || j === 0 || i === fw - 1 || j === fh - 1))] },
    iron: '#3a3a40',
    bronze: { base: '#2a2a2e', layers: [mottle(0.1), region('#4a4a50', ({ face }) => face === 'top')] },
    bronze_ring: '#3e3e44',
    bore: '#0a0a0a',
  },
  anims: cannonAnims(),
};

// ---------------------------------------------------------------- shots

/**
 * Numbers for the cannon and the broadsides (both editions): the ball's speed
 * (blocks/tick), its gravity, the cannon's elevations (sneak and use to step through
 * them), the explosion, and the chain shot's damage.
 */
export const GUNNERY = {
  speed: 2.2,
  gravity: 0.05,
  drag: 0.99,
  elevations: [4, 10, 18, 28],
  muzzle: { forward: 1.0, up: 0.6 },
  cooldown: 2.5,
  broadsideCooldown: 4,
  explosion: 2.0,
  ballDamage: 10,
  chainDamage: 14,
  shipDamage: 30,
};

const ball = (id, mat) => ({
  id,
  size: [0.3, 0.3],
  model: { bones: [{ name: 'root', pivot: [0, 0, 0] }, { name: 'ball', parent: 'root', pivot: [0, 2, 0], cubes: [{ origin: [-2, 0, -2], size: [4, 4, 4], mat }] }] },
  materials: { iron: { base: '#2a2a2e', layers: [mottle(0.15)] }, chain: { base: '#3a3a40', layers: [region('#6a6a70', ({ i, j }) => (i + j) % 2 === 0)] }, lead: '#5a5e66' },
  anims: {},
});
export const cannonball = ball('cannonball', 'iron');
export const chainShot = ball('chain_shot', 'chain');
export const musketBall = { ...ball('musket_ball', 'lead'), size: [0.2, 0.2] };
musketBall.model = { bones: [{ name: 'root', pivot: [0, 0, 0] }, { name: 'ball', parent: 'root', pivot: [0, 1, 0], cubes: [{ origin: [-1, 0, -1], size: [2, 2, 2], mat: 'lead' }] }] };

export const SHOTS = [cannonball, chainShot, musketBall];

/** Everything here that has a model, for the build. */
export const MACHINES = [...SHIPS, cannon, ...FLAGS, ...SHOTS];

