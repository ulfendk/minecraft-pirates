// The Flintlock Pistol and the Musket: each shot takes one Lead Shot and the gun must
// be reloaded (a cooldown) before the next. The musket ball is a projectile; the
// damage is done here when it hits, from the gun that fired it (or the Gunner's own).
import { system, world } from '@minecraft/server';
import { BEINGS, GEAR } from './data.js';
import { add, centre, isCreative, NS, safely, scale, takeItems, tell } from './util.js';

const BALL = `${NS}:musket_ball`;
const DEFAULT_DAMAGE = 5;
/** Ball entity id -> damage it does (the ball JSON itself only does 1). */
const ballDamage = new Map();
/** player id + gun -> tick it can fire again (the item cooldown is only a picture). */
const ready = new Map();

/** Fire a musket ball from `shooter` along `dir` (a unit vector). */
export function fireBall(shooter, dir, { damage, speed, spread = 0 }) {
  const eye = safely(() => shooter.getHeadLocation()) ?? centre(shooter);
  const from = add(eye, add(scale(dir, 0.8), { x: 0, y: -0.1, z: 0 }));
  const ball = shooter.dimension.spawnEntity(BALL, from);
  ballDamage.set(ball.id, damage);
  const p = ball.getComponent('minecraft:projectile');
  p.owner = shooter;
  p.shoot(scale(dir, speed), { uncertainty: spread });
  return ball;
}

function smoke(entity) {
  const eye = safely(() => entity.getHeadLocation()) ?? centre(entity);
  const view = safely(() => entity.getViewDirection()) ?? { x: 0, y: 0, z: 1 };
  const at = add(eye, scale(view, 1.2));
  for (let k = 0; k < 4; k++) safely(() => entity.dimension.spawnParticle('minecraft:basic_smoke_particle', add(at, { x: (Math.random() - 0.5) * 0.4, y: (Math.random() - 0.5) * 0.3, z: (Math.random() - 0.5) * 0.4 })));
  safely(() => entity.dimension.playSound('random.explode', at, { pitch: 2, volume: 0.6 }));
}

/** A player fires a gun: needs Lead Shot (not in creative) and a loaded gun. */
export function shoot(player, gun) {
  const key = `${player.id}:${gun.id}`;
  const now = system.currentTick;
  if (now < (ready.get(key) ?? 0)) return tell(player, `${NS}.hud.reload`), false;
  if (!isCreative(player) && !takeItems(player, `${NS}:lead_shot`, 1)) {
    tell(player, `${NS}.hud.no_ammo`, { translate: `item.${NS}:lead_shot.name` });
    player.playSound('random.click', { pitch: 1.6 });
    return false;
  }
  ready.set(key, now + Math.round(gun.gun.cooldown * 20));
  fireBall(player, player.getViewDirection(), gun.gun);
  smoke(player);
  return true;
}

export function setupGuns() {
  world.afterEvents.itemUse.subscribe(({ source: player, itemStack: item }) => {
    const gear = item && GEAR[item.typeId];
    if (gear?.kind !== 'gun' || player.typeId !== 'minecraft:player') return;
    safely(() => shoot(player, gear));
  });

  // Balls shot by Gunners: note their damage, puff smoke and play the shooting animation.
  world.afterEvents.entitySpawn.subscribe(({ entity }) => {
    if (entity.typeId !== BALL || ballDamage.has(entity.id)) return;
    safely(() => {
      const owner = entity.getComponent('minecraft:projectile')?.owner;
      const being = owner && BEINGS[owner.typeId];
      ballDamage.set(entity.id, being?.weapon?.damage ?? DEFAULT_DAMAGE);
      if (owner) smoke(owner);
      if (being?.anims.includes('attack')) owner.playAnimation(`animation.${NS}.${being.id}.attack`);
    });
  });

  world.afterEvents.projectileHitEntity.subscribe((event) => {
    const { projectile, source } = event;
    if (safely(() => projectile.typeId) !== BALL) return;
    const damage = ballDamage.get(projectile.id) ?? DEFAULT_DAMAGE;
    ballDamage.delete(projectile.id);
    const hit = event.getEntityHit()?.entity;
    if (!hit?.isValid) return;
    safely(() => hit.applyDamage(damage, { cause: 'projectile', ...(source?.isValid ? { damagingEntity: source } : {}) }));
  });
  world.afterEvents.projectileHitBlock.subscribe(({ projectile, location, dimension }) => {
    if (safely(() => projectile.typeId) !== BALL) return;
    ballDamage.delete(projectile.id);
    safely(() => dimension.spawnParticle('minecraft:basic_smoke_particle', location));
  });
  system.runInterval(() => {
    if (ballDamage.size > 500) ballDamage.clear();
  }, 200);
}

export const testing = { ballDamage };
