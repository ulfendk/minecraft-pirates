# Star Knights

A Minecraft **Bedrock Edition** add-on and **Java Edition** (Fabric) mod. A long time from now, in a world made of blocks… Knights of light and shade cross laser swords, troopers and battle bots march by night, and the strangest folk of the stars have moved into the Overworld. Build a laser sword, befriend a bot and race your speeder bike across the desert.

**Download and info: https://ulfendk.github.io/minecraft-star-knights/** (på dansk: https://ulfendk.github.io/minecraft-star-knights/da/)

![All fifteen beings](https://ulfendk.github.io/minecraft-star-knights/img/lineup.png)

## Features
### Gear
| Item | What it does | Crafting |
| --- | --- | --- |
| Laser swords (6 colours) and Twin-Blade Staff | Use to ignite and put out. Lit: 9 damage (staff 10), glows, turns blaster bolts aside | Empty Hilt + Focus Crystal |
| Empty Hilt | Half a laser sword | Iron, redstone, copper |
| Focus Crystals | The blade's colour | Amethyst shard + dye |
| Blaster Pistol, Blaster Rifle, Heavy Repeater | Glowing bolts; no ammunition, only a cooldown | Iron, redstone, copper |
| Kinetic Relic | Use: push · sneak + use: pull · look up + use: leap | Gold, amethyst, eye of ender (or from a Swamp Sage) |
| Storm Relic | Chain lightning | Gold, amethyst, lightning rod (or from a Shade Knight) |
| Trooper Armour, Knight Robes | White plate (about iron); leather and wool robes | Iron + white dye; leather + brown wool |
| Speeder Bike | Ride it over land and water, faster than a horse. Sneak and hit it to pick it up | Redstone block, iron, copper |

### Beings
| Being | Kind | Where | What it does |
| --- | --- | --- | --- |
| Lumen Knight | Neutral | Plains, forests (day, rare) | Hunts monsters and Shade Knights, kinetic push, turns bolts aside |
| Shade Knight | Hostile | Anywhere at night (rare) | Crimson blade, chain lightning, turns bolts aside; may drop a Storm Relic |
| Star Trooper | Hostile | Plains, savannas at night, in squads | Blaster rifle, bad aim; may drop armour |
| Battle Bot | Hostile | Anywhere at night, in squads | Blasters; drops scrap metal |
| Void Hunter | Hostile | Anywhere at night (very rare) | Jet-pack leaps, fast blaster bursts |
| Dome Bot | Tameable (redstone) | Plains, savannas | Follows you, sits, zaps your attackers |
| Butler Bot | Tameable (gold ingot) | Plains, deserts (rare) | Follows you and heals you now and then |
| Grawl | Tameable (sweet berries) | Jungles, taigas | Fights by your side; roars enemies away |
| Dune Scavenger | Peaceful | Deserts, badlands | Picks up things lying about, runs from you |
| Sand Raider | Hostile | Deserts, badlands | Gaff staff, day and night |
| Swamp Sage | Peaceful | Swamps (rare) | Gives a Kinetic Relic for glow berries, once |
| Tree Kin | Neutral | Forests, dark forests, in tribes | Spears; hit one and the tribe comes after you |
| Slug Baron | Peaceful | Badlands, deserts (rare) | Never fights; drops gold |
| Dune Strider | Peaceful | Deserts, savannas, in herds | Drops leather, wool and meat |
| Pit Maw | Hostile | Deep caves (rare) | Four blocks tall; its blows shake the ground |

English and Danish texts. All knights, beings, names and gear are our own: Star Knights is not affiliated with any film or space saga.

## Install
1. Download `StarKnights.mcaddon` from the [latest release](https://github.com/ulfendk/minecraft-star-knights/releases/latest).
2. Open it on Windows, Android or iOS. Minecraft imports both packs.
3. In your world settings, turn on **Star Knights** under *Behavior Packs*.

Requires Minecraft Bedrock 1.21.90 or newer.

### Java Edition
1. Install [Fabric Loader](https://fabricmc.net/use/installer/) for Minecraft 26.3.
2. Download `star-knights-fabric-<version>.jar` from the [latest release](https://github.com/ulfendk/minecraft-star-knights/releases/latest), plus [Fabric API](https://modrinth.com/mod/fabric-api) and [GeckoLib](https://modrinth.com/mod/geckolib).
3. Put all three in your `mods` folder.

## Development
Everything is generated from code, the same way as [Elemental Monsters](https://github.com/ulfendk/minecraft-monsters): models, textures, icons and animations come from the specs in `src/`.

```sh
npm ci
npm run build      # writes build/behavior_pack, build/resource_pack and the Java resources
npm run validate   # static checks, mostly for the resource pack
npm test           # spec checks: recipes, loot, names, sword pairs
npm run preview    # renders every being to build/preview/*.png, and all of them side by side in sheet.png
npm run package    # dist/*.mcaddon and *.mcpack
npm run site       # the website, in build/site/
npm run test:server  # loads the packs in a Bedrock Dedicated Server, summons every being and runs the self test (needs Docker)

cd java                       # Java edition (needs JDK 25; run `npm run build` first)
./gradlew build               # the Fabric mod jar in java/build/libs
./gradlew runGameTest         # server-side game tests: beings, swords, bolts, relics, taming, the sage, the speeder
./gradlew runClientGameTest   # starts a client and screenshots the beings, the speeder and a lit sword
./gradlew runClient           # play it
```

Each being is one spec in `src/creatures/`: its kind (hostile, neutral, passive, companion), stats, weapon (blaster or sword), power, taming items, spawn rules, a body built with `src/lib/giant.mjs` (`humanoid()` and `hold()` for the weapon in hand), texture recipes and animations. Glowing parts (blades, eyes, visors) are materials with `glow: true`: on Bedrock the texels get a lower alpha for the `entity_emissive_alpha` material, and on Java a `_glowmask` texture drives GeckoLib's glow layer.

On Bedrock, shooting, taming, scavenging and the sage's gift are entity components, and the rest is Script API code in `src/packs/behavior_pack/scripts/`: `gear.js` (swords, blasters, bolts, deflecting, relics), `powers.js` (push, pull, leap, chain lightning), `beings.js` (the beings' powers) and `main.js` (speeder pick-up and the self test). On Java, `HostileBeing`, `FriendlyBeing` and `CompanionBeing` share `BeingLogic`, and read the same numbers from `data/starknights/species.json` and `items.json`, which `tools/java.mjs` writes to `java/src/generated/resources` with the models, animations, textures, lang files, loot tables and recipes.

| Path | What it is |
| --- | --- |
| `src/creatures/` | The fifteen beings |
| `src/machines.mjs` | The blaster bolt and the speeder bike |
| `src/items.mjs` | Swords, crystals, blasters, relics, armour, the speeder item, recipes and icons |
| `src/i18n.mjs` | English and Danish texts for the game and the website |
| `src/lib/` | Generators: body plans, model + UV packing, textures (with glow), animations, entity JSON, pack icon |
| `src/packs/` | Hand-written pack files, including the Script API code in `behavior_pack/scripts/` |
| `tools/` | Build, validation, preview renderer, packaging, website, server test, Java resources |
| `test/` | Spec tests |
| `java/` | The Fabric mod (Java edition) |

### Releases
Bump `version` in `package.json`, add a section to `CHANGELOG.md`, then push a tag such as `v0.1.0`. The release workflow builds and tests both editions, publishes a GitHub Release with the files, and updates the website.

## Support

If you enjoy our mods, you can support us on [GitHub Sponsors](https://github.com/sponsors/ulfendk) or [Buy Me a Coffee](https://buymeacoffee.com/ulfendk).

## License
MIT. Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
