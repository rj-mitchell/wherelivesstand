# Addresses

Every view of Where Lives Stand has an address, so it can be linked to, bookmarked and shared, and the browser's
Back button works. The address bar always holds the current view; "Copy a link to this view" copies it.
`src/lib/url.ts` reads and writes these addresses and `test/url.test.ts` checks them; change all three together.

## Linking to a country (for sister sites)

```
https://wherelivesstand.com/country/GBR
```

The code is the ISO 3166-1 alpha-3 code, in capitals. This is the canonical form: it has its own page on the server
(`dist/country/GBR.html`, with the country's name in the title and link preview) and opens that country's dossier
over the map. Other forms are accepted and rewritten to it:

| Address | Goes to |
|---|---|
| `/country/gbr` | `/country/GBR` (301, from the server) |
| `/?country=GBR` | `/country/GBR` (rewritten in the browser) |
| `/country/FRO`, a territory | `/country/DNK`, the country it belongs to (302): territories are not ranked separately |
| `/country/CYN`, Northern Cyprus | `/country/CYP` (301): counted with Cyprus since 18 November 2026 ([DECISIONS.md](DECISIONS.md#16-boundaries-on-the-map)) |
| `/country/GBR/`, `/about/`, any address with a trailing slash | The same without it (301, from the server) |
| `/country/ZZZ`, a code the data does not have | "Page not found", status 404 |
| `/press`, `/press/`, `/press.html` | `/use-it` (301, from the server; family kit 2.8.0) |
| `/terms` and `/accessibility`, in the same three forms | `/small-print#terms` and `/small-print#accessibility` (301, from the server) |
| `/methodology`, `/named` and `/developers`, in the same three forms | `/method`, `/corrections#named` and `/data` (301, from the server): the sister sites' addresses for these pages (decision 38) |

## Links to sister sites

A place's page links to its page on Where Countries Stand, `https://wherecountriesstand.com/countries/<code in lower
case>` (for example `/countries/ita`), when it has one there: the UN's Member States, the State of Palestine, the Holy See and Kosovo
(`src/data/unPages.ts`; decision 20). Places with no page there (Hong Kong, Macao, Taiwan, Western Sahara, the Cook
Islands, Niue) carry no link. Before 22 November 2026, when that site had no country pages, the link was a
sources-only search for the country's name, and until 5 December 2026 its address ended in `.html` (that site's
decision 46 dropped it; the old form still works there, with a 301).

## Pages

| Address | Shows |
|---|---|
| `/` | The map, the weights and the table of rankings |
| `/country/NOR` | The same, with Norway's dossier open |
| `/compare?a=ESP&b=NOR` | The same, with Spain and Norway compared (`a` and `b` are ISO3 codes) |
| `/compare/GBR-USA` | The same, for one of the United Kingdom's eight featured comparisons, each a page of its own (below) |
| `/behind-the-rankings` | The limits of the indices (sections `#traps`, `#odd-results`, `#every-index`, `#your-weights`) |
| `/about`, `/method`, `/privacy`, `/corrections` | The standard pages |
| `/use-it` | Use it: quoting and citing the site, the site in brief, the logo files (Press until 5 December 2026) |
| `/small-print` | The small print: the terms (`#terms`, with `#reuse`) and the accessibility statement (`#accessibility`) |
| `/status` | Status: when the figures and the site were last rebuilt, and the sister sites' status pages |
| `/data` | Data and API: the figures as files, with their licences (sections `#files`, `#api`, `#licences`, `#rebuild`) |
| `/data/countries.json`, `/data/rankings.csv`, `/data/figures.csv`, `/data/indicators.csv` | The figures as files, written by `scripts/postbuild.mjs` under the balanced weights; any site may fetch them (`Access-Control-Allow-Origin: *`, `public/_headers`) |
| anything else | "Page not found", status 404 |

## The United Kingdom's featured comparisons

Eight comparisons have pages of their own, prerendered and in the sitemap: the United Kingdom against the United
States, Canada, Australia, New Zealand, Ireland, Germany, France and Spain ([DECISIONS.md](DECISIONS.md), 43).

```
https://wherelivesstand.com/compare/GBR-USA
```

`/compare/GBR-<code>`, both codes ISO 3166-1 alpha-3 in capitals and the United Kingdom first, as a country's
address is. It is the canonical address for that pair (decision 10): the comparison with `?a=GBR&b=USA`, or a bare
`/compare`, which opens the United Kingdom and France, is rewritten to it in the browser, and the page for `/compare`
names `/compare/GBR-FRA` as its canonical address. The weights and region ride along as on any map view
(`/compare/GBR-USA?preset=young-family`). The list is `FEATURED_COMPARISONS` in `src/lib/url.ts`.

| Address | Goes to |
|---|---|
| `/compare/gbr-usa` | `/compare/GBR-USA` (301, from the server) |
| `/compare/GBR-USA/` | `/compare/GBR-USA` (301, from the server) |
| `/compare?a=USA&b=GBR`, the other way round | Stays as it is: the United Kingdom is first on the featured pages |
| `/compare/USA-GBR`, `/compare/GBR-NOR`, any other pair at this kind of address | "Page not found", status 404 |

## Weights and region

The map views (`/`, `/country/…`, `/compare`) carry the weights and region as query parameters. Each is left out
when it has its default value, so a plain link shows the balanced weights and the whole world.

| Parameter | Meaning | Example |
|---|---|---|
| `preset` | A preset's weights: `physical` (Fresh air and good weather), `institutional` (Rule of law), `remote-worker`, `young-family`, `rights` (Rights and liberties). The ids are older than some of the names and stay, so old links work | `?preset=young-family` |
| `w` | The eight dimension weights, 0 to 100, separated by hyphens, in the order of the dials: safety, governance, rights, economy, health, infrastructure, climate, environment. Used when no preset matches | `?w=50-50-50-50-50-50-100-50` |
| `fine` | Per-indicator weights are on. Lists the indicators whose weight is not 50, as `id:weight`, separated by commas (ids from `src/data/indicators.json`) | `?fine=who_pm25:80,yale_epi:0` |
| `region` | Zoom the map and rank within a region: `europe`, `middle-east`, `north-america`, `south-america`, `asia`, `africa`, `oceania` | `?region=europe` |
| `scale` | In a region, `world` colours countries on the world scale instead of the region's own range | `?region=europe&scale=world` |

For example, `/country/FRA?preset=young-family&region=europe` opens France's dossier, with the Young family preset,
on a map of Europe.

## History

Opening a dossier or the comparison adds a history entry, so Back closes it. Moving a dial, choosing a preset or a
region updates the address in place, without adding entries. The text pages keep the reader's weights: going back
to the map restores them.

## How the server answers

`scripts/postbuild.mjs` writes an HTML file for every address above (`index.html`, `about.html`,
`country/NOR.html`, `compare/GBR-USA.html` and so on), plus `404.html`, `_redirects` and `sitemap.xml`. `wrangler.jsonc` serves
`404.html` with status 404 for anything without a file (`not_found_handling: "404-page"`), instead of the app with
status 200.

Each file carries that address's view as static HTML, rendered from the app at build time (`src/prerender.tsx`) for
the balanced weights and the whole world, which the app replaces once it has loaded. The server ignores the query,
so `/country/FRA?preset=young-family` first shows France's figures under the balanced weights, saying so, and then
the Young family figures. In the same way `/compare?a=ESP&b=NOR` first shows the comparison a bare `/compare` opens
(the United Kingdom and France); the featured comparisons show their own pair from the start.

`_redirects` sends lower-case codes (a featured comparison's too), territories, Northern Cyprus, addresses with a trailing slash and the pages
that moved on as in the table above. Without its trailing-slash lines the server would answer `/about/` itself, with a 307.

The sitemap lists each page at its canonical address, so the featured comparisons and not `/compare`. It dates each
country's page, the map and the featured comparisons by the data (`DATA_UPDATED` in
`src/config.ts`), and each text page by the last commit to the files that hold its text, or not at all where the
build's copy of the history doesn't reach that far.
