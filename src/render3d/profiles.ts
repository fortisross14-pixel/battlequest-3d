import type { TreeKind } from './biome';

/**
 * Battlefield visual profiles (Wave B). They change only what you see: the land beyond the
 * field, the horizon, regional buildings, fields and camps around it, and colours. They
 * never touch the playable cells' rules: decoration stays outside the field (or inside
 * cells whose terrain already has that meaning, like village houses or riverside reeds).
 */
export type Edge = 'north' | 'south' | 'east' | 'west';
export type HorizonKind = 'mountains' | 'hills' | 'ridges' | 'dunes' | 'forest';
export type Architecture = 'mudbrick' | 'greek' | 'roman' | 'medieval' | 'japanese' | 'mesoamerican';
export type FieldKind = 'wheat' | 'ploughed' | 'vineyard' | 'paddy';

export interface VisualProfile {
  /** What closes the view far away. */
  horizon: HorizonKind;
  /** Height scale of the horizon (1 = normal). */
  peaks?: number;
  /** Edges where open water runs to the horizon (a coast or a lake). */
  sea?: Edge[];
  /** Buildings around the field (and in village cells). */
  arch: Architecture;
  /** A town or landmark beyond this edge. */
  town?: Edge;
  /** Where along its edge (0–1, west→east or north→south). */
  townAt?: number;
  /** A military camp beyond this edge. */
  camp?: Edge;
  campAt?: number;
  /** Farmland in the surroundings. */
  fields?: FieldKind;
  /** Tall cliffs in the scenery band beyond this edge (a pass between rock and sea). */
  cliffs?: Edge;
  /** Draw rough cells as mud and furrows instead of stones and scrub (same rules). */
  roughAs?: 'mud';
  /** Reeds along rivers and fords. */
  reeds?: boolean;
  /** Closer fog (0.6 = 40% closer): mist in valleys and woods. */
  mist?: number;
}

/** Colour and tree overrides a profile can bring (merged over the biome). */
export interface PaletteOverride {
  grass?: number[];
  rough?: number;
  forestFloor?: number;
  leaf?: number[];
  trunk?: number;
  road?: number;
  rock?: number;
  sky?: number;
  hemiGround?: number;
  tuft?: number;
  trees?: TreeKind[];
  skirtTrees?: number;
  grassTufts?: number;
}

/**
 * Pilot battles (owner's audit, Wave B), each from its history brief:
 * - Thermopylae: the pass between the Kallidromos cliffs (north) and the Malian Gulf (south).
 * - Kadesh: the Orontes valley, reeds, mudbrick Kadesh beyond the river, the Egyptian camp west.
 * - Teutoburg: dense, dark, wet German woods closing in; mist.
 * - Agincourt: autumn, a muddy ploughed field between the woods of Agincourt and Tramecourt.
 * - Hattin: dry golden hills, the Horns on the field, the Sea of Galilee far to the east.
 * - Sekigahara: a misty mountain valley, cedars, a Japanese village.
 */
export const PILOTS: Record<string, { profile: VisualProfile; palette?: PaletteOverride }> = {
  thermopylae: {
    profile: { horizon: 'mountains', peaks: 1.9, sea: ['south'], arch: 'greek', cliffs: 'north' },
    palette: { trees: ['olive', 'pine', 'olive'], skirtTrees: 0.5 },
  },
  kadesh: {
    profile: { horizon: 'ridges', peaks: 0.8, arch: 'mudbrick', town: 'north', townAt: 0.85, camp: 'west', campAt: 0.3, fields: 'wheat', reeds: true },
  },
  teutoburgForest: {
    profile: { horizon: 'forest', arch: 'medieval', mist: 0.7 },
    palette: {
      grass: [0x4c6e38, 0x45663a, 0x52763f, 0x3e5f33],
      forestFloor: 0x2e4022,
      leaf: [0x24472a, 0x1f3f25, 0x2e5230],
      rough: 0x55583a,
      trees: ['pine', 'pine', 'broadleaf'],
      skirtTrees: 3.4,
      sky: 0x9fb0b8,
      hemiGround: 0x34442a,
    },
  },
  agincourt: {
    profile: { horizon: 'hills', peaks: 0.6, arch: 'medieval', town: 'north', townAt: 0.75, camp: 'east', campAt: 0.3, fields: 'ploughed', roughAs: 'mud' },
    palette: {
      grass: [0x8a8a4e, 0x7f7f45, 0x93904f, 0x77763f],
      rough: 0x6b5236,
      forestFloor: 0x5a4a2c,
      leaf: [0xb5762e, 0x9a5a28, 0x8c7a2e, 0x6f6a2a],
      tuft: 0x8a7a40,
      road: 0x5e4a33,
      trees: ['broadleaf', 'broadleaf', 'pine'],
    },
  },
  hattin: {
    profile: { horizon: 'ridges', peaks: 1.1, sea: ['east'], arch: 'mudbrick', fields: 'wheat' },
    palette: {
      grass: [0xc9a85c, 0xbf9c52, 0xd1b166, 0xb69550],
      rough: 0xae8a52,
      tuft: 0xa78c4a,
      skirtTrees: 0.12,
      grassTufts: 3,
    },
  },
  sekigahara: {
    profile: { horizon: 'mountains', peaks: 1.4, arch: 'japanese', town: 'north', townAt: 0.3, fields: 'paddy', mist: 0.8 },
    palette: { trees: ['cedar', 'cedar', 'broadleaf'], skirtTrees: 1.4, leaf: [0x2f5a32, 0x3a6a38, 0x2a4f2c] },
  },
};

/** The regional default for battles without a pilot profile: by biome, age and place. */
export function defaultProfile(biome: string, age: number, lat: number, lon: number): VisualProfile {
  const arch: Architecture =
    lon > 100
      ? 'japanese'
      : lon < -30
        ? 'mesoamerican'
        : age === 0 || (lat < 38 && lon > 30)
          ? 'mudbrick'
          : age === 1
            ? 'greek'
            : age === 2
              ? 'roman'
              : 'medieval';
  const horizon: HorizonKind =
    biome === 'desert' ? 'dunes' : biome === 'arid' ? 'ridges' : biome === 'forest' ? 'forest' : biome === 'mediterranean' ? 'mountains' : 'hills';
  return { horizon, arch, fields: biome === 'green' ? 'wheat' : biome === 'mediterranean' ? 'vineyard' : undefined };
}
