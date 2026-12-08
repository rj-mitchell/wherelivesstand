// The "Behind the rankings" page quotes ranks, scores and correlations by hand
// (src/data/indexBiases.ts). Each test recomputes one figure from the data the site uses and checks
// that the page still quotes it, so a data refresh that moves a figure fails here instead of
// leaving the page wrong. When one fails, correct the text in indexBiases.ts and the number here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countries, indicators, rank, correlation } from './helpers.ts';
import { MIN_INDICATORS, ordinal } from '../src/lib/scoring.ts';
import { MACRO_THEMES, INDICATOR_CRITIQUES, COUNTRY_ANOMALIES } from '../src/data/indexBiases.ts';

const allText = JSON.stringify([MACRO_THEMES, INDICATOR_CRITIQUES, COUNTRY_ANOMALIES]);
const quoted = (s: string) => assert.ok(allText.includes(s), `the page no longer says "${s}"`);
const base = rank();
const ranked = base.list.filter(c => c.rank != null);
const ind = (iso: string, id: string) => {
  const v = countries[iso].indicators[id];
  assert.ok(v, `${iso} has no ${id}`);
  return v;
};
const indRank = (iso: string, id: string) => `${ordinal(ind(iso, id).rank!)} of ${ind(iso, id).total}`;
const dimRank = (iso: string, cat: 'climate' | 'safety') => {
  const d = base.byIso[iso].dimensionRanks![cat];
  return `${ordinal(d.rank)} of ${d.total}`;
};
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => n.toFixed(2).replace('-', '−');

test('every dial at 50%: Denmark first, just ahead of Switzerland and Finland', () => {
  assert.deepEqual(base.list.slice(0, 3).map(c => c.iso3), ['DNK', 'CHE', 'FIN']);
  quoted('With every dial at 50%, Denmark comes first, just ahead of Switzerland and Finland');
});

test('weather and climate at 100%: Australia first', () => {
  const w = rank({ climate: 100 });
  assert.equal(w.list[0].iso3, 'AUS');
  quoted('Turn weather and climate up to 100% and Australia does');
});

test('any other single dial at 100%: Switzerland or Denmark first', () => {
  for (const cat of ['safety', 'governance', 'rights', 'economy', 'health', 'infrastructure', 'environment'] as const) {
    assert.ok(['CHE', 'DNK'].includes(rank({ [cat]: 100 }).list[0].iso3), cat);
  }
  quoted('Raise any other single dial to 100% and Switzerland or Denmark still comes first');
});

test('correlations of GDP per capita with the dimensions', () => {
  const gdp = (c: (typeof ranked)[number]) => c.indicators.gdp_per_capita_ppp?.score;
  const corr = (cat: 'health' | 'infrastructure' | 'governance' | 'climate') =>
    r2(correlation(ranked.map(c => [gdp(c), c.dimensions[cat]])));
  assert.equal(corr('health'), '0.92');
  assert.equal(corr('infrastructure'), '0.89');
  assert.equal(corr('governance'), '0.77');
  assert.equal(corr('climate'), '−0.08');
  quoted('health dimension is 0.92, infrastructure 0.89 and governance 0.77');
  quoted('Weather is the exception (−0.08)');
});

test('expert scores overlap: CPI and WGI', () => {
  const s = (id: string) => (c: (typeof ranked)[number]) => c.indicators[id]?.score;
  const pair = (a: string, b: string) => r2(correlation(ranked.map(c => [s(a)(c), s(b)(c)])));
  assert.equal(pair('ti_cpi', 'wgi_rule_of_law'), '0.95');
  assert.equal(pair('wgi_gov_effectiveness', 'wgi_rule_of_law'), '0.92');
  quoted('Corruption Perceptions and WGI Rule of Law correlate at 0.95');
  quoted('correlates 0.95 with the CPI and 0.92 with government effectiveness');
});

test('kinds of indicator: 17 measured, 10 expert, 8 composite and 3 derived, of 38', () => {
  assert.equal(indicators.length, 38);
  assert.equal(indicators.filter(i => i.tier === 1).length, 17);
  assert.equal(indicators.filter(i => i.tier === 3).length, 10);
  quoted('17 of the 38 indicators are measured counts or rates');
  quoted('Ten are expert assessments');
  assert.equal(indicators.filter(i => i.tier === 2).length, 8);
  assert.deepEqual(indicators.filter(i => i.tier === 4).map(i => i.id), ['climate_heat', 'climate_cold', 'climate_rain']);
  quoted('Eight are composite indices, and three, the weather and climate indicators, are derived from climate and population maps');
});

test('a country needs 23 of 38 indicators to be ranked', () => {
  const counts = ranked.map(c => Object.values(c.indicators).filter(v => v && v.score != null).length);
  assert.equal(Math.min(...counts), 23);
  assert.equal(MIN_INDICATORS, 23);
  quoted('A country needs 23 of 38 indicators to be ranked');
  for (const iso of ['TWN', 'XKX']) assert.equal(base.byIso[iso].rank, null, iso);
});

