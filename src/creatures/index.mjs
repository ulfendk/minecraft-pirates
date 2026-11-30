// Every being in the add-on, in the order they appear in the creative menu and on the website.
import { captain, deckhand, gunner, skeletonPirate } from './pirates.mjs';
import { parrot } from './parrot.mjs';

export const CREATURES = [deckhand, gunner, captain, skeletonPirate, parrot];

export const KINDS = ['hostile', 'neutral', 'passive', 'companion'];
for (const c of CREATURES) {
  if (!KINDS.includes(c.kind)) throw new Error(`${c.id}: unknown kind ${c.kind}`);
  if (c.kind === 'companion' && !c.tame) throw new Error(`${c.id}: companions need tame items`);
}
