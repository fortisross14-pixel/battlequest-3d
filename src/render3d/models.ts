import * as THREE from 'three';
import type { Side, UnitType } from '../core/types';
import { merge, part } from './terrain3d';
import { vatModel } from './vat';

/**
 * Low-poly soldier models. Each kind is one merged geometry with baked vertex colours, in a
 * blue and a red version, drawn as instanced meshes. Models face +X (east) and stand on y=0.
 */
type BaseKind =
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

/** A base kind, or a historical variant (Wave B: see VARIANTS below). */
export type FigureKind = string;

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
  const v = VARIANTS[kind];
  if (v) return merge(v(side));
  switch (kind as BaseKind) {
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
  return merge(footman(side));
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
  extras?: { kind: FigureKind; count: number; /** Baked model that draws it (the kind still places it). */ model?: string }[];
  /** Loose order: bigger random offsets. */
  loose: number;
  /** Horses: the gait and fall animations (defaults by kind). */
  mounted?: boolean;
  /** Baked models: the shield emblems the men pick from (slots of the model's emblem row). */
  vatEmblems?: number[];
}

/**
 * Troops drawn by a baked Blender model (Wave B test unit), when it has loaded; `emblem`
 * fixes the shield design (0 lambda, 1 octopus, 2 owl, 3 star), otherwise each man has his own.
 */
export const VAT_BY_UNIT: Record<string, { model: string; emblems?: number[]; mounted?: boolean }> = {
  // Horses, chariots, elephants and guns (Session 3). Riders' emblem slot also picks the
  // horse coat (0 bay, 1 chestnut, 2 grey, 3 black).
  bronzeAgeChariots: { model: 'chariotArcher', mounted: true },
  chariots: { model: 'chariotArcher', mounted: true },
  scythedChariots: { model: 'scythedChariot', mounted: true },
  antiquityLightCavalry: { model: 'lightHorseJav', mounted: true },
  lightCavalry: { model: 'lightHorseJav', mounted: true },
  classicalLightCavalry: { model: 'numidian', mounted: true },
  carthaginianCavalry: { model: 'iberianHorse', mounted: true },
  companionCavalry: { model: 'companion', mounted: true },
  heavyCavalry: { model: 'companion', mounted: true },
  parthianHorseArchers: { model: 'horseArcherCap', mounted: true },
  turkicHorseArchers: { model: 'horseArcherFur', mounted: true, emblems: [0, 1, 2] },
  mongolHorseArchers: { model: 'horseArcherFur', mounted: true },
  cataphracts: { model: 'cataphract', mounted: true },
  indianElephants: { model: 'warElephant', mounted: true },
  classicalElephants: { model: 'warElephant', mounted: true },
  hindustaniElephants: { model: 'warElephant', mounted: true },
  warElephants: { model: 'warElephant', mounted: true },
  earlyMedievalLightCavalry: { model: 'earlyHorse', mounted: true },
  normanKnights: { model: 'norman', mounted: true },
  seljukHeavyCavalry: { model: 'turbanHeavy', mounted: true },
  mamlukCavalry: { model: 'turbanHeavy', mounted: true, emblems: [0, 2] },
  crusaderKnights: { model: 'crusader', mounted: true },
  teutonicKnights: { model: 'crusader', mounted: true, emblems: [2, 3] },
  medievalLightCavalry: { model: 'hobelar', mounted: true },
  feudalKnights: { model: 'knight', mounted: true },
  explorationLightCavalry: { model: 'lightLancer', mounted: true },
  explorationMenAtArms: { model: 'gendarme', mounted: true },
  gendarmes: { model: 'gendarme', mounted: true },
  sipahis: { model: 'sipahi', mounted: true },
  explorationFieldGuns: { model: 'fieldGun' },
  fieldArtillery: { model: 'fieldGun' },
  generalGuard: { model: 'guardRider', mounted: true },

  // Age 0 (emblem row 0: 2 cowhide, 3 plain)
  bronzeAgeSpearmen: { model: 'egyptSpear', emblems: [2, 2, 3] },
  bronzeAgeArchers: { model: 'egyptArcher' },
  // Age 1 (emblem row 1: 0 lambda, 1 octopus, 2 owl, 3 star)
  antiquitySpearmen: { model: 'hoplite' },
  antiquityArchers: { model: 'greekArcher' },
  antiquitySkirmishers: { model: 'peltast', emblems: [1, 2, 3] },
  hoplitePhalanx: { model: 'hoplite' },
  persianShieldArchers: { model: 'sparabara' },
  spartanHoplites: { model: 'hoplite', emblems: [0] },
  macedonianPhalanx: { model: 'sarissa', emblems: [3] },
  thebanSacredBand: { model: 'sacredBand', emblems: [3] },
  // Age 2 (emblem row 0: 0 thunderbolt, 1 wreath)
  classicalSpearmen: { model: 'italicSpear', emblems: [1, 3] },
  classicalArchers: { model: 'greekArcher' },
  classicalSkirmishers: { model: 'velite', emblems: [3] },
  romanLegionaries: { model: 'legionary', emblems: [0, 0, 1] },
  hellenisticPhalanx: { model: 'sarissa', emblems: [3, 1] },
  romanAuxiliaries: { model: 'auxArcher', emblems: [3] },
  legioX: { model: 'legioX', emblems: [0] },
  // Age 3 (emblem row 2: 0 cross, 1 saltire, 2 chevron, 3 roundel)
  earlyMedievalSpearmen: { model: 'earlySpear', emblems: [3, 1, 2] },
  earlyMedievalArchers: { model: 'earlyArcher' },
  earlyMedievalSkirmishers: { model: 'earlySkirm', emblems: [3] },
  frankishHeavyInfantry: { model: 'frankish', emblems: [0, 2, 3] },
  byzantineSpearmen: { model: 'byzantine', emblems: [0, 3] },
  varangianGuard: { model: 'varangian', emblems: [3, 1] },
  // Age 4
  medievalSpearmen: { model: 'medSpear', emblems: [0, 1, 2] },
  medievalArchers: { model: 'longbow' },
  medievalCrossbowmen: { model: 'crossbowman' },
  scottishSchiltron: { model: 'schiltron' },
  longbowmen: { model: 'longbow' },
  dismountedMenAtArms: { model: 'menAtArms' },
  englishLongbowElite: { model: 'longbowElite' },
  genoeseCrossbowmen: { model: 'genoese', emblems: [0] },
  // Age 5
  explorationPikemen: { model: 'halberdier' },
  explorationArquebusiers: { model: 'arquebusier' },
  swissPikemen: { model: 'pikeman' },
  landsknechts: { model: 'landsknecht' },
  spanishArquebusiers: { model: 'arquebusier' },
  janissaries: { model: 'janissary' },
  samurai: { model: 'samurai' },
  mexicaWarriors: { model: 'mexica', emblems: [3] },
  eagleJaguarWarriors: { model: 'eagleJaguar', emblems: [3] },
};

