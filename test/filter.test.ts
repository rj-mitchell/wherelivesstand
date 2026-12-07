// The rankings table's "Filter by name" (src/lib/filter.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countries } from './helpers.ts';
import { ALIASES, aliasFor, matcher, nationNote } from '../src/lib/filter.ts';

const places = Object.values(countries).filter(c => !c.isDependency);
const found = (typed: string) => places.filter(matcher(typed)).map(c => c.iso3).sort();

test('"UK", "Britain" and "Great Britain" find the United Kingdom, and not Ukraine', () => {
  for (const name of ['UK', 'uk', ' U.K. ', 'Britain', 'Great Britain', 'great  britain', 'GB']) assert.deepEqual(found(name), ['GBR'], name);
  assert.deepEqual(found('Ukr'), ['UKR']);
  assert.deepEqual(found('United Kingdom'), ['GBR']);
});

test('the nations of the United Kingdom find it, with a note that it is ranked as a whole', () => {
  for (const nation of ['England', 'Scotland', 'Wales', 'Northern Ireland']) {
    assert.deepEqual(found(nation), ['GBR'], nation);
    assert.equal(aliasFor(nation.toLowerCase())?.nation, nation);
    assert.equal(nationNote(nation), `${nation} isn’t ranked on its own: the figures are for the United Kingdom.`);
  }
  assert.equal(aliasFor('Britain')?.nation, undefined);
});

test('"Holland" finds the Netherlands, and "US" the United States', () => {
  assert.deepEqual(found('Holland'), ['NLD']);
  assert.deepEqual(found('us'), ['USA']);
  assert.deepEqual(found('USA'), ['USA']);
});

test('Lumaya is fictional, so it finds nothing but its note', () => {
  assert.equal(aliasFor('Lumaya')?.fictional, true);
  assert.deepEqual(found('Lumaya'), []);
});

test('everything else is found by part of its name, without accents, or by its exact code', () => {
  assert.deepEqual(found('zealand'), ['NZL']);
  assert.deepEqual(found('nzl'), ['NZL']);
  assert.ok(found('cote').includes('CIV'));
  assert.equal(found('').length, places.length);
  assert.deepEqual(found('atlantis'), []);
});

test('everyday names and the publishers’ names find their country (the plan of 7 December 2026)', () => {
  const cases: Record<string, string> = {
    Türkiye: 'TUR',
    Turkiye: 'TUR',
    'Czech Republic': 'CZE',
    'Ivory Coast': 'CIV',
    'Côte d’Ivoire': 'CIV',
    Burma: 'MMR',
    'Bosnia and Herzegovina': 'BIH',
    'Central African Republic': 'CAF',
    'Democratic Republic of the Congo': 'COD',
    DRC: 'COD',
    'Republic of the Congo': 'COG',
    'Dominican Republic': 'DOM',
    'Cape Verde': 'CPV',
    Swaziland: 'SWZ',
    'East Timor': 'TLS',
    'Russian Federation': 'RUS',
    'Viet Nam': 'VNM',
    'United States of America': 'USA',
    'Saint Vincent and the Grenadines': 'VCT',
    'Holy See': 'VAT',
  };
  for (const [name, iso3] of Object.entries(cases)) assert.deepEqual(found(name), [iso3], name);
});

test('every alias names a place that has a page', () => {
  const codes = new Set(places.map(c => c.iso3));
  for (const [name, alias] of Object.entries(ALIASES)) if (alias.iso3) assert.ok(codes.has(alias.iso3), `${name}: ${alias.iso3}`);
});
