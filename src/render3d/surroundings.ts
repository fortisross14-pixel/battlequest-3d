import * as THREE from 'three';
import type { Biome } from './biome';
import type { Architecture, Edge, VisualProfile } from './profiles';
import { CELL, Ground, hash, instanced, merge, part, scatter, SKIRT, valueNoise, WATER_Y } from './terrain3d';

/**
 * The world beyond the field (Wave B): far rolling land to the horizon, mountain, ridge,
 * dune or forest silhouettes, open water on coastal edges, and the region's buildings,
 * camps and farmland in the scenery band. Everything here is outside the playable cells,
 * except village houses (their cells are villages already) and reeds in the water.
 * Built once per battle as a handful of merged or instanced meshes.
 */

/** How far the far land runs past the scenery band (cells). */
const FAR = 44;
const FAR_STEP = 2;

const mixC = (a: number, b: number, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

function seaStart(g: Ground, e: Edge): number {
  // A coast that touches the field (the edge row is mostly water) starts at once;
  // otherwise the water lies far off, a lake or bay on the horizon.
  const cells: string[] = [];
  if (e === 'north' || e === 'south') for (let x = 0; x < g.w; x++) cells.push(g.terrain(x + 0.5, e === 'north' ? 0.5 : g.h - 0.5));
  else for (let y = 0; y < g.h; y++) cells.push(g.terrain(e === 'west' ? 0.5 : g.w - 0.5, y + 0.5));
  const wet = cells.filter((t) => t === 'river' || t === 'ford').length / cells.length;
  return wet > 0.4 ? 0 : SKIRT + 14;
}

/** Distance (cells) past a field edge; negative inside. */
function past(g: Ground, e: Edge, cx: number, cy: number): number {
  return e === 'north' ? -cy : e === 'south' ? cy - g.h : e === 'west' ? -cx : cx - g.w;
}

function farHeight(g: Ground, p: VisualProfile, seas: { e: Edge; at: number }[], cx: number, cy: number): number {
  let y = g.height(cx, cy);
  const out = g.outside(cx, cy);
  if (out > SKIRT) {
    // The land keeps rolling, a little higher with distance, then evens out.
    const k = Math.min(1, (out - SKIRT) / 12);
    const amp = p.horizon === 'dunes' ? 3 : p.horizon === 'mountains' ? 5 : 3.5;
    y += valueNoise(cx * 0.12, cy * 0.12, 21) * amp * k;
  }
  for (const s of seas) {
    const d = past(g, s.e, cx, cy) - s.at;
    if (d > 0) y = y + (WATER_Y - 1.6 - y) * Math.min(1, d / 3);
  }
  return y;
}

function farLand(g: Ground, biome: Biome, p: VisualProfile, seas: { e: Edge; at: number }[]): THREE.Mesh {
  const lo = -SKIRT - FAR;
  const nx = Math.ceil((g.w + 2 * (SKIRT + FAR)) / FAR_STEP);
  const ny = Math.ceil((g.h + 2 * (SKIRT + FAR)) / FAR_STEP);
  const pos: number[] = [];
  const col: number[] = [];
  const base = new THREE.Color(biome.grass[0]!).lerp(new THREE.Color(biome.sky), 0.12);
  const alt = new THREE.Color(biome.grass[2] ?? biome.grass[0]!).lerp(new THREE.Color(biome.rough), 0.35);
  const shore = new THREE.Color(biome.bank);
  const inner = (x: number, y: number) => x > -SKIRT + 1 && y > -SKIRT + 1 && x < g.w + SKIRT - 1 && y < g.h + SKIRT - 1;
  const H = (i: number, j: number) => farHeight(g, p, seas, lo + i * FAR_STEP, lo + j * FAR_STEP) - 0.15;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x0 = lo + i * FAR_STEP;
      const y0 = lo + j * FAR_STEP;
      // The inner band is drawn by the detailed ground.
      if (inner(x0, y0) && inner(x0 + FAR_STEP, y0 + FAR_STEP)) continue;
      const q = [
        [i, j],
        [i, j + 1],
        [i + 1, j],
        [i + 1, j + 1],
      ].map(([a, b]) => [(lo + a! * FAR_STEP) * CELL, H(a!, b!), (lo + b! * FAR_STEP) * CELL] as const);
      const tri = (a: number, b: number, c: number) => {
        const hs = (q[a]![1] + q[b]![1] + q[c]![1]) / 3;
        const n = valueNoise(x0 * 0.2, y0 * 0.2, 17);
        const c0 = base.clone().lerp(alt, n * 0.6);
        if (hs < WATER_Y + 0.3) c0.lerp(shore, 0.7);
        for (const v of [a, b, c]) {
          pos.push(q[v]![0], q[v]![1], q[v]![2]);
          col.push(c0.r, c0.g, c0.b);
        }
      };
      tri(0, 1, 2);
      tri(2, 1, 3);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  m.receiveShadow = false;
  m.name = 'far-land';
  return m;
}

function farSea(g: Ground, biome: Biome, seas: { e: Edge; at: number }[]): THREE.Mesh | null {
  if (!seas.length) return null;
  const parts: THREE.BufferGeometry[] = [];
  const span = (g.w + 2 * (SKIRT + FAR)) * CELL;
  const spanY = (g.h + 2 * (SKIRT + FAR)) * CELL;
  for (const s of seas) {
    const vertical = s.e === 'east' || s.e === 'west';
    const depth = (SKIRT + FAR - s.at + 2) * CELL;
    const geo = new THREE.PlaneGeometry(vertical ? depth : span, vertical ? spanY : depth, 8, 8);
    geo.rotateX(-Math.PI / 2);
    const cx = s.e === 'east' ? (g.w + s.at) * CELL + depth / 2 - CELL : s.e === 'west' ? -(s.at * CELL) - depth / 2 + CELL : (g.w * CELL) / 2;
    const cz = s.e === 'south' ? (g.h + s.at) * CELL + depth / 2 - CELL : s.e === 'north' ? -(s.at * CELL) - depth / 2 + CELL : (g.h * CELL) / 2;
    geo.translate(cx, WATER_Y - 0.02, cz);
    const pos = geo.getAttribute('position');
    const c = new Float32Array(pos.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(c.fill(1), 3));
    geo.deleteAttribute('uv');
    geo.deleteAttribute('normal');
    parts.push(geo);
  }
  const m = new THREE.Mesh(
    merge(parts),
    new THREE.MeshPhongMaterial({ color: biome.water, shininess: 70, specular: 0x8fb3c7, flatShading: true, transparent: true, opacity: 0.9 }),
  );
  m.name = 'far-sea';
  return m;
}

/** Mountains, ridges, dunes or hills closing the view; trees for a forest horizon. */
function silhouettes(g: Ground, biome: Biome, p: VisualProfile, seas: { e: Edge; at: number }[], seed: number): THREE.Object3D[] {
  const rnd = scatter(seed ^ 0x51a7);
  const out: THREE.Object3D[] = [];
  const cx = g.w / 2;
  const cy = g.h / 2;
  const k = p.peaks ?? 1;
  const blocked = (x: number, y: number) => seas.some((s) => past(g, s.e, x, y) > s.at - 4);
  if (p.horizon === 'forest') {
    const mats: THREE.Matrix4[] = [];
    for (let i = 0; i < 600; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 1 + rnd();
      const x = cx + Math.cos(a) * (g.w / 2 + SKIRT + 2 + r * 18);
      const y = cy + Math.sin(a) * (g.h / 2 + SKIRT + 2 + r * 18);
      if (blocked(x, y)) continue;
      const s = 2.2 + rnd() * 1.8;
      mats.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x * CELL, farHeight(g, p, seas, x, y) - 0.2, y * CELL),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)),
          new THREE.Vector3(s, s * (1 + rnd() * 0.4), s),
        ),
      );
    }
    const leaf = mixC(biome.leaf[0]!, biome.sky, 0.15);
    const tree = merge([
      part(new THREE.CylinderGeometry(0.15, 0.2, 1, 5), biome.trunk, [0, 0.5, 0]),
      part(new THREE.ConeGeometry(1.1, 2.4, 6), leaf, [0, 1.9, 0]),
      part(new THREE.ConeGeometry(0.8, 1.8, 6), leaf, [0, 3, 0]),
    ]);
    out.push(instanced(tree, mats, false));
    return out;
  }
  const parts: THREE.BufferGeometry[] = [];
  const n = p.horizon === 'mountains' ? 34 : p.horizon === 'dunes' ? 40 : 30;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.15;
    const reach = 9 + rnd() * 16;
    const x = cx + Math.cos(a) * (g.w / 2 + SKIRT + reach);
    const y = cy + Math.sin(a) * (g.h / 2 + SKIRT + reach);
    if (blocked(x, y)) continue;
    const base = farHeight(g, p, seas, x, y) - 1;
    const at: [number, number, number] = [x * CELL, base, y * CELL];
    const turn: [number, number, number] = [0, -a + Math.PI / 2 + (rnd() - 0.5) * 0.6, 0];
    switch (p.horizon) {
      case 'mountains': {
        const h = (26 + rnd() * 34) * k;
        const r = 14 + rnd() * 16;
        const c = mixC(biome.rock, biome.sky, 0.25 + rnd() * 0.15);
        parts.push(part(new THREE.ConeGeometry(r, h, 6 + Math.floor(rnd() * 3), 1), c, [at[0], base + h / 2, at[2]], turn, [1, 1, 0.7 + rnd() * 0.5]));
        // A paler shoulder beside the bigger peaks.
        if (rnd() < 0.6) parts.push(part(new THREE.ConeGeometry(r * 0.7, h * 0.6, 6), mixC(c, biome.sky, 0.2), [at[0] + (rnd() - 0.5) * r, base + h * 0.3, at[2] + (rnd() - 0.5) * r], turn));
        break;
      }
      case 'ridges': {
        const h = (10 + rnd() * 14) * k;
        const c = mixC(biome.rough, biome.sky, 0.28);
        parts.push(part(new THREE.ConeGeometry(14 + rnd() * 10, h, 5, 1), c, [at[0], base + h / 2, at[2]], turn, [3.2 + rnd() * 1.5, 1, 0.9]));
        break;
      }
      case 'dunes': {
        const h = (5 + rnd() * 7) * k;
        const c = mixC(biome.grass[2] ?? biome.grass[0]!, biome.sky, 0.2);
        parts.push(part(new THREE.IcosahedronGeometry(1, 1), c, [at[0], base, at[2]], turn, [26 + rnd() * 18, h, 12 + rnd() * 8]));
        break;
      }
      case 'hills': {
        const h = (7 + rnd() * 9) * k;
        const c = mixC(biome.grass[1] ?? biome.grass[0]!, biome.sky, 0.25);
        parts.push(part(new THREE.IcosahedronGeometry(1, 1), c, [at[0], base, at[2]], turn, [24 + rnd() * 16, h, 16 + rnd() * 10]));
        break;
      }
    }
  }
  if (parts.length) {
    const m = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.name = 'horizon';
    out.push(m);
  }
  return out;
}

