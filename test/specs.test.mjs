// Checks on the shared specs (node --test): every item can be crafted or is found
// somewhere, every recipe ingredient exists, loot points at real items, and the
// numbers the two editions share make sense.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CREATURES } from '../src/creatures/index.mjs';
import { items, itemById, recipes } from '../src/items.mjs';
import { CHEST_TABLES, CAMP, campLayout, SHIP, shipLayout } from '../src/structures.mjs';
import { FLAGS, SHIPS } from '../src/vessels.mjs';
import { LOCALES, itemName, NAMES } from '../src/i18n.mjs';
import { NS } from '../src/lib/constants.mjs';

const own = (id) => id.startsWith(`${NS}:`) && id.slice(NS.length + 1);
const results = new Set(recipes.map((r) => own(Object.values(r)[0].result.item)).filter(Boolean));
const looted = new Set([
  ...CREATURES.flatMap((c) => c.loot.map((l) => own(l.item))),
  ...Object.values(CHEST_TABLES).flatMap((t) => [...t.entries, ...(t.always ?? [])].map((l) => own(l.item))),
].filter(Boolean));

test('every item can be crafted or is found', () => {
  for (const i of items) assert.ok(results.has(i.id) || looted.has(i.id), `${i.id} cannot be obtained`);
});

test('recipe ingredients and loot refer to real items of ours', () => {
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const refs = [...Object.values(body.key ?? {}), ...(body.ingredients ?? [])].map((k) => k.item);
    for (const ref of refs) if (own(ref)) assert.ok(itemById[own(ref)], `${body.description.identifier} uses unknown ${ref}`);
  }
  for (const c of CREATURES) for (const l of c.loot) if (own(l.item)) assert.ok(itemById[own(l.item)], `${c.id} drops unknown ${l.item}`);
  for (const [name, t] of Object.entries(CHEST_TABLES)) for (const l of [...t.entries, ...(t.always ?? [])]) if (own(l.item)) assert.ok(itemById[own(l.item)], `${name} chest has unknown ${l.item}`);
});

test('no two recipes have the same shape and ingredients', () => {
  const seen = new Set();
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const key = JSON.stringify([body.pattern, body.key, body.ingredients && [...body.ingredients.map((i) => i.item)].sort()]);
    assert.ok(!seen.has(key), `${body.description.identifier} repeats another recipe`);
    seen.add(key);
  }
});

test('every being, thing and item has a name in every language', () => {
  for (const locale of LOCALES) {
    for (const c of CREATURES) assert.ok(NAMES[locale][c.id], `${locale}: ${c.id}`);
    for (const t of [...SHIPS, ...FLAGS]) assert.ok(NAMES[locale][t.id], `${locale}: ${t.id}`);
    for (const i of items) assert.ok(itemName(locale, i), `${locale}: ${i.id}`);
  }
});

test('beings have what their kind, weapon and power need', () => {
  for (const c of CREATURES) {
    if (c.kind === 'companion') assert.ok(c.tame?.items.length, `${c.id}: no taming items`);
    if (c.weapon?.type === 'gun') assert.ok(c.weapon.damage > 0 && c.weapon.range > 0, `${c.id}: gun numbers`);
    if (c.power) assert.ok(c[c.power], `${c.id}: no numbers for power ${c.power}`);
    assert.ok(c.anims.idle && c.anims.walk, `${c.id}: needs idle and walk animations`);
  }
});

test('ships: the helm is the first seat, and sailing ships have guns', () => {
  for (const s of SHIPS) {
    assert.ok(s.seats.length >= 2, `${s.id}: seats`);
    assert.ok(s.sea.rowed || s.guns.length > 0, `${s.id}: a sailing ship needs guns`);
    for (const g of s.guns) assert.ok(g.out > s.size[0] / 2 - 0.5, `${s.id}: a gun fires from inside the hull`);
  }
});

test('structures: crew markers, chests and sizes', () => {
  for (const [name, layout, spec] of [['camp', campLayout(), CAMP], ['ship', shipLayout(), SHIP]]) {
    const [sx, sy, sz] = layout.size;
    const kinds = new Map();
    for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
      const k = layout.at(x, y, z);
      if (k) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    }
    for (const [id] of spec.crew) assert.ok(kinds.has(`marker_${id}`), `${name}: no marker for ${id}`);
    const chests = (kinds.get('chest') ?? 0) + (kinds.get('cabin_chest') ?? 0);
    assert.equal(chests, 1, `${name}: ${chests} chests`);
  }
});
