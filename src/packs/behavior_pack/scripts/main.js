import { ItemStack, system, world } from '@minecraft/server';
import { BEINGS, CAMP, FLAGS, ITEMS, SHIP, SHIPS } from './data.js';
import { initial, step } from './sea.js';
import { flying, setupFlight } from './flight.js';
import { fireCannon, setupCannon } from './cannon.js';
import { broadside, setupShips } from './ships.js';
import { fireBall, setupGuns, testing } from './guns.js';
import { rally, setupCrew } from './crew.js';
import { bury, setupTreasure } from './treasure.js';
import { LOG, NS, safely } from './util.js';

setupFlight();
setupCannon();
setupShips();
setupGuns();
setupCrew();
setupTreasure();

// ---------------------------------------------------------------- self test

/**
 * Used by tools/bds-test.sh (`scriptevent pirates:selftest`), after it has summoned
 * one of every entity: every being, ship, cannon and flag can be spawned and every
 * item exists; a ship sails; a cannon and a broadside fire; a gunner's ball is
 * tracked; the captain rallies his crew; a treasure chest can be buried.
 */
function selfTest() {
  const problems = [];
  const dim = world.getDimension('overworld');
  const at = { x: 0.5, y: -60, z: 20.5 };
  const spawned = {};
  for (const type of [...Object.keys(BEINGS), ...Object.keys(SHIPS), `${NS}:cannon`, ...FLAGS]) {
    const e = safely(() => dim.spawnEntity(type, at));
    if (!e?.isValid) problems.push(`could not spawn ${type}`);
    else spawned[type] = e;
  }
  for (const id of ITEMS) {
    try {
      new ItemStack(id, 1);
    } catch {
      problems.push(`missing item ${id}`);
    }
  }
  // The sea model: a sloop with full sails picks up speed.
  let s = initial(0);
  const sloop = SHIPS[`${NS}:pirate_sloop`];
  for (let t = 0; t < 100; t++) s = step(s, { fwd: 1, side: 0 }, sloop.sea, { floating: true, inWater: false, grounded: false, wind: { yaw: 0, strength: 1 } }).state;
  if (!(s.speed > sloop.sea.top * 0.5)) problems.push(`the sloop only reached ${s.speed}`);

  const cannon = spawned[`${NS}:cannon`];
  if (cannon) {
    const before = flying();
    if (!safely(() => fireCannon(cannon)) || flying() <= before) problems.push('the cannon did not fire');
  }
  const galleon = spawned[`${NS}:pirate_galleon`];
  if (galleon && safely(() => broadside(galleon, 90)) !== 3) problems.push('the galleon did not fire a broadside of 3');
  const gunner = spawned[`${NS}:pirate_gunner`];
  if (gunner) {
    const ball = safely(() => fireBall(gunner, { x: 1, y: 0, z: 0 }, { damage: 7, speed: 3 }));
    if (!ball || testing.ballDamage.get(ball.id) !== 7) problems.push('musket ball damage not recorded');
  }
  const captain = spawned[`${NS}:pirate_captain`];
  if (captain && !(safely(() => rally(captain)) >= 1)) problems.push('the captain did not rally');
  const y = safely(() => bury(dim, { x: 40, z: 40 }));
  if (y === undefined || dim.getBlock({ x: 40, y, z: 40 })?.typeId !== 'minecraft:chest') problems.push(`no treasure chest buried (y ${y})`);

  for (const e of Object.values(spawned)) safely(() => e.remove());
  console.log(problems.length ? `${LOG} selftest FAIL: ${problems.join('; ')}` : `${LOG} selftest PASS`);
}

/**
 * Used by tools/bds-test.sh: `scriptevent pirates:structuretest` puts a camp and a
 * ship down and checks a little later that their crews have come and their chests are there.
 */
function structureTest() {
  const dim = world.getDimension('overworld');
  const places = [
    { name: 'camp', corner: { x: 40, y: -64, z: -40 }, spec: CAMP, dy: CAMP.skirt },
    { name: 'ship', corner: { x: 70, y: -64, z: -40 }, spec: SHIP, dy: 0 },
  ];
  for (const p of places) {
    const s = world.structureManager.get(`${NS}:${p.name}`);
    if (!s) return console.log(`${LOG} structures FAIL: no ${p.name} structure`);
    world.structureManager.place(s, dim, p.corner);
  }
  let tries = 0;
  const check = system.runInterval(() => {
    const problems = [];
    for (const p of places) {
      const c = p.corner;
      for (const [id, [x, h, z]] of p.spec.crew) {
        const found = dim.getEntities({ type: `${NS}:${id}`, location: { x: c.x + x + 0.5, y: c.y + p.dy + h, z: c.z + z + 0.5 }, maxDistance: 3 });
        if (!found.length) problems.push(`no ${id} in the ${p.name}`);
      }
      const [x, h, z] = p.spec.chest;
      const chest = dim.getBlock({ x: c.x + x, y: c.y + p.dy + h, z: c.z + z })?.typeId;
      if (chest !== 'minecraft:chest') problems.push(`no chest in the ${p.name} (found ${chest})`);
    }
    if (problems.length && ++tries < 30) return;
    system.clearRun(check);
    console.log(problems.length ? `${LOG} structures FAIL: ${problems.join('; ')}` : `${LOG} structures PASS after ${tries + 1} s`);
  }, 20);
}

system.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id === `${NS}:selftest`) selfTest();
  if (event.id === `${NS}:structuretest`) safely(structureTest);
});

world.afterEvents.worldLoad.subscribe(() => console.log(`${LOG} loaded`));
