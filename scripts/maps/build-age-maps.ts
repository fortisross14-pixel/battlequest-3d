/**
 * Builds the parchment age maps (GAME_DESIGN 7.2) from Natural Earth data (public domain,
 * via the world-atlas package). For each playable age it projects the age's region,
 * clips and simplifies the land, adds a few rivers, and writes:
 * - src/content/maps/age-<id>.svg: land, coast and rivers;
 * - src/content/maps/age-<id>.json: the map size and the projected battle, city and river
 *   label positions, so the screen can place nodes with the same projection.
 * Run: npx tsx scripts/maps/build-age-maps.ts. The output is committed; the game ships
 * only these files, not the map libraries.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import { AGES } from '../../src/content/campaign/ages';
import { BATTLE_BY_ID } from '../../src/content/campaign/battles';

const require = createRequire(import.meta.url);
const OUT = 'src/content/maps';
const WIDTH = 1200;

/** Rivers worth showing, as rough [lon, lat] polylines traced from the real courses. */
const RIVERS: { name: string; label: [number, number]; points: [number, number][] }[] = [
  // ---------- Ages 3–5 ----------
  {
    name: 'Seine',
    label: [1.6, 49.2],
    points: [
      [4.5, 47.8],
      [3.6, 48.3],
      [2.35, 48.85],
      [1.5, 49.1],
      [0.2, 49.45],
    ],
  },
  {
    name: 'Loire',
    label: [0.8, 47.5],
    points: [
      [4.0, 46.0],
      [3.0, 47.0],
      [1.9, 47.9],
      [0.7, 47.4],
      [-1.55, 47.2],
      [-2.2, 47.3],
    ],
  },
  {
    name: 'Thames',
    label: [-0.6, 51.6],
    points: [
      [-2.0, 51.7],
      [-1.25, 51.75],
      [-0.12, 51.5],
      [0.7, 51.45],
    ],
  },
  {
    name: 'Vistula',
    label: [19.6, 52.4],
    points: [
      [19.0, 49.7],
      [20.0, 50.1],
      [21.0, 51.0],
      [21.0, 52.2],
      [18.6, 53.0],
      [18.9, 54.3],
    ],
  },
  {
    name: 'Dnieper',
    label: [32.2, 49.6],
    points: [
      [31.0, 54.8],
      [30.5, 52.5],
      [30.5, 50.45],
      [32.0, 49.4],
      [35.0, 48.0],
      [33.5, 46.6],
    ],
  },
  {
    name: 'Yamuna',
    label: [77.5, 28.0],
    points: [
      [77.6, 30.4],
      [77.2, 28.6],
      [78.0, 27.2],
      [79.5, 26.2],
      [81.85, 25.4],
    ],
  },
  {
    name: 'Ganges',
    label: [84.0, 25.6],
    points: [
      [78.2, 29.9],
      [80.3, 26.5],
      [81.85, 25.4],
      [85.1, 25.6],
      [88.0, 24.5],
    ],
  },
  {
    name: 'Rhine',
    label: [7.2, 50.8],
    points: [
      [8.6, 47.6],
      [7.6, 47.6],
      [7.8, 48.6],
      [8.4, 49.0],
      [8.3, 50.0],
      [7.6, 50.4],
      [6.8, 51.2],
      [6.1, 51.9],
    ],
  },
  {
    name: 'Danube',
    label: [16.0, 47.6],
    points: [
      [8.5, 48.0],
      [10.9, 48.7],
      [12.1, 49.0],
      [13.5, 48.5],
      [16.4, 48.2],
      [18.9, 47.8],
      [19.0, 46.0],
      [20.5, 44.8],
      [22.6, 44.6],
      [25.0, 43.7],
      [28.0, 44.1],
      [29.6, 45.2],
    ],
  },
  {
    name: 'Rhône',
    label: [4.3, 45.0],
    points: [
      [6.1, 46.2],
      [5.0, 45.8],
      [4.8, 45.0],
      [4.8, 43.9],
      [4.6, 43.4],
    ],
  },
  {
    name: 'Po',
    label: [10.2, 45.35],
    points: [
      [7.2, 44.8],
      [8.6, 45.1],
      [9.7, 45.05],
      [11.0, 45.0],
      [12.3, 44.95],
    ],
  },
  {
    name: 'Nile',
    label: [31.0, 27.3],
    points: [
      [32.9, 24.1],
      [32.6, 25.7],
      [31.4, 27.2],
      [30.9, 28.6],
      [31.25, 30.05],
      [31.0, 30.6],
      [30.4, 31.4],
    ],
  },
  {
    name: 'Jordan',
    label: [35.75, 32.3],
    points: [
      [35.6, 33.2],
      [35.62, 32.7],
      [35.55, 32.2],
      [35.55, 31.8],
    ],
  },
  {
    name: 'Orontes',
    label: [36.7, 35.2],
    points: [
      [36.4, 34.1],
      [36.6, 34.6],
      [36.75, 35.1],
      [36.5, 35.8],
      [36.3, 36.1],
      [35.95, 36.05],
    ],
  },
  {
    name: 'Euphrates',
    label: [40.6, 34.9],
    points: [
      [38.4, 39.0],
      [38.3, 37.6],
      [38.2, 36.6],
      [39.0, 36.0],
      [40.2, 35.2],
      [41.4, 34.4],
      [42.8, 33.4],
      [44.3, 32.5],
      [45.8, 31.4],
      [47.4, 30.9],
      [48.5, 30.2],
    ],
  },
  {
    name: 'Tigris',
    label: [43.6, 35.4],
    points: [
      [40.2, 38.0],
      [42.2, 37.3],
      [43.1, 36.3],
      [43.6, 35.2],
      [44.4, 33.3],
      [45.6, 32.4],
      [47.0, 31.2],
      [47.4, 30.9],
    ],
  },
  {
    name: 'Halys',
    label: [34.6, 39.9],
    points: [
      [37.6, 39.8],
      [36.0, 39.1],
      [34.3, 39.3],
      [33.8, 40.4],
      [34.6, 41.3],
      [35.9, 41.7],
    ],
  },
  {
    name: 'Indus',
    label: [69.8, 28.6],
    points: [
      [74.5, 35.5],
      [72.9, 34.6],
      [72.2, 33.9],
      [71.6, 32.2],
      [70.6, 30.0],
      [69.0, 27.7],
      [68.2, 25.4],
      [67.5, 24.2],
    ],
  },
  {
    name: 'Hydaspes',
    label: [72.6, 30.9],
    points: [
      [73.9, 34.4],
      [73.5, 33.3],
      [73.4, 32.9],
      [72.7, 32.2],
      [72.1, 31.3],
    ],
  },
];

