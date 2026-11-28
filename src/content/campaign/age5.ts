import type { AgeContent, CampaignBattle } from './types';
import type { EraUnitDef } from '../eraUnits';
import type { GeneralEntry } from '../generals';
import type { GeneralTrait, SkillDef } from '../../core/generals';
import type { Conditions } from '../../rt/conditions';

/**
 * Age 5 content (BattleQuest 3D), built from docs/history/age-05-age-of-exploration.md:
 * troops, generals, battles and conditions. See AgeContent in ./types.ts. Names, dates,
 * coordinates, commanders and enemy cards follow the brief; maps, placements and levels are
 * first drafts for the real-time balance pass (no tuning in the prototype phase).
 */

// ---------- Troops ----------

const UNITS: EraUnitDef[] = [
  // Common
  {
    id: 'explorationPikemen',
    name: 'Pike and halberd infantry',
    age: 5,
    archetype: 'pikemen',
    rarity: 'common',
    flavor: 'A hedge of points, and men who will not open it.',
    history:
      'After the Swiss victories of the 1470s every major army raised pike blocks, and in Japan ashigaru carried long spears of 5–6 m in dense ranks for the same reason: to stop horses and push.',
  },
  {
    id: 'explorationArquebusiers',
    name: 'Arquebusiers',
    age: 5,
    archetype: 'arquebusiers',
    rarity: 'common',
    flavor: 'Slow match, damp powder, and one shot that pierces plate.',
    history:
      'The matchlock arquebus spread across Europe after about 1480, reached the Ottoman world within a generation and Japan with Portuguese traders in 1543. It was slow to load and useless in heavy rain, but pierced armour at short range.',
  },
  {
    id: 'explorationLightCavalry',
    name: 'Light horse',
    age: 5,
    archetype: 'lightCavalry',
    rarity: 'common',
    flavor: 'First to the baggage, last to the fight.',
    history:
      'Stradiots, jinetes, hussars, akıncı raiders and the horse archers of Central Asia and India scouted, raided and pursued. They rarely broke formed infantry, but decided pursuits and plundered baggage, as at Fornovo.',
    mods: { mp: 1 },
  },
  {
    id: 'explorationMenAtArms',
    name: 'Men-at-arms',
    age: 5,
    archetype: 'heavyCavalry',
    rarity: 'common',
    flavor: 'Plate, lance and a horse worth a village.',
    history:
      'Armoured lancers on barded horses were still the elite of most armies: Hungarian, Italian and Portuguese men-at-arms, Rajput and Afghan heavy horse, and mounted samurai filled the same shock role.',
  },
  {
    id: 'explorationFieldGuns',
    name: 'Field guns',
    age: 5,
    archetype: 'fieldArtillery',
    rarity: 'common',
    flavor: 'Iron balls that skip through the ranks.',
    history:
      'Light bronze guns on wheeled carriages could now keep up with an army. At Ravenna a two-hour cannonade forced an entrenched army out of its lines; at Mohács and Panipat chained guns broke cavalry charges.',
  },
  // Rare
  {
    id: 'swissPikemen',
    name: 'Swiss pikemen',
    age: 5,
    archetype: 'pikemen',
    rarity: 'rare',
    flavor: 'They attack at a run, and they do not take prisoners.',
    history:
      'The Confederates destroyed Charles the Bold’s armies at Grandson, Morat and Nancy with deep pike columns that attacked at a run. Hired by France, Milan and the Pope, they dominated Italian battlefields until Marignano and Bicocca.',
    mods: { morale: 1, mp: 1 },
  },
  {
    id: 'landsknechts',
    name: 'Landsknechts',
    age: 5,
    archetype: 'pikemen',
    rarity: 'rare',
    flavor: 'Double pay for the men in the front rank.',
    history:
      'German mercenary pikemen raised on the Swiss model from the 1480s, with two-handed swordsmen in the front ranks. They fought for the Emperor at Pavia under Frundsberg and for France as the Black Band.',
    mods: { melee: 1, armor: -1 },
  },
  {
    id: 'gendarmes',
    name: 'Gendarmes',
    age: 5,
    archetype: 'heavyCavalry',
    rarity: 'rare',
    flavor: 'The flower of French chivalry, still in its prime.',
    history:
      'The compagnies d’ordonnance were Europe’s first standing heavy cavalry, nobles in full plate on barded horses. They won Fornovo, Ravenna and the second day of Marignano, and were shot down by arquebusiers at Pavia.',
    mods: { impact: 1, armor: 1 },
  },
  {
    id: 'sipahis',
    name: 'Sipahis',
    age: 5,
    archetype: 'lightCavalry',
    rarity: 'rare',
    flavor: 'Land for service, and a bow on every saddle.',
    history:
      'Ottoman provincial cavalry holding timar land grants in return for service, armed with bow, lance, mace and sword. They fought from the wings and drew enemy charges onto the janissaries and guns, as at Mohács.',
    mods: { melee: 1, armor: 1 },
  },
  // Epic
  {
    id: 'spanishArquebusiers',
    name: 'Spanish arquebusiers',
    age: 5,
    archetype: 'arquebusiers',
    rarity: 'epic',
    flavor: 'Behind a ditch, a thousand matches glow at once.',
    history:
      'Gonzalo de Córdoba’s arquebusiers behind a ditch won Cerignola (1503), the first European battle decided by small arms; Pescara’s arquebusiers in the woods at Pavia (1525) shot down the French gendarmes.',
    mods: { ranged: 1, morale: 1 },
  },
  {
    id: 'samurai',
    name: 'Samurai',
    age: 5,
    archetype: 'heavySwordsmen',
    rarity: 'epic',
    flavor: 'Name, house, and a death worth remembering.',
    history:
      'The warrior retainers of the Sengoku daimyō, with spear, sword and bow, mounted or on foot. They led the ashigaru, fought the close actions at Kawanakajima and Sekigahara, and died in hundreds charging the palisade at Nagashino.',
    mods: { melee: 1, morale: 1 },
  },
  // Legendary
  {
    id: 'janissaries',
    name: 'Janissaries',
    age: 5,
    archetype: 'arquebusiers',
    rarity: 'legendary',
    flavor: 'The sultan’s own: paid, drilled, and never far from the guns.',
    history:
      'The sultan’s salaried standing infantry, raised through the devşirme levy and trained from youth. Behind chained guns and wagons at Chaldiran (1514) and Mohács (1526) their fire broke cavalry charges that would have scattered any other foot.',
    mods: { morale: 1, melee: 1 },
    // Signature ability: firm against horse behind their wagons and guns.
    extraTag: 'AntiCavalry',
  },
  // Enemy only
  {
    id: 'mexicaWarriors',
    name: 'Mexica warriors',
    age: 5,
    archetype: 'heavySwordsmen',
    rarity: 'common',
    flavor: 'Dart, shield and obsidian blade.',
    history:
      'Mexica armies fought in ward units with cotton armour, shields, the atlatl dart-thrower and the obsidian-edged macuahuitl. Their aim was often to capture enemies rather than kill them.',
    mods: { armor: -1, mp: 1 },
    enemyOnly: true,
  },
  {
    id: 'eagleJaguarWarriors',
    name: 'Eagle and jaguar warriors',
    age: 5,
    archetype: 'heavySwordsmen',
    rarity: 'rare',
    flavor: 'Captives taken, ranks earned.',
    history:
      'The eagle and jaguar orders were warrior societies of men who had taken several captives. They led attacks and guarded the commanders and their standards.',
    mods: { melee: 1, morale: 1 },
    enemyOnly: true,
  },
  {
    id: 'hindustaniElephants',
    name: 'War elephants of Hindustan',
    age: 5,
    archetype: 'warElephants',
    rarity: 'rare',
    flavor: 'A tower of armour that hates the sound of guns.',
    history:
      'The Delhi sultans and Rajput kings still fielded armoured war elephants in the hundreds. At Panipat Mughal guns and arrows panicked them, and they trampled their own side (Baburnama).',
    enemyOnly: true,
  },
];

// ---------- Generals ----------

