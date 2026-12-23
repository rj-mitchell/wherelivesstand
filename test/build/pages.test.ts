// Checks the built site in dist/ (run after `npm run build`, as `npm run test:build`): that each page's static HTML
// carries its heading and the figures the app works out for the balanced weights, that it can be served under the
// content security policy, and the sitemap, redirects, preloads and structured data scripts/postbuild.mjs writes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { categories, countries, indicators, rank } from '../helpers.ts';
import { countrySummary, summaryText } from '../../src/lib/summary.ts';
import { shownRegion } from '../../src/data/regions.ts';
import { DATA_UPDATED, formatDate } from '../../src/config.ts';
import { CHANGES } from '../../src/data/changes.ts';
import { MIN_INDICATORS, ordinal } from '../../src/lib/scoring.ts';
// @ts-expect-error: a plain JavaScript module with no types
import { NOTICE, kitNotice, noticeProblems } from '../../scripts/notice.mjs';

const dist = new URL('../../dist/', import.meta.url);
if (!existsSync(new URL('index.html', dist))) throw new Error('dist/ is missing: run npm run build first');
const read = (path: string) => readFileSync(new URL(path, dist), 'utf8');
const ORIGIN = 'https://wherelivesstand.com';

const unescape = (html: string) => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** The text of some HTML, as a reader or a search engine without JavaScript gets it. */
const text = (html: string) =>
  unescape(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ');
const h1s = (html: string) => [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => text(m[1]).trim());
const meta = (html: string, name: string) => unescape(html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1] ?? '');
const jsonLd = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));

const balanced = rank();
const withPages = Object.values(countries).filter(c => !c.isDependency);
const TEXT_PAGES = ['about', 'method', 'privacy', 'small-print', 'corrections', 'use-it', 'behind-the-rankings', 'status', 'data'];

test('every country page has its name as its one h1, and the score and rank the app gives it', () => {
  assert.ok(withPages.length > 190);
  for (const c of withPages) {
    const html = read(`country/${c.iso3}.html`);
    assert.deepEqual(h1s(html), [`${c.name}: Quality of life`], c.iso3);
    const page = text(html);
    const computed = balanced.byIso[c.iso3];
    if (computed.rank != null) {
      const score = computed.compositeScore!.toFixed(1);
      assert.ok(page.includes(`Overall score${score} / 100`), `${c.iso3}: score ${score}`);
      assert.ok(page.includes(`Rank${computed.rank} of ${balanced.rankedCount}`), `${c.iso3}: rank ${computed.rank}`);
      assert.ok(page.includes('Under the balanced weights'), c.iso3);
      assert.ok(meta(html, 'description')!.startsWith(`${c.name}: ${score} out of 100 for quality of life, ${ordinal(computed.rank)} of ${balanced.rankedCount} countries`), c.iso3);
      for (const f of [...computed.activeStrengths, ...computed.activeWeaknesses]) assert.ok(page.includes(`${f.indicatorName}${f.badgeText}`), `${c.iso3}: ${f.indicatorName}`);
      // The countries either side of it in the rankings
      for (const r of [computed.rank - 1, computed.rank + 1]) {
        const n = balanced.list[r - 1];
        if (r >= 1 && n?.rank != null) assert.ok(unescape(html).includes(`href="/country/${n.iso3}">${n.name}</a>, ${ordinal(r)}`), `${c.iso3}: neighbour ${n.iso3}`);
      }
    } else {
      assert.ok(page.includes('Not ranked.'), c.iso3);
      assert.match(meta(html, 'description')!, new RegExp(`^${c.name} is not ranked`), c.iso3);
    }
    // Every indicator, with its value as published or "No figure"
    for (const ind of indicators) {
      const v = c.indicators[ind.id];
      assert.ok(page.includes(v ? v.formatted : 'No figure'), `${c.iso3}: ${ind.id}`);
    }
    assert.ok(html.includes('href="/method"'), c.iso3);
    const crumbs = jsonLd(html).find(d => d['@type'] === 'BreadcrumbList');
    assert.equal(crumbs?.itemListElement[1].item, `${ORIGIN}/country/${c.iso3}`, c.iso3);
  }
});

test("a country page starts with the country: its heading and its own sentences come before the map, the notes and the footer (decision 47)", () => {
  for (const c of withPages) {
    const html = read(`country/${c.iso3}.html`);
    const at = (s: string) => {
      const i = html.indexOf(s);
      assert.ok(i >= 0, `${c.iso3}: ${s}`);
      return i;
    };
    const [header, h1, summary, map, notes, footer] = ['</header>', '<h1 id="dossier-title"', '<p id="dossier-summary"', 'id="map-title"', 'Data last updated', '<footer'].map(at);
    assert.ok(header < h1 && h1 < summary && summary < map && map < notes && notes < footer, c.iso3);
    // Between the header and the heading, nothing a reader sees but the dialog's close link, which has no text
    assert.equal(text(html.slice(header, h1)).trim(), '', c.iso3);
    // The sentences are the ones the app writes for the balanced weights, with the neighbours as links to their pages
    const p = html.slice(summary, html.indexOf('</p>', summary) + 4);
    const parts = countrySummary(balanced.byIso[c.iso3], balanced, categories, indicators, true);
    assert.equal(text(p).trim(), summaryText(parts), c.iso3);
    for (const part of parts) if (typeof part !== 'string') assert.ok(p.includes(`<a href="/country/${part.iso3}">`), `${c.iso3}: ${part.iso3}`);
    // and the line under the heading names the region they do
    assert.ok(text(html).includes(`${shownRegion(c)}, country code ${c.iso3}`), `${c.iso3}: region`);
  }
  // Two by their words, worked out again from the figures
  for (const iso3 of ['BGD', 'GBR']) {
    const c = balanced.byIso[iso3];
    const page = text(read(`country/${iso3}.html`));
    const name = iso3 === 'GBR' ? 'the United Kingdom' : c.name;
    assert.ok(page.includes(`Under the balanced weights, ${name} scores ${c.compositeScore!.toFixed(1)} out of 100 for quality of life, ${ordinal(c.rank!)} of the ${balanced.rankedCount} countries ranked.`), iso3);
  }
});

test('a country page stays a reasonable size', () => {
  for (const c of withPages) assert.ok(read(`country/${c.iso3}.html`).length < 64_000, c.iso3);
});