/** A few cities to orient the player. */
const CITIES: { name: string; lon: number; lat: number }[] = [
  { name: 'Paris', lon: 2.35, lat: 48.85 },
  { name: 'London', lon: -0.12, lat: 51.5 },
  { name: 'Aachen', lon: 6.08, lat: 50.78 },
  { name: 'Jerusalem', lon: 35.22, lat: 31.77 },
  { name: 'Cairo', lon: 31.24, lat: 30.04 },
  { name: 'Baghdad', lon: 44.37, lat: 33.31 },
  { name: 'Kyiv', lon: 30.52, lat: 50.45 },
  { name: 'Moscow', lon: 37.62, lat: 55.75 },
  { name: 'Kraków', lon: 19.94, lat: 50.06 },
  { name: 'Vienna', lon: 16.37, lat: 48.21 },
  { name: 'Venice', lon: 12.33, lat: 45.44 },
  { name: 'Milan', lon: 9.19, lat: 45.46 },
  { name: 'Tenochtitlan', lon: -99.13, lat: 19.43 },
  { name: 'Cusco', lon: -71.97, lat: -13.53 },
  { name: 'Delhi', lon: 77.21, lat: 28.61 },
  { name: 'Agra', lon: 78.01, lat: 27.18 },
  { name: 'Kyoto', lon: 135.77, lat: 35.01 },
  { name: 'Edo', lon: 139.69, lat: 35.69 },
  { name: 'Rome', lon: 12.48, lat: 41.89 },
  { name: 'Carthage', lon: 10.32, lat: 36.85 },
  { name: 'Massilia', lon: 5.37, lat: 43.3 },
  { name: 'Byzantium', lon: 28.98, lat: 41.01 },
  { name: 'Antioch', lon: 36.16, lat: 36.2 },
  { name: 'Memphis', lon: 31.25, lat: 29.85 },
  { name: 'Thebes', lon: 32.64, lat: 25.7 },
  { name: 'Damascus', lon: 36.29, lat: 33.51 },
  { name: 'Ugarit', lon: 35.79, lat: 35.6 },
  { name: 'Athens', lon: 23.73, lat: 37.98 },
  { name: 'Sparta', lon: 22.43, lat: 37.07 },
  { name: 'Pella', lon: 22.52, lat: 40.76 },
  { name: 'Sardis', lon: 28.04, lat: 38.49 },
  { name: 'Babylon', lon: 44.42, lat: 32.54 },
  { name: 'Nineveh', lon: 43.15, lat: 36.36 },
  { name: 'Susa', lon: 48.26, lat: 32.19 },
  { name: 'Persepolis', lon: 52.89, lat: 29.93 },
  { name: 'Taxila', lon: 72.8, lat: 33.75 },
];

