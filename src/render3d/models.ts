import * as THREE from 'three';
import type { Side, UnitType } from '../core/types';
import { merge, part } from './terrain3d';

/**
 * Low-poly soldier models. Each kind is one merged geometry with baked vertex colours, in a
 * blue and a red version, drawn as instanced meshes. Models face +X (east) and stand on y=0.
 */
export type FigureKind =
  | 'spear'
  | 'sword'
  | 'archer'
  | 'skirmisher'
  | 'pike'
  | 'musket'
  | 'cavalry'
  | 'lightCavalry'
  | 'chariot'
  | 'elephant'
  | 'cannon'
  | 'crew'
  | 'general'
  | 'banner';

export const SIDE_COLORS: Record<Side, { tunic: number; dark: number; trim: number }> = {
  blue: { tunic: 0x2f5d9e, dark: 0x1f3f6e, trim: 0xd9c27a },
  red: { tunic: 0xb23a3a, dark: 0x7a2424, trim: 0xe0c070 },
};

const SKIN = 0xd9a77c;
const METAL = 0x9aa0a6;
const BRONZE = 0xb08a3e;
const WOOD = 0x7a5534;
const LEATHER = 0x5a3d26;
const HORSE = [0x6b4a2e, 0x8a6440, 0x3f2e22];

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1: number, r2: number, h: number, s = 6) => new THREE.CylinderGeometry(r1, r2, h, s);

/** Legs, body, head and helmet of a foot soldier (≈0.55 tall). */
function footman(side: Side, helm = METAL): THREE.BufferGeometry[] {
  const c = SIDE_COLORS[side];
  return [
    part(box(0.09, 0.22, 0.07), LEATHER, [0, 0.11, 0.05]),
    part(box(0.09, 0.22, 0.07), LEATHER, [0, 0.11, -0.05]),
    part(box(0.14, 0.22, 0.2), c.tunic, [0, 0.32, 0]),
    part(new THREE.IcosahedronGeometry(0.075, 0), SKIN, [0, 0.49, 0]),
    part(new THREE.ConeGeometry(0.085, 0.09, 6), helm, [0, 0.555, 0]),
  ];
}

function shield(side: Side, z = 0.13): THREE.BufferGeometry {
  return part(cyl(0.12, 0.12, 0.03, 7), SIDE_COLORS[side].dark, [0.06, 0.32, z], [Math.PI / 2, 0, 0]);
}

function horse(color: number, sc = 1): THREE.BufferGeometry[] {
  const legs: THREE.BufferGeometry[] = [];
  for (const [x, z] of [
    [0.22, 0.08],
    [0.22, -0.08],
    [-0.22, 0.08],
    [-0.22, -0.08],
  ] as const)
    legs.push(part(box(0.06, 0.32, 0.06), color, [x * sc, 0.16, z * sc]));
  return [
    ...legs,
    part(box(0.62 * sc, 0.22, 0.2), color, [0, 0.42, 0]),
    part(box(0.12, 0.28, 0.12), color, [0.33 * sc, 0.58, 0], [0, 0, -0.6]),
    part(box(0.2, 0.1, 0.1), color, [0.45 * sc, 0.7, 0], [0, 0, -0.3]),
    part(box(0.18, 0.05, 0.04), 0x2a1f16, [-0.36 * sc, 0.42, 0], [0, 0, 0.8]),
  ];
}

function rider(side: Side, y = 0.53): THREE.BufferGeometry[] {
  const c = SIDE_COLORS[side];
  return [
    part(box(0.14, 0.22, 0.18), c.tunic, [0, y + 0.11, 0]),
    part(new THREE.IcosahedronGeometry(0.07, 0), SKIN, [0, y + 0.28, 0]),
    part(new THREE.ConeGeometry(0.08, 0.08, 6), METAL, [0, y + 0.34, 0]),
    part(box(0.2, 0.05, 0.24), c.dark, [-0.02, y, 0]),
  ];
}

