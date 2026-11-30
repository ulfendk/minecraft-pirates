// Cannonballs and chain shot, flown from here tick by tick along the same path as on
// Java (sea.js ballStep: moves, slows by 1 %, falls). Bedrock's own projectiles slow
// down far more, and the ranges would not hold. Fired by the cannon (cannon.js) and
// by ships' broadsides (ships.js).
import { system, world } from '@minecraft/server';
import { ballStep } from './sea.js';
import { GUNNERY, SHIPS } from './data.js';
import { add, floor, isLiving, mayGrief, NS, safely, scale } from './util.js';

const MAX_TICKS = 200;
const flights = new Map(); // ball id -> { ball, dimension, pos, vel, owner, ignore, kind, age }
const BALLS = [`${NS}:cannonball`, `${NS}:chain_shot`];

export const flying = () => flights.size;

/** Fly a ball of `kind` ('cannonball' or 'chain_shot') from `from` at `vel` (blocks/tick). */
export function launch(dimension, kind, from, vel, { owner, ignore = [] } = {}) {
  const ball = dimension.spawnEntity(`${NS}:${kind}`, from);
  flights.set(ball.id, { ball, dimension, pos: from, vel, owner, ignore: new Set(ignore), kind, age: 0 });
  return ball;
}

/** Does the ball stop in this block? Not in air or grass and flowers; it splashes into water. */
function stops(block) {
  if (!block || block.isAir) return false;
  if (block.isLiquid) return 'water';
  const id = block.typeId;
  return !/grass|fern|flower|tulip|poppy|dandelion|seagrass|kelp|vine|bush|torch/.test(id);
}

/** The entity's box: ships are wide, everything else about as wide as a player. */
function hitbox(e) {
  const at = e.location;
  const ship = SHIPS[e.typeId];
  const w = ship ? ship.width : 0.7;
  let h = 1.9;
  if (ship) h = 2.5;
  else safely(() => { h = Math.max(0.4, (e.getHeadLocation().y - at.y) / 0.85); });
  return { min: [at.x - w / 2, at.y, at.z - w / 2], max: [at.x + w / 2, at.y + h, at.z + w / 2] };
}

function inside(e, p) {
  const { min, max } = hitbox(e);
  const r = 0.25;
  return p.x > min[0] - r && p.x < max[0] + r && p.y > min[1] - r && p.y < max[1] + r && p.z > min[2] - r && p.z < max[2] + r;
}

/** Where the ball hits in this tick's move: it goes along the move in short steps. */
function hitThisTick(s) {
  const length = Math.hypot(s.vel.x, s.vel.y, s.vel.z);
  const steps = Math.max(1, Math.ceil(length / 0.25));
  try {
    const near = s.dimension.getEntities({ location: s.pos, maxDistance: length + 4, excludeTypes: BALLS })
      .filter((e) => e.id !== s.owner?.id && !s.ignore.has(e.id) && (isLiving(e) || SHIPS[e.typeId]) && e.typeId !== 'minecraft:item');
    for (let k = 1; k <= steps; k++) {
      const p = add(s.pos, scale(s.vel, k / steps));
      const entity = near.find((e) => inside(e, p));
      if (entity) return { entity, at: p };
      const stop = stops(s.dimension.getBlock(floor(p)));
      if (stop) return { at: p, water: stop === 'water' };
    }
  } catch {}
  return null;
}

function end(id, s) {
  flights.delete(id);
  safely(() => s.ball.remove());
}

/** What a ball does where it lands. */
export function land(s, hit) {
  const { dimension } = s;
  const source = s.owner?.isValid ? { damagingEntity: s.owner } : {};
  if (hit.water) {
    safely(() => dimension.playSound('random.splash', hit.at, { volume: 1.5, pitch: 0.8 }));
    for (let k = 0; k < 6; k++) safely(() => dimension.spawnParticle('minecraft:water_splash_particle', add(hit.at, { x: Math.random() - 0.5, y: 0.3, z: Math.random() - 0.5 })));
    return;
  }
  if (hit.entity) {
    const ship = SHIPS[hit.entity.typeId];
    const damage = ship ? GUNNERY.shipDamage : s.kind === 'chain_shot' ? GUNNERY.chainDamage : GUNNERY.ballDamage;
    safely(() => hit.entity.applyDamage(damage, { cause: ship ? 'override' : 'entityExplosion', ...source }));
  }
  if (s.kind === 'cannonball') {
    safely(() => dimension.createExplosion(hit.at, GUNNERY.explosion, { breaksBlocks: mayGrief(), causesFire: false, ...(s.owner?.isValid ? { source: s.owner } : {}) }));
  } else {
    safely(() => dimension.playSound('random.anvil_land', hit.at, { volume: 1, pitch: 0.6 }));
    safely(() => dimension.spawnParticle('minecraft:critical_hit_emitter', hit.at));
  }
}

function tick() {
  for (const [id, s] of flights) {
    if (!s.ball.isValid || ++s.age > MAX_TICKS) {
      end(id, s);
      continue;
    }
    const hit = hitThisTick(s);
    if (hit) {
      end(id, s);
      land(s, hit);
      continue;
    }
    const next = ballStep(s.pos, s.vel, GUNNERY);
    s.pos = next.pos;
    s.vel = next.vel;
    try {
      s.ball.teleport(s.pos);
      if (s.age % 2 === 0) s.dimension.spawnParticle('minecraft:basic_smoke_particle', s.pos);
    } catch {
      end(id, s);
    }
  }
}

export function setupFlight() {
  system.runInterval(tick, 1);
  // A ball left in the air when the world was closed has lost its flight: take it away.
  world.afterEvents.entityLoad.subscribe(({ entity }) => {
    safely(() => {
      if (BALLS.includes(entity.typeId) && !flights.has(entity.id)) entity.remove();
    });
  });
}
