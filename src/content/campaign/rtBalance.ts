import type { Scenario } from '../../core/state';
import type { CampaignBattle } from './types';

/**
 * Real-time battle rules per battle (BattleQuest 3D). There is no hidden strength boost any
 * more (2026-11-29): difficulty comes from the troops each battle fields (rtArmies.ts) and
 * the enemy AI. What is left are break points:
 * - enemyBreakpoint: replaces the share of its army the enemy must lose to break.
 */
export interface RtTuning {
  enemyBreakpoint?: number;
  /** Hold-out battles: the share of your army you can lose before it breaks. */
  playerBreakpoint?: number;
}

export const RT_TUNING: Record<string, RtTuning> = {
  leuctra: { enemyBreakpoint: 0.8 },
  granicus: { enemyBreakpoint: 0.8 },
  delium: { playerBreakpoint: 0.3 },
  jaxartes: { enemyBreakpoint: 0.8 },
  ravenna: { enemyBreakpoint: 0.25 },
  legnano: { playerBreakpoint: 0.3 },
  tours: { enemyBreakpoint: 0.25 },
  ascalon: { enemyBreakpoint: 0.7 },
};

export function applyRtTuning(
  b: Pick<CampaignBattle, 'id'>,
  sc: Scenario,
  table = RT_TUNING,
): void {
  const t = table[b.id];
  if (!t) return;
  if (t.enemyBreakpoint !== undefined) sc.sides.red.breakpoint = t.enemyBreakpoint;
  if (t.playerBreakpoint !== undefined) sc.sides.blue.breakpoint = t.playerBreakpoint;
}
