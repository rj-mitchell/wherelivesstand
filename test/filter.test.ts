// The rankings table's "Filter by name" (src/lib/filter.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countries } from './helpers.ts';
import { aliasFor, matcher, nationNote } from '../src/lib/filter.ts';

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