const rally = (): SkillDef => ({
  id: 'rally',
  name: 'Rally',
  description: 'One routed unit in the command radius rallies to Disrupted.',
  effect: { kind: 'rally' },
  cooldown: [4, 2],
  unlockRank: 1,
});

const holdFast = (id: string, name: string): SkillDef => ({
  id,
  name,
  description: 'One unit in the command radius takes 30% less damage until your next turn.',
  effect: { kind: 'holdFast', damageTaken: 0.7 },
  cooldown: [3, 2],
  unlockRank: 1,
});

const holdTheLine = (id: string, name: string): SkillDef => ({
  id,
  name,
  description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
  effect: { kind: 'holdTheLine', turns: 2 },
  cooldown: [6, 4],
  unlockRank: 1,
});

const flankBoost = (id: string, name: string, unlockRank = 1): SkillDef => ({
  id,
  name,
  description: 'Your flank and rear attacks deal +30% damage for 2 turns.',
  effect: { kind: 'flankBoost', mult: 1.3, turns: 2 },
  cooldown: [6, 4],
  unlockRank,
});

const cohesionUp = (id: string, name: string): SkillDef => ({
  id,
  name,
  description: 'Every unit in the command radius goes up one cohesion level.',
  effect: { kind: 'cohesionUp' },
  cooldown: [5, 3],
  unlockRank: 1,
});

const chargeAgain = (id: string, name: string): SkillDef => ({
  id,
  name,
  description:
    'Use after charging: the general’s unit and adjacent cavalry not in melee may charge again (half their MP back).',
  effect: { kind: 'chargeAgain', mpFraction: 0.5 },
  cooldown: [4, 2],
  unlockRank: 1,
});

const pct = (
  stat: 'melee' | 'impact' | 'ranged' | 'armor' | 'morale',
  filter: 'all' | 'infantry' | 'cavalry' | 'lightCavalry' | 'shooters',
  value: [number, number],
): GeneralTrait => ({ kind: 'statPct', stat, filter, value });

/** An enemy-only commander of the brief: a small trait and one skill. */
function commander(
  g: Pick<
    GeneralEntry,
    'id' | 'name' | 'pennant' | 'rarity' | 'era' | 'lived' | 'bio' | 'traitText'
  > & {
    trait: GeneralTrait;
    skill?: SkillDef;
  },
): GeneralEntry {
  const { trait, skill, ...rest } = g;
  return { ...rest, age: 5, playable: false, traits: [trait], skills: [skill ?? rally()] };
}