export function figurePlan(t: UnitType): FigurePlan {
  const vat = VAT_BY_UNIT[t.id];
  if (vat && vatModel(vat.model)) {
    const b = basePlan(t);
    const v = VARIANT_BY_UNIT[t.id];
    const plan: FigurePlan = { ...b, ...(v?.plan ?? {}), kind: `vat_${vat.model}`, mounted: vat.mounted ?? false, vatEmblems: vat.emblems };
    plan.extras = plan.extras?.map((e) => {
      const model = VAT_EXTRA[e.kind];
      return model && vatModel(model) ? { ...e, model } : e;
    });
    if (v?.legendary) plan.extras = [...(plan.extras ?? []), { kind: 'pennon', count: 1 }];
    return plan;
  }
  const base = basePlan(t);
  const v = VARIANT_BY_UNIT[t.id];
  if (!v) return base;
  const plan: FigurePlan = { ...base, kind: v.kind, mounted: v.mounted ?? MOUNTED_BASE.has(base.kind), ...(v.plan ?? {}) };
  // Legendary troops carry their own standard in the front rank.
  if (v.legendary) plan.extras = [...(plan.extras ?? []), { kind: 'pennon', count: 1 }];
  return plan;
}

/** Extras drawn by a baked model: the gun crews and the general himself. */
const VAT_EXTRA: Partial<Record<FigureKind, string>> = { crew: 'gunner', general: 'generalRider' };

const MOUNTED_BASE = new Set<FigureKind>(['cavalry', 'lightCavalry', 'chariot', 'elephant']);

