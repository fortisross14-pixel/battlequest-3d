/**
 * Sizes each battle's real-time enemy army (no hidden multipliers): adds copies of the
 * enemy's own troops, or leaves its last units at home, until the player stand-in's win
 * rate (starter army) is near the battle's target (scripts/balance/rt-tune-targets.ts).
 * Writes src/content/campaign/rtArmies.ts.
 * Usage: npx tsx scripts/balance/rt-armies.ts [seeds=12]
 */
import { writeFileSync } from 'node:fs';
import { inBounds, isPassable, mapFromRows } from '../../src/core/map';
import { eraUnitType } from '../../src/content/eraUnits';
import { CAMPAIGN } from '../../src/content/campaign/battles';
import { RT_TUNING, type RtTuning } from '../../src/content/campaign/rtBalance';
import type { CampaignBattle, EnemyUnit } from '../../src/content/campaign/types';
import { RT_ARMY, withRtArmy } from '../../src/content/campaign/rtArmies';
import { play } from './rt-campaign';
import { targetWin } from './rt-tune-targets';

const MAX_ADD = 8;

/** Breakpoints only: the enemy power multiplier is gone. */
const RULES: Record<string, RtTuning> = RT_TUNING;

function extras(b: CampaignBattle, n: number): EnemyUnit[] {
  const map = mapFromRows(b.terrain, b.elevation);
  const taken = b.enemy.map((e) => ({ x: e.x, y: e.y }));
  const src = [...b.enemy].sort((p, q) => eraUnitType(q.type).stats.cost - eraUnitType(p.type).stats.cost);
  const out: EnemyUnit[] = [];
  const offsets = [[1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [2, 0], [0, 2], [0, -2], [2, 1], [2, -1], [-1, 0], [1, 2], [1, -2], [3, 0]];
  for (let i = 0; i < n; i++) {
    const e = src[i % src.length]!;
    for (const [dx, dy] of offsets) {
      const p = { x: e.x + dx!, y: e.y + dy! };
      if (!inBounds(map, p) || !isPassable(map, p)) continue;
      if (b.deployment[p.y]?.[p.x] === 'D') continue;
      if (taken.some((t) => t.x === p.x && t.y === p.y)) continue;
      taken.push(p);
      out.push({ type: e.type, x: p.x, y: p.y, facing: e.facing, ...(e.level ? { level: e.level } : {}) });
      break;
    }
  }
  return out;
}

interface Step {
  k: number;
  lv: number;
}

/** Applies a step the same way the game does (rtArmies.ts withRtArmy). */
function entry(b: CampaignBattle, st: Step): { add?: EnemyUnit[]; drop?: number; levelUp?: number } {
  const e: { add?: EnemyUnit[]; drop?: number; levelUp?: number } = {};
  if (st.k > 0) e.add = extras(b, st.k);
  if (st.k < 0) e.drop = -st.k;
  if (st.lv) e.levelUp = st.lv;
  return e;
}

function variant(b: CampaignBattle, st: Step): CampaignBattle {
  RT_ARMY[b.id] = entry(b, st);
  return withRtArmy(b);
}

function win(b: CampaignBattle, seeds: number): number {
  let w = 0;
  for (let i = 0; i < seeds; i++) if (play(b, b.testArmy, 1000 + i * 7919, RULES).outcome.won) w++;
  return w / seeds;
}

const seeds = Number(process.argv[2] ?? 12);
const table: Record<string, { add?: EnemyUnit[]; drop?: number; levelUp?: number }> = {};
const lines: string[] = [];
const base: CampaignBattle[] = CAMPAIGN.map((b) => ({ ...b, enemy: [...b.enemy] }));
for (const id of Object.keys(RT_ARMY)) delete RT_ARMY[id];
for (const b of base) {
  // The tutorials keep their designed armies (GAME_DESIGN 7.4).
  if (b.id === 'megiddo' || b.id === 'kadesh') continue;
  const target = targetWin(b);
  const n = b.enemy.filter((e) => !e.general).length;
  // Every step, ordered by a rough strength estimate (a level is +5% to the main stats).
  const steps: { st: Step; power: number }[] = [];
  for (let k = -(n - 1); k <= MAX_ADD; k++)
    for (let lv = 0; lv <= 4; lv++) steps.push({ st: { k, lv }, power: ((n + k) / n) * (1 + 0.05 * lv) ** 2 });
  steps.sort((p, q) => p.power - q.power || p.st.lv - q.st.lv);
  const tried = new Map<number, number>();
  const at = (i: number) => {
    if (!tried.has(i)) tried.set(i, win(variant(b, steps[i]!.st), seeds));
    return tried.get(i)!;
  };
  // Win rate falls as the army grows: bisect over the ordered steps.
  let lo = 0;
  let hi = steps.length - 1;
  const zero = steps.findIndex((x) => x.st.k === 0 && x.st.lv === 0);
  at(zero);
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (at(mid) > target) lo = mid;
    else hi = mid;
  }
  at(lo);
  at(hi);
  let best = zero;
  for (const [i, w] of tried) if (Math.abs(w - target) < Math.abs(tried.get(best)! - target) - 1e-9) best = i;
  const st = steps[best]!.st;
  if (st.k || st.lv) table[b.id] = entry(b, st);
  RT_ARMY[b.id] = table[b.id] ?? {};
  const line = `${b.id.padEnd(17)} target ${Math.round(target * 100)}%  as written ${Math.round(at(zero) * 100)}%  →  ${st.k >= 0 ? '+' : ''}${st.k} units, +${st.lv} levels: ${Math.round(tried.get(best)! * 100)}%`;
  lines.push(line);
  console.log(line);
}
const body = JSON.stringify(table, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'");
const file = `import type { CampaignBattle, EnemyUnit } from './types';

/**
 * BattleQuest 3D enemy armies (2026-11-29). The real-time battles used to boost the enemy's
 * numbers with a hidden multiplier; now each battle's difficulty comes from the troops it
 * actually fields. \`add\` lists extra enemy units beyond the battle's own list, \`drop\` how
 * many of its last units stay home, \`levelUp\` raises every enemy unit's level. Written
 * by scripts/balance/rt-armies.ts; edit freely.
 */
export const RT_ARMY: Record<string, { add?: EnemyUnit[]; drop?: number; levelUp?: number }> = ${body};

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
  if (a.levelUp) enemy = enemy.map((e) => ({ ...e, level: Math.min(5, (e.level ?? 1) + a.levelUp!) }));
  return { ...b, enemy };
}
`;
writeFileSync('src/content/campaign/rtArmies.ts', file);
writeFileSync(process.argv[3] ?? '/dev/null', lines.join('\n') + '\n');