function build(kind: FigureKind, side: Side): THREE.BufferGeometry {
  const c = SIDE_COLORS[side];
  switch (kind) {
    case 'spear':
      return merge([
        ...footman(side, BRONZE),
        shield(side),
        part(cyl(0.012, 0.012, 1.0, 4), WOOD, [0.1, 0.5, -0.1], [0, 0, -0.25]),
        part(new THREE.ConeGeometry(0.025, 0.08, 4), METAL, [0.22, 0.98, -0.1], [0, 0, -0.25]),
      ]);
    case 'sword':
      return merge([
        ...footman(side),
        part(box(0.04, 0.3, 0.2), c.dark, [0.09, 0.32, 0.12]),
        part(box(0.2, 0.025, 0.025), METAL, [0.14, 0.3, -0.12]),
      ]);
    case 'archer':
      return merge([
        ...footman(side, LEATHER),
        part(new THREE.TorusGeometry(0.2, 0.012, 3, 8, Math.PI), WOOD, [0.12, 0.34, 0.02], [0, Math.PI / 2, Math.PI / 2]),
        part(box(0.06, 0.2, 0.06), LEATHER, [-0.1, 0.38, 0]),
      ]);
    case 'skirmisher':
      return merge([
        ...footman(side, LEATHER),
        part(cyl(0.1, 0.1, 0.03, 6), c.dark, [0.06, 0.3, 0.12], [Math.PI / 2, 0, 0]),
        part(cyl(0.01, 0.01, 0.6, 3), WOOD, [0.05, 0.45, -0.09], [0, 0, -0.5]),
        part(cyl(0.01, 0.01, 0.6, 3), WOOD, [0.03, 0.45, -0.12], [0, 0, -0.45]),
      ]);
    case 'pike':
      return merge([
        ...footman(side, BRONZE),
        part(cyl(0.11, 0.11, 0.03, 7), c.dark, [0.05, 0.32, 0.1], [Math.PI / 2, 0, 0]),
        part(cyl(0.012, 0.012, 1.9, 4), WOOD, [0.55, 0.62, -0.05], [0, 0, -1.25]),
        part(new THREE.ConeGeometry(0.025, 0.1, 4), METAL, [1.46, 0.76, -0.05], [0, 0, -1.25]),
      ]);
    case 'musket':
      return merge([
        ...footman(side, c.dark),
        part(box(0.5, 0.03, 0.03), WOOD, [0.12, 0.42, -0.08], [0, 0, 0.9]),
        part(box(0.06, 0.08, 0.2), 0xe8e0cc, [0.01, 0.38, 0]),
      ]);
    case 'cavalry':
      return merge([
        ...horse(HORSE[0]!),
        ...rider(side),
        part(cyl(0.012, 0.012, 1.1, 4), WOOD, [0.25, 0.75, -0.12], [0, 0, -1.2]),
        part(cyl(0.1, 0.1, 0.03, 7), c.dark, [-0.02, 0.62, 0.12], [Math.PI / 2, 0, 0]),
      ]);
    case 'lightCavalry':
      return merge([
        ...horse(HORSE[1]!, 0.9),
        ...rider(side, 0.5),
        part(new THREE.TorusGeometry(0.16, 0.012, 3, 8, Math.PI), WOOD, [0.08, 0.7, 0.05], [0, Math.PI / 2, Math.PI / 2]),
      ]);
    case 'chariot': {
      const parts: THREE.BufferGeometry[] = [];
      for (const z of [0.16, -0.16]) parts.push(...horse(HORSE[z > 0 ? 0 : 2]!).map((g) => g.translate(0.55, 0, z)));
      parts.push(
        part(box(0.42, 0.25, 0.5), c.tunic, [-0.15, 0.45, 0]),
        part(box(0.44, 0.04, 0.52), WOOD, [-0.15, 0.32, 0]),
        part(cyl(0.24, 0.24, 0.04, 8), WOOD, [-0.15, 0.24, 0.29], [Math.PI / 2, 0, 0]),
        part(cyl(0.24, 0.24, 0.04, 8), WOOD, [-0.15, 0.24, -0.29], [Math.PI / 2, 0, 0]),
        part(box(0.6, 0.04, 0.04), WOOD, [0.2, 0.36, 0]),
      );
      for (const z of [0.1, -0.1]) {
        parts.push(
          part(box(0.12, 0.24, 0.14), c.tunic, [-0.18, 0.7, z]),
          part(new THREE.IcosahedronGeometry(0.07, 0), SKIN, [-0.18, 0.88, z]),
          part(new THREE.ConeGeometry(0.075, 0.08, 6), BRONZE, [-0.18, 0.94, z]),
        );
      }
      return merge(parts);
    }
    case 'elephant': {
      const grey = 0x8a8682;
      const parts: THREE.BufferGeometry[] = [];
      for (const [x, z] of [
        [0.3, 0.17],
        [0.3, -0.17],
        [-0.3, 0.17],
        [-0.3, -0.17],
      ] as const)
        parts.push(part(cyl(0.09, 0.1, 0.6, 6), grey, [x, 0.3, z]));
      parts.push(
        part(box(1.0, 0.6, 0.55), grey, [0, 0.85, 0]),
        part(box(0.35, 0.4, 0.42), grey, [0.6, 1.0, 0]),
        part(cyl(0.05, 0.08, 0.6, 5), grey, [0.8, 0.62, 0], [0, 0, 0.25]),
        part(new THREE.ConeGeometry(0.035, 0.32, 4), 0xf1ead8, [0.78, 0.82, 0.12], [0, 0, -1.9]),
        part(new THREE.ConeGeometry(0.035, 0.32, 4), 0xf1ead8, [0.78, 0.82, -0.12], [0, 0, -1.9]),
        part(box(0.05, 0.36, 0.3), grey, [0.55, 1.05, 0.28]),
        part(box(0.05, 0.36, 0.3), grey, [0.55, 1.05, -0.28]),
        part(box(0.5, 0.25, 0.5), c.tunic, [-0.05, 1.27, 0]),
        part(box(0.56, 0.05, 0.6), c.trim, [-0.05, 1.15, 0]),
        part(box(0.12, 0.22, 0.14), c.dark, [0.35, 1.3, 0]),
        part(new THREE.IcosahedronGeometry(0.07, 0), SKIN, [0.35, 1.48, 0]),
      );
      return merge(parts);
    }
    case 'cannon':
      return merge([
        part(cyl(0.07, 0.09, 0.8, 7), 0x3d3a36, [0.15, 0.32, 0], [0, 0, Math.PI / 2 - 0.08]),
        part(box(0.7, 0.1, 0.22), WOOD, [-0.1, 0.22, 0]),
        part(cyl(0.2, 0.2, 0.05, 8), WOOD, [0, 0.2, 0.17], [Math.PI / 2, 0, 0]),
        part(cyl(0.2, 0.2, 0.05, 8), WOOD, [0, 0.2, -0.17], [Math.PI / 2, 0, 0]),
        part(box(0.6, 0.05, 0.06), WOOD, [-0.5, 0.06, 0], [0, 0, 0.2]),
      ]);
    case 'crew':
      return merge([...footman(side, c.dark), part(cyl(0.012, 0.012, 0.6, 3), WOOD, [0.12, 0.35, -0.08], [0, 0, -0.4])]);
    case 'general':
      return merge([
        ...horse(0xe8e2d4),
        ...rider(side),
        part(new THREE.ConeGeometry(0.09, 0.12, 6), 0xe0b43a, [0, 0.9, 0]),
        part(box(0.05, 0.3, 0.26), c.trim, [-0.1, 0.62, 0]),
      ]);
    case 'banner':
      return merge([
        part(cyl(0.02, 0.02, 1.9, 4), WOOD, [0, 0.95, 0]),
        part(box(0.02, 0.38, 0.55), c.tunic, [0, 1.62, 0.29]),
        part(box(0.025, 0.08, 0.57), c.trim, [0, 1.45, 0.29]),
        part(new THREE.ConeGeometry(0.05, 0.12, 4), 0xe0b43a, [0, 1.95, 0]),
      ]);
  }
}