function basePlan(t: UnitType): FigurePlan {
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

// ---------- Historical variants (Wave B) ----------
//
// Each troop with a clear historical look gets its own figure, built from a few reusable
// parts (bodies, helmets, shields, weapons, horse gear). Gameplay types are unchanged:
// a variant only swaps the figure (and, for deep formations, the rank layout). Team colours
// stay on tunics, shields or cloth so blue and red still read at a glance. Troops without a
// variant keep the role figure above.

const GOLD = 0xe0b43a;
const WHITE = 0xece6d6;
const WICKER = 0xb8945a;
const IRON = 0x6f7378;
const LACQUER = 0x3a2a24;

/** A foot soldier's legs, body and head, without a helmet. */
function body(side: Side, o: { tunic?: number; legs?: number; skirt?: number } = {}): THREE.BufferGeometry[] {
  const c = SIDE_COLORS[side];
  const parts = [
    part(box(0.09, 0.22, 0.07), o.legs ?? LEATHER, [0, 0.11, 0.05]),
    part(box(0.09, 0.22, 0.07), o.legs ?? LEATHER, [0, 0.11, -0.05]),
    part(box(0.14, 0.22, 0.2), o.tunic ?? c.tunic, [0, 0.32, 0]),
    part(new THREE.IcosahedronGeometry(0.075, 0), SKIN, [0, 0.49, 0]),
  ];
  if (o.skirt !== undefined) parts.push(part(box(0.16, 0.08, 0.22), o.skirt, [0, 0.2, 0]));
  return parts;
}

// Helmets and hats (on a head at y ≈ 0.49).
const helm = {
  corinthian: (crest: number) => [
    part(new THREE.SphereGeometry(0.085, 6, 4, 0, Math.PI * 2, 0, Math.PI / 1.6), BRONZE, [0, 0.5, 0]),
    part(box(0.2, 0.06, 0.03), crest, [-0.01, 0.6, 0]),
  ],
  crestTransverse: (crest: number) => [
    part(new THREE.SphereGeometry(0.085, 6, 4, 0, Math.PI * 2, 0, Math.PI / 1.6), BRONZE, [0, 0.5, 0]),
    part(box(0.03, 0.07, 0.22), crest, [0, 0.6, 0]),
  ],
  phrygian: () => [part(new THREE.ConeGeometry(0.085, 0.14, 6), BRONZE, [0.015, 0.56, 0], [0, 0, -0.35])],
  galea: (crest: number) => [
    part(new THREE.SphereGeometry(0.085, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), METAL, [0, 0.52, 0]),
    part(box(0.04, 0.05, 0.03), crest, [0, 0.61, 0]),
    part(box(0.05, 0.08, 0.18), METAL, [0, 0.47, 0]),
  ],
  nasal: () => [part(new THREE.ConeGeometry(0.085, 0.13, 6), IRON, [0, 0.56, 0]), part(box(0.015, 0.06, 0.015), IRON, [0.08, 0.49, 0])],
  great: () => [part(cyl(0.08, 0.08, 0.13, 6), METAL, [0, 0.52, 0])],
  kettle: () => [part(cyl(0.14, 0.14, 0.015, 8), IRON, [0, 0.53, 0]), part(new THREE.SphereGeometry(0.075, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), IRON, [0, 0.53, 0])],
  morion: (plume?: number) => [
    part(new THREE.SphereGeometry(0.09, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), METAL, [0, 0.53, 0]),
    part(box(0.24, 0.015, 0.14), METAL, [0, 0.53, 0]),
    part(box(0.12, 0.04, 0.012), METAL, [0, 0.6, 0]),
    ...(plume !== undefined ? [part(box(0.05, 0.1, 0.03), plume, [-0.05, 0.66, 0], [0, 0, 0.5])] : []),
  ],
  beret: (c: number) => [part(cyl(0.12, 0.1, 0.05, 8), c, [0, 0.56, 0], [0, 0, 0.15]), part(box(0.16, 0.02, 0.02), WHITE, [-0.06, 0.62, 0.05], [0, 0.4, 0.6])],
  bork: () => [part(cyl(0.07, 0.08, 0.2, 6), WHITE, [-0.02, 0.62, 0], [0, 0, 0.25]), part(box(0.14, 0.18, 0.03), WHITE, [-0.1, 0.55, 0], [0, 0, 0.5])],
  kabuto: () => [
    part(new THREE.SphereGeometry(0.09, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), LACQUER, [0, 0.52, 0]),
    part(cyl(0.13, 0.15, 0.03, 8), LACQUER, [0, 0.5, 0], [0, 0, 0.25]),
    part(new THREE.TorusGeometry(0.06, 0.01, 3, 8, Math.PI), GOLD, [0.06, 0.6, 0], [0, Math.PI / 2, 0]),
  ],
  jingasa: () => [part(new THREE.ConeGeometry(0.15, 0.07, 8), LACQUER, [0, 0.57, 0])],
  turban: () => [part(new THREE.IcosahedronGeometry(0.085, 0), WHITE, [0, 0.55, 0], [0, 0, 0], [1, 0.8, 1]), part(new THREE.ConeGeometry(0.03, 0.1, 4), METAL, [0, 0.65, 0])],
  furHat: () => [part(new THREE.ConeGeometry(0.08, 0.14, 6), 0x7a5a3a, [0, 0.58, 0]), part(cyl(0.09, 0.09, 0.04, 6), 0x4a3524, [0, 0.52, 0])],
  wig: () => [part(box(0.1, 0.1, 0.17), 0x2a221c, [-0.015, 0.5, 0])],
  feathers: (c: number) => [part(new THREE.ConeGeometry(0.05, 0.16, 4), c, [-0.02, 0.62, 0.05], [0.4, 0, 0.2]), part(new THREE.ConeGeometry(0.05, 0.16, 4), 0x3f8a5a, [-0.02, 0.62, -0.05], [-0.4, 0, 0.2]), part(box(0.12, 0.05, 0.18), GOLD, [0, 0.54, 0])],
  cap: () => [part(new THREE.SphereGeometry(0.08, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), 0x6a5a3a, [0, 0.52, 0])],
};

// Shields (held on the left, +z side).
const shieldOf = {
  aspis: (side: Side, rim = BRONZE) => [part(cyl(0.17, 0.17, 0.03, 10), rim, [0.08, 0.33, 0.13], [Math.PI / 2, 0, 0]), part(cyl(0.12, 0.12, 0.035, 10), SIDE_COLORS[side].tunic, [0.08, 0.33, 0.135], [Math.PI / 2, 0, 0])],
  scutum: (side: Side, trim = SIDE_COLORS[side].trim) => [
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 8, 1, true, -0.6, 1.2), SIDE_COLORS[side].tunic, [-0.05, 0.3, 0.02], [0, Math.PI / 2, 0]),
    part(new THREE.IcosahedronGeometry(0.035, 0), trim, [0.11, 0.3, 0.13]),
  ],
  kite: (side: Side) => [part(new THREE.ConeGeometry(0.13, 0.42, 4), SIDE_COLORS[side].tunic, [0.08, 0.3, 0.13], [Math.PI, 0, 0], [1, 1, 0.25])],
  heater: (side: Side, mark?: number) => [
    part(box(0.03, 0.22, 0.17), SIDE_COLORS[side].tunic, [0.08, 0.36, 0.13]),
    ...(mark !== undefined ? [part(box(0.035, 0.2, 0.04), mark, [0.08, 0.36, 0.13]), part(box(0.035, 0.04, 0.15), mark, [0.08, 0.4, 0.13])] : []),
  ],
  tall: (side: Side) => [part(box(0.03, 0.38, 0.18), SIDE_COLORS[side].dark, [0.08, 0.32, 0.13]), part(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 8, 1, false, 0, Math.PI), SIDE_COLORS[side].dark, [0.08, 0.51, 0.13], [0, 0, Math.PI / 2])],
  spara: () => [part(box(0.03, 0.55, 0.32), WICKER, [0.22, 0.3, 0.02])],
  pavise: (side: Side) => [part(box(0.03, 0.5, 0.26), SIDE_COLORS[side].tunic, [-0.14, 0.32, 0], [0, 0, 0.2]), part(box(0.035, 0.08, 0.27), SIDE_COLORS[side].trim, [-0.14, 0.45, 0], [0, 0, 0.2])],
  chimalli: (side: Side) => [part(cyl(0.13, 0.13, 0.03, 10), SIDE_COLORS[side].tunic, [0.08, 0.33, 0.13], [Math.PI / 2, 0, 0]), part(box(0.03, 0.04, 0.26), GOLD, [0.08, 0.2, 0.13])],
};

