// The pirates' places in the world, one layout each for both editions
// (tools/structure.mjs writes a Bedrock .mcstructure and a Java template):
//  - the Pirate Camp on a beach: a wrecked hull drawn up on the sand, a tent, a
//    campfire, barrels, and the camp's chest; the crew is about.
//  - the Pirate Ship at anchor in the ocean: a three-masted hull with black sails,
//    a captain's cabin at the stern (and his chest, with a treasure map), and a crew.
// Coordinates: x east, y up, z south. Layouts give a kind of block (BLOCKS in
// tools/structure.mjs) or null to leave the world as it is.
//
// Structures can't bring mobs with them on Bedrock, so marker blocks stand where the
// crew are: when a player first comes near, each calls up its pirate and is gone
// (scripts/crew.js). The Java templates have the pirates in them.

/** A small deterministic hash in [0, 1) so the camp is the same every build. */
function hash(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---------------------------------------------------------------- the camp

export const CAMP = {
  size: [15, 0, 15],
  skirt: 3, // sand under the camp, so it sits on uneven beaches
  clear: 7,
  bedrockChance: 260,
  javaSpacing: 24,
  javaSeparation: 8,
  chest: [11, 0, 12],
  crew: [['pirate_captain', [7, 0, 9]], ['pirate_deckhand', [4, 0, 7]], ['pirate_deckhand', [10, 0, 6]], ['pirate_gunner', [12, 0, 9]]],
};

export function campLayout() {
  const [sx, , sz] = CAMP.size;
  const S = CAMP.skirt, sy = S + CAMP.clear;
  const crew = new Map(CAMP.crew.map(([id, [x, h, z]]) => [`${x},${h},${z}`, id]));
  const at = (x, y, z) => {
    const h = y - S;
    // An oval of beach: sand down to the bottom, left alone outside it.
    const inside = ((x - 7) / 7.5) ** 2 + ((z - 7) / 7.5) ** 2 < 1;
    if (!inside) return null;
    if (h < 0) return h === -1 && hash(x, y, z) < 0.12 ? 'gravel' : 'sand';
    const who = crew.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    // The wreck: a hull on its side along the north of the camp (x 2..12, z 1..4).
    if (z >= 1 && z <= 4 && x >= 2 && x <= 12) {
      const end = x === 2 || x === 12;
      if (h === 0 && !end) return z === 1 || z === 4 ? 'hull' : 'hull_dark';
      if (h === 1 && (z === 1 || (z === 4 && hash(x, y, z) < 0.6)) && !end) return 'hull';
      if (h === 2 && z === 1 && hash(x, y, z) < 0.5 && !end) return 'hull_dark';
      if (end && h === 0 && (z === 2 || z === 3)) return 'hull';
    }
    // The broken mast leaning on it.
    if (x === 7 && z === 2 && h <= 3) return h === 0 ? 'hull_dark' : 'mast';
    // A tent of white wool: an A-frame along z at x 2..6, z 8..12, open to the north.
    if (z >= 8 && z <= 12 && x >= 2 && x <= 6) {
      const d = Math.abs(x - 4);
      if (h === 2 - d) return 'wool';
      if (h < 2 - d) return z === 12 ? 'wool' : 'air';
    }
    if (x === 9 && z === 9 && h === 0) return 'campfire';
    if (x === 11 && z === 12 && h === 0) return 'chest';
    if ((x === 12 && z === 12 && h === 0) || (x === 13 && z === 11 && h === 0) || (x === 12 && z === 12 && h === 1)) return 'barrel';
    // Logs to sit on round the fire.
    if (h === 0 && z === 11 && (x === 8 || x === 9)) return 'log_x';
    if (h === 0 && x === 11 && (z === 8 || z === 9)) return 'log_z';
    // A torch on a post by the tent.
    if (x === 7 && z === 12 && h === 0) return 'fence';
    if (x === 7 && z === 12 && h === 1) return 'torch';
    return h < CAMP.clear - 2 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the ship

export const SHIP = {
  size: [11, 24, 30],
  // Its keel lies this far below the top water block (sea level 63: water up to 62).
  keelY: 58,
  waterline: 4, // h of the top water block
  deck: 6,
  bedrockChance: 140,
  javaSpacing: 32,
  javaSeparation: 12,
  chest: [5, 7, 26],
  crew: [['pirate_captain', [5, 7, 23]], ['pirate_deckhand', [4, 7, 8]], ['pirate_deckhand', [6, 7, 14]], ['pirate_gunner', [5, 7, 18]], ['skeleton_pirate', [5, 2, 12]]],
};

export function shipLayout() {
  const [sx, sy, sz] = SHIP.size;
  const cx = 5, D = SHIP.deck;
  const stern = 27, bow = 4;
  const crew = new Map(SHIP.crew.map(([id, [x, h, z]]) => [`${x},${h},${z}`, id]));
  // Half the hull's breadth at each height and place along it.
  const half = (h, z) => {
    let hw = h === 0 ? 1 : h === 1 ? 2 : h === 2 ? 3 : 4;
    if (z < bow || z > stern) return -1;
    const fromBow = z - bow;
    if (fromBow < 5) hw = Math.min(hw, Math.max(0, Math.floor(fromBow * 0.9) - (h < 2 ? 1 : 0)));
    return hw;
  };
  const castleZ = 21;
  const at = (x, h, z) => {
    const dx = Math.abs(x - cx);
    const who = crew.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    // The bowsprit.
    if (x === cx && h === D + 1 && z < bow + 1 && z >= 0) return 'mast_z';
    // Masts and black sails, and the flag at the main masthead.
    for (const [mz, top] of [[9, D + 12], [15, D + 15], [24, D + 12]]) {
      if (x === cx && z === mz && h >= 1 && h <= top) return 'mast';
      if (z === mz + 1 && dx <= 3 && h >= D + 5 && h <= top - 2 && !(h === D + 9 && dx === 3)) return 'sail';
      if (z === mz && dx <= 4 && dx >= 1 && (h === top - 1 || h === D + 4)) return 'yard';
      if (mz === 15 && z >= mz + 1 && z <= mz + 3 && x === cx && (h === top || h === top - 1)) return h === top && z === mz + 2 ? 'flag_skull' : 'flag';
    }
    const hw = half(Math.min(h, D), z);
    if (hw < 0) return null;
    // Under the waterline the hull is a shell; outside it the sea is left alone.
    if (h <= D) {
      if (dx > hw) return null;
      if (h === D) return dx === hw || z === bow || z === stern ? 'hull' : 'deck';
      const shell = dx === hw || h === 0 || z === bow || z === stern;
      if (shell) return h === SHIP.waterline ? 'stripe' : 'hull';
      // The hold: dry, with a barrel or two and the drowned sailor who never left.
      if (h === 1 && (z === 11 || z === 18) && dx === hw - 1) return 'barrel';
      return 'air';
    }
    // The captain's cabin on the stern: walls, a door forward, windows aft, a roof deck.
    const ch = D + 4;
    if (z >= castleZ && z <= stern) {
      const hwc = half(D, z);
      if (dx > hwc) return null;
      if (h < ch) {
        const wall = dx === hwc || z === castleZ || z === stern;
        if (wall) {
          if (z === castleZ && dx === 0 && h <= D + 2) return 'air';
          if (z === stern && dx <= 1 && h === D + 2) return 'glass';
          if (dx === hwc && h === D + 2 && (z === 23 || z === 25)) return 'glass';
          return 'hull';
        }
        if (h === D + 1 && z === stern - 1 && dx === 1) return 'lantern';
        if (h === D + 1 && x === SHIP.chest[0] && z === SHIP.chest[2]) return 'cabin_chest';
        return 'air';
      }
      if (h === ch) return 'deck';
      if (h === ch + 1 && (dx === hwc || z === stern)) return 'rail';
      return h <= ch + 2 ? 'air' : null;
    }
    // Rails round the main deck.
    if (h === D + 1) return dx === hw ? 'rail' : 'air';
    if (h <= D + 3) return dx < hw ? 'air' : null;
    return null;
  };
  return { size: [sx, sy, sz], at: (x, y, z) => at(x, y, z) };
}

// ---------------------------------------------------------------- loot

/** The chests' loot, for both editions: { table: { rolls, entries, always? } }. */
export const CHEST_TABLES = {
  camp: {
    rolls: [3, 6],
    entries: [
      { item: 'pirates:pieces_of_eight', min: 2, max: 8, weight: 10 },
      { item: 'pirates:rum', min: 1, max: 3, weight: 8 },
      { item: 'pirates:lead_shot', min: 2, max: 8, weight: 8 },
      { item: 'gunpowder', min: 1, max: 4, weight: 8 },
      { item: 'pirates:cannonball', min: 1, max: 4, weight: 5 },
      { item: 'bread', min: 1, max: 3, weight: 6 },
      { item: 'pirates:cracker', min: 2, max: 6, weight: 6 },
      { item: 'gold_nugget', min: 2, max: 9, weight: 6 },
      { item: 'pirates:treasure_map', min: 1, max: 1, weight: 3 },
      { item: 'pirates:cutlass', min: 1, max: 1, weight: 2 },
      { item: 'pirates:tricorne', min: 1, max: 1, weight: 2 },
    ],
  },
  ship_cabin: {
    rolls: [4, 7],
    always: [{ item: 'pirates:treasure_map', min: 1, max: 1 }],
    entries: [
      { item: 'pirates:pieces_of_eight', min: 4, max: 12, weight: 10 },
      { item: 'gold_ingot', min: 1, max: 4, weight: 8 },
      { item: 'emerald', min: 1, max: 4, weight: 6 },
      { item: 'pirates:rum', min: 1, max: 3, weight: 6 },
      { item: 'pirates:cannonball', min: 2, max: 6, weight: 6 },
      { item: 'pirates:chain_shot', min: 1, max: 3, weight: 4 },
      { item: 'compass', min: 1, max: 1, weight: 3 },
      { item: 'pirates:flintlock_pistol', min: 1, max: 1, weight: 2 },
      { item: 'pirates:captains_hat', min: 1, max: 1, weight: 1 },
      { item: 'pirates:jolly_roger_flag', min: 1, max: 1, weight: 3 },
    ],
  },
  treasure: {
    rolls: [5, 8],
    always: [{ item: 'pirates:pieces_of_eight', min: 16, max: 32 }],
    entries: [
      { item: 'gold_ingot', min: 4, max: 10, weight: 10 },
      { item: 'gold_block', min: 1, max: 2, weight: 4 },
      { item: 'diamond', min: 1, max: 4, weight: 6 },
      { item: 'emerald', min: 3, max: 9, weight: 8 },
      { item: 'golden_apple', min: 1, max: 2, weight: 4 },
      { item: 'experience_bottle', min: 3, max: 8, weight: 5 },
      { item: 'pirates:captains_sabre', min: 1, max: 1, weight: 2 },
      { item: 'pirates:captains_hat', min: 1, max: 1, weight: 2 },
      { item: 'pirates:musket', min: 1, max: 1, weight: 2 },
      { item: 'enchanted_golden_apple', min: 1, max: 1, weight: 1 },
    ],
  },
};
