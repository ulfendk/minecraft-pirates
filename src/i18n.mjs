// In-game texts (both editions) and website texts, in English and Danish.
import { NS } from './lib/constants.mjs';

export const LOCALES = ['en_US', 'da_DK'];

const GAME = {
  en_US: {
    description: 'Ships with broadsides, cannons, cutlasses, flintlocks, hats, flags, pirate crews, a parrot and buried treasure.',
    egg: (name) => `${name} Spawn Egg`,
  },
  da_DK: {
    description: 'Skibe med bredsider, kanoner, huggerter, flintlåse, hatte, flag, piratbesætninger, en papegøje og begravede skatte.',
    egg: (name) => `${name}-spawnæg`,
  },
};

/** Messages, as [English, Danish]. Placeholders are %1$s, %2$s… (both editions read them). */
const MESSAGES = {
  itemGroup: ['Pirates', 'Pirater'],
  'hud.ship': ['Sails %1$s · %2$s km/h · wind to the %3$s', 'Sejl %1$s · %2$s km/t · vind mod %3$s'],
  'hud.rowboat': ['%1$s km/h', '%1$s km/t'],
  'hud.beached': ['Aground! Push off into deeper water', 'På grund! Skub ud på dybere vand'],
  'hud.helm': ['At the helm: W more sail · S less sail · A/D steer · use a Cannonball to fire a broadside', 'Ved roret: W mere sejl · S mindre sejl · A/D styr · brug en kanonkugle for at affyre en bredside'],
  'hud.oars': ['At the oars: W row · S back · A/D steer', 'Ved årerne: W ro · S bak · A/D styr'],
  'hud.broadside': ['Broadside!', 'Bredside!'],
  'hud.no_guns': ['A rowboat has no guns', 'En robåd har ingen kanoner'],
  'hud.reloading': ['The guns are still being loaded', 'Kanonerne bliver stadig ladt'],
  'hud.no_ammo': ['Out of %1$s', 'Ikke mere %1$s'],
  'hud.elevation': ['Elevation %1$s°', 'Elevation %1$s°'],
  'hud.reload': ['Reloading…', 'Lader…'],
  'map.new': ['X marks the spot: %1$s blocks to the %2$s', 'X markerer stedet: %1$s blokke mod %2$s'],
  'map.far': ['Treasure: %1$s blocks to the %2$s', 'Skat: %1$s blokke mod %2$s'],
  'map.near': ['The treasure is buried close by: %1$s blocks to the %2$s', 'Skatten er gravet ned tæt ved: %1$s blokke mod %2$s'],
  'map.dig': ['Dig here!', 'Grav her!'],
  'map.other_world': ['This map shows another world', 'Dette kort viser en anden verden'],
  rally: ['"All hands!" The captain rallies the crew!', '"Alle mand på dæk!" Kaptajnen samler mandskabet!'],
  squawk: ['Squawk! Danger!', 'Skraaa! Fare!'],
  perch: ['Your parrot hops onto your shoulder (sneak to let it down)', 'Din papegøje hopper op på din skulder (snig for at sætte den ned)'],
  'dir.n': ['north', 'nord'], 'dir.ne': ['north-east', 'nordøst'], 'dir.e': ['east', 'øst'], 'dir.se': ['south-east', 'sydøst'],
  'dir.s': ['south', 'syd'], 'dir.sw': ['south-west', 'sydvest'], 'dir.w': ['west', 'vest'], 'dir.nw': ['north-west', 'nordvest'],
};
const INTERACT = { board: ['Board', 'Gå om bord'], fire: ['Fire', 'Fyr'] };