const cache = new Map<string, THREE.BufferGeometry>();

export function figureGeometry(kind: FigureKind, side: Side): THREE.BufferGeometry {
  const key = `${kind}-${side}`;
  let g = cache.get(key);
  if (!g) {
    g = build(kind, side);
    cache.set(key, g);
  }
  return g;
}

/** How a unit is drawn: which figures, how many at full strength, and its formation. */
export interface FigurePlan {
  kind: FigureKind;
  count: number;
  files: number;
  spacing: number;
  rankSpacing: number;
  /** Extra figures that don't die with strength (cannon crews, the general's banner). */
  extras?: { kind: FigureKind; count: number }[];
  /** Loose order: bigger random offsets. */
  loose: number;
}

export function figurePlan(t: UnitType): FigurePlan {
  switch (t.symbol) {
    case 'spear':
      return { kind: 'spear', count: 24, files: 8, spacing: 0.42, rankSpacing: 0.42, loose: 0.04 };
    case 'pike':
      return { kind: 'pike', count: 28, files: 7, spacing: 0.4, rankSpacing: 0.36, loose: 0.03 };
    case 'infantry':
      return { kind: 'sword', count: 24, files: 8, spacing: 0.42, rankSpacing: 0.44, loose: 0.05 };
    case 'archer':
    case 'crossbow':
      return { kind: 'archer', count: 20, files: 10, spacing: 0.38, rankSpacing: 0.5, loose: 0.08 };
    case 'skirmisher':
      return { kind: 'skirmisher', count: 14, files: 7, spacing: 0.55, rankSpacing: 0.6, loose: 0.22 };
    case 'gun':
      return { kind: 'musket', count: 24, files: 12, spacing: 0.3, rankSpacing: 0.4, loose: 0.03 };
    case 'cavalry':
      return { kind: 'cavalry', count: 10, files: 5, spacing: 0.7, rankSpacing: 0.95, loose: 0.08 };
    case 'lightCavalry':
      return { kind: 'lightCavalry', count: 10, files: 5, spacing: 0.75, rankSpacing: 0.95, loose: 0.2 };
    case 'chariot':
      return { kind: 'chariot', count: 4, files: 4, spacing: 0.85, rankSpacing: 1.3, loose: 0.1 };
    case 'elephant':
      return { kind: 'elephant', count: 4, files: 4, spacing: 0.95, rankSpacing: 1.3, loose: 0.1 };
    case 'artillery':
      return {
        kind: 'cannon',
        count: 2,
        files: 2,
        spacing: 1.4,
        rankSpacing: 1,
        loose: 0,
        extras: [{ kind: 'crew', count: 6 }],
      };
    case 'general':
      return {
        kind: 'cavalry',
        count: 6,
        files: 3,
        spacing: 0.75,
        rankSpacing: 0.9,
        loose: 0.1,
        extras: [
          { kind: 'general', count: 1 },
          { kind: 'banner', count: 1 },
        ],
      };
  }
}