test('coverage counts quoted for single indicators', () => {
  const covered = (id: string) => ranked.filter(c => c.indicators[id]?.score != null).length;
  assert.equal(covered('unodc_homicide'), 148);
  quoted('only 148 ranked countries have a figure from 2015 or later');
  assert.equal(covered('safe_drinking_water'), 133);
  quoted('Only 133 ranked countries report it');
  const coverage = (id: string) => indicators.find(i => i.id === id)?.coverage;
  assert.equal(coverage('atlas_economic_complexity'), 144);
  quoted('Covers just 144 countries');
  assert.equal(coverage('academic_freedom'), 173);
  quoted('Covers 173 countries');
  assert.equal(coverage('lgbtq_equality'), 186);
  quoted('covers 186 countries');
  assert.equal(coverage('nd_gain_resilience'), 185);
  quoted('Covers 185 countries');
});

test('single-indicator ranks quoted in the index notes', () => {
  assert.equal(indRank('USA', 'global_peace_index'), '132nd of 160');
  quoted('the US ranks 132nd of 160');
  assert.equal(indRank('GBR', 'organized_crime_index'), '126th of 186');
  quoted('the UK ranks 126th of 186');
  assert.equal(indRank('JPN', 'world_risk_index'), '168th of 186');
  quoted('Japan 168th of 186');
  assert.equal(ind('GBR', 'organized_crime_resilience').rank, 10);
  quoted('the UK ranks 125th for criminality but 10th for resilience');
  assert.equal(r1(ind('USA', 'who_uhc_coverage').raw), 88);
  assert.equal(r1(ind('GBR', 'who_uhc_coverage').raw), 88);
  quoted('the US scores 88, level with the UK');
});

test('Singapore', () => {
  assert.equal(indRank('SGP', 'wgi_gov_effectiveness'), '1st of 187');
  assert.equal(indRank('SGP', 'rsf_press_freedom'), '118th of 174');
  quoted('Government effectiveness: 1st of 187. Press freedom: 118th of 174.');
  assert.equal(ind('SGP', 'unodc_homicide').rank, 1);
  assert.equal(r1(ind('SGP', 'unodc_homicide').raw), 0.1);
  quoted('the lowest homicide rate in the data (0.1 per 100,000)');
  assert.equal(base.byIso.SGP.rank, 21);
  quoted('It ranks 21st overall at 50%');
  assert.equal(dimRank('SGP', 'climate'), '180th of 187');
  quoted('180th of 187 for weather');
});

test('United States', () => {
  assert.equal(indRank('USA', 'gdp_per_capita_ppp'), '9th of 182');
  assert.equal(indRank('USA', 'who_traffic_safety'), '141st of 183');
  quoted('GDP per capita: 9th of 182. Road deaths: 141st of 183.');
  quoted('9th for income, 141st for road safety');
  assert.equal(ind('USA', 'ookla_broadband').rank, 6);
  quoted('broadband among the fastest anywhere (6th)');
  assert.equal(r1(ind('USA', 'who_traffic_safety').raw), 18.4);
  assert.equal(r1(ind('USA', 'unodc_homicide').raw), 5.8);
  assert.equal(r1(ind('USA', 'who_hale').raw), 64.6);
  assert.equal(ind('USA', 'who_hale').rank, 81);
  quoted('18.4 road deaths and 5.8 homicides per 100,000, and healthy life expectancy of 64.6 years (81st)');
  assert.equal(base.byIso.USA.rank, 35);
  quoted('35th overall at 50%');
});

test('Norway', () => {
  assert.equal(ind('NOR', 'rsf_press_freedom').rank, 1);
  assert.equal(ind('NOR', 'wgi_rule_of_law').rank, 3);
  assert.equal(indRank('NOR', 'climate_cold'), '185th of 187');
  quoted('Press freedom: 1st. Rule of law: 3rd. Cold and dark: 185th of 187.');
  assert.equal(dimRank('NOR', 'climate'), '174th of 187');
  quoted('top five overall, 174th for weather');
  assert.equal(base.byIso.NOR.rank, 5);
  quoted('so it ranks 5th at 50%');
  const w = rank({ climate: 100 });
  for (const iso of ['AUS', 'NZL', 'SWE', 'NLD']) {
    assert.ok(base.byIso[iso].rank! > base.byIso.NOR.rank!, `${iso} starts behind Norway`);
    assert.ok(w.byIso[iso].rank! < w.byIso.NOR.rank!, `${iso} moves ahead of Norway`);
  }
  quoted('Australia, New Zealand, Sweden and the Netherlands move ahead of it');
});

test('Mexico', () => {
  assert.equal(dimRank('MEX', 'climate'), '35th of 187');
  assert.equal(indRank('MEX', 'organized_crime_index'), '184th of 186');
  quoted('Weather and climate: 35th of 187. Organised crime: 184th of 186.');
  quoted('35th for weather, 184th for organised crime');
  assert.equal(dimRank('MEX', 'safety'), '179th of 185');
  quoted('35th of 187 on the weather and climate dimension and 179th of 185 on safety and peace');
});