const DA_ITEMS = {
  cutlass: 'Huggert',
  captains_sabre: 'Kaptajnens sabel',
  boarding_axe: 'Entreøkse',
  flintlock_pistol: 'Flintlåspistol',
  musket: 'Musket',
  lead_shot: 'Blykugler',
  cannon: 'Kanon',
  cannonball: 'Kanonkugle',
  chain_shot: 'Kædekugle',
  rowboat: 'Robåd',
  pirate_sloop: 'Piratslup',
  pirate_galleon: 'Piratgalleon',
  jolly_roger_flag: 'Jolly Roger',
  crossed_sabres_flag: 'Flag med krydsede sabler',
  red_flag: 'Rødt flag',
  navy_flag: 'Flådeflag',
  tricorne: 'Trekantet hat',
  captains_hat: 'Kaptajnshat',
  bandana: 'Bandana',
  eyepatch: 'Klap for øjet',
  pirate_coat: 'Piratfrakke',
  rum: 'Rom',
  treasure_map: 'Skattekort',
  pieces_of_eight: 'Spanske dalere',
  cracker: 'Kiks',
};

/** Item name in a locale (English names live in src/items.mjs). */
export function itemName(locale, item) {
  if (locale === 'en_US') return item.name;
  if (DA_ITEMS[item.id]) return DA_ITEMS[item.id];
  throw new Error(`No Danish name for ${item.id}`);
}

/** Names of the beings and things, per locale (the website uses the same). */
export const NAMES = {
  en_US: {
    pirate_deckhand: 'Pirate Deckhand', pirate_gunner: 'Pirate Gunner', pirate_captain: 'Pirate Captain', skeleton_pirate: 'Skeleton Pirate',
    pirate_parrot: 'Pirate Parrot', rowboat: 'Rowboat', pirate_sloop: 'Pirate Sloop', pirate_galleon: 'Pirate Galleon', cannon: 'Cannon',
    jolly_roger_flag: 'Jolly Roger', crossed_sabres_flag: 'Crossed Sabres Flag', red_flag: 'Red Flag', navy_flag: 'Navy Ensign',
    cannonball: 'Cannonball', chain_shot: 'Chain Shot', musket_ball: 'Musket Ball',
  },
  da_DK: {
    pirate_deckhand: 'Piratmatros', pirate_gunner: 'Piratskytte', pirate_captain: 'Piratkaptajn', skeleton_pirate: 'Skeletpirat',
    pirate_parrot: 'Piratpapegøje', rowboat: 'Robåd', pirate_sloop: 'Piratslup', pirate_galleon: 'Piratgalleon', cannon: 'Kanon',
    jolly_roger_flag: 'Jolly Roger', crossed_sabres_flag: 'Flag med krydsede sabler', red_flag: 'Rødt flag', navy_flag: 'Flådeflag',
    cannonball: 'Kanonkugle', chain_shot: 'Kædekugle', musket_ball: 'Musketkugle',
  },
};

/** Bedrock .lang entries as [key, value] pairs (tools/java.mjs converts them for Java). */
export function langEntries(locale, { creatures, items, things, version }) {
  const g = GAME[locale];
  const n = NAMES[locale];
  const k = locale === 'en_US' ? 0 : 1;
  return [
    ['pack.description', `${g.description} v${version}`],
    ...creatures.flatMap((m) => [
      [`entity.${NS}:${m.id}.name`, n[m.id]],
      [`item.spawn_egg.entity.${NS}:${m.id}.name`, g.egg(n[m.id])],
    ]),
    ...things.map((t) => [`entity.${NS}:${t.id}.name`, n[t.id]]),
    ...items.map((i) => [`item.${NS}:${i.id}.name`, itemName(locale, i)]),
    ...Object.entries(MESSAGES).filter(([key]) => key !== 'itemGroup').map(([key, v]) => [`${NS}.${key}`, v[k]]),
    ...Object.entries(INTERACT).map(([key, v]) => [`action.interact.${NS}.${key}`, v[k]]),
    [`itemGroup.${NS}`, MESSAGES.itemGroup[k]],
  ];
}

// ---------------------------------------------------------------- website

export const LANGUAGES = {
  en: { label: 'English', dir: '', htmlLang: 'en', dateLocale: 'en-GB', locale: 'en_US' },
  da: { label: 'Dansk', dir: 'da', htmlLang: 'da', dateLocale: 'da-DK', locale: 'da_DK' },
};

