// Works out the map's paths, src/data/world-paths.json, from its geometry, src/data/world-50m.json (built by
// scripts/build_map.mjs), in the projection the map uses (src/lib/mapProjection.ts). The projection never changes,
// so the paths are made here once rather than in every reader's browser, where turning the geometry into paths
// held up a slow phone for about a second (docs/DECISIONS.md, decision 28).
//
//   node scripts/map_paths.mjs           writes the file
//   node scripts/map_paths.mjs --check   fails if the file is not what the geometry gives (npm test runs this)
//
// Coordinates are kept to a tenth of a unit of the 960 by 520 frame: less than half a pixel on a computer's screen
// at the closest zoom, and shared borders round alike, so neighbours still meet. Running it again gives the same file.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { WIDTH, HEIGHT, PROJECTION } from '../src/lib/mapProjection.ts';

const IN = fileURLToPath(new URL('../src/data/world-50m.json', import.meta.url));
const OUT = fileURLToPath(new URL('../src/data/world-paths.json', import.meta.url));

const topo = JSON.parse(readFileSync(IN, 'utf8'));
// As react-simple-maps sets it up for ComposableMap, which the map's zoom still uses
const projection = geoMercator()
  .translate([WIDTH / 2, HEIGHT / 2])
  .center(PROJECTION.center)
  .rotate(PROJECTION.rotate)
  .scale(PROJECTION.scale);
const path = geoPath(projection).digits(1);
const round = n => Math.round(n * 100) / 100;

// The larger of a path's width and height, from the rounded path itself, so that the map's rule for which countries
// are too small to be Tab stops (WorldMap.tsx, MIN_FOCUS_PX) goes by exactly what is drawn. The paths are only
// moves, lines and closes, so every pair of numbers is a point.
function size(d) {
  const n = d.match(/-?[\d.]+/g)?.map(Number) ?? [];
  if (n.length < 2) return 0;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]);
    x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]);
    y1 = Math.max(y1, n[i + 1]);
  }
  return round(Math.max(x1 - x0, y1 - y0));
}

const shapes = feature(topo, topo.objects.countries).features.map(f => {
  const d = path(f) ?? '';
  if (/[^MLZ\d.,-]/.test(d)) throw new Error(`${f.properties?.name}: the path has more than moves and lines`);
  return { ...(f.id != null ? { id: String(f.id) } : {}), name: f.properties?.name ?? '', d, size: size(d) };
});
// One shape to a line, so that a change to the geometry shows country by country in a diff
const text = `[\n${shapes.map(s => JSON.stringify(s)).join(',\n')}\n]\n`;

if (process.argv.includes('--check')) {
  if (readFileSync(OUT, 'utf8') !== text) {
    console.error('src/data/world-paths.json is not what src/data/world-50m.json gives: run node scripts/map_paths.mjs');
    process.exit(1);
  }
} else {
  writeFileSync(OUT, text);
  console.log(`wrote ${OUT}: ${shapes.length} shapes, ${text.length} bytes`);
}
