import * as THREE from 'three';
import type { BattleMap, TerrainType } from '../core/types';
import type { Biome, TreeKind } from './biome';
import { buildSurroundings, houseGeometry } from './surroundings';

/** World units per battle-map cell. World X = cell x, world Z = cell y (scaled). */
export const CELL = 4;
/** World height of one elevation level. */
export const LEVEL = 2.6;
export const WATER_Y = -0.45;
/** Cells of scenery around the battlefield. */
export const SKIRT = 6;
const SUB = 4;

/** Small deterministic hash noise (the renderer may not use the battle RNG). */
export function hash(x: number, y: number, s = 0): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

export function valueNoise(x: number, y: number, s = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

/** A seeded stream for scattering scenery. */
export function scatter(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const BED: Partial<Record<TerrainType, number>> = { river: -1.35, ford: -0.36, bridge: -1.35, marsh: -0.5 };

/** The ground's shape: heights in world units at any point in cell coordinates. */
export class Ground {
  readonly w: number;
  readonly h: number;
  private elev: Float32Array;
  private bed: Float32Array;

  private wet: Float32Array;
  /** Road segments [ax, ay, bx, by] in cell coordinates. */
  private roadSegs: number[] = [];

  constructor(
    readonly map: BattleMap,
    roadLines: { x: number; y: number }[][] = [],
  ) {
    this.w = map.width;
    this.h = map.height;
    this.elev = new Float32Array(this.w * this.h);
    this.bed = new Float32Array(this.w * this.h);
    this.wet = new Float32Array(this.w * this.h);
    map.cells.forEach((c, i) => {
      this.elev[i] = c.elevation;
      this.bed[i] = BED[c.terrain] ?? 0;
      this.wet[i] = BED[c.terrain] !== undefined ? 1 : 0;
    });
    for (const l of roadLines)
      for (let i = 0; i < l.length - 1; i++) this.roadSegs.push(l[i]!.x, l[i]!.y, l[i + 1]!.x, l[i + 1]!.y);
  }

  /** Distance (cells) to the nearest road centre line. */
  roadDist(cx: number, cy: number): number {
    let best = Infinity;
    const r = this.roadSegs;
    for (let i = 0; i < r.length; i += 4) {
      const ax = r[i]!;
      const ay = r[i + 1]!;
      const dx = r[i + 2]! - ax;
      const dy = r[i + 3]! - ay;
      const l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2));
      const d = Math.hypot(cx - ax - t * dx, cy - ay - t * dy);
      if (d < best) best = d;
    }
    return best;
  }

  /**
   * River and ford beds. The wet share decides where the bank is (the water's edge sits on
   * the cell boundary, so dry squares stay dry); the depth comes from the wet cells only.
   */
  private bedAt(cx: number, cy: number): number {
    const w = this.field(this.wet, cx, cy, 1);
    if (w <= 0.4) return 0;
    const d = this.field(this.bed, cx, cy, 1) / Math.max(w, 1e-3);
    return d * Math.min(1, (w - 0.4) / 0.3);
  }

  terrain(cx: number, cy: number): TerrainType {
    const x = Math.min(this.w - 1, Math.max(0, Math.floor(cx)));
    const y = Math.min(this.h - 1, Math.max(0, Math.floor(cy)));
    return this.map.cells[y * this.w + x]!.terrain;
  }

  inside(cx: number, cy: number): boolean {
    return cx >= 0 && cy >= 0 && cx <= this.w && cy <= this.h;
  }

  private field(arr: Float32Array, cx: number, cy: number, sharp: number): number {
    // Bilinear between cell centres, eased so plateaus stay flat and slopes are short.
    const fx = cx - 0.5;
    const fy = cy - 0.5;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const get = (x: number, y: number) =>
      arr[Math.min(this.h - 1, Math.max(0, y)) * this.w + Math.min(this.w - 1, Math.max(0, x))]!;
    let tx = fx - x0;
    let ty = fy - y0;
    for (let i = 0; i < sharp; i++) {
      tx = smooth(tx);
      ty = smooth(ty);
    }
    const a = get(x0, y0);
    const b = get(x0 + 1, y0);
    const c = get(x0, y0 + 1);
    const d = get(x0 + 1, y0 + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }

  /** Distance (cells) outside the battlefield, 0 inside. */
  outside(cx: number, cy: number): number {
    const dx = Math.max(0, -cx, cx - this.w);
    const dy = Math.max(0, -cy, cy - this.h);
    return Math.hypot(dx, dy);
  }

  /** Terrain height (world units) at a point in cell coordinates. */
  height(cx: number, cy: number): number {
    let y = this.field(this.elev, cx, cy, 1) * LEVEL;
    const bed = this.bedAt(cx, cy);
    y += bed;
    y += (valueNoise(cx * 1.3, cy * 1.3, 1) - 0.5) * 0.28 + (valueNoise(cx * 4, cy * 4, 2) - 0.5) * 0.08;
    const out = this.outside(cx, cy);
    if (out > 0) {
      // Rolling hills around the battlefield, rising away from it.
      const hills = valueNoise(cx * 0.35, cy * 0.35, 3) * 5 + valueNoise(cx * 0.9, cy * 0.9, 4) * 1.8;
      const k = Math.min(1, out / 3.5);
      const riverHere = bed < -0.4;
      y += riverHere ? 0 : hills * k * k;
    }
    return y;
  }

  /** Where feet stand: on bridges, on the deck; in water, wading on the bed. */
  standY(cx: number, cy: number): number {
    if (this.inside(cx, cy) && this.terrain(cx, cy) === 'bridge') return 0.32;
    return Math.max(this.height(cx, cy), WATER_Y - 0.3);
  }

  slope(cx: number, cy: number): number {
    const e = 0.15;
    const dx = this.height(cx + e, cy) - this.height(cx - e, cy);
    const dy = this.height(cx, cy + e) - this.height(cx, cy - e);
    return Math.hypot(dx, dy) / (2 * e * CELL);
  }
}

function hex(c: number, k = 1): [number, number, number] {
  return [(((c >> 16) & 255) / 255) * k, (((c >> 8) & 255) / 255) * k, ((c & 255) / 255) * k];
}

function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** The ground mesh: flat-shaded triangles, one colour each. */
function groundMesh(g: Ground, biome: Biome): THREE.Mesh {
  const x0 = -SKIRT;
  const y0 = -SKIRT;
  const nx = (g.w + 2 * SKIRT) * SUB;
  const ny = (g.h + 2 * SKIRT) * SUB;
  const step = 1 / SUB;
  const H = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      // Jitter interior vertices a little for the faceted low-poly look.
      const jx = i > 0 && i < nx ? (hash(i, j, 9) - 0.5) * 0.35 * step : 0;
      const jy = j > 0 && j < ny ? (hash(i, j, 8) - 0.5) * 0.35 * step : 0;
      H[j * (nx + 1) + i] = g.height(x0 + i * step + jx, y0 + j * step + jy);
    }
  const pos: number[] = [];
  const col: number[] = [];
  const grass = biome.grass.map((c) => hex(c));
  const rough = hex(biome.rough);
  const floor = hex(biome.forestFloor);
  const bank = hex(biome.bank);
  const rock = hex(biome.rock);
  const road = hex(biome.road);
  const tri = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => {
    const pts = [
      [ax, ay],
      [bx, by],
      [cx, cy],
    ] as const;
    let hs = 0;
    let mx = 0;
    let my = 0;
    for (const [i, j] of pts) {
      const y = H[j * (nx + 1) + i]!;
      pos.push((x0 + i * step) * CELL, y, (y0 + j * step) * CELL);
      hs += y;
      mx += x0 + i * step;
      my += y0 + j * step;
    }
    mx /= 3;
    my /= 3;
    hs /= 3;
    const t = g.terrain(mx, my);
    let c: [number, number, number];
    const n = valueNoise(mx * 0.7, my * 0.7, 5);
    c = grass[Math.floor(hash(Math.floor(mx * 2), Math.floor(my * 2), 6) * grass.length)]!;
    c = mix(c, grass[0]!, n * 0.5);
    if (g.inside(mx, my) || g.outside(mx, my) < 1.2) {
      if (t === 'rough') c = mix(c, rough, 0.75);
      if (t === 'ford') c = mix(c, bank, 0.85);
      if (t === 'marsh') c = mix(c, [0.36, 0.4, 0.26], 0.75);
      if (t === 'village') c = mix(c, road, 0.55);
      if (t === 'fieldworks') c = mix(c, [0.42, 0.33, 0.22], 0.6);
      if (t === 'forest') c = mix(c, floor, 0.85);
    }
    const rd = g.roadDist(mx, my);
    if (rd < 0.34 && hs > WATER_Y - 0.05) c = mix(c, road, rd < 0.22 ? 1 : 0.55);
    const sl = g.slope(mx, my);
    if (sl > 0.32) c = mix(c, rock, Math.min(1, (sl - 0.32) * 2.2));
    if (hs < WATER_Y + 0.35) c = mix(c, bank, Math.min(1, (WATER_Y + 0.35 - hs) * 2.5));
    // Higher ground is a little sunnier; the surroundings a little muted.
    const lift = 1 + Math.max(0, hs) * 0.025 + (hash(mx * 9, my * 9, 7) - 0.5) * 0.07;
    const out = g.outside(mx, my);
    const mute = out > 0 ? 0.93 : 1;
    for (let k = 0; k < 3; k++) col.push(c[0] * lift * mute, c[1] * lift * mute, c[2] * lift * mute);
  };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if ((i + j) % 2 === 0) {
        tri(i, j, i, j + 1, i + 1, j);
        tri(i + 1, j, i, j + 1, i + 1, j + 1);
      } else {
        tri(i, j, i, j + 1, i + 1, j + 1);
        tri(i, j, i + 1, j + 1, i + 1, j);
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.receiveShadow = true;
  mesh.name = 'ground';
  return mesh;
}

function waterMesh(g: Ground, biome: Biome): THREE.Mesh {
  const w = (g.w + 2 * SKIRT) * CELL;
  const h = (g.h + 2 * SKIRT) * CELL;
  const geo = new THREE.PlaneGeometry(w, h, 24, 16);
  geo.rotateX(-Math.PI / 2);
  geo.translate(g.w * CELL * 0.5, WATER_Y, g.h * CELL * 0.5);
  const mat = new THREE.MeshPhongMaterial({
    color: biome.water,
    transparent: true,
    opacity: 0.82,
    shininess: 80,
    specular: 0x99bbcc,
    flatShading: true,
  });
  const m = new THREE.Mesh(geo, mat);
  m.name = 'water';
  return m;
}

// ---------- Scenery ----------

function colored(geo: THREE.BufferGeometry, color: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const n = g.getAttribute('position').count;
  const [r, gg, b] = hex(color);
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    c[i * 3] = r;
    c[i * 3 + 1] = gg;
    c[i * 3 + 2] = b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  return g;
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let count = 0;
  for (const p of parts) count += p.getAttribute('position').count;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  let o = 0;
  for (const p of parts) {
    const a = p.getAttribute('position');
    const c = p.getAttribute('color');
    for (let i = 0; i < a.count; i++) {
      pos[(o + i) * 3] = a.getX(i);
      pos[(o + i) * 3 + 1] = a.getY(i);
      pos[(o + i) * 3 + 2] = a.getZ(i);
      col[(o + i) * 3] = c.getX(i);
      col[(o + i) * 3 + 1] = c.getY(i);
      col[(o + i) * 3 + 2] = c.getZ(i);
    }
    o += a.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function part(
  geo: THREE.BufferGeometry,
  color: number,
  at: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
): THREE.BufferGeometry {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(...scale),
  );
  const g = colored(geo, color);
  g.applyMatrix4(m);
  return g;
}

function treeGeometry(kind: TreeKind, biome: Biome, v: number): THREE.BufferGeometry {
  const leaf = biome.leaf[v % biome.leaf.length]!;
  const trunk = biome.trunk;
  switch (kind) {
    case 'pine':
      return merge([
        part(new THREE.CylinderGeometry(0.12, 0.18, 1.1, 5), trunk, [0, 0.55, 0]),
        part(new THREE.ConeGeometry(1.1, 1.9, 6), leaf, [0, 1.7, 0]),
        part(new THREE.ConeGeometry(0.8, 1.5, 6), leaf, [0, 2.6, 0]),
      ]);
    case 'broadleaf':
      return merge([
        part(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 5), trunk, [0, 0.75, 0]),
        part(new THREE.IcosahedronGeometry(1.15, 0), leaf, [0, 2.1, 0], [0.3, 0.5, 0], [1, 0.9, 1]),
        part(new THREE.IcosahedronGeometry(0.75, 0), leaf, [0.55, 2.6, 0.2]),
      ]);
    case 'olive':
      return merge([
        part(new THREE.CylinderGeometry(0.12, 0.2, 1.0, 5), trunk, [0, 0.5, 0], [0.12, 0, 0.1]),
        part(new THREE.IcosahedronGeometry(0.95, 0), leaf, [0, 1.35, 0], [0.4, 0.2, 0], [1.2, 0.7, 1.1]),
      ]);
    case 'cedar':
      // Japanese cedar (sugi): tall, narrow, layered.
      return merge([
        part(new THREE.CylinderGeometry(0.1, 0.16, 1.6, 5), trunk, [0, 0.8, 0]),
        part(new THREE.ConeGeometry(0.75, 1.6, 6), leaf, [0, 1.9, 0]),
        part(new THREE.ConeGeometry(0.6, 1.4, 6), leaf, [0, 2.7, 0]),
        part(new THREE.ConeGeometry(0.42, 1.2, 6), leaf, [0, 3.45, 0]),
      ]);
    case 'palm': {
      const fronds: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        fronds.push(
          part(new THREE.BoxGeometry(1.5, 0.05, 0.32), leaf, [Math.cos(a) * 0.7, 2.75, Math.sin(a) * 0.7], [0, -a, -0.45]),
        );
      }
      return merge([
        part(new THREE.CylinderGeometry(0.1, 0.17, 2.8, 5), trunk, [0.15, 1.4, 0], [0, 0, -0.1]),
        ...fronds,
      ]);
    }
  }
}