test('Japan', () => {
  assert.equal(ind('JPN', 'who_hale').rank, 2);
  assert.equal(r1(ind('JPN', 'who_hale').raw), 72.2);
  quoted('Healthy life expectancy: 2nd, at 72.2 years. WorldRiskIndex: 168th of 186.');
  quoted('2nd for healthy lifespan, 168th for disaster risk');
  assert.equal(base.byIso.JPN.rank, 15);
  quoted('Japan still ranks 15th overall');
});

test('life expectancy and median income: the figures their notes quote', () => {
  const s = (id: string) => (c: (typeof ranked)[number]) => c.indicators[id]?.score;
  assert.equal(r2(correlation(ranked.map(c => [s('life_expectancy')(c), s('who_hale')(c)]))), '0.96');
  quoted('the two correlate at 0.96');
  assert.equal(ranked.filter(c => c.indicators.pip_median_income?.score != null).length, 149);
  quoted('only 149 ranked countries have a survey from 2015 or later');
  const years = ranked.flatMap(c => c.indicators.pip_median_income?.formatted.match(/\((\d{4})\)$/)?.[1] ?? []).map(Number);
  assert.deepEqual([Math.min(...years), Math.max(...years)], [2015, 2025]);
  quoted('Survey years vary (2015 to 2025), surveys under-sample the very rich');
});

// The plan of 8 December 2026 (V5): under-five mortality is modelled where registration is weak, and the page
// quotes South Sudan's interval as UN IGME publishes it
test('South Sudan’s under-five mortality and its likely range', () => {
  const v = ind('SSD', 'under5_mortality');
  assert.equal(r1(v.raw), 96.7);
  assert.equal(v.formattedInterval, '24.9 to 283.2');
  quoted('South Sudan’s 96.7 per 1,000 has a likely range of 24.9 to 283.2');
  assert.ok(!allText.includes('most reliably recorded'));
});

// Each index's caveat, shown beside its figure on a country's page (the plan of 8 December 2026, V6), is a line of its
// notes here, or the start of one
test('every indicator has a one-line caveat taken from its notes', () => {
  assert.deepEqual(INDICATOR_CRITIQUES.map(c => c.id).sort(), indicators.map(i => i.id).sort());
  for (const c of INDICATOR_CRITIQUES) {
    const stem = c.caveat.replace(/\.$/, '');
    assert.ok(
      [...c.cons, c.blindSpot].some(line => line === c.caveat || (line.startsWith(stem) && /^[ (:;,]/.test(line.slice(stem.length)))),
      `${c.id}: "${c.caveat}" is not one of its notes`,
    );
    assert.ok(c.caveat.length <= 140, `${c.id}: the caveat is one short line`);
  }
});

// Why GDP, consumption and the HDI disagree (the plan of 8 December 2026, V4): every figure the section quotes is
// the one in src/data/measures.json, which the build writes from the OECD's and UNDP's files
test('GDP, consumption and the HDI: the United Kingdom’s places', async () => {
  const { THREE_MEASURES } = await import('../src/data/indexBiases.ts');
  const measures = JSON.parse(readFileSync(new URL('../src/data/measures.json', import.meta.url), 'utf8'));
  const text = JSON.stringify(THREE_MEASURES);
  const says = (s: string) => assert.ok(text.includes(s), `the section no longer says "${s}"`);
  const row = (iso: string) => measures.rows.find((r: { iso3: string }) => r.iso3 === iso);
  const gb = row('GBR'), ie = row('IRL'), lu = row('LUX');
  assert.equal(measures.count, 45);
  assert.deepEqual([gb.gdpRank, gb.aicRank, gb.hdiRank], [17, 10, 12]);
  says('Among the 45 countries in the OECD’s table for 2023, it is 17th for GDP per head, 10th for actual individual consumption per head and 12th for the Human Development Index');
  assert.deepEqual([lu.gdpRank, ie.gdpRank], [1, 2]);
  says('Luxembourg is 1st of the 45 and Ireland 2nd');
  assert.equal(`${ind('GBR', 'gdp_per_capita_ppp').rank} of ${ind('GBR', 'gdp_per_capita_ppp').total}`, '26 of 182');
  says('on which the United Kingdom is 26th of 182');
  assert.deepEqual([Math.round(gb.aicShare * 100), gb.aicShareRank, Math.round(ie.aicShare * 100), ie.aicShareRank, ie.aicRank], [76, 5, 31, 45, 19]);
  says('In the United Kingdom AIC is 76% of GDP, the 5th largest share of the 45, so it rises to 10th; Ireland’s is 31%, the smallest, and it falls to 19th');
  assert.deepEqual([gb.undpRank, measures.undpOf, gb.schoolingRank, gb.lifeRank], [13, 193, 9, 27]);
  says('The United Kingdom is 13th of 193 in UNDP’s own ranking and 12th of the 45');
  says('9th of the 45 for adults’ average years at school');
  says('its life expectancy holds it back (27th)');
});
