import { RULES } from '../core/config';
import { cellAt, connects, cutsCorner, isPassable } from '../core/map';
import type { BattleMap, Dir, TerrainType, UnitType } from '../core/types';
import { RT } from './config';
import type { P2 } from './types';

/** Terrain and pathfinding on the continuous battlefield (cell coordinates). */

export function cellOf(p: P2): { x: number; y: number } {
  return { x: Math.floor(p.x), y: Math.floor(p.y) };
}

export function terrainAt(map: BattleMap, p: P2): TerrainType {
  return cellAt(map, cellOf(p))?.terrain ?? 'open';
}

export function elevationAt(map: BattleMap, p: P2): number {
  return cellAt(map, cellOf(p))?.elevation ?? 0;
}

export function onRoad(map: BattleMap, cx: number, cy: number): boolean {
  return !!map.roads?.[cy * map.width + cx];
}

/** Whether this unit type can stand in that cell (chariots keep out of woods unless on a road). */
export function canEnter(map: BattleMap, t: UnitType, cx: number, cy: number): boolean {
  const c = cellAt(map, { x: cx, y: cy });
  if (!c) return false;
  if (!Number.isFinite(RULES.terrain[c.terrain].moveCost)) return false;
  if (c.terrain === 'forest' && t.tags.includes('RoughTerrainVeryBad') && !onRoad(map, cx, cy)) return false;
  return true;
}

/** Speed multiplier for a unit type on a terrain (1 = open ground), roads included. */
export function terrainSpeed(t: UnitType, terrain: TerrainType, road = false): number {
  const M = RT.movement;
  if (!Number.isFinite(RULES.terrain[terrain].moveCost)) return 0;
  if (road && terrain !== 'ford' && terrain !== 'bridge') return M.roadSpeed[t.category];
  let v: number = M.terrainSpeed[t.category][terrain];
  const roughish = terrain === 'rough' || terrain === 'forest';
  if (roughish && (t.tags.includes('RoughTerrainOK') || (t.light && t.category === 'infantry')))
    v = Math.max(v, M.lightRoughSpeed);
  if (roughish && t.tags.includes('RoughTerrainBad')) v *= M.roughTerrainBadSpeed;
  return v;
}

/** Path cost multiplier of a cell for a unit type (the inverse of its speed there). */
export function cellCost(map: BattleMap, t: UnitType, cx: number, cy: number): number {
  const c = cellAt(map, { x: cx, y: cy });
  if (!c) return Infinity;
  const v = terrainSpeed(t, c.terrain, onRoad(map, cx, cy));
  return v > 0 ? 1 / v : Infinity;
}

/** Speed multiplier where a unit stands. */
export function speedAt(map: BattleMap, t: UnitType, p: P2): number {
  const c = cellOf(p);
  const cell = cellAt(map, c);
  if (!cell) return 1;
  return terrainSpeed(t, cell.terrain, onRoad(map, c.x, c.y));
}

const DIRS: [number, number, Dir][] = [
  [0, -1, 0],
  [1, -1, 1],
  [1, 0, 2],
  [1, 1, 3],
  [0, 1, 4],
  [-1, 1, 5],
  [-1, 0, 6],
  [-1, -1, 7],
];

function nearestEnterable(map: BattleMap, t: UnitType, cx: number, cy: number) {
  if (canEnter(map, t, cx, cy)) return { x: cx, y: cy };
  for (let r = 1; r < 6; r++) {
    let best: { x: number; y: number; d: number } | null = null;
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (!canEnter(map, t, cx + dx, cy + dy)) continue;
        const d = dx * dx + dy * dy;
        if (!best || d < best.d) best = { x: cx + dx, y: cy + dy, d };
      }
    if (best) return { x: best.x, y: best.y };
  }
  return null;
}

