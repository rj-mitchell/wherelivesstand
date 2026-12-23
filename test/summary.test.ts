// The sentences at the top of a country's page (src/lib/summary.ts; docs/DECISIONS.md, 47): every figure in them is
// one the page shows, worked out again here from the data, and the places with gaps, ties or no ranking read right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categories, countries, indicators, rank } from './helpers.ts';
import { countrySummary, summaryText, WITH_THE } from '../src/lib/summary.ts';
import { MIN_INDICATORS, ordinal } from '../src/lib/scoring.ts';
import { homeRegion, isCountryInRegion, shownRegion } from '../src/data/regions.ts';
import type { ComputedCountry } from '../src/types/index.ts';

const balanced = rank();
const summary = (iso3: string, r = balanced, isBalanced = true) => summaryText(countrySummary(r.byIso[iso3], r, categories, indicators, isBalanced));
const withPages = Object.values(countries).filter(c => !c.isDependency);
// Full stops that end a sentence, not those in a name ("St. Vincent and the Grenadines", "Dem. Rep. Congo")
const sentences = (t: string) => t.split(/(?<!\b(?:St|Rep|Dem))\.\s+(?=[A-Z0-9])/);

test('every place with a page has two to four sentences, with no gaps, doubled words or stray marks', () => {
  for (const c of withPages) {
    const t = summary(c.iso3);
    const n = sentences(t).length;
    assert.ok(n >= 1 && n <= 4, `${c.iso3}: ${n} sentences: ${t}`);
    if (c.coverage !== '0/38') assert.ok(n >= 2, `${c.iso3}: ${t}`);
    assert.ok(!/undefined|null|NaN|\s{2}|\s[.,;]|\.\.|\bthe the\b/.test(t), `${c.iso3}: ${t}`);
    assert.ok(t.endsWith('.'), c.iso3);
  }
});

