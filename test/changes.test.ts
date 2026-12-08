// The home page's live strip and the corrections log (src/data/changes.ts) say what changed in the figures; these
// check that what they say is still what the data says, so a data refresh that changes it fails here first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countries, rank } from './helpers.ts';
import { CHANGES, CORRECTIONS } from '../src/data/changes.ts';

test('the changes are newest first, dated, and lead to a page of the site', () => {
  for (const list of [CHANGES, CORRECTIONS]) {
    for (const c of list) assert.match(c.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual([...list].map(c => c.date), [...list].map(c => c.date).sort().reverse());
  }
  for (const c of CHANGES) assert.match(c.href, /^\/(corrections#log|method|country\/[A-Z]{3})$/, c.line);
});

test('what the latest changes say of the figures is what the data says', () => {
  const r = rank();
  assert.equal(countries.SYR.dimensions.governance, 2.9, 'Syria’s governance score is 2.9');
  assert.ok(CHANGES.some(c => c.line.includes('Syria’s score is 2.9')));
  assert.equal(r.byIso.PSE.rank, null, 'Palestine isn’t ranked');
  assert.equal(countries.PSE.indicators.ookla_broadband.formatted, '162 Mbps (2026)', 'Palestine’s broadband speed is 162 Mbps');
  assert.ok(CHANGES.some(c => c.line.includes('162 Mbps, not 261')));
  assert.ok(r.byIso.FSM.rank != null && countries.FSM.indicators.climate_heat, 'Micronesia is ranked, with weather figures');
  assert.ok(CHANGES.some(c => c.line.startsWith('Micronesia is ranked')));
  assert.equal(r.byIso.XKX.rank, null, 'Kosovo isn’t ranked');
  assert.ok(countries.XKX.indicators.ti_cpi && countries.XKX.indicators.ilo_working_hours, 'Kosovo’s CPI and working hours are in');
});

test('what the change of method of 8 December 2026 says is what the data says', () => {
  const r = rank();
  assert.equal(r.rankedCount, 187);
  assert.ok(r.byIso.MHL.rank != null, 'the Marshall Islands is ranked');
  assert.deepEqual(r.list.slice(0, 3).map(c => c.iso3), ['DNK', 'CHE', 'FIN']);
  assert.equal(r.byIso.GBR.rank, 17);
  assert.ok(CORRECTIONS.some(c => c.text.includes('so there are 38') && c.text.includes('Kingdom is still 17th')));
  assert.equal(countries.SSD.indicators.under5_mortality.formattedInterval, '24.9 to 283.2');
  assert.ok(CORRECTIONS.some(c => c.text.includes('likely between 24.9 and 283.2')));
});
