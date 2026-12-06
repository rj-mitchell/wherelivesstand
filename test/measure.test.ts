// The measurement switch (src/config.ts, ADS; docs/DECISIONS.md, 19): it ships off, and what the build does when it
// is on (scripts/measure.mjs). test/build/pages.test.ts checks the built site with it off.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADS, MEASURES, measureTag } from '../src/config.ts';
// @ts-expect-error: a plain JavaScript module with no types
import { draftProblems, measuredCsp, measuredHeaders, measureScript, withMeasure } from '../scripts/measure.mjs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const KIT_CSP = JSON.parse(read('public/family/measure-csp.json')) as Record<string, string[] | string>;
const TAG = 'AW-123456789';

test('the switch ships off, with no tag', () => {
  assert.deepEqual(ADS, { measurement: false, tag: '' });
  assert.equal(measureTag(), '');
  assert.equal(measureTag({ measurement: true, tag: '' }), '', 'on without a tag is still off');
  assert.equal(measureTag({ measurement: true, tag: 'AW-1"><script>' }), '');
  assert.equal(measureTag({ measurement: false, tag: TAG }), '');
  assert.equal(measureTag({ measurement: true, tag: TAG }), TAG);
  assert.equal(MEASURES, 'source_opened donate_click');
});

test('off: the policy in public/_headers has no Google host, and no source file names measure.js but the build', () => {
  const headers = read('public/_headers');
  assert.match(headers, /Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'\n/);
  assert.doesNotMatch(headers, /google|doubleclick/i);
  assert.doesNotMatch(read('index.html'), /measure\.js|googletagmanager/);
});

test('on: every page gets measure.js with the tag at the end of its head', () => {
  const page = '<html><head>\n    <title>x</title>\n  </head><body></body></html>';
  const on = withMeasure(page, TAG, MEASURES);
  assert.equal(
    on.split('</head>')[0].trim().split('\n').at(-1)!.trim(),
    `<script src="/family/measure.js" data-tag="${TAG}" data-privacy="/privacy" data-measures="source_opened donate_click" defer></script>`,
  );
  assert.equal(measureScript('AW-1"x', 'a'), '<script src="/family/measure.js" data-tag="AW-1&quot;x" data-privacy="/privacy" data-measures="a" defer></script>');
  assert.throws(() => withMeasure('<p>no head</p>', TAG, MEASURES));
});

test('on: the policy adds exactly the kit’s hosts for the Google tag, and nothing else changes', () => {
  const headers = read('public/_headers');
  const on: string = measuredHeaders(headers, KIT_CSP);
  const policy: string = on.match(/Content-Security-Policy: (.+)/)![1];
  const directives = Object.fromEntries(policy.split('; ').map(d => [d.split(' ')[0], d.split(' ').slice(1)]));
  assert.deepEqual(directives['script-src'], ["'self'", ...KIT_CSP['script-src']]);
  assert.deepEqual(directives['img-src'], ["'self'", 'data:', ...KIT_CSP['img-src']]);
  assert.deepEqual(directives['connect-src'], ["'self'", ...KIT_CSP['connect-src']]);
  assert.deepEqual(directives['frame-src'], ["'self'", ...KIT_CSP['frame-src']]);
  for (const d of ['default-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors']) assert.equal(directives[d].join(' '), headers.match(new RegExp(`${d} ([^;\\n]+)`))![1]);
  assert.doesNotMatch(policy, /unsafe|\*/);
  // every other line of the file is as it was
  assert.deepEqual(on.split('\n').filter(l => !l.includes('Content-Security-Policy')), headers.split('\n').filter(l => !l.includes('Content-Security-Policy')));
  assert.equal(measuredCsp("default-src 'self'", { 'script-src': ['https://a.example'] }), "default-src 'self'; script-src 'self' https://a.example");
});

test('on: the privacy notice must be finished before it is built, and says what it must', () => {
  // The notice's shared blocks are the family kit's since kit 2.9.0 (src/family-privacy/privacy.json;
  // docs/DECISIONS.md, 36), so this test, which read the whole draft in src/pages/StandardPages.tsx, now reads the
  // site's own part there and the kit's blocks for the measurement version. test/privacy.test.ts checks that the
  // notice takes every block, and scripts/measure-ci.mjs the notice as built with measurement on.
  const source = read('src/pages/StandardPages.tsx');
  const own = source.slice(source.indexOf('const PRIVACY_MEASUREMENT_UPDATED'), source.indexOf('// The small print'));
  assert.ok(own.includes('const PrivacyMeasurement: React.FC'));
  const blocks = (JSON.parse(read('src/family-privacy/privacy.json')) as { measurement: Record<string, { heading?: string; id?: string; paragraphs: string[] }> }).measurement;
  const kit = Object.values(blocks).map(b => [b.heading, ...b.paragraphs].join(' ')).join(' ');
  // the two placeholders the build refuses: the charity number, which is the kit's, and the date, which is the site's
  assert.deepEqual(draftProblems(kit), ['it still says NNNNNNN for the charity number']);
  assert.deepEqual(draftProblems(own), ['its date still says draft']);
  assert.deepEqual(draftProblems(`${own} ${kit}`), ['it still says NNNNNNN for the charity number', 'its date still says draft']);
  assert.deepEqual(draftProblems('charity number 1234567. Last updated 1 March 2027.'), []);
  assert.match(own, /'Last updated 6 December 2026 \(draft, for when measurement is turned on\)\.'/);
  // the site's own sections
  for (const phrase of ['<h2>Legal basis</h2>', '{LEGAL_BASIS}', '<h2>Emails</h2>', 'Unless you agree to measurement (below), nothing is loaded from Google or any other third party.']) {
    assert.ok(own.replace(/\s+/g, ' ').includes(phrase), phrase);
  }
  // the kit's blocks, as this site's draft had them, except where the kit's wording differs (the owner's choices of
  // 6 December 2026): "nothing is loaded from Google and no cookie is set" for "and Google sets no cookie"; "Google
  // LLC, in the United States, receives"; the kit's sentence on where the Google tag's information goes; and the
  // address of each link in place of this file's old constants
  assert.equal(blocks.measurement.id, 'measurement');
  assert.deepEqual(Object.values(blocks).map(b => b.heading), ['Data controller', undefined, 'Outside the UK', 'Your rights', 'Complaints', 'Measuring visits for Google’s advertising grant']);
  for (const phrase of [
    'Google Ad Grants', 'open a publisher’s source or follow the Donate link', 'independent controller',
    'The legal basis is your consent', '90 days', 'https://policies.google.com/technologies/retention',
    'https://business.safety.google/privacy/', '“Measurement choices”', 'Nothing is loaded from Google until you choose',
    'No ads are ever shown', 'nothing on them is personalised', 'registered in England and Wales (charity number',
    'https://ico.org.uk/make-a-complaint/',
    // the owner's privacy audit (docs/DECISIONS.md, 25)
    'Google LLC, in the United States, receives this information as an independent controller', 'in your own browser (in its local storage',
    'cookies whose names start “_gcl_”', 'short-lived security cookie', 'Its analytics and visitor tracking are turned off',
    'If you reject, or don’t choose, nothing is loaded from Google and no cookie is set.',
    'If you accept measurement, what the Google tag sends goes to Google LLC in the United States, under the same certification.',
    'where Google is also certified under the UK Extension', 'https://www.cloudflare.com/cloudflare-customer-dpa/',
    'You can withdraw your consent to measurement at any time, as above; this does not affect measurement made before you withdrew it.',
    'You also have the right to object', 'Information Commission (the ICO)',
  ]) assert.ok(kit.includes(phrase), phrase);
  assert.ok(!kit.includes('Commissioner'));
  assert.ok(!own.includes('Commissioner'));
});