test('the home page links to every country page, ranked in the table and the rest below it', () => {
  const html = read('index.html');
  assert.deepEqual(h1s(html), ['Quality of life, country by country: the map and rankings']);
  for (const c of withPages) assert.ok(html.includes(`href="/country/${c.iso3}"`), c.iso3);
  const first = balanced.list[0];
  assert.ok(text(html).includes(`1${first.name}${first.compositeScore!.toFixed(1)}`));
});

test('the methodology and Behind the rankings have no copy slips the audit of December 2026 found', () => {
  const method = read('method.html');
  // a link whose address holds parentheses keeps them all, and leaves no stray one in the text
  assert.ok(method.includes('href="https://www.who.int/data/gho/data/indicators/indicator-details/GHO/estimated-road-traffic-death-rate-(per-100-000-population)"'));
  assert.ok(!text(method).includes('Road traffic death rate)'));
  for (const page of ['method', 'behind-the-rankings']) {
    const t = text(read(`${page}.html`));
    assert.ok(!/from Derived from|\+ GeoNames|\b100k\b/.test(t), page);
    assert.ok(!/\b(?:lower|higher|0) = /.test(t), `${page}: "=" in running text`);
    assert.ok(!/\b(?:Score|Index|Gini) \d+-\d+\b/.test(t), `${page}: a range written with a hyphen`);
  }
});

test("a country's climate figures do not repeat the figures in its table of indicators", () => {
  for (const iso of ['NOR', 'GBR', 'SGP']) {
    const html = read(`country/${iso}.html`);
    const facts = text(html.match(/<section aria-labelledby="facts-title">([\s\S]*?)<\/section>/)?.[1] ?? '');
    assert.ok(facts.includes('Climate where people live') && facts.includes('Mean temperature'), iso);
    for (const v of Object.values(countries[iso].indicators)) {
      if (v) assert.ok(!facts.includes(v.formatted), `${iso}: ${v.formatted} is in the table and again under the climate`);
    }
    assert.ok(!text(html).includes('Selected figures'), iso);
    assert.match(text(html), new RegExp(`${countries[iso].name} is covered by \\d+ of ${indicators.length} indicators`), iso);
  }
});

test('on the home page the weights come before the table, so a phone meets the presets first (decision 26)', () => {
  const html = read('index.html');
  const [map, weights, table] = ['id="map-frame"', 'id="weights"', 'id="rankings"'].map((id) => html.indexOf(id));
  assert.ok(map >= 0 && weights >= 0 && table >= 0, 'the map, the weights and the table are all in the page');
  assert.ok(map < weights && weights < table, 'the map, then the weights, then the table');
  assert.ok(html.indexOf('href="#weights"') < html.indexOf('href="#rankings"'), 'the skip link to the weights comes first');
});

test('the text pages and the comparison carry their own text', () => {
  assert.deepEqual(h1s(read('about.html')), ['About']);
  // A page reached from the footer has the link's word as its title and heading (the family glossary, "Page names")
  for (const [page, name] of [['about', 'About'], ['method', 'Methodology'], ['use-it', 'Use it'], ['corrections', 'Corrections'], ['privacy', 'Privacy'], ['small-print', 'The small print'], ['status', 'Status'], ['data', 'Data and API']]) {
    assert.deepEqual(h1s(read(`${page}.html`)), [name], page);
    assert.match(read(`${page}.html`), new RegExp(`<title>${name} \\| Where Lives Stand</title>`), page);
  }
  assert.deepEqual(h1s(read('method.html')), ['Methodology']);
  assert.deepEqual(h1s(read('behind-the-rankings.html')), ['Behind the rankings']);
  assert.deepEqual(h1s(read('404.html')), ['Page not found']);
  assert.equal(h1s(read('compare.html')).length, 1);
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404']) {
    const html = read(`${page}.html`);
    assert.ok(!html.includes('Loading the figures'), page);
    assert.match(html, /<div id="root" data-prerendered>/, page);
  }
});

test('no page has an inline style, which the content security policy would block', () => {
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404', ...withPages.map(c => `country/${c.iso3}`)]) {
    assert.ok(!/<[^>]+\sstyle=/.test(read(`${page}.html`)), page);
  }
});

test('no page links to a Markdown file or names one: the pages say it in plain English (the owner, 6 December 2026)', () => {
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404']) {
    const html = read(`${page}.html`);
    assert.ok(!/href="[^"]*\.md[#"?]/.test(html), page);
    assert.ok(!/\b[\w/-]+\.md\b/.test(text(html)), page);
  }
});

test('only the map views preload the figures and the map; every page preloads the typefaces', () => {
  const json = /<link rel="preload" href="\/assets\/(countries|world-paths)-[^"]+\.json"/g;
  for (const page of ['index', 'compare', 'country/GBR']) assert.equal(read(`${page}.html`).match(json)?.length, 2, page);
  for (const page of [...TEXT_PAGES, '404']) {
    const html = read(`${page}.html`);
    assert.equal(html.match(json), null, page);
    assert.equal(html.match(/<link rel="preload" href="\/family\/fonts\/[^"]+" as="font"/g)?.length, 2, page);
  }
});

