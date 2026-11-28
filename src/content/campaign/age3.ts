import { Cohesion } from '../../core/types';
import type { EraUnitDef } from '../eraUnits';
import type { GeneralEntry } from '../generals';
import type { Conditions } from '../../rt/conditions';
import type { AgeContent, CampaignBattle } from './types';

/**
 * Age 3 content (BattleQuest 3D), built from docs/history/age-03-*.md: troops, generals,
 * battles and conditions. See AgeContent in ./types.ts.
 *
 * Names, dates, coordinates, commanders, troop modifiers and sources follow the brief. The
 * brief's map sketches are placeholders (most are the same 3×3 blocks), so each map below
 * abstracts the ground its `whatHappened` and decisive factor describe. The player is the
 * historical victor, except at Roncevaux Pass, where ROSTER.md has the player defend
 * Charlemagne's rearguard (and the battle rewards Charlemagne).
 */

const N = 0 as const;
const S = 4 as const;
const W = 6 as const;

// ---------------------------------------------------------------------------------------
// Troops (brief "Troops", as written)
// ---------------------------------------------------------------------------------------

const units: EraUnitDef[] = [
  {
    id: 'earlyMedievalSpearmen',
    name: 'Early medieval spearmen',
    age: 3,
    archetype: 'spearmen',
    rarity: 'common',
    flavor: 'Hold the line.',
    history:
      'Early medieval spearmen represent a historically attested battlefield role in European and Near Eastern armies forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { armor: 1 },
  },
  {
    id: 'earlyMedievalArchers',
    name: 'Early medieval archers',
    age: 3,
    archetype: 'archers',
    rarity: 'common',
    flavor: 'Missiles before contact.',
    history:
      'Early medieval archers represent a historically attested battlefield role in European and Near Eastern armies forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
  },
  {
    id: 'earlyMedievalSkirmishers',
    name: 'Early medieval skirmishers',
    age: 3,
    archetype: 'skirmishers',
    rarity: 'common',
    flavor: 'Screen and withdraw.',
    history:
      'Early medieval skirmishers represent a historically attested battlefield role in Mediterranean and steppe armies forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { mp: 1 },
  },
  {
    id: 'earlyMedievalLightCavalry',
    name: 'Early medieval light cavalry',
    age: 3,
    archetype: 'lightCavalry',
    rarity: 'common',
    flavor: 'Circle the flank.',
    history:
      'Early medieval light cavalry represent a historically attested battlefield role in Steppe, Arab and Turkish armies forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
  },
  {
    id: 'frankishHeavyInfantry',
    name: 'Frankish heavy infantry',
    age: 3,
    archetype: 'heavySwordsmen',
    rarity: 'rare',
    flavor: 'Stand fast on the ridge.',
    history:
      'Frankish heavy infantry represent a historically attested battlefield role in Frankish realms forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { morale: 1, mp: -1 },
  },
  {
    id: 'byzantineSpearmen',
    name: 'Byzantine spearmen',
    age: 3,
    archetype: 'spearmen',
    rarity: 'rare',
    flavor: 'Order amid the pressure.',
    history:
      'Byzantine spearmen represent a historically attested battlefield role in Byzantine Empire forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { armor: 1, morale: 1 },
  },
  {
    id: 'normanKnights',
    name: 'Norman knights',
    age: 3,
    archetype: 'heavyCavalry',
    rarity: 'rare',
    flavor: 'The charge must be timed.',
    history:
      'Norman knights represent a historically attested battlefield role in Norman principalities forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { impact: 1, morale: 1 },
  },
  {
    id: 'turkicHorseArchers',
    name: 'Turkic horse archers',
    age: 3,
    archetype: 'lightCavalry',
    rarity: 'rare',
    flavor: 'Never meet strength head-on.',
    history:
      'Turkic horse archers represent a historically attested battlefield role in Seljuk and steppe armies forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { ranged: 1, melee: -1 },
  },
  {
    id: 'varangianGuard',
    name: 'Varangian Guard',
    age: 3,
    archetype: 'heavySwordsmen',
    rarity: 'epic',
    flavor: 'Axes at the imperial standard.',
    history:
      'Varangian Guard represent a historically attested battlefield role in Byzantine Empire forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { melee: 1, armor: 1 },
  },
  {
    id: 'seljukHeavyCavalry',
    name: 'Seljuk heavy cavalry',
    age: 3,
    archetype: 'heavyCavalry',
    rarity: 'epic',
    flavor: 'Armour behind the arrows.',
    history:
      'Seljuk heavy cavalry represent a historically attested battlefield role in Great Seljuk Empire forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { impact: 1, armor: 1 },
  },
  {
    id: 'crusaderKnights',
    name: 'Crusader knights',
    age: 3,
    archetype: 'heavyCavalry',
    rarity: 'legendary',
    flavor: 'A compact charge with a long recovery.',
    history:
      'Crusader knights represent a historically attested battlefield role in Crusader states forces. Their small stat shift is a game abstraction, not a claim that every formation fought identically.',
    mods: { impact: 1, morale: 1 },
    // Signature ability (every Legendary has one): the close-order squadron that charges
    // knee to knee and must re-form after the charge ("a compact charge").
    extraTag: 'Formations',
  },
];

// ---------------------------------------------------------------------------------------
// Generals (brief "Generals"). As in Ages 1–2: 2 generic generals plus 9 named playable
// ones (the battle rewards among them); the other commanders lead enemy armies only. The
// brief's placeholder Rally skills become distinct existing effects for playable generals.
// Trait filters map the brief's "spearmen" / "heavy infantry" to infantry and "heavy
// cavalry" to cavalry (UnitFilter has no finer kinds).
// ---------------------------------------------------------------------------------------

const RALLY = {
  id: 'rally',
  name: 'Rally',
  description: 'One routed unit in the command radius rallies to Disrupted.',
  effect: { kind: 'rally' as const },
  cooldown: [4, 2] as [number, number],
  unlockRank: 1,
};

