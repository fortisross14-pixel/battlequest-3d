import type { Scenario } from '../../core/state';
import type { CampaignBattle } from './types';

/**
 * Real-time difficulty per battle (BattleQuest 3D balance pass). The turn-based battle data
 * stays as it is; these numbers make the same armies right for real time. Measured and set
 * with scripts/balance/rt-tune.ts (report: docs/balance/).
 * - enemyPower: multiplies the enemy's melee, impact, ranged and armor (1 = as in the data).
 * - enemyBreakpoint: replaces the share of its army the enemy must lose to break.
 * Power is capped at 2.2 (stronger reads as absurd); past it the break points do the work.
 */
export interface RtTuning {
  enemyPower?: number;
  enemyBreakpoint?: number;
  /** Hold-out battles: the share of your army you can lose before it breaks. */
  playerBreakpoint?: number;
}

export const RT_TUNING: Record<string, RtTuning> = {
  // Tutorials: still almost impossible to lose, but ★★★ (win within 2:00) takes good play:
  // the stand-in earns it about 45% of the time at Megiddo, 40% at Kadesh (owner 2026-11-28).
  megiddo: { enemyPower: 1.2 },
  kadesh: { enemyPower: 2 },
  qarqar: { enemyPower: 1.93 },
  marathon: { enemyPower: 2.2 },
  thermopylae: { enemyPower: 1.56 },
  plataea: { enemyPower: 1.49 },
  leuctra: { enemyPower: 2.2, enemyBreakpoint: 0.8 },
  chaeronea: { enemyPower: 1.1 },
  granicus: { enemyPower: 2.2, enemyBreakpoint: 0.8 },
  issus: { enemyPower: 1.66 },
  gaugamela: { enemyPower: 1.85 },
  hydaspes: { enemyPower: 2.02 },
  delium: { enemyPower: 2.2, playerBreakpoint: 0.3 },
  mantinea418: { enemyPower: 2 },
  cunaxa: { enemyPower: 1.43 },
  coronea: { enemyPower: 1.46 },
  mantinea362: { enemyPower: 1.43 },
  persianGate: { enemyPower: 1.31 },
  jaxartes: { enemyPower: 2.2, enemyBreakpoint: 0.8 },
  heraclea: { enemyPower: 2.2 },
  trebia: { enemyPower: 0.94 },
  lakeTrasimene: { enemyPower: 0.57 },
  cannae: { enemyPower: 1.04 },
  zama: { enemyPower: 1.4 },
  cynoscephalae: { enemyPower: 1.56 },
  pydna: { enemyPower: 0.6 },
  carrhae: { enemyPower: 1.11 },
  alesia: { enemyPower: 1.62 },
  pharsalus: { enemyPower: 1.31 },
  teutoburgForest: { enemyPower: 2.15 },
  adrianople: { enemyPower: 1.27 },
  bagradas: { enemyPower: 1.15 },
  metaurus: { enemyPower: 0.96 },
  bibracte: { enemyPower: 1.34 },
  edessa: { enemyPower: 0.64 },
  argentoratum: { enemyPower: 1.08 },
  // ---------- Ages 3–5 (balance pass 2) ----------
  catalaunianPlains: { enemyPower: 2.15 },
  lechfeld: { enemyPower: 1.27 },
  dorylaeum: { enemyPower: 1.81 },
  talas: { enemyPower: 1.12 },
  hattin: { enemyPower: 0.78 },
  ainJalut: { enemyPower: 2.2 },
  poitiers: { enemyPower: 0.57 },
  battleIce: { enemyPower: 0.68 },
  ankara: { enemyPower: 1.59 },
  ravenna: { enemyPower: 0.55, enemyBreakpoint: 0.25 },
  mohacs: { enemyPower: 0.92 },
  khanwa: { enemyPower: 1.2 },
  kawanakajima: { enemyPower: 2.15 },
  taginae: { enemyPower: 1.61 },
  stamfordBridge: { enemyPower: 1.08 },
  legnano: { enemyPower: 2.2, playerBreakpoint: 0.3 },
  roncevauxPass: { enemyPower: 1.44 },
  arsuf: { enemyPower: 1.01 },
  stirlingBridge: { enemyPower: 0.94 },
  kulikovo: { enemyPower: 1.73 },
  morat: { enemyPower: 0.89 },
  marignano: { enemyPower: 1.54 },
  panipat: { enemyPower: 0.67 },
  cajamarca: { enemyPower: 2.02 },
  alcacerQuibir: { enemyPower: 1.17 },
  yarmouk: { enemyPower: 0.73 },
  hastings: { enemyPower: 0.56 },
  dara: { enemyPower: 1.17 },
  clontarf: { enemyPower: 1.2 },
  bouvines: { enemyPower: 0.56 },
  bannockburn: { enemyPower: 1.56 },
  agincourt: { enemyPower: 0.73 },
  aljubarrota: { enemyPower: 0.71 },
  otumba: { enemyPower: 0.58 },
  nagashino: { enemyPower: 0.98 },
  ceresole: { enemyPower: 0.79 },
  tours: { enemyPower: 0.55, enemyBreakpoint: 0.25 },
  manzikert: { enemyPower: 0.74 },
  alQadisiyyah: { enemyPower: 1.15 },
  ascalon: { enemyPower: 2.2, enemyBreakpoint: 0.7 },
  mohi: { enemyPower: 0.65 },
  crecy: { enemyPower: 0.71 },
  lasNavasTolosa: { enemyPower: 0.65 },
  nicopolis: { enemyPower: 0.67 },
  cerignola: { enemyPower: 0.67 },
  pavia: { enemyPower: 0.78 },
  sekigahara: { enemyPower: 1.61 },
  okehazama: { enemyPower: 2.02 },
};

export function applyRtTuning(b: Pick<CampaignBattle, 'id'>, sc: Scenario, table = RT_TUNING): void {
  const t = table[b.id];
  if (!t) return;
  if (t.enemyPower && t.enemyPower !== 1) {
    for (const u of sc.units) {
      if (u.side !== 'red') continue;
      const stats = { ...u.type.stats };
      for (const k of ['melee', 'impact', 'ranged', 'armor'] as const) stats[k] *= t.enemyPower;
      u.type = { ...u.type, stats };
    }
  }
  if (t.enemyBreakpoint !== undefined) sc.sides.red.breakpoint = t.enemyBreakpoint;
  if (t.playerBreakpoint !== undefined) sc.sides.blue.breakpoint = t.playerBreakpoint;
}
