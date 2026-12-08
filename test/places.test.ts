// Places the publishers report apart from the state that claims or governs them (docs/DECISIONS.md, decision 17)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countries, rank } from './helpers.ts';

test('Taiwan, Kosovo and Macao have their own figures, though too few to be ranked', () => {
  const r = rank();
  for (const [iso, n] of [['TWN', 18], ['XKX', 22], ['MAC', 14]] as const) {
    const c = countries[iso];
    assert.ok(!c.isDependency, iso);
    assert.equal(Object.keys(c.indicators).length, n, iso);
    assert.equal(c.coverage, `${n}/38`, iso);
    assert.ok(Object.values(c.indicators).every(v => v.rank == null && v.score != null), iso);
    assert.equal(r.byIso[iso].rank, null, iso);
    assert.ok(r.list.some(x => x.iso3 === iso), iso);
  }
  // Transparency International (KSV) and the ILO (KOS) code Kosovo differently from the site (XKX)
  assert.equal(countries.XKX.indicators.ti_cpi.raw, 43);
  assert.equal(countries.XKX.indicators.ilo_working_hours.raw, 42.25);
});

test('Hong Kong is ranked', () => {
  const r = rank();
  assert.equal(countries.HKG.hasData, true);
  assert.ok(Object.keys(countries.HKG.indicators).length >= 20);
  assert.equal(typeof r.byIso.HKG.rank, 'number');
});

// Palestine's figures from before the war that began on 7 October 2023 count as missing (decision 30)
test('Palestine shows no figure for 2023 or earlier, and says why', () => {
  const c = countries.PSE;
  for (const [id, v] of Object.entries(c.indicators)) {
    const year = v.formatted.match(/\((\d{4})\)$/)?.[1];
    assert.ok(year == null ? id.startsWith('climate_') : Number(year) >= 2024, `${id}: ${v.formatted}`);
  }
  assert.ok(!('unodc_homicide' in c.indicators) && !('itu_internet_penetration' in c.indicators));
  assert.match(c.rawFacts.dataNote ?? '', /before the war that began on 7 October 2023/);
  // Its broadband speed leaves out tests from Israeli settlements (decision 32), and says so
  assert.match(c.rawFacts.dataNote ?? '', /Tests from Israeli settlements are left out of Palestine’s broadband speed\./);
  assert.ok(c.indicators.ookla_broadband.raw < 200, `${c.indicators.ookla_broadband.raw}`);
  // 19 of the 38 indicators are left, too few to rank it (decision 12)
  assert.equal(c.coverage, '19/38');
  assert.equal(rank().byIso.PSE.rank, null);
  assert.match(c.rawFacts.note ?? '', /figures from before the war left out/);
});

test("every place's coverage counts the figures it shows", () => {
  for (const c of Object.values(countries)) {
    if (c.isDependency) continue;
    assert.equal(c.coverage, `${Object.keys(c.indicators).length}/38`, c.iso3);
  }
});