export function instanced(geo: THREE.BufferGeometry, mats: THREE.Matrix4[], shadow = true): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), Math.max(1, mats.length));
  mats.forEach((mt, i) => m.setMatrixAt(i, mt));
  m.count = mats.length;
  m.castShadow = shadow;
  m.receiveShadow = false;
  m.instanceMatrix.needsUpdate = true;
  return m;
}

function scenery(g: Ground, biome: Biome, seed: number): THREE.Group {
  const rnd = scatter(seed);
  const group = new THREE.Group();
  const kinds = biome.trees;
  const treeMats: THREE.Matrix4[][] = kinds.map(() => []);
  const addTree = (cx: number, cy: number, s: number) => {
    const y = g.height(cx, cy);
    if (y < WATER_Y + 0.25) return;
    const k = Math.floor(rnd() * kinds.length);
    treeMats[k]!.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(cx * CELL, y - 0.05, cy * CELL),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * Math.PI * 2, 0)),
        new THREE.Vector3(s, s * (0.85 + rnd() * 0.35), s),
      ),
    );
  };
  const rockMats: THREE.Matrix4[] = [];
  const addRock = (cx: number, cy: number, s: number, sink = 0.25) => {
    const y = g.height(cx, cy);
    rockMats.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(cx * CELL, y - s * sink, cy * CELL),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)),
        new THREE.Vector3(s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.4), s * (0.8 + rnd() * 0.6)),
      ),
    );
  };
  const tuftMats: THREE.Matrix4[] = [];
  const reedMats: THREE.Matrix4[] = [];
  const houseMatsA: THREE.Matrix4[] = [];
  const houseMatsB: THREE.Matrix4[] = [];
  const stakeMats: THREE.Matrix4[] = [];
  const bushMats: THREE.Matrix4[] = [];
  const furrowMats: THREE.Matrix4[] = [];
  const puddleMats: THREE.Matrix4[] = [];
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const t = g.terrain(x + 0.5, y + 0.5);
      if (t === 'forest') {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 3; j++)
            if (rnd() < 0.85) addTree(x + (i + 0.2 + rnd() * 0.6) / 3, y + (j + 0.2 + rnd() * 0.6) / 3, 0.85 + rnd() * 0.45);
      } else if (t === 'rough' && biome.profile?.roughAs === 'mud') {
        // A ploughed, rain-soaked field: furrows and puddles (still rough ground in the rules).
        for (let r = 0; r < 5; r++) {
          const cy = y + (r + 0.5) / 5;
          furrowMats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3((x + 0.5) * CELL, g.height(x + 0.5, cy) + 0.02, cy * CELL),
              new THREE.Quaternion(),
              new THREE.Vector3(1, 1, 1),
            ),
          );
        }
        if (rnd() < 0.5) {
          const cx = x + 0.2 + rnd() * 0.6;
          const cy = y + 0.2 + rnd() * 0.6;
          puddleMats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3(cx * CELL, g.height(cx, cy) + 0.05, cy * CELL),
              new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)),
              new THREE.Vector3(0.6 + rnd() * 0.8, 1, 0.4 + rnd() * 0.5),
            ),
          );
        }
      } else if (t === 'rough') {
        const n = 3 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) addRock(x + 0.1 + rnd() * 0.8, y + 0.1 + rnd() * 0.8, 0.35 + rnd() * 0.55);
        for (let i = 0; i < 5; i++) {
          const cx = x + rnd();
          const cy = y + rnd();
          bushMats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3(cx * CELL, g.height(cx, cy), cy * CELL),
              new THREE.Quaternion(),
              new THREE.Vector3(0.5 + rnd() * 0.5, 0.35 + rnd() * 0.3, 0.5 + rnd() * 0.5),
            ),
          );
        }
      } else if (t === 'marsh') {
        for (let i = 0; i < 14; i++) {
          const cx = x + rnd();
          const cy = y + rnd();
          if (g.height(cx, cy) < WATER_Y - 0.05) continue;
          reedMats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3(cx * CELL, g.height(cx, cy), cy * CELL),
              new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3)),
              new THREE.Vector3(1, 0.7 + rnd() * 0.7, 1),
            ),
          );
        }
      } else if (t === 'village') {
        // Two or three houses on the square, square to the map.
        const n = 2 + Math.floor(rnd() * 2);
        for (let i = 0; i < n; i++) {
          const cx = x + 0.2 + rnd() * 0.6;
          const cy = y + 0.2 + rnd() * 0.6;
          const turn = Math.floor(rnd() * 2) * (Math.PI / 2);
          const s = 0.8 + rnd() * 0.4;
          const m = new THREE.Matrix4().compose(
            new THREE.Vector3(cx * CELL, g.height(cx, cy) - 0.05, cy * CELL),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)),
            new THREE.Vector3(s, s, s),
          );
          (rnd() < 0.5 ? houseMatsA : houseMatsB).push(m);
        }
      } else if (t === 'fieldworks') {
        // Two staggered rows of sharpened stakes, leaning towards the nearer enemy edge.
        const lean = x < g.w / 2 ? -0.7 : 0.7;
        for (let r = 0; r < 2; r++)
          for (let i = 0; i < 6; i++) {
            const cx = x + 0.35 + r * 0.28 + (rnd() - 0.5) * 0.05;
            const cy = y + (i + 0.5 + r * 0.5) / 6.5;
            stakeMats.push(
              new THREE.Matrix4().compose(
                new THREE.Vector3(cx * CELL, g.height(cx, cy), cy * CELL),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lean + (rnd() - 0.5) * 0.2)),
                new THREE.Vector3(1, 0.85 + rnd() * 0.3, 1),
              ),
            );
          }
      } else if (t === 'ford') {
        for (let i = 0; i < 6; i++) addRock(x + 0.15 + rnd() * 0.7, y + 0.15 + rnd() * 0.7, 0.22 + rnd() * 0.15, 0.1);
      } else if (t === 'open') {
        for (let i = 0; i < biome.grassTufts; i++) {
          const cx = x + rnd();
          const cy = y + rnd();
          tuftMats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3(cx * CELL, g.height(cx, cy), cy * CELL),
              new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)),
              new THREE.Vector3(1, 0.7 + rnd() * 0.8, 1),
            ),
          );
        }
        if (rnd() < 0.12) addRock(x + rnd(), y + rnd(), 0.2 + rnd() * 0.2);
      }
    }
  // The surroundings: woods, boulders, scrub.
  for (let y = -SKIRT; y < g.h + SKIRT; y++)
    for (let x = -SKIRT; x < g.w + SKIRT; x++) {
      if (g.inside(x + 0.5, y + 0.5)) continue;
      const out = g.outside(x + 0.5, y + 0.5);
      const density = biome.skirtTrees * (0.4 + valueNoise(x * 0.4, y * 0.4, 11) * 1.4) * Math.min(1, out / 1.5);
      let n = Math.floor(density) + (rnd() < density % 1 ? 1 : 0);
      while (n-- > 0) addTree(x + rnd(), y + rnd(), 0.9 + rnd() * 0.6);
      if (rnd() < 0.3) addRock(x + rnd(), y + rnd(), 0.5 + rnd() * 1.4);
    }
  kinds.forEach((k, i) => {
    if (treeMats[i]!.length) group.add(instanced(treeGeometry(k, biome, i), treeMats[i]!));
  });
  if (rockMats.length) group.add(instanced(part(new THREE.DodecahedronGeometry(1, 0), biome.rock), rockMats));
  if (bushMats.length)
    group.add(instanced(part(new THREE.IcosahedronGeometry(0.6, 0), biome.leaf[0]!, [0, 0.2, 0]), bushMats, false));
  if (reedMats.length)
    group.add(instanced(part(new THREE.ConeGeometry(0.05, 0.9, 3), 0x9b9a52, [0, 0.42, 0]), reedMats, false));
  const house = (wall: number, roof: number) =>
    merge([
      part(new THREE.BoxGeometry(1.5, 0.9, 1.1), wall, [0, 0.45, 0]),
      part(new THREE.ConeGeometry(1.05, 0.7, 4), roof, [0, 1.25, 0], [0, Math.PI / 4, 0], [1.05, 1, 0.78]),
      part(new THREE.BoxGeometry(0.28, 0.5, 0.05), 0x4a3524, [0.3, 0.25, 0.56]),
    ]);
  // Village houses in the region's style (Wave B); the old generic house without a profile.
  const arch = biome.profile?.arch;
  if (houseMatsA.length) group.add(instanced(arch ? houseGeometry(arch, 0) : house(0xe9dfc8, 0xa0523a), houseMatsA));
  if (houseMatsB.length) group.add(instanced(arch ? houseGeometry(arch, 1) : house(0xd8cbb0, 0x6e5a44), houseMatsB));
  if (stakeMats.length)
    group.add(instanced(part(new THREE.CylinderGeometry(0.02, 0.07, 1.1, 4), 0x7a5a3a, [0, 0.45, 0]), stakeMats));
  if (furrowMats.length)
    group.add(instanced(part(new THREE.BoxGeometry(CELL, 0.12, CELL * 0.08), 0x4a3522, [0, 0.03, 0]), furrowMats, false));
  if (puddleMats.length)
    group.add(instanced(part(new THREE.CylinderGeometry(1, 1, 0.03, 7), 0x6f7f86, [0, 0, 0]), puddleMats, false));
  if (tuftMats.length)
    group.add(instanced(part(new THREE.ConeGeometry(0.06, 0.2, 3), biome.tuft, [0, 0.08, 0]), tuftMats, false));
  return group;
}