const GENERALS: GeneralEntry[] = [
  // Generic
  {
    id: 'explorationCaptain',
    name: 'Captain of Foot',
    pennant: 'CAPTAIN',
    rarity: 'common',
    age: 5,
    era: 'Any',
    playable: true,
    lived: 'not a named historical individual',
    bio: 'A composite card for the captains who led companies and pike blocks across the age’s armies. It is used where the historical commander is unknown or not essential.',
    traitText: 'Infantry +5% (up to +15%) morale.',
    traits: [pct('morale', 'infantry', [0.05, 0.15])],
    skills: [rally()],
  },
  {
    id: 'explorationColonel',
    name: 'Colonel',
    pennant: 'COLONEL',
    rarity: 'uncommon',
    age: 5,
    era: 'Any',
    playable: true,
    lived: 'not a named historical individual',
    bio: 'A composite card for the colonels who commanded several companies of pike and shot as one formation, the step between the medieval retinue and the tercio.',
    traitText: 'Shooters +5% (up to +15%) ranged.',
    traits: [pct('ranged', 'shooters', [0.05, 0.15])],
    skills: [holdFast('holdFast', 'Hold Fast')],
  },
  // Legendary
  {
    id: 'gonzaloCordoba',
    name: 'Gonzalo Fernández de Córdoba',
    pennant: 'GRAN CAPIT',
    rarity: 'legendary',
    age: 5,
    era: 'Spain',
    playable: true,
    lived: '1453–1515',
    bio: 'Castilian commander known as El Gran Capitán, who conquered Naples for Ferdinand of Aragon. His victories at Cerignola and the Garigliano (1503) made Spanish infantry the most feared in Europe.',
    traitText: 'Shooters +10% (up to +20%) ranged.',
    traits: [pct('ranged', 'shooters', [0.1, 0.2])],
    skills: [holdTheLine('behindTheDitch', 'Behind the Ditch')],
  },
  {
    id: 'odaNobunaga',
    name: 'Oda Nobunaga',
    pennant: 'NOBUNAGA',
    rarity: 'legendary',
    age: 5,
    era: 'Oda clan',
    playable: true,
    lived: '1534–1582',
    bio: 'Daimyō of Owari who began the unification of Japan. He destroyed Imagawa Yoshimoto at Okehazama and, with Tokugawa Ieyasu, the Takeda army at Nagashino.',
    traitText: 'Shooters +10% (up to +20%) ranged.',
    traits: [pct('ranged', 'shooters', [0.1, 0.2])],
    skills: [
      holdFast('fireByTurns', 'Fire by Turns'),
      flankBoost('stormAttack', 'Storm Attack', 5),
    ],
  },
  // Epic
  {
    id: 'babur',
    name: 'Babur',
    pennant: 'BABUR',
    rarity: 'epic',
    age: 5,
    era: 'Mughal',
    playable: true,
    lived: '1483–1530',
    bio: 'Timurid prince from Fergana who founded the Mughal empire by defeating Ibrahim Lodi at Panipat and Rana Sanga at Khanwa. His memoir, the Baburnama, is the main source for both battles.',
    traitText: 'Flank and rear attacks +15% (up to +25%).',
    traits: [{ kind: 'flank', value: [0.15, 0.25] }],
    skills: [flankBoost('tulughma', 'Tulughma')],
  },
  {
    id: 'suleimanI',
    name: 'Suleiman the Magnificent',
    pennant: 'SULEIMAN',
    rarity: 'epic',
    age: 5,
    era: 'Ottoman Empire',
    playable: true,
    lived: '1494–1566',
    bio: 'Ottoman sultan from 1520, conqueror of Belgrade, Rhodes and most of Hungary. At Mohács (1526) his army destroyed the Hungarian royal army in under two hours.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [pct('morale', 'infantry', [0.1, 0.2])],
    skills: [holdTheLine('sultansGuns', 'The Sultan’s Guns')],
  },
  {
    id: 'tokugawaIeyasu',
    name: 'Tokugawa Ieyasu',
    pennant: 'IEYASU',
    rarity: 'epic',
    age: 5,
    era: 'Tokugawa clan',
    playable: true,
    lived: '1543–1616',
    bio: 'Nobunaga’s ally at Nagashino and leader of the Eastern army that won Sekigahara (1600). He founded the Tokugawa shogunate, which ruled Japan until 1868.',
    traitText: 'Army +5% (up to +15%) morale.',
    traits: [pct('morale', 'all', [0.05, 0.15])],
    skills: [cohesionUp('signalVolley', 'The Signal Volley')],
  },
  // Rare
  {
    id: 'gastonDeFoix',
    name: 'Gaston de Foix',
    pennant: 'GASTON',
    rarity: 'rare',
    age: 5,
    era: 'France',
    playable: true,
    lived: '1489–1512',
    bio: 'Nephew of Louis XII who in a few months of 1512 relieved Bologna, stormed Brescia and won Ravenna, where he was killed at 22 charging the retreating Spanish infantry.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [pct('impact', 'cavalry', [0.1, 0.2])],
    skills: [chargeAgain('rideAgain', 'Ride Again')],
  },
  {
    id: 'francisI',
    name: 'Francis I',
    pennant: 'FRANCIS',
    rarity: 'rare',
    age: 5,
    era: 'France',
    playable: true,
    lived: '1494–1547',
    bio: 'King of France from 1515, who won Marignano in his first year and was captured at Pavia ten years later. He fought at the head of his gendarmes in both battles.',
    traitText: 'Cavalry +10% (up to +20%) morale.',
    traits: [pct('morale', 'cavalry', [0.1, 0.2])],
    skills: [chargeAgain('kingsCharge', 'The King’s Charge')],
  },
  {
    id: 'takedaShingen',
    name: 'Takeda Shingen',
    pennant: 'SHINGEN',
    rarity: 'rare',
    age: 5,
    era: 'Takeda clan',
    playable: true,
    lived: '1521–1573',
    bio: 'Daimyō of Kai and one of the most feared commanders of the Sengoku period, who fought Uesugi Kenshin five times at Kawanakajima. He died on campaign against Nobunaga and Ieyasu in 1573.',
    traitText: 'Cavalry +5% (up to +15%) armour.',
    traits: [pct('armor', 'cavalry', [0.05, 0.15])],
    skills: [holdFast('immovableMountain', 'Immovable as the Mountain')],
  },
  // Enemy-only commanders
  commander({
    id: 'charlesTheBold',
    name: 'Charles the Bold',
    pennant: 'CHARLES',
    rarity: 'epic',
    era: 'Burgundy',
    lived: '1433–1477',
    bio: 'Duke of Burgundy whose armies were destroyed by the Swiss at Grandson, Morat and Nancy, where he was killed in 1477. He had built a modern standing army with artillery.',
    traitText: 'Shooters +5% (up to +15%) ranged.',
    trait: pct('ranged', 'shooters', [0.05, 0.15]),
  }),
  commander({
    id: 'francescoGonzaga',
    name: 'Francesco Gonzaga',
    pennant: 'GONZAGA',
    rarity: 'rare',
    era: 'Holy League',
    lived: '1466–1519',
    bio: 'Marquis of Mantua and captain-general of Venice, who commanded the League army at Fornovo. Venice celebrated the battle as a victory, though the French escaped.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'nemours',
    name: 'Duke of Nemours',
    pennant: 'NEMOURS',
    rarity: 'rare',
    era: 'France',
    lived: '1472–1503',
    bio: 'Louis d’Armagnac, French viceroy of Naples, killed by arquebus fire leading the gendarmes against the Spanish ditch at Cerignola.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'ramonDeCardona',
    name: 'Ramón de Cardona',
    pennant: 'CARDONA',
    rarity: 'rare',
    era: 'Spain',
    lived: 'c. 1467–1522',
    bio: 'Viceroy of Naples who commanded the Spanish-Papal army at Ravenna behind Pedro Navarro’s entrenchments, and left the field with the cavalry.',
    traitText: 'Infantry +5% (up to +15%) armour.',
    trait: pct('armor', 'infantry', [0.05, 0.15]),
    skill: holdFast('holdFast', 'Hold Fast'),
  }),
  commander({
    id: 'mexicaCihuacoatl',
    name: 'Mexica Cihuacoatl',
    pennant: 'CIHUACOATL',
    rarity: 'rare',
    era: 'Mexica Empire',
    lived: 'd. 1520',
    bio: 'The commander at Otumba, who carried the army’s standard on his back; later sources name him as the cihuacoatl Matlatzincatzin. His death and the loss of the standard broke the army.',
    traitText: 'Infantry +5% (up to +15%) morale.',
    trait: pct('morale', 'infantry', [0.05, 0.15]),
  }),
  commander({
    id: 'louisII',
    name: 'Louis II of Hungary',
    pennant: 'LOUIS',
    rarity: 'rare',
    era: 'Hungary',
    lived: '1506–1526',
    bio: 'King of Hungary and Bohemia at twenty, who drowned in the flooded Csele stream fleeing Mohács. Field command lay with Archbishop Pál Tomori.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'ibrahimLodi',
    name: 'Ibrahim Lodi',
    pennant: 'IBRAHIM',
    rarity: 'rare',
    era: 'Delhi Sultanate',
    lived: 'd. 1526',
    bio: 'Last Lodi sultan of Delhi, killed at Panipat. His quarrels with his Afghan nobles had led some of them to invite Babur in.',
    traitText: 'Cavalry +5% (up to +15%) morale.',
    trait: pct('morale', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'takedaKatsuyori',
    name: 'Takeda Katsuyori',
    pennant: 'KATSUYORI',
    rarity: 'rare',
    era: 'Takeda clan',
    lived: '1546–1582',
    bio: 'Shingen’s heir, who attacked the Oda-Tokugawa palisade at Nagashino in 1575 and lost many of his senior commanders. The Takeda house was destroyed in 1582.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'ishidaMitsunari',
    name: 'Ishida Mitsunari',
    pennant: 'MITSUNARI',
    rarity: 'rare',
    era: 'Western army',
    lived: '1559/60–1600',
    bio: 'Toyotomi administrator who organised the Western coalition against Ieyasu. He was captured after Sekigahara and executed in Kyoto.',
    traitText: 'Infantry +5% (up to +15%) armour.',
    trait: pct('armor', 'infantry', [0.05, 0.15]),
    skill: holdFast('holdFast', 'Hold Fast'),
  }),
  commander({
    id: 'ranaSanga',
    name: 'Rana Sanga',
    pennant: 'SANGA',
    rarity: 'epic',
    era: 'Mewar',
    lived: '1482–1528',
    bio: 'Rana of Mewar, leader of a coalition of Rajput rulers and Afghan allies against Babur at Khanwa. Wounded and carried from the field, he died the next year.',
    traitText: 'Cavalry +10% (up to +20%) morale.',
    trait: pct('morale', 'cavalry', [0.1, 0.2]),
  }),
  commander({
    id: 'franciscoPizarro',
    name: 'Francisco Pizarro',
    pennant: 'PIZARRO',
    rarity: 'rare',
    era: 'Spanish expedition',
    lived: 'c. 1478–1541',
    bio: 'Leader of the Spanish expedition that seized the Inca ruler Atahualpa in an ambush at Cajamarca in 1532. He was killed by rival Spaniards in Lima in 1541.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
  commander({
    id: 'imagawaYoshimoto',
    name: 'Imagawa Yoshimoto',
    pennant: 'YOSHIMOTO',
    rarity: 'rare',
    era: 'Imagawa clan',
    lived: '1519–1560',
    bio: 'One of the most powerful daimyō of eastern Japan, killed when Nobunaga’s small force fell on his resting headquarters at Okehazama during a storm.',
    traitText: 'Infantry +5% (up to +15%) morale.',
    trait: pct('morale', 'infantry', [0.05, 0.15]),
  }),
  commander({
    id: 'uesugiKenshin',
    name: 'Uesugi Kenshin',
    pennant: 'KENSHIN',
    rarity: 'epic',
    era: 'Uesugi clan',
    lived: '1530–1578',
    bio: 'Daimyō of Echigo and Shingen’s great rival. In 1561 he slipped off Saijōsan by night and fell on the Takeda main body in the morning fog at Kawanakajima.',
    traitText: 'Army +5% (up to +15%) impact.',
    trait: pct('impact', 'all', [0.05, 0.15]),
    skill: cohesionUp('bishamonBanner', 'Bishamonten’s Banner'),
  }),
  commander({
    id: 'sebastianI',
    name: 'Sebastian of Portugal',
    pennant: 'SEBASTIAN',
    rarity: 'rare',
    era: 'Portugal',
    lived: '1554–1578',
    bio: 'King of Portugal who invaded Morocco and died at Alcácer Quibir. His death without an heir led to the union of Portugal with Spain in 1580.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    trait: pct('impact', 'cavalry', [0.05, 0.15]),
  }),
];

// ---------- Battles ----------

const W = 6 as const;
const N = 0 as const;
const S = 4 as const;
const SW = 5 as const;
const NW = 7 as const;

/** Deployment rows: 'D' on columns x0–x1 of rows y0–y1 (16 × 10). */
function dep(x0: number, x1: number, y0: number, y1: number): string[] {
  return Array.from({ length: 10 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) =>
      x >= x0 && x <= x1 && y >= y0 && y <= y1 ? 'D' : '.',
    ).join(''),
  );
}

/** The same elevation row on every row of the map. */
const flatRows = (row: string): string[] => Array.from({ length: 10 }, () => row);

/*
 * Morat, 22 June 1476 (Murten, Switzerland). ambushAndVision.
 * The Swiss came out of the woods at midday and stormed the Grünhag while most of the
 * Burgundian army was back in camp: the Burgundian units start below strength.
 * Sources: Vaughan, Charles the Bold (1973). Delbrück, History of the Art of War vol. 4.
 */
const morat: CampaignBattle = {
  id: 'morat',
  name: 'Morat',
  year: '1476',
  age: 5,
  lat: 46.93,
  lon: 7.12,
  biome: 'green',
  challengeType: 'ambushAndVision',
  problem: 'Storm the hedge before the Burgundian army returns from its camp.',
  briefing:
    'Charles the Bold has walled off the road to Morat with a hedge and guns, but after a morning standing in the rain most of his army has gone back to camp. Come out of the woods now. Storm the hedge while it is thinly held, then roll up the camps along the lake.',
  terrain: [
    'FFFF............',
    'FFF.....W.......',
    'FF......W....V..',
    'F.......W.......',
    'F.......W.......',
    'FF......W.......',
    'FFF.....W.....~~',
    'FFFF..........~~',
    'FFF.........~~~~',
    'FF.........~~~~~',
  ],
  elevation: flatRows('1111000110000000'),
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'explorationFieldGuns', level: 1, x: 9, y: 3, facing: W },
    { type: 'explorationArquebusiers', level: 1, x: 9, y: 5, facing: W, strength: 80 },
    { type: 'explorationPikemen', level: 1, x: 11, y: 4, facing: W, strength: 80 },
    { type: 'explorationMenAtArms', level: 1, x: 12, y: 2, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 1, x: 11, y: 6, facing: W, strength: 70 },
  ],
  enemyGeneral: { id: 'charlesTheBold', rank: 4 },
  posture: 'defensive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'explorationPikemen', level: 1 },
      { type: 'explorationPikemen', level: 1 },
      { type: 'explorationArquebusiers', level: 1 },
      { type: 'explorationMenAtArms', level: 1 },
      { type: 'cataphracts', level: 2 },
    ],
    general: { id: 'explorationColonel', rank: 3 },
  },
  bonus: { kind: 'winByTurn', turn: 9 },
  bonusText: 'Win by turn 9, before the camps can form a line.',
};

