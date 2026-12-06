// The privacy notice's shared blocks come from the family kit (src/family-privacy/, kit 2.9.0; docs/DECISIONS.md,
// 36): how the app reads a paragraph's links, that both versions of the notice take every block from the kit in
// the notice's order, and the check the built notices are put through (scripts/notice.mjs), which
// test/build/pages.test.ts runs on dist/ and scripts/measure-ci.mjs on the measurement version.
// scripts/check-family.mjs checks that the folder is the kit's and unedited.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kitParts, kitWords } from '../src/lib/kitText.ts';
// @ts-expect-error: a plain JavaScript module with no types
import { KIT_FILES, NOTICE, kitNotice, noticeProblems } from '../scripts/notice.mjs';

interface Block {
  heading?: string;
  id?: string;
  paragraphs: string[];
}
type Version = 'plain' | 'measurement';
interface Kit {
  blocks: Record<string, Block>;
  html: Record<string, string>;
}

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const kit = (version: Version): Kit => kitNotice(version);
const order = (version: Version): string[] => NOTICE[version];
const files: Record<string, string> = KIT_FILES;
const VERSIONS: Version[] = ['plain', 'measurement'];
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

test('a paragraph of the kit is read as text and links', () => {
  assert.deepEqual(kitParts('Email [admin@example.org](mailto:admin@example.org).'), ['Email ', { words: 'admin@example.org', href: 'mailto:admin@example.org' }, '.']);
  assert.deepEqual(kitParts('[One](https://a.example/x) and [two](https://b.example/).'), [
    { words: 'One', href: 'https://a.example/x' }, ' and ', { words: 'two', href: 'https://b.example/' }, '.',
  ]);
  assert.deepEqual(kitParts('No link here (only brackets) [and these].'), ['No link here (only brackets) [and these].']);
  // only the two kinds of address the kit writes become links
  assert.deepEqual(kitParts('[x](javascript:alert(1))'), ['[x](javascript:alert(1))']);
  assert.equal(kitWords('See [Cloudflare’s privacy policy](https://www.cloudflare.com/privacypolicy/).'), 'See Cloudflare’s privacy policy.');
});

test('the kit gives the five blocks of the notice as it is today, and the six of the measurement version, for this site', () => {
  const json = JSON.parse(read('src/family-privacy/privacy.json')) as { kit: string; site: string; plain: Record<string, Block>; measurement: Record<string, Block> };
  assert.equal(json.site, 'lives');
  assert.equal(json.kit, read('public/family/VERSION').match(/^kit (.+)$/m)![1]);
  assert.deepEqual(Object.keys(json.plain), ['controller', 'cloudflare', 'outsideUk', 'rights', 'complaints']);
  assert.deepEqual(Object.keys(json.measurement), ['controller', 'cloudflare', 'outsideUk', 'rights', 'complaints', 'measurement']);
  assert.deepEqual(Object.keys(files), Object.keys(json.measurement));
  assert.equal(json.measurement.measurement.id, 'measurement');
  // what the kit says of this site is this site's: its name, its one address, and what it measures
  assert.ok(json.plain.controller.paragraphs[0].startsWith('Where Lives Stand is a Where They Stand project. '));
  for (const version of VERSIONS) {
    assert.ok(json[version].controller.paragraphs[0].endsWith(' Contact: [admin@wherelivesstand.com](mailto:admin@wherelivesstand.com).'), version);
    assert.ok(json[version].cloudflare.paragraphs[0].startsWith('Cloudflare hosts the site on its network and delivers its pages, as our processor.'), version);
    assert.equal(json[version].cloudflare.heading, undefined);
    assert.doesNotMatch(JSON.stringify(json[version]), /Anthropic|Backblaze|backup/, version);
  }
  assert.ok(json.measurement.measurement.paragraphs[0].includes('to tell Google when you open a publisher’s source or follow the Donate link. That is all it tells Google about: no list of the pages you read, and nothing about your weights or the countries you look at.'));
});

test('the app reads every paragraph of the kit as the kit’s own HTML has it', () => {
  for (const version of VERSIONS) {
    const { blocks, html } = kit(version);
    for (const [name, block] of Object.entries(blocks)) {
      const lines = [
        ...(block.heading ? [`<h2${block.id ? ` id="${block.id}"` : ''}>${escape(block.heading)}</h2>`] : []),
        ...block.paragraphs.map(p => `<p>${kitParts(p).map(part => (typeof part === 'string' ? escape(part) : `<a href="${escape(part.href)}">${escape(part.words)}</a>`)).join('')}</p>`),
      ];
      assert.deepEqual(lines, html[name].split('\n').filter(line => line && !line.startsWith('<!--')), `${version}: ${name}`);
    }
  }
});

