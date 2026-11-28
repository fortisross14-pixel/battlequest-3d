import type { AgeContent, CampaignBattle } from './types';
import type { EraUnitDef } from '../eraUnits';
import type { GeneralEntry } from '../generals';
import type { Conditions } from '../../rt/conditions';
import type { SkillDef } from '../../core/generals';

/**
 * Age 4 content (BattleQuest 3D), built from docs/history/age-04-*.md: troops, generals,
 * battles and conditions. See AgeContent in ./types.ts.
 *
 * The player is the historical victor in every battle; enemy armies use only the Age 4
 * ladder cards plus two enemy-only elites (Teutonic knights, Genoese crossbowmen). Strength
 * is shown by levels and general rank. Maps are 16 × 10; the player deploys west.
 */

// Facings.
const W = 6 as const;

// ---------------------------------------------------------------------------
// Troops (the §5.1 ladder: 4 Commons, 4 Rares, 2 Epics, 1 Legendary, + 2 enemy-only)
// ---------------------------------------------------------------------------

const units: EraUnitDef[] = [
  {
    id: 'medievalSpearmen',
    name: 'Medieval spearmen',
    age: 4,
    archetype: 'spearmen',
    rarity: 'common',
    flavor: 'A firm hedge of spears.',
    history:
      'Spear-armed foot, from urban militias to crusader infantry, formed the dense core of most armies of the age. At Arsuf and Bouvines they screened the knights and gave them a place to rally.',
    mods: { armor: 1 },
  },
  {
    id: 'medievalArchers',
    name: 'Medieval archers',
    age: 4,
    archetype: 'archers',
    rarity: 'common',
    flavor: 'Missiles create time.',
    history:
      'Foot archers served in almost every army of the age, from the crusader states to the Ottoman azaps. They rarely decided a battle alone but wore down formations before the clash.',
  },
  {
    id: 'medievalCrossbowmen',
    name: 'Medieval crossbowmen',
    age: 4,
    archetype: 'crossbowmen',
    rarity: 'common',
    flavor: 'Slow to reload, hard to ignore.',
    history:
      'The crossbow spread across Mediterranean and crusader armies in the twelfth century; Richard I relied on crossbowmen to keep Saladin’s horse archers at a distance on the march to Arsuf.',
    mods: { armor: 1, mp: -1 },
  },
  {
    id: 'medievalLightCavalry',
    name: 'Medieval light cavalry',
    age: 4,
    archetype: 'lightCavalry',
    rarity: 'common',
    flavor: 'Probe, raid, return.',
    history:
      'Turcopoles, Turkish horse archers, Iberian jinetes and steppe auxiliaries scouted, raided and harassed. Their speed let them choose when to fight.',
  },
  {
    id: 'feudalKnights',
    name: 'Feudal knights',
    age: 4,
    archetype: 'heavyCavalry',
    rarity: 'rare',
    flavor: 'A charge is not a plan.',
    history:
      'Armoured lancers charging knee to knee were the striking arm of western armies. Their charge could break any line in the open, as at Arsuf, but failed against stakes, pits and mud at Bannockburn and Crécy.',
    mods: { impact: 1, morale: 1 },
  },
  {
    id: 'mamlukCavalry',
    name: 'Mamluk cavalry',
    age: 4,
    archetype: 'heavyCavalry',
    rarity: 'rare',
    flavor: 'Disciplined mounted warfare.',
    history:
      'Slave-soldiers trained from youth in archery, lance and horsemanship (furusiyya), the mamluks were the elite of Ayyubid and then Mamluk armies, and beat the Mongols at Ain Jalut.',
    mods: { armor: 1, impact: 1 },
  },
  {
    id: 'scottishSchiltron',
    name: 'Scottish schiltron',
    age: 4,
    archetype: 'pikemen',
    rarity: 'rare',
    flavor: 'A bristling hedge that must not break.',
    history:
      'Dense blocks of spearmen with long spears, the schiltrons stopped English cavalry at Stirling Bridge and Bannockburn, but were shot to pieces by archers at Falkirk when left unsupported.',
    mods: { armor: 1, morale: 1 },
  },
  {
    id: 'longbowmen',
    name: 'English longbowmen',
    age: 4,
    archetype: 'archers',
    rarity: 'rare',
    flavor: 'Stakes, mud, and volleys.',
    history:
      'English and Welsh archers with the longbow shot further and faster than most foot of the age. They fought lightly armoured, on the flanks of dismounted men-at-arms, from Crécy to Agincourt.',
    mods: { range: 1, armor: -1 },
  },
  {
    id: 'dismountedMenAtArms',
    name: 'Dismounted men-at-arms',
    age: 4,
    archetype: 'heavySwordsmen',
    rarity: 'epic',
    flavor: 'Armour on foot holds the gap.',
    history:
      'From the 1300s knights often fought on foot with lance, axe or poleaxe. English men-at-arms held the centre at Crécy and Poitiers; French ones, dismounted too, attacked through the mud at Agincourt.',
    mods: { melee: 1, armor: 1 },
  },
  {
    id: 'mongolHorseArchers',
    name: 'Mongol horse archers',
    age: 4,
    archetype: 'lightCavalry',
    rarity: 'epic',
    flavor: 'Range, rhythm, and envelopment.',
    history:
      'Each Mongol warrior rode with several remounts and a powerful composite bow. Organised in decimal units, they shot, withdrew and enveloped, and destroyed the Hungarian army at Mohi.',
    mods: { ranged: 1, mp: 1 },
  },
  {
    id: 'englishLongbowElite',
    name: 'Elite English longbowmen',
    age: 4,
    archetype: 'archers',
    rarity: 'legendary',
    flavor: 'Their ground is part of their weapon.',
    history:
      'The veteran retinue archers of Edward III and Henry V, paid and contracted, fought behind sharpened stakes. At Agincourt their shooting helped turn a narrow, muddy field into a killing ground.',
    mods: { range: 1, morale: 1 },
    // Signature: heavy war arrows that could pierce mail and horse armour at close range.
    extraTag: 'ArmorPiercing',
  },
  // Enemy-only elites: real troops the player meets but never collects.
  {
    id: 'teutonicKnights',
    name: 'Teutonic knights',
    age: 4,
    archetype: 'heavyCavalry',
    rarity: 'rare',
    flavor: 'Brothers of a military order, white mantles and black crosses.',
    history:
      'The brother-knights of the Teutonic Order, with their Livonian branch, led the crusades in the Baltic. They charged the Novgorod line near Lake Peipus in 1242 and fell with their Grand Master at Grunwald in 1410.',
    mods: { armor: 1, morale: 1 },
    enemyOnly: true,
  },
  {
    id: 'genoeseCrossbowmen',
    name: 'Genoese crossbowmen',
    age: 4,
    archetype: 'crossbowmen',
    rarity: 'rare',
    flavor: 'Hired professionals, without their pavises.',
    history:
      'Philip VI hired Genoese crossbowmen for the Crécy campaign. They opened the battle tired from the march and, by the chroniclers’ accounts, without their large shields, which were still with the baggage.',
    mods: { ranged: 1, armor: -1 },
    enemyOnly: true,
  },
];

// ---------------------------------------------------------------------------
// Generals: 2 generic, 9 named playable, 5 enemy-only commanders
// ---------------------------------------------------------------------------

const rally: SkillDef = {
  id: 'rally',
  name: 'Rally',
  description: 'One routed unit in the command radius rallies to Disrupted.',
  effect: { kind: 'rally' },
  cooldown: [4, 2],
  unlockRank: 1,
};

const holdFast: SkillDef = {
  id: 'holdFast',
  name: 'Hold Fast',
  description: 'One unit in the command radius takes 30% less damage until your next turn.',
  effect: { kind: 'holdFast', damageTaken: 0.7 },
  cooldown: [3, 2],
  unlockRank: 1,
};