test("a ranked country's score, rank and region are the ones its page shows", () => {
  for (const iso3 of ['BGD', 'GBR', 'NOR', 'BRA']) {
    const c = balanced.byIso[iso3];
    const t = summary(iso3);
    const name = iso3 === 'GBR' ? 'the United Kingdom' : c.name;
    assert.ok(t.startsWith(`Under the balanced weights, ${name} scores ${c.compositeScore!.toFixed(1)} out of 100 for quality of life, ${ordinal(c.rank!)} of the ${balanced.rankedCount} countries ranked.`), t);
    // Its place among the countries the map's tab for its region ranks, the countries either side of it there, and
    // the median score there
    const region = homeRegion(c)!;
    const peers = balanced.list.filter(n => n.rank != null && isCountryInRegion(n, region.id));
    const i = peers.indexOf(c);
    assert.ok(t.includes(`Among the ${peers.length} ranked countries in ${region.name} it is ${ordinal(i + 1)}, just below ${peers[i - 1].name} and above ${peers[i + 1].name};`), t);
    const scores = peers.map(n => n.compositeScore!).sort((a, b) => a - b);
    const mid = scores.length % 2 ? scores[(scores.length - 1) / 2] : (scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2;
    assert.ok(t.includes(`the median score there is ${(Math.round(mid * 10) / 10).toFixed(1)}.`), t);
    assert.ok(t.endsWith(`All ${indicators.length} indicators cover it.`), t);
  }
});

test('the highest- and lowest-ranked dimensions are those with the best and worst ranks in its table, ties counted', () => {
  for (const c of balanced.list.filter(n => n.rank != null)) {
    const t = summary(c.iso3);
    const m = t.match(/Its highest-ranked dimension is (.+?) \((\d+)\w\w of (\d+)(?:, shared by (\d+))?\), and its lowest-ranked is (.+?) \((\d+)\w\w of (\d+)(?:, shared by (\d+))?\)\./);
    assert.ok(m, `${c.iso3}: ${t}`);
    const [, bestName, bestRank, bestOf, bestShared, worstName, worstRank, worstOf, worstShared] = m;
    const standing = (id: keyof NonNullable<ComputedCountry['dimensionRanks']>) => {
      const r = c.dimensionRanks![id];
      return (r.rank - 1) / (r.total - 1);
    };
    const ranked = categories.filter(cat => c.dimensions[cat.id] != null);
    for (const [name, r, of, shared, pick] of [
      [bestName, bestRank, bestOf, bestShared, Math.min],
      [worstName, worstRank, worstOf, worstShared, Math.max],
    ] as const) {
      const cat = categories.find(k => k.name.toLowerCase() === name.toLowerCase());
      assert.ok(cat, `${c.iso3}: ${name}`);
      const dr = c.dimensionRanks![cat.id];
      assert.equal(Number(r), dr.rank, c.iso3);
      assert.equal(Number(of), dr.total, c.iso3);
      assert.equal(standing(cat.id), pick(...ranked.map(k => standing(k.id))), `${c.iso3}: ${name}`);
      const ties = balanced.list.filter(n => n.dimensionRanks?.[cat.id]?.rank === dr.rank).length;
      assert.equal(Number(shared ?? 1), ties, `${c.iso3}: ${name} shared by`);
    }
  }
});

test('the first and the last in a region have one neighbour there; the first in the world says so', () => {
  const first = balanced.list[0];
  assert.match(summary(first.iso3), new RegExp(`, 1st of the ${balanced.rankedCount} countries ranked\\. Among the \\d+ ranked countries in \\w+ it is 1st, just above `));
  const last = balanced.list[balanced.rankedCount - 1];
  const region = homeRegion(last)!;
  const peers = balanced.list.filter(n => n.rank != null && isCountryInRegion(n, region.id));
  assert.match(summary(last.iso3), new RegExp(`it is ${ordinal(peers.length)}, just below [^;]+; the median`));
});

test('a country alone in its region among those ranked says so, with no neighbours and no median', () => {
  const c = balanced.byIso.FJI;
  const t = summaryText(countrySummary(c, { list: [c], rankedCount: 1 }, categories, indicators, true));
  assert.match(t, /\. It is the only country ranked in Oceania\. /);
  assert.ok(!/median|just (?:below|above)/.test(t), t);
});

test('a country the map puts in another region than its page names is placed as the map places it', () => {
  // Saudi Arabia's page says Asia; the map's tabs put it in the Middle East, with Bahrain, whose page says Middle East
  assert.equal(homeRegion(countries.SAU)?.id, 'middle-east');
  assert.equal(homeRegion(countries.BHR)?.id, 'middle-east');
  assert.equal(homeRegion(countries.EGY)?.id, 'africa');
  assert.equal(homeRegion(countries.ATG)?.id, 'north-america');
  assert.match(summary('SAU'), / ranked countries in the Middle East it is /);
});

test("the header's region is the sentences' region, for every place", () => {
  for (const c of Object.values(countries)) {
    const region = homeRegion(c);
    // Every place in the data has a map region; one with none would keep the data's own name
    assert.ok(region, c.iso3);
    assert.equal(shownRegion(c), region.name, c.iso3);
  }
  for (const c of withPages) {
    const t = summary(c.iso3);
    const named = t.match(/ (?:countries in|ranked in|In) (?:the )?(Europe|Middle East|North America|South America|Asia|Africa|Oceania)\b/);
    assert.ok(named, `${c.iso3}: ${t}`);
    assert.equal(named[1], shownRegion(c), c.iso3);
  }
  assert.equal(shownRegion({ iso3: 'ATA', region: 'Antarctica' }), 'Antarctica');
});

// Names that look as though they take "the" and don't, as the site writes them
const WITHOUT_THE = new Set(['Seychelles']);
const LOOKS_LIKE_THE = /Republic|Rep\.|Kingdom|States|Islands\b|Isle\b|Emirates|Territory|Federation|^(?:Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles)$/;

test('every name in the data that looks as though it takes "the" has it, or is a listed exception', () => {
  const names = new Set(Object.values(countries).map(c => c.name));
  const missing = [...names].filter(n => LOOKS_LIKE_THE.test(n) && !WITH_THE.has(n) && !WITHOUT_THE.has(n));
  assert.deepEqual(missing, []);
  // and neither list holds a name the data doesn't have, such as one since respelt
  assert.deepEqual([...WITH_THE, ...WITHOUT_THE].filter(n => !names.has(n)), []);
  assert.deepEqual([...WITHOUT_THE].filter(n => WITH_THE.has(n)), []);
});

test('a dimension left out for want of indicators is named, or counted when there are several', () => {
  const one = Object.values(balanced.byIso).find(c => c.rank != null && categories.filter(k => c.dimensions[k.id] == null).length === 1)!;
  const left = categories.find(k => one.dimensions[k.id] == null)!;
  assert.ok(summary(one.iso3).endsWith(`; ${left.name.charAt(0).toLowerCase()}${left.name.slice(1)} is left out of its score, because fewer than half of that dimension’s indicators do.`), summary(one.iso3));
  const c = balanced.byIso.HKG;
  const missing = categories.filter(k => c.dimensions[k.id] == null).length;
  assert.ok(missing >= 2);
  const covered = c.coverage!.split('/')[0];
  assert.ok(summary('HKG').endsWith(`${covered} of the ${indicators.length} indicators cover it; ${['', '', 'two', 'three', 'four'][missing]} of the eight dimensions are left out of its score, because fewer than half of each one’s indicators do.`), summary('HKG'));
});

test('a place that is not ranked says why, with its highest and lowest scores and its region', () => {
  const unranked = balanced.list.filter(c => c.rank == null);
  assert.ok(unranked.length > 0);
  for (const c of unranked) {
    const t = summary(c.iso3);
    const covered = Number(c.coverage!.split('/')[0]);
    assert.ok(t.includes(` is not ranked: `), t);
    assert.ok(t.includes(`${covered ? `${covered} of the` : 'none of the'} ${indicators.length} indicators cover it, and a country needs at least ${MIN_INDICATORS}.`), t);
    assert.ok(!/Under the|highest-ranked/.test(t), t);
    const scores = indicators.flatMap(i => (c.indicators[i.id]?.score != null ? [Math.round(c.indicators[i.id].score)] : []));
    if (scores.length >= 2 && Math.max(...scores) > Math.min(...scores)) {
      assert.ok(t.includes(`its highest score is for `) && t.includes(`(${Math.max(...scores)} out of 100) and its lowest for `) && t.includes(`(${Math.min(...scores)} out of 100).`), t);
    } else assert.ok(!t.includes('highest score'), t);
  }
  assert.equal(summary('VAT'), `Vatican City is not ranked: none of the ${indicators.length} indicators cover it, and a country needs at least ${MIN_INDICATORS}. ${summary('VAT').split('. ')[1]}`);
  assert.match(summary('VAT'), /^[^.]+\. In Europe, \d+ countries are ranked, with a median score of \d+\.\d\.$/);
  assert.match(summary('PSE'), /^Palestine is not ranked: with the figures from before the war left out, \d+ of the/);
  assert.match(summary('MAC'), /^Macao is not ranked: 14 of the 38 indicators cover it, and a country needs at least 23\. Of the figures it has, its highest score is for GDP per capita \(/);
});

test('under weights of the reader’s own, the sentences say so and follow them', () => {
  const r = rank({ climate: 100, economy: 0 });
  const c = r.byIso.GBR;
  const t = summary('GBR', r, false);
  assert.ok(t.startsWith(`Under your weights, the United Kingdom scores ${c.compositeScore!.toFixed(1)} out of 100 for quality of life, ${ordinal(c.rank!)} of the`), t);
});

test("the names in the sentences are the neighbours' own pages, and a name ending in a full stop isn't followed by another", () => {
  const parts = countrySummary(balanced.byIso.BGD, balanced, categories, indicators, true);
  const links = parts.filter(p => typeof p !== 'string');
  assert.equal(links.length, 2);
  for (const l of links) assert.ok(countries[l.iso3] && countries[l.iso3].name === l.name);
  // South Sudan is last, just below the Central African Rep.
  const ssd = summary('SSD');
  assert.ok(!ssd.includes('..'), ssd);
});
