// After `vite build` and `vite build --ssr src/prerender.tsx`: gives every address the app answers its own HTML
// file, so that the server can answer anything else with a real 404 (wrangler.jsonc, not_found_handling
// "404-page").
//
// - dist/country/<ISO3>.html for each country, and dist/<page>.html for each page, each a copy of index.html with
//   its own title, description and canonical address, and with the page's static HTML in #root: the app itself,
//   rendered at build time for the balanced weights (src/prerender.tsx), which the app replaces once it has
//   loaded. A country's description gives its score and rank, and its page has a BreadcrumbList;
// - dist/404.html, the app's "page not found", served with status 404 for any other address;
// - dist/sitemap.xml, dist/_redirects, and dist/favicon.ico (the family kit's, which browsers ask for at the root);
// - the figures as files for the Data and API page (dist/data/: countries.json, rankings.csv, figures.csv and
//   indicators.csv), under the balanced weights, with the publishers' figures as published;
// - on the map views only, a preload of the figures and the map, so they download alongside the app;
// - the figures the browser loads (dist/assets/countries-*.json) without the whitespace and the publishers' raw
//   values, which the app does not use (the scores, ranks and formatted values stay);
// - while measurement is on (src/config.ts, ADS; docs/DECISIONS.md, 19), and only then: the family kit's measure.js
//   in every page's head, the Google tag's hosts in dist/_headers' content security policy, and the privacy page's
//   description to match its measurement version, which must be finished (scripts/measure.mjs).
//
// Plain Node with no dependencies beyond the app's own (React, for the static HTML), so it runs in Cloudflare's
// build as well as locally.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { draftProblems, measuredHeaders, withMeasure } from './measure.mjs';

const ORIGIN = 'https://wherelivesstand.com';
const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path, dist), 'utf8');
const write = (path, text) => {
  const url = new URL(path, dist);
  mkdirSync(new URL('.', url), { recursive: true });
  writeFileSync(url, text);
};

const ssrEntry = new URL('../dist-ssr/prerender.js', import.meta.url);
if (!existsSync(ssrEntry)) throw new Error('postbuild: dist-ssr/prerender.js is missing; run `vite build --ssr src/prerender.tsx` first');
const { render, rankings, ordinal, countries, indicators, categories, DATA_UPDATED, DATA_FILES, MEASURE_TAG, MEASURES, MOVED, MIN_INDICATORS, FEATURED_HOME, FEATURED_COMPARISONS, featuredPath, countryTitle, featuredTitle } = await import(ssrEntry);
const { list, rankedCount: ranked } = rankings;
const index = read('index.html');

const assets = readdirSync(new URL('assets/', dist));
const asset = prefix => assets.find(f => f.startsWith(prefix) && f.endsWith('.json'));
// The map views need the figures and the map soon, but after the stylesheets and typefaces that the static HTML
// is drawn with (fetchpriority low). The text pages show their static HTML until the app has fetched the figures,
// so they leave the bandwidth to the page itself.
const MAP_PRELOADS = ['countries-', 'world-paths-']
  .map(asset)
  .filter(Boolean)
  .map(f => `<link rel="preload" href="/assets/${f}" as="fetch" crossorigin fetchpriority="low">`)
  .join('\n    ');
// The two typefaces every page's text is set in are preloaded by the family kit's head.html.

