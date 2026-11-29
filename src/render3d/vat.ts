import * as THREE from 'three';
import type { Side } from '../core/types';
import hopliteMeta from '../assets/models/hoplite.json';
import hopliteBin from '../assets/models/hoplite.bin?url';

/**
 * Baked-animation soldiers (vertex animation textures), test unit: the hoplite built in
 * Blender by scripts/models/build_hoplite.py.
 * - The .bin holds UVs, a decal flag (the shield face), indices and, for every frame of
 *   every clip, every vertex position (16-bit, in the model's bounds).
 * - The positions go into a float texture (one row per frame); a small shader change reads
 *   each vertex's position from the row of the soldier's frame. So a whole formation is one
 *   instanced draw, and each soldier walks, idles or thrusts on its own frame.
 * - Colours come from a painted palette texture (team colours per side) and a row of shield
 *   emblems; each soldier picks an emblem (instance attribute).
 * If the file is not loaded (yet), the game keeps the code-built figure.
 */
export interface VatClip {
  name: string;
  start: number;
  frames: number;
}

interface VatMeta {
  name: string;
  vertices: number;
  indices: number;
  frames: number;
  clips: VatClip[];
  min: number[];
  max: number[];
}

export interface VatModel {
  name: string;
  clips: Record<string, VatClip>;
  geometry: THREE.BufferGeometry;
  texture: THREE.DataTexture;
  frames: number;
  vertices: number;
}

const MODELS: Record<string, { meta: VatMeta; url: string }> = {
  hoplite: { meta: hopliteMeta as VatMeta, url: hopliteBin },
};
const loaded = new Map<string, VatModel>();

/** Starts loading every baked model (call once at start; battles use what has arrived). */
export async function preloadVat(): Promise<void> {
  await Promise.all(
    Object.entries(MODELS).map(async ([name, { meta, url }]) => {
      try {
        const buf = await (await fetch(url)).arrayBuffer();
        loaded.set(name, parse(name, meta, buf));
      } catch {
        /* keep the code-built figures */
      }
    }),
  );
}

export function vatModel(name: string): VatModel | undefined {
  return loaded.get(name);
}

