import type { CampaignBattle } from '../content/campaign/types';
import { defaultProfile, PILOTS, type VisualProfile } from './profiles';

/** The look of a battlefield's ground, trees and light (BattleQuest 3D). */
export type BiomeId = 'green' | 'mediterranean' | 'arid' | 'desert' | 'forest';

export type TreeKind = 'broadleaf' | 'pine' | 'olive' | 'palm' | 'cedar';

export interface Biome {
  id: BiomeId;
  grass: number[];
  rough: number;
  forestFloor: number;
  bank: number;
  /** Dirt roads. */
  road: number;
  rock: number;
  water: number;
  leaf: number[];
  trunk: number;
  sky: number;
  hemiSky: number;
  hemiGround: number;
  sun: number;
  /** Trees in forest squares and scattered in the surroundings. */
  trees: TreeKind[];
  /** Trees per surrounding cell (outside the battlefield). */
  skirtTrees: number;
  grassTufts: number;
  tuft: number;
  /** Wave B: the land around the field, the horizon and regional buildings. */
  profile?: VisualProfile;
}

export const BIOMES: Record<BiomeId, Biome> = {
  green: {
    id: 'green',
    grass: [0x7fa654, 0x739c4b, 0x88ad5c, 0x6f9446],
    rough: 0x8e8c5a,
    forestFloor: 0x4f6e35,
    bank: 0xb7a678,
    road: 0x7d6a48,
    rock: 0x8c877c,
    water: 0x4f86a8,
    leaf: [0x3f7a35, 0x4c8a3a, 0x356b2e],
    trunk: 0x6a4a30,
    sky: 0xbcd6e6,
    hemiSky: 0xdfeeff,
    hemiGround: 0x5d6b3a,
    sun: 0xfff1d6,
    trees: ['broadleaf', 'broadleaf', 'pine'],
    skirtTrees: 0.9,
    grassTufts: 7,
    tuft: 0x5f8a3c,
  },
  forest: {
    id: 'forest',
    grass: [0x5f8a44, 0x56813d, 0x668f48, 0x507a39],
    rough: 0x77784e,
    forestFloor: 0x3c5a2c,
    bank: 0x9e9070,
    road: 0x6b5a3e,
    rock: 0x7f7c76,
    water: 0x3f7393,
    leaf: [0x2f5f2c, 0x2a5428, 0x3a6c33],
    trunk: 0x5a3f2a,
    sky: 0xaec7d4,
    hemiSky: 0xd6e6f0,
    hemiGround: 0x44552e,
    sun: 0xfbeccc,
    trees: ['pine', 'pine', 'broadleaf'],
    skirtTrees: 2.2,
    grassTufts: 6,
    tuft: 0x4d7434,
  },
  mediterranean: {
    id: 'mediterranean',
    grass: [0xa3a463, 0x989a5a, 0xadab6c, 0x8f9452],
    rough: 0xa8956a,
    forestFloor: 0x6d7442,
    bank: 0xcdbb8c,
    road: 0x8a7350,
    rock: 0xb1a58d,
    water: 0x4d8aa6,
    leaf: [0x5f7a3c, 0x6c8546, 0x51693a],
    trunk: 0x6e5238,
    sky: 0xc8dcea,
    hemiSky: 0xeef3ff,
    hemiGround: 0x7a7447,
    sun: 0xfff0cf,
    trees: ['olive', 'olive', 'pine'],
    skirtTrees: 0.6,
    grassTufts: 4,
    tuft: 0x8a8c4c,
  },
  arid: {
    id: 'arid',
    grass: [0xbaa572, 0xb09a68, 0xc2ad7b, 0xa99363],
    rough: 0xa98a5d,
    forestFloor: 0x7c7a4a,
    bank: 0xd1bf8f,
    road: 0x86704c,
    rock: 0xa08c70,
    water: 0x528ca3,
    leaf: [0x6d7a3e, 0x7a8546, 0x5f6b38],
    trunk: 0x6e5236,
    sky: 0xd8dfe0,
    hemiSky: 0xf4f1e6,
    hemiGround: 0x8a7650,
    sun: 0xffeccc,
    trees: ['olive', 'palm', 'olive'],
    skirtTrees: 0.3,
    grassTufts: 2,
    tuft: 0x958a52,
  },
  desert: {
    id: 'desert',
    grass: [0xd8bf86, 0xd1b67d, 0xdfc790, 0xcaae74],
    rough: 0xb9946a,
    forestFloor: 0x8c8a52,
    bank: 0xb3a47a,
    road: 0x8f744c,
    rock: 0xb08f6c,
    water: 0x4e8fa4,
    leaf: [0x6f8a3c, 0x7e9446, 0x5f7a36],
    trunk: 0x7a5c3c,
    sky: 0xe3e2d8,
    hemiSky: 0xfff8e8,
    hemiGround: 0x9e8458,
    sun: 0xfff0d0,
    trees: ['palm', 'palm', 'olive'],
    skirtTrees: 0.12,
    grassTufts: 1,
    tuft: 0xa59a5c,
  },
};

/** Per-battle biomes, from the history briefs' settings; others are inferred from the map. */
const BY_BATTLE: Record<string, BiomeId> = {
  megiddo: 'arid',
  kadesh: 'arid',
  qarqar: 'arid',
  marathon: 'mediterranean',
  thermopylae: 'mediterranean',
  plataea: 'mediterranean',
  leuctra: 'mediterranean',
  chaeronea: 'mediterranean',
  granicus: 'green',
  issus: 'mediterranean',
  gaugamela: 'desert',
  hydaspes: 'green',
  delium: 'mediterranean',
  mantinea418: 'mediterranean',
  cunaxa: 'desert',
  coronea: 'mediterranean',
  mantinea362: 'mediterranean',
  persianGate: 'arid',
  jaxartes: 'arid',
  heraclea: 'mediterranean',
  bagradas: 'arid',
  trebia: 'green',
  lakeTrasimene: 'mediterranean',
  cannae: 'mediterranean',
  metaurus: 'green',
  zama: 'arid',
  cynoscephalae: 'mediterranean',
  pydna: 'mediterranean',
  bibracte: 'green',
  carrhae: 'desert',
  alesia: 'green',
  pharsalus: 'mediterranean',
  munda: 'mediterranean',
  teutoburgForest: 'forest',
  edessa: 'arid',
  argentoratum: 'green',
  adrianople: 'green',
};

export function biomeFor(b: Pick<CampaignBattle, 'id' | 'lat' | 'lon' | 'biome' | 'age'> | null): Biome {
  const base = baseBiome(b);
  if (!b) return { ...base, profile: defaultProfile(base.id, 2, 45, 10) };
  const pilot = PILOTS[b.id];
  const profile = pilot?.profile ?? defaultProfile(base.id, b.age, b.lat, b.lon);
  return { ...base, ...(pilot?.palette ?? {}), profile } as Biome;
}

function baseBiome(b: Pick<CampaignBattle, 'id' | 'lat' | 'lon' | 'biome'> | null): Biome {
  if (!b) return BIOMES.green;
  if (b.biome) return BIOMES[b.biome];
  const id = BY_BATTLE[b.id];
  if (id) return BIOMES[id];
  const { lat, lon } = b;
  if (lat < 31 && lon > -20 && lon < 60) return BIOMES.desert;
  if (lat < 38 && lon > 25 && lon < 70) return BIOMES.arid;
  if (lat < 45 && lon > -10 && lon < 40) return BIOMES.mediterranean;
  if (lat > 50 && lon > 5) return BIOMES.forest;
  return BIOMES.green;
}