// The served copy of the figures, minified and without the raw values. Its file name keeps the hash of the source
// file, which this always turns into the same output.
const figures = asset('countries-');
write(`assets/${figures}`, JSON.stringify(JSON.parse(read(`assets/${figures}`)), (key, value) => (key === 'raw' && typeof value === 'number' ? undefined : value)));

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const jsonLd = value => `<script type="application/ld+json">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;

// What readers without JavaScript are told, above the page's static HTML
const NOSCRIPT =
  '<noscript><p class="wts-wrap boot__status">Without JavaScript, this page shows the figures under the balanced weights, every dimension at 50%. Choosing your own weights, the map and the table’s filter need JavaScript.</p></noscript>';

// The family kit's description of the site (its projects.json "short", in head.html's og:image:alt and in
// site.webmanifest) gives a count of countries ranked. The kit is synced unedited (public/family), so the served
// copies say the count this build ranks, and the indicators it has.
const COUNT = /\b\d+ countries ranked on \d+ published indicators\b/g;
const counted = text => text.replace(COUNT, `${ranked} countries ranked on ${indicators.length} published indicators`);
write('family/site.webmanifest', counted(read('family/site.webmanifest')));

function page({ path, title, description, noindex = false, map = false, lean = false, head = '', canonical = path }) {
  let html = counted(index);
  const url = ORIGIN + canonical;
  const set = (re, value) => {
    if (!re.test(html)) throw new Error(`postbuild: ${re} not found in index.html`);
    html = html.replace(re, value);
  };
  set(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  set(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`);
  set(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`);
  set(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`);
  set(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  set(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  if (noindex) {
    html = html.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '');
    html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex" />');
  }
  // The static HTML replaces the loading screen. #boot-status says so if the figures cannot be loaded (main.tsx);
  // data-prerendered lets index.css hide what the static HTML cannot draw until the app takes over.
  set(
    /<div id="root">[\s\S]*<!-- \/app -->\s*<\/div>/,
    `<div id="root" data-prerendered><p id="boot-status" class="boot-status" role="status"></p>${NOSCRIPT}${render(path, { lean })}</div>`,
  );
  // The map's preloads early in the head, before the stylesheets, so the browser asks for them at once
  if (map) set(/(<meta name="viewport"[^>]*>)/, `$1\n    ${MAP_PRELOADS}`);
  if (head) html = html.replace('</head>', `  ${head}\n  </head>`);
  return MEASURE_TAG ? withMeasure(html, MEASURE_TAG, MEASURES) : html;
}

const SITE = 'Where Lives Stand';
const defaultDescription = `${SITE} ranks ${ranked} countries on quality of life from ${indicators.length} published indicators, weighted the way you choose. A Where They Stand project.`;

const pages = [
  { path: '/', file: 'index.html', title: `${SITE}: quality of life, country by country`, description: defaultDescription, map: true },
  // A bare /compare opens the United Kingdom and France, one of the featured comparisons below, whose page is the
  // canonical address for that view (docs/URLS.md); this file also answers /compare?a=…&b=… until the app loads
  { path: '/compare', file: 'compare.html', title: `Compare two countries | ${SITE}`, description: `Compare any two countries on quality of life, dimension by dimension and on each of ${indicators.length} published indicators.`, map: true, lean: true, canonical: featuredPath('FRA') },
  { path: '/behind-the-rankings', file: 'behind-the-rankings.html', title: `Behind the rankings | ${SITE}`, description: `What each of the ${indicators.length} indices behind ${SITE} measures, where it falls short, and the traps in combining them.` },
  { path: '/about', file: 'about.html', title: `About | ${SITE}`, description: `What ${SITE} is, who runs it and how to contact us.` },
  { path: '/method', file: 'method.html', title: `Methodology | ${SITE}`, description: `How ${SITE} scores and combines ${indicators.length} published indicators, and the publisher, year and coverage of each.` },
  { path: '/privacy', file: 'privacy.html', title: `Privacy | ${SITE}`, description: MEASURE_TAG ? `${SITE} sets no cookies and measures nothing unless you agree, and never shows advertising.` : `${SITE} uses no cookies, advertising or tracking, and needs no account.` },
  { path: '/use-it', file: 'use-it.html', title: `Use it | ${SITE}`, description: `Quote it, cite it, screenshot it and share it: how to cite ${SITE} and its figures, the site in brief, and its logo files.` },
  { path: '/small-print', file: 'small-print.html', title: `The small print | ${SITE}`, description: `The terms for using ${SITE} and reusing its work, and its accessibility statement.` },
  { path: '/corrections', file: 'corrections.html', title: `Corrections | ${SITE}`, description: `How to report a problem with ${SITE}, and the corrections log.` },
  { path: '/status', file: 'status.html', title: `Status | ${SITE}`, description: `When ${SITE}’s figures and pages were last rebuilt, and the status pages of its sister sites.` },
  { path: '/data', file: 'data.html', title: `Data and API | ${SITE}`, description: `Every figure on ${SITE} as JSON and CSV, written by the same build as the pages, with their licences.` },
];
for (const p of pages) write(p.file, page(p));
if (MEASURE_TAG) {
  const problems = draftProblems(read('privacy.html'));
  // the charity number is the family kit's (src/family-privacy/privacy.json, synced); the date is the site's own
  if (problems.length) throw new Error(`postbuild: measurement is on, but the privacy notice isn't ready: ${problems.join('; ')} (the number comes with the family kit, in src/family-privacy/; the date is in src/pages/StandardPages.tsx)`);
  write('_headers', measuredHeaders(read('_headers'), JSON.parse(read('family/measure-csp.json'))));
}