/** Wooden decks over bridge cells, running along the bridge's axis. */
function bridges(g: Ground): THREE.Group {
  const group = new THREE.Group();
  const wood = 0x7a5534;
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      if (g.terrain(x + 0.5, y + 0.5) !== 'bridge') continue;
      const water = (cx: number, cy: number) => {
        if (cx < 0 || cy < 0 || cx >= g.w || cy >= g.h) return false;
        const t = g.terrain(cx + 0.5, cy + 0.5);
        return t === 'river';
      };
      const ew = water(x, y - 1) && water(x, y + 1);
      const parts = [
        part(new THREE.BoxGeometry(CELL * 1.3, 0.25, CELL * 0.62), wood, [0, 0.2, 0]),
        part(new THREE.BoxGeometry(CELL * 1.3, 0.35, 0.12), 0x5c3f27, [0, 0.5, CELL * 0.3]),
        part(new THREE.BoxGeometry(CELL * 1.3, 0.35, 0.12), 0x5c3f27, [0, 0.5, -CELL * 0.3]),
      ];
      for (const px of [-0.45, 0, 0.45])
        for (const pz of [-0.27, 0.27]) parts.push(part(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 5), 0x4f3622, [px * CELL, -0.6, pz * CELL]));
      const m = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      m.position.set((x + 0.5) * CELL, 0, (y + 0.5) * CELL);
      // The deck runs across the river: east-west if water lies north and south of it.
      if (!ew) m.rotation.y = Math.PI / 2;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }
  return group;
}