// Weapons.
const spearUp = (len = 1.0) => [part(cyl(0.012, 0.012, len, 4), WOOD, [0.1, 0.5, -0.1], [0, 0, -0.25]), part(new THREE.ConeGeometry(0.025, 0.08, 4), METAL, [0.1 + len * 0.12, 0.48 + len * 0.48, -0.1], [0, 0, -0.25])];
const pikeLevel = (len: number, tilt = -1.25) => {
  const dx = Math.sin(-tilt) * len * 0.5;
  const dy = Math.cos(-tilt) * len * 0.5;
  return [part(cyl(0.012, 0.012, len, 4), WOOD, [dx * 0.85, 0.42 + dy * 0.85, -0.05], [0, 0, tilt]), part(new THREE.ConeGeometry(0.025, 0.1, 4), METAL, [dx * 1.75, 0.42 + dy * 1.75, -0.05], [0, 0, tilt])];
};
const sword = () => [part(box(0.2, 0.025, 0.025), METAL, [0.14, 0.3, -0.12])];
const axe = () => [part(cyl(0.012, 0.012, 0.8, 4), WOOD, [0.06, 0.45, -0.1], [0, 0, -0.2]), part(box(0.09, 0.12, 0.02), METAL, [0.13, 0.83, -0.1])];
const bow = (r = 0.2) => [part(new THREE.TorusGeometry(r, 0.012, 3, 8, Math.PI), WOOD, [0.12, 0.34, 0.02], [0, Math.PI / 2, Math.PI / 2])];
const crossbow = () => [part(box(0.32, 0.03, 0.04), WOOD, [0.15, 0.36, 0], [0, 0, 0.15]), part(box(0.03, 0.02, 0.3), WOOD, [0.28, 0.38, 0])];
const musket = (len = 0.5) => [part(box(len, 0.03, 0.03), WOOD, [0.12, 0.42, -0.08], [0, 0, 0.9])];
const quiver = () => [part(box(0.06, 0.2, 0.06), LEATHER, [-0.1, 0.38, 0])];
const cloak = (c: number) => [part(box(0.03, 0.3, 0.22), c, [-0.09, 0.31, 0])];
const sashimono = (side: Side) => [part(cyl(0.008, 0.008, 0.45, 3), WOOD, [-0.1, 0.62, 0]), part(box(0.012, 0.22, 0.12), SIDE_COLORS[side].tunic, [-0.1, 0.72, 0.065])];

