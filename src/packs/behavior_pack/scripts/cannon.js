// The cannon. It is put down like a spawn egg and stays where it is. Use it with
// Cannonballs or Chain Shot in your inventory and it turns to where you look and
// fires; sneak and use it to step through its elevations (its range).
import { system, world } from '@minecraft/server';
import { GUNNERY } from './data.js';
import { launch } from './flight.js';
import { add, hasItem, isCreative, NS, safely, takeItems, tell } from './util.js';

const CANNON = `${NS}:cannon`;
const ELEVATION = `${NS}:elevation`;
const readyAt = new Map(); // cannon id -> tick it may fire again
const lastUse = new Map(); // player id -> tick of their last use (one click can be heard twice)

export const getElevation = (cannon) => cannon.getDynamicProperty(ELEVATION) ?? 1;

export function stepElevation(cannon, player) {
  const n = (getElevation(cannon) + 1) % GUNNERY.elevations.length;
  cannon.setDynamicProperty(ELEVATION, n);
  if (player) {
    tell(player, `${NS}.hud.elevation`, GUNNERY.elevations[n]);
    player.playSound('random.click', { pitch: 0.6 + n * 0.2 });
  }
  return n;
}

/** Which ammunition a player fires: what they hold if it is shot, else cannonballs, else chain shot. */
export function ammoOf(player) {
  if (!player) return 'cannonball';
  const held = safely(() => player.getComponent('minecraft:inventory').container.getItem(player.selectedSlotIndex)?.typeId);
  if (held === `${NS}:chain_shot` || held === `${NS}:cannonball`) return held.split(':')[1];
  if (hasItem(player, `${NS}:cannonball`)) return 'cannonball';
  if (hasItem(player, `${NS}:chain_shot`)) return 'chain_shot';
  return isCreative(player) ? 'cannonball' : null;
}

/** Fire the cannon; with a player, turn to where they look and use their shot. */
export function fireCannon(cannon, player) {
  const now = system.currentTick;
  if ((readyAt.get(cannon.id) ?? 0) > now) return false;
  const kind = ammoOf(player);
  if (!kind || (player && !isCreative(player) && !takeItems(player, `${NS}:${kind}`, 1))) {
    tell(player, `${NS}.hud.no_ammo`, { translate: `item.${NS}:cannonball.name` });
    player?.playSound('random.click', { pitch: 1.6 });
    return false;
  }
  readyAt.set(cannon.id, now + Math.round(GUNNERY.cooldown * 20));
  if (player) cannon.setRotation({ x: 0, y: player.getRotation().y });
  const yaw = (cannon.getRotation().y * Math.PI) / 180;
  const a = (GUNNERY.elevations[getElevation(cannon)] * Math.PI) / 180;
  const ahead = { x: -Math.sin(yaw), y: 0, z: Math.cos(yaw) };
  const from = add(cannon.location, { x: ahead.x * GUNNERY.muzzle.forward, y: GUNNERY.muzzle.up, z: ahead.z * GUNNERY.muzzle.forward });
  const v = GUNNERY.speed;
  launch(cannon.dimension, kind, from, { x: ahead.x * Math.cos(a) * v, y: Math.sin(a) * v, z: ahead.z * Math.cos(a) * v }, { owner: player, ignore: [cannon.id] });
  safely(() => cannon.playAnimation(`animation.${NS}.cannon.fire`));
  boom(cannon.dimension, from);
  return true;
}

/** The bang and the smoke of a gun going off. */
export function boom(dimension, at, volume = 1.4) {
  safely(() => dimension.playSound('random.explode', at, { pitch: 0.7, volume }));
  safely(() => dimension.spawnParticle('minecraft:large_explosion', at));
  for (let i = 0; i < 4; i++) safely(() => dimension.spawnParticle('minecraft:basic_smoke_particle', add(at, { x: Math.random() - 0.5, y: Math.random() * 0.5, z: Math.random() - 0.5 })));
}

export function setupCannon() {
  world.beforeEvents.playerInteractWithEntity.subscribe(({ player, target }) => {
    if (target?.typeId !== CANNON) return;
    const now = system.currentTick;
    if ((lastUse.get(player.id) ?? -10) > now - 4) return;
    lastUse.set(player.id, now);
    const sneaking = player.isSneaking;
    system.run(() => {
      if (!target.isValid || !player.isValid) return;
      if (sneaking) stepElevation(target, player);
      else fireCannon(target, player);
    });
  });
  world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => readyAt.delete(removedEntityId));
  world.afterEvents.playerLeave.subscribe(({ playerId }) => lastUse.delete(playerId));
}