test('the figures the browser loads are the dataset without its raw values', () => {
  const file = read('index.html').match(/\/assets\/(countries-[^"]+\.json)/)![1];
  const served = JSON.parse(read(`assets/${file}`));
  const expected = JSON.parse(JSON.stringify(countries, (k, v) => (k === 'raw' && typeof v === 'number' ? undefined : v)));
  assert.deepEqual(served, expected);
});

test('the sitemap dates the country pages by the data, and no page by the build', () => {
  const sitemap = read('sitemap.xml');
  const entries = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)].map(m => [m[1], m[2]]);
  // the eleven pages, less /compare, whose canonical address is the United Kingdom and France's page, and the eight
  // featured comparisons
  assert.equal(entries.length, withPages.length + 10 + 8);
  assert.ok(!sitemap.includes(`<loc>${ORIGIN}/compare</loc>`));
  for (const page of ['status', 'data']) assert.ok(sitemap.includes(`<loc>${ORIGIN}/${page}</loc>`), page);
  for (const old of ['press', 'terms', 'accessibility']) assert.ok(!sitemap.includes(`${ORIGIN}/${old}<`), old);
  for (const [loc, date] of entries) {
    if (loc.includes('/country/') || loc === `${ORIGIN}/` || loc.startsWith(`${ORIGIN}/compare/`)) assert.equal(date, DATA_UPDATED, loc);
    else if (date) assert.match(date, /^\d{4}-\d{2}-\d{2}$/, loc);
  }
});

test("the United Kingdom's featured comparisons: a page each, titled in everyday words, with the comparison's text, in the sitemap and linked from every comparison (the research plan of 8 December 2026, V1)", () => {
  const { rankedCount } = balanced;
  const sitemap = read('sitemap.xml');
  const redirects = new Set(read('_redirects').split('\n'));
  const FEATURED = ['USA', 'CAN', 'AUS', 'NZL', 'IRL', 'DEU', 'FRA', 'ESP'];
  for (const iso3 of FEATURED) {
    const path = `/compare/GBR-${iso3}`;
    const html = read(`${path.slice(1)}.html`);
    const name = countries[iso3].name;
    assert.match(html, new RegExp(`<title>United Kingdom vs ${name}: quality of life compared \\| Where Lives Stand</title>`), iso3);
    assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}${path}"`), iso3);
    assert.deepEqual(h1s(html), [`United Kingdom and ${name} compared`], iso3);
    assert.ok(meta(html, 'description').includes(`United Kingdom ${ordinal(balanced.byIso.GBR.rank!)} of ${rankedCount} countries, ${name} ${ordinal(balanced.byIso[iso3].rank!)}`), iso3);
    assert.ok(sitemap.includes(`<loc>${ORIGIN}${path}</loc>`), iso3);
    assert.ok(redirects.has(`${path.toLowerCase()} ${path} 301`) && redirects.has(`${path}/ ${path} 301`), iso3);
    // the same text as the comparison: the overall line and every indicator
    for (const ind of indicators) assert.ok(text(html).includes(ind.name), `${iso3}: ${ind.name}`);
    // its own name in the list of featured comparisons is not a link; the other seven are
    const list = html.match(/<section aria-labelledby="cmp-featured"[\s\S]*?<\/section>/)![0];
    assert.match(list, new RegExp(`<span aria-current="page"[^>]*>United Kingdom vs ${name}</span>`), iso3);
    assert.equal([...list.matchAll(/<a href="\/compare\/GBR-([A-Z]{3})">/g)].length, 7, iso3);
  }
  // the bare comparison links to all eight, and its canonical address is the United Kingdom and France's page
  const compare = read('compare.html');
  for (const iso3 of FEATURED) assert.ok(compare.includes(`<a href="/compare/GBR-${iso3}">`) || iso3 === 'FRA', iso3);
  assert.ok(compare.includes(`<link rel="canonical" href="${ORIGIN}/compare/GBR-FRA"`));
});

test("a country's title says how many countries it is compared with, worked out from the data (V2)", () => {
  const { rankedCount } = balanced;
  for (const c of withPages) {
    const words = balanced.byIso[c.iso3]?.rank != null ? `quality of life compared with ${rankedCount - 1} countries` : 'quality of life figures';
    assert.ok(read(`country/${c.iso3}.html`).includes(`<title>${c.name.replace(/&/g, '&amp;')}: ${words} | Where Lives Stand</title>`), c.iso3);
  }
});

test('the redirects: lower-case codes and trailing slashes are permanent, territories go to their country', () => {
  const lines = new Set(read('_redirects').split('\n'));
  assert.ok(lines.has('/country/gbr /country/GBR 301'));
  assert.ok(lines.has('/country/GBR/ /country/GBR 301'));
  assert.ok(lines.has('/about/ /about 301'));
  assert.ok(lines.has('/country/PRI /country/USA 302'));
  assert.ok(lines.has('/country/CYN /country/CYP 301'));
  for (const c of withPages) assert.ok(!lines.has(`/country/${c.iso3} /country/${c.parentIso} 302`), c.iso3);
});

test('the pages that moved with family kit 2.8.0 are sent on permanently, in every form they had, and are gone', () => {
  const lines = new Set(read('_redirects').split('\n'));
  for (const end of ['', '/', '.html']) {
    assert.ok(lines.has(`/press${end} /use-it 301`), `press${end}`);
    assert.ok(lines.has(`/terms${end} /small-print#terms 301`), `terms${end}`);
    assert.ok(lines.has(`/accessibility${end} /small-print#accessibility 301`), `accessibility${end}`);
  }
  for (const old of ['press', 'terms', 'accessibility']) assert.ok(!existsSync(new URL(`${old}.html`, dist)), old);
  // the sister sites' names for pages that have another name here (the audit of December 2026, WLI-07 and question 8)
  for (const end of ['', '/', '.html']) {
    assert.ok(lines.has(`/methodology${end} /method 301`), `methodology${end}`);
    assert.ok(lines.has(`/named${end} /corrections#named 301`), `named${end}`);
    assert.ok(lines.has(`/developers${end} /data 301`), `developers${end}`);
  }
  const small = read('small-print.html');
  for (const id of ['terms', 'reuse', 'accessibility']) assert.match(small, new RegExp(`<h[23] id="${id}">`), id);
});

test('the site is described as published by Where They Stand, under no other name, in the family kit\'s words', () => {
  // public/family/publisher.html, once in every page's head
  for (const page of ['index', 'about', '404', 'country/GBR']) {
    const graphs = jsonLd(read(`${page}.html`)).filter(d => d['@graph']);
    assert.equal(graphs.length, 1, page);
    const org = graphs[0]['@graph'].find((d: { '@type': string }) => d['@type'] === 'Organization');
    const site = graphs[0]['@graph'].find((d: { '@type': string }) => d['@type'] === 'WebSite');
    assert.deepEqual(org, { '@type': 'Organization', '@id': 'https://wheretheystand.uk/#org', name: 'Where They Stand', url: 'https://wheretheystand.uk/', founder: { '@id': 'https://wheretheystand.uk/about#rob-mitchell' } }, page);
    // kit 2.8.0: the founder as a Person, and the site's creator
    const person = graphs[0]['@graph'].find((d: { '@type': string }) => d['@type'] === 'Person');
    assert.equal(person.name, 'Rob Mitchell', page);
    assert.deepEqual(site.creator, { '@id': 'https://wheretheystand.uk/about#rob-mitchell' }, page);
    assert.equal(site.name, 'Where Lives Stand', page);
    assert.equal(site.alternateName, undefined, page);
    assert.deepEqual(site.publisher, { '@id': 'https://wheretheystand.uk/#org' }, page);
  }
});