/** A horse with optional cloth (caparison) or armour (barding). */
function mount(color: number, o: { cloth?: number; trim?: number; barding?: boolean; sc?: number } = {}): THREE.BufferGeometry[] {
  const sc = o.sc ?? 1;
  const parts = horse(o.barding ? IRON : color, sc);
  if (o.cloth !== undefined) {
    parts.push(part(box(0.66 * sc, 0.26, 0.26), o.cloth, [0, 0.38, 0]));
    if (o.trim !== undefined) parts.push(part(box(0.67 * sc, 0.04, 0.27), o.trim, [0, 0.26, 0]));
  }
  return parts;
}

/** A rider's body; the helmet goes on at y + 0.28. */
function riderBody(side: Side, o: { tunic?: number; y?: number } = {}): THREE.BufferGeometry[] {
  const y = o.y ?? 0.53;
  return [
    part(box(0.14, 0.22, 0.18), o.tunic ?? SIDE_COLORS[side].tunic, [0, y + 0.11, 0]),
    part(new THREE.IcosahedronGeometry(0.07, 0), SKIN, [0, y + 0.28, 0]),
    part(box(0.2, 0.05, 0.24), SIDE_COLORS[side].dark, [-0.02, y, 0]),
  ];
}
/** Helmet parts are built for a foot soldier's head (0.49): lift them onto a rider's (0.81). */
const onRider = (parts: THREE.BufferGeometry[], dy = 0.32) => parts.map((g) => g.translate(0, dy, 0));
const lance = (len = 1.2) => [part(cyl(0.012, 0.012, len, 4), WOOD, [0.28, 0.76, -0.12], [0, 0, -1.25])];

type Builder = (side: Side) => THREE.BufferGeometry[];