// ---------- Regional buildings ----------

const prism = (w: number, h: number, d: number) => {
  // A gable roof: a triangular prism along X.
  const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
  g.rotateZ(Math.PI / 2);
  g.rotateX(Math.PI / 6);
  g.scale(w, h, d);
  return g;
};

/** A house of the region, footprint about 1.5 × 1.1 world units, standing on y = 0. */
export function houseGeometry(arch: Architecture, v: number): THREE.BufferGeometry {
  switch (arch) {
    case 'mudbrick': {
      const wall = v ? 0xcdb48a : 0xd8c39a;
      return merge([
        part(new THREE.BoxGeometry(1.5, 0.85, 1.2), wall, [0, 0.42, 0]),
        part(new THREE.BoxGeometry(1.56, 0.12, 1.26), mixC(wall, 0x6b5237, 0.25), [0, 0.88, 0]),
        part(new THREE.BoxGeometry(0.26, 0.45, 0.05), 0x4a3524, [0.3, 0.22, 0.61]),
        ...(v ? [part(new THREE.BoxGeometry(0.7, 0.45, 0.6), wall, [-0.35, 1.1, -0.2])] : []),
      ]);
    }
    case 'greek':
    case 'roman': {
      const roof = arch === 'roman' ? 0xa4482f : 0xb35a3a;
      return merge([
        part(new THREE.BoxGeometry(1.5, 0.8, 1.1), 0xece4d2, [0, 0.4, 0]),
        part(prism(0.85, 0.32, 0.75), roof, [0, 0.98, 0]),
        part(new THREE.BoxGeometry(0.26, 0.45, 0.05), 0x5a4030, [0.3, 0.22, 0.56]),
      ]);
    }
    case 'japanese':
      return merge([
        part(new THREE.BoxGeometry(1.4, 0.7, 1.0), v ? 0x6a4a32 : 0xe8dfc8, [0, 0.35, 0]),
        part(new THREE.BoxGeometry(1.42, 0.08, 1.02), 0x3a2a1e, [0, 0.12, 0]),
        part(new THREE.ConeGeometry(1.25, 0.55, 4), 0x4a4a4e, [0, 0.98, 0], [0, Math.PI / 4, 0], [1.25, 1, 0.95]),
      ]);
    case 'mesoamerican':
      return merge([
        part(new THREE.BoxGeometry(1.4, 0.75, 1.1), 0xe6dcc6, [0, 0.37, 0]),
        part(new THREE.ConeGeometry(1.05, 0.6, 4), 0xb59a5e, [0, 1.05, 0], [0, Math.PI / 4, 0], [1, 1, 0.8]),
      ]);
    case 'medieval':
    default:
      return merge([
        part(new THREE.BoxGeometry(1.5, 0.85, 1.1), v ? 0xe2d6bc : 0xd3c3a2, [0, 0.42, 0]),
        part(new THREE.BoxGeometry(0.06, 0.85, 1.12), 0x4a3526, [0.5, 0.42, 0]),
        part(new THREE.BoxGeometry(0.06, 0.85, 1.12), 0x4a3526, [-0.5, 0.42, 0]),
        part(prism(0.82, 0.55, 0.78), v ? 0x8a6a44 : 0x5f5246, [0, 1.12, 0]),
      ]);
  }
}

