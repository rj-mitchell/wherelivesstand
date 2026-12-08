# Where Lives Stand

[![CI](https://github.com/rj-mitchell/wherelivesstand/actions/workflows/ci.yml/badge.svg)](https://github.com/rj-mitchell/wherelivesstand/actions/workflows/ci.yml)

Where Lives Stand ranks 187 countries on quality of life, and lets you decide what quality of life means. It brings
together 38 indicators published by the World Bank, WHO, UNDP, Transparency International, Reporters Without
Borders, V-Dem, the Institute for Economics and Peace, Yale, Notre Dame, Ookla and others; you turn up the eight
dimensions you care about (safety, governance, rights, the economy, health, infrastructure, the weather and the
environment), and the map, the rankings and every country's page follow. Every value gives its year and links to its
publisher. It's live at [wherelivesstand.com](https://wherelivesstand.com).

Status: Beta, as of 5 December 2026: open to everyone and in regular use, still being improved.

A Where They Stand project. Where They Stand is applying to register as a charity in England and Wales
([wheretheystand.uk](https://wheretheystand.uk)).

> Where Lives Stand is independent. It is not affiliated with or endorsed by any of the publishers whose figures it uses.

## What it does

- Weights: eight dimension sliders, six presets, "Shuffle the weights" for random ones, and an optional slider for
  each indicator.
- A world map and a sortable table of every ranked country, for the world or one region, with a filter that finds a
  place by name, code or a common other name ("UK", "Holland").
- A page for each country with its score and rank under the current weights, the indicators that lift and hold back
  that score, and every indicator with its value, year, rank among the countries ranked here (and the publisher's own, where it gives one) and publisher.
- A side-by-side comparison of any two countries.
- Behind the rankings: what each index misses, where it leans, and the traps in combining them.

Every view has its own address (weights and region included), so it can be bookmarked and shared
([docs/URLS.md](docs/URLS.md)).

## How it works

```
publishers' files ──► scripts/build_dataset.py ──► src/data/*.json, SOURCES.md
  (data/sources/)        scores 0 to 100, checks          │
                                                          ▼
                     Vite build (React, TypeScript) ──► dist/: the app, and an HTML file per address
                     + scripts/postbuild.mjs               with that page prerendered ──► Cloudflare Workers
```

- The data is built offline. `scripts/build_dataset.py` reads the publishers' files kept in `data/sources/`
  (fetched by `scripts/fetch_sources.sh` and its helpers), scores each indicator from 0 to 100 between fixed
  goalposts, and writes `src/data/*.json` and [SOURCES.md](SOURCES.md). Nothing is imputed: a country a source
  doesn't cover shows "n/a", and a country needs 23 of the 38 indicators to be ranked.
- The checking: the build stops on figures that can't be right, such as a country whose governance figures disagree
  wildly with Transparency International's (added after the World Bank's data service filed Taiwan's figures under
  Syria's code). The tests check every figure Behind the rankings quotes against the data, the URL scheme, the
  map geometry and what each page says. Readers report mistakes on the [Corrections](https://wherelivesstand.com/corrections)
  page, and every correction is logged there with its date.
- The browser does the weighting: `src/lib/scoring.ts` averages each dimension's indicators and weights the
  dimensions as the reader sets them; the address bar holds the weights (`src/lib/url.ts`).
- Every page is prerendered. After the Vite build, `scripts/postbuild.mjs` writes an HTML file for every address
  (each country, the text pages, a real 404), a sitemap and the redirects, each page carrying the app's own HTML for
  the balanced weights (`src/prerender.tsx`), so search engines and readers without JavaScript get the text and
  figures. The app takes over in the same layout once loaded.
- Cloudflare Workers serves `dist/` as static assets (`wrangler.jsonc`); a push to `main` deploys it
  ([docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)). There's no server code, no cookies and no analytics.
- The header, footer, typefaces and icons come from the Where They Stand family kit, copied into
  `public/family/` and never edited here ([docs/DESIGN.md](docs/DESIGN.md)). So do the parts of the privacy notice
  that every family site shares, copied into `src/family-privacy/`, which is not served.

The map is from Natural Earth (public domain), via the world-atlas package (ISC licence), with Crimea, Western
Sahara and the Golan Heights drawn as in Natural Earth's point of view for the UK
([docs/DECISIONS.md](docs/DECISIONS.md#16-boundaries-on-the-map)), though the figures count Crimea with Russia,
which runs it; `scripts/build_map.mjs` builds it, and
`scripts/map_paths.mjs` turns it into the paths the map draws. The typefaces are Source Serif 4 and Source Sans 3
(SIL Open Font License).

## Running it locally

This needs Node.js 22.18 or later (the version is in `.nvmrc`). Rebuilding the dataset also needs Python 3
([docs/DATA.md](docs/DATA.md)).

```bash
npm ci
npm run dev           # http://localhost:3000
npm run build         # writes the site to dist/
npm run preview       # serves dist/
```

## Testing

The same checks CI runs:

```bash
npm run typecheck     # TypeScript
npm test              # scoring, addresses, presets, the filter, the map geometry, and every figure Behind the rankings quotes
python3 -m unittest discover -s test -p '*_test.py'   # the climate scoring (needs NumPy)
npm run check:family  # the family kit's copies in public/family/ and src/family-privacy/ are present and unedited
npm run build
npm run test:build    # each page's static HTML and figures, the sitemap, the redirects and the structured data
npm run check:a11y    # axe-core (WCAG 2.2 AA) and smoke checks of dist/ in Chromium, 1280 and 390 px, light and dark
```

`check:a11y` needs a browser: run `npx playwright install chromium` once, or set `CHROME_PATH` to an installed
Chrome. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Known limitations

- The publishers' terms for the files in `data/sources/` are still being checked.
- Choosing weights needs JavaScript; without it, a page shows its figures under the balanced weights, and the map is
  blank.
- Small territories are hard to pick out on the map, but they're all in the table, which can be filtered by name.
- Data years differ between indicators (2015 to 2026), and some figures are modelled estimates.

## Documents

| Document | What it covers |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setting up, the checks, and the style for code and text |
| [SOURCES.md](SOURCES.md) | Every indicator, with its publisher, years, coverage and goalposts (generated; also on the site's methodology page) |
| [docs/DATA.md](docs/DATA.md) | The scoring method and how to rebuild the dataset |
| [docs/URLS.md](docs/URLS.md) | The address of every view, and how to link to a country |
| [docs/DESIGN.md](docs/DESIGN.md) | The design, the family kit, the mark, the colours and the map |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Product decisions, who made them and why |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Continuous integration, checks before merging, and deployment |

[docs/README.md](docs/README.md) says which to read first for each kind of reader.

## Data sources

Each indicator belongs to its publisher and is used under that publisher's terms. [SOURCES.md](SOURCES.md) lists
them all, with links, and the indicators that were considered and left out. `data/sources/` keeps a copy of each
file as downloaded so the dataset can be rebuilt exactly; those copies remain under their publishers' terms, and any
file whose terms don't allow redistribution will be removed and downloaded at build time instead.

To report a wrong figure, use the site's [Corrections page](https://wherelivesstand.com/corrections).

## Licence

Code: GNU Affero General Public License 3.0 ([LICENSE](LICENSE)). Anyone who runs a modified copy as a public website
must offer its source code to that site's visitors.

The text written for the site (its pages, the methodology and Behind the rankings) is under Creative Commons
Attribution 4.0, as set out in [the small print](https://wherelivesstand.com/small-print#reuse). Data: each
publisher's terms. The name Where Lives Stand and the mark are not covered by either licence.

Made by [Rob Mitchell](https://wheretheystand.uk/about#rob-mitchell), for [Where They Stand](https://wheretheystand.uk).
