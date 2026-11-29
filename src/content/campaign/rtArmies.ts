import type { CampaignBattle, EnemyUnit } from './types';

/**
 * BattleQuest 3D enemy armies (2026-11-29). The real-time battles used to boost the enemy's
 * numbers with a hidden multiplier; now each battle's difficulty comes from the troops it
 * actually fields. `add` lists extra enemy units beyond the battle's own list, `drop` how
 * many of its last units stay home, `levelUp` raises every enemy unit's level. Written
 * by scripts/balance/rt-armies.ts; edit freely.
 */
export const RT_ARMY: Record<string, { add?: EnemyUnit[]; drop?: number; levelUp?: number }> = {

  qarqar: {
    drop: 1,
    levelUp: 3,
  },
  marathon: {
    add: [
      {
        type: 'antiquityLightCavalry',
        x: 13,
        y: 7,
        facing: 6,
        level: 1,
      },
    ],
  },
  chaeronea: {
    drop: 1,
    levelUp: 1,
  },
  granicus: {
    add: [
      {
        type: 'antiquityLightCavalry',
        x: 10,
        y: 2,
        facing: 6,
        level: 3,
      },
    ],
    levelUp: 2,
  },
  gaugamela: {
    add: [
      {
        type: 'scythedChariots',
        x: 10,
        y: 5,
        facing: 6,
        level: 3,
      },
    ],
    levelUp: 1,
  },
  hydaspes: {
    add: [
      {
        type: 'indianElephants',
        x: 12,
        y: 3,
        facing: 6,
        level: 4,
      },
    ],
    levelUp: 1,
  },
  delium: {
    levelUp: 1,
  },
  cunaxa: {
    add: [
      {
        type: 'antiquityLightCavalry',
        x: 12,
        y: 7,
        facing: 6,
        level: 2,
      },
      {
        type: 'antiquityLightCavalry',
        x: 13,
        y: 4,
        facing: 6,
        level: 2,
      },
    ],
    levelUp: 2,
  },
  coronea: {
    drop: 1,
    levelUp: 1,
  },
  jaxartes: {
    add: [
      {
        type: 'antiquitySpearmen',
        x: 13,
        y: 4,
        facing: 6,
        level: 4,
      },
    ],
    levelUp: 2,
  },
  trebia: {
    drop: 2,
    levelUp: 3,
  },
  lakeTrasimene: {
    drop: 1,
    levelUp: 1,
  },
  cannae: {
    drop: 1,
    levelUp: 1,
  },
  zama: {
    levelUp: 1,
  },
  pydna: {
    drop: 1,
    levelUp: 1,
  },
  carrhae: {
    drop: 1,
    levelUp: 1,
  },
  pharsalus: {
    levelUp: 2,
  },
  teutoburgForest: {
    drop: 1,
    levelUp: 1,
  },
  adrianople: {
    levelUp: 3,
  },
  bagradas: {
    drop: 1,
    levelUp: 1,
  },
  munda: {
    drop: 2,
  },
  edessa: {
    drop: 2,
  },
  argentoratum: {
    drop: 1,
    levelUp: 2,
  },
  catalaunianPlains: {
    add: [
      {
        type: 'earlyMedievalLightCavalry',
        x: 12,
        y: 2,
        facing: 6,
        level: 1,
      },
    ],
    levelUp: 2,
  },
  yarmouk: {
    drop: 3,
    levelUp: 3,
  },
  tours: {
    drop: 1,
    levelUp: 1,
  },
  lechfeld: {
    drop: 1,
    levelUp: 1,
  },
  hastings: {
    drop: 3,
    levelUp: 2,
  },
  manzikert: {
    drop: 3,
  },
  dorylaeum: {
    levelUp: 3,
  },
  legnano: {
    add: [
      {
        type: 'normanKnights',
        x: 12,
        y: 2,
        facing: 6,
        level: 3,
      },
    ],
    levelUp: 1,
  },
  dara: {
    drop: 2,
    levelUp: 3,
  },
  alQadisiyyah: {
    drop: 1,
    levelUp: 1,
  },
  talas: {
    drop: 1,
  },
  roncevauxPass: {
    levelUp: 3,
  },
  hattin: {
    drop: 2,
    levelUp: 3,
  },
  arsuf: {
    drop: 1,
    levelUp: 1,
  },
  bouvines: {
    drop: 3,
    levelUp: 3,
  },
  mohi: {
    drop: 3,
    levelUp: 3,
  },
  ainJalut: {
    add: [
      {
        type: 'mongolHorseArchers',
        x: 12,
        y: 3,
        facing: 6,
        level: 1,
      },
      {
        type: 'mongolHorseArchers',
        x: 13,
        y: 5,
        facing: 6,
        level: 1,
      },
      {
        type: 'medievalLightCavalry',
        x: 13,
        y: 1,
        facing: 6,
        level: 2,
      },
    ],
  },
  stirlingBridge: {
    drop: 1,
    levelUp: 1,
  },
  crecy: {
    drop: 2,
    levelUp: 2,
  },
  poitiers: {
    drop: 2,
    levelUp: 2,
  },
  grunwald: {
    drop: 1,
  },
  agincourt: {
    drop: 1,
    levelUp: 2,
  },
  lasNavasTolosa: {
    drop: 2,
    levelUp: 2,
  },
  battleIce: {
    drop: 1,
  },
  kulikovo: {
    add: [
      {
        type: 'mongolHorseArchers',
        x: 12,
        y: 2,
        facing: 6,
        level: 3,
      },
      {
        type: 'mongolHorseArchers',
        x: 12,
        y: 7,
        facing: 6,
        level: 3,
      },
    ],
    levelUp: 2,
  },
  aljubarrota: {
    drop: 2,
  },
  nicopolis: {
    drop: 3,
    levelUp: 3,
  },
  morat: {
    drop: 1,
  },
  fornovo: {
    drop: 2,
    levelUp: 2,
  },
  cerignola: {
    drop: 2,
    levelUp: 2,
  },
  ravenna: {
    drop: 3,
    levelUp: 3,
  },
  otumba: {
    drop: 2,
    levelUp: 2,
  },
  pavia: {
    drop: 2,
    levelUp: 3,
  },
  mohacs: {
    drop: 2,
  },
  panipat: {
    drop: 3,
    levelUp: 3,
  },
  sekigahara: {
    levelUp: 3,
  },
  khanwa: {
    drop: 2,
    levelUp: 2,
  },
  cajamarca: {
    add: [
      {
        type: 'explorationMenAtArms',
        x: 14,
        y: 3,
        facing: 6,
        level: 2,
      },
    ],
    levelUp: 2,
  },
  ceresole: {
    drop: 2,
  },
  okehazama: {
    add: [
      {
        type: 'samurai',
        x: 13,
        y: 5,
        facing: 6,
        level: 2,
      },
    ],
    levelUp: 2,
  },
  kawanakajima: {
    add: [
      {
        type: 'samurai',
        x: 11,
        y: 4,
        facing: 6,
        level: 3,
      },
    ],
    levelUp: 2,
  },
  alcacerQuibir: {
    levelUp: 3,
  },
};

/** The battle with its real-time army. */
export function withRtArmy(b: CampaignBattle): CampaignBattle {
  const a = RT_ARMY[b.id];
  if (!a) return b;
  let enemy = [...b.enemy];
  for (let k = 0; k < (a.drop ?? 0); k++) {
    const i = enemy.map((e) => !e.general).lastIndexOf(true);
    if (i < 0 || enemy.length <= 1) break;
    enemy.splice(i, 1);
  }
  enemy = [...enemy, ...(a.add ?? [])];
  if (a.levelUp)
    enemy = enemy.map((e) => ({ ...e, level: Math.min(5, (e.level ?? 1) + a.levelUp!) }));
  return { ...b, enemy };
}
