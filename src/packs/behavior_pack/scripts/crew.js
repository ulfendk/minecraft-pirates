// The crew and the parrot, the parts entity JSON can't do:
//  - the Captain rallies the crew when hurt (speed and strength for every pirate near)
//  - the tame Parrot squawks when something hostile comes near, and rides on its
//    owner's shoulder (sneak and use it with an empty hand; sneak again to let it down)
//  - the markers in the camps and ships call up their pirates when a player comes near
//  - rum: dizzy, then strong
import { Difficulty, system, world } from '@minecraft/server';
import { BEINGS, MARKED, RUM } from './data.js';
import { forEachDimension, isLiving, NS, safely, tell } from './util.js';

const anim = (being, name) => `animation.${NS}.${being.id}.${name}`;
const play = (entity, being, name) => {
  if (being.anims.includes(name)) safely(() => entity.playAnimation(anim(being, name)));
};

/** entity id -> tick its power is ready again */
const cooldowns = new Map();
function ready(entity, seconds) {
  const now = system.currentTick;
  if (now < (cooldowns.get(entity.id) ?? 0)) return false;
  cooldowns.set(entity.id, now + seconds * 20);
  return true;
}

/** The Captain's rally: every pirate within the radius is faster and stronger for a while. Returns how many. */
export function rally(captain, being = BEINGS[captain.typeId]) {
  const r = being.rally;
  if (!ready(captain, r.cooldown)) return 0;
  play(captain, being, 'cast');
  captain.dimension.playSound('mob.evocation_illager.prepare_attack', captain.location, { pitch: 0.7, volume: 2 });
  const crew = captain.dimension.getEntities({ location: captain.location, maxDistance: r.radius, families: ['pirate'] });
  for (const e of crew) {
    safely(() => e.addEffect('speed', r.seconds * 20, { amplifier: 0 }));
    safely(() => e.addEffect('strength', r.seconds * 20, { amplifier: 0 }));
  }
  for (const p of captain.dimension.getPlayers({ location: captain.location, maxDistance: r.radius + 8 })) tell(p, `${NS}.rally`);
  return crew.length;
}

const ownerOf = (e) => safely(() => e.getComponent('minecraft:tameable')?.tamedToPlayer);
const isParrot = (e) => BEINGS[e?.typeId]?.shoulder;

/** The lookout: a tame parrot squawks when a monster is near. Returns true if it did. */
export function lookout(parrot, being = BEINGS[parrot.typeId]) {
  const owner = ownerOf(parrot);
  if (!owner?.isValid) return false;
  const near = parrot.dimension.getEntities({ location: parrot.location, maxDistance: being.lookout.radius, families: ['monster'], closest: 1 })
    .find((e) => isLiving(e));
  if (!near || !ready(parrot, being.lookout.cooldown)) return false;
  play(parrot, being, 'squawk');
  parrot.dimension.playSound('mob.parrot.idle', parrot.location, { pitch: 1.5, volume: 1.5 });
  tell(owner, `${NS}.squawk`);
  return true;
}

/** player id -> { parrot, at, sneaking } */
const perches = new Map();

export function perch(player, parrot) {
  const r = player.getComponent('minecraft:rideable');
  if (!r || !r.addRider(parrot)) return false;
  perches.set(player.id, { parrot, at: system.currentTick, sneaking: true });
  tell(player, `${NS}.perch`);
  return true;
}

/** A marker in a camp or a ship: call up its pirate, then it is gone. */
function muster(block) {
  const id = block.typeId.split(':')[1].replace(/^marker_/, '');
  if (!MARKED.includes(id) || world.getDifficulty() === Difficulty.Peaceful) return;
  const { x, y, z } = block.location;
  block.setType('minecraft:air');
  const pirate = block.dimension.spawnEntity(`${NS}:${id}`, { x: x + 0.5, y, z: z + 0.5 });
  safely(() => pirate.triggerEvent(`${NS}:stay`));
}

export function setupCrew() {
  system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
    const call = ({ block }) => safely(() => muster(block));
    blockComponentRegistry.registerCustomComponent(`${NS}:crew_marker`, { onTick: call, onRandomTick: call });
  });

  world.afterEvents.entityHurt.subscribe(({ hurtEntity }) => {
    const being = BEINGS[hurtEntity.typeId];
    if (being?.power === 'rally' && hurtEntity.isValid) safely(() => rally(hurtEntity, being));
  });

  // Sneak and use your tame parrot with an empty hand: up onto your shoulder.
  world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
    const { player, target, itemStack } = event;
    if (!isParrot(target) || !player.isSneaking || itemStack) return;
    if (safely(() => target.getComponent('minecraft:tameable')?.tamedToPlayerId) !== player.id) return;
    event.cancel = true;
    system.run(() => safely(() => perch(player, target)));
  });

  system.runInterval(() => {
    forEachDimension((dim) => {
      for (const e of dim.getEntities({ families: ['parrot_tame'] })) {
        const being = BEINGS[e.typeId];
        if (being?.power === 'lookout') safely(() => lookout(e, being));
      }
    });
    const now = system.currentTick;
    for (const [id, t] of cooldowns) if (now - t > 20 * 120) cooldowns.delete(id);
  }, 10);

  // A fresh sneak lets the parrot down again.
  system.runInterval(() => {
    for (const [id, p] of perches) {
      const player = world.getEntity(id);
      if (!player?.isValid || !p.parrot.isValid) {
        perches.delete(id);
        continue;
      }
      const sneaking = player.isSneaking;
      if (sneaking && !p.sneaking && system.currentTick - p.at > 10) {
        safely(() => player.getComponent('minecraft:rideable').ejectRider(p.parrot));
        perches.delete(id);
        continue;
      }
      p.sneaking = sneaking;
    }
  }, 2);

  // Rum: dizzy first, then strong.
  world.afterEvents.itemCompleteUse.subscribe(({ itemStack, source }) => {
    if (itemStack?.typeId !== `${NS}:rum`) return;
    for (const e of RUM.effects) safely(() => source.addEffect(e.id, e.seconds * 20, { amplifier: e.amplifier }));
  });
}