/** The town's landmark: a fortress, temple, church, pagoda or pyramid (world units). */
function landmark(arch: Architecture): THREE.BufferGeometry {
  switch (arch) {
    case 'mudbrick': {
      // A walled town with towers (Kadesh, a tell above the plain).
      const wall = 0xc4a97c;
      const parts = [part(new THREE.CylinderGeometry(7.5, 9, 1.6, 8), 0xa89064, [0, 0.8, 0])];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        parts.push(part(new THREE.BoxGeometry(5.6, 2.4, 0.9), wall, [Math.cos(a) * 6.2, 2.6, Math.sin(a) * 6.2], [0, -a + Math.PI / 2, 0]));
        parts.push(part(new THREE.BoxGeometry(1.6, 3.6, 1.6), mixC(wall, 0x6b5237, 0.1), [Math.cos(a + 0.39) * 6.6, 3.2, Math.sin(a + 0.39) * 6.6]));
      }
      parts.push(part(new THREE.BoxGeometry(4, 4.2, 3.4), wall, [0, 3.7, 0]), part(new THREE.BoxGeometry(4.2, 0.3, 3.6), 0x8a7250, [0, 5.9, 0]));
      return merge(parts);
    }
    case 'greek':
    case 'roman': {
      const marble = 0xeee8da;
      const parts = [part(new THREE.BoxGeometry(7, 0.6, 4.2), 0xd9d0bc, [0, 0.3, 0])];
      for (let i = 0; i < 6; i++) for (const z of [-1.6, 1.6]) parts.push(part(new THREE.CylinderGeometry(0.22, 0.25, 2.6, 6), marble, [-2.8 + i * 1.12, 1.9, z]));
      parts.push(part(new THREE.BoxGeometry(6.6, 0.4, 3.8), marble, [0, 3.4, 0]), part(prism(3.4, 0.9, 2), arch === 'roman' ? 0xa4482f : 0xc8bfa8, [0, 4.0, 0]));
      return merge(parts);
    }
    case 'japanese': {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 4; i++) {
        const s = 1 - i * 0.17;
        parts.push(part(new THREE.BoxGeometry(2.4 * s, 1.3, 2.4 * s), 0x7a3a2a, [0, 0.65 + i * 1.6, 0]));
        parts.push(part(new THREE.ConeGeometry(2.6 * s, 0.6, 4), 0x3e3e44, [0, 1.55 + i * 1.6, 0], [0, Math.PI / 4, 0]));
      }
      parts.push(part(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 4), 0xc9a04a, [0, 7.6, 0]));
      return merge(parts);
    }
    case 'mesoamerican': {
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 5; i++) parts.push(part(new THREE.BoxGeometry(8 - i * 1.4, 1.1, 8 - i * 1.4), mixC(0xcdbb94, 0x9a8a6a, i * 0.08), [0, 0.55 + i * 1.1, 0]));
      parts.push(part(new THREE.BoxGeometry(1.8, 1.4, 1.8), 0xb04a32, [0, 6.2, 0]));
      return merge(parts);
    }
    case 'medieval':
    default:
      return merge([
        part(new THREE.BoxGeometry(5, 2.6, 2.4), 0xcfc3a8, [0, 1.3, 0]),
        part(prism(2.6, 1.4, 1.5), 0x5f5246, [0, 3.2, 0]),
        part(new THREE.BoxGeometry(1.8, 5.2, 1.8), 0xc4b89c, [-3, 2.6, 0]),
        part(new THREE.ConeGeometry(1.35, 3, 4), 0x4d4a48, [-3, 6.7, 0], [0, Math.PI / 4, 0]),
      ]);
  }
}