const en = {
  allMods: 'All our mods',
  name: 'Pirates',
  title: 'Pirates – Minecraft add-on and mod',
  description: 'Pirates for Minecraft Bedrock and Java Edition: sail a rowboat, a sloop or a three-masted galleon and fire broadsides, set up cannons, fly the Jolly Roger, fight pirate crews with a cutlass and a flintlock, tame a parrot and dig up buried treasure. Free download.',
  tagline: 'Hoist the Jolly Roger! Sail a sloop or a three-masted galleon with the wind, fire broadsides, cross cutlasses with pirate crews on the beaches, teach a parrot to keep watch from your shoulder, and follow a treasure map to where X marks the spot.',
  download: 'iPad, phone, console & Windows: Bedrock',
  downloadJava: 'Mac & PC: Java Edition',
  which: '<b>Which one do I need?</b> Playing on an <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch or Minecraft for Windows? That is <b>Bedrock Edition</b> – take the first download. Playing on a computer with the Minecraft <b>Java Edition</b> launcher (Mac, Windows or Linux)? Take the Java download. Not sure? If you bought Minecraft in the App Store or Google Play, it is Bedrock.',
  bedrockTitle: 'Install on iPad, phone, console or Windows (Bedrock)',
  javaTitle: 'Install on Mac or PC (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} on your Windows PC, Android phone or tablet, or iPhone or iPad.`,
    '<strong>Open the file.</strong> Minecraft starts and imports both packs.',
    '<strong>Create or edit a world.</strong> Under <em>Behavior Packs</em>, turn on <em>Pirates</em>. The resource pack is added automatically.',
    '<strong>Set sail</strong> – craft a ship and put it on the water – or find a pirate camp on a beach.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Install</strong> ${fabric} for Minecraft 26.3.`,
    `<strong>Download</strong> ${jar}, plus ${api} and ${gecko}.`,
    '<strong>Put all three files</strong> in your <em>mods</em> folder and start Minecraft with the Fabric profile.',
    '<strong>Set sail</strong>, or find everything in the <em>Pirates</em> creative tab.',
  ],
  serverNote: (bp, rp) => `Running a server? Use the separate ${bp('behavior pack')} and ${rp('resource pack')}. Xbox, PlayStation and Switch can’t import add-ons from files, but you can join a world or Realm that has the add-on.`,
  upgradeTitle: 'Upgrading to a new version',
  upgradeSteps: [
    '<strong>Download the new version</strong> and open the file. A newer version replaces the one you have, and your worlds use it the next time you load them.',
    '<strong>Still running the old version?</strong> (or Minecraft says it is already installed): go to <em>Settings → Storage</em>, delete Pirates under both <em>Resource Packs</em> and <em>Behavior Packs</em>, then open the new file again.',
    '<strong>Check the world:</strong> in the world’s <em>Edit</em> screen, under <em>Behavior Packs</em> and <em>Resource Packs</em>, make sure Pirates is active. A world you imported or downloaded can carry its own old copy: deactivate it there, save, and activate the new one.',
  ],
  upgradeServer: 'On a server, replace the add-on’s folders in <em>behavior_packs</em> and <em>resource_packs</em> with the new ones and restart it.',
  upgradeJava: 'Delete the old Pirates jar from your <em>mods</em> folder and put the new one in its place. Keep only one version in the folder. If the new version needs a newer Fabric API or GeckoLib, update those too.',
  allVersions: 'All versions',
  latestVersion: 'Latest version',
  released: 'released',
  install: 'Install',
  shipsTitle: 'The ships',
  shipsLede: 'Craft a ship and use it on the water. The first seat is the helm: W sets more sail, S takes it in, A and D steer. Ships sail fastest with the wind on the quarter and slowly into it – the wind veers round the compass over a few days. Sneak and hit a ship (when nobody is aboard) to pick it up.',
  ships: {
    rowboat: 'Two seats and a pair of oars. No wind needed: hold W to row.',
    pirate_sloop: 'Four seats, a gaff-rigged mast and a gun on each side. Quick and nimble.',
    pirate_galleon: 'Eight seats, three masts with black sails, a stern castle with lanterns and three guns on each side. Slow to turn, but what a broadside.',
  },
  beingsTitle: 'The pirates',
  beingsLede: 'Pirate crews camp on the beaches and ride at anchor off the coast. They hunt you, the villagers and the iron golems – but the parrot can be won over with a cracker.',
  kinds: { hostile: 'Hostile', neutral: 'Neutral', passive: 'Peaceful', companion: 'Can be tamed' },
  whereLabel: 'Where',
  beings: {
    pirate_deckhand: ['Beaches, pirate camps and pirate ships.', 'A sailor in a striped shirt and a red bandana, cutlass in hand. Sometimes drops its cutlass, its bandana or a bottle of rum.'],
    pirate_gunner: ['Beaches, pirate camps and pirate ships.', 'An eyepatch, a tricorne and a flintlock pistol. Keeps its distance and shoots. Drops lead shot and gunpowder.'],
    pirate_captain: ['Pirate camps and pirate ships; rarely, beaches.', 'Long coat, plumed hat, a big black beard and a gold-hilted sabre. Hurt it, and it rallies the crew: every pirate nearby gets faster and stronger. Often carries a treasure map.'],
    skeleton_pirate: ['Beaches and oceans at night, and the holds of pirate ships.', 'What is left of a crew that never came home. Burns in the sun.'],
    pirate_parrot: ['Jungles and beaches.', 'A scarlet macaw. Feed it crackers to tame it: it follows you, sits when told to and squawks when something hostile comes near. Sneak and use it with an empty hand, and it rides on your shoulder.'],
  },
  gearTitle: 'Gear',
  gearLede: 'Everything can be crafted, except the treasure maps: pirate captains carry those.',
  gear: [
    ['Cannon', 'Put it down anywhere. Use it with Cannonballs or Chain Shot in your inventory, and it turns to where you look and fires. Sneak and use it to change its elevation (the range). Cannonballs explode (they break blocks only if mob griefing is on); Chain Shot breaks nothing but hits ships and pirates hard.'],
    ['Broadsides', 'Aboard a sloop or a galleon, use a Cannonball (or Chain Shot) and every gun on the side you look to fires at once.'],
    ['Sabres', 'The Cutlass is an iron sword with a gold guard. The Captain’s Sabre is better than diamond. The Boarding Axe hits hardest but is slow.'],
    ['Flintlocks', 'The Flintlock Pistol and the Musket shoot lead balls. Each shot takes one Lead Shot (iron nuggets, gunpowder and paper), and you must reload after every shot.'],
    ['Hats and coat', 'The Tricorne, the Captain’s Hat (with a plume and a skull), the Bandana and the Eyepatch, and a navy Pirate Coat with gold buttons.'],
    ['Flags', 'The Jolly Roger, Crossed Sabres, the Red Flag and a Navy Ensign, each on a pole that flaps in the wind.'],
    ['Treasure maps', 'Use one, and it picks a spot a few hundred blocks away. It tells you how far and which way. Get close and the treasure is buried a few blocks down; stand on the spot and it says “Dig here!”.'],
    ['Rum and crackers', 'Rum makes you dizzy, then strong. Crackers (wheat and seeds) tame parrots.'],
  ],
  itemsTitle: 'All the items',
  itemsLede: 'Sabres, flintlocks, shot, the cannon, ships, flags, hats, rum, maps and treasure.',
  footerSource: (src, issues) => `Pirates is free and open source. ${src('Source code on GitHub')} · ${issues('Report a problem')}`,
  footerLegal: 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Not affiliated with any film or theme park ride either – all ships, pirates and gear are our own.',
};

