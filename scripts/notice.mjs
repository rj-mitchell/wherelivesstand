// Checks a built privacy notice against the family kit's blocks (src/family-privacy/, written by the kit's
// sync.mjs --privacy; docs/DECISIONS.md, 36): that the page holds each block once, in the kit's own words and
// markup, in its place among the site's own sections, and no second copy of one. test/build/pages.test.ts runs it
// on the notice as built (dist/privacy.html), and scripts/measure-ci.mjs on the measurement version in its test
// build. Plain Node with no dependencies.
import { readFileSync } from 'node:fs';

/** The kit's HTML file for each block (the kit's privacy.mjs, FILES). */
export const KIT_FILES = {
  controller: 'controller.html',
  cloudflare: 'cloudflare.html',
  outsideUk: 'outside-uk.html',
  rights: 'rights.html',
  complaints: 'complaints.html',
  measurement: 'measurement.html',
};

/** Each version of the notice, top to bottom: a kit block by its name, or the heading of a section of the site's own. */
export const NOTICE = {
  plain: ['controller', 'Visiting the site', 'cloudflare', 'Emails', 'outsideUk', 'Legal basis', 'rights', 'complaints'],
  measurement: ['controller', 'Visiting the site', 'cloudflare', 'measurement', 'Emails', 'outsideUk', 'Legal basis', 'rights', 'complaints'],
};

const privacyDir = new URL('../src/family-privacy/', import.meta.url);

/** The kit's blocks for one version ("plain" or "measurement"), from a privacy folder: as data, and as the kit's HTML. */
export function kitNotice(version, dir = privacyDir) {
  const blocks = JSON.parse(readFileSync(new URL('privacy.json', dir), 'utf8'))[version];
  const html = Object.fromEntries(
    Object.keys(blocks).map(name => [name, readFileSync(new URL(`${version === 'measurement' ? 'measurement/' : ''}${KIT_FILES[name]}`, dir), 'utf8')]),
  );
  return { blocks, html };
}

const unescape = html => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const textOf = html => unescape(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
/** A paragraph of privacy.json as a reader sees it: each [words](address) as its words. */
const words = paragraph => paragraph.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');
const count = (all, part) => all.split(part).length - 1;

/**
 * What is wrong with a built notice, as a list (empty when nothing is). `html` is the page, `order` one of NOTICE's
 * lists, and `kit` what kitNotice gives.
 */
export function noticeProblems(html, order, kit) {
  const problems = [];
  const start = html.indexOf('<main');
  const end = html.indexOf('</main>');
  if (start === -1 || end === -1) return ['the page has no <main>'];
  // React writes an apostrophe as &#x27; and the kit as itself: compare them as the same
  const main = html.slice(start, end).replace(/&#x27;/g, "'");
  const text = textOf(main);
  const h2s = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(m => textOf(m[1]));

  for (const name of Object.keys(kit.blocks)) if (!order.includes(name)) problems.push(`the kit's block "${name}" has no place in the notice`);
  const at = [];
  for (const entry of order) {
    const block = kit.blocks[entry];
    if (!block) {
      // a section of the site's own, by its heading
      if (entry in KIT_FILES) problems.push(`the kit gives no "${entry}" block`);
      else if (count(main, `<h2>${entry}</h2>`) !== 1) problems.push(`the site's own section "${entry}" is not there once`);
      at.push(main.indexOf(`<h2>${entry}</h2>`));
      continue;
    }
    // the block as the kit's HTML has it, heading and paragraphs together, once
    const want = (kit.html[entry] ?? '').split('\n').filter(line => line && !line.startsWith('<!--')).join('');
    if (!want) problems.push(`the kit's HTML for "${entry}" is empty`);
    else if (count(main, want) !== 1) problems.push(`"${entry}" is on the page ${count(main, want)} times as the kit's HTML has it, not once`);
    at.push(main.indexOf(want));
    // and the words of privacy.json, each once: a second copy of a block would say them twice
    if (block.heading && h2s.filter(h => h === block.heading).length !== 1) problems.push(`the heading "${block.heading}" is not there once`);
    if (block.heading && !main.includes(`<h2${block.id ? ` id="${block.id}"` : ''}>${block.heading}</h2>`)) problems.push(`the heading "${block.heading}" is not an <h2>${block.id ? ` with the id "${block.id}"` : ''}`);
    for (const paragraph of block.paragraphs) {
      const n = count(text, words(paragraph));
      if (n !== 1) problems.push(`a paragraph of "${entry}" is on the page ${n} times, not once: ${words(paragraph).slice(0, 60)}…`);
    }
  }
  if (at.some((position, i) => position === -1 || (i > 0 && position <= at[i - 1]))) problems.push(`the sections are not in the notice's order: ${order.join(', ')}`);
  // every heading on the page is the kit's or one of the site's own sections, in order, and nothing else
  const expected = order.map(entry => (kit.blocks[entry] ? kit.blocks[entry].heading : entry)).filter(Boolean);
  if (h2s.join(' | ') !== expected.join(' | ')) problems.push(`the page's headings are "${h2s.join('", "')}", not "${expected.join('", "')}"`);
  return problems;
}