/** A country's description: its score, rank and standouts under the balanced weights, as its static HTML shows. */
function countryDescription(c) {
  if (c.rank == null) {
    const covered = Number(c.coverage?.split('/')[0] ?? 0);
    // The threshold is the ranking's own (MIN_INDICATORS, src/lib/scoring.ts), and a place whose figures from before a
    // war are left out says so, as its page does (Palestine; docs/DECISIONS.md, 30)
    const prewar = /^With the figures from before the war left out/.test(c.rawFacts?.note ?? '') ? 'with the figures from before the war left out, ' : '';
    const why = `${prewar}${covered ? `${covered} of the ${indicators.length}` : `none of the ${indicators.length}`} published quality-of-life indicators cover it, and`;
    return `${c.name} is not ranked on ${SITE}: ${why} a country needs ${MIN_INDICATORS}. ${covered ? 'Its figures, with the year and publisher of each.' : 'Why, and how the rankings work.'}`;
  }
  const [best] = c.activeStrengths;
  const [worst] = c.activeWeaknesses;
  const standouts = [best && `Strongest: ${best.indicatorName} (${best.badgeText})`, worst && `weakest: ${worst.indicatorName} (${worst.badgeText})`].filter(Boolean).join('; ');
  return `${c.name}: ${c.compositeScore.toFixed(1)} out of 100 for quality of life, ${ordinal(c.rank)} of ${ranked} countries under the balanced weights.${standouts ? ` ${standouts.charAt(0).toUpperCase()}${standouts.slice(1)}.` : ''}`;
}

const countryPages = list.filter(c => !c.isDependency).sort((a, b) => a.iso3.localeCompare(b.iso3));
for (const c of countryPages) {
  const path = `/country/${c.iso3}`;
  const breadcrumbs = jsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE, item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: c.name, item: ORIGIN + path },
    ],
  });
  write(`country/${c.iso3}.html`, page({ path, title: `${countryTitle(c.name, c.rank != null, ranked)} | ${SITE}`, description: countryDescription(c), map: true, lean: true, head: breadcrumbs }));
}

// The United Kingdom's featured comparisons (docs/DECISIONS.md, 43): each the comparison page for its pair, at an
// address of its own, with a title in the words people search with
const home = list.find(c => c.iso3 === FEATURED_HOME);
const rankPhrase = c => (c.rank == null ? 'not ranked' : ordinal(c.rank));
const featured = FEATURED_COMPARISONS.map(iso3 => {
  const other = list.find(c => c.iso3 === iso3);
  if (!other || other.isDependency) throw new Error(`postbuild: the featured comparison's ${iso3} has no page`);
  return {
    path: featuredPath(iso3),
    file: `${featuredPath(iso3).slice(1)}.html`,
    title: `${featuredTitle(home.name, other.name)} | ${SITE}`,
    description: `Quality of life under the balanced weights: ${home.name} ${rankPhrase(home)} of ${ranked} countries, ${other.name} ${rankPhrase(other)}. Compared dimension by dimension and on each of ${indicators.length} published indicators.`,
    map: true,
    lean: true,
  };
});
for (const p of featured) write(p.file, page(p));

write('404.html', page({ path: '/404', title: `Page not found | ${SITE}`, description: 'We can’t find a page at this address.', noindex: true }));

// When each address last changed. The country pages, the map and the comparison show the figures, so they carry
// the date the data was rebuilt (DATA_UPDATED in src/config.ts). The text pages carry the date of the last commit
// to the files that hold their text, where the git history reaches that far; otherwise none, rather than a guess.
const PAGE_SOURCES = {
  '/behind-the-rankings': ['src/pages/BehindTheRankings.tsx', 'src/data/indexBiases.ts'],
  '/method': ['src/pages/StandardPages.tsx', 'SOURCES.md'],
  // the notice's shared blocks are the family kit's (docs/DECISIONS.md, 36)
  '/privacy': ['src/pages/StandardPages.tsx', 'src/family-privacy/privacy.json'],
  // the files it links are written from the figures
  '/data': ['src/pages/StandardPages.tsx', 'scripts/postbuild.mjs', 'src/data/countries.json'],
};
const repo = new URL('..', import.meta.url);
const git = args => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
function committed(files) {
  try {
    const [hash, date] = git(['log', '-1', '--format=%H %cs', '--', ...files]).split(' ');
    if (!hash) return null;
    // In a shallow clone, the oldest commit fetched seems to change every file: its date says nothing
    const shallow = git(['rev-parse', '--git-path', 'shallow']);
    if (existsSync(new URL(shallow, repo)) && readFileSync(new URL(shallow, repo), 'utf8').includes(hash)) return null;
    return date;
  } catch {
    return null;
  }
}
const lastmod = path =>
  path === '/' || path.startsWith('/compare') || path.startsWith('/country/') ? DATA_UPDATED : committed(PAGE_SOURCES[path] ?? ['src/pages/StandardPages.tsx']);