test('the head is the family kit\'s: one manifest, one of each sharing tag, the two typefaces preloaded once', () => {
  for (const page of ['index', 'about', '404', 'country/GBR']) {
    const html = read(`${page}.html`);
    assert.deepEqual(html.match(/<link rel="manifest"[^>]*>/g), ['<link rel="manifest" href="/family/site.webmanifest">'], page);
    for (const tag of ['og:site_name', 'og:locale', 'og:type', 'og:title', 'og:description', 'twitter:card']) {
      assert.equal(html.match(new RegExp(`(property|name)="${tag}"`, 'g'))?.length, 1, `${page}: ${tag}`);
    }
  }
  assert.ok(!existsSync(new URL('site.webmanifest', dist)), 'the old manifest at the root is gone');
});

test("every page's header is the family kit's, with the four links of its menu, and Methodology is not among them", () => {
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404', ...withPages.map(c => `country/${c.iso3}`)]) {
    const header = read(`${page}.html`).match(/<header[\s\S]*?<\/header>/)![0];
    for (const cls of ['wts-masthead', 'wts-masthead__inner', 'wts-masthead__brand', 'wts-masthead__mark', 'wts-masthead__name', 'wts-phase-tag']) {
      assert.match(header, new RegExp(`class="[^"]*\\b${cls}\\b[^_-]`), `${page}: ${cls}`);
    }
    // the kit's phase tag beside the name, not the grey strip under the band it replaced (kit 2.8.0)
    assert.doesNotMatch(header, /class="wts-phase"|wts-phase__tag/, page);
    const menu = header.match(/<nav aria-label="Main"[^>]*><ul class="wts-nav">([\s\S]*?)<\/ul><\/nav>/)![1];
    const links = [...menu.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m => [m[1].replace(/\?.*$/, ''), m[2]]);
    assert.deepEqual(links, [['/', 'Rankings'], ['/compare', 'Compare'], ['/behind-the-rankings', 'Behind the rankings'], ['/about', 'About']], page);
    // One link at most is the current page, and on the text pages it is the page's own
    const current = [...menu.matchAll(/<a href="([^"]+)" aria-current="page">/g)].map(m => m[1]);
    assert.ok(current.length <= 1, page);
    if (page === 'about' || page === 'behind-the-rankings') assert.deepEqual(current, [`/${page}`], page);
    if (page === 'method') assert.deepEqual(current, [], page);
    // The header holds the menu and no search, as on the family's other sites (docs/DECISIONS.md, 21)
    assert.doesNotMatch(header, /<input|role="combobox"|Find a country/, page);
  }
});

test("every page's footer has the family's links and the maker's credit, and Corrections and About lead to \"If you're named\"", () => {
  const links = (html: string) =>
    [...html.match(/<nav aria-label="About this site">([\s\S]*?)<\/nav>/)![1].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m => [m[1], m[2]]);
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404', ...withPages.map(c => `country/${c.iso3}`)]) {
    assert.deepEqual(links(read(`${page}.html`)), [
      ['/about', 'About'], ['/method', 'Methodology'], ['/use-it', 'Use it'], ['/corrections', 'Corrections'],
      ['/privacy', 'Privacy'], ['/small-print', 'The small print'], ['/status', 'Status'],
      ['https://github.com/rj-mitchell/wherelivesstand', 'Source code'],
    ], page);
    // the family kit's footer (public/family/footer.html) under the shelf, with the site's notices in its slot
    const html = read(`${page}.html`);
    assert.match(html, /<nav class="wts-shelf"[\s\S]*<\/nav>\s*(<\/div>)?\s*<div>\s*<!-- Where They Stand family kit \d+\.\d+\.\d+: footer/, page);
    assert.match(html, /<p class="wts-foot__notices">Independent\. Not affiliated with any of the publishers whose figures it uses\. Quote it, share it, use it: just say where it came from\. The code is under AGPL-3\.0 and the site’s own text under CC BY 4\.0; each figure is under its publisher’s terms\. Data last updated [^<]+\./, page);
    assert.match(html, /<p class="wts-foot__maker">Made by <a href="https:\/\/wheretheystand\.uk\/about#rob-mitchell">Rob Mitchell<\/a><\/p>/, page);
    assert.ok(!html.includes('wts:notices'), page);
  }
  // The site names no people, so "If you're named" is a section of Corrections (docs/DECISIONS.md, 18)
  assert.match(read('corrections.html'), /<h2 id="named">If you’re named<\/h2>/);
  assert.ok(read('about.html').includes(`<a href="/corrections#named">If you’re named on this site</a>`));
});

test('with measurement off, as it ships, no page loads measure.js or anything from Google, and the policy names no Google host', () => {
  // src/config.ts, ADS (docs/DECISIONS.md, 19); test/measure.test.ts checks what the build does when it is on
  const pages = ['index.html', '404.html', 'compare.html', ...TEXT_PAGES.map(p => `${p}.html`), ...withPages.map(c => `country/${c.iso3}.html`)];
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(html, /measure\.js|googletagmanager|data-wts-measure-open|Measurement choices/, page);
  }
  assert.doesNotMatch(read('_headers'), /google|doubleclick/i);
  const privacy = text(read('privacy.html'));
  assert.ok(privacy.includes('This site uses no cookies, advertising or tracking, and needs no account.'));
  assert.ok(!privacy.includes('Measuring visits'));
  // the inert marks measure.js would read: the Donate link in the kit's shelf, and each publisher's source
  assert.match(read('country/NOR.html'), /data-wts-conversion="source_opened"/);
  assert.match(read('behind-the-rankings.html'), /data-wts-conversion="source_opened"/);
  assert.match(read('about.html'), /data-wts-conversion="donate_click">Donate<\/a>/);
});

