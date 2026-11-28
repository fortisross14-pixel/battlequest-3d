import { cellAt, connects, cutsCorner } from '../core/map';
import type { BattleMap, Dir, TerrainType } from '../core/types';
import type { P2 } from './types';

/**
 * Roads (BattleQuest 3D): every bridge and ford gets a road out to the two map edges it
 * links, along the easiest ground; a map with no crossing gets one west–east road.
 * Deterministic, from the map alone, so battle data needs no road layer.
 */

const COST: Record<TerrainType, number> = {
  open: 1,
  rough: 2.5,
  forest: 4,
  ford: 1,
  bridge: 1,
  river: Infinity,
  marsh: 5,
  village: 1,
  fieldworks: 6,
};

const STEPS: [number, number, Dir][] = [
  [0, -1, 0],
  [1, 0, 2],
  [0, 1, 4],
  [-1, 0, 6],
  [1, -1, 1],
  [1, 1, 3],
  [-1, 1, 5],
  [-1, -1, 7],
];

function isWater(map: BattleMap, x: number, y: number): boolean {
  const c = cellAt(map, { x, y });
  return !!c && c.terrain === 'river';
}

/** Cheapest path from `from` to any cell where `goal` holds (Dijkstra over cells). */
function route(map: BattleMap, from: P2, goal: (x: number, y: number) => boolean, crossing: (x: number, y: number) => boolean): P2[] {
  const W = map.width;
  const N = W * map.height;
  const dist = new Float64Array(N).fill(Infinity);
  const prev = new Int32Array(N).fill(-1);
  const done = new Uint8Array(N);
  const start = from.y * W + from.x;
  dist[start] = 0;
  for (;;) {
    let cur = -1;
    let best = Infinity;
    for (let i = 0; i < N; i++)
      if (!done[i] && dist[i]! < best) {
        best = dist[i]!;
        cur = i;
      }
    if (cur < 0) return [];
    done[cur] = 1;
    const cx = cur % W;
    const cy = (cur - cx) / W;
    if (cur !== start && goal(cx, cy)) {
      const out: P2[] = [];
      for (let i = cur; i !== -1; i = prev[i]!) out.push({ x: i % W, y: Math.floor(i / W) });
      return out.reverse();
    }
    for (const [dx, dy, d] of STEPS) {
      const nx = cx + dx;
      const ny = cy + dy;
      const c = cellAt(map, { x: nx, y: ny });
      if (!c) continue;
      // Roads leave by their own crossing only: other fords and bridges are not on the way.
      if ((c.terrain === 'ford' || c.terrain === 'bridge') && !crossing(nx, ny)) continue;
      const step = COST[c.terrain];
      if (!Number.isFinite(step)) continue;
      if (!connects(map, { x: cx, y: cy }, d) || cutsCorner(map, { x: cx, y: cy }, d)) continue;
      if (dx && dy && (isWater(map, cx + dx, cy) || isWater(map, cx, cy + dy))) continue;
      const here = cellAt(map, { x: cx, y: cy })!;
      const climb = Math.abs(c.elevation - here.elevation) * 1.5;
      const nd = dist[cur]! + (dx && dy ? 1.5 : 1) * step + climb;
      const ni = ny * W + nx;
      if (nd < dist[ni]!) {
        dist[ni] = nd;
        prev[ni] = cur;
      }
    }
  }
}

/** Groups of touching crossing cells (a ford two squares wide is one crossing). */
function crossings(map: BattleMap): P2[][] {
  const seen = new Set<number>();
  const out: P2[][] = [];
  const W = map.width;
  for (let y = 0; y < map.height; y++)
    for (let x = 0; x < W; x++) {
      const t = cellAt(map, { x, y })!.terrain;
      if ((t !== 'ford' && t !== 'bridge') || seen.has(y * W + x)) continue;
      const group: P2[] = [];
      const stack = [{ x, y }];
      seen.add(y * W + x);
      while (stack.length) {
        const p = stack.pop()!;
        group.push(p);
        for (const [dx, dy] of STEPS.slice(0, 4)) {
          const q = { x: p.x + dx, y: p.y + dy };
          const c = cellAt(map, q);
          if (!c || (c.terrain !== t) || seen.has(q.y * W + q.x)) continue;
          seen.add(q.y * W + q.x);
          stack.push(q);
        }
      }
      out.push(group);
    }
  return out;
}