/*
 * Fornovo, 6 July 1495 (Fornovo di Taro, Italy). riverCrossing.
 * The Taro was in flood after a night of storms: the League can only cross at the fords.
 * Sources: Mallett and Shaw, The Italian Wars (2012). Commynes, Memoirs book 8.
 */
const fornovo: CampaignBattle = {
  id: 'fornovo',
  name: 'Fornovo',
  year: '1495',
  age: 5,
  lat: 44.69,
  lon: 10.1,
  biome: 'green',
  challengeType: 'riverCrossing',
  problem: 'Hold your bank and beat each enemy column as it comes out of the fords.',
  briefing:
    'The King of France must march home past a League army twice his size, waiting across the Taro. A night of storms has swollen the river, and the enemy can only come at you through the fords. Stand back from the bank and charge each column as it climbs out of the water.',
  terrain: [
    '.........~......',
    '....,....~...,,.',
    '.........~......',
    '.........=......',
    '..V......~......',
    '.........~......',
    '.........~....FF',
    '.........=....FF',
    '.........~......',
    '.........~......',
  ],
  deployment: dep(1, 5, 1, 8),
  enemy: [
    { type: 'explorationMenAtArms', level: 1, x: 11, y: 3, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 1, x: 11, y: 7, facing: W },
    { type: 'explorationLightCavalry', level: 1, x: 12, y: 1, facing: W },
    { type: 'explorationLightCavalry', level: 1, x: 12, y: 8, facing: W },
    { type: 'explorationPikemen', level: 1, x: 13, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'francescoGonzaga', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationPikemen', level: 1 },
      { type: 'explorationArquebusiers', level: 1 },
      { type: 'explorationFieldGuns', level: 1 },
    ],
    general: { id: 'explorationColonel', rank: 3 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10, while the League is still crossing.',
};

/*
 * Cerignola, 28 April 1503 (Apulia, Italy). hillsAndDefence.
 * Gonzalo's ditch and parapet across the foot of the vineyard slope (the W column).
 * Sources: Oman, Art of War in the Sixteenth Century (1937). Taylor, Art of War in Italy (1921).
 */
const cerignola: CampaignBattle = {
  id: 'cerignola',
  name: 'Cerignola',
  year: '1503',
  age: 5,
  lat: 41.27,
  lon: 15.9,
  biome: 'mediterranean',
  challengeType: 'hillsAndDefence',
  problem: 'Hold the ditch with shot and pike until the French charge breaks, then counter-attack.',
  briefing:
    'You hold the vineyard slope of Cerignola behind a fresh ditch and parapet. The Duke of Nemours is bringing up his gendarmes and Swiss pikes as the sun goes down. Line the ditch with your shot, keep your pikes close behind it, and let the French come to you.',
  terrain: [
    '................',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '...,,.W.........',
    '................',
  ],
  elevation: flatRows('1111111000000000'),
  deployment: dep(1, 5, 1, 8),
  enemy: [
    { type: 'gendarmes', level: 2, x: 11, y: 3, facing: W, general: true },
    { type: 'gendarmes', level: 2, x: 11, y: 6, facing: W },
    { type: 'swissPikemen', level: 2, x: 13, y: 4, facing: W },
    { type: 'swissPikemen', level: 2, x: 13, y: 6, facing: W },
    // Gascon crossbowmen: the ladder's shot card.
    { type: 'explorationArquebusiers', level: 1, x: 12, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'nemours', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testPosture: 'defensive',
  testArmy: {
    units: [
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationMenAtArms', level: 1 },
    ],
    general: { id: 'explorationColonel', rank: 4 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Nemours, as the Spanish arquebusiers did.',
};

/*
 * Ravenna, 11 April 1512 (Emilia-Romagna, Italy). attrition.
 * The League lies behind Navarro's ditch; its army comes out when the cannonade has done its
 * work (timed posture). The Ronco runs along the south edge.
 * Sources: Taylor, Art of War in Italy (1921). Mallett and Shaw, The Italian Wars (2012).
 */
const ravenna: CampaignBattle = {
  id: 'ravenna',
  name: 'Ravenna',
  year: '1512',
  age: 5,
  lat: 44.38,
  lon: 12.22,
  biome: 'green',
  challengeType: 'attrition',
  problem:
    'Bombard the entrenched line until its cavalry is forced out, and keep your general alive.',
  briefing:
    'The Spanish and Papal army waits behind Pedro Navarro’s ditch on the Ronco. An assault on the works would be murder, so bring your guns forward and make them suffer. When their horse can bear it no longer and charges out, meet it with your own, and keep your general out of the final pursuit.',
  terrain: [
    '................',
    '..........W.....',
    '..........W.....',
    '..........W.....',
    '..........W.....',
    '..........W.....',
    '..........W.....',
    '..........W.....',
    '................',
    '~~~~~~~~~~~~~~~~',
  ],
  deployment: dep(1, 4, 0, 8),
  enemy: [
    { type: 'explorationArquebusiers', level: 2, x: 10, y: 3, facing: W },
    { type: 'explorationArquebusiers', level: 2, x: 10, y: 6, facing: W },
    { type: 'explorationPikemen', level: 2, x: 11, y: 4, facing: W },
    { type: 'explorationFieldGuns', level: 2, x: 11, y: 2, facing: W },
    { type: 'explorationMenAtArms', level: 2, x: 12, y: 7, facing: W, general: true },
    { type: 'explorationLightCavalry', level: 1, x: 12, y: 1, facing: W },
  ],
  enemyGeneral: { id: 'ramonDeCardona', rank: 5 },
  posture: 'timed',
  attackTurn: 5,
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationPikemen', level: 2 },
    ],
    general: { id: 'explorationColonel', rank: 4 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive: Gaston de Foix fell in the pursuit.',
};

/*
 * Marignano, 13–14 September 1515 (Melegnano, Italy). holdUntilReinforcements.
 * The second morning: the Swiss attack again at dawn; Alviano's Venetians come in from the
 * south (Lodi) on turn 5. Swiss captains commanded collectively: the generic Colonel card.
 * Sources: Knecht, Renaissance Warrior and Patron (1994). Oman (1937).
 */
const marignano: CampaignBattle = {
  id: 'marignano',
  name: 'Marignano',
  year: '1515',
  age: 5,
  lat: 45.36,
  lon: 9.32,
  biome: 'green',
  challengeType: 'holdUntilReinforcements',
  problem:
    'Hold the camp against the Swiss columns until the Venetian army arrives from the south.',
  briefing:
    'The Swiss fought you until midnight and are coming again at dawn. Your guns sit behind the ditch, and Alviano’s Venetians are marching to you from Lodi. Keep the pike columns off your guns with cavalry charges into their flanks, and hold until the Venetians come in from the south.',
  terrain: [
    '................',
    '...,......,.....',
    '.....W..........',
    '.....W....,.....',
    '.....W..........',
    '.....W..........',
    '.....W....,.....',
    '...,.........,..',
    '.........V......',
    '................',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'swissPikemen', level: 3, x: 11, y: 2, facing: W },
    { type: 'swissPikemen', level: 3, x: 11, y: 4, facing: W, general: true },
    { type: 'swissPikemen', level: 3, x: 11, y: 6, facing: W },
    { type: 'swissPikemen', level: 3, x: 13, y: 3, facing: W },
    { type: 'explorationArquebusiers', level: 2, x: 13, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'explorationColonel', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  // History brief: Alviano's Venetian vanguard reaches the Swiss flank mid-morning.
  reinforcements: [
    {
      side: 'player',
      turn: 5,
      edge: 'south',
      units: [
        { type: 'explorationMenAtArms', level: 2 },
        { type: 'explorationPikemen', level: 2 },
      ],
    },
  ],
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'gendarmes', level: 1 },
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'landsknechts', level: 1 },
      { type: 'explorationPikemen', level: 2 },
    ],
    general: { id: 'francisI', rank: 3 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

/*
 * Otumba, 7 July 1520 (State of Mexico). strikeTheCommander.
 * The Mexica army surrounds the survivors of the Noche Triste (units north and south of the
 * deployment as well as east). Sensitivity: see the brief; the Tlaxcalans are partners.
 * Sources: Hassig, Mexico and the Spanish Conquest (2006). Cortés, Letters from Mexico.
 */
const otumba: CampaignBattle = {
  id: 'otumba',
  name: 'Otumba',
  year: '1520',
  age: 5,
  lat: 19.7,
  lon: -98.75,
  biome: 'arid',
  challengeType: 'strikeTheCommander',
  problem:
    'Survive the encirclement long enough to reach and destroy the commander with the standard.',
  briefing:
    'You are what is left of the army that fled Tenochtitlan, Spaniards and Tlaxcalans together, exhausted and short of powder. A Mexica army has closed round you on the open plain of Otumba. Keep your foot together and send your horsemen through the press at the commander and his standard.',
  terrain: [
    '................',
    '......,.........',
    '..,.............',
    '..........,.....',
    '................',
    '................',
    '.....,..........',
    '...........,....',
    '..,.............',
    '................',
  ],
  deployment: dep(1, 4, 2, 7),
  enemy: [
    { type: 'mexicaWarriors', level: 2, x: 6, y: 0, facing: SW },
    { type: 'mexicaWarriors', level: 2, x: 6, y: 9, facing: NW },
    { type: 'mexicaWarriors', level: 2, x: 9, y: 3, facing: W },
    { type: 'mexicaWarriors', level: 2, x: 9, y: 6, facing: W },
    { type: 'mexicaWarriors', level: 2, x: 11, y: 5, facing: W },
    { type: 'eagleJaguarWarriors', level: 2, x: 13, y: 4, facing: W, general: true },
  ],
  enemyGeneral: { id: 'mexicaCihuacoatl', rank: 5 },
  posture: 'aggressive',
  turnLimit: 10,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationLightCavalry', level: 2 },
    ],
    general: { id: 'explorationColonel', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down the commander with the standard.',
};

/*
 * Pavia, 24 February 1525 (park of Mirabello, Italy). ambushAndVision.
 * Dawn in mist among the copses of the walled park; the Vernavola crosses it north to south.
 * Sources: Konstam, Pavia 1525 (1996). Oman (1937). Knecht (1994).
 */
const pavia: CampaignBattle = {
  id: 'pavia',
  name: 'Pavia',
  year: '1525',
  age: 5,
  lat: 45.21,
  lon: 9.16,
  biome: 'green',
  challengeType: 'ambushAndVision',
  problem: 'Draw the gendarmes into the woods, then shoot them down from cover.',
  briefing:
    'Your army is inside the park of Mirabello at first light, with mist between the trees. The King of France will charge with his gendarmes, and he is brave enough to outrun his own guns. Put your shot in the copses where horse cannot reach them, let the charge come, and take the king.',
  terrain: [
    'FF....~.....FF..',
    'FF....~.........',
    '......=...,.....',
    '..FF..~.........',
    '..FF..~.........',
    '......=.........',
    '..FF..~.........',
    '..FF..~......FF.',
    '......=.....FFF.',
    'FF....~.........',
  ],
  deployment: dep(1, 5, 1, 8),
  enemy: [
    { type: 'gendarmes', level: 3, x: 10, y: 4, facing: W, general: true },
    { type: 'gendarmes', level: 3, x: 10, y: 6, facing: W },
    { type: 'swissPikemen', level: 2, x: 12, y: 3, facing: W },
    // The Black Band, landsknechts in French service.
    { type: 'landsknechts', level: 3, x: 12, y: 7, facing: W },
    { type: 'explorationFieldGuns', level: 2, x: 13, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'francisI', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'spanishArquebusiers', level: 1 },
      { type: 'spanishArquebusiers', level: 1 },
      { type: 'landsknechts', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
    ],
    general: { id: 'explorationColonel', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Capture Francis I.',
};

/*
 * Mohács, 29 August 1526 (Hungary). cavalryAndPursuit.
 * The player is the Ottoman army on the escarpment (west), with guns chained behind carts (W);
 * marsh towards the Danube and the Csele stream (with two fords) in the south.
 * Sources: Perjés, The Fall of the Medieval Kingdom of Hungary (1989). Ágoston, Guns for the Sultan (2005).
 */
const mohacs: CampaignBattle = {
  id: 'mohacs',
  name: 'Mohács',
  year: '1526',
  age: 5,
  lat: 45.94,
  lon: 18.65,
  biome: 'green',
  challengeType: 'cavalryAndPursuit',
  problem:
    'Let the Hungarian knights spend their charge on your guns, then send your horse round their flanks.',
  briefing:
    'You are coming down from the heights to the plain of Mohács, and the Hungarian knights mean to catch you before you are formed. Put your guns and janissaries behind a line of chained carts and let the charge break on them. Then send your sipahis round both wings.',
  terrain: [
    '................',
    '................',
    '....W.....,.....',
    '....W...........',
    '....W.......MMMM',
    '....W.......MMMM',
    '....W...........',
    '................',
    '~~~~~=~~~~~~=~~~',
    '................',
  ],
  elevation: flatRows('1111000000000000'),
  deployment: dep(0, 3, 1, 7),
  enemy: [
    { type: 'explorationMenAtArms', level: 3, x: 10, y: 3, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 3, x: 10, y: 6, facing: W },
    { type: 'landsknechts', level: 2, x: 12, y: 3, facing: W },
    { type: 'explorationPikemen', level: 2, x: 11, y: 7, facing: W },
    { type: 'explorationFieldGuns', level: 2, x: 14, y: 2, facing: W },
    // Hussars.
    { type: 'explorationLightCavalry', level: 3, x: 13, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'louisII', rank: 3 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'sipahis', level: 1 },
      { type: 'sipahis', level: 1 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'explorationPikemen', level: 2 },
    ],
    general: { id: 'suleimanI', rank: 3 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Break the king’s own guard.',
};

/*
 * First Panipat, 21 April 1526 (Haryana, India). lineAndFlank.
 * Babur's roped carts (W) with gaps; the town (V) on his right, ditches and trees on his left.
 * Sources: Baburnama, trans. Thackston (1996). Gommans, Mughal Warfare (2002).
 */
const panipat: CampaignBattle = {
  id: 'panipat',
  name: 'First Panipat',
  year: '1526',
  age: 5,
  lat: 29.39,
  lon: 76.97,
  biome: 'arid',
  challengeType: 'lineAndFlank',
  problem: 'Hold the front with carts and guns while your horse wheels round both flanks.',
  briefing:
    'The Sultan of Delhi has brought an army many times your size, with war elephants. Your carts are roped together across the plain, the town covers your right and ditches your left. Let the elephants and horse crowd against the carts under your guns, then send your cavalry round both wings.',
  terrain: [
    'VV..............',
    'VV..............',
    '.....W..........',
    '.....W..........',
    '................',
    '.....W..........',
    '.....W..........',
    '.....W..........',
    ',,,.............',
    'FFF.............',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'hindustaniElephants', level: 3, x: 10, y: 4, facing: W },
    { type: 'hindustaniElephants', level: 3, x: 10, y: 6, facing: W },
    { type: 'explorationMenAtArms', level: 3, x: 12, y: 5, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 3, x: 11, y: 2, facing: W },
    { type: 'explorationLightCavalry', level: 3, x: 11, y: 8, facing: W },
    { type: 'explorationLightCavalry', level: 2, x: 13, y: 3, facing: W },
  ],
  enemyGeneral: { id: 'ibrahimLodi', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 7,
  testArmy: {
    units: [
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'explorationFieldGuns', level: 2 },
      { type: 'sipahis', level: 2 },
      { type: 'sipahis', level: 2 },
      { type: 'explorationLightCavalry', level: 3 },
    ],
    general: { id: 'babur', rank: 3 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Ibrahim Lodi.',
};

/*
 * Nagashino, 28 June 1575 (Shitaragahara, Japan). hillsAndDefence.
 * The Oda-Tokugawa palisade (W) with gaps, the Rengo stream with fords, paddies beyond.
 * Sources: Shinchō kōki, trans. Elisonas and Lamers (2011). Turnbull, Nagashino 1575 (2000).
 */
const nagashino: CampaignBattle = {
  id: 'nagashino',
  name: 'Nagashino',
  year: '1575',
  age: 5,
  lat: 34.92,
  lon: 137.56,
  biome: 'green',
  challengeType: 'hillsAndDefence',
  problem: 'Let the Takeda charge across the stream into the guns behind your palisade.',
  briefing:
    'The Takeda horse are the most feared in Japan, and they are about to charge you. You have built a palisade behind the Rengo stream and filled it with arquebusiers. Keep your guns behind the stakes, keep your spears close, and do not go out to meet the charge.',
  terrain: [
    'FF......~.......',
    'F.....W.~.......',
    '......W.~...,,..',
    '......W.=.......',
    '........~..,,...',
    '......W.~.......',
    '......W.=.......',
    '......W.~...,,..',
    'F.....W.~.......',
    'FF......~.......',
  ],
  elevation: flatRows('1111110000000000'),
  deployment: dep(1, 5, 1, 8),
  enemy: [
    // Takeda horse.
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 2, facing: W },
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 5, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 7, facing: W },
    { type: 'samurai', level: 3, x: 13, y: 3, facing: W },
    { type: 'samurai', level: 3, x: 13, y: 6, facing: W },
    // Ashigaru spearmen.
    { type: 'explorationPikemen', level: 3, x: 14, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'takedaKatsuyori', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 7,
  testPosture: 'defensive',
  testArmy: {
    units: [
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'samurai', level: 1 },
      { type: 'explorationFieldGuns', level: 2 },
    ],
    general: { id: 'tokugawaIeyasu', rank: 3 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit: let the palisade do the work.',
};

/*
 * Sekigahara, 21 October 1600 (Gifu, Japan). holdUntilReinforcements.
 * The Western army holds the hills (Sasaoyama in the north-east). There is no defection rule:
 * Kobayakawa's turn from Mount Matsuo is a player reinforcement from the south on turn 4.
 * Sources: Bryant, Sekigahara 1600 (1995). Totman, Tokugawa Ieyasu (1983).
 */
const sekigahara: CampaignBattle = {
  id: 'sekigahara',
  name: 'Sekigahara',
  year: '1600',
  age: 5,
  lat: 35.37,
  lon: 136.46,
  biome: 'green',
  challengeType: 'holdUntilReinforcements',
  problem:
    'Hold the valley in the fog until the waiting army on Mount Matsuo comes down on your side.',
  briefing:
    'The Western army holds the hills around the valley, and the fog is so thick you can hardly see their banners. On Mount Matsuo to the south, Kobayakawa Hideaki has promised to change sides, but he is waiting to see who is winning. Hold your ground in the valley and wait for him to come down on their flank.',
  terrain: [
    '.....FF....FFFFF',
    '..........,...FF',
    '................',
    '....V...........',
    '................',
    '................',
    '.......,........',
    '.....FF.........',
    '....FFF....FF...',
    '...FFFF...FFFF..',
  ],
  elevation: [
    '0000000000011222',
    '0000000000011122',
    '0000000000001111',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0001111000111100',
    '0011111001111110',
  ],
  deployment: dep(1, 4, 1, 7),
  enemy: [
    { type: 'explorationArquebusiers', level: 4, x: 11, y: 2, facing: W },
    { type: 'samurai', level: 4, x: 12, y: 3, facing: W, general: true },
    { type: 'explorationPikemen', level: 4, x: 11, y: 5, facing: W },
    // Ōtani Yoshitsugu's corps, facing Mount Matsuo.
    { type: 'samurai', level: 4, x: 11, y: 7, facing: W },
    { type: 'explorationFieldGuns', level: 3, x: 13, y: 1, facing: W },
    { type: 'explorationMenAtArms', level: 3, x: 13, y: 6, facing: W },
  ],
  enemyGeneral: { id: 'ishidaMitsunari', rank: 6 },
  posture: 'defensive',
  turnLimit: 12,
  // History brief: Kobayakawa Hideaki's defection around midday (no defection rule yet).
  reinforcements: [
    {
      side: 'player',
      turn: 4,
      edge: 'south',
      units: [
        { type: 'explorationPikemen', level: 3 },
        { type: 'explorationArquebusiers', level: 3 },
      ],
    },
  ],
  maxUnits: 7,
  testArmy: {
    units: [
      { type: 'samurai', level: 2 },
      { type: 'samurai', level: 2 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationMenAtArms', level: 3 },
    ],
    general: { id: 'tokugawaIeyasu', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

// ---------- Optional battles ----------

/*
 * Khanwa, 16 March 1527 (Rajasthan, India). attrition. Branches from First Panipat.
 * Babur's cart line and ditches again; Rana Sanga's coalition attacks both wings.
 * Sources: Baburnama, trans. Thackston (1996). Chandra, Medieval India part 2 (2005).
 */
const khanwa: CampaignBattle = {
  id: 'khanwa',
  name: 'Khanwa',
  year: '1527',
  age: 5,
  lat: 27.03,
  lon: 77.53,
  biome: 'arid',
  challengeType: 'attrition',
  branchesFrom: 'panipat',
  problem: 'Endure the Rajput cavalry attacks on your wings, then advance from the cart line.',
  briefing:
    'Rana Sanga has gathered the Rajput kings and their Afghan allies, and your own men are frightened. You have dug in behind carts and ditches as at Panipat. Hold the line while their horse wear themselves out against it, then lead your army out.',
  terrain: [
    '................',
    '.....W....,.....',
    '.....W..........',
    '.....W..........',
    '..........,.....',
    '.....W..........',
    '.....W..........',
    '.....W....,.....',
    '................',
    '................',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 2, facing: W },
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 5, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 4, x: 11, y: 8, facing: W },
    { type: 'hindustaniElephants', level: 3, x: 10, y: 4, facing: W },
    { type: 'explorationLightCavalry', level: 3, x: 13, y: 1, facing: W },
    { type: 'explorationLightCavalry', level: 3, x: 13, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'ranaSanga', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 7,
  firstWinUnlocks: { generals: ['babur'] },
  testArmy: {
    units: [
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationFieldGuns', level: 3 },
      { type: 'explorationFieldGuns', level: 3 },
      { type: 'sipahis', level: 2 },
      { type: 'sipahis', level: 2 },
      { type: 'explorationPikemen', level: 3 },
    ],
    general: { id: 'explorationColonel', rank: 6 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

/*
 * Cajamarca, 16 November 1532 (Peru). desperateDefence. Branches from Otumba.
 * Sensitivity (ROSTER): an ambush and massacre, not a battle. The player is never asked to
 * carry it out: the player commands the Inca escort in the square and must survive the
 * ambush sprung from the buildings around it (hold out). Pizarro is an enemy-only card.
 * NB: 7.16° S lies outside the age region (south 10); the region needs south ≈ −10.
 * Sources: Hemming, The Conquest of the Incas (1970). Xerez, True Account (1534).
 */
const cajamarca: CampaignBattle = {
  id: 'cajamarca',
  name: 'Cajamarca',
  year: '1532',
  age: 5,
  lat: -7.16,
  lon: -78.51,
  biome: 'green',
  challengeType: 'desperateDefence',
  branchesFrom: 'otumba',
  problem:
    'Keep the escort together and survive the ambush until the army outside the town can come.',
  briefing:
    'Historically, Atahualpa’s largely unarmed retinue was ambushed in this square and thousands were killed. Here his escort is ready: the Spanish horsemen and guns hidden in the buildings all around are about to strike. Keep your units together in the open square, protect your general, and hold out until the army camped outside the town can reach you.',
  terrain: [
    '..VVVVVVVVVVVV..',
    '..V..........V..',
    '...............,',
    '..V..........V..',
    '..V..........V..',
    '..V..........V..',
    '..V..........V..',
    '...............,',
    '..V..........V..',
    '..VVVVVVVVVVVV..',
  ],
  deployment: dep(4, 8, 2, 7),
  enemy: [
    { type: 'explorationMenAtArms', level: 2, x: 13, y: 3, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 2, x: 8, y: 9, facing: N },
    { type: 'explorationArquebusiers', level: 2, x: 8, y: 0, facing: S },
    { type: 'explorationFieldGuns', level: 1, x: 13, y: 6, facing: W },
    { type: 'explorationPikemen', level: 2, x: 13, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'franciscoPizarro', rank: 4 },
  posture: 'aggressive',
  turnLimit: 8,
  holdOut: 'player',
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationPikemen', level: 2 },
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationArquebusiers', level: 2 },
      { type: 'explorationMenAtArms', level: 2 },
    ],
    general: { id: 'explorationCaptain', rank: 4 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive: Atahualpa was taken.',
};

/*
 * Ceresole, 14 April 1544 (Piedmont, Italy). lineAndFlank. Branches from Pavia.
 * Two low ridges with a hollow between; d'Avalos is the generic Colonel card.
 * Sources: Oman (1937). Monluc, Commentaires, ed. Roy (1971).
 */
const ceresole: CampaignBattle = {
  id: 'ceresole',
  name: 'Ceresole',
  year: '1544',
  age: 5,
  lat: 44.8,
  lon: 7.83,
  biome: 'green',
  challengeType: 'lineAndFlank',
  branchesFrom: 'pavia',
  problem: 'Win the pike fight in the centre while your cavalry keeps the wings.',
  briefing:
    'The Imperial army has come over the ridge opposite, and only a shallow hollow lies between you. Your shot have skirmished all morning; now the pikes are moving. Meet their landsknechts head on with your best foot, and send your gendarmes at the flanks.',
  terrain: [
    '................',
    '..,,.......,,...',
    '................',
    '................',
    '.......,........',
    '................',
    '................',
    '..,,.......,,...',
    '................',
    '................',
  ],
  elevation: flatRows('1111100000011111'),
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'landsknechts', level: 3, x: 11, y: 3, facing: W, general: true },
    { type: 'landsknechts', level: 3, x: 11, y: 5, facing: W },
    { type: 'spanishArquebusiers', level: 3, x: 10, y: 4, facing: W },
    { type: 'explorationPikemen', level: 3, x: 11, y: 7, facing: W },
    { type: 'explorationMenAtArms', level: 3, x: 13, y: 2, facing: W },
    { type: 'explorationArquebusiers', level: 2, x: 13, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'explorationColonel', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  firstWinUnlocks: { units: ['swissPikemen'] },
  testArmy: {
    units: [
      { type: 'gendarmes', level: 2 },
      { type: 'gendarmes', level: 2 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
    ],
    general: { id: 'francisI', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

/*
 * Okehazama, 12 June 1560 (Nagoya, Japan). strikeTheCommander. Branches from Nagashino.
 * A thunderstorm (rain: wet powder) hides the approach; the Imagawa headquarters rests in a
 * narrow valley between wooded hills, below strength and caught unready.
 * Sources: Shinchō kōki, trans. Elisonas and Lamers (2011). Turnbull, The Samurai (1977).
 */
const okehazama: CampaignBattle = {
  id: 'okehazama',
  name: 'Okehazama',
  year: '1560',
  age: 5,
  lat: 35.05,
  lon: 136.98,
  biome: 'forest',
  challengeType: 'strikeTheCommander',
  branchesFrom: 'nagashino',
  problem:
    'Use the storm to close on the enemy headquarters and kill Yoshimoto before his army forms.',
  briefing:
    'Imagawa Yoshimoto’s army is many times larger than yours, but his headquarters is resting in a narrow valley, celebrating. A storm has broken over the hills and their powder is wet. Come down through the trees and strike the headquarters before it can form.',
  terrain: [
    'FFFFFFFFFFFFFFFF',
    'FFFFF....FFFFFFF',
    '..FF............',
    '................',
    '......,.........',
    '................',
    '................',
    '..FF......,.....',
    'FFFFF...FFFFFFFF',
    'FFFFFFFFFFFFFFFF',
  ],
  elevation: [
    '1111111111111111',
    '1111111111111111',
    '1100000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1100000000000000',
    '1111111111111111',
    '1111111111111111',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'samurai', level: 2, x: 12, y: 5, facing: W, general: true },
    { type: 'explorationPikemen', level: 2, x: 10, y: 4, facing: W, strength: 85 },
    { type: 'explorationPikemen', level: 2, x: 13, y: 7, facing: W, strength: 85 },
    { type: 'explorationArquebusiers', level: 2, x: 10, y: 6, facing: W, strength: 85 },
    { type: 'explorationMenAtArms', level: 2, x: 13, y: 3, facing: W, strength: 85 },
  ],
  enemyGeneral: { id: 'imagawaYoshimoto', rank: 4 },
  posture: 'defensive',
  turnLimit: 10,
  maxUnits: 6,
  firstWinUnlocks: { generals: ['odaNobunaga'] },
  testArmy: {
    units: [
      { type: 'samurai', level: 2 },
      { type: 'samurai', level: 2 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationMenAtArms', level: 3 },
      { type: 'explorationMenAtArms', level: 3 },
    ],
    general: { id: 'tokugawaIeyasu', rank: 4 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Imagawa Yoshimoto.',
};

/*
 * Fourth Kawanakajima, 18 October 1561 (Nagano, Japan). holdUntilReinforcements. Branches
 * from Nagashino. The Sai river on the north edge; the Saijōsan detachment returns from the
 * south on turn 5.
 * Sources: Turnbull, Kawanakajima 1553–64 (2003). Turnbull, The Samurai (1977).
 */
const kawanakajima: CampaignBattle = {
  id: 'kawanakajima',
  name: 'Fourth Kawanakajima',
  year: '1561',
  age: 5,
  lat: 36.6,
  lon: 138.18,
  biome: 'green',
  challengeType: 'holdUntilReinforcements',
  branchesFrom: 'nagashino',
  problem: 'Hold the plain in the fog until your detachment returns from the mountain.',
  briefing:
    'Your plan has failed: the Uesugi army slipped off the mountain in the night, and it is coming at you out of the fog. Your other half is still marching back from the empty camp. Hold your ground and protect your general until the detachment comes in from the south.',
  terrain: [
    '~~~~~~~~=~~~~~~~',
    '................',
    '.......,........',
    '................',
    '..V.............',
    '................',
    '.........,......',
    '................',
    '................',
    '................',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'samurai', level: 3, x: 10, y: 4, facing: W, general: true },
    { type: 'explorationMenAtArms', level: 3, x: 11, y: 2, facing: W },
    { type: 'explorationMenAtArms', level: 3, x: 11, y: 6, facing: W },
    { type: 'explorationPikemen', level: 3, x: 12, y: 4, facing: W },
    { type: 'explorationArquebusiers', level: 3, x: 12, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'uesugiKenshin', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  reinforcements: [
    {
      side: 'player',
      turn: 5,
      edge: 'south',
      units: [
        { type: 'explorationMenAtArms', level: 3 },
        { type: 'explorationPikemen', level: 3 },
      ],
    },
  ],
  maxUnits: 6,
  firstWinUnlocks: { generals: ['takedaShingen'] },
  testArmy: {
    units: [
      { type: 'samurai', level: 2 },
      { type: 'samurai', level: 2 },
      { type: 'explorationMenAtArms', level: 3 },
      { type: 'explorationMenAtArms', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
    ],
    general: { id: 'explorationColonel', rank: 6 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive.',
};

/*
 * Alcácer Quibir, 4 August 1578 (Ksar el-Kebir, Morocco). cavalryAndPursuit. Branches from
 * Mohács. The Portuguese square between the Loukkos (north) and the Wadi al-Makhazin (south,
 * with its crossing in the south-east).
 * Sources: Bovill, The Battle of Alcazar (1952). Cook, The Hundred Years War for Morocco (1994).
 */
const alcacerQuibir: CampaignBattle = {
  id: 'alcacerQuibir',
  name: 'Alcácer Quibir',
  year: '1578',
  age: 5,
  lat: 35.0,
  lon: -5.9,
  biome: 'mediterranean',
  challengeType: 'cavalryAndPursuit',
  branchesFrom: 'mohacs',
  problem: 'Hold the Portuguese push in the centre and envelop their square with your horse.',
  briefing:
    'The young King of Portugal has marched deep into Morocco with his knights and mercenaries, and they are formed in a great square between two rivers. Their foot are strong, but they are slow and tired from the heat. Let your centre give ground and close round their flanks with your horse.',
  terrain: [
    '~~~~~~~~~~~~~~~~',
    '................',
    '.....,..........',
    '................',
    '................',
    '................',
    '..........,.....',
    '................',
    '................',
    '~~~~~~~~~~~~=~~~',
  ],
  deployment: dep(1, 4, 1, 8),
  enemy: [
    { type: 'explorationPikemen', level: 3, x: 11, y: 4, facing: W },
    { type: 'landsknechts', level: 3, x: 11, y: 6, facing: W },
    { type: 'explorationArquebusiers', level: 3, x: 10, y: 5, facing: W },
    { type: 'explorationMenAtArms', level: 3, x: 12, y: 5, facing: W, general: true },
    { type: 'explorationFieldGuns', level: 2, x: 10, y: 3, facing: W },
    // Al-Mutawakkil's Moroccan horse.
    { type: 'explorationLightCavalry', level: 2, x: 12, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'sebastianI', rank: 3 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 7,
  testArmy: {
    units: [
      { type: 'sipahis', level: 3 },
      { type: 'sipahis', level: 3 },
      { type: 'explorationLightCavalry', level: 3 },
      { type: 'explorationLightCavalry', level: 3 },
      { type: 'explorationArquebusiers', level: 3 },
      { type: 'explorationPikemen', level: 3 },
      { type: 'explorationMenAtArms', level: 3 },
    ],
    general: { id: 'suleimanI', rank: 4 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down King Sebastian.',
};

const BATTLES: CampaignBattle[] = [
  morat,
  fornovo,
  cerignola,
  ravenna,
  marignano,
  otumba,
  pavia,
  mohacs,
  panipat,
  nagashino,
  sekigahara,
  khanwa,
  cajamarca,
  ceresole,
  okehazama,
  kawanakajima,
  alcacerQuibir,
];

// ---------- Conditions ----------

/** Wind direction is where it blows towards (0 = east, π/2 = south). */
const WIND_E = 0;
const WIND_S = Math.PI / 2;
const WIND_W = Math.PI;
const WIND_N = -Math.PI / 2;

const CONDITIONS: Record<string, Conditions> = {
  // It rained all morning; the Swiss attacked around midday under grey skies.
  morat: { time: 'noon', weather: 'overcast', windDir: WIND_E, wind: 0.4 },
  // Night storms had swollen the Taro; the League attacked in the afternoon.
  fornovo: { time: 'afternoon', weather: 'overcast', windDir: WIND_W, wind: 0.4 },
  // Nemours attacked late in the day; the fight ended in the dark.
  cerignola: { time: 'dusk', weather: 'clear', windDir: WIND_E, wind: 0.3 },
  // Easter morning; the cannonade lasted about two hours.
  ravenna: { time: 'morning', weather: 'clear', windDir: WIND_E, wind: 0.2 },
  // The second day: the Swiss renewed the attack at first light.
  marignano: { time: 'dawn', weather: 'clear', windDir: WIND_W, wind: 0.2 },
  // A July day on the dry upland plain; the fighting lasted hours.
  otumba: { time: 'morning', weather: 'clear', windDir: WIND_W, wind: 0.4 },
  // Dawn in mist among the copses of the park.
  pavia: { time: 'dawn', weather: 'fog', windDir: WIND_E, wind: 0.1 },
  // Late afternoon; a storm broke over the field after the battle (Perjés).
  mohacs: { time: 'afternoon', weather: 'overcast', windDir: WIND_E, wind: 0.5 },
  // Ibrahim attacked early; Babur says it was over by midday.
  panipat: { time: 'morning', weather: 'clear', windDir: WIND_W, wind: 0.4 },
  // Rainy season: it had rained in the days before, but the guns could fire on the day.
  nagashino: { time: 'morning', weather: 'overcast', windDir: WIND_E, wind: 0.2 },
  // Thick fog after a night of rain; it lifted during the morning.
  sekigahara: { time: 'morning', weather: 'fog', windDir: WIND_E, wind: 0.1 },
  khanwa: { time: 'morning', weather: 'clear', windDir: WIND_W, wind: 0.4 },
  // Atahualpa entered the square late in the afternoon.
  cajamarca: { time: 'dusk', weather: 'clear', windDir: WIND_S, wind: 0.2 },
  ceresole: { time: 'morning', weather: 'clear', windDir: WIND_E, wind: 0.3 },
  // A sudden thunderstorm hid the Oda approach in the early afternoon.
  okehazama: { time: 'afternoon', weather: 'rain', windDir: WIND_E, wind: 0.8 },
  // The Uesugi struck at dawn as the river fog lifted.
  kawanakajima: { time: 'dawn', weather: 'fog', windDir: WIND_N, wind: 0.1 },
  // A hot August day; the battle began in the late morning.
  alcacerQuibir: { time: 'noon', weather: 'clear', windDir: WIND_W, wind: 0.5 },
};

export const AGE5: AgeContent = {
  units: UNITS,
  generals: GENERALS,
  battles: BATTLES,
  conditions: CONDITIONS,
  main: [
    'morat',
    'fornovo',
    'cerignola',
    'ravenna',
    'marignano',
    'otumba',
    'pavia',
    'mohacs',
    'panipat',
    'nagashino',
    'sekigahara',
  ],
  optional: ['khanwa', 'cajamarca', 'ceresole', 'okehazama', 'kawanakajima', 'alcacerQuibir'],
  starterUnits: [
    'explorationPikemen',
    'explorationArquebusiers',
    'explorationLightCavalry',
    'explorationMenAtArms',
    'explorationFieldGuns',
  ],
  starterGenerals: ['explorationCaptain', 'explorationColonel'],
  legendary: 'janissaries',
};
