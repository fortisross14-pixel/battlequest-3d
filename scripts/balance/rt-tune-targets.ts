import { AGES } from '../../src/content/campaign/ages';
import type { CampaignBattle } from '../../src/content/campaign/types';

/** The player stand-in's target win rate: tutorials 90% / 80%; main battles of an age fall from 80% to 40% in campaign order; optional battles 55%. */
export function targetWin(b: CampaignBattle): number {
  if (b.id === 'megiddo') return 0.9;
  if (b.id === 'kadesh') return 0.8;
  const age = AGES.find((a) => a.id === b.age)!;
  if (b.branchesFrom || !age.battles.includes(b.id)) return 0.55;
  const i = age.battles.indexOf(b.id);
  const n = age.battles.length;
  return 0.8 - (0.4 * i) / Math.max(1, n - 1);
}

