// Treasure maps. Use one and it picks a spot a few hundred blocks away, and tells you
// how far and which way while you hold it. Come close and the treasure is buried a
// few blocks under the spot (a chest from structures/pirates/treasure); stand on it
// and the map says "Dig here!". The same rules as the Java edition (TreasureMapItem).
import { system, world } from '@minecraft/server';
import { compass, yawTo } from './sea.js';
import { TREASURE } from './data.js';
import { NS, safely, tell } from './util.js';

const MAP = `${NS}:treasure_map`;
const P = { x: `${NS}:tx`, z: `${NS}:tz`, y: `${NS}:ty`, dim: `${NS}:dim` };

/** The map in the player's hand and its slot, or nothing. */
function heldMap(player) {
  const inv = safely(() => player.getComponent('minecraft:inventory').container);
  const slot = player.selectedSlotIndex;
  const stack = inv?.getItem(slot);
  return stack?.typeId === MAP ? { inv, slot, stack } : null;
}

export function targetOf(stack) {
  const x = stack.getDynamicProperty(P.x);
  if (x === undefined) return null;
  return { x, z: stack.getDynamicProperty(P.z), y: stack.getDynamicProperty(P.y), dim: stack.getDynamicProperty(P.dim) };
}

/** Pick the treasure's spot for a new map, `TREASURE.min..max` blocks from `at`. */
export function chart(stack, at, dim) {
  const a = Math.random() * Math.PI * 2;
  const d = TREASURE.min + Math.random() * (TREASURE.max - TREASURE.min);
  stack.setDynamicProperty(P.x, Math.floor(at.x + Math.cos(a) * d));
  stack.setDynamicProperty(P.z, Math.floor(at.z + Math.sin(a) * d));
  stack.setDynamicProperty(P.dim, dim);
  return targetOf(stack);
}

/** Bury the chest under the spot, if its chunk is loaded. Returns the chest's y, or undefined. */
export function bury(dimension, t) {
  let top = safely(() => dimension.getTopmostBlock({ x: t.x, z: t.z }));
  if (!top) return undefined;
  // Through water and leaves down to the ground.
  let y = top.y;
  while (y > -60) {
    const b = dimension.getBlock({ x: t.x, y, z: t.z });
    if (b && !b.isAir && !b.isLiquid && !/leaves|log|grass|flower|snow/.test(b.typeId)) break;
    y--;
  }
  y -= TREASURE.depth;
  const s = world.structureManager.get(`${NS}:treasure`);
  if (!s) return undefined;
  world.structureManager.place(s, dimension, { x: t.x, y, z: t.z });
  return y;
}

function guide(player, held) {
  let t = targetOf(held.stack);
  if (!t) return;
  if (t.dim !== player.dimension.id) return tell(player, `${NS}.map.other_world`);
  const { x, z } = player.location;
  const d = Math.round(Math.hypot(t.x + 0.5 - x, t.z + 0.5 - z));
  const dir = { translate: `${NS}.dir.${compass(yawTo(x, z, t.x + 0.5, t.z + 0.5))}` };
  if (d < TREASURE.buryWithin && t.y === undefined) {
    const y = bury(player.dimension, t);
    if (y !== undefined) {
      held.stack.setDynamicProperty(P.y, y);
      held.inv.setItem(held.slot, held.stack);
      t = targetOf(held.stack);
    }
  }
  if (t.y !== undefined && d <= TREASURE.digWithin) return tell(player, `${NS}.map.dig`);
  if (d < TREASURE.buryWithin) {
    // A red X on the ground over the spot.
    const top = safely(() => player.dimension.getTopmostBlock({ x: t.x, z: t.z }));
    if (top) for (let k = -2; k <= 2; k++) for (const s of [1, -1]) safely(() => player.dimension.spawnParticle('minecraft:redstone_ore_dust_particle', { x: t.x + 0.5 + k * 0.4, y: top.y + 1.2, z: t.z + 0.5 + s * k * 0.4 }));
    return tell(player, `${NS}.map.near`, d, dir);
  }
  tell(player, `${NS}.map.far`, d, dir);
}

export function setupTreasure() {
  world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
    if (itemStack?.typeId !== MAP || player.typeId !== 'minecraft:player') return;
    safely(() => {
      const held = heldMap(player);
      if (!held) return;
      if (!targetOf(held.stack)) {
        const t = chart(held.stack, player.location, player.dimension.id);
        held.inv.setItem(held.slot, held.stack);
        const { x, z } = player.location;
        tell(player, `${NS}.map.new`, Math.round(Math.hypot(t.x - x, t.z - z)), { translate: `${NS}.dir.${compass(yawTo(x, z, t.x, t.z))}` });
        player.playSound('item.book.page_turn');
        return;
      }
      guide(player, held);
    });
  });
  system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
      const held = heldMap(player);
      if (held) safely(() => guide(player, held));
    }
  }, 10);
}
