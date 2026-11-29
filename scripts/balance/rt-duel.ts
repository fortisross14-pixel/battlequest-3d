/**
 * New enemy AI vs the old one (scripts/balance/legacyAi.ts).
 * 1. Mirror: equal armies (each battle's enemy army, both sides) on open ground, both
 *    aggressive; the new AI plays one side, the old AI the other, and they swap.
 * 2. Campaign: every battle with no enemy boost, the player's side played by the old AI;
 *    the enemy is the old AI, then the new one. The drop in the player's win rate is what
 *    the new AI is worth.
 * Usage: npx tsx scripts/balance/rt-duel.ts [seeds=8] [--json out.json]
 */
import { writeFileSync } from 'node:fs';
import { CAMPAIGN } from '../../src/content/campaign/battles';
import { eraUnitType } from '../../src/content/eraUnits';
import type { Scenario, ScenarioUnit } from '../../src/core/state';
import type { Side } from '../../src/core/types';
import { AI, AI_FEATURES, RtAi } from '../../src/rt/ai';
import { createRtBattle, step } from '../../src/rt/sim';
import type { RtState } from '../../src/rt/types';
import { LegacyAi } from './legacyAi';
import { play } from './rt-campaign';

type Brain = { update(s: RtState): void };

function mirror(types: { type: string; level?: number }[], seed: number, newSide: Side | null): Side | 'draw' {
  const w = Math.max(14, types.length * 1.6 + 4);
  const h = 14;
  const cells = Array.from({ length: Math.ceil(w) * h }, () => ({ terrain: 'open' as const, elevation: 0 }));
  const units: ScenarioUnit[] = [];
  types.forEach((t, i) => {
    const x = w / 2 + (i - (types.length - 1) / 2) * 1.5;
    units.push({ id: `b${i}`, type: eraUnitType(t.type, t.level), side: 'blue', x, y: 3, facing: 4 });
    units.push({ id: `r${i}`, type: eraUnitType(t.type, t.level), side: 'red', x, y: h - 3, facing: 0 });
  });
  const sc = {
    id: 'duel',
    name: 'Duel',
    map: { width: Math.ceil(w), height: h, cells },
    sides: { blue: { name: 'Blue', edge: 'north' }, red: { name: 'Red', edge: 'south' } },
    units,
    turnLimit: 20,
    firstSide: 'blue',
    seed,
  } as unknown as Scenario;
  const s = createRtBattle(sc);
  const mk = (side: Side): Brain =>
    side === newSide ? new RtAi(side, { posture: 'aggressive' }) : new LegacyAi(side, { posture: 'aggressive' });
  const red = mk('red');
  const blue = mk('blue');
  while (!s.result) {
    red.update(s);
    blue.update(s);
    step(s);
  }
  return s.result.winner ?? 'draw';
}

const args = process.argv.slice(2);
const seeds = Number(args[0] ?? 8);
const out = args.includes('--json') ? args[args.indexOf('--json') + 1]! : null;
const report: Record<string, unknown> = {};
// OFF=a,b switches new behaviours off; MIRROR_ONLY=1 skips the campaign part.
// SET=key=value,... overrides the AI's behaviour numbers.
for (const kv of (process.env.SET ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); (AI as Record<string, number>)[k!] = Number(v); }
for (const k of (process.env.OFF ?? '').split(',').filter(Boolean)) (AI_FEATURES as Record<string, boolean>)[k] = false;

let nw = 0, ow = 0, dr = 0, n = 0;
let base = 0, baseN = 0;
// 1. Mirror duels.
if (!process.env.CAMPAIGN_ONLY) {
for (const b of CAMPAIGN) {
  for (let i = 0; i < seeds; i++) {
    const seed = 500 + i * 131;
    const newSide: Side = i % 2 ? 'red' : 'blue';
    const r = mirror(b.enemy, seed, newSide);
    n++;
    if (r === 'draw') dr++;
    else if (r === newSide) nw++;
    else ow++;
    if (i < 2) {
      const r0 = mirror(b.enemy, seed, null);
      baseN++;
      if (r0 === 'blue') base++;
    }
  }
}
report.mirror = { games: n, newWins: nw, oldWins: ow, draws: dr, oldVsOldBlueWins: `${base}/${baseN}` };
}
if (!process.env.CAMPAIGN_ONLY) console.log(`Mirror: new AI won ${nw}, old AI won ${ow}, draws ${dr} of ${n} (${Math.round((100 * nw) / n)}% / ${Math.round((100 * ow) / n)}%)`);

// 2. Campaign battles, no boosts.
if (process.env.MIRROR_ONLY) process.exit(0);
const rows: { id: string; oldEnemy: number; newEnemy: number }[] = [];
for (const b of CAMPAIGN) {
  let wo = 0, wn = 0;
  for (let i = 0; i < seeds; i++) {
    const seed = 1000 + i * 7919;
    if (play(b, b.testArmy, seed, {}, 'legacy').outcome.won) wo++;
    if (play(b, b.testArmy, seed, {}, 'new').outcome.won) wn++;
  }
  const row = { id: b.id, oldEnemy: Math.round((100 * wo) / seeds), newEnemy: Math.round((100 * wn) / seeds) };
  rows.push(row);
  console.log(`${b.id.padEnd(16)} player wins vs old AI ${String(row.oldEnemy).padStart(3)}%   vs new AI ${String(row.newEnemy).padStart(3)}%`);
}
const avg = (k: 'oldEnemy' | 'newEnemy') => Math.round(rows.reduce((t, r) => t + r[k], 0) / rows.length);
console.log(`Average player win rate, no boosts: vs old AI ${avg('oldEnemy')}%, vs new AI ${avg('newEnemy')}%`);
report.campaign = rows;
if (out) writeFileSync(out, JSON.stringify(report, null, 2));
