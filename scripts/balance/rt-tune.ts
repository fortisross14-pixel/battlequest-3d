/**
 * BattleQuest 3D difficulty tuner: for each battle, finds the enemy power that brings the
 * stand-in's win rate (starter army) to the battle's target, by bisection on fixed seeds.
 * Targets: tutorials 90% / 80%; main battles of an age fall from 80% to 40% in campaign
 * order; optional battles 55%.
 * Enemy power is capped at 2.2 (floor 0.55); past either end the break points take over.
 * Usage: npx tsx scripts/balance/rt-tune.ts [seeds=12] [ids,...] --json out.json
 */
import { writeFileSync } from 'node:fs';
import { AGES } from '../../src/content/campaign/ages';
import { BATTLE_BY_ID, CAMPAIGN } from '../../src/content/campaign/battles';
import type { CampaignBattle } from '../../src/content/campaign/types';
import type { RtTuning } from '../../src/content/campaign/rtBalance';
import { play } from './rt-campaign';

export function targetWin(b: CampaignBattle): number {
  if (b.id === 'megiddo') return 0.9;
  if (b.id === 'kadesh') return 0.8;
  const age = AGES.find((a) => a.id === b.age)!;
  if (b.branchesFrom || !age.battles.includes(b.id)) return 0.55;
  const i = age.battles.indexOf(b.id);
  const n = age.battles.length;
  return 0.8 - (0.4 * i) / Math.max(1, n - 1);
}

const CAP = 2.2;

function winRate(b: CampaignBattle, power: number, seeds: number, extra: RtTuning = {}): number {
  let w = 0;
  for (let i = 0; i < seeds; i++) if (play(b, b.testArmy, 1000 + i * 7919, { [b.id]: { enemyPower: power, ...extra } }).outcome.won) w++;
  return w / seeds;
}

const args = process.argv.slice(2);
const seeds = Number(args[0] ?? 12);
const ids = args[1] && !args[1].startsWith('--') ? args[1].split(',') : CAMPAIGN.map((b) => b.id);
const out = args.includes('--json') ? args[args.indexOf('--json') + 1]! : null;
const result: Record<string, { power: number; win: number; target: number } & RtTuning> = {};
for (const id of ids) {
  const b = BATTLE_BY_ID[id]!;
  const target = targetWin(b);
  // Win rate falls as power rises: bisect on log(power) in [0.55, 7].
  let lo = Math.log(0.55);
  let hi = Math.log(CAP);
  let best = { power: 1, win: winRate(b, 1, seeds) };
  for (let k = 0; k < 7; k++) {
    const mid = (lo + hi) / 2;
    const p = Math.exp(mid);
    const w = winRate(b, p, seeds);
    if (Math.abs(w - target) < Math.abs(best.win - target)) best = { power: p, win: w };
    if (w > target) lo = mid;
    else hi = mid;
  }
  let extra: RtTuning = {};
  // Still too easy at the cap: the break points take over.
  if (best.win > target + 0.1) {
    const tries: RtTuning[] = b.holdOut
      ? [{ playerBreakpoint: 0.4 }, { playerBreakpoint: 0.3 }, { playerBreakpoint: 0.2 }]
      : [{ enemyBreakpoint: 0.6 }, { enemyBreakpoint: 0.7 }, { enemyBreakpoint: 0.8 }];
    for (const t of tries) {
      const w = winRate(b, CAP, seeds, t);
      if (Math.abs(w - target) < Math.abs(best.win - target)) {
        best = { power: CAP, win: w };
        extra = t;
      }
    }
  }
  // Still too hard at the floor: the enemy breaks sooner (hold-outs: you hold longer).
  if (best.win < target - 0.15) {
    const floor = Math.exp(lo);
    const tries: RtTuning[] = b.holdOut
      ? [{ playerBreakpoint: 0.6 }, { playerBreakpoint: 0.7 }, { playerBreakpoint: 0.8 }]
      : [{ enemyBreakpoint: 0.4 }, { enemyBreakpoint: 0.33 }, { enemyBreakpoint: 0.25 }];
    for (const t of tries) {
      const w = winRate(b, Math.min(best.power, floor), seeds, t);
      if (Math.abs(w - target) < Math.abs(best.win - target)) {
        best = { power: Math.min(best.power, floor), win: w };
        extra = t;
      }
    }
  }
  result[id] = { power: Math.round(best.power * 100) / 100, win: best.win, target, ...extra };
  console.log(`${id.padEnd(16)} target ${Math.round(target * 100)}%  power ${result[id]!.power} ${JSON.stringify(extra)} win ${Math.round(best.win * 100)}%`);
}
if (out) writeFileSync(out, JSON.stringify(result, null, 2));