/** A* over cells (8 directions, bridges only along their axis), then smoothed. */
export function findPath(map: BattleMap, t: UnitType, from: P2, to: P2): P2[] {
  const s = cellOf(from);
  const goalCell = nearestEnterable(map, t, Math.floor(to.x), Math.floor(to.y));
  if (!goalCell) return [];
  const goal: P2 =
    goalCell.x === Math.floor(to.x) && goalCell.y === Math.floor(to.y)
      ? to
      : { x: goalCell.x + 0.5, y: goalCell.y + 0.5 };
  if (!canEnter(map, t, s.x, s.y)) return [goal];
  if (s.x === goalCell.x && s.y === goalCell.y) return [goal];
  const W = map.width;
  const N = W * map.height;
  const g = new Float64Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const open: number[] = [];
  const startI = s.y * W + s.x;
  const goalI = goalCell.y * W + goalCell.x;
  g[startI] = 0;
  open.push(startI);
  const h = (i: number) => {
    const x = i % W;
    const y = (i - x) / W;
    const dx = Math.abs(x - goalCell.x);
    const dy = Math.abs(y - goalCell.y);
    // Scaled by the cheapest step (a road) so the search still finds the quickest route.
    return (Math.max(dx, dy) + 0.414 * Math.min(dx, dy)) / RT.movement.roadSpeed[t.category];
  };
  while (open.length) {
    let bi = 0;
    let bf = Infinity;
    for (let k = 0; k < open.length; k++) {
      const f = g[open[k]!]! + h(open[k]!);
      if (f < bf) {
        bf = f;
        bi = k;
      }
    }
    const cur = open.splice(bi, 1)[0]!;
    if (cur === goalI) break;
    closed[cur] = 1;
    const cx = cur % W;
    const cy = (cur - cx) / W;
    for (const [dx, dy, d] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!canEnter(map, t, nx, ny)) continue;
      const pos = { x: cx, y: cy };
      if (!connects(map, pos, d) || cutsCorner(map, pos, d)) continue;
      if (dx !== 0 && dy !== 0) {
        if (!canEnter(map, t, cx + dx, cy) || !canEnter(map, t, cx, cy + dy)) continue;
      }
      const ni = ny * W + nx;
      if (closed[ni]) continue;
      const terr = cellAt(map, { x: nx, y: ny })!;
      const climb = terr.elevation > (cellAt(map, pos)?.elevation ?? 0) ? 1.3 : 1;
      const cost = (dx && dy ? 1.414 : 1) * cellCost(map, t, nx, ny) * climb;
      const ng = g[cur]! + cost;
      if (ng < g[ni]!) {
        g[ni] = ng;
        came[ni] = cur;
        if (!open.includes(ni)) open.push(ni);
      }
    }
  }
  if (came[goalI] === -1) return [];
  const cells: number[] = [];
  for (let i = goalI; i !== -1; i = came[i]!) cells.push(i);
  cells.reverse();
  const pts: P2[] = cells.map((i) => ({ x: (i % W) + 0.5, y: Math.floor(i / W) + 0.5 }));
  pts[0] = { x: from.x, y: from.y };
  pts[pts.length - 1] = goal;
  return smooth(map, t, pts).slice(1);
}

function maxCostAlong(map: BattleMap, t: UnitType, pts: P2[]): number {
  let m = 0;
  for (const p of pts) m = Math.max(m, cellCost(map, t, Math.floor(p.x), Math.floor(p.y)));
  return m;
}

/** True if walking straight from a to b stays on enterable cells no worse than `limit`. */
export function clearLine(map: BattleMap, t: UnitType, a: P2, b: P2, limit = Infinity): boolean {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.max(1, Math.ceil(d / 0.2));
  let prev = cellOf(a);
  for (let i = 1; i <= n; i++) {
    const p = { x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n };
    const c = cellOf(p);
    if (!canEnter(map, t, c.x, c.y)) return false;
    if (cellCost(map, t, c.x, c.y) > limit + 1e-9) return false;
    if (c.x !== prev.x || c.y !== prev.y) {
      // Bridges connect only along their axis; diagonal cell changes must not cut corners.
      const dx = Math.sign(c.x - prev.x);
      const dy = Math.sign(c.y - prev.y);
      const d = DIRS.find(([x, y]) => x === dx && y === dy)?.[2];
      if (d === undefined || !connects(map, prev, d) || cutsCorner(map, prev, d)) return false;
      if (dx && dy && (!isPassable(map, { x: c.x, y: prev.y }) || !isPassable(map, { x: prev.x, y: c.y })))
        return false;
      prev = c;
    }
  }
  return true;
}

function smooth(map: BattleMap, t: UnitType, pts: P2[]): P2[] {
  if (pts.length <= 2) return pts;
  const out: P2[] = [pts[0]!];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    for (; j > i + 1; j--) {
      const limit = maxCostAlong(map, t, pts.slice(i, j + 1));
      if (clearLine(map, t, pts[i]!, pts[j]!, limit)) break;
    }
    out.push(pts[j]!);
    i = j;
  }
  return out;
}
