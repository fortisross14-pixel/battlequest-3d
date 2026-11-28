/**
 * Campaigns (owner, 2026-11-07): each age's battles grouped by topic into a few themed
 * campaigns, so the age map shows one story at a time. Unlocking is unchanged (stars in the
 * age for main battles, the parent's win for optional ones); a campaign appears on the map
 * once one of its battles is open. Battles are listed in historical order. Proposed from the
 * history briefs; the owner reviews the groupings. BattleQuest 3D adds Ages 3–5.
 */
export interface Campaign {
  id: string;
  age: number;
  name: string;
  /** One line under the name. */
  blurb: string;
  /** Main and optional battles, in historical order. */
  battles: string[];
}

export const CAMPAIGNS: Campaign[] = [
  // ---------- Age 0: Dawn of War ----------
  {
    id: 'egyptInCanaan',
    age: 0,
    name: 'Egypt in Canaan',
    blurb: 'Pharaoh’s chariots on the roads of the Levant.',
    battles: ['megiddo', 'kadesh'],
  },
  // ---------- Age 1: Antiquity ----------
  {
    id: 'persianWars',
    age: 1,
    name: 'The Persian Wars',
    blurb: 'From Assyria’s chariots to the Greek stand against Persia.',
    battles: ['qarqar', 'marathon', 'thermopylae', 'plataea'],
  },
  {
    id: 'greekAgainstGreek',
    age: 1,
    name: 'Greek against Greek',
    blurb: 'Athens, Sparta and Thebes fight for Greece.',
    battles: ['delium', 'mantinea418', 'cunaxa', 'coronea', 'leuctra', 'mantinea362'],
  },
  {
    id: 'alexander',
    age: 1,
    name: 'Philip and Alexander',
    blurb: 'Macedon’s phalanx and Companions, from Chaeronea to India.',
    battles: ['chaeronea', 'granicus', 'issus', 'gaugamela', 'persianGate', 'jaxartes', 'hydaspes'],
  },
  // ---------- Age 2: Classical Empires ----------
  {
    id: 'pyrrhusHannibal',
    age: 2,
    name: 'Pyrrhus and Hannibal',
    blurb: 'Rome against the elephant kings and Carthage.',
    battles: ['heraclea', 'bagradas', 'trebia', 'lakeTrasimene', 'cannae', 'metaurus', 'zama'],
  },
  {
    id: 'macedonFalls',
    age: 2,
    name: 'The Fall of Macedon',
    blurb: 'Legion against phalanx.',
    battles: ['cynoscephalae', 'pydna'],
  },
  {
    id: 'caesar',
    age: 2,
    name: 'Caesar and the Triumvirs',
    blurb: 'Gaul, Parthia and the civil war.',
    battles: ['bibracte', 'carrhae', 'alesia', 'pharsalus', 'munda'],
  },
  {
    id: 'frontiers',
    age: 2,
    name: 'The Empire’s Frontiers',
    blurb: 'Germans, Persians and Goths at the edges of Rome.',
    battles: ['teutoburgForest', 'edessa', 'argentoratum', 'adrianople'],
  },
  // ---------- Age 3: Early Middle Ages ----------
  {
    id: 'twilightOfRome',
    age: 3,
    name: 'Twilight of Rome',
    blurb: 'Huns, Persians and Goths against the last Roman armies.',
    battles: ['catalaunianPlains', 'dara', 'taginae'],
  },
  {
    id: 'arabConquests',
    age: 3,
    name: 'The Arab Conquests',
    blurb: 'From the Yarmouk to the Loire and the Talas.',
    battles: ['yarmouk', 'alQadisiyyah', 'tours', 'talas'],
  },
  {
    id: 'franksNorthmen',
    age: 3,
    name: 'Franks and Northmen',
    blurb: 'Paladins, Magyars and Vikings, to the year of three kings.',
    battles: ['roncevauxPass', 'lechfeld', 'clontarf', 'stamfordBridge', 'hastings'],
  },
  {
    id: 'emperorsCrusaders',
    age: 3,
    name: 'Emperors and Crusaders',
    blurb: 'Byzantium falters, the First Crusade marches, Italy defies the Emperor.',
    battles: ['manzikert', 'dorylaeum', 'ascalon', 'legnano'],
  },
  // ---------- Age 4: High and Late Middle Ages ----------
  {
    id: 'crusadeCrown',
    age: 4,
    name: 'Crusade and Crown',
    blurb: 'Saladin and Richard, Spain’s reconquest, France’s rise.',
    battles: ['hattin', 'arsuf', 'lasNavasTolosa', 'bouvines'],
  },
  {
    id: 'mongolStorm',
    age: 4,
    name: 'The Mongol Storm',
    blurb: 'Knights on the ice, and the horde from the steppe.',
    battles: ['battleIce', 'mohi', 'ainJalut'],
  },
  {
    id: 'hundredYears',
    age: 4,
    name: 'Scotland and the Hundred Years’ War',
    blurb: 'Schiltrons and longbows against the flower of chivalry.',
    battles: ['stirlingBridge', 'bannockburn', 'crecy', 'poitiers', 'aljubarrota', 'agincourt'],
  },
  {
    id: 'easternEmpires',
    age: 4,
    name: 'Rising Powers of the East',
    blurb: 'Poles, Russians, Ottomans and Timur.',
    battles: ['kulikovo', 'nicopolis', 'ankara', 'grunwald'],
  },
  // ---------- Age 5: Age of Exploration ----------
  {
    id: 'italianWars',
    age: 5,
    name: 'The Italian Wars',
    blurb: 'Swiss pikes, Spanish shot and French gendarmes.',
    battles: ['morat', 'fornovo', 'cerignola', 'ravenna', 'marignano', 'pavia', 'ceresole'],
  },
  {
    id: 'newWorlds',
    age: 5,
    name: 'New Worlds',
    blurb: 'Conquistadors in the Americas, a crusade lost in Morocco.',
    battles: ['otumba', 'cajamarca', 'alcacerQuibir'],
  },
  {
    id: 'gunpowderEmpires',
    age: 5,
    name: 'Gunpowder Empires',
    blurb: 'Ottomans on the Danube, Mughals in India.',
    battles: ['panipat', 'khanwa', 'mohacs'],
  },
  {
    id: 'warringStates',
    age: 5,
    name: 'Japan’s Warring States',
    blurb: 'Samurai, arquebus volleys and the unification of Japan.',
    battles: ['okehazama', 'kawanakajima', 'nagashino', 'sekigahara'],
  },
];

export function campaignsOfAge(age: number): Campaign[] {
  return CAMPAIGNS.filter((c) => c.age === age);
}

export function campaignOf(battleId: string): Campaign | undefined {
  return CAMPAIGNS.find((c) => c.battles.includes(battleId));
}
