/**
 * BattleQuest 3D campaign balance: every campaign battle played headless in real time, with
 * an AI stand-in for the player, N seeds each, for two armies:
 * - starter: the battle's testArmy (what a player likely owns by then);
 * - packs: the same army after some packs (troops +2 levels, general +3 ranks).
 * Usage: npx tsx scripts/balance/rt-campaign.ts [seeds=12] [battleIds,...] [--json out.json]
 */
import { writeFileSync } from 'node:fs';
import { CAMPAIGN, BATTLE_BY_ID } from '../../src/content/campaign/battles';
import { BATTLE_CONDITIONS } from '../../src/content/campaign/conditions';
import { addReinforcements, buildScenario } from '../../src/content/campaign/build';
import type { ArmyChoice, CampaignBattle } from '../../src/content/campaign/types';
import { applyRtTuning, RT_TUNING, type RtTuning } from '../../src/content/campaign/rtBalance';
import { evaluate } from '../../src/meta/rewards';
import { RtAi } from '../../src/rt/ai';
import { LegacyAi } from './legacyAi';
import { RT } from '../../src/rt/config';
import { toBattleState } from '../../src/rt/convert';
import { createRtBattle, step } from '../../src/rt/sim';

export interface Row {
  id: string;
  age: number;
  optional: boolean;
  army: 'starter' | 'packs';
  n: number;
  win: number;
  star1: number;
  star2: number;
  star3: number;
  avgSeconds: number;
  avgLost: number;
}

export function packs(a: ArmyChoice): ArmyChoice {
  return {
    units: a.units.map((u) => ({ ...u, level: Math.min(5, (u.level ?? 1) + 2) })),
    general: a.general ? { ...a.general, rank: Math.min(10, a.general.rank + 3) } : undefined,
  };
}

/**
 * One headless battle. The player's side is always the frozen old AI (a fixed stand-in for
 * a person); the enemy is the game's AI (`new`) or, for comparisons, the old one.
 */
export function play(
  b: CampaignBattle,
  army: ArmyChoice,
  seed: number,
  tuning: Record<string, RtTuning> = RT_TUNING,
  enemyAi: 'new' | 'legacy' = 'new',
) {
  const sc = buildScenario(b, army, seed);
  applyRtTuning(b, sc, tuning);
  const arrivals = Object.fromEntries(
    Object.entries(addReinforcements(b, sc)).map(([id, t]) => [id, (t - 1) * RT.clockTurnSeconds]),
  );
  const s = createRtBattle(sc, { conditions: BATTLE_CONDITIONS[b.id], arrivals });
  const Enemy = enemyAi === 'new' ? RtAi : LegacyAi;
  const red = new Enemy('red', { posture: b.posture, attackTurn: b.attackTurn });
  const blue = new LegacyAi('blue', {
    posture: b.testPosture ?? (b.holdOut ? 'defensive' : 'aggressive'),
    huntGeneral: b.bonus.kind === 'enemyGeneralLost',
  });
  while (!s.result) {
    red.update(s);
    blue.update(s);
    step(s);
  }
  return { outcome: evaluate(b, toBattleState(s)), seconds: s.time };
}

export function measure(b: CampaignBattle, kind: 'starter' | 'packs', seeds: number, tuning: Record<string, RtTuning> = RT_TUNING): Row {
  const army = kind === 'packs' ? packs(b.testArmy) : b.testArmy;
  let win = 0;
  const stars = [0, 0, 0, 0];
  let secs = 0;
  let lost = 0;
  for (let i = 0; i < seeds; i++) {
    const r = play(b, army, 1000 + i * 7919, tuning);
    if (r.outcome.won) win++;
    stars[r.outcome.stars]!++;
    secs += r.seconds;
    lost += r.outcome.lostFraction;
  }
  const pct = (k: number) => Math.round((100 * k) / seeds);
  return {
    id: b.id,
    age: b.age,
    optional: !!b.branchesFrom,
    army: kind,
    n: seeds,
    win: pct(win),
    star1: pct(stars[1]! + stars[2]! + stars[3]!),
    star2: pct(stars[2]! + stars[3]!),
    star3: pct(stars[3]!),
    avgSeconds: Math.round(secs / seeds),
    avgLost: Math.round((100 * lost) / seeds),
  };
}

const args = process.argv.slice(2);
if (args.length >= 0 && import.meta.url === `file://${process.argv[1]}`) {
  const seeds = Number(args[0] ?? 12);
  const ids = args[1] && !args[1].startsWith('--') ? args[1].split(',') : null;
  const out = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
  const battles = ids ? ids.map((id) => BATTLE_BY_ID[id]!) : CAMPAIGN;
  const rows: Row[] = [];
  for (const b of battles) {
    for (const kind of ['starter', 'packs'] as const) {
      const r = measure(b, kind, seeds);
      rows.push(r);
      console.log(
        `${b.id.padEnd(16)} ${kind.padEnd(7)} win ${String(r.win).padStart(3)}%  ★ ${String(r.star1).padStart(3)}  ★★ ${String(r.star2).padStart(3)}  ★★★ ${String(r.star3).padStart(3)}  ${Math.floor(r.avgSeconds / 60)}m${String(r.avgSeconds % 60).padStart(2, '0')}  lost ${r.avgLost}%`,
      );
    }
  }
  if (out) writeFileSync(out, JSON.stringify(rows, null, 2));
}
