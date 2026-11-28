import { RULES } from '../../core/config';
import { RT } from '../../rt/config';
import { onRoad } from '../../rt/terrain';
import type { P2, RtState } from '../../rt/types';
import { TERRAIN_TEXT } from '../../ui/hud';

/**
 * What a piece of ground does, read from the live rules (Wave A terrain inspection): speed
 * for foot and horse, cover, sight, footing and the hill bonus. Nothing here is invented:
 * every number comes from RULES or RT.
 */
export function terrainInfo(s: RtState, p: P2): { name: string; lines: string[] } | null {
  const x = Math.floor(p.x);
  const y = Math.floor(p.y);
  const m = s.map;
  if (x < 0 || y < 0 || x >= m.width || y >= m.height) return null;
  const cell = m.cells[y * m.width + x]!;
  const t = cell.terrain;
  const r = RULES.terrain[t];
  const sp = RT.movement.terrainSpeed;
  const road = onRoad(m, x, y) && t !== 'ford' && t !== 'bridge';
  const pct = (v: number) => `×${+v.toFixed(2)}`;
  const lines: string[] = [];
  if (!Number.isFinite(r.moveCost)) lines.push('Impassable: cross at a ford or bridge.');
  else if (road) lines.push(`Road: foot ${pct(RT.movement.roadSpeed.infantry)}, horse ${pct(RT.movement.roadSpeed.cavalry)}, chariots ${pct(RT.movement.roadSpeed.chariot)} speed`);
  else lines.push(`Speed: foot ${pct(sp.infantry[t])}, horse ${pct(sp.cavalry[t])}, chariots ${pct(sp.chariot[t])}`);
  if (r.cover) lines.push(`Cover: missiles hit ${pct(RULES.combat.coverVsRanged)}`);
  if (r.blocksLos) lines.push('Blocks sight: troops inside are hidden until close');
  if (r.countsAsDisrupted) lines.push('Troops here fight as Disrupted');
  if (r.defenderArmor !== 1) lines.push(`Defenders' armor ${pct(r.defenderArmor)}`);
  if (cell.elevation > 0) lines.push(`Hill (level ${cell.elevation}): troops fighting downhill ${pct(RULES.combat.uphill)}`);
  return { name: road ? `${TERRAIN_TEXT[t][0]} with a road` : TERRAIN_TEXT[t][0], lines };
}