const generals: GeneralEntry[] = [
  {
    id: 'earlyMedievalCaptain',
    name: 'Early Medieval Captain',
    pennant: 'EARLYMEDIE',
    rarity: 'common',
    age: 3,
    era: 'Any',
    playable: true,
    lived: 'unknown; composite card',
    bio: 'A generic commander card for armies whose battlefield leadership is uncertain or shared.',
    traitText: 'Infantry +5% (up to +15%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.05, 0.15] }],
    skills: [RALLY],
  },
  {
    id: 'earlyMedievalScout',
    name: 'Early Medieval Scout',
    pennant: 'EARLYMEDIE',
    rarity: 'uncommon',
    age: 3,
    era: 'Any',
    playable: true,
    lived: 'unknown; composite card',
    bio: 'A generic light-force commander card for reconnaissance and screening formations.',
    traitText: 'Light cavalry +2 (up to +3) MP.',
    traits: [{ kind: 'statAdd', stat: 'mp', filter: 'lightCavalry', value: [2, 3] }],
    skills: [RALLY],
  },
  {
    id: 'aetius',
    name: 'Flavius Aetius',
    pennant: 'FLAVIUSAET',
    rarity: 'epic',
    age: 3,
    era: 'Western Roman Empire',
    playable: true,
    lived: 'c. 390–454',
    bio: 'Roman general and consul who assembled a coalition against Attila in Gaul. The narrative record for Catalaunian Plains is fragmentary and partisan.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'coalitionLine',
        name: 'Coalition Line',
        description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
        effect: { kind: 'holdTheLine', turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'attila',
    name: 'Attila',
    pennant: 'ATTILA',
    rarity: 'legendary',
    age: 3,
    era: 'Hunnic Empire',
    playable: false,
    lived: 'c. 406–453',
    bio: 'Ruler of the Huns who invaded Gaul in 451 and faced Aetius’ coalition. His army and intentions are filtered through hostile Roman and Gothic accounts.',
    traitText: 'Light cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'lightCavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'narses',
    name: 'Narses',
    pennant: 'NARSES',
    rarity: 'epic',
    age: 3,
    era: 'Byzantine Empire',
    playable: false,
    lived: 'c. 478–573',
    bio: 'Byzantine courtier and general who commanded the imperial army at Taginae. Procopius is indispensable but writes from a strongly imperial perspective.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'totila',
    name: 'Totila',
    pennant: 'TOTILA',
    rarity: 'rare',
    age: 3,
    era: 'Ostrogoths',
    playable: false,
    lived: 'died 552',
    bio: 'Ostrogothic king who recovered much of Italy before his defeat and death at Taginae. His tactical decisions are known primarily through Procopius.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'khalidIbnAlWalid',
    name: 'Khalid ibn al-Walid',
    pennant: 'KHALIDIBNA',
    rarity: 'legendary',
    age: 3,
    era: 'Rashidun Caliphate',
    playable: true,
    lived: 'died 642',
    bio: 'Early Muslim commander traditionally associated with the mobile reserve at Yarmouk. The chronology and tactical detail of later Arabic narratives remain debated.',
    traitText: 'Light cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'lightCavalry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'mobileReserve',
        name: 'Mobile Reserve',
        description:
          "Use after charging: Khalid's unit and adjacent cavalry not in melee may charge again this turn (half their MP back).",
        effect: { kind: 'chargeAgain', mpFraction: 0.5 },
        cooldown: [4, 2],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'charlesMartel',
    name: 'Charles Martel',
    pennant: 'CHARLESMAR',
    rarity: 'epic',
    age: 3,
    era: 'Franks',
    playable: true,
    lived: 'c. 688–741',
    bio: 'Frankish ruler who defeated an Umayyad raiding force near Tours or Poitiers in 732. The battle’s scale and later symbolism exceed the contemporary evidence.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'wallOfIce',
        name: 'Wall of Ice',
        description: 'One unit in the command radius takes 30% less damage until your next turn.',
        effect: { kind: 'holdFast', damageTaken: 0.7 },
        cooldown: [3, 2],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'ottoI',
    name: 'Otto I',
    pennant: 'OTTOI',
    rarity: 'epic',
    age: 3,
    era: 'East Francia',
    playable: false,
    lived: '912–973',
    bio: 'East Frankish king and later emperor who defeated a Magyar raiding army at Lechfeld. The victory became foundational to Ottonian political memory.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'haroldGodwinson',
    name: 'Harold Godwinson',
    pennant: 'HAROLDGODW',
    rarity: 'rare',
    age: 3,
    era: 'England',
    playable: false,
    lived: 'c. 1022–1066',
    bio: 'King of England who defeated Harald Hardrada at Stamford Bridge and died at Hastings weeks later. The rapid movement between the two battles is central to the campaign.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'haraldHardrada',
    name: 'Harald Hardrada',
    pennant: 'HARALDHARD',
    rarity: 'epic',
    age: 3,
    era: 'Norway',
    playable: false,
    lived: 'c. 1015–1066',
    bio: 'Norwegian king and veteran of Byzantine service who invaded England in 1066. He was killed at Stamford Bridge.',
    traitText: 'Infantry +10% (up to +20%) melee.',
    traits: [{ kind: 'statPct', stat: 'melee', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'williamConqueror',
    name: 'William of Normandy',
    pennant: 'WILLIAMOFN',
    rarity: 'legendary',
    age: 3,
    era: 'Normandy',
    playable: true,
    lived: 'c. 1028–1087',
    bio: 'Duke of Normandy who conquered England after Hastings. The Bayeux Tapestry is valuable but is also a Norman political work.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'theDukeLives',
        name: 'The Duke Lives',
        description: 'Every unit in the command radius goes up one cohesion level.',
        effect: { kind: 'cohesionUp' },
        cooldown: [5, 3],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'alpArslan',
    name: 'Alp Arslan',
    pennant: 'ALPARSLAN',
    rarity: 'legendary',
    age: 3,
    era: 'Great Seljuk Empire',
    playable: false,
    lived: 'c. 1029–1072',
    bio: 'Seljuk sultan who defeated Roman Emperor Romanos IV at Manzikert. The battle did not instantly conquer Anatolia but altered its political balance.',
    traitText: 'Light cavalry +10% (up to +20%) ranged.',
    traits: [{ kind: 'statPct', stat: 'ranged', filter: 'lightCavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'bohemond',
    name: 'Bohemond of Taranto',
    pennant: 'BOHEMONDOF',
    rarity: 'epic',
    age: 3,
    era: 'First Crusade',
    playable: false,
    lived: 'c. 1054–1111',
    bio: 'Norman prince and crusade leader associated with the victory at Dorylaeum. Latin and Muslim sources give different accounts of its phases.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'kilijArslan',
    name: 'Kilij Arslan I',
    pennant: 'KILIJARSLA',
    rarity: 'rare',
    age: 3,
    era: 'Seljuk Sultanate of Rum',
    playable: false,
    lived: 'died 1107',
    bio: 'Seljuk ruler of Rum who attacked the First Crusade at Dorylaeum. His army did not destroy the crusader vanguard before its relief arrived.',
    traitText: 'Light cavalry +10% (up to +20%) ranged.',
    traits: [{ kind: 'statPct', stat: 'ranged', filter: 'lightCavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'frederickBarbarossa',
    name: 'Frederick Barbarossa',
    pennant: 'FREDERICKB',
    rarity: 'epic',
    age: 3,
    era: 'Holy Roman Empire',
    playable: false,
    lived: '1122–1190',
    bio: 'Holy Roman Emperor defeated by the Lombard League at Legnano. The battle’s exact field tactics are considerably less certain than its political impact.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [RALLY],
  },
  {
    id: 'belisarius',
    name: 'Belisarius',
    pennant: 'BELISARIUS',
    rarity: 'epic',
    age: 3,
    era: 'Byzantine Empire',
    playable: true,
    lived: 'c. 500–565',
    bio: 'Byzantine general who fought the Sasanians at Dara with a prepared defensive deployment. Procopius was his secretary and often favourable witness.',
    traitText: 'Infantry +10% (up to +20%) armour.',
    traits: [{ kind: 'statPct', stat: 'armor', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'horseBehindTheHill',
        name: 'Horse Behind the Hill',
        description: 'Your flank and rear attacks deal +30% damage for 2 turns.',
        effect: { kind: 'flankBoost', mult: 1.3, turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'saadIbnAbiWaqqas',
    name: "Sa'd ibn Abi Waqqas",
    pennant: 'SADIBNABIW',
    rarity: 'rare',
    age: 3,
    era: 'Rashidun Caliphate',
    playable: true,
    lived: 'died c. 674',
    bio: 'Early Muslim commander associated with the victory at al-Qadisiyyah. The traditional narrative was compiled long after the event and needs cautious use.',
    traitText: 'Army +5% (up to +10%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'all', value: [0.05, 0.1] }],
    skills: [
      {
        id: 'daysOfBattle',
        name: 'Days of Battle',
        description: 'Every unit in the command radius regains 15 strength.',
        effect: { kind: 'heal', amount: 15 },
        cooldown: [5, 3],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'brianBoru',
    name: 'Brian Boru',
    pennant: 'BRIANBORU',
    rarity: 'rare',
    age: 3,
    era: 'Ireland',
    playable: true,
    lived: 'c. 941–1014',
    bio: 'High king of Ireland killed after the victory at Clontarf. The battle was not simply an ethnic Irish-versus-Viking contest.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'highKingsLine',
        name: 'High King’s Line',
        description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
        effect: { kind: 'holdTheLine', turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'godfreyBouillon',
    name: 'Godfrey of Bouillon',
    pennant: 'GODFREYOFB',
    rarity: 'rare',
    age: 3,
    era: 'Kingdom of Jerusalem',
    playable: true,
    lived: 'c. 1060–1100',
    bio: 'Leader of the First Crusade and ruler of Jerusalem who defeated a Fatimid relief force at Ascalon. The outcome did not produce a permanent crusader occupation of the city.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'strikeTheCamp',
        name: 'Strike the Camp',
        description:
          "Use after charging: Godfrey's unit and adjacent cavalry not in melee may charge again this turn (half their MP back).",
        effect: { kind: 'chargeAgain', mpFraction: 0.5 },
        cooldown: [4, 2],
        unlockRank: 1,
      },
    ],
  },
  // Not in the brief: ROSTER.md makes Charlemagne the Roncevaux Pass reward.
  {
    id: 'charlemagne',
    name: 'Charlemagne',
    pennant: 'CHARLEMAGN',
    rarity: 'epic',
    age: 3,
    era: 'Franks',
    playable: true,
    lived: 'c. 747–814',
    bio: 'King of the Franks from 768 and emperor from 800. Returning from his Spanish campaign of 778 he lost his rearguard to a Basque ambush in the Pyrenees (Einhard, Life of Charlemagne 9); the Song of Roland is a much later legend.',
    traitText: 'Army +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'all', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'royalMuster',
        name: 'Royal Muster',
        description: 'Every unit in the command radius regains 15 strength.',
        effect: { kind: 'heal', amount: 15 },
        cooldown: [5, 3],
        unlockRank: 1,
      },
    ],
  },
];

// ---------------------------------------------------------------------------------------
// Battles. Rows are 16 × 10; the player deploys west, the enemy stands east facing west.
// ---------------------------------------------------------------------------------------

/** The usual west deployment block: columns 1–4, rows 1–8. */
const WEST_DEPLOY = [
  '................',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '.DDDD...........',
  '................',
];

/*
 * Catalaunian Plains, 451 (Châlons area, France). hillsAndDefence.
 * Decisive factor: Hold the ridge before mounted pressure turns both flanks.
 * Sources: Jordanes, Getica 191–217. Ian Hughes, Aetius: Attila's Nemesis (2012).
 */
const catalaunianPlains: CampaignBattle = {
  id: 'catalaunianPlains',
  name: 'Catalaunian Plains',
  year: '451',
  age: 3,
  lat: 49.05,
  lon: 4.37,
  biome: 'green',
  challengeType: 'hillsAndDefence',
  problem: 'Hold the ridge before mounted pressure turns both flanks.',
  briefing:
    'Aetius and his allies contested a ridge and stopped Attila’s advance; the result was costly and strategically inconclusive. Hold the ridge before mounted pressure turns both flanks. Take the high ground in the north first, then let the Hunnic horsemen come up the slope to your spears.',
  // The ridge both sides raced for (Jordanes, Getica 197) rises on the north of the field.
  terrain: [
    '................',
    '................',
    '...,............',
    '................',
    '..........,,....',
    '................',
    '................',
    '.....F..........',
    '....FF..........',
    '................',
  ],
  elevation: [
    '0012222100000000',
    '0012222100000000',
    '0011111100000000',
    '0001111000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'earlyMedievalLightCavalry', level: 1, x: 11, y: 2, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 1, x: 12, y: 4, facing: W, general: true },
    { type: 'earlyMedievalLightCavalry', level: 1, x: 11, y: 7, facing: W },
    { type: 'earlyMedievalArchers', level: 1, x: 12, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'attila', rank: 3 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 4,
  testArmy: {
    units: [
      { type: 'cataphracts', level: 3 },
      { type: 'romanLegionaries', level: 4 },
      { type: 'earlyMedievalSpearmen', level: 1 },
      { type: 'earlyMedievalArchers', level: 1 },
    ],
    general: { id: 'leonidas', rank: 10 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive: King Theoderic fell on this field.',
};

/*
 * Taginae, 552 (near Gualdo Tadino, Italy). hillsAndDefence.
 * Decisive factor: Make the enemy charge into a prepared missile and spear line.
 * Sources: Procopius, Wars 8.29–32. Herwig Wolfram, History of the Goths (1988).
 */
const taginae: CampaignBattle = {
  id: 'taginae',
  name: 'Taginae',
  year: '552',
  age: 3,
  lat: 43.23,
  lon: 12.78,
  biome: 'mediterranean',
  challengeType: 'hillsAndDefence',
  problem: 'Make the enemy charge into a prepared missile and spear line.',
  briefing:
    'Narses deployed infantry and archers in a strong position; Totila’s cavalry attacks failed and he was killed in the retreat. Make the enemy charge into a prepared missile and spear line. Keep your spears in the centre with archers on both wings, and hold the knoll on your left flank.',
  // An Apennine valley: wooded slopes north and south, a small knoll on the north flank
  // (Procopius, Wars 8.29: the hill Narses held with fifty men).
  terrain: [
    'FFF,,......,,FFF',
    'F...............',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    'F...............',
    'FFF,,......,,FFF',
  ],
  elevation: [
    '1110000000000111',
    '0000111000000000',
    '0000111000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1110000000000111',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'normanKnights', level: 2, x: 11, y: 3, facing: W, general: true },
    { type: 'normanKnights', level: 2, x: 11, y: 6, facing: W },
    { type: 'earlyMedievalSpearmen', level: 1, x: 13, y: 4, facing: W },
    { type: 'earlyMedievalArchers', level: 1, x: 13, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'totila', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 4,
  testArmy: {
    units: [
      { type: 'cataphracts', level: 3 },
      { type: 'byzantineSpearmen', level: 1 },
      { type: 'earlyMedievalSpearmen', level: 2 },
      { type: 'earlyMedievalArchers', level: 2 },
    ],
    general: { id: 'leonidas', rank: 10 },
  },
  testPosture: 'defensive',
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Totila: he was killed in the retreat.',
};

/*
 * Yarmouk, 636 (Yarmouk valley, Syria). cavalryAndPursuit.
 * Decisive factor: Keep the wings intact until the reserve can decide one flank.
 * Sources: al-Tabari, History, vol. 12. Hugh Kennedy, The Great Arab Conquests (2007).
 */
const yarmouk: CampaignBattle = {
  id: 'yarmouk',
  name: 'Yarmouk',
  year: '636',
  age: 3,
  lat: 32.66,
  lon: 35.89,
  biome: 'arid',
  challengeType: 'cavalryAndPursuit',
  problem: 'Keep the wings intact until the reserve can decide one flank.',
  briefing:
    'The Muslim army held a pressured line before a mobile reserve helped collapse Byzantine wings toward ravines. Keep the wings intact until the reserve can decide one flank. Hold your cavalry back, then send it round one wing: the ravine behind the Byzantines has a single bridge.',
  // A ravine behind the Byzantine line (the Wadi al-Ruqqad of the accounts) with one bridge.
  terrain: [
    '..............~,',
    '.......,......~,',
    '..............~,',
    '..,...........~,',
    '..............~,',
    '..............~,',
    '.........,....B,',
    '..............~,',
    '..,...........~,',
    '..............~,',
  ],
  elevation: [
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
    '0000000000000001',
  ],
  deployment: WEST_DEPLOY,
  // The brief's Varangian Guard (founded c. 988) is left out of a 636 army: Byzantine
  // spearmen, archers and Arab-allied light horse instead.
  enemy: [
    { type: 'byzantineSpearmen', level: 2, x: 11, y: 4, facing: W, general: true },
    { type: 'byzantineSpearmen', level: 2, x: 11, y: 5, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 4, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 2, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'cataphracts', level: 3 },
      { type: 'byzantineSpearmen', level: 1 },
      { type: 'earlyMedievalLightCavalry', level: 2 },
      { type: 'earlyMedievalLightCavalry', level: 2 },
      { type: 'earlyMedievalArchers', level: 2 },
    ],
    general: { id: 'aetius', rank: 2 },
  },
  bonus: { kind: 'winByTurn', turn: 9 },
  bonusText: 'Win by turn 9.',
};

/*
 * Tours or Poitiers, 732 (between Tours and Poitiers, France). hillsAndDefence.
 * Decisive factor: Keep the dense infantry position unbroken while the enemy probes it.
 * Sources: The Chronicle of 754. Paul Fouracre, The Age of Charles Martel (2000).
 */
const tours: CampaignBattle = {
  id: 'tours',
  name: 'Tours or Poitiers',
  year: '732',
  age: 3,
  lat: 46.72,
  lon: 0.46,
  biome: 'green',
  challengeType: 'hillsAndDefence',
  problem: 'Keep the dense infantry position unbroken while the enemy probes it.',
  briefing:
    'Frankish infantry held a defensive position against an Umayyad force; the leader Abd al-Rahman was killed and the force withdrew. Keep the dense infantry position unbroken while the enemy probes it. Stand close together on the wooded rise and let the horsemen tire against your shields.',
  // A wooded rise between rivers; the river runs along the north edge.
  terrain: [
    '~~~~~~~~~~~~~~~~',
    'FF..............',
    'F...............',
    '................',
    '................',
    '................',
    '................',
    'F.........,,....',
    'FF..............',
    'FFF.............',
  ],
  elevation: [
    '0000000000000000',
    '0110000000000000',
    '1111110000000000',
    '1122211000000000',
    '1122211000000000',
    '1122211000000000',
    '1122211000000000',
    '1111110000000000',
    '0110000000000000',
    '0000000000000000',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 2, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 5, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 8, facing: W },
    { type: 'earlyMedievalSpearmen', level: 2, x: 13, y: 4, facing: W, general: true },
    { type: 'earlyMedievalArchers', level: 2, x: 13, y: 6, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 1, x: 12, y: 3, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'frankishHeavyInfantry', level: 1 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 2 },
      { type: 'earlyMedievalArchers', level: 2 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'aetius', rank: 3 },
  },
  testPosture: 'defensive',
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Abd al-Rahman’s guard: his death ended the raid.',
};

/*
 * Lechfeld, 955 (near Augsburg, Germany). cavalryAndPursuit.
 * Decisive factor: Protect the baggage and win the cavalry fight before pursuit begins.
 * Sources: Widukind of Corvey, Deeds of the Saxons 3.44–49. Timothy Reuter, Germany in the
 * Early Middle Ages (1991).
 */
const lechfeld: CampaignBattle = {
  id: 'lechfeld',
  name: 'Lechfeld',
  year: '955',
  age: 3,
  lat: 48.37,
  lon: 10.9,
  biome: 'green',
  challengeType: 'cavalryAndPursuit',
  problem: 'Protect the baggage and win the cavalry fight before pursuit begins.',
  briefing:
    'Otto’s force survived attacks on its baggage and defeated the Magyar army before a destructive pursuit. Protect the baggage and win the cavalry fight before pursuit begins. Keep a unit by the baggage village, beat the horse archers in front of the Lech, then ride them down at the fords.',
  // The Lech runs north–south behind the Magyars with three fords; the village on the
  // west stands for Otto's baggage train.
  terrain: [
    '.............~..',
    '.............=..',
    '..........,..~..',
    '.............~..',
    '.V...........~..',
    '.............=..',
    '.............~..',
    '.....FF......~..',
    '....FFF......=..',
    '.............~..',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'turkicHorseArchers', level: 2, x: 10, y: 2, facing: W },
    { type: 'turkicHorseArchers', level: 2, x: 10, y: 6, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 4, facing: W, general: true },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 8, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 5, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 1, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalScout', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'normanKnights', level: 1 },
      { type: 'frankishHeavyInfantry', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 2 },
      { type: 'earlyMedievalLightCavalry', level: 3 },
    ],
    general: { id: 'aetius', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

/*
 * Stamford Bridge, 25 September 1066 (Stamford Bridge, England). passBridgeOrFord.
 * Decisive factor: Force the crossing quickly before the enemy can form a shield wall.
 * Sources: Anglo-Saxon Chronicle, 1066. Kelly DeVries, The Norwegian Invasion of England
 * in 1066 (1999).
 */
const stamfordBridge: CampaignBattle = {
  id: 'stamfordBridge',
  name: 'Stamford Bridge',
  year: '1066',
  age: 3,
  lat: 53.99,
  lon: -0.91,
  biome: 'green',
  challengeType: 'passBridgeOrFord',
  problem: 'Force the crossing quickly before the enemy can form a shield wall.',
  briefing:
    'Harold’s army surprised the Norwegian invaders and defeated them after crossing the Derwent; Hardrada was killed. Force the crossing quickly before the enemy can form a shield wall. Clear the bridge guard fast and use the ford to the south, while the Norwegians are still forming on the rise.',
  // The Derwent runs north–south: the bridge in the centre, a ford downstream. The
  // Norwegians, caught by surprise, are still forming on the rising ground east of it.
  terrain: [
    'FFF.....~.....FF',
    'F.......~......F',
    '........~.......',
    '........~.......',
    '........B.......',
    '........~.......',
    '........~.......',
    '........=.......',
    'F.......~......F',
    'FFF.....~.....FF',
  ],
  elevation: [
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
    '0000000000011111',
  ],
  deployment: WEST_DEPLOY,
  // Harald's own guard is the Varangian card: he had served in the Byzantine guard
  // (brief: "veteran of Byzantine service").
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 2, x: 9, y: 4, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalSpearmen', level: 3, x: 12, y: 3, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalSpearmen', level: 3, x: 12, y: 5, facing: W },
    { type: 'varangianGuard', level: 2, x: 13, y: 4, facing: W, general: true },
    { type: 'earlyMedievalArchers', level: 2, x: 13, y: 6, facing: W },
  ],
  enemyGeneral: { id: 'haraldHardrada', rank: 6 },
  posture: 'defensive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'frankishHeavyInfantry', level: 2 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 3 },
      { type: 'normanKnights', level: 1 },
    ],
    general: { id: 'aetius', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 8 },
  bonusText: 'Win by turn 8, before the shield wall closes.',
};

/*
 * Hastings, 14 October 1066 (near Battle, England). hillsAndDefence.
 * Decisive factor: Wear down the hilltop line; do not waste cavalry in a frontal rush.
 * Sources: William of Poitiers, Deeds of William. David Bates, William the Conqueror (1989).
 */
const hastings: CampaignBattle = {
  id: 'hastings',
  name: 'Hastings',
  year: '1066',
  age: 3,
  lat: 50.91,
  lon: 0.49,
  biome: 'green',
  challengeType: 'hillsAndDefence',
  problem: 'Wear down the hilltop line; do not waste cavalry in a frontal rush.',
  briefing:
    'The English shield wall resisted on Senlac ridge until it broke under a mixture of missile fire, attacks and movement out of formation. Wear down the hilltop line; do not waste cavalry in a frontal rush. Let your archers work on the ridge, then send the knights at any block that comes down the slope.',
  // Senlac ridge on the east with woods behind it; wet ground in the valley below.
  terrain: [
    '..............FF',
    '...............F',
    '.......M........',
    '.......M........',
    '................',
    '................',
    '.......M........',
    '.......M........',
    '...............F',
    '..............FF',
  ],
  elevation: [
    '0000000000011100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000001122100',
    '0000000000011100',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 2, facing: W },
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 3, facing: W },
    { type: 'frankishHeavyInfantry', level: 3, x: 11, y: 4, facing: W, general: true },
    { type: 'frankishHeavyInfantry', level: 3, x: 11, y: 5, facing: W },
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 6, facing: W },
    { type: 'earlyMedievalSpearmen', level: 2, x: 11, y: 7, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 4, facing: W },
  ],
  enemyGeneral: { id: 'haroldGodwinson', rank: 6 },
  posture: 'defensive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'normanKnights', level: 2 },
      { type: 'normanKnights', level: 1 },
      { type: 'earlyMedievalArchers', level: 3 },
      { type: 'earlyMedievalArchers', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 3 },
      { type: 'frankishHeavyInfantry', level: 2 },
    ],
    general: { id: 'aetius', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Harold’s guard on the ridge.',
};

/*
 * Manzikert, 26 August 1071 (near Malazgirt, Turkey). cavalryAndPursuit.
 * Decisive factor: Keep distance, exhaust the advance, then strike the retiring formation.
 * Sources: Michael Attaleiates, History. Carole Hillenbrand, Turkish Myth and Muslim Symbol
 * (2007).
 */
const manzikert: CampaignBattle = {
  id: 'manzikert',
  name: 'Manzikert',
  year: '1071',
  age: 3,
  lat: 39.15,
  lon: 42.54,
  biome: 'arid',
  challengeType: 'cavalryAndPursuit',
  problem: 'Keep distance, exhaust the advance, then strike the retiring formation.',
  briefing:
    'Seljuk horse archers harassed Romanos IV’s army; a difficult withdrawal and political fractures ended in Byzantine defeat and capture. Keep distance, exhaust the advance, then strike the retiring formation. Shoot and fall back across the open steppe, and only charge a block that is already shaken.',
  // An open upland plain with low hills on the flanks, room for horse archers to work.
  terrain: [
    '..,.............',
    '................',
    '..........,.....',
    '................',
    '................',
    '................',
    '................',
    '.....,..........',
    '................',
    '..,..........,..',
  ],
  elevation: [
    '1110000000000011',
    '1100000000000001',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1100000000000001',
    '1110000000000011',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'byzantineSpearmen', level: 3, x: 11, y: 3, facing: W },
    { type: 'byzantineSpearmen', level: 3, x: 11, y: 5, facing: W },
    { type: 'varangianGuard', level: 3, x: 12, y: 4, facing: W, general: true },
    { type: 'earlyMedievalArchers', level: 3, x: 13, y: 4, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 11, y: 1, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 11, y: 7, facing: W },
  ],
  // Romanos IV has no card in the brief: the generic captain leads the Byzantines.
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'turkicHorseArchers', level: 2 },
      { type: 'turkicHorseArchers', level: 2 },
      { type: 'seljukHeavyCavalry', level: 1 },
      { type: 'earlyMedievalLightCavalry', level: 3 },
      { type: 'normanKnights', level: 2 },
      { type: 'earlyMedievalArchers', level: 3 },
    ],
    general: { id: 'aetius', rank: 5 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

/*
 * Dorylaeum, 1 July 1097 (near Eskişehir, Turkey). holdUntilReinforcements.
 * Decisive factor: Preserve the vanguard until the relief force arrives.
 * Sources: Anna Komnene, Alexiad 11. John France, Victory in the East (1994).
 */
const dorylaeum: CampaignBattle = {
  id: 'dorylaeum',
  name: 'Dorylaeum',
  year: '1097',
  age: 3,
  lat: 39.78,
  lon: 30.52,
  biome: 'arid',
  challengeType: 'holdUntilReinforcements',
  problem: 'Preserve the vanguard until the relief force arrives.',
  briefing:
    'Bohemond’s vanguard endured encirclement and missile fire until the rest of the crusade arrived and attacked the Seljuks. Preserve the vanguard until the relief force arrives. Keep your units together around the camp by the marsh; the second column rides in from the west.',
  // The vanguard's camp beside marshy ground that covers its north flank.
  terrain: [
    'MMMMMM..........',
    'MMM.............',
    '................',
    '..V.............',
    '................',
    '.........,......',
    '................',
    '.....,,.........',
    '................',
    '................',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'turkicHorseArchers', level: 3, x: 11, y: 2, facing: W },
    { type: 'turkicHorseArchers', level: 3, x: 11, y: 5, facing: W },
    { type: 'turkicHorseArchers', level: 3, x: 11, y: 8, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 3, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 7, facing: W },
    { type: 'seljukHeavyCavalry', level: 2, x: 13, y: 5, facing: W, general: true },
  ],
  enemyGeneral: { id: 'kilijArslan', rank: 7 },
  posture: 'aggressive',
  turnLimit: 10,
  holdOut: 'player',
  // The main crusader column (Godfrey, Raymond) arrives from the west.
  reinforcements: [
    {
      side: 'player',
      turn: 5,
      edge: 'west',
      units: [
        { type: 'normanKnights', level: 3 },
        { type: 'earlyMedievalSpearmen', level: 3 },
      ],
    },
  ],
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'crusaderKnights', level: 1 },
      { type: 'normanKnights', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 4 },
      { type: 'byzantineSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 3 },
      { type: 'varangianGuard', level: 1 },
    ],
    general: { id: 'aetius', rank: 6 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit: keep the whole vanguard alive.',
};

/*
 * Legnano, 29 May 1176 (Legnano, Italy). desperateDefence.
 * Decisive factor: Keep the standard position intact until the counterattack is ready.
 * Sources: Otto of Freising and Rahewin, Deeds of Frederick Barbarossa. John B. Freed,
 * Frederick Barbarossa (2016).
 */
const legnano: CampaignBattle = {
  id: 'legnano',
  name: 'Legnano',
  year: '1176',
  age: 3,
  lat: 45.59,
  lon: 8.92,
  biome: 'green',
  challengeType: 'desperateDefence',
  problem: 'Keep the standard position intact until the counterattack is ready.',
  briefing:
    'Lombard infantry defended the carroccio until allied cavalry turned the battle; the tactical sequence is uncertain. Keep the standard position intact until the counterattack is ready. Hold the village where the carroccio stands; the allied horse comes back from the west.',
  // The brief's sketch: woods in the north-west, water in the south (here the Olona, with
  // one ford). The village stands for the carroccio, the League's standard wagon.
  terrain: [
    'FFFFFF..........',
    'FFF.............',
    '................',
    '...V............',
    '................',
    '................',
    '................',
    '~~~~~~~=~~~~~~~~',
    '................',
    '................',
  ],
  deployment: [
    '................',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '................',
    '................',
    '................',
  ],
  enemy: [
    { type: 'normanKnights', level: 3, x: 11, y: 2, facing: W, general: true },
    { type: 'normanKnights', level: 3, x: 11, y: 5, facing: W },
    { type: 'normanKnights', level: 3, x: 12, y: 3, facing: W },
    { type: 'earlyMedievalSpearmen', level: 3, x: 13, y: 4, facing: W },
    { type: 'earlyMedievalArchers', level: 3, x: 13, y: 5, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 6, facing: W },
  ],
  enemyGeneral: { id: 'frederickBarbarossa', rank: 7 },
  posture: 'aggressive',
  turnLimit: 10,
  holdOut: 'player',
  // The Brescian and allied horse that had been driven off return to turn the battle.
  reinforcements: [
    {
      side: 'player',
      turn: 6,
      edge: 'west',
      units: [
        { type: 'earlyMedievalLightCavalry', level: 3 },
        { type: 'normanKnights', level: 3 },
      ],
    },
  ],
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'crusaderKnights', level: 1 },
      { type: 'varangianGuard', level: 2 },
      { type: 'byzantineSpearmen', level: 3 },
      { type: 'earlyMedievalSpearmen', level: 4 },
      { type: 'earlyMedievalArchers', level: 4 },
      { type: 'normanKnights', level: 3 },
    ],
    general: { id: 'aetius', rank: 7 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Unhorse the emperor: bring down Frederick’s guard.',
};

// ---------- Optional battles ----------

/*
 * Dara, 530 (Dara, Turkey). holdUntilReinforcements. Branches from Catalaunian Plains.
 * Decisive factor: Hold the prepared line and punish the cavalry commitment.
 * Sources: Procopius, Wars 1.13–14. John Haldon, The Byzantine Wars (2001).
 */
const dara: CampaignBattle = {
  id: 'dara',
  name: 'Dara',
  year: '530',
  age: 3,
  lat: 37.92,
  lon: 40.22,
  biome: 'arid',
  challengeType: 'holdUntilReinforcements',
  branchesFrom: 'catalaunianPlains',
  problem: 'Hold the prepared line and punish the cavalry commitment.',
  briefing:
    'Belisarius used ditches and a disciplined centre to receive a stronger Sasanian force. Hold the prepared line and punish the cavalry commitment. Stand behind the ditch; horsemen hidden behind the northern hill will join you and strike the Persian flank.',
  // Belisarius' ditch (Procopius, Wars 1.13) runs north–south with gaps at each end; the
  // hill on the north hid the Herul horse.
  terrain: [
    '....,,..........',
    '................',
    '......W.........',
    '......W.........',
    '......W.........',
    '......W.........',
    '......W.........',
    '................',
    '................',
    '.....,..........',
  ],
  elevation: [
    '0001111000000000',
    '0001111000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
  ],
  deployment: [
    '................',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '..DDDD..........',
    '................',
  ],
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 2, x: 11, y: 3, facing: W },
    { type: 'earlyMedievalSpearmen', level: 2, x: 11, y: 5, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 4, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 6, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 1, facing: W, general: true },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 4 },
  posture: 'aggressive',
  turnLimit: 10,
  holdOut: 'player',
  // The Herul horse behind the hill (Procopius, Wars 1.14).
  reinforcements: [
    { side: 'player', turn: 4, edge: 'north', units: [{ type: 'earlyMedievalLightCavalry', level: 2 }] },
  ],
  maxUnits: 4,
  firstWinUnlocks: { generals: ['belisarius'] },
  testArmy: {
    units: [
      { type: 'romanLegionaries', level: 4 },
      { type: 'byzantineSpearmen', level: 1 },
      { type: 'earlyMedievalSpearmen', level: 2 },
      { type: 'earlyMedievalArchers', level: 2 },
    ],
    general: { id: 'leonidas', rank: 10 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

/*
 * al-Qadisiyyah, c. 636/637 (near al-Qadisiyyah, Iraq). attrition. Branches from Yarmouk.
 * Decisive factor: Outlast the armoured centre and keep the crossing open.
 * Sources: al-Tabari, History, vol. 12. Hugh Kennedy, The Great Arab Conquests (2007).
 */
const alQadisiyyah: CampaignBattle = {
  id: 'alQadisiyyah',
  name: 'al-Qadisiyyah',
  year: 'c. 636/637',
  age: 3,
  lat: 31.84,
  lon: 44.47,
  biome: 'desert',
  challengeType: 'attrition',
  branchesFrom: 'yarmouk',
  problem: 'Outlast the armoured centre and keep the crossing open.',
  briefing:
    'A multi-day battle ended with the collapse of the Sasanian force; dates and many tactical details are disputed. Outlast the armoured centre and keep the crossing open. Fight the Persians as they come over the canal, and keep fresh units ready to relieve the tired ones.',
  // A canal (the al-Atiq of the tradition) between the armies, with a bridge and two fords.
  terrain: [
    '.........~......',
    '.........~......',
    '.........=......',
    '.........~......',
    '...,.....~......',
    '.........B......',
    '.........~......',
    '.........~..,...',
    '.........=......',
    '.........~......',
  ],
  deployment: WEST_DEPLOY,
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 4, facing: W, general: true },
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 6, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 3, facing: W },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 7, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 1, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 2, x: 11, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  firstWinUnlocks: { generals: ['saadIbnAbiWaqqas'] },
  testArmy: {
    units: [
      { type: 'cataphracts', level: 3 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 2 },
      { type: 'earlyMedievalLightCavalry', level: 2 },
      { type: 'earlyMedievalArchers', level: 2 },
    ],
    general: { id: 'aetius', rank: 3 },
  },
  testPosture: 'defensive',
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive through the long fight.',
};

/*
 * Talas, 751 (Talas valley, Kyrgyzstan). ambushAndVision. Branches from Tours.
 * Decisive factor: Conceal the allied flank and strike after the enemy line is fixed.
 * Sources: al-Tabari, History, vol. 28. Jonathan Karam Skaff, Sui-Tang China and Its
 * Turko-Mongol Neighbors (2012).
 */
const talas: CampaignBattle = {
  id: 'talas',
  name: 'Talas',
  year: '751',
  age: 3,
  lat: 42.52,
  lon: 72.24,
  biome: 'arid',
  challengeType: 'ambushAndVision',
  branchesFrom: 'tours',
  problem: 'Conceal the allied flank and strike after the enemy line is fixed.',
  briefing:
    'A five-day struggle ended when Karluk allies changed sides against the Tang army; numbers and local geography are disputed. Conceal the allied flank and strike after the enemy line is fixed. Pin the Tang line with your main body, and keep a unit hidden in the north-west woods to hit its flank.',
  // The brief's sketch: woods in the north-west (the concealed allies), rough ground mid-field.
  terrain: [
    'FFFF............',
    'FFF.............',
    'FF..............',
    '................',
    '........,,......',
    '........,,......',
    '................',
    '................',
    '.............,,.',
    '................',
  ],
  deployment: [
    'DDDD............',
    'DDD.............',
    'DD..............',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '................',
  ],
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 3, facing: W, general: true },
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 5, facing: W },
    { type: 'earlyMedievalSpearmen', level: 2, x: 11, y: 7, facing: W },
    { type: 'earlyMedievalArchers', level: 3, x: 12, y: 4, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  firstWinUnlocks: { units: ['turkicHorseArchers'] },
  testArmy: {
    units: [
      { type: 'frankishHeavyInfantry', level: 2 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalLightCavalry', level: 3 },
      { type: 'earlyMedievalArchers', level: 2 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'aetius', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

/*
 * Roncevaux Pass, 778 (Roncesvalles, Spain). ambushAndVision. Branches from Tours.
 * Decisive factor: Use forest and height to break a long marching column (the brief, from
 * the Basque side). ROSTER.md has the player defend Charlemagne's rearguard instead and
 * makes Charlemagne the reward, so here the player holds the column against the ambush.
 * Sources: Royal Frankish Annals, 778. Matthew Innes, State and Society in the Early Middle
 * Ages (2000).
 */
const roncevauxPass: CampaignBattle = {
  id: 'roncevauxPass',
  name: 'Roncevaux Pass',
  year: '778',
  age: 3,
  lat: 43.0,
  lon: -1.32,
  biome: 'forest',
  challengeType: 'ambushAndVision',
  branchesFrom: 'tours',
  problem: 'Hold the rearguard together while ambushers strike from the wooded heights.',
  briefing:
    'Basque attackers destroyed Charlemagne’s rearguard in a mountain pass; later epic poetry transformed the event. Hold the rearguard together while ambushers strike from the wooded heights. Close up the column on the valley floor and face the slopes: the main army is turning back to help you.',
  // A narrow pass: wooded heights north and south, rough slopes, the column on the floor.
  terrain: [
    'FFFFFFFFFFFFFFFF',
    'FFFFF,FFFFF,FFFF',
    ',,.,,,,,.,,,,,,,',
    '................',
    '................',
    '................',
    '................',
    ',,,,.,,,,,,.,,,,',
    'FFFF,FFFFFF,FFFF',
    'FFFFFFFFFFFFFFFF',
  ],
  elevation: [
    '2222222222222222',
    '2222222222222222',
    '1111111111111111',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1111111111111111',
    '2222222222222222',
    '2222222222222222',
  ],
  deployment: [
    '................',
    '................',
    '................',
    '.DDDDDD.........',
    '.DDDDDD.........',
    '.DDDDDD.........',
    '.DDDDDD.........',
    '................',
    '................',
    '................',
  ],
  enemy: [
    { type: 'earlyMedievalSkirmishers', level: 3, x: 9, y: 1, facing: S },
    { type: 'earlyMedievalSkirmishers', level: 3, x: 10, y: 8, facing: N },
    { type: 'earlyMedievalSkirmishers', level: 3, x: 12, y: 2, facing: S },
    { type: 'earlyMedievalArchers', level: 2, x: 12, y: 7, facing: N },
    { type: 'earlyMedievalSpearmen', level: 2, x: 13, y: 4, facing: W, general: true },
    { type: 'earlyMedievalSpearmen', level: 2, x: 13, y: 5, facing: W },
  ],
  // The Basque leaders are unnamed in the Annals: the generic scout card leads them.
  enemyGeneral: { id: 'earlyMedievalScout', rank: 6 },
  posture: 'aggressive',
  turnLimit: 8,
  holdOut: 'player',
  maxUnits: 5,
  firstWinUnlocks: { generals: ['charlemagne'] },
  testArmy: {
    units: [
      { type: 'frankishHeavyInfantry', level: 2 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 2 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'aetius', rank: 4 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive: the historical rearguard was killed to the last man.',
};

/*
 * Clontarf, 1014 (Dublin, Ireland). desperateDefence. Branches from Lechfeld.
 * Decisive factor: Win the line while keeping the commander out of the exposed rear.
 * Sources: Cogadh Gaedhel re Gallaibh. Seán Duffy, Brian Boru and the Battle of Clontarf
 * (2013).
 */
const clontarf: CampaignBattle = {
  id: 'clontarf',
  name: 'Clontarf',
  year: '1014',
  age: 3,
  lat: 53.37,
  lon: -6.19,
  biome: 'green',
  challengeType: 'desperateDefence',
  branchesFrom: 'lechfeld',
  problem: 'Win the line while keeping the commander out of the exposed rear.',
  briefing:
    'Brian’s coalition defeated Dublin and Leinster allies, but Brian himself was killed after the battle. Win the line while keeping the commander out of the exposed rear. Hold the line between the woods and the shore, and keep your general behind it, away from any enemy that breaks through.',
  // The brief's sketch: woods to the north, Dublin Bay to the south.
  terrain: [
    'FFFFFFFF........',
    'FFFF............',
    '................',
    '................',
    '................',
    '.........,......',
    '~~~~......~~~~~~',
    '~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~',
  ],
  deployment: [
    '................',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '.DDDD...........',
    '................',
    '................',
    '................',
    '................',
  ],
  // Frankish heavy infantry stand in for the mailed Norse (the ladder's axe-and-shield card).
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 2, facing: W },
    { type: 'earlyMedievalSpearmen', level: 3, x: 11, y: 4, facing: W },
    { type: 'frankishHeavyInfantry', level: 3, x: 12, y: 3, facing: W, general: true },
    { type: 'earlyMedievalArchers', level: 3, x: 13, y: 4, facing: W },
    { type: 'earlyMedievalSpearmen', level: 2, x: 12, y: 5, facing: W },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 6 },
  posture: 'aggressive',
  turnLimit: 10,
  holdOut: 'player',
  maxUnits: 5,
  firstWinUnlocks: { generals: ['brianBoru'] },
  testArmy: {
    units: [
      { type: 'frankishHeavyInfantry', level: 2 },
      { type: 'byzantineSpearmen', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 3 },
      { type: 'normanKnights', level: 1 },
    ],
    general: { id: 'aetius', rank: 4 },
  },
  bonus: { kind: 'generalAlive' },
  bonusText: 'Keep your general alive: Brian was killed in his camp.',
};

/*
 * Ascalon, 12 August 1099 (near Ashkelon, Israel). cavalryAndPursuit. Branches from
 * Dorylaeum.
 * Decisive factor: Strike the camp before a larger enemy can deploy.
 * Sources: Raymond of Aguilers, Historia Francorum. Christopher Tyerman, God's War (2006).
 */
const ascalon: CampaignBattle = {
  id: 'ascalon',
  name: 'Ascalon',
  year: '1099',
  age: 3,
  lat: 31.67,
  lon: 34.57,
  biome: 'arid',
  challengeType: 'cavalryAndPursuit',
  branchesFrom: 'dorylaeum',
  problem: 'Strike the camp before a larger enemy can deploy.',
  briefing:
    'The crusaders surprised a Fatimid relief army outside Ascalon shortly after taking Jerusalem. Strike the camp before a larger enemy can deploy. Charge straight into the camp while its troops are still forming, and do not give them time to rally.',
  // The coastal plain: the sea to the north, the Fatimid camp (village squares) to the east,
  // orchards in the south.
  terrain: [
    '~~~~~~~~~~~~~~~~',
    ',,,,............',
    '................',
    '.........V......',
    '..........V.....',
    '................',
    '.....FF.........',
    '....FFF.....FF..',
    '............FF..',
    '................',
  ],
  deployment: WEST_DEPLOY,
  // Caught in camp: most blocks start Disrupted.
  enemy: [
    { type: 'earlyMedievalSpearmen', level: 3, x: 10, y: 3, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalSpearmen', level: 3, x: 10, y: 5, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalArchers', level: 3, x: 11, y: 4, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalArchers', level: 3, x: 12, y: 6, facing: W, cohesion: Cohesion.Disrupted },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 12, y: 2, facing: W },
    { type: 'earlyMedievalLightCavalry', level: 3, x: 13, y: 7, facing: W },
    { type: 'earlyMedievalSpearmen', level: 4, x: 13, y: 4, facing: W, general: true },
  ],
  enemyGeneral: { id: 'earlyMedievalCaptain', rank: 7 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  firstWinUnlocks: { generals: ['godfreyBouillon'] },
  testArmy: {
    units: [
      { type: 'crusaderKnights', level: 1 },
      { type: 'normanKnights', level: 2 },
      { type: 'earlyMedievalSpearmen', level: 4 },
      { type: 'byzantineSpearmen', level: 3 },
      { type: 'earlyMedievalArchers', level: 3 },
      { type: 'varangianGuard', level: 1 },
    ],
    general: { id: 'aetius', rank: 6 },
  },
  bonus: { kind: 'winByTurn', turn: 8 },
  bonusText: 'Win by turn 8, before the Fatimid army can form.',
};

const battles: CampaignBattle[] = [
  catalaunianPlains,
  taginae,
  yarmouk,
  tours,
  lechfeld,
  stamfordBridge,
  hastings,
  manzikert,
  dorylaeum,
  legnano,
  dara,
  alQadisiyyah,
  talas,
  roncevauxPass,
  clontarf,
  ascalon,
];

// ---------------------------------------------------------------------------------------
// Conditions. Weather from the brief (all "clear"; fog of war at Talas and Roncevaux →
// fog). Wind blows towards windDir (0 = east, π/2 = south).
// ---------------------------------------------------------------------------------------

const WE = 0;
const WS = Math.PI / 2;
const WW = Math.PI;
const WN = -Math.PI / 2;

const conditions: Record<string, Conditions> = {
  // Jordanes (Getica 197–208): the fighting began about the ninth hour and ran into night.
  catalaunianPlains: { time: 'afternoon', weather: 'clear', windDir: WE, wind: 0.3 },
  // Procopius: Totila delayed until the Romans had eaten, then attacked after midday.
  taginae: { time: 'afternoon', weather: 'clear', windDir: WS, wind: 0.2 },
  // A dusty plateau; the decisive day of a battle lasting several days.
  yarmouk: { time: 'morning', weather: 'clear', windDir: WW, wind: 0.6 },
  // The Chronicle of 754: the two armies fought until night fell.
  tours: { time: 'afternoon', weather: 'clear', windDir: WE, wind: 0.3 },
  // Widukind: Otto's army heard mass at dawn and marched out against the Magyars.
  lechfeld: { time: 'morning', weather: 'clear', windDir: WE, wind: 0.3 },
  // Harold marched from Tadcaster that morning and fell on the Norwegians around midday.
  stamfordBridge: { time: 'noon', weather: 'clear', windDir: WE, wind: 0.2 },
  // The fighting began in the morning and ended at dusk with Harold's death.
  hastings: { time: 'morning', weather: 'clear', windDir: WN, wind: 0.4 },
  // Romanos turned back towards his camp late in the day; the Seljuks struck at dusk.
  manzikert: { time: 'dusk', weather: 'clear', windDir: WW, wind: 0.5 },
  // Kilij Arslan attacked the vanguard's camp early; the relief arrived about midday.
  dorylaeum: { time: 'morning', weather: 'clear', windDir: WW, wind: 0.4 },
  legnano: { time: 'morning', weather: 'clear', windDir: WE, wind: 0.2 },
  // Procopius: the Persians attacked a little after midday, having eaten later than Romans.
  dara: { time: 'noon', weather: 'clear', windDir: WW, wind: 0.5 },
  // A desert battle of several days; dust and heat.
  alQadisiyyah: { time: 'afternoon', weather: 'clear', windDir: WE, wind: 0.6 },
  // Brief: fog of war (the Karluk switch); nothing is known of the weather.
  talas: { time: 'morning', weather: 'fog', windDir: WE, wind: 0.2 },
  // Einhard: the Basques fell on the rearguard at the end of the column, and night let them
  // scatter; brief: fog of war.
  roncevauxPass: { time: 'dusk', weather: 'fog', windDir: WS, wind: 0.2 },
  // The Cogadh: the battle ran from sunrise to evening on Good Friday.
  clontarf: { time: 'morning', weather: 'clear', windDir: WE, wind: 0.5 },
  // The crusaders fell on the Fatimid camp at first light.
  ascalon: { time: 'dawn', weather: 'clear', windDir: WE, wind: 0.3 },
};

export const AGE3: AgeContent = {
  units,
  generals,
  battles,
  conditions,
  main: [
    'catalaunianPlains',
    'taginae',
    'yarmouk',
    'tours',
    'lechfeld',
    'stamfordBridge',
    'hastings',
    'manzikert',
    'dorylaeum',
    'legnano',
  ],
  optional: ['dara', 'alQadisiyyah', 'talas', 'roncevauxPass', 'clontarf', 'ascalon'],
  starterUnits: [
    'earlyMedievalSpearmen',
    'earlyMedievalArchers',
    'earlyMedievalSkirmishers',
    'earlyMedievalLightCavalry',
  ],
  starterGenerals: ['earlyMedievalCaptain', 'earlyMedievalScout'],
  legendary: 'crusaderKnights',
};
