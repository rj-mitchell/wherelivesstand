// Sanity checks on the published figures, the same as scripts/build_dataset.py makes before it writes them
// (check_governance), so that a figure filed under the wrong country fails here too. In September 2026 the World Bank's
// API filed Taiwan's governance figures under Syria's code and the Netherlands Antilles' under the Netherlands', which
// put Syria's rule of law level with Denmark's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CountryData } from '../src/types/index.ts';
import { countries } from './helpers.ts';

const MAX_WGI_CPI_GAP = 40; // MAX_WGI_CPI_GAP in scripts/build_dataset.py
const WGI = ['wgi_rule_of_law', 'wgi_gov_effectiveness', 'wgi_regulatory_quality'];

/** How far a place's average WGI score is from its Corruption Perceptions Index score, in points out of 100. */
function wgiCpiGap(c: CountryData): number | null {
  const cpi = c.indicators.ti_cpi?.score;
  const wgi = WGI.map(id => c.indicators[id]?.score).filter((s): s is number => s != null);
  return cpi == null || wgi.length === 0 ? null : wgi.reduce((a, b) => a + b, 0) / wgi.length - cpi;
}

test('no place’s WGI scores are far from its Corruption Perceptions Index score', () => {
  const far = Object.values(countries)
    .map(c => [c.iso3, wgiCpiGap(c)] as const)
    .filter(([, gap]) => gap != null && Math.abs(gap) > MAX_WGI_CPI_GAP);
  assert.deepEqual(far, []);
});

test('the check catches Syria as it was with Taiwan’s figures', () => {
  const syria = structuredClone(countries.SYR);
  for (const [id, score] of [['wgi_rule_of_law', 85.5], ['wgi_gov_effectiveness', 88.6], ['wgi_regulatory_quality', 86.7]] as const) {
    syria.indicators[id] = { ...syria.indicators[id], score };
  }
  assert.ok(Math.abs(wgiCpiGap(syria)!) > MAX_WGI_CPI_GAP);
});

test('Syria’s governance is near the bottom', () => {
  assert.ok(countries.SYR.indicators.wgi_rule_of_law.raw < -1.5);
  assert.ok(countries.SYR.dimensions.governance! < 10);
});

test('every WGI value is from the newest year or the one before', () => {
  for (const id of WGI) {
    const years = Object.values(countries)
      .map(c => c.indicators[id]?.formatted.match(/\((\d{4})\)$/)?.[1])
      .filter((y): y is string => y != null)
      .map(Number);
    const newest = Math.max(...years);
    assert.deepEqual(years.filter(y => y < newest - 1), [], id);
  }
});