const da = {
  allMods: 'Alle vores mods',
  name: 'Pirater',
  title: 'Pirater – tilføjelse og mod til Minecraft',
  description: 'Pirater til Minecraft Bedrock og Java Edition: sejl en robåd, en slup eller en tremastet galleon og affyr bredsider, stil kanoner op, hejs Jolly Roger, kæmp mod piratbesætninger med huggert og flintlås, tæm en papegøje og grav begravede skatte op. Gratis download.',
  tagline: 'Hejs Jolly Roger! Sejl en slup eller en tremastet galleon med vinden, affyr bredsider, kryds huggerter med piratbesætninger på strandene, lær en papegøje at holde udkig fra din skulder, og følg et skattekort derhen, hvor X markerer stedet.',
  download: 'iPad, telefon, konsol & Windows: Bedrock',
  downloadJava: 'Mac & pc: Java Edition',
  which: '<b>Hvilken skal jeg bruge?</b> Spiller du på <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch eller Minecraft til Windows? Så er det <b>Bedrock Edition</b> – tag den første download. Spiller du på en computer med Minecraft <b>Java Edition</b>-launcheren (Mac, Windows eller Linux)? Så tag Java-downloaden. I tvivl? Hvis Minecraft er købt i App Store eller Google Play, er det Bedrock.',
  bedrockTitle: 'Installér på iPad, telefon, konsol eller Windows (Bedrock)',
  javaTitle: 'Installér på Mac eller pc (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} på din Windows-pc, Android-telefon eller -tablet, iPhone eller iPad.`,
    '<strong>Åbn filen.</strong> Minecraft starter og importerer begge pakker.',
    '<strong>Opret eller redigér en verden.</strong> Slå <em>Pirates</em> til under <em>Adfærdspakker</em>. Ressourcepakken kommer automatisk med.',
    '<strong>Sæt sejl</strong> – lav et skib og sæt det på vandet – eller find en piratlejr på en strand.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Installér</strong> ${fabric} til Minecraft 26.3.`,
    `<strong>Download</strong> ${jar} samt ${api} og ${gecko}.`,
    '<strong>Læg alle tre filer</strong> i din <em>mods</em>-mappe, og start Minecraft med Fabric-profilen.',
    '<strong>Sæt sejl</strong>, eller find det hele under fanen <em>Pirater</em> i kreativ tilstand.',
  ],
  serverNote: (bp, rp) => `Kører du en server? Brug den separate ${bp('adfærdspakke')} og ${rp('ressourcepakke')}. Xbox, PlayStation og Switch kan ikke importere tilføjelser fra filer, men du kan deltage i en verden eller Realm, der har tilføjelsen.`,
  upgradeTitle: 'Opdatering til en ny version',
  upgradeSteps: [
    '<strong>Hent den nye version</strong>, og åbn filen. En nyere version erstatter den, du har, og dine verdener bruger den, næste gang du åbner dem.',
    '<strong>Kører den gamle version stadig?</strong> (eller siger Minecraft, at den allerede er installeret): Gå til <em>Indstillinger → Lagerplads</em>, slet Pirates under både <em>Ressourcepakker</em> og <em>Adfærdspakker</em>, og åbn så den nye fil igen.',
    '<strong>Tjek verdenen:</strong> Sørg for, at Pirates er slået til under <em>Adfærdspakker</em> og <em>Ressourcepakker</em>, når du redigerer verdenen. En verden, du har importeret eller hentet, kan have sin egen gamle kopi med: Slå den fra dér, gem, og slå den nye til.',
  ],
  upgradeServer: 'På en server skal du erstatte tilføjelsens mapper i <em>behavior_packs</em> og <em>resource_packs</em> med de nye og genstarte den.',
  upgradeJava: 'Slet den gamle Pirates-jar fra din <em>mods</em>-mappe, og læg den nye i stedet. Hav kun én version i mappen. Kræver den nye version en nyere Fabric API eller GeckoLib, så opdatér dem også.',
  allVersions: 'Alle versioner',
  latestVersion: 'Nyeste version',
  released: 'udgivet',
  install: 'Installér',
  shipsTitle: 'Skibene',
  shipsLede: 'Lav et skib, og brug det på vandet. Den første plads er roret: W sætter mere sejl, S tager sejl ind, A og D styrer. Skibe sejler hurtigst med vinden ind agten for tværs og langsomt op mod den – vinden drejer rundt om kompasset over nogle dage. Snig og slå på et skib (når ingen er om bord) for at samle det op.',
  ships: {
    rowboat: 'To pladser og et par årer. Ingen vind nødvendig: hold W for at ro.',
    pirate_sloop: 'Fire pladser, en mast med gaffelsejl og en kanon i hver side. Hurtig og let at styre.',
    pirate_galleon: 'Otte pladser, tre master med sorte sejl, et agterkastel med lanterner og tre kanoner i hver side. Langsom til at vende, men sikke en bredside.',
  },
  beingsTitle: 'Piraterne',
  beingsLede: 'Piratbesætninger slår lejr på strandene og ligger for anker ud for kysten. De jager dig, landsbyboerne og jerngolemmerne – men papegøjen kan vindes med en kiks.',
  kinds: { hostile: 'Fjendtlig', neutral: 'Neutral', passive: 'Fredelig', companion: 'Kan tæmmes' },
  whereLabel: 'Hvor',
  beings: {
    pirate_deckhand: ['Strande, piratlejre og piratskibe.', 'En sømand i stribet trøje og rød bandana, med huggerten i hånden. Efterlader nogle gange sin huggert, sin bandana eller en flaske rom.'],
    pirate_gunner: ['Strande, piratlejre og piratskibe.', 'Klap for øjet, trekantet hat og en flintlåspistol. Holder afstand og skyder. Efterlader blykugler og krudt.'],
    pirate_captain: ['Piratlejre og piratskibe; sjældent strande.', 'Lang frakke, hat med fjer, stort sort skæg og en sabel med guldfæste. Såres den, samler den mandskabet: alle pirater i nærheden bliver hurtigere og stærkere. Har tit et skattekort på sig.'],
    skeleton_pirate: ['Strande og have om natten, og i lastrummet på piratskibe.', 'Det, der er tilbage af en besætning, der aldrig kom hjem. Brænder i solen.'],
    pirate_parrot: ['Jungler og strande.', 'En rød ara. Giv den kiks for at tæmme den: den følger dig, sætter sig på kommando og skræpper, når noget fjendtligt kommer nær. Snig og brug den med tom hånd, så sidder den på din skulder.'],
  },
  gearTitle: 'Udstyr',
  gearLede: 'Alt kan laves på et arbejdsbord, undtagen skattekortene: dem har piratkaptajnerne.',
  gear: [
    ['Kanon', 'Sæt den ned hvor som helst. Brug den med kanonkugler eller kædekugler i inventaret, så drejer den derhen, du kigger, og fyrer. Snig og brug den for at ændre elevationen (rækkevidden). Kanonkugler eksploderer (de ødelægger kun blokke, hvis mob griefing er slået til); kædekugler ødelægger intet, men rammer skibe og pirater hårdt.'],
    ['Bredsider', 'Om bord på en slup eller en galleon: brug en kanonkugle (eller kædekugle), så fyrer alle kanoner i den side, du kigger mod, på én gang.'],
    ['Sabler', 'Huggerten er et jernsværd med guldparerplade. Kaptajnens sabel er bedre end diamant. Entreøksen slår hårdest, men er langsom.'],
    ['Flintlåse', 'Flintlåspistolen og musketten skyder blykugler. Hvert skud bruger én blykugle (jernklumper, krudt og papir), og du skal lade efter hvert skud.'],
    ['Hatte og frakke', 'Den trekantede hat, kaptajnshatten (med fjer og dødningehoved), bandanaen og klappen for øjet, og en marineblå piratfrakke med guldknapper.'],
    ['Flag', 'Jolly Roger, krydsede sabler, det røde flag og et flådeflag, hver på en stang, der blafrer i vinden.'],
    ['Skattekort', 'Brug et, så vælger det et sted et par hundrede blokke væk. Det fortæller, hvor langt og i hvilken retning. Kom tæt på, så bliver skatten gravet ned et par blokke under jorden; stå på stedet, så siger det “Grav her!”.'],
    ['Rom og kiks', 'Rom gør dig svimmel og så stærk. Kiks (hvede og frø) tæmmer papegøjer.'],
  ],
  itemsTitle: 'Alle tingene',
  itemsLede: 'Sabler, flintlåse, kugler, kanonen, skibe, flag, hatte, rom, kort og skatte.',
  footerSource: (src, issues) => `Pirater er gratis og open source. ${src('Kildekode på GitHub')} · ${issues('Meld et problem')}`,
  footerLegal: 'Ikke et officielt Minecraft-produkt. Ikke godkendt af eller tilknyttet Mojang eller Microsoft. Heller ikke tilknyttet nogen film eller forlystelse – alle skibe, pirater og alt udstyr er vores egne.',
};

export const STRINGS = { en, da };
