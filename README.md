# Pirates

A Minecraft **Bedrock Edition** add-on and **Java Edition** (Fabric) mod. Hoist the Jolly Roger! Sail a rowboat, a sloop or a three-masted galleon with the wind and fire broadsides. Set up cannons, cross cutlasses with pirate crews on the beaches, and teach a parrot to keep watch from your shoulder. Then follow a treasure map to where X marks the spot.

**Download and info: https://ulfendk.github.io/minecraft-pirates/** (på dansk: https://ulfendk.github.io/minecraft-pirates/da/) · part of [all our mods](https://ulfendk.github.io/minecraft-index/)

![The crew](https://ulfendk.github.io/minecraft-pirates/img/lineup.png)

## Features
### Ships
| Ship | Seats | Guns | How it goes |
| --- | --- | --- | --- |
| Rowboat | 2 | – | Rowed: hold W, no wind needed |
| Pirate Sloop | 4 | 1 a side | Sails; quick and nimble |
| Pirate Galleon | 8 | 3 a side | Three masts with black sails (one with a skull), a stern castle with lanterns; slow to turn |

Use a ship on water to put it down. The first seat is the helm: **W** sets more sail, **S** takes it in (and backs a little once the sails are furled), **A/D** steer. Ships sail fastest with the wind on the quarter and slowest into it. The wind veers round the compass over three days, and the HUD shows which way it blows. To fire a broadside, use a **Cannonball** (or Chain Shot) aboard: every gun on the side you look to fires. To pick a ship up again, sneak and hit it while nobody is aboard.

### Gear
| Item | What it does | Crafting |
| --- | --- | --- |
| Cannon | Put it down; use it with shot to fire where you look; sneak + use: elevation (range) | Iron block, iron, logs |
| Cannonball / Chain Shot | Cannonballs explode (they break blocks only with mob griefing on); chain shot breaks nothing but hits hard | Iron + gunpowder / 2 cannonballs + iron |
| Cutlass, Captain's Sabre, Boarding Axe | 6, 8 (better than diamond) and 9 (slow) damage | Iron, gold, a diamond for the sabre |
| Flintlock Pistol, Musket | Shoot lead balls (9 and 15 damage); one Lead Shot a shot, then reload | Iron, flint, planks |
| Tricorne, Captain's Hat, Bandana, Eyepatch | Helmets: worn on the head with 1–3 armour, shown as 3D hats. Pirates often drop theirs | Wool, leather, feather, gold, string |
| Pirate Coat | A navy coat with gold buttons (chest armour) | Leather, blue wool, gold |
| Flags | Jolly Roger, Crossed Sabres, Red Flag and Navy Ensign, flapping on a pole | Wool, a dye or bone, sticks |
| Treasure Map | Picks a spot a few hundred blocks away and leads you there; the chest is buried once you are close – dig where it says “Dig here!” | Found on captains and in pirate chests |
| Rum | Dizzy, then strong | Sugar cane, sugar, a bottle |
| Cracker | Tames parrots | Wheat and seeds |
| Pieces of Eight | Pirate gold; 9 make a gold ingot | Found |

### Pirates
| Being | Where | What it does |
| --- | --- | --- |
| Pirate Deckhand | Beaches, camps, ships | Cutlass; drops its bandana, cutlass or rum |
| Pirate Gunner | Beaches, camps, ships | Flintlock pistol from a distance; drops lead shot, its tricorne or eyepatch |
| Pirate Captain | Camps and ships (rarely beaches) | Sabre; hurt it and it rallies the crew (speed and strength); often carries a treasure map, may drop its hat |
| Skeleton Pirate | Beaches and oceans at night, ships' holds | Undead, burns in the sun |
| Pirate Parrot | Jungles, beaches | Tame it with crackers: it follows you, squawks when monsters are near, and rides on your shoulder (sneak + use with an empty hand; sneak to let it down) |

### Places
- **Pirate camps** on beaches: a wreck drawn up on the sand, a tent, a campfire, barrels, a chest and a crew of four with their captain.
- **Pirate ships** at anchor in the ocean: a three-master with black sails, a crew on deck, a skeleton in the hold, and the captain's cabin at the stern with his chest. The chest always holds a treasure map.

English and Danish texts. All ships, pirates and gear are our own.

## Install
1. Download `Pirates.mcaddon` from the [latest release](https://github.com/ulfendk/minecraft-pirates/releases/latest).
2. Open it on Windows, Android or iOS. Minecraft imports both packs.
3. In your world settings, turn on **Pirates** under *Behavior Packs*.

Requires Minecraft Bedrock 1.21.90 or newer.

### Java Edition
1. Install [Fabric Loader](https://fabricmc.net/use/installer/) for Minecraft 26.3.
2. Download `pirates-fabric-<version>.jar` from the [latest release](https://github.com/ulfendk/minecraft-pirates/releases/latest), plus [Fabric API](https://modrinth.com/mod/fabric-api) and [GeckoLib](https://modrinth.com/mod/geckolib).
3. Put all three in your `mods` folder.

## Development
Everything is generated from code, the same way as our other mods: models, textures, icons, animations, structures and lang files come from the specs in `src/`.

```sh
npm ci
npm run build        # writes build/behavior_pack, build/resource_pack and the Java resources
npm run validate     # static checks, mostly for the resource pack
npm test             # spec checks (recipes, loot, names, structures) and the sea model
npm run preview      # renders every being and thing to build/preview/*.png
npm run package      # dist/*.mcaddon and *.mcpack
npm run site         # the website, in build/site/
npm run test:server  # Bedrock Dedicated Server: summons everything, runs the self test and the structure test (needs Docker)

cd java                       # Java edition (needs JDK 25; run `npm run build` first)
./gradlew build runGameTest   # the Fabric mod jar and the server-side game tests
./gradlew runClientGameTest   # starts a client and screenshots the crew and the fleet
./gradlew runClient           # play it
```

The ships sail on one **sea model**, `src/lib/sea.mjs`. It covers the wind, points of sail, sails and oars, steering, floating and broadsides. The Bedrock scripts run it as-is, copied to `scripts/sea.js`, and `java/.../Sea.java` is a line-for-line port. `tools/java.mjs` writes fixtures from the JS model, and the Java game test `seaMatchesJs` checks the port against them.

| Path | What it is |
| --- | --- |
| `src/creatures/` | The crew and the parrot |
| `src/vessels.mjs` | Ships, the cannon, flags (and their designs), shots, and the gunnery numbers |
| `src/hats.mjs` | The hats' 3D models (worn as helmets) |
| `src/items.mjs` | Items, icons, recipes, guns, swords, rum and treasure numbers |
| `src/structures.mjs` | The pirate camp and the pirate ship, and the chests' loot |
| `src/lib/sea.mjs` | The sea model (both editions) |
| `src/i18n.mjs` | English and Danish texts for the game and the website |
| `src/packs/behavior_pack/scripts/` | Bedrock: `ships.js`, `cannon.js`, `flight.js`, `guns.js`, `crew.js`, `treasure.js`, `main.js` (self tests) |
| `tools/` | Build, validation, structures (NBT), preview renderer, packaging, website, server test, Java resources |
| `java/` | The Fabric mod: `ShipEntity`, `CannonEntity`, `Cannonball`, `FlagEntity`, `HostilePirate`, `PirateParrot`, `Sea` |

### Releases
Bump `version` in `package.json`, add a section to `CHANGELOG.md`, then push a tag such as `v0.1.0`. The release workflow builds and tests both editions, publishes a GitHub Release with the files, and updates the website.

## Support

If you enjoy our mods, you can support us on [GitHub Sponsors](https://github.com/sponsors/ulfendk) or [Buy Me a Coffee](https://buymeacoffee.com/ulfendk).

## License
MIT. Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