const VARIANTS: Record<string, Builder> = {
  egyptian: (s) => [...body(s, { skirt: WHITE }), ...helm.wig(), ...shieldOf.tall(s), ...spearUp()],
  hoplite: (s) => [...body(s), ...helm.corinthian(SIDE_COLORS[s].trim), ...shieldOf.aspis(s), ...spearUp(1.05)],
  spartan: (s) => [...body(s), ...cloak(SIDE_COLORS[s].dark), ...helm.crestTransverse(0xa8322c), ...shieldOf.aspis(s), ...spearUp(1.05)],
  sarissa: (s) => [...body(s), ...helm.phrygian(), part(cyl(0.09, 0.09, 0.03, 8), SIDE_COLORS[s].dark, [0.06, 0.34, 0.1], [Math.PI / 2, 0, 0]), ...pikeLevel(2.8, -1.15)],
  byzantine: (s) => [...body(s), ...helm.nasal(), ...shieldOf.kite(s), ...spearUp()],
  schiltron: (s) => [...body(s, { tunic: SIDE_COLORS[s].dark }), ...helm.kettle(), ...pikeLevel(1.9)],
  legionary: (s) => [...body(s), part(box(0.15, 0.12, 0.21), METAL, [0, 0.37, 0]), ...helm.galea(SIDE_COLORS[s].trim), ...shieldOf.scutum(s), ...sword()],
  legioX: (s) => [...body(s), part(box(0.15, 0.12, 0.21), METAL, [0, 0.37, 0]), ...helm.galea(GOLD), ...shieldOf.scutum(s, GOLD), part(box(0.01, 0.03, 0.36), GOLD, [0.15, 0.4, 0.06]), ...sword()],
  menAtArms: (s) => [...body(s), part(box(0.15, 0.16, 0.21), IRON, [0, 0.34, 0]), ...helm.nasal(), ...shieldOf.kite(s), ...sword()],
  varangian: (s) => [...body(s), part(box(0.15, 0.16, 0.21), IRON, [0, 0.34, 0]), ...helm.nasal(), ...shieldOf.aspis(s, IRON), ...axe()],
  plateFoot: (s) => [...body(s, { tunic: METAL, legs: METAL }), part(box(0.02, 0.2, 0.18), SIDE_COLORS[s].tunic, [0.075, 0.3, 0]), ...helm.great(), part(cyl(0.012, 0.012, 0.9, 4), WOOD, [0.12, 0.48, -0.1], [0, 0, -0.2]), part(box(0.1, 0.06, 0.02), METAL, [0.2, 0.9, -0.1])],
  crossbowman: (s) => [...body(s), ...helm.kettle(), ...crossbow(), ...quiver()],
  genoese: (s) => [...body(s), ...helm.kettle(), ...crossbow(), ...shieldOf.pavise(s)],
  longbowman: (s) => [...body(s), ...helm.cap(), ...bow(0.3), ...quiver()],
  longbowElite: (s) => [...body(s, { tunic: WHITE }), part(box(0.02, 0.2, 0.06), SIDE_COLORS[s].tunic, [0.075, 0.32, 0]), ...helm.kettle(), ...bow(0.32), ...quiver()],
  sparabara: (s) => [...body(s), ...helm.cap(), ...shieldOf.spara(), ...bow(0.18)],
  pikeman: (s) => [...body(s), part(box(0.15, 0.12, 0.21), METAL, [0, 0.37, 0]), ...helm.morion(), ...pikeLevel(2.2)],
  landsknecht: (s) => [...body(s, { legs: SIDE_COLORS[s].trim }), part(box(0.16, 0.08, 0.23), SIDE_COLORS[s].trim, [0, 0.38, 0]), ...helm.beret(SIDE_COLORS[s].dark), ...pikeLevel(2.2)],
  arquebusier: (s) => [...body(s), ...helm.morion(SIDE_COLORS[s].trim), ...musket(), part(box(0.06, 0.08, 0.2), 0xe8e0cc, [0.01, 0.38, 0])],
  janissary: (s) => [...body(s, { tunic: SIDE_COLORS[s].tunic }), part(box(0.16, 0.06, 0.22), GOLD, [0, 0.24, 0]), ...helm.bork(), ...musket(0.62)],
  samurai: (s) => [...body(s, { tunic: LACQUER }), part(box(0.15, 0.12, 0.22), SIDE_COLORS[s].tunic, [0, 0.36, 0]), ...helm.kabuto(), ...sashimono(s), part(box(0.24, 0.02, 0.02), METAL, [0.16, 0.36, -0.1], [0, 0, 0.5])],
  mexica: (s) => [...body(s, { tunic: WHITE }), ...helm.feathers(SIDE_COLORS[s].tunic), ...shieldOf.chimalli(s), part(box(0.24, 0.04, 0.05), 0x3a2a1e, [0.15, 0.32, -0.12])],
  eagleJaguar: (s) => [...body(s), part(new THREE.ConeGeometry(0.09, 0.1, 5), 0xc89a3a, [0.03, 0.57, 0], [0, 0, -0.6]), ...helm.feathers(SIDE_COLORS[s].trim), ...shieldOf.chimalli(s), part(box(0.24, 0.04, 0.05), 0x3a2a1e, [0.15, 0.32, -0.12])],
  // Horse.
  companion: (s) => [...mount(HORSE[2]!, { cloth: SIDE_COLORS[s].dark, trim: GOLD }), ...riderBody(s), ...onRider([part(new THREE.SphereGeometry(0.09, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), GOLD, [0, 0.5, 0]), part(cyl(0.12, 0.12, 0.015, 8), GOLD, [0, 0.5, 0])]), ...lance(1.3)],
  cataphract: (s) => [...mount(HORSE[0]!, { barding: true }), ...riderBody(s, { tunic: METAL }), part(box(0.02, 0.12, 0.2), SIDE_COLORS[s].tunic, [0.075, 0.66, 0]), ...onRider(helm.great()), ...lance(1.4)],
  knight: (s) => [...mount(HORSE[0]!, { cloth: SIDE_COLORS[s].tunic, trim: SIDE_COLORS[s].trim }), ...riderBody(s), ...onRider(helm.great()), ...onRider(shieldOf.heater(s), 0.3), ...lance(1.35)],
  crusader: (s) => [...mount(0xe8e2d4, { cloth: SIDE_COLORS[s].tunic, trim: WHITE }), ...riderBody(s, { tunic: WHITE }), part(box(0.02, 0.16, 0.05), SIDE_COLORS[s].tunic, [0.075, 0.65, 0]), part(box(0.02, 0.05, 0.16), SIDE_COLORS[s].tunic, [0.075, 0.69, 0]), ...onRider(helm.great()), ...lance(1.35)],
  plateKnight: (s) => [...mount(HORSE[1]!, { barding: true, cloth: SIDE_COLORS[s].tunic }), ...riderBody(s, { tunic: METAL }), ...onRider(helm.great()), part(box(0.05, 0.12, 0.04), SIDE_COLORS[s].trim, [-0.04, 0.98, 0], [0, 0, 0.4]), ...lance(1.4)],
  mamluk: (s) => [...mount(HORSE[1]!, { cloth: SIDE_COLORS[s].dark, trim: GOLD }), ...riderBody(s), ...onRider(helm.turban()), ...lance(1.2), part(cyl(0.1, 0.1, 0.03, 8), SIDE_COLORS[s].tunic, [-0.02, 0.62, 0.12], [Math.PI / 2, 0, 0])],
  sipahi: (s) => [...mount(HORSE[1]!, { sc: 0.9 }), ...riderBody(s, { y: 0.5 }), ...onRider(helm.turban(), 0.29), ...lance(1.1)],
  horseArcher: (s) => [...mount(HORSE[1]!, { sc: 0.9 }), ...riderBody(s, { y: 0.5 }), ...onRider(helm.furHat(), 0.29), part(new THREE.TorusGeometry(0.16, 0.012, 3, 8, Math.PI), WOOD, [0.08, 0.7, 0.05], [0, Math.PI / 2, Math.PI / 2])],
  scythed: (s) => {
    const parts = merge([...horse(HORSE[0]!).map((g) => g.translate(0.55, 0, 0.16)), ...horse(HORSE[2]!).map((g) => g.translate(0.55, 0, -0.16))]);
    return [
      parts,
      part(box(0.42, 0.25, 0.5), SIDE_COLORS[s].tunic, [-0.15, 0.45, 0]),
      part(cyl(0.24, 0.24, 0.04, 8), WOOD, [-0.15, 0.24, 0.29], [Math.PI / 2, 0, 0]),
      part(cyl(0.24, 0.24, 0.04, 8), WOOD, [-0.15, 0.24, -0.29], [Math.PI / 2, 0, 0]),
      part(box(0.04, 0.03, 0.5), METAL, [-0.15, 0.24, 0.56]),
      part(box(0.04, 0.03, 0.5), METAL, [-0.15, 0.24, -0.56]),
      part(box(0.6, 0.04, 0.04), WOOD, [0.2, 0.36, 0]),
      part(box(0.12, 0.24, 0.14), SIDE_COLORS[s].tunic, [-0.18, 0.7, 0]),
      part(new THREE.IcosahedronGeometry(0.07, 0), SKIN, [-0.18, 0.88, 0]),
    ];
  },
  // A legendary unit's standard: a tall pole, a swallow-tailed pennon, a gold finial.
  pennon: (s) => [
    part(cyl(0.02, 0.02, 2.3, 4), WOOD, [0, 1.15, 0]),
    part(box(0.02, 0.32, 0.5), SIDE_COLORS[s].tunic, [0, 1.98, 0.26]),
    part(box(0.022, 0.12, 0.18), SIDE_COLORS[s].tunic, [0, 1.92, 0.58]),
    part(box(0.025, 0.05, 0.52), GOLD, [0, 1.82, 0.26]),
    part(new THREE.OctahedronGeometry(0.09, 0), GOLD, [0, 2.38, 0]),
  ],
};

