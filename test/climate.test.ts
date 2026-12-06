// The weather and climate dimension (docs/DECISIONS.md, decision 33): three indicators scored where people live by
// scripts/derive_climate.py, from data/sources/climate.json. These check the guard rails on the population each score
// rests on, and that the published scores are what the source file says. The scoring itself is tested in Python
// (test/climate_score_test.py).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countries, indicators, categories } from './helpers.ts';

const CLIMATE = ['climate_heat', 'climate_cold', 'climate_rain'];
interface Entry {
  popMapped: number;
  popCovered: number;
  popReference: number | null;
  nCells: number;
  excluded?: string;
  climate_heat?: number;
  climate_cold?: number;
  climate_rain?: number;
  monthly?: Record<string, number[]>;
}
const source = JSON.parse(readFileSync(new URL('../data/sources/climate.json', import.meta.url), 'utf8')) as Record<string, Entry> & {
  _meta: { gridPeople: number; outsideCountryOutlines: number };
};
const places = Object.entries(source).filter(([k]) => k !== '_meta') as [string, Entry][];

test('the weather and climate dimension has three indicators, comfort scores scored like any other', () => {
  assert.deepEqual(categories.find(c => c.id === 'climate')!.indicators, CLIMATE);
  for (const id of CLIMATE) {
    const meta = indicators.find(i => i.id === id)!;
    // Goalposts at the countries' 2.5th and 97.5th percentiles, inside the comfort scale's 0 to 100
    const [lo, hi] = meta.goalposts as [number, number];
    assert.ok(lo > 0 && lo < hi && hi <= 100, id);
    assert.equal(meta.inverted, false, id);
  }
  assert.ok(!indicators.some(i => i.id === 'climate_comfort'));
});

test('every score rests on most of the country’s people (coverage)', () => {
  for (const [iso, e] of places) {
    if (e.excluded) continue;
    // At least half the reference population is on the grid, and no more than one and a half times it
    if (e.popReference) {
      const share = e.popMapped / e.popReference;
      assert.ok(share >= 0.5 && share <= 1.5, `${iso}: ${(share * 100).toFixed(0)}% of its reference population`);
    }
    // and at least 95% of those people have climate values
    assert.ok(e.popCovered >= 0.95 * e.popMapped, iso);
  }
});

test('nobody is counted twice', () => {
  const assigned = places.reduce((s, [, e]) => s + e.popMapped, 0);
  assert.ok(assigned <= source._meta.gridPeople, `${assigned} people assigned, ${source._meta.gridPeople} on the grid`);
  assert.ok(Math.abs(assigned + source._meta.outsideCountryOutlines - source._meta.gridPeople) <= places.length + 1);
});

test('a place the grid covers too poorly has no climate scores', () => {
  for (const [iso, e] of places) {
    const c = countries[iso];
    if (!c || c.isDependency) continue;
    for (const id of CLIMATE) assert.equal(id in c.indicators, !e.excluded, `${iso} ${id}`);
  }
});

test('the published scores are the source file’s, each the average of its 12 monthly scores', () => {
  for (const [iso, e] of places) {
    const c = countries[iso];
    if (!c || e.excluded) continue;
    for (const id of CLIMATE) {
      const v = e[id as keyof Entry] as number;
      assert.ok(v >= 0 && v <= 100, `${iso} ${id}`);
      if (c.indicators[id]) assert.equal(c.indicators[id].raw, v, `${iso} ${id}`);
      const months = e.monthly![id];
      assert.equal(months.length, 12);
      assert.ok(Math.abs(months.reduce((a, b) => a + b, 0) / 12 - v) < 0.1, `${iso} ${id}`);
    }
  }
});

test('the scores tell the climates apart', () => {
  const s = (iso: string, id: string) => countries[iso].indicators[id].raw;
  // Singapore's heat and humidity is far worse than the UK's, and the UK's cold and dark worse than Spain's
  assert.ok(s('SGP', 'climate_heat') < 30 && s('GBR', 'climate_heat') > 95);
  assert.ok(s('GBR', 'climate_cold') < s('ESP', 'climate_cold'));
  assert.ok(s('NOR', 'climate_cold') < s('GBR', 'climate_cold'));
  // Monsoon Bangladesh is wetter than desert Egypt
  assert.ok(s('BGD', 'climate_rain') < s('EGY', 'climate_rain'));
});