function parse(name: string, m: VatMeta, buf: ArrayBuffer): VatModel {
  const nv = m.vertices;
  let o = 0;
  const uv = new Float32Array(buf, o, nv * 2);
  o += nv * 8;
  const decal = new Uint8Array(buf, o, nv);
  o += nv + ((4 - (nv % 4)) % 4);
  const index = new Uint16Array(buf, o, m.indices);
  o += m.indices * 2 + (m.indices % 2 ? 2 : 0);
  const q = new Uint16Array(buf, o, m.frames * nv * 3);
  // Frames → an RGBA float texture: x = vertex, y = frame.
  const data = new Float32Array(nv * m.frames * 4);
  for (let f = 0; f < m.frames; f++)
    for (let v = 0; v < nv; v++) {
      const s = (f * nv + v) * 3;
      const d = (f * nv + v) * 4;
      for (let a = 0; a < 3; a++) data[d + a] = m.min[a]! + (q[s + a]! / 65535) * (m.max[a]! - m.min[a]!);
      data[d + 3] = 1;
    }
  const tex = new THREE.DataTexture(data, nv, m.frames, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  const g = new THREE.BufferGeometry();
  // The rest position is frame 0 (idle): bounds and the shadow fallback use it.
  const pos = new Float32Array(nv * 3);
  for (let v = 0; v < nv; v++) for (let a = 0; a < 3; a++) pos[v * 3 + a] = data[v * 4 + a]!;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('aDecal', new THREE.BufferAttribute(new Float32Array(decal), 1));
  const vid = new Float32Array(nv);
  for (let v = 0; v < nv; v++) vid[v] = v;
  g.setAttribute('aVid', new THREE.BufferAttribute(vid, 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(index), 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const clips = Object.fromEntries(m.clips.map((c) => [c.name, c]));
  return { name, clips, geometry: g, texture: tex, frames: m.frames, vertices: nv };
}

// ---------- Palette and emblems ----------

const TEAM: Record<Side, { main: string; dark: string; trim: string; shield: string }> = {
  blue: { main: '#2f5d9e', dark: '#1f3f6e', trim: '#d9c27a', shield: '#3a6db0' },
  red: { main: '#b23a3a', dark: '#7a2424', trim: '#e0c070', shield: '#a83a32' },
};
const PALETTE = ['#cfa688', '#b8964e', '#7d5d2c', '#e9dfc6', '#6a4a2e', '#7a5534', '#8e9398', 'team', 'teamDark', 'teamTrim', '#2e2218', '#5a3d26', '#1a1410'];

/** Draws the emblem for slot k (0 lambda, 1 octopus, 2 owl, 3 star) in a 256² square. */
function emblem(g: CanvasRenderingContext2D, k: number, x: number, y: number, side: Side): void {
  const t = TEAM[side];
  const cx = x + 128;
  const cy = y + 128;
  g.fillStyle = k === 2 ? '#e8dcc0' : t.shield;
  g.fillRect(x, y, 256, 256);
  const ink = k === 2 ? t.dark : '#efe3c4';
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (k === 0) {
    // Λ: Lacedaemon.
    g.lineWidth = 30;
    g.beginPath();
    g.moveTo(cx - 62, cy + 70);
    g.lineTo(cx, cy - 72);
    g.lineTo(cx + 62, cy + 70);
    g.stroke();
  } else if (k === 1) {
    // An octopus: a body and eight curling arms.
    g.beginPath();
    g.ellipse(cx, cy - 38, 32, 40, 0, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 11;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.1 + (0.8 * i) / 7);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 18, cy - 10);
      g.quadraticCurveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 30 + 10, cx + Math.cos(a) * 90, cy + Math.sin(a) * 80 - 10);
      g.stroke();
    }
  } else if (k === 2) {
    // Athena's owl.
    g.beginPath();
    g.ellipse(cx, cy + 20, 52, 68, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(cx, cy - 52, 44, 36, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e8dcc0';
    for (const dx of [-18, 18]) {
      g.beginPath();
      g.arc(cx + dx, cy - 54, 13, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = t.dark;
    for (const dx of [-18, 18]) {
      g.beginPath();
      g.arc(cx + dx, cy - 54, 6, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // A sixteen-ray star.
    g.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r = i % 2 ? 34 : 92;
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  }
}

const palettes = new Map<Side, THREE.Texture>();

/** The palette and emblem texture for a side (painted once, shared by every baked model). */
export function paletteTexture(side: Side): THREE.Texture {
  const hit = palettes.get(side);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 1024, 1024);
  const t = TEAM[side];
  PALETTE.forEach((col, i) => {
    g.fillStyle = col === 'team' ? t.main : col === 'teamDark' ? t.dark : col === 'teamTrim' ? t.trim : col;
    g.fillRect((i % 16) * 64, Math.floor(i / 16) * 64, 64, 64);
  });
  for (let k = 0; k < 4; k++) emblem(g, k, k * 256, 512, side);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  palettes.set(side, tex);
  return tex;
}

// ---------- Material ----------

/** Adds the vertex-animation lookup (and the emblem choice) to a material's shader. */
function patch(mat: THREE.Material, model: VatModel, emblems: boolean): void {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uVat = { value: model.texture };
    sh.uniforms.uVatSize = { value: new THREE.Vector2(model.vertices, model.frames) };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D uVat;
uniform vec2 uVatSize;
attribute float aVid;
attribute float aFrame;
attribute float aDecal;
attribute float aEmblem;`,
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed = texture2D(uVat, vec2((aVid + 0.5) / uVatSize.x, (aFrame + 0.5) / uVatSize.y)).xyz;`,
      );
    if (emblems)
      sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x += aDecal * aEmblem * 0.25;\n#endif`);
  };
  mat.customProgramCacheKey = () => `vat-${model.name}-${emblems}`;
}

/** An instanced mesh of `count` soldiers of a baked model for one side. */
export function vatMesh(model: VatModel, side: Side, count: number): THREE.InstancedMesh {
  const geo = model.geometry.clone();
  geo.setAttribute('aFrame', new THREE.InstancedBufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aEmblem', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
  const mat = new THREE.MeshLambertMaterial({ map: paletteTexture(side), flatShading: true });
  patch(mat, model, true);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  patch(depth, model, false);
  mesh.customDepthMaterial = depth;
  return mesh;
}