const urls = [...pages.map(p => p.path), ...featured.map(p => p.path), ...countryPages.map(c => `/country/${c.iso3}`)];
// The sitemap lists each page at its canonical address: /compare's is the United Kingdom and France's page
const canonicalUrls = urls.filter(u => u !== '/compare');
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${canonicalUrls
    .map(u => {
      const date = lastmod(u);
      return `  <url><loc>${ORIGIN}${u}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
    })
    .join('\n')}\n</urlset>\n`,
);

// Places that once had a page and are now counted with another country (docs/DECISIONS.md, decision 16)
const MERGED = { CYN: 'CYP' };

// Country addresses the server would otherwise not find: lower-case codes, the codes of territories, which go
// to the country they belong to (302: their figures are not ranked separately, docs/URLS.md), and the codes in
// MERGED. Then every page's address with a trailing slash, which would otherwise get the asset server's own 307.
const redirects = [
  '# Generated by scripts/postbuild.mjs.',
  ...countryPages.map(c => `/country/${c.iso3.toLowerCase()} /country/${c.iso3} 301`),
  ...Object.values(countries)
    .filter(c => c.isDependency && c.parentIso)
    .flatMap(c => [`/country/${c.iso3} /country/${c.parentIso} 302`, `/country/${c.iso3.toLowerCase()} /country/${c.parentIso} 302`]),
  ...Object.entries(MERGED).flatMap(([from, to]) => [`/country/${from} /country/${to} 301`, `/country/${from.toLowerCase()} /country/${to} 301`]),
  // A featured comparison's address in lower case
  ...featured.map(p => `${p.path.toLowerCase()} ${p.path} 301`),
  ...urls.filter(u => u !== '/').map(u => `${u}/ ${u} 301`),
  // Pages that moved with family kit 2.8.0 (docs/DECISIONS.md, 31): Press is Use it, and Terms and Accessibility are
  // sections of The small print. Every form the old addresses had, with or without a trailing slash or .html. And the
  // sister sites' names for pages that have another name here (docs/DECISIONS.md, 38): /methodology, /named and
  // /developers.
  ...Object.entries(MOVED).flatMap(([from, to]) => ['', '/', '.html'].map(end => `/${from}${end} /${to.page}${to.hash} 301`)),
];
write('_redirects', redirects.join('\n') + '\n');

copyFileSync(new URL('family/favicon.ico', dist), new URL('favicon.ico', dist));

// The figures as files (the Data and API page; docs/DECISIONS.md, 38): every place with a page, ranked first, under
// the balanced weights as the static pages show them, with each publisher's figure as published (the raw values the
// served copy above leaves out), its year, its score, its rank among the countries ranked here and, where the
// publisher's file gives one, the publisher's own rank (docs/DECISIONS.md, 39). The climate averages behind the weather
// scores (a dossier's "Climate where people live") are not in them: they are worked out from WorldClim's grids,
// whose terms don't allow redistribution (docs/DECISIONS.md, 34).
const yearOf = formatted => formatted?.match(/\((\d{4}(?:–\d{4})?)\)$/)?.[1] ?? null;
const covered = c => Number(c.coverage?.split('/')[0] ?? 0);
const dimensionIds = categories.map(cat => cat.id);
const inDimension = Object.fromEntries(categories.flatMap(cat => cat.indicators.map(id => [id, cat.id])));
const published = list.filter(c => !c.isDependency);
// A licence of its own, where a figure's differs from its publisher's terms: the broadband speeds are our analysis of
// Ookla's open data, under its CC BY-NC-SA 4.0 (docs/DECISIONS.md, 34 and 40)
const LICENCES = { ookla_broadband: 'CC BY-NC-SA 4.0 (our analysis of Ookla Open Data; non-commercial use only, credit Ookla)' };
const indicatorRows = indicators.map(ind => ({
  id: ind.id,
  name: ind.name,
  dimension: ind.category,
  publisher: ind.source,
  sourceUrl: ind.sourceUrl ?? null,
  unit: ind.unit,
  lowerIsBetter: Boolean(ind.inverted),
  countriesCovered: ind.coverage ?? null,
  description: ind.description,
  licence: LICENCES[ind.id] ?? null,
}));
const figureOf = (c, id) => {
  const v = countries[c.iso3].indicators[id];
  return v
    ? {
        value: v.raw ?? null,
        year: yearOf(v.formatted),
        formatted: v.formatted,
        score: v.score ?? null,
        rankHere: v.rank ?? null,
        ofRankedHere: v.total ?? null,
        publisherRank: v.publisher_rank ?? null,
        publisherOf: v.publisher_of ?? null,
        licence: LICENCES[id] ?? null,
        // the publisher's uncertainty interval for a modelled figure, where it gives one (docs/DECISIONS.md, 45)
        likelyRange: v.interval ?? null,
      }
    : null;
};
const dataJson = {
  site: SITE,
  url: ORIGIN,
  about: `${ORIGIN}/data`,
  dataUpdated: DATA_UPDATED,
  weights: 'balanced: every dimension at 50%',
  licence:
    'Each figure is under its publisher’s terms (see the sources on the methodology page); the broadband speeds are under CC BY-NC-SA 4.0; the site’s own text, the descriptions among it, is under CC BY 4.0.',
  sources: `${ORIGIN}/method#sources`,
  dimensions: categories.map(cat => ({ id: cat.id, name: cat.name, indicators: cat.indicators })),
  indicators: indicatorRows,
  countries: published.map(c => ({
    iso3: c.iso3,
    name: c.name,
    region: c.region,
    rank: c.rank ?? null,
    score: c.rank != null ? c.compositeScore : null,
    indicatorsCovered: covered(c),
    dimensions: Object.fromEntries(dimensionIds.map(id => [id, c.dimensions[id] ?? null])),
    figures: Object.fromEntries(indicators.map(ind => [ind.id, figureOf(c, ind.id)])),
  })),
};
for (const ind of indicators) if (!inDimension[ind.id]) throw new Error(`postbuild: ${ind.id} is in no dimension`);
// CSV (RFC 4180): a field with a comma, a quotation mark or a line break is quoted; empty for no figure
const field = v => (v == null ? '' : /[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const csv = (header, rows) => [header, ...rows].map(row => row.map(field).join(',')).join('\r\n') + '\r\n';
const dataFiles = {
  [DATA_FILES.json]: JSON.stringify(dataJson),
  [DATA_FILES.rankings]: csv(
    ['rank', 'iso3', 'country', 'region', 'score', ...dimensionIds, 'indicators_covered'],
    published.map(c => [c.rank, c.iso3, c.name, c.region, c.rank != null ? c.compositeScore : null, ...dimensionIds.map(id => c.dimensions[id]), covered(c)]),
  ),
  [DATA_FILES.figures]: csv(
    ['iso3', 'country', 'indicator', 'value', 'year', 'score', 'rank_here', 'of_ranked_here', 'publisher_rank', 'publisher_of', 'licence', 'likely_low', 'likely_high'],
    published.flatMap(c =>
      indicators.flatMap(ind => {
        const f = figureOf(c, ind.id);
        return f ? [[c.iso3, c.name, ind.id, f.value, f.year, f.score, f.rankHere, f.ofRankedHere, f.publisherRank, f.publisherOf, f.licence, f.likelyRange?.[0], f.likelyRange?.[1]]] : [];
      }),
    ),
  ),
  [DATA_FILES.indicators]: csv(
    ['id', 'name', 'dimension', 'publisher', 'source_url', 'unit', 'lower_is_better', 'countries_covered', 'description', 'licence'],
    indicatorRows.map(i => [i.id, i.name, i.dimension, i.publisher, i.sourceUrl, i.unit, i.lowerIsBetter ? 'yes' : 'no', i.countriesCovered, i.description, i.licence]),
  ),
};
for (const [path, contents] of Object.entries(dataFiles)) write(path.slice(1), contents);

console.log(`postbuild: ${pages.length} pages, ${featured.length} featured comparisons, ${countryPages.length} country pages, 404.html, sitemap.xml (${canonicalUrls.length} addresses), ${Object.keys(dataFiles).length} data files`);