test("the family's words: the phase tag, the skip link, the report section, the log, the promise, the privacy skeleton and the 404 page", () => {
  // The charity's family/GLOSSARY.md as revised on 1 December 2026 (docs/DECISIONS.md, 22)
  for (const page of [...TEXT_PAGES, 'index', 'compare', '404', 'country/GBR']) {
    const html = read(`${page}.html`);
    assert.match(html, /<a href="#main" class="wts-skip">Skip to main content<\/a>/, page);
    // the kit's phase tag (kit 2.8.0): the word for the eye, the glossary's whole banner for a screen reader
    assert.ok(html.includes('<a class="wts-phase-tag" href="/corrections#report"><span class="wts-phase-tag__word">Beta</span><span class="wts-visually-hidden">. This site is still being improved. Report a problem</span></a>'), page);
    assert.ok(text(html).includes('The code is under AGPL-3.0 and the site’s own text under CC BY 4.0; each figure is under its publisher’s terms.'), page);
    assert.ok(text(html).includes('Independent. Not affiliated with any of the publishers whose figures it uses.'), page);
  }
  const corrections = read('corrections.html');
  assert.match(corrections, /<h2 id="report">Reporting a problem<\/h2>/);
  assert.match(corrections, /<h2 id="log">Corrections log<\/h2>/);
  // the report section's introduction starts with the phase banner's sentence (the family glossary, "Phase banner")
  assert.match(text(corrections), /Reporting a problemThis site is still being improved\./);
  assert.ok(text(corrections).includes('Every report is read by a person, and spotting mistakes is how the record stays right.'));
  const promise = 'We reply within 5 working days, and decide within 20 working days.';
  assert.ok(text(corrections).includes(`${promise} Anything that may be unlawful or harmful is dealt with sooner, and requests to remove a private person’s details come first.`));
  assert.ok(text(read('small-print.html')).includes(promise));
  const privacy = read('privacy.html');
  for (const h of ['Data controller', 'Your rights']) assert.ok(privacy.includes(`<h2>${h}</h2>`), h);
  // "Data controller" now ends with the site's one address for contact (the owner, 6 December 2026; docs/DECISIONS.md, 36)
  assert.match(text(privacy), /needs no account\.Last updated \d+ [A-Z][a-z]+ 20\d\d\.Data controllerWhere Lives Stand is a Where They Stand project\. Where They Stand is applying to register as a charity in England and Wales\. Until it is registered, the sites are run by its founder, Rob Mitchell, who is the data controller for the personal information described here\. Once it is registered, the charity will be\. Contact: admin@wherelivesstand\.com\.Visiting the site/);
  assert.ok(privacy.includes('<a href="https://ico.org.uk/make-a-complaint/">'));
  // The owner's decisions of 2 December 2026 (docs/DECISIONS.md, 24): the legal basis, and the Terms' liability sentence
  assert.match(text(privacy), /Legal basisWe rely on legitimate interests: /);
  // The notices after the owner's privacy audit (docs/DECISIONS.md, 25): Cloudflare as host and its security cookie,
  // email through Cloudflare to Gmail, transfers, the right to object on its own, and complaints to us and the ICO
  for (const h of ['Outside the UK', 'Legal basis', 'Your rights', 'Complaints']) assert.ok(privacy.includes(`<h2>${h}</h2>`), h);
  assert.match(text(privacy), /Emails.*Outside the UK.*Legal basis.*Your rights.*Complaints/);
  // The paragraph about Cloudflare is the family kit's since kit 2.9.0 (the owner chose one paragraph for all six
  // sites on 6 December 2026; docs/DECISIONS.md, 36), so the first sentence pinned here is the kit's, in place of
  // "Cloudflare, Inc. hosts the site on its network, as our processor, and handles every request." The site's own
  // sentence that stood in the old paragraph follows it, as a paragraph of its own.
  for (const words of [
    'Cloudflare hosts the site on its network and delivers its pages, as our processor. It sees each request as it passes, including your IP address, possibly outside the UK, under Cloudflare’s privacy policy.',
    'for that purpose only.We do not add analytics, and Where They Stand does not receive or keep a record of visits.The typefaces, the map and the figures all come from this site;',
    'Its analytics and visitor tracking are turned off. If it has to check that a visitor isn’t an automated program, it may set a short-lived security cookie for that purpose only.',
    'Email sent to admin@wherelivesstand.com passes through Cloudflare’s email routing to the charity’s email account at Google (Gmail).',
    'Cloudflare is certified under the UK Extension to the EU–US Data Privacy Framework, and its data processing addendum adds the EU standard contractual clauses with the UK Addendum.',
    'ask us to restrict how it is used.',
    'Your rightsUnder UK data protection law you can ask for a copy of information held about you, ask for it to be corrected or deleted, or ask us to restrict how it is used. Email admin@wherelivesstand.com.You also have the right to object',
    'We acknowledge every complaint within 30 days, keep you told of progress and tell you the outcome. You can also complain to the Information Commission (the ICO).',
  ]) assert.ok(text(privacy).includes(words), words);
  assert.ok(privacy.includes('<a href="https://www.cloudflare.com/cloudflare-customer-dpa/">data processing addendum</a>'));
  assert.equal(privacy.split('https://ico.org.uk/make-a-complaint/').length, 2, 'the ICO once');
  assert.doesNotMatch(text(privacy), /Commissioner|Hostkey|Anthropic|Backblaze|backup/);
  assert.ok(privacy.includes('<a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a>'));
  assert.ok(privacy.includes('<p>We do not add analytics, and Where They Stand does not receive or keep a record of visits.</p>'));
  // the old paragraph's sentences that the kit's paragraph now covers are gone
  assert.doesNotMatch(text(privacy), /Cloudflare, Inc\.|handles every request|Like any web server|describes how it treats that information/);
  assert.ok(text(read('small-print.html')).includes('To the extent the law allows, Where They Stand is not liable for any loss arising from use of, or reliance on, the site.'));
  // About (the family glossary, "About pages", 5 December 2026): its own words, none of the old shared headings
  const aboutHtml = read('about.html');
  const about = text(aboutHtml);
  assert.ok(about.includes('Rob Mitchell makes Where Lives Stand and runs it for now, as a Where They Stand project. Where They Stand is applying to register as a charity in England and Wales; once it is registered, the charity will run the site.'));
  assert.ok(about.includes('Where Lives Stand is independent. It is not affiliated with or endorsed by any of the publishers whose figures it uses.'));
  assert.ok(aboutHtml.includes('<a href="https://wheretheystand.uk/about#rob-mitchell">'));
  for (const link of ['https://wheretheystand.uk/', 'https://wheretheystand.uk/donate', 'https://github.com/rj-mitchell/wherelivesstand']) assert.ok(aboutHtml.includes(`href="${link}"`), link);
  for (const old of ['Running the site', 'In the family', 'More about the site']) assert.ok(!aboutHtml.includes(`>${old}</h2>`), old);
  assert.match(aboutHtml, /<p class="wts-lede">/);
  // Use it opens with the owner's paragraph (the family glossary, "Use and quote")
  assert.match(text(read('use-it.html')), /Use itUse it\. Quote it, cite it, screenshot it and share it, in print, on air or online, commercial or not\. That’s what it’s for\. Just say where it came from: credit Where Lives Stand and link to the page\./);
  // The small print opens with its short version
  assert.match(text(read('small-print.html')), /The small printThe short version: /);
  const notFound = read('404.html');
  // its own line in place of the standard wording, worked out from the count of countries ranked
  assert.ok(text(notFound).includes(`This page ranks ${ordinal(balanced.rankedCount + 1)} of ${balanced.rankedCount}.`));
  assert.ok(!text(notFound).includes('We can’t find a page at this address'));
  assert.ok(notFound.includes('<a href="/corrections#report">If a link on this site brought you here, please tell us.</a>'));
  // Page text has curly apostrophes and quotation marks; straight ones are for code
  for (const page of [...TEXT_PAGES, 'index', '404', 'country/GBR']) {
    const body = read(`${page}.html`).match(/<div id="root"[\s\S]*$/)![0].replace(/<code>[\s\S]*?<\/code>/g, '');
    assert.doesNotMatch(text(body).replace(/<script[\s\S]*$/, ''), /\w['"]\w|\w' /, page);
  }
});

test('the home page has the live strip beside the rankings, with the latest changes and their dates', () => {
  const html = read('index.html');
  const strip = html.match(/<aside class="wts-live"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(strip, 'the live strip is in the static HTML');
  assert.ok(html.indexOf('<div class="wts-ask-live">') < html.indexOf('<aside class="wts-live"'));
  assert.ok(html.indexOf('id="table-filter"') < html.indexOf('<aside class="wts-live"'), 'the filter, then the strip');
  for (const c of CHANGES.slice(0, 2)) {
    assert.ok(unescape(strip).includes(`<span class="wts-live__meta">${formatDate(c.date)}</span><a href="${c.href}">${c.line}</a>`), c.line);
  }
  assert.ok(strip.includes('href="/corrections#log"'));
  assert.ok(html.includes('placeholder="For example, Norway"'));
});

test('the source says hello, humans.txt says who made it, and the kit\'s description gives the count this build ranks', () => {
  for (const page of ['index', 'about', '404', 'country/GBR']) {
    const html = read(`${page}.html`);
    assert.ok(html.startsWith('<!doctype html>\n<!-- Hello. You’re reading the source of Where Lives Stand. All of it is at https://github.com/rj-mitchell/wherelivesstand (AGPL-3.0). Made by Rob Mitchell: https://wheretheystand.uk/about#rob-mitchell. Found a bug, or want to help? admin@wheretheystand.uk -->'), page);
    assert.ok(html.includes(`${balanced.rankedCount} countries ranked on ${indicators.length} published indicators`), page);
    assert.doesNotMatch(html, new RegExp(`\\b(?!${balanced.rankedCount}\\b)\\d+ countries ranked`), page);
  }
  assert.ok(read('family/site.webmanifest').includes(`${balanced.rankedCount} countries ranked on ${indicators.length} published indicators`));
  const humans = read('humans.txt');
  assert.ok(humans.includes('Maker: Rob Mitchell'));
  assert.ok(humans.includes(`Data: ${indicators.length} published indicators`));
});

test('the privacy notice holds each of the family kit’s blocks once, and nothing serves the kit’s privacy folder', () => {
  // kit 2.9.0; the charity's privacy plan of December 2026, Part C, item 10 (docs/DECISIONS.md, 36). The build has
  // measurement off, as it ships, so this is the notice readers get; scripts/measure-ci.mjs puts the measurement
  // version through the same check in its test build.
  const privacy = read('privacy.html');
  assert.deepEqual(noticeProblems(privacy, NOTICE.plain, kitNotice('plain')), []);
  assert.match(text(privacy), /Last updated 6 December 2026\.Data controller/);
  // the contact address in the kit's blocks is a plain link to write to; the Emails section keeps the site's own
  assert.equal(privacy.split('href="mailto:admin@wherelivesstand.com"').length - 1, 3, 'Data controller, Your rights and Complaints');
  assert.doesNotMatch(text(privacy), /Measuring visits|Google LLC|NNNNNNN|draft/);

  // The kit's privacy folder is source (src/family-privacy/), and only dist/ is served (wrangler.jsonc): no file of
  // the build is one of its files or sits in a folder of that name, and, with measurement off, no file says the
  // draft's "charity number NNNNNNN" or anything else that only the kit's measurement blocks say.
  assert.match(readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8'), /"assets": \{\s*"directory": "\.\/dist",/);
  const privacyDir = new URL('../../src/family-privacy/', import.meta.url);
  const walk = (dir: URL): string[] =>
    readdirSync(dir).flatMap(name => (statSync(new URL(name, dir)).isDirectory() ? walk(new URL(`${name}/`, dir)).map(f => `${name}/${f}`) : [name]));
  const kitFiles = walk(privacyDir);
  assert.equal(kitFiles.length, 13, 'VERSION, privacy.json, five blocks and six for measurement');
  const kitContents = new Set(kitFiles.map(f => readFileSync(new URL(f, privacyDir), 'utf8')));
  const { blocks: plain } = kitNotice('plain') as { blocks: Record<string, { paragraphs: string[] }> };
  const { blocks: measured } = kitNotice('measurement') as { blocks: Record<string, { paragraphs: string[] }> };
  const plainWords = Object.values(plain).flatMap(b => b.paragraphs);
  // the sentences of the measurement blocks that the plain blocks do not have, without their links
  const sentences = (paragraphs: string[]) => paragraphs.flatMap(p => p.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').split(/(?<=\.) /));
  const draftOnly = sentences(Object.values(measured).flatMap(b => b.paragraphs)).filter(sentence => sentence.length > 40 && !plainWords.some(p => p.includes(sentence)));
  assert.ok(draftOnly.length > 15 && draftOnly.some(sentence => sentence.includes('NNNNNNN')));
  const built = walk(dist);
  assert.ok(built.length > 250);
  for (const file of built) {
    assert.doesNotMatch(file, /family-privacy|(^|\/)privacy\.json$|(^|\/)measurement\//, file);
    if (!/\.(html|js|css|json|txt|xml|svg|webmanifest|map)$/.test(file) && file.includes('.')) continue;
    const contents = read(file);
    assert.ok(!kitContents.has(contents), `${file} is a file of the kit's privacy folder`);
    assert.ok(!contents.includes('NNNNNNN'), `${file} says NNNNNNN`);
    for (const sentence of draftOnly) assert.ok(!contents.includes(sentence), `${file} holds the measurement draft's "${sentence}"`);
  }
});

test('the built site carries the family’s security headers, security.txt and the complaint route', () => {
  // the charity's privacy plan of December 2026, Part C, items 4 to 6 (docs/DECISIONS.md, 35)
  const headers = read('_headers');
  const value = (name: string) => headers.match(new RegExp(`^  ${name}: (.+)$`, 'm'))?.[1];
  assert.equal(value('Content-Security-Policy'), "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  assert.equal(value('Strict-Transport-Security'), 'max-age=31536000; includeSubDomains'); // a year, and no preload
  assert.equal(value('X-Content-Type-Options'), 'nosniff');
  assert.equal(value('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(value('Permissions-Policy'), 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');

  // RFC 9116: the site's own contact and address, and an Expires that has not passed (the charity's nightly check
  // warns 60 days before it does)
  const securityTxt = read('.well-known/security.txt');
  const fields = Object.fromEntries([...securityTxt.matchAll(/^([A-Za-z-]+): (.+)$/gm)].map(m => [m[1], m[2]]));
  assert.equal(fields.Contact, 'mailto:admin@wherelivesstand.com');
  assert.equal(fields.Canonical, `${ORIGIN}/.well-known/security.txt`);
  assert.equal(fields['Preferred-Languages'], 'en');
  assert.equal(fields.Policy, 'https://github.com/rj-mitchell/wherelivesstand/blob/main/SECURITY.md');
  assert.match(fields.Expires, /^\d{4}-\d{2}-\d{2}T00:00:00Z$/);
  assert.equal(securityTxt.match(/^Expires:/gm)?.length, 1);
  assert.ok(new Date(fields.Expires) > new Date(), 'security.txt has expired: set Expires a year ahead and publish the site');

  // no server takes a form here, so the Corrections page says how to complain about how information is handled
  const corrections = text(read('corrections.html'));
  assert.ok(corrections.includes('For a complaint about how we handle your information, write to the same address and say that it is a complaint. We acknowledge every complaint within 30 days, keep you told of progress and tell you the outcome.'));
});

test('the Data and API page links the figures as files, which hold what the pages show (decision 38)', () => {
  const page = read('data.html');
  for (const file of ['countries.json', 'rankings.csv', 'figures.csv', 'indicators.csv']) {
    assert.ok(page.includes(`href="/data/${file}"`), file);
    assert.ok(existsSync(new URL(`data/${file}`, dist)), file);
  }
  for (const words of ['CC BY-NC-SA 4.0', 'CC BY 4.0', 'publisher’s terms']) assert.ok(text(page).includes(words), words);
  assert.ok(page.includes('href="/method#sources"'));
  // linked from About and Use it, and not from the footer
  for (const from of ['about', 'use-it']) assert.ok(read(`${from}.html`).includes('href="/data"'), from);
  assert.ok(!read('index.html').includes('href="/data"'));
  assert.match(read('_headers'), /^\/data\/\*\n {2}Access-Control-Allow-Origin: \*$/m);

  const json = JSON.parse(read('data/countries.json'));
  assert.equal(json.dataUpdated, DATA_UPDATED);
  assert.equal(json.indicators.length, indicators.length);
  assert.equal(json.countries.length, withPages.length);
  const rows = read('data/rankings.csv').trim().split('\r\n');
  assert.equal(rows.length, withPages.length + 1);
  // the ranked first, in the order and with the scores the pages show under the balanced weights
  for (const c of balanced.list.filter(c => c.rank != null)) {
    const entry = json.countries[c.rank! - 1];
    assert.equal(entry.iso3, c.iso3);
    assert.equal(entry.score, c.compositeScore);
    assert.ok(rows[c.rank!].startsWith(`${c.rank},${c.iso3},`), c.iso3);
    // each figure as published, with the score and rank the country's page shows
    for (const ind of indicators) {
      const v = countries[c.iso3].indicators[ind.id];
      if (!v) assert.equal(entry.figures[ind.id], null);
      else assert.deepEqual([entry.figures[ind.id].value, entry.figures[ind.id].score, entry.figures[ind.id].formatted], [v.raw, v.score, v.formatted], `${c.iso3} ${ind.id}`);
    }
  }
  const lower = json.indicators.filter((i: { lowerIsBetter: boolean }) => i.lowerIsBetter).map((i: { id: string }) => i.id);
  assert.deepEqual(lower, indicators.filter(i => i.inverted).map(i => i.id));
  const figures = read('data/figures.csv').trim().split('\r\n');
  assert.equal(figures[0], 'iso3,country,indicator,value,year,score,rank_here,of_ranked_here,publisher_rank,publisher_of,licence,likely_low,likely_high');
  const gbr = countries.GBR.indicators.unodc_homicide;
  const year = gbr.formatted.match(/\((\d{4})\)$/)![1];
  assert.ok(figures.includes(`GBR,United Kingdom,unodc_homicide,${gbr.raw},${year},${gbr.score},${gbr.rank},${gbr.total},,,,,`));
});

test('ranks are among the countries ranked here, with RSF’s and the CPI’s own beside them (the plan of 7 December 2026)', () => {
  const { rankedCount } = balanced;
  // no page calls a rank here a world rank
  for (const page of [...TEXT_PAGES, 'index', 'country/GBR', 'country/PSE']) assert.ok(!/world rank/i.test(text(read(`${page}.html`))), page);
  const gbr = text(read('country/GBR.html'));
  const { rsf_press_freedom: rsf, ti_cpi: cpi } = countries.GBR.indicators;
  assert.ok(gbr.includes(`${rsf.rank} of ${rsf.total}RSF’s own rank: ${rsf.publisher_rank} of ${rsf.publisher_of}`), 'RSF');
  assert.ok(gbr.includes(`${cpi.rank} of ${cpi.total}Transparency International’s own rank: ${cpi.publisher_rank} of ${cpi.publisher_of}`), 'CPI');
  assert.deepEqual([rsf.publisher_rank, rsf.publisher_of, cpi.publisher_rank, cpi.publisher_of], [18, 180, 20, 182]);
  // and IEP's own rank for the Global Peace Index (the research plan of 8 December 2026, V2a): last of its 163 is Russia
  const gpi = countries.GBR.indicators.global_peace_index;
  assert.ok(gbr.includes(`${gpi.rank} of ${gpi.total}IEP’s own rank: ${gpi.publisher_rank} of ${gpi.publisher_of}`), 'GPI');
  assert.deepEqual([gpi.publisher_rank, gpi.publisher_of], [39, 163]);
  const rus = countries.RUS.indicators.global_peace_index;
  assert.deepEqual([rus.publisher_rank, rus.publisher_of], [163, 163]);
  assert.ok(text(read('country/RUS.html')).includes('IEP’s own rank: 163 of 163'), 'Russia');
  // RSF's score as RSF publishes it, to two decimals
  assert.ok(gbr.includes('79.45 / 100 (2026)'));
  assert.ok(gbr.includes(`its rank among the ${rankedCount} countries ranked here that the publisher covers`));
  assert.ok(text(read('method.html')).includes(`its rank among the ${rankedCount} countries ranked here that the publisher covers`));
  // in the files, under names that say so
  const json = JSON.parse(read('data/countries.json'));
  const entry = json.countries.find((c: { iso3: string }) => c.iso3 === 'GBR');
  assert.deepEqual(entry.figures.rsf_press_freedom.publisherRank, 18);
  assert.deepEqual(entry.figures.rsf_press_freedom.rankHere, rsf.rank);
  const figures = read('data/figures.csv').trim().split('\r\n');
  assert.ok(figures.some(r => r.startsWith(`GBR,United Kingdom,rsf_press_freedom,79.45,2026,${rsf.score},${rsf.rank},${rsf.total},18,180,`)));
  // the broadband speeds carry their own licence, in both CSVs
  assert.ok(figures.filter(r => r.includes(',ookla_broadband,')).every(r => r.includes('CC BY-NC-SA 4.0')));
  // every other row's licence is empty: it is the third field from the end, before the likely range
  assert.ok(figures.filter(r => !r.includes(',ookla_broadband,')).slice(1).every(r => /,,[\d.]*,[\d.]*$/.test(r)));
  assert.ok(read('data/indicators.csv').split('\r\n').find(r => r.startsWith('ookla_broadband,'))!.includes('CC BY-NC-SA 4.0'));
});

test('each ranked country’s coverage shows in the rankings and on its page (the plan of 7 December 2026)', () => {
  const home = text(read('index.html'));
  for (const c of balanced.list.filter(c => c.rank != null)) {
    const [n, of] = c.coverage!.split('/');
    assert.ok(home.includes(`${n} of ${of}`), c.iso3);
    assert.ok(text(read(`country/${c.iso3}.html`)).includes(`Indicators${n} of ${of}`), c.iso3);
  }
});

test('an unranked place’s description gives the threshold the ranking uses, and Palestine’s reason (the plan of 7 December 2026)', () => {
  for (const c of balanced.list.filter(c => c.rank == null && !c.isDependency)) {
    const d = meta(read(`country/${c.iso3}.html`), 'description')!;
    assert.ok(d.includes(`a country needs ${MIN_INDICATORS}.`), `${c.iso3}: ${d}`);
  }
  assert.match(meta(read('country/PSE.html'), 'description')!, /^Palestine is not ranked on Where Lives Stand: with the figures from before the war left out, 19 of the 38/);
});

test('a country page says which of its figures are better lower (decision 38)', () => {
  const page = text(read('country/GBR.html'));
  const lower = indicators.filter(i => i.inverted && countries.GBR.indicators[i.id]);
  assert.ok(lower.length > 5);
  for (const i of lower) assert.ok(page.includes(`${countries.GBR.indicators[i.id].formatted}lower is better`), i.id);
  assert.equal(page.split('lower is better').length - 1, lower.length + 1); // and once in the note under the table
});

test('Status says when the figures and the site were last rebuilt, and links the sister sites’ status pages', () => {
  const page = read('status.html');
  assert.ok(text(page).includes(`Last rebuilt from the publishers’ files on ${formatDate(DATA_UPDATED)}.`));
  assert.match(text(page), /This copy was built on \d{1,2} [A-Z][a-z]+ \d{4}/);
  for (const url of ['https://wherempsstand.com/status', 'https://wherecouncilsstand.com/status', 'https://wherelandlordsstand.com/status/', 'https://wherecountriesstand.com/status']) {
    assert.ok(page.includes(`href="${url}"`), url);
  }
  assert.ok(read('small-print.html').includes('href="/status"'));
});

// The charity's research plan of 8 December 2026, V3, V5 and V6 (docs/DECISIONS.md, 44 and 45)
test('life expectancy and median income, likely ranges and each indicator’s caveat on a country’s page', async () => {
  const { INDICATOR_CRITIQUES } = await import('../../src/data/indexBiases.ts');
  const gbr = text(read('country/GBR.html'));
  assert.ok(gbr.includes('Life expectancy at birth') && gbr.includes(countries.GBR.indicators.life_expectancy.formatted));
  assert.ok(gbr.includes('Median income or consumption') && gbr.includes('$54.55 a day, income (2021)'));
  assert.ok(text(read('country/IND.html')).includes('$5.94 a day, consumption (2023)'));
  // the caveat of every indicator beside its figure, so a screenshot of the row carries it
  for (const c of INDICATOR_CRITIQUES) assert.ok(gbr.includes(c.caveat), c.id);
  assert.ok(gbr.includes('Desert dust counts the same as smoke and exhaust') && gbr.includes('Leaves out insurance and affordability.'));
  // the publisher's likely range under a modelled figure, and what it means
  const ssd = text(read('country/SSD.html'));
  assert.ok(ssd.includes('96.7 / 1,000 (2024)lower is betterlikely range 24.9 to 283.2'), 'South Sudan');
  assert.ok(ssd.includes('Likely range: for a modelled figure, the range within which its publisher puts the true value'));
  assert.ok(gbr.includes(`likely range ${countries.GBR.indicators.who_pm25.formattedInterval}`));
  const figures = read('data/figures.csv').trim().split('\r\n');
  assert.ok(figures.some(r => r.startsWith('SSD,South Sudan,under5_mortality,96.7,2024,') && r.endsWith(',,24.9357,283.181')));
  const json = JSON.parse(read('data/countries.json'));
  const ssdEntry = json.countries.find((c: { iso3: string }) => c.iso3 === 'SSD');
  assert.deepEqual(ssdEntry.figures.under5_mortality.likelyRange, [24.9357, 283.181]);
  // Behind the rankings: why GDP, consumption and the HDI disagree, with the OECD's countries as context
  const btr = text(read('behind-the-rankings.html'));
  assert.ok(btr.includes('GDP, consumption and the HDI'));
  assert.ok(btr.includes('The 45 countries, by consumption per head'));
  assert.ok(!btr.includes('most reliably recorded'));
});