export function buildTerrain(g: Ground, biome: Biome, seed: number): { group: THREE.Group; ground: THREE.Mesh } {
  const group = new THREE.Group();
  const ground = groundMesh(g, biome);
  group.add(ground);
  group.add(waterMesh(g, biome));
  group.add(scenery(g, biome, seed));
  group.add(bridges(g));
  group.add(buildSurroundings(g, biome, seed));
  // A faint border marks the edge of the battlefield.
  const pts: THREE.Vector3[] = [];
  const edge = (cx: number, cy: number) => pts.push(new THREE.Vector3(cx * CELL, g.standY(cx, cy) + 0.12, cy * CELL));
  for (let x = 0; x <= g.w; x += 0.25) edge(x, 0);
  for (let y = 0; y <= g.h; y += 0.25) edge(g.w, y);
  for (let x = g.w; x >= 0; x -= 0.25) edge(x, g.h);
  for (let y = g.h; y >= 0; y -= 0.25) edge(0, y);
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x3b3226, transparent: true, opacity: 0.35 }),
  );
  group.add(line);
  return { group, ground };
}

/** A translucent overlay draped over a set of cells (deployment zone). */
export function cellOverlay(g: Ground, cells: { x: number; y: number }[], color: number, opacity: number): THREE.Mesh {
  const pos: number[] = [];
  const n = 4;
  for (const c of cells) {
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const p = (a: number, b: number) => {
          const cx = c.x + a / n;
          const cy = c.y + b / n;
          pos.push(cx * CELL, g.standY(cx, cy) + 0.1, cy * CELL);
        };
        p(i, j);
        p(i, j + 1);
        p(i + 1, j);
        p(i + 1, j);
        p(i, j + 1);
        p(i + 1, j + 1);
      }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
  );
  m.renderOrder = 2;
  return m;
}