const generals: GeneralEntry[] = [
  {
    id: 'medievalCaptain',
    name: 'Medieval Captain',
    pennant: 'CAPTAIN',
    rarity: 'common',
    age: 4,
    era: 'Any',
    playable: true,
    lived: 'unknown; composite card',
    bio: 'A generic commander card for medieval armies where command was collective or a particular historical leader is not central to the scenario.',
    traitText: 'Infantry +5% (up to +15%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.05, 0.15] }],
    skills: [holdFast],
  },
  {
    id: 'medievalMarshal',
    name: 'Medieval Marshal',
    pennant: 'MARSHAL',
    rarity: 'uncommon',
    age: 4,
    era: 'Any',
    playable: true,
    lived: 'unknown; composite card',
    bio: 'A generic senior officer card representing the marshals and constables who ordered royal and feudal hosts in battle.',
    traitText: 'Cavalry +5% (up to +15%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.05, 0.15] }],
    skills: [rally],
  },
  {
    id: 'saladin',
    name: 'Saladin',
    pennant: 'SALADIN',
    rarity: 'legendary',
    age: 4,
    era: 'Ayyubid Sultanate',
    playable: true,
    lived: '1137/38–1193',
    bio: 'Ayyubid sultan who destroyed the crusader field army at Hattin and recaptured Jerusalem. Muslim and Latin narratives differ sharply in detail and emphasis.',
    traitText: 'Light cavalry +10% (up to +20%) ranged, +10% (up to +20%) rally chance.',
    traits: [
      { kind: 'statPct', stat: 'ranged', filter: 'lightCavalry', value: [0.1, 0.2] },
      { kind: 'rally', value: [0.1, 0.2] },
    ],
    skills: [
      {
        id: 'hornsOfHattin',
        name: 'Horns of Hattin',
        description: 'Your flank and rear attacks deal +30% damage for 2 turns.',
        effect: { kind: 'flankBoost', mult: 1.3, turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
      {
        id: 'watersOfTiberias',
        name: 'Waters of Tiberias',
        description: 'Every unit in the command radius regains 15 strength.',
        effect: { kind: 'heal', amount: 15 },
        cooldown: [6, 4],
        unlockRank: 5,
      },
    ],
  },
  {
    id: 'richardI',
    name: 'Richard I',
    pennant: 'RICHARD',
    rarity: 'epic',
    age: 4,
    era: 'England',
    playable: true,
    lived: '1157–1199',
    bio: 'King of England and crusade commander who defeated Saladin’s army at Arsuf. He kept his column together under sustained harassment before the countercharge.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'arsufCharge',
        name: 'The Countercharge',
        description:
          "Use after charging: Richard's unit and adjacent cavalry not in melee may charge again this turn (half their MP back).",
        effect: { kind: 'chargeAgain', mpFraction: 0.5 },
        cooldown: [4, 2],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'subutai',
    name: 'Subutai',
    pennant: 'SUBUTAI',
    rarity: 'epic',
    age: 4,
    era: 'Mongol Empire',
    playable: true,
    lived: 'c. 1175–1248',
    bio: 'Mongol general of the western campaign that culminated at Mohi. The sources make attribution of each operational decision difficult.',
    traitText: 'Light cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'lightCavalry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'sajoCrossing',
        name: 'The Southern Crossing',
        description: 'Your flank and rear attacks deal +30% damage for 2 turns.',
        effect: { kind: 'flankBoost', mult: 1.3, turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'baibars',
    name: 'Baibars',
    pennant: 'BAIBARS',
    rarity: 'rare',
    age: 4,
    era: 'Mamluk Sultanate',
    playable: true,
    lived: 'c. 1223–1277',
    bio: 'Mamluk commander and later sultan associated with the victory at Ain Jalut. His precise role is contested because later Mamluk histories promote his career.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'turnAndStand',
        name: 'Turn and Stand',
        description: 'Every unit in the command radius goes up one cohesion level.',
        effect: { kind: 'cohesionUp' },
        cooldown: [5, 3],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'williamWallace',
    name: 'William Wallace',
    pennant: 'WALLACE',
    rarity: 'rare',
    age: 4,
    era: 'Scotland',
    playable: true,
    lived: 'c. 1270–1305',
    bio: 'Scottish leader who won at Stirling Bridge with Andrew Moray, whose contribution deserves equal emphasis. Much of his later legend comes from Blind Harry’s fifteenth-century poem.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'bridgeHead',
        name: 'Strike the Bridgehead',
        description: 'Your flank and rear attacks deal +30% damage for 2 turns.',
        effect: { kind: 'flankBoost', mult: 1.3, turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'robertBruce',
    name: 'Robert I',
    pennant: 'BRUCE',
    rarity: 'rare',
    age: 4,
    era: 'Scotland',
    playable: true,
    lived: '1274–1329',
    bio: 'King of Scots who defeated Edward II at Bannockburn. The battle used ground, discipline and the schiltron.',
    traitText: 'Infantry +10% (up to +20%) armour.',
    traits: [{ kind: 'statPct', stat: 'armor', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'schiltron',
        name: 'Close the Schiltron',
        description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
        effect: { kind: 'holdTheLine', turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'alexanderNevsky',
    name: 'Alexander Nevsky',
    pennant: 'NEVSKY',
    rarity: 'rare',
    age: 4,
    era: 'Novgorod',
    playable: true,
    lived: '1221–1263',
    bio: 'Prince of Novgorod who defeated a crusading force near Lake Peipus. Later Russian memory greatly enlarged the battle’s scale.',
    traitText: 'Infantry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.1, 0.2] }],
    skills: [{ ...holdFast, name: 'Hold the Shore' }],
  },
  {
    id: 'edwardIII',
    name: 'Edward III',
    pennant: 'EDWARD III',
    rarity: 'epic',
    age: 4,
    era: 'England',
    playable: true,
    lived: '1312–1377',
    bio: 'King of England whose army fought from a prepared position at Crécy. Modern scholarship challenges simple claims that longbows alone decided the battle.',
    traitText: 'Archers and crossbowmen +10% (up to +20%) ranged.',
    traits: [{ kind: 'statPct', stat: 'ranged', filter: 'shooters', value: [0.1, 0.2] }],
    skills: [
      {
        id: 'windmillRidge',
        name: 'Hold the Ridge',
        description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
        effect: { kind: 'holdTheLine', turns: 2 },
        cooldown: [6, 4],
        unlockRank: 1,
      },
    ],
  },
  {
    id: 'henryV',
    name: 'Henry V',
    pennant: 'HENRY V',
    rarity: 'legendary',
    age: 4,
    era: 'England',
    playable: true,
    lived: '1386–1422',
    bio: 'King of England who defeated a larger French army at Agincourt. Mud, the narrow field, French command and English shooting all matter in the explanation.',
    traitText: 'Archers and crossbowmen +10% (up to +20%) ranged; infantry +5% (up to +15%) morale.',
    traits: [
      { kind: 'statPct', stat: 'ranged', filter: 'shooters', value: [0.1, 0.2] },
      { kind: 'statPct', stat: 'morale', filter: 'infantry', value: [0.05, 0.15] },
    ],
    skills: [
      {
        id: 'advanceBanner',
        name: 'Advance Banner',
        description: 'Every unit in the command radius goes up one cohesion level.',
        effect: { kind: 'cohesionUp' },
        cooldown: [5, 3],
        unlockRank: 1,
      },
      {
        id: 'stakesAndLine',
        name: 'Behind the Stakes',
        description: 'Units in the command radius cannot drop below Disrupted for 2 turns.',
        effect: { kind: 'holdTheLine', turns: 2 },
        cooldown: [6, 4],
        unlockRank: 5,
      },
    ],
  },
  // ---------- Enemy-only commanders ----------
  {
    id: 'kitbuqa',
    name: 'Kitbuqa',
    pennant: 'KITBUQA',
    rarity: 'rare',
    age: 4,
    era: 'Mongol Ilkhanate',
    playable: false,
    lived: 'died 1260',
    bio: 'Naiman general left by Hülegü to hold Syria. He led the Mongol army at Ain Jalut and was killed after the defeat.',
    traitText: 'Light cavalry +5% (up to +10%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'lightCavalry', value: [0.05, 0.1] }],
    skills: [rally],
  },
  {
    id: 'edwardII',
    name: 'Edward II',
    pennant: 'EDWARD II',
    rarity: 'rare',
    age: 4,
    era: 'England',
    playable: false,
    lived: '1284–1327',
    bio: 'King of England who led the great army defeated at Bannockburn. Contemporary chroniclers blamed divided command and poor choice of ground.',
    traitText: 'Cavalry +5% (up to +10%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.05, 0.1] }],
    skills: [rally],
  },
  {
    id: 'johnII',
    name: 'John II of France',
    pennant: 'JOHN II',
    rarity: 'rare',
    age: 4,
    era: 'France',
    playable: false,
    lived: '1319–1364',
    bio: 'King of France who attacked the Black Prince at Poitiers with most of his army on foot. He was captured in the last stand of his own division.',
    traitText: 'Infantry +5% (up to +10%) armour.',
    traits: [{ kind: 'statPct', stat: 'armor', filter: 'infantry', value: [0.05, 0.1] }],
    skills: [holdFast],
  },
  {
    id: 'ulrichVonJungingen',
    name: 'Ulrich von Jungingen',
    pennant: 'JUNGINGEN',
    rarity: 'epic',
    age: 4,
    era: 'Teutonic Order',
    playable: false,
    lived: '1360–1410',
    bio: 'Grand Master of the Teutonic Order from 1407. He led the Order’s army at Grunwald and was killed in the final charge.',
    traitText: 'Cavalry +10% (up to +20%) morale.',
    traits: [{ kind: 'statPct', stat: 'morale', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [rally],
  },
  {
    id: 'bayezidI',
    name: 'Bayezid I',
    pennant: 'BAYEZID',
    rarity: 'epic',
    age: 4,
    era: 'Ottoman Empire',
    playable: false,
    lived: 'c. 1360–1403',
    bio: 'Ottoman sultan, called Yıldırım (the Thunderbolt), who destroyed the Nicopolis crusade. Timur defeated and captured him at Ankara.',
    traitText: 'Cavalry +10% (up to +20%) impact.',
    traits: [{ kind: 'statPct', stat: 'impact', filter: 'cavalry', value: [0.1, 0.2] }],
    skills: [rally],
  },
];

// ---------------------------------------------------------------------------
// Battles
// ---------------------------------------------------------------------------

/** Deployment rows: columns `from`..`to` marked D on rows `top`..`bottom`. */
function deploy(from: number, to: number, top = 1, bottom = 8): string[] {
  return Array.from({ length: 10 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) =>
      y >= top && y <= bottom && x >= from && x <= to ? 'D' : '.',
    ).join(''),
  );
}

/*
 * Hattin, 4 July 1187 (Horns of Hattin, Israel). attrition.
 * Decisive factor: Saladin denied the thirsty crusader army a route to water.
 * Sources: Ibn al-Athir, The Complete History. Lyons & Jackson, Saladin (1982).
 * The crusader blocks start worn (strength 85): a night without water under arrows.
 */
const hattin: CampaignBattle = {
  id: 'hattin',
  name: 'Hattin',
  year: '1187',
  age: 4,
  lat: 32.79,
  lon: 35.47,
  challengeType: 'attrition',
  biome: 'arid',
  problem: 'Wear down a thirsty army that cannot reach water, then close in.',
  briefing:
    'You are Saladin, and the crusader army has marched all day without water. It has camped by the twin Horns of Hattin with your army between it and the lake. Shoot and wear it down from a distance before your heavy horse closes in.',
  terrain: [
    ',,......,,....,,',
    ',.......,.....,,',
    '.....,.....,....',
    '................',
    '.........,......',
    '................',
    '.....,......,...',
    ',,..........,,..',
    ',,,.........,,,,',
    ',,,,........,,,,',
  ],
  elevation: [
    '0000000000000000',
    '0000000000001100',
    '0000000000012210',
    '0000000000011100',
    '0000000000000000',
    '0000000000000000',
    '0000000000011100',
    '0000000000012210',
    '0000000000001100',
    '0000000000000000',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'feudalKnights', level: 1, x: 11, y: 3, facing: W, strength: 85 },
    { type: 'medievalSpearmen', level: 1, x: 11, y: 5, facing: W, general: true, strength: 85 },
    { type: 'medievalSpearmen', level: 1, x: 12, y: 4, facing: W, strength: 85 },
    { type: 'medievalCrossbowmen', level: 1, x: 12, y: 6, facing: W, strength: 85 },
  ],
  // Guy of Lusignan: the brief gives the crusader king a generic card.
  enemyGeneral: { id: 'medievalCaptain', rank: 3 },
  posture: 'defensive',
  turnLimit: 12,
  maxUnits: 4,
  testArmy: {
    units: [
      { type: 'medievalLightCavalry', level: 1 },
      { type: 'medievalArchers', level: 1 },
      { type: 'medievalSpearmen', level: 1 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'medievalMarshal', rank: 2 },
  },
  bonus: { kind: 'winByTurn', turn: 9 },
  bonusText: 'Win by turn 9.',
};

/*
 * Arsuf, 7 September 1191 (Arsuf, Israel). cavalryAndPursuit.
 * Decisive factor: hold the column under harassment, then release the cavalry once.
 * Sources: Itinerarium Peregrinorum et Gesta Regis Ricardi. Gillingham, Richard I (1999).
 * The sea (shown as water) guards the column's western flank; the forest of Arsuf is east.
 */
const arsuf: CampaignBattle = {
  id: 'arsuf',
  name: 'Arsuf',
  year: '1191',
  age: 4,
  lat: 32.21,
  lon: 34.84,
  challengeType: 'cavalryAndPursuit',
  biome: 'mediterranean',
  problem: 'Absorb the harassment, then release one well-timed charge.',
  briefing:
    'Richard’s army is marching down the coast with the sea on one flank and Saladin’s horse archers on the other. The crossbowmen keep them at a distance while the knights are told to wait. Hold your column together and charge only when the enemy horse has come close.',
  terrain: [
    '~.............FF',
    '~..............F',
    '~...............',
    '~...,...........',
    '~...............',
    '~...............',
    '~.......,.......',
    '~..............F',
    '~.............FF',
    '~............FFF',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'medievalLightCavalry', level: 2, x: 11, y: 2, facing: W },
    { type: 'medievalArchers', level: 2, x: 11, y: 5, facing: W },
    { type: 'medievalLightCavalry', level: 2, x: 11, y: 7, facing: W },
    { type: 'mamlukCavalry', level: 1, x: 12, y: 4, facing: W, general: true },
  ],
  enemyGeneral: { id: 'saladin', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 4,
  testArmy: {
    units: [
      { type: 'medievalCrossbowmen', level: 1 },
      { type: 'medievalSpearmen', level: 2 },
      { type: 'medievalLightCavalry', level: 1 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'medievalMarshal', rank: 3 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Keep the column whole: lose no unit.',
};

/*
 * Bouvines, 27 July 1214 (Bouvines, France). lineAndFlank.
 * Decisive factor: keep the centre alive and break the coalition's leaders.
 * Sources: William the Breton, Philippidos. Baldwin, The Government of Philip Augustus
 * (1986). Duby, The Legend of Bouvines (1990). Marshy ground by the Marque on the flanks.
 */
const bouvines: CampaignBattle = {
  id: 'bouvines',
  name: 'Bouvines',
  year: '1214',
  age: 4,
  lat: 50.57,
  lon: 3.19,
  challengeType: 'lineAndFlank',
  biome: 'green',
  problem: 'Hold the centre while your wings break the coalition’s knights.',
  briefing:
    'Philip II has turned to face the emperor Otto IV and his allies on a summer Sunday. Flanders on one wing and Boulogne on the other must be beaten while the French centre holds. Keep your centre steady, win a wing, and strike the emperor’s banner.',
  terrain: [
    'MMM.........MMMM',
    'MM...........MMM',
    '................',
    '................',
    '.......,........',
    '................',
    '................',
    '................',
    'MM............MM',
    'MMM..........MMM',
  ],
  deployment: deploy(1, 4, 2, 7),
  enemy: [
    { type: 'feudalKnights', level: 2, x: 10, y: 2, facing: W },
    { type: 'medievalSpearmen', level: 2, x: 11, y: 4, facing: W },
    { type: 'feudalKnights', level: 2, x: 12, y: 5, facing: W, general: true },
    { type: 'medievalSpearmen', level: 2, x: 11, y: 6, facing: W },
    { type: 'feudalKnights', level: 2, x: 10, y: 7, facing: W },
  ],
  // Otto IV: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'feudalKnights', level: 1 },
      { type: 'medievalSpearmen', level: 2 },
      { type: 'medievalCrossbowmen', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'medievalMarshal', rank: 4 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Break the emperor’s guard.',
};

/*
 * Mohi, 11 April 1241 (Sajó river, Hungary). passBridgeOrFord.
 * Decisive factor: forcing the bridge while a second column crossed downstream.
 * Sources: Thomas of Split, Historia Salonitana 36–37. Jackson, The Mongols and the West
 * (2005). The Hungarian camp is a wagon laager (fieldworks round a village square).
 */
const mohi: CampaignBattle = {
  id: 'mohi',
  name: 'Mohi',
  year: '1241',
  age: 4,
  lat: 47.95,
  lon: 20.93,
  challengeType: 'passBridgeOrFord',
  biome: 'green',
  problem: 'Force the bridge while a second column crosses at the ford.',
  briefing:
    'Béla IV’s army is camped behind the Sajó, its wagons chained into a laager, with crossbowmen holding the only bridge. Subutai has found a ford downstream. Pin the bridge, send fast horsemen over the ford, and close the ring around the camp.',
  terrain: [
    '.......~....FF..',
    '.......~........',
    '.......~........',
    '.......B........',
    '.......~....WWW.',
    '.......~....WVW.',
    '.......~....WWW.',
    '.......~........',
    '.......=........',
    '.......~........',
  ],
  deployment: deploy(1, 4),
  enemy: [
    { type: 'medievalCrossbowmen', level: 2, x: 9, y: 3, facing: W },
    { type: 'feudalKnights', level: 2, x: 11, y: 2, facing: W },
    { type: 'medievalSpearmen', level: 2, x: 13, y: 5, facing: W, general: true },
    { type: 'feudalKnights', level: 2, x: 11, y: 7, facing: W },
    { type: 'medievalLightCavalry', level: 2, x: 10, y: 8, facing: W },
  ],
  // Béla IV: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 5 },
  posture: 'defensive',
  turnLimit: 14,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'medievalArchers', level: 2 },
      { type: 'feudalKnights', level: 1 },
      { type: 'medievalSpearmen', level: 2 },
    ],
    general: { id: 'medievalMarshal', rank: 5 },
  },
  bonus: { kind: 'winByTurn', turn: 11 },
  bonusText: 'Win by turn 11.',
};

/*
 * Ain Jalut, 3 September 1260 (Jezreel valley, Israel). ambushAndVision.
 * Decisive factor: a Mamluk vanguard drew the Mongols on towards concealed main forces.
 * Sources: Ibn Abd al-Zahir, al-Rawd al-zahir. Amitai-Preiss, Mongols and Mamluks (1995).
 * Wooded hills on the player's side stand for the slopes of Gilboa where the Mamluks waited.
 */
const ainJalut: CampaignBattle = {
  id: 'ainJalut',
  name: 'Ain Jalut',
  year: '1260',
  age: 4,
  lat: 32.61,
  lon: 35.33,
  challengeType: 'ambushAndVision',
  biome: 'mediterranean',
  problem: 'Lure the Mongol horse onto troops hidden in the hills.',
  briefing:
    'Kitbuqa’s Mongols have ridden into the Jezreel valley after a Mamluk vanguard that seemed to flee. The Mamluk main force waits in the wooded slopes by the spring of Goliath. Hide your horse in the woods, let the Mongols come close, then strike their flanks.',
  terrain: [
    'FFF.............',
    'FF..............',
    '................',
    '.......,........',
    '................',
    '........M.......',
    '................',
    'FF..............',
    'FFF...,,........',
    'FFFF..,,,.......',
  ],
  elevation: [
    '1110000000000000',
    '1100000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1100000000000000',
    '2211001110000000',
    '2221111111000000',
  ],
  deployment: deploy(0, 3, 0, 9),
  enemy: [
    { type: 'medievalLightCavalry', level: 2, x: 12, y: 1, facing: W },
    { type: 'mongolHorseArchers', level: 1, x: 11, y: 3, facing: W },
    { type: 'mongolHorseArchers', level: 1, x: 12, y: 5, facing: W, general: true },
    { type: 'medievalLightCavalry', level: 2, x: 11, y: 7, facing: W },
    { type: 'medievalLightCavalry', level: 2, x: 13, y: 8, facing: W },
  ],
  enemyGeneral: { id: 'kitbuqa', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'mamlukCavalry', level: 1 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'medievalArchers', level: 2 },
      { type: 'medievalSpearmen', level: 2 },
      { type: 'feudalKnights', level: 1 },
    ],
    general: { id: 'medievalMarshal', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Kitbuqa.',
};

/*
 * Stirling Bridge, 11 September 1297 (Stirling, Scotland). passBridgeOrFord.
 * Decisive factor: attacking the English vanguard after it crossed a narrow bridge.
 * Sources: Walter of Guisborough, Chronicle. Fisher, William Wallace (2nd ed. 2002).
 * Two English blocks start on the near bank; the rest must use the single bridge.
 */
const stirlingBridge: CampaignBattle = {
  id: 'stirlingBridge',
  name: 'Stirling Bridge',
  year: '1297',
  age: 4,
  lat: 56.12,
  lon: -3.94,
  challengeType: 'passBridgeOrFord',
  biome: 'green',
  problem: 'Destroy the vanguard on your bank before the rest can cross.',
  briefing:
    'Wallace and Moray watch from the Abbey Craig as the English army files across the narrow bridge over the Forth. Part of it is already on your bank, hemmed in by the river’s loops. Strike the troops that have crossed before the rest of the army can follow them over the bridge.',
  terrain: [
    '......M.~.......',
    '.....MM.~.......',
    '........~.......',
    '........~.......',
    '........B.......',
    '........~.......',
    '........~.......',
    '.....MM.~.......',
    '......M.~.......',
    '........~.......',
  ],
  elevation: [
    '1100000000000000',
    '1210000000000000',
    '1210000000000000',
    '1100000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'feudalKnights', level: 2, x: 7, y: 3, facing: W },
    { type: 'medievalSpearmen', level: 2, x: 7, y: 5, facing: W },
    { type: 'medievalArchers', level: 2, x: 10, y: 3, facing: W },
    { type: 'feudalKnights', level: 3, x: 10, y: 5, facing: W, general: true },
    { type: 'medievalSpearmen', level: 2, x: 11, y: 6, facing: W },
  ],
  // Surrey and Cressingham: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  testArmy: {
    units: [
      { type: 'scottishSchiltron', level: 1 },
      { type: 'medievalSpearmen', level: 2 },
      { type: 'medievalArchers', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'feudalKnights', level: 1 },
    ],
    general: { id: 'medievalCaptain', rank: 5 },
  },
  bonus: { kind: 'winByTurn', turn: 8 },
  bonusText: 'Win by turn 8, before the rest can cross.',
};

/*
 * Bannockburn, 23–24 June 1314 (near Stirling, Scotland). hillsAndDefence.
 * Decisive factor: schiltrons on chosen ground, with pits dug on the approaches.
 * Sources: John Barbour, The Bruce. Penman, Robert the Bruce (2014).
 * W: the pits dug before the New Park; M: the wet carse; the Bannock Burn runs along the south.
 */
const bannockburn: CampaignBattle = {
  id: 'bannockburn',
  name: 'Bannockburn',
  year: '1314',
  age: 4,
  lat: 56.1,
  lon: -3.96,
  challengeType: 'hillsAndDefence',
  biome: 'green',
  problem: 'Let the knights break on the pits and spears, then push them into the carse.',
  briefing:
    'Edward II’s great army has come up the road to relieve Stirling Castle. Bruce has dug pits across the approaches and formed his spearmen at the edge of the New Park. Let the English knights founder on the pits and the schiltrons, then drive them back onto the wet carse.',
  terrain: [
    'FFFF............',
    'FFF.............',
    'FF..............',
    '.....W..........',
    '.....W......MM..',
    '.....W.....MMM..',
    '.....W......MM..',
    '.....W..........',
    ',,,.............',
    '~~~=~~~~~~~~~~~~',
  ],
  elevation: [
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '1110000000000000',
    '0000000000000000',
    '0000000000000000',
  ],
  deployment: deploy(1, 4),
  enemy: [
    { type: 'medievalArchers', level: 2, x: 12, y: 2, facing: W },
    { type: 'feudalKnights', level: 3, x: 10, y: 3, facing: W },
    { type: 'feudalKnights', level: 3, x: 10, y: 5, facing: W, general: true },
    { type: 'medievalSpearmen', level: 2, x: 14, y: 4, facing: W },
    { type: 'feudalKnights', level: 3, x: 11, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'edwardII', rank: 3 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'scottishSchiltron', level: 2 },
      { type: 'scottishSchiltron', level: 1 },
      { type: 'medievalSpearmen', level: 3 },
      { type: 'medievalArchers', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'feudalKnights', level: 2 },
    ],
    general: { id: 'williamWallace', rank: 3 },
  },
  bonus: { kind: 'winByTurn', turn: 10 },
  bonusText: 'Win by turn 10.',
};

/*
 * Crécy, 26 August 1346 (Crécy-en-Ponthieu, France). hillsAndDefence.
 * Decisive factor: a prepared position on a slope; French attacks arrived piecemeal.
 * Sources: Froissart, Chronicles. Rogers, War Cruel and Sharp (2000). Ayton & Preston,
 * The Battle of Crécy, 1346 (2005). W: the pits and wagon park some chroniclers report
 * before the English line (their extent is debated).
 */
const crecy: CampaignBattle = {
  id: 'crecy',
  name: 'Crécy',
  year: '1346',
  age: 4,
  lat: 50.25,
  lon: 1.89,
  challengeType: 'hillsAndDefence',
  biome: 'green',
  problem: 'Hold the slope while the French attack in waves.',
  briefing:
    'Edward III has drawn up his army on the slope above the Vallée des Clercs, men-at-arms on foot and archers on the wings. A rain shower has just passed, and the French are arriving late in the day, the Genoese crossbowmen first. Keep your line on the high ground and let each wave come to you.',
  terrain: [
    'FFFF............',
    'FFF.............',
    'F...............',
    '....W...........',
    '....W...........',
    '....W...........',
    '....W...........',
    '................',
    'V...............',
    'V...............',
  ],
  elevation: [
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
    '2221100000000000',
  ],
  deployment: deploy(1, 4),
  enemy: [
    { type: 'genoeseCrossbowmen', level: 3, x: 10, y: 3, facing: W },
    { type: 'genoeseCrossbowmen', level: 3, x: 10, y: 6, facing: W },
    { type: 'feudalKnights', level: 3, x: 12, y: 2, facing: W },
    { type: 'feudalKnights', level: 4, x: 13, y: 4, facing: W, general: true },
    { type: 'feudalKnights', level: 3, x: 12, y: 5, facing: W },
    { type: 'feudalKnights', level: 3, x: 12, y: 7, facing: W },
  ],
  // Philip VI: the brief gives the French command a generic card.
  enemyGeneral: { id: 'medievalMarshal', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'longbowmen', level: 1 },
      { type: 'medievalArchers', level: 3 },
      { type: 'medievalSpearmen', level: 3 },
      { type: 'scottishSchiltron', level: 2 },
      { type: 'feudalKnights', level: 2 },
      { type: 'medievalCrossbowmen', level: 3 },
    ],
    general: { id: 'robertBruce', rank: 4 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

/*
 * Poitiers, 19 September 1356 (near Nouaillé-Maupertuis, France). hillsAndDefence.
 * Decisive factor: a hedged position and a counterattack that took the French king.
 * Sources: Froissart, Chronicles. Green, The Black Prince (2007).
 * W: the hedge and vineyards before the English line, cut by one lane; M and ~: the Miosson.
 */
const poitiers: CampaignBattle = {
  id: 'poitiers',
  name: 'Poitiers',
  year: '1356',
  age: 4,
  lat: 46.48,
  lon: 0.47,
  challengeType: 'hillsAndDefence',
  biome: 'green',
  problem: 'Hold the hedge against three French divisions, then take the king.',
  briefing:
    'The Black Prince’s small army is trapped near Poitiers, behind a hedge and vineyards with the Miosson marshes at its back. The French come on in divisions, most of them on foot, King John II with the last. Hold the hedge, then counterattack and capture the king.',
  terrain: [
    'FFFF........FFFF',
    'FFF..........FFF',
    '..,.............',
    '....W.....,.....',
    '....W...........',
    '.....,..........',
    '....W...........',
    '....W...........',
    '.MMMMMM.........',
    '~~~~~~~~~~=~~~~~',
  ],
  elevation: [
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '1111100000000000',
    '0000000000000000',
    '0000000000000000',
  ],
  deployment: deploy(1, 4, 1, 7),
  enemy: [
    { type: 'feudalKnights', level: 3, x: 10, y: 2, facing: W },
    { type: 'medievalCrossbowmen', level: 3, x: 11, y: 3, facing: W },
    { type: 'dismountedMenAtArms', level: 3, x: 12, y: 4, facing: W },
    { type: 'feudalKnights', level: 3, x: 10, y: 6, facing: W },
    { type: 'dismountedMenAtArms', level: 3, x: 12, y: 6, facing: W },
    { type: 'dismountedMenAtArms', level: 4, x: 14, y: 5, facing: W, general: true },
  ],
  enemyGeneral: { id: 'johnII', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  testArmy: {
    units: [
      { type: 'longbowmen', level: 2 },
      { type: 'longbowmen', level: 1 },
      { type: 'medievalSpearmen', level: 3 },
      { type: 'scottishSchiltron', level: 2 },
      { type: 'feudalKnights', level: 2 },
      { type: 'medievalCrossbowmen', level: 3 },
    ],
    general: { id: 'edwardIII', rank: 4 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Capture King John II.',
};

/*
 * Grunwald, 15 July 1410 (Grunwald, Poland). lineAndFlank.
 * Decisive factor: the coalition held, rallied its broken wing and enveloped the Order.
 * Sources: Jan Długosz, Annals. Ekdahl, Die Schlacht bei Tannenberg 1410 (1982).
 * Turnbull, Tannenberg 1410 (2003). The Order stood on slightly higher ground between
 * Grunwald and Stębark (the villages, top and bottom right); 'timed': its wings charge on turn 3.
 */
const grunwald: CampaignBattle = {
  id: 'grunwald',
  name: 'Grunwald',
  year: '1410',
  age: 4,
  lat: 53.48,
  lon: 20.09,
  challengeType: 'lineAndFlank',
  biome: 'forest',
  problem: 'Survive the Order’s charge on a wing, then envelop its centre.',
  briefing:
    'The Polish–Lithuanian army comes out of the woods to face the Teutonic Order, drawn up on the rise between Grunwald and Stębark. The Order’s knights will charge one of your wings hard. Absorb the blow, keep your line, then turn on the Grand Master’s banner.',
  terrain: [
    'FFFF........VV..',
    'FF..............',
    'F.......,.......',
    '................',
    '................',
    '................',
    '................',
    'F.......,.......',
    'FF..........V...',
    'FFFF........VV..',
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
  deployment: deploy(1, 4),
  enemy: [
    { type: 'teutonicKnights', level: 3, x: 11, y: 2, facing: W },
    { type: 'feudalKnights', level: 3, x: 12, y: 3, facing: W },
    { type: 'medievalCrossbowmen', level: 3, x: 11, y: 4, facing: W },
    { type: 'medievalSpearmen', level: 3, x: 11, y: 5, facing: W },
    { type: 'teutonicKnights', level: 4, x: 13, y: 5, facing: W, general: true },
    { type: 'teutonicKnights', level: 3, x: 11, y: 7, facing: W },
  ],
  enemyGeneral: { id: 'ulrichVonJungingen', rank: 6 },
  posture: 'timed',
  attackTurn: 3,
  turnLimit: 12,
  maxUnits: 7,
  testArmy: {
    units: [
      { type: 'feudalKnights', level: 3 },
      { type: 'feudalKnights', level: 2 },
      { type: 'medievalLightCavalry', level: 3 },
      { type: 'longbowmen', level: 2 },
      { type: 'medievalSpearmen', level: 4 },
      { type: 'medievalCrossbowmen', level: 3 },
      { type: 'scottishSchiltron', level: 2 },
    ],
    general: { id: 'edwardIII', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Bring down Grand Master Ulrich von Jungingen.',
};

/*
 * Agincourt, 25 October 1415 (Azincourt, France). desperateDefence.
 * Decisive factor: a narrow, muddy front between two woods crowded the larger French army.
 * Sources: Monstrelet, Chronicles. Curry, Agincourt: A New History (2005).
 * W: the archers' stakes on the flanks; ',': the rain-soaked ploughland. The brief's
 * objective is to hold: the player wins by holding out to the turn limit (or by breaking them).
 */
const agincourt: CampaignBattle = {
  id: 'agincourt',
  name: 'Agincourt',
  year: '1415',
  age: 4,
  lat: 50.46,
  lon: 2.14,
  challengeType: 'desperateDefence',
  biome: 'green',
  problem: 'Hold a narrow, muddy front against an army several times larger.',
  briefing:
    'Henry V’s sick and hungry army stands between the woods of Agincourt and Tramecourt, the French host before it. It rained all night, and the ploughed field between the armies is deep mud. Plant your stakes, keep the front narrow, and let the French tire in the mud before you strike.',
  terrain: [
    'FFFFFFFFFF......',
    '.FFFFFFFF.......',
    '...FFFF.........',
    '...W,,,,,,,.....',
    '....,,,,,,,.....',
    '....,,,,,,,.....',
    '...W,,,,,,,.....',
    '...FFFF.........',
    '.FFFFFFFF.......',
    'FFFFFFFFFF......',
  ],
  deployment: deploy(0, 3, 2, 7),
  enemy: [
    { type: 'feudalKnights', level: 4, x: 13, y: 1, facing: W },
    { type: 'dismountedMenAtArms', level: 4, x: 12, y: 3, facing: W },
    { type: 'dismountedMenAtArms', level: 5, x: 13, y: 4, facing: W, general: true },
    { type: 'dismountedMenAtArms', level: 4, x: 12, y: 5, facing: W },
    { type: 'dismountedMenAtArms', level: 4, x: 14, y: 3, facing: W },
    { type: 'medievalCrossbowmen', level: 3, x: 14, y: 6, facing: W },
    { type: 'feudalKnights', level: 4, x: 13, y: 8, facing: W },
  ],
  // The constable d'Albret and Marshal Boucicaut shared the French command.
  enemyGeneral: { id: 'medievalMarshal', rank: 7 },
  posture: 'aggressive',
  turnLimit: 10,
  holdOut: 'player',
  maxUnits: 7,
  testArmy: {
    units: [
      { type: 'englishLongbowElite', level: 1 },
      { type: 'longbowmen', level: 3 },
      { type: 'longbowmen', level: 2 },
      { type: 'dismountedMenAtArms', level: 1 },
      { type: 'medievalSpearmen', level: 4 },
      { type: 'scottishSchiltron', level: 3 },
      { type: 'feudalKnights', level: 3 },
    ],
    general: { id: 'edwardIII', rank: 6 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

// ---------- Optional battles ----------

/*
 * Las Navas de Tolosa, 16 July 1212 (near Santa Elena, Spain). lineAndFlank. From Arsuf.
 * Decisive factor: breaking through to the caliph's guarded camp before the reserve held.
 * Sources: Rodrigo Jiménez de Rada, De rebus Hispaniae. O'Callaghan, Reconquest and Crusade
 * in Medieval Spain (2003). W: the palisade and chained guard round al-Nasir's tent.
 */
const lasNavasTolosa: CampaignBattle = {
  id: 'lasNavasTolosa',
  name: 'Las Navas de Tolosa',
  year: '1212',
  age: 4,
  lat: 38.34,
  lon: -3.54,
  challengeType: 'lineAndFlank',
  branchesFrom: 'arsuf',
  biome: 'mediterranean',
  problem: 'Break the Almohad line and reach the caliph’s palisade.',
  briefing:
    'The Christian kings have crossed the Sierra Morena by a shepherd’s pass and found the Almohad army on the hills beyond. The caliph al-Nasir sits in a palisaded camp ringed by his guard. Pin the light horse on the wings, push up the centre and break into the palisade.',
  terrain: [
    '.....,,,,,,,,,,,',
    '....,,,.....,,,,',
    '................',
    '..........,.....',
    '............WWW.',
    '............W.W.',
    '............WWW.',
    '................',
    '....,,,.....,,,,',
    '.....,,,,,,,,,,,',
  ],
  elevation: [
    '0000000000111111',
    '0000000000111111',
    '0000000000111111',
    '0000000000112221',
    '0000000000112221',
    '0000000000112221',
    '0000000000112221',
    '0000000000111111',
    '0000000000111111',
    '0000000000111111',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'medievalLightCavalry', level: 2, x: 10, y: 2, facing: W },
    { type: 'medievalArchers', level: 2, x: 11, y: 4, facing: W },
    { type: 'medievalSpearmen', level: 3, x: 11, y: 5, facing: W },
    { type: 'medievalSpearmen', level: 3, x: 13, y: 5, facing: W, general: true },
    { type: 'medievalLightCavalry', level: 2, x: 10, y: 7, facing: W },
  ],
  // Caliph Muhammad al-Nasir: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 4 },
  posture: 'defensive',
  turnLimit: 12,
  maxUnits: 5,
  firstWinUnlocks: { units: ['feudalKnights'] },
  testArmy: {
    units: [
      { type: 'medievalSpearmen', level: 2 },
      { type: 'medievalArchers', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'medievalCrossbowmen', level: 2 },
      { type: 'cataphracts', level: 3 },
    ],
    general: { id: 'medievalMarshal', rank: 3 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Break the caliph’s guard.',
};

/*
 * Battle on the Ice, 5 April 1242 (Lake Peipus, Estonia/Russia). desperateDefence. From Mohi.
 * Decisive factor: the Novgorod line held the knights' wedge, then closed on its flanks.
 * Sources: Novgorod First Chronicle. Fennell, The Crisis of Medieval Russia 1200–1304 (1983).
 * The open ground is the frozen lake; the reedy shore (M) slows the attackers. The ice
 * breaking under the knights is a later embellishment and is not modelled.
 */
const battleIce: CampaignBattle = {
  id: 'battleIce',
  name: 'Battle on the Ice',
  year: '1242',
  age: 4,
  lat: 58.55,
  lon: 27.55,
  challengeType: 'desperateDefence',
  branchesFrom: 'mohi',
  biome: 'forest',
  problem: 'Hold the shore against the knights’ wedge, then close on its flanks.',
  briefing:
    'Alexander Nevsky has drawn up the Novgorod army on the shore of Lake Peipus. The knights of the Livonian Order come across the ice in a wedge, with Estonian foot behind them. Hold the reedy shore, let the wedge stall, then fall on its flanks.',
  terrain: [
    'FFF,............',
    'FF,.............',
    'F,,.............',
    ',,M.............',
    ',,M.............',
    ',,M.............',
    ',,M.............',
    'F,,.............',
    'FF,.............',
    'FFF,............',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'medievalSpearmen', level: 2, x: 11, y: 3, facing: W },
    { type: 'teutonicKnights', level: 2, x: 10, y: 4, facing: W },
    { type: 'teutonicKnights', level: 2, x: 10, y: 5, facing: W },
    { type: 'medievalCrossbowmen', level: 2, x: 12, y: 5, facing: W, general: true },
    { type: 'medievalSpearmen', level: 2, x: 11, y: 6, facing: W },
  ],
  enemyGeneral: { id: 'medievalCaptain', rank: 4 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 5,
  firstWinUnlocks: { generals: ['alexanderNevsky'] },
  testArmy: {
    units: [
      { type: 'medievalSpearmen', level: 3 },
      { type: 'medievalSpearmen', level: 2 },
      { type: 'medievalArchers', level: 2 },
      { type: 'medievalLightCavalry', level: 2 },
      { type: 'feudalKnights', level: 1 },
    ],
    general: { id: 'medievalCaptain', rank: 5 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Hold the shore without losing a unit.',
};

/*
 * Kulikovo, 8 September 1380 (Kulikovo Field, Russia). holdUntilReinforcements. From Bannockburn.
 * Decisive factor: the line held the main assault until a hidden reserve struck the flank.
 * Sources: The Tale of the Battle with Mamai. Martin, Medieval Russia 980–1584 (2007).
 * The ambush regiment (Vladimir of Serpukhov and Dmitry Bobrok) rides out of the oak wood
 * to the north on turn 5. A thick morning fog is reported in the Russian tales.
 */
const kulikovo: CampaignBattle = {
  id: 'kulikovo',
  name: 'Kulikovo',
  year: '1380',
  age: 4,
  lat: 53.66,
  lon: 38.64,
  challengeType: 'holdUntilReinforcements',
  branchesFrom: 'bannockburn',
  biome: 'green',
  problem: 'Hold the Horde’s assault until the hidden reserve strikes its flank.',
  briefing:
    'Dmitry of Moscow has crossed the Don to meet Mamai’s army on the Kulikovo field, and the morning fog is lifting. A reserve regiment waits hidden in the oak wood to the north. Hold your line against the Horde until the reserve rides out, then turn on their flank.',
  terrain: [
    'FFFFFF.,,,,.....',
    'FFFF...,,.......',
    'FF..............',
    '................',
    '................',
    '................',
    '................',
    '..............,,',
    ',,,,.........,,,',
    '~~~~~~~~~~~~~~~~',
  ],
  deployment: deploy(1, 3),
  enemy: [
    { type: 'mongolHorseArchers', level: 3, x: 11, y: 2, facing: W },
    { type: 'medievalLightCavalry', level: 4, x: 12, y: 3, facing: W },
    { type: 'medievalLightCavalry', level: 3, x: 10, y: 4, facing: W },
    { type: 'medievalLightCavalry', level: 3, x: 10, y: 5, facing: W },
    { type: 'medievalLightCavalry', level: 4, x: 13, y: 5, facing: W, general: true },
    { type: 'mongolHorseArchers', level: 3, x: 11, y: 7, facing: W },
  ],
  // Mamai: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  reinforcements: [
    {
      side: 'player',
      turn: 5,
      edge: 'north',
      units: [
        { type: 'feudalKnights', level: 3 },
        { type: 'medievalLightCavalry', level: 3 },
      ],
    },
  ],
  firstWinUnlocks: { units: ['mongolHorseArchers'] },
  testArmy: {
    units: [
      { type: 'medievalSpearmen', level: 4 },
      { type: 'scottishSchiltron', level: 2 },
      { type: 'medievalArchers', level: 3 },
      { type: 'medievalCrossbowmen', level: 3 },
      { type: 'feudalKnights', level: 2 },
      { type: 'medievalLightCavalry', level: 3 },
    ],
    general: { id: 'robertBruce', rank: 4 },
  },
  bonus: { kind: 'winByTurn', turn: 11 },
  bonusText: 'Win by turn 11.',
};

/*
 * Aljubarrota, 14 August 1385 (Aljubarrota, Portugal). hillsAndDefence. From Poitiers.
 * Decisive factor: a prepared position between ravines, with pits and an English contingent.
 * Sources: Fernão Lopes, Chronicle of King João I. Disney, A History of Portugal and the
 * Portuguese Empire (2009). W: the pits and ditches (found by excavation in the 1950s; their
 * extent is debated). Rough ground: the ravines narrowing the front.
 */
const aljubarrota: CampaignBattle = {
  id: 'aljubarrota',
  name: 'Aljubarrota',
  year: '1385',
  age: 4,
  lat: 39.63,
  lon: -8.83,
  challengeType: 'hillsAndDefence',
  branchesFrom: 'poitiers',
  biome: 'mediterranean',
  problem: 'Hold a narrow plateau behind pits against a larger army.',
  briefing:
    'João I and Nuno Álvares Pereira have turned the Portuguese army round to face Castile on a narrow plateau between two streams. Pits and ditches cover the front, and a small English contingent stands with them. Make the Castilian and French attack come through the pits and the narrow front, then counterattack.',
  terrain: [
    ',,,,,,,,........',
    ',,,,,,,.........',
    '.......,........',
    '....W...........',
    '....W...........',
    '....W...........',
    '....W...........',
    '.......,........',
    ',,,,,,,.........',
    ',,,,,,,,........',
  ],
  elevation: [
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
    '1111111000000000',
  ],
  deployment: deploy(1, 4, 2, 7),
  enemy: [
    { type: 'feudalKnights', level: 3, x: 12, y: 2, facing: W },
    { type: 'dismountedMenAtArms', level: 3, x: 11, y: 4, facing: W },
    { type: 'medievalCrossbowmen', level: 3, x: 13, y: 4, facing: W, general: true },
    { type: 'dismountedMenAtArms', level: 3, x: 11, y: 5, facing: W },
    { type: 'medievalLightCavalry', level: 3, x: 13, y: 6, facing: W },
    { type: 'feudalKnights', level: 3, x: 12, y: 7, facing: W },
  ],
  // Juan I of Castile: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  firstWinUnlocks: { units: ['longbowmen'] },
  testArmy: {
    units: [
      { type: 'medievalSpearmen', level: 4 },
      { type: 'scottishSchiltron', level: 2 },
      { type: 'medievalArchers', level: 3 },
      { type: 'medievalCrossbowmen', level: 3 },
      { type: 'feudalKnights', level: 2 },
      { type: 'medievalLightCavalry', level: 3 },
    ],
    general: { id: 'robertBruce', rank: 5 },
  },
  bonus: { kind: 'noUnitLost' },
  bonusText: 'Lose no unit (none routed or destroyed).',
};

/*
 * Nicopolis, 25 September 1396 (Nikopol, Bulgaria). cavalryAndPursuit. From Grunwald.
 * Decisive factor: an impetuous crusader vanguard outran its support into a staked line
 * and a fresh reserve. Sources: Chalkokondyles, Histories. Atiya, The Crusade of
 * Nicopolis (1934). Finkel, Osman's Dream (2005). W: the stakes before the Ottoman foot.
 */
const nicopolis: CampaignBattle = {
  id: 'nicopolis',
  name: 'Nicopolis',
  year: '1396',
  age: 4,
  lat: 43.7,
  lon: 24.89,
  challengeType: 'cavalryAndPursuit',
  branchesFrom: 'grunwald',
  biome: 'green',
  problem: 'Break the knights’ charge on the stakes, then ride down the survivors.',
  briefing:
    'Bayezid’s army waits on the slope above the Danube, foot behind a line of stakes and the horse beyond the crest. The French knights of the crusade insist on charging first, ahead of their Hungarian allies. Let the charge break on the stakes and the slope, then send your horse against the tired knights.',
  terrain: [
    '~~~~~~~~~~~~~~~~',
    '................',
    '......,,........',
    '....W...........',
    '....W...........',
    '....W...........',
    '....W...........',
    '......,,........',
    '................',
    '................',
  ],
  elevation: [
    '0000000000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
    '2211100000000000',
  ],
  deployment: deploy(1, 4),
  enemy: [
    { type: 'medievalCrossbowmen', level: 3, x: 12, y: 2, facing: W },
    { type: 'feudalKnights', level: 4, x: 10, y: 3, facing: W },
    { type: 'feudalKnights', level: 4, x: 11, y: 4, facing: W, general: true },
    { type: 'feudalKnights', level: 4, x: 10, y: 5, facing: W },
    { type: 'feudalKnights', level: 4, x: 10, y: 6, facing: W },
    { type: 'medievalSpearmen', level: 3, x: 13, y: 6, facing: W },
  ],
  // John of Nevers led the French vanguard: a generic card, as in the brief.
  enemyGeneral: { id: 'medievalCaptain', rank: 5 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 6,
  firstWinUnlocks: { units: ['dismountedMenAtArms'] },
  testArmy: {
    units: [
      { type: 'medievalSpearmen', level: 4 },
      { type: 'medievalArchers', level: 4 },
      { type: 'longbowmen', level: 2 },
      { type: 'mamlukCavalry', level: 2 },
      { type: 'feudalKnights', level: 3 },
      { type: 'medievalLightCavalry', level: 3 },
    ],
    general: { id: 'baibars', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Capture John of Nevers.',
};

/*
 * Ankara, 28 July 1402 (Çubuk plain, Turkey). lineAndFlank. From Grunwald.
 * Decisive factor: Timur fixed the Ottoman centre, turned its wings and held the water.
 * Sources: Sharaf al-Din Ali Yazdi, Zafarnama. Manz, The Rise and Rule of Tamerlane (1989).
 * The Çubuk stream runs behind the player's line; the Ottoman blocks start worn
 * (strength 85) after a hot march with no water.
 */
const ankara: CampaignBattle = {
  id: 'ankara',
  name: 'Ankara',
  year: '1402',
  age: 4,
  lat: 40.15,
  lon: 33.09,
  challengeType: 'lineAndFlank',
  branchesFrom: 'grunwald',
  biome: 'arid',
  problem: 'Hold the centre, turn both Ottoman wings and capture the sultan.',
  briefing:
    'Timur has camped on the Çubuk stream that Bayezid’s army needed, and the Ottomans have marched back to fight thirsty in the July heat. Bayezid holds the centre with his foot guard; Serbian knights and Tatar horse stand on the wings. Fix his centre, turn both wings and capture the sultan.',
  terrain: [
    '.,,.............',
    '..~.............',
    '..~.............',
    '..=.............',
    '..~.......,.....',
    '..~.............',
    '..=.............',
    '..~.............',
    '..~.............',
    '.,,.............',
  ],
  deployment: deploy(3, 5),
  enemy: [
    { type: 'medievalLightCavalry', level: 4, x: 11, y: 1, facing: W, strength: 85 },
    { type: 'feudalKnights', level: 4, x: 11, y: 3, facing: W, strength: 85 },
    { type: 'medievalSpearmen', level: 4, x: 12, y: 4, facing: W, strength: 85 },
    { type: 'medievalArchers', level: 5, x: 13, y: 5, facing: W, general: true, strength: 85 },
    { type: 'medievalSpearmen', level: 4, x: 12, y: 6, facing: W, strength: 85 },
    { type: 'medievalArchers', level: 4, x: 13, y: 7, facing: W, strength: 85 },
    { type: 'medievalLightCavalry', level: 4, x: 11, y: 8, facing: W, strength: 85 },
  ],
  enemyGeneral: { id: 'bayezidI', rank: 6 },
  posture: 'aggressive',
  turnLimit: 12,
  maxUnits: 7,
  firstWinUnlocks: { units: ['mongolHorseArchers'] },
  testArmy: {
    units: [
      { type: 'mongolHorseArchers', level: 1 },
      { type: 'medievalLightCavalry', level: 4 },
      { type: 'medievalLightCavalry', level: 3 },
      { type: 'mamlukCavalry', level: 2 },
      { type: 'medievalSpearmen', level: 4 },
      { type: 'medievalArchers', level: 4 },
      { type: 'feudalKnights', level: 3 },
    ],
    general: { id: 'subutai', rank: 5 },
  },
  bonus: { kind: 'enemyGeneralLost' },
  bonusText: 'Capture Bayezid.',
};

const battles: CampaignBattle[] = [
  hattin,
  arsuf,
  bouvines,
  mohi,
  ainJalut,
  stirlingBridge,
  bannockburn,
  crecy,
  poitiers,
  grunwald,
  agincourt,
  lasNavasTolosa,
  battleIce,
  kulikovo,
  aljubarrota,
  nicopolis,
  ankara,
];

// ---------------------------------------------------------------------------
// Conditions (wind: where it blows towards; 0 = east, π/2 = south)
// ---------------------------------------------------------------------------

const E_ = 0;
const S_ = Math.PI / 2;
const W_ = Math.PI;
const N_ = -Math.PI / 2;

const conditions: Record<string, Conditions> = {
  // A July day of heat and thirst; Saladin's men fired the dry scrub upwind of the crusaders.
  hattin: { time: 'noon', weather: 'clear', windDir: E_, wind: 0.5 },
  // The army was on the march from dawn; the attack came during the morning.
  arsuf: { time: 'morning', weather: 'clear', windDir: E_, wind: 0.3 },
  // A Sunday battle that began around midday and was fought into the afternoon.
  bouvines: { time: 'afternoon', weather: 'clear', windDir: W_, wind: 0.2 },
  // The Mongols forced the bridge by night and closed round the camp at dawn.
  mohi: { time: 'dawn', weather: 'clear', windDir: E_, wind: 0.2 },
  // The battle began early in the morning.
  ainJalut: { time: 'morning', weather: 'clear', windDir: W_, wind: 0.3 },
  // The English began crossing in the morning; the Scots struck before noon.
  stirlingBridge: { time: 'morning', weather: 'clear', windDir: E_, wind: 0.3 },
  // The Scots advanced at first light on the second day.
  bannockburn: { time: 'dawn', weather: 'clear', windDir: E_, wind: 0.2 },
  // A sharp shower passed just before the French attack, which began late in the day and
  // went on after dark; 'rain' gives the wet slope and wet strings the chroniclers describe.
  crecy: { time: 'dusk', weather: 'rain', windDir: E_, wind: 0.4 },
  poitiers: { time: 'morning', weather: 'clear', windDir: E_, wind: 0.2 },
  // A hot July day; both armies stood for hours before the fighting began around noon.
  grunwald: { time: 'noon', weather: 'clear', windDir: E_, wind: 0.3 },
  // Heavy rain the night before left the ploughed field deep in mud (Curry). The sim models
  // mud only under 'rain', so rain stands for the waterlogged ground.
  agincourt: { time: 'morning', weather: 'rain', windDir: E_, wind: 0.4 },
  lasNavasTolosa: { time: 'morning', weather: 'clear', windDir: E_, wind: 0.3 },
  // An April morning on the frozen lake.
  battleIce: { time: 'morning', weather: 'clear', windDir: S_, wind: 0.5 },
  // The Russian tales report a thick morning fog that lifted before the main fighting.
  kulikovo: { time: 'morning', weather: 'fog', windDir: N_, wind: 0.1 },
  // The Castilians attacked late in the afternoon, near sunset (Fernão Lopes).
  aljubarrota: { time: 'dusk', weather: 'clear', windDir: W_, wind: 0.2 },
  nicopolis: { time: 'morning', weather: 'clear', windDir: E_, wind: 0.3 },
  // Summer heat on the plain; the Ottoman army had no water.
  ankara: { time: 'noon', weather: 'clear', windDir: E_, wind: 0.4 },
};

export const AGE4: AgeContent = {
  units,
  generals,
  battles,
  conditions,
  main: [
    'hattin',
    'arsuf',
    'bouvines',
    'mohi',
    'ainJalut',
    'stirlingBridge',
    'bannockburn',
    'crecy',
    'poitiers',
    'grunwald',
    'agincourt',
  ],
  optional: ['lasNavasTolosa', 'battleIce', 'kulikovo', 'aljubarrota', 'nicopolis', 'ankara'],
  starterUnits: ['medievalSpearmen', 'medievalArchers', 'medievalCrossbowmen', 'medievalLightCavalry'],
  starterGenerals: ['medievalCaptain', 'medievalMarshal'],
  legendary: 'englishLongbowElite',
};