interface VariantSpec {
  kind: string;
  legendary?: boolean;
  mounted?: boolean;
  plan?: Partial<Pick<FigurePlan, 'count' | 'files' | 'spacing' | 'rankSpacing' | 'loose'>>;
}

/** Era troops with their own look (by troop id); others keep the role figure. */
const VARIANT_BY_UNIT: Record<string, VariantSpec> = {
  bronzeAgeSpearmen: { kind: 'egyptian' },
  antiquitySpearmen: { kind: 'hoplite' },
  hoplitePhalanx: { kind: 'hoplite', plan: { files: 8, count: 32, rankSpacing: 0.36 } },
  spartanHoplites: { kind: 'spartan', plan: { files: 8, count: 32, rankSpacing: 0.36 } },
  thebanSacredBand: { kind: 'hoplite', plan: { files: 6, count: 30, rankSpacing: 0.34 } },
  macedonianPhalanx: { kind: 'sarissa', plan: { files: 6, count: 36, spacing: 0.36, rankSpacing: 0.3 } },
  hellenisticPhalanx: { kind: 'sarissa', plan: { files: 6, count: 36, spacing: 0.36, rankSpacing: 0.3 } },
  companionCavalry: { kind: 'companion', legendary: true },
  persianShieldArchers: { kind: 'sparabara' },
  scythedChariots: { kind: 'scythed' },
  romanLegionaries: { kind: 'legionary', plan: { files: 8, count: 24, spacing: 0.46, rankSpacing: 0.48 } },
  legioX: { kind: 'legioX', legendary: true, plan: { files: 8, count: 24, spacing: 0.46, rankSpacing: 0.48 } },
  cataphracts: { kind: 'cataphract' },
  frankishHeavyInfantry: { kind: 'menAtArms' },
  byzantineSpearmen: { kind: 'byzantine' },
  varangianGuard: { kind: 'varangian' },
  normanKnights: { kind: 'knight' },
  seljukHeavyCavalry: { kind: 'mamluk' },
  crusaderKnights: { kind: 'crusader', legendary: true },
  turkicHorseArchers: { kind: 'horseArcher' },
  parthianHorseArchers: { kind: 'horseArcher' },
  mongolHorseArchers: { kind: 'horseArcher' },
  medievalArchers: { kind: 'longbowman' },
  medievalCrossbowmen: { kind: 'crossbowman' },
  genoeseCrossbowmen: { kind: 'genoese' },
  feudalKnights: { kind: 'knight' },
  teutonicKnights: { kind: 'crusader' },
  mamlukCavalry: { kind: 'mamluk' },
  scottishSchiltron: { kind: 'schiltron', plan: { files: 7, count: 30, rankSpacing: 0.34 } },
  longbowmen: { kind: 'longbowman' },
  dismountedMenAtArms: { kind: 'plateFoot' },
  englishLongbowElite: { kind: 'longbowElite', legendary: true },
  explorationPikemen: { kind: 'pikeman' },
  swissPikemen: { kind: 'pikeman', plan: { files: 7, count: 32, rankSpacing: 0.34 } },
  landsknechts: { kind: 'landsknecht', plan: { files: 7, count: 30, rankSpacing: 0.36 } },
  explorationArquebusiers: { kind: 'arquebusier' },
  spanishArquebusiers: { kind: 'arquebusier' },
  explorationMenAtArms: { kind: 'plateKnight' },
  gendarmes: { kind: 'plateKnight' },
  sipahis: { kind: 'sipahi' },
  janissaries: { kind: 'janissary', legendary: true },
  samurai: { kind: 'samurai' },
  mexicaWarriors: { kind: 'mexica', plan: { loose: 0.1 } },
  eagleJaguarWarriors: { kind: 'eagleJaguar', plan: { loose: 0.1 } },
};