/** Corner-cutting smoothing for drawing (Chaikin). */
function chaikin(pts: P2[], rounds = 2): P2[] {
  let p = pts;
  for (let r = 0; r < rounds; r++) {
    if (p.length < 3) return p;
    const q: P2[] = [p[0]!];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i]!;
      const b = p[i + 1]!;
      q.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      q.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    q.push(p[p.length - 1]!);
    p = q;
  }
  return p;
}

export interface RoadNet {
  /** 1 where a road runs through the cell (row-major). */
  cells: number[];
  /** Smoothed centre lines in cell coordinates, for drawing (they run past the map edge). */
  lines: P2[][];
}

export function generateRoads(map: BattleMap): RoadNet {
  const W = map.width;
  const H = map.height;
  const cells = new Array<number>(W * H).fill(0);
  const lines: P2[][] = [];
  const add = (path: P2[], edgeOut: P2 | null) => {
    if (path.length < 2) return;
    for (const p of path) cells[p.y * W + p.x] = 1;
    const pts = path.map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
    if (edgeOut) pts.push(edgeOut);
    lines.push(chaikin(pts));
  };
  const out = (p: P2): P2 => {
    if (p.x === 0) return { x: -3, y: p.y + 0.5 };
    if (p.x === W - 1) return { x: W + 3, y: p.y + 0.5 };
    if (p.y === 0) return { x: p.x + 0.5, y: -3 };
    return { x: p.x + 0.5, y: H + 3 };
  };
  // The main crossings only: bridges first, then fords nearest the middle, spread apart.
  const all = crossings(map).sort((a, b) => {
    const bridge = (g: P2[]) => (cellAt(map, g[0]!)!.terrain === 'bridge' ? 0 : 1);
    const mid = (g: P2[]) => Math.abs(g[0]!.y - H / 2) + Math.abs(g[0]!.x - W / 2);
    return bridge(a) - bridge(b) || mid(a) - mid(b);
  });
  const groups: P2[][] = [];
  for (const g of all) {
    if (groups.length >= 3) break;
    const near = groups.some((h) => Math.abs(h[0]!.x - g[0]!.x) + Math.abs(h[0]!.y - g[0]!.y) < 3);
    if (!near) groups.push(g);
  }
  for (const g of groups) {
    const mid = g[Math.floor(g.length / 2)]!;
    const inGroup = (x: number, y: number) => g.some((p) => p.x === x && p.y === y);
    // The road runs across the river: east–west if water lies north or south of the crossing.
    const ew = isWater(map, mid.x, mid.y - 1) || isWater(map, mid.x, mid.y + 1) || (!isWater(map, mid.x - 1, mid.y) && !isWater(map, mid.x + 1, mid.y));
    const ends: ((x: number, y: number) => boolean)[] = ew
      ? [(x) => x === 0, (x) => x === W - 1]
      : [(_x, y) => y === 0, (_x, y) => y === H - 1];
    for (const end of ends) {
      const path = route(map, mid, end, inGroup);
      if (path.length) add(path, out(path[path.length - 1]!));
    }
  }
  if (!groups.length) {
    // One road across the field, entering from the west near the middle row.
    const ys = [Math.floor(H / 2), Math.floor(H / 2) - 1, Math.floor(H / 2) + 1, 1, H - 2];
    for (const y of ys) {
      const c = cellAt(map, { x: 0, y });
      if (!c || c.terrain === 'river') continue;
      const path = route(map, { x: 0, y }, (x) => x === W - 1, () => false);
      if (path.length) {
        add(path, out(path[path.length - 1]!));
        lines[lines.length - 1]!.unshift({ x: -3, y: y + 0.5 });
        break;
      }
    }
  }
  return { cells, lines };
}