function tent(v: number): THREE.BufferGeometry {
  const cloth = [0xe8dfc8, 0xd9ccae, 0xcbb994][v % 3]!;
  return v % 2
    ? merge([part(prism(0.7, 0.75, 0.6), cloth, [0, 0.42, 0]), part(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 3), 0x5a4030, [0.72, 0.55, 0])])
    : merge([part(new THREE.ConeGeometry(0.7, 1.1, 7), cloth, [0, 0.55, 0]), part(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 3), 0x5a4030, [0, 1.25, 0])]);
}

function wagon(): THREE.BufferGeometry {
  const wood = 0x7a5534;
  return merge([
    part(new THREE.BoxGeometry(1.2, 0.35, 0.6), wood, [0, 0.45, 0]),
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 7), 0x4f3622, [0.4, 0.22, 0.32], [Math.PI / 2, 0, 0]),
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 7), 0x4f3622, [-0.4, 0.22, 0.32], [Math.PI / 2, 0, 0]),
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 7), 0x4f3622, [0.4, 0.22, -0.32], [Math.PI / 2, 0, 0]),
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 7), 0x4f3622, [-0.4, 0.22, -0.32], [Math.PI / 2, 0, 0]),
    part(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 6, 1, false, 0, Math.PI), 0xe8dfc8, [0, 0.62, 0], [0, 0, Math.PI / 2]),
  ]);
}