const r1 = (n: number) => Math.round(n * 10) / 10;

function build(): void {
  mkdirSync(OUT, { recursive: true });
  for (const age of AGES.filter((a) => a.status === 'playable')) {
    const { west, east, south, north } = age.region;
    // The finer coastline, except for near-global maps.
    const span = east - west;
    const atlasFile = require.resolve(
      span > 120 ? 'world-atlas/land-110m.json' : 'world-atlas/land-50m.json',
    );
    const topo = JSON.parse(readFileSync(atlasFile, 'utf8')) as Topology<{
      land: GeometryCollection;
    }>;
    const land = feature(topo, topo.objects.land);
    const corners = {
      type: 'MultiPoint' as const,
      coordinates: [
        [west, south],
        [east, north],
        [west, north],
        [east, south],
      ],
    };
    const projection = geoMercator().fitWidth(WIDTH, corners);
    const [[, y0], [, y1]] = geoPath(projection).bounds(corners);
    const height = Math.round(y1 - y0);
    projection.translate([projection.translate()[0], projection.translate()[1] - y0]);
    projection.clipExtent([
      [0, 0],
      [WIDTH, height],
    ]);
    const path = geoPath(projection).digits(1);
    const landPath = path(land) ?? '';
    const inside = (lon: number, lat: number) =>
      lon > west && lon < east && lat > south && lat < north;
    const rivers = RIVERS.filter((r) => r.points.some(([lon, lat]) => inside(lon, lat)));
    const riverPaths = rivers
      .map((r) => path({ type: 'LineString', coordinates: r.points }) ?? '')
      .filter(Boolean);
    const project = (lon: number, lat: number) => {
      const p = projection([lon, lat])!;
      return [r1(p[0]), r1(p[1])] as [number, number];
    };

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" preserveAspectRatio="xMidYMid meet">
<rect class="sea" width="${WIDTH}" height="${height}"/>
<path class="land" d="${landPath}"/>
${riverPaths.map((d) => `<path class="river" d="${d}"/>`).join('\n')}
</svg>
`;
    const meta = {
      width: WIDTH,
      height,
      battles: Object.fromEntries(
        [...age.battles, ...(age.optional ?? [])]
          .map((id) => BATTLE_BY_ID[id])
          .filter((b) => !!b)
          .map((b) => [b!.id, project(b!.lon, b!.lat)]),
      ),
      cities: CITIES.filter((c) => inside(c.lon, c.lat)).map((c) => ({
        name: c.name,
        at: project(c.lon, c.lat),
      })),
      rivers: rivers
        .filter((r) => inside(r.label[0], r.label[1]))
        .map((r) => ({ name: r.name, at: project(r.label[0], r.label[1]) })),
    };
    writeFileSync(join(OUT, `age-${age.id}.svg`), svg);
    writeFileSync(join(OUT, `age-${age.id}.json`), JSON.stringify(meta, null, 2) + '\n');
    console.log(
      `age ${age.id}: ${WIDTH}×${height}, ${Math.round(svg.length / 1024)} KB svg, ${Object.keys(meta.battles).length} battles`,
    );
  }
}

build();
