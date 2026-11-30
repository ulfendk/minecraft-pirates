// Sails every ship near a player, every tick: reads the helmsman's keys, runs the
// shared sea model (sea.js, the same as the Java edition's Sea.java) and moves the
// entity. Ships have no gravity and no input component of their own. Also: the
// broadside (use a Cannonball aboard), and picking a ship up (sneak and hit it).
import { ItemStack, system, world } from '@minecraft/server';
import { broadsideSide, compass, gunPlacement, initial, kmh, step, wind } from './sea.js';
import { GUNNERY, SHIPS } from './data.js';
import { launch } from './flight.js';
import { ammoOf, boom } from './cannon.js';
import { blockAt, forEachDimension, isCreative, isWater, NS, safely, takeItems, tell } from './util.js';

/** ship id -> { s, props, broadsideAt, greeted } */
const ships = new Map();

function stateOf(e) {
  let p = ships.get(e.id);
  if (!p) {
    p = { s: initial(e.getRotation().y), sailing: undefined, broadsideAt: 0, greeted: null };
    ships.set(e.id, p);
  }
  return p;
}

export const shipState = (e) => ships.get(e.id)?.s;
export const ridersOf = (e) => safely(() => e.getComponent('minecraft:rideable')?.getRiders()) ?? [];
const helmsman = (e) => ridersOf(e).find((r) => r.typeId === 'minecraft:player');

function readInput(pilot) {
  if (!pilot) return { fwd: 0, side: 0 };
  try {
    const mv = pilot.inputInfo.getMovementVector();
    return { fwd: Math.abs(mv.y) < 0.3 ? 0 : Math.sign(mv.y), side: Math.abs(mv.x) < 0.3 ? 0 : Math.sign(mv.x) };
  } catch {
    return { fwd: 0, side: 0 };
  }
}

/** Where the ship is: afloat, pushed under, aground or in the air. */
export function environment(e) {
  const { x, y, z } = e.location;
  const below = blockAt(e.dimension, x, y - 0.05, z);
  const inWater = isWater(blockAt(e.dimension, x, y + 0.05, z));
  const floating = isWater(below) && !inWater;
  const grounded = !!below && !below.isAir && !below.isLiquid;
  return { floating, inWater, grounded, wind: wind(world.getAbsoluteTime()) };
}

export function sail(e, input) {
  const spec = SHIPS[e.typeId];
  const p = stateOf(e);
  const env = environment(e);
  // Moored with nobody aboard: leave it be.
  if (!input.pilot && env.floating && p.s.speed === 0 && p.s.sail === 0) return p;
  const r = step(p.s, input, spec.sea, env);
  p.s = r.state;
  safely(() => {
    e.clearVelocity();
    e.applyImpulse({ x: r.vx, y: r.vy, z: r.vz });
    e.setRotation({ x: 0, y: r.state.yaw });
  });
  const sailing = spec.sea.rowed ? Math.abs(r.state.speed) > 0.02 : r.state.sail > 0.15;
  if (sailing !== p.sailing) {
    p.sailing = sailing;
    safely(() => e.setProperty(`${NS}:sailing`, sailing));
  }
  return p;
}

function hud(pilot, e, p) {
  const spec = SHIPS[e.typeId];
  const env = environment(e);
  if (env.grounded && !env.floating) return tell(pilot, `${NS}.hud.beached`);
  if (spec.sea.rowed) return tell(pilot, `${NS}.hud.rowboat`, kmh(p.s.speed));
  const w = wind(world.getAbsoluteTime());
  tell(pilot, `${NS}.hud.ship`, `${Math.round(p.s.sail * 100)}%`, kmh(p.s.speed), { translate: `${NS}.dir.${compass(w.yaw)}` });
}