test('both versions of the notice take every block from the kit, in the notice’s order, among the site’s own sections', () => {
  const source = read('src/pages/StandardPages.tsx');
  const component = (name: string) => {
    const from = source.indexOf(`const ${name}: React.FC = () => (`);
    assert.notEqual(from, -1, name);
    return source.slice(from, source.indexOf('\n);\n', from));
  };
  const entries = (jsx: string) => [...jsx.matchAll(/<KitBlock name="(\w+)" \/>|<h2[^>]*>([^<]+)<\/h2>/g)].map(m => m[1] ?? m[2]);
  assert.deepEqual(entries(component('PrivacyToday')), order('plain'));
  assert.deepEqual(entries(component('PrivacyMeasurement')), order('measurement'));
  // and holds no copy of its own of a block's heading or of the addresses the blocks link to
  const notices = source.slice(source.indexOf('const KitBlock'), source.indexOf('// The small print'));
  for (const version of VERSIONS) {
    for (const block of Object.values(kit(version).blocks)) {
      if (block.heading) assert.ok(!notices.includes(`>${block.heading}<`), block.heading);
      for (const part of block.paragraphs.flatMap(kitParts)) if (typeof part !== 'string' && part.href.startsWith('https://')) assert.ok(!source.includes(part.href), part.href);
    }
  }
  assert.doesNotMatch(notices, /Cloudflare, Inc\.|Information Commission|charity number/);
});

test('the check of a built notice passes a page with each block once, and says what is wrong with any other', () => {
  for (const version of VERSIONS) {
    const k = kit(version);
    const block = (name: string) => k.html[name].split('\n').filter(line => line && !line.startsWith('<!--')).join('');
    const page = (parts: string[]) => `<html><body><main>${parts.map(entry => (k.blocks[entry] ? block(entry) : `<h2>${entry}</h2><p>The site’s own words.</p>`)).join('')}</main></body></html>`;
    const good = page(order(version));
    assert.deepEqual(noticeProblems(good, order(version), k), [], version);
    // React's apostrophe
    assert.deepEqual(noticeProblems(good.replace('The site’s own words.', 'The site&#x27;s own words.'), order(version), k), [], version);

    const problems = (html: string): string[] => noticeProblems(html, order(version), k);
    // a block left out, a second copy of one, one out of place, and one with a word or a link changed
    assert.match(problems(page(order(version).filter(e => e !== 'rights'))).join('\n'), /"rights" is on the page 0 times/);
    assert.match(problems(page([...order(version), 'complaints'])).join('\n'), /"complaints" is on the page 2 times/);
    assert.match(problems(good.replace('</main>', '<h2>Complaints</h2><p>If you are unhappy, tell us.</p></main>')).join('\n'), /the heading "Complaints" is not there once/);
    const moved = order(version).filter(e => e !== 'outsideUk');
    assert.match(problems(page(['outsideUk', ...moved])).join('\n'), /not in the notice's order/);
    assert.match(problems(good.replace('short-lived security cookie', 'security cookie')).join('\n'), /"cloudflare" is on the page 0 times/);
    assert.match(problems(good.replace('https://ico.org.uk/make-a-complaint/', 'https://ico.org.uk/')).join('\n'), /"complaints" is on the page 0 times/);
    // a section the notice does not have, and a page with none of it
    assert.match(problems(good.replace('</main>', '<h2>Cookies</h2><p>None.</p></main>')).join('\n'), /the page's headings are/);
    assert.match(problems(page(order(version).filter(e => e !== 'Emails'))).join('\n'), /the site's own section "Emails" is not there once/);
    assert.deepEqual(problems('<p>nothing</p>'), ['the page has no <main>']);
  }
  // the measurement version is not the plain one, nor the other way round
  const plain = kit('plain');
  const measured = kit('measurement');
  const built = (k: Kit, version: Version) => `<main>${order(version).map(e => (k.blocks[e] ? k.html[e].split('\n').filter(l => l && !l.startsWith('<!--')).join('') : `<h2>${e}</h2>`)).join('')}</main>`;
  assert.notDeepEqual(noticeProblems(built(plain, 'plain'), order('measurement'), measured), []);
  assert.notDeepEqual(noticeProblems(built(measured, 'measurement'), order('plain'), plain), []);
});