/** A point in the scenery band beyond an edge, `d` cells out, `t` (0–1) along it. */
function bandPoint(g: Ground, e: Edge, d: number, t: number): [number, number] {
  switch (e) {
    case 'north':
      return [t * g.w, -d];
    case 'south':
      return [t * g.w, g.h + d];
    case 'west':
      return [-d, t * g.h];
    case 'east':
      return [g.w + d, t * g.h];
  }
}

const compose = (x: number, y: number, z: number, rotY: number, s: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotY, 0)), new THREE.Vector3(s, s, s));

/** Buildings, camps, farmland and reeds around the field. */
function regional(g: Ground, biome: Biome, p: VisualProfile, seas: { e: Edge; at: number }[], seed: number): THREE.Object3D[] {
  const rnd = scatter(seed ^ 0x7e11);
  const out: THREE.Object3D[] = [];
  const dry = (x: number, y: number) => farHeight(g, p, seas, x, y) > WATER_Y + 0.4 && g.slope(x, y) < 0.35;
  const reserved: [number, number, number][] = [];
  const free = (x: number, y: number) => reserved.every(([rx, ry, r]) => Math.hypot(x - rx, y - ry) > r);

  // The town: a landmark and houses around it, beyond its edge (inside the band, or far off).
  if (p.town) {
    const [lx, ly] = bandPoint(g, p.town, 3.2, p.townAt ?? 0.35 + rnd() * 0.3);
    if (dry(lx, ly)) {
      const lm = new THREE.Mesh(landmark(p.arch), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      lm.position.set(lx * CELL, farHeight(g, p, seas, lx, ly) - 0.2, ly * CELL);
      lm.rotation.y = p.town === 'north' || p.town === 'south' ? 0 : Math.PI / 2;
      lm.scale.setScalar(0.62);
      lm.castShadow = true;
      out.push(lm);
      reserved.push([lx, ly, 2.4]);
      const mats: THREE.Matrix4[][] = [[], []];
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 2.2 + rnd() * 3.2;
        const x = lx + Math.cos(a) * r;
        const y = ly + Math.sin(a) * r * 0.7;
        if (g.outside(x, y) < 1.2 || !dry(x, y) || !free(x, y)) continue;
        mats[i % 2]!.push(compose(x * CELL, farHeight(g, p, seas, x, y) - 0.05, y * CELL, Math.floor(rnd() * 4) * (Math.PI / 2), 0.9 + rnd() * 0.5));
      }
      mats.forEach((m, v) => m.length && out.push(instanced(houseGeometry(p.arch, v), m)));
      reserved.push([lx, ly, 6.5]);
    }
  }

  // A camp: rows of tents, wagons, standards (neutral colours: no army is implied).
  if (p.camp) {
    const [cx, cy] = bandPoint(g, p.camp, 3.4, p.campAt ?? 0.5);
    const tents: THREE.Matrix4[][] = [[], [], []];
    const wagons: THREE.Matrix4[] = [];
    const vertical = p.camp === 'east' || p.camp === 'west';
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 9; i++) {
        const along = (i - 4) * 1.1 + (rnd() - 0.5) * 0.3;
        const across = (r - 1.5) * 1.2 + (rnd() - 0.5) * 0.3;
        const x = cx + (vertical ? across : along);
        const y = cy + (vertical ? along : across);
        if (g.outside(x, y) < 1.3 || !dry(x, y)) continue;
        tents[(r + i) % 3]!.push(compose(x * CELL, farHeight(g, p, seas, x, y) - 0.05, y * CELL, vertical ? Math.PI / 2 : 0, 1.4 + rnd() * 0.3));
      }
    for (let i = 0; i < 6; i++) {
      const x = cx + (rnd() - 0.5) * 8;
      const y = cy + (rnd() - 0.5) * 8;
      if (g.outside(x, y) < 1.3 || !dry(x, y)) continue;
      wagons.push(compose(x * CELL, farHeight(g, p, seas, x, y), y * CELL, rnd() * 6, 1.3));
    }
    tents.forEach((m, v) => m.length && out.push(instanced(tent(v), m)));
    if (wagons.length) out.push(instanced(wagon(), wagons));
    reserved.push([cx, cy, 6]);
  }

  // Cliffs: a wall of rock slabs rising beyond one edge (Thermopylae's Kallidromos).
  if (p.cliffs) {
    const parts: THREE.BufferGeometry[] = [];
    const n = 26;
    for (let i = 0; i < n; i++) {
      const t = (i + rnd() * 0.6) / n;
      const d = 2 + rnd() * 3;
      const [x, y] = bandPoint(g, p.cliffs, d, t * 1.3 - 0.15);
      const h = 9 + rnd() * 11 + d * 2;
      const c = mixC(biome.rock, 0x6e6458, rnd() * 0.3);
      parts.push(
        part(new THREE.DodecahedronGeometry(1, 0), c, [x * CELL, farHeight(g, p, seas, x, y) + h * 0.35, y * CELL], [(rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3], [3 + rnd() * 2.5, h * 0.55, 2.6 + rnd() * 2]),
      );
    }
    const m = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.castShadow = true;
    m.name = 'cliffs';
    out.push(m);
  }

  // Farmland in patches of the band: ploughed furrows, wheat, vines or rice paddies.
  if (p.fields) {
    const mats: THREE.Matrix4[] = [];
    for (let y = -SKIRT; y < g.h + SKIRT; y++)
      for (let x = -SKIRT; x < g.w + SKIRT; x++) {
        const out0 = g.outside(x + 0.5, y + 0.5);
        if (out0 < 1.5 || valueNoise(x * 0.35, y * 0.35, 31) < 0.52) continue;
        if (!free(x + 0.5, y + 0.5) || !dry(x + 0.5, y + 0.5)) continue;
        // Rows run one way per patch.
        const turn = hash(Math.floor(x / 3), Math.floor(y / 3), 33) < 0.5 ? 0 : Math.PI / 2;
        const rows = p.fields === 'paddy' ? 1 : p.fields === 'vineyard' ? 3 : 6;
        for (let r = 0; r < rows; r++) {
          const off = rows === 1 ? 0.5 : (r + 0.5) / rows;
          const px = x + (turn ? off : 0.5);
          const py = y + (turn ? 0.5 : off);
          mats.push(compose(px * CELL, farHeight(g, p, seas, px, py) + 0.02, py * CELL, turn, 1));
        }
      }
    const geo =
      p.fields === 'ploughed'
        ? part(new THREE.BoxGeometry(CELL, 0.1, CELL * 0.07), mixC(biome.rough, 0x3e2c1c, 0.4), [0, 0.03, 0])
        : p.fields === 'wheat'
          ? part(new THREE.BoxGeometry(CELL * 0.96, 0.1, CELL * 0.11), mixC(0xd2b05a, biome.grass[0]!, 0.3), [0, 0.04, 0])
          : p.fields === 'vineyard'
            ? merge([0, 1, 2, 3].map((i) => part(new THREE.IcosahedronGeometry(0.32, 0), 0x5f7a3a, [(-1.5 + i) * CELL * 0.24, 0.3, 0], [0.3, i, 0], [1, 0.8, 0.8])))
            : merge([
                part(new THREE.BoxGeometry(CELL * 0.92, 0.06, CELL * 0.92), 0x8fb4a0, [0, 0.05, 0]),
                part(new THREE.BoxGeometry(CELL, 0.16, 0.12), 0x7a6a48, [0, 0.08, CELL * 0.48]),
              ]);
    if (mats.length) out.push(instanced(geo, mats, false));
  }

  // Reeds where water meets land: in river and ford cells next to a bank (no rule changes).
  if (p.reeds) {
    const mats: THREE.Matrix4[] = [];
    for (let y = -SKIRT; y < g.h + SKIRT; y++)
      for (let x = -SKIRT; x < g.w + SKIRT; x++)
        for (let i = 0; i < 10; i++) {
          const px = x + rnd();
          const py = y + rnd();
          const h = g.height(px, py);
          if (h > WATER_Y + 0.2 || h < WATER_Y - 1.0) continue;
          if (g.inside(px, py) && g.terrain(px, py) !== 'river') continue;
          mats.push(
            new THREE.Matrix4().compose(
              new THREE.Vector3(px * CELL, h, py * CELL),
              new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3)),
              new THREE.Vector3(1.2, 0.8 + rnd() * 0.9, 1.2),
            ),
          );
        }
    if (mats.length) out.push(instanced(part(new THREE.ConeGeometry(0.06, 1.1, 3), 0x8f9a4e, [0, 0.5, 0]), mats, false));
  }
  return out;
}

export function buildSurroundings(g: Ground, biome: Biome, seed: number): THREE.Group {
  const group = new THREE.Group();
  const p = biome.profile;
  if (!p) return group;
  const seas = (p.sea ?? []).map((e) => ({ e, at: seaStart(g, e) }));
  group.add(farLand(g, biome, p, seas));
  const sea = farSea(g, biome, seas);
  if (sea) group.add(sea);
  for (const o of silhouettes(g, biome, p, seas, seed)) group.add(o);
  for (const o of regional(g, biome, p, seas, seed)) group.add(o);
  return group;
}