function tick() {
  const now = system.currentTick;
  forEachDimension((dim) => {
    for (const e of dim.getEntities({ families: ['ship'] })) {
      if (!SHIPS[e.typeId]) continue;
      const pilot = helmsman(e);
      const input = { ...readInput(pilot), pilot: !!pilot };
      const p = safely(() => sail(e, input));
      if (!p) continue;
      if (pilot && now % 5 === 0) {
        if (p.greeted !== pilot.id) {
          p.greeted = pilot.id;
          safely(() => pilot.sendMessage({ translate: SHIPS[e.typeId].sea.rowed ? `${NS}.hud.oars` : `${NS}.hud.helm` }));
        }
        hud(pilot, e, p);
      }
      if (!pilot) p.greeted = null;
    }
  });
}

/**
 * Fire every gun on one side of the ship: the side `lookYaw` looks to. Returns the
 * number of balls fired (0 if the guns are still being loaded or there are none).
 */
export function broadside(ship, lookYaw, kind = 'cannonball', owner) {
  const spec = SHIPS[ship.typeId];
  const p = stateOf(ship);
  if (!spec.guns.length) return 0;
  const now = system.currentTick;
  if (now < p.broadsideAt) return -1;
  p.broadsideAt = now + GUNNERY.broadsideCooldown * 20;
  const yaw = ship.getRotation().y;
  const side = broadsideSide(yaw, lookYaw);
  const v = GUNNERY.speed;
  const shipVel = safely(() => ship.getVelocity()) ?? { x: 0, y: 0, z: 0 };
  spec.guns.forEach((g, k) => {
    const { at, dir } = gunPlacement(ship.location, yaw, g, side, GUNNERY.elevations[1]);
    system.runTimeout(() => safely(() => {
      launch(ship.dimension, kind, at, { x: dir.x * v + shipVel.x, y: dir.y * v, z: dir.z * v + shipVel.z }, { owner, ignore: [ship.id, ...ridersOf(ship).map((r) => r.id)] });
      boom(ship.dimension, at, 2);
    }), k * 3);
  });
  return spec.guns.length;
}

export function setupShips() {
  system.runInterval(tick, 1);

  // Aboard a ship, a Cannonball (or Chain Shot) fires a broadside.
  world.afterEvents.itemUse.subscribe(({ source: player, itemStack: item }) => {
    if (player.typeId !== 'minecraft:player') return;
    const kind = item?.typeId === `${NS}:cannonball` ? 'cannonball' : item?.typeId === `${NS}:chain_shot` ? 'chain_shot' : null;
    if (!kind) return;
    const ship = safely(() => player.getComponent('minecraft:riding')?.entityRidingOn);
    if (!ship || !SHIPS[ship.typeId]) return;
    safely(() => {
      if (!SHIPS[ship.typeId].guns.length) return tell(player, `${NS}.hud.no_guns`);
      const n = broadside(ship, player.getRotation().y, kind, player);
      if (n < 0) return tell(player, `${NS}.hud.reloading`);
      if (!isCreative(player)) takeItems(player, `${NS}:${kind}`, 1);
      tell(player, `${NS}.hud.broadside`);
    });
  });

  // Sneak and hit a ship with nobody aboard to pick it up.
  world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: player, hitEntity: ship }) => {
    if (player?.typeId !== 'minecraft:player' || !SHIPS[ship?.typeId] || !player.isSneaking) return;
    safely(() => {
      if (ridersOf(ship).length) return;
      const at = ship.location;
      ships.delete(ship.id);
      ship.remove();
      if (!isCreative(player)) player.dimension.spawnItem(new ItemStack(ship.typeId, 1), at);
    });
  });

  // Ships, cannons and flags are put down facing the way the player who put them down looks.
  world.afterEvents.entitySpawn.subscribe(({ entity }) => {
    safely(() => {
      if (!entity.typeId.startsWith(`${NS}:`) || !(SHIPS[entity.typeId] || entity.typeId === `${NS}:cannon` || entity.typeId.endsWith('_flag'))) return;
      const [player] = entity.dimension.getPlayers({ location: entity.location, maxDistance: 8, closest: 1 });
      if (player) entity.setRotation({ x: 0, y: player.getRotation().y });
    });
  });
  world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => ships.delete(removedEntityId));
}

export { ammoOf };
