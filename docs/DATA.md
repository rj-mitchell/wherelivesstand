# The dataset

How the site's figures are scored, and how the maintainer rebuilds them. They are built offline from a snapshot of
each publisher's file, kept in `data/sources/`. The build needs no network access, so the same snapshot always gives
the same dataset.

## Rebuild from the snapshots

```bash
pip install pandas python-calamine pycountry
python3 scripts/build_dataset.py   # writes src/data/*.json and SOURCES.md
```

Then set `DATA_UPDATED` in `src/config.ts` to the date of the rebuild and run `npm test`. Behind the rankings quotes
ranks, scores and correlations by hand (`src/data/indexBiases.ts`); `test/critique.test.ts` recomputes each one from
the data, so a figure that has moved fails the tests and names the text to correct.

## Download the sources again

```bash
pip install pandas python-calamine pyreadr pycountry rasterio geopandas pyarrow
./scripts/fetch_sources.sh         # needs curl, unzip and pdftotext (poppler)
python3 scripts/build_dataset.py
```

`fetch_sources.sh` downloads each source from its publisher into `data/sources/`. Large intermediate downloads go to
`data/raw/`, which is not committed.

The World Bank's API does not always file a value under the right country: in September 2026 it gave Taiwan's
governance figures Syria's code, and the former Netherlands Antilles' the Netherlands'. So `fetch_worldbank.py` trusts
a row's code only when the World Bank gives the row its own country id, and stops if two rows claim one country; and
`build_dataset.py` stops if a country's average WGI score is more than 40 points from its Corruption Perceptions Index
score (the widest gap in the 2025 data is 27), or if a WGI value is more than a year older than the newest
(`check_governance`). `test/data.test.ts` checks the published figures in the same way.

## Method

The scoring rules (the goalposts, the minimum number of indicators, how dimensions are averaged and the one averaged
value) are set out in [SOURCES.md](../SOURCES.md), which `build_dataset.py` writes from the same constants it scores
with. The browser then weights and ranks the scores (`src/lib/scoring.ts`).

A place with too few indicators to be ranked keeps every figure that covers it, scored against the ranked
countries' goalposts but with no world rank and no dimension scores, so that its page shows them without moving
anyone else's figures. Places the publishers report separately, such as Taiwan, Kosovo and Macao, are matched under
their own codes ([DECISIONS.md](DECISIONS.md#17-places-reported-separately)): `scripts/country_names.py` maps
publishers' names and other codes to the site's, among them `KSV` (Transparency International) and `KOS` (the ILO)
for Kosovo, `XKX`.

Climate comfort is the one derived indicator. It is computed from WorldClim 2.1 monthly climate normals at every
city of 15,000 or more people (GeoNames), weighted by population, so that it reflects the climate where people live.
The comfort thresholds are in `scripts/derive_climate.py`.

Broadband speed is derived too: the test-weighted mean of Ookla's tile averages, each tile counted in the country
whose Natural Earth outline holds its centre. Palestine's leaves out tests from Israeli settlements and from tiles on
or outside OCHA's boundary of the West Bank and Gaza ([decision 32](DECISIONS.md#32-palestines-broadband-speed-leaves-out-israeli-settlements-the-owner-5-december-2026));
`scripts/derive_broadband.py` reads Peace Now's map of settlements and OCHA's boundary from `data/sources/`.

## The map

`src/data/world-50m.json` is Natural Earth's 1:50m countries (version 4.1, public domain) as packaged by
world-atlas 2.0.2 (ISC licence), with the far-northern islands and Antarctica left out
([DESIGN.md](DESIGN.md#the-map)) and three boundaries drawn as in Natural Earth's point of view for the United
Kingdom (version 5.1.1): Crimea, Western Sahara and the Golan Heights
([DECISIONS.md](DECISIONS.md#16-boundaries-on-the-map)). To rebuild it:

```bash
node scripts/build_map.mjs        # needs the npm registry: world-atlas, mapshaper and topojson-server, pinned
npm test                          # test/map.test.ts checks the islands and the boundaries
```

The script gives the same file each time. The Golan line in it was traced from Natural Earth's 1:10m UK point of
view (`ne_10m_admin_0_countries_gbr`), which is not needed to rebuild.

## Files

| Path | Contents |
|---|---|
| `data/sources/` | Source snapshots (spreadsheets, CSVs and API responses) |
| `scripts/fetch_sources.sh` | Downloads every source from its publisher |
| `scripts/build_dataset.py` | The indicator catalogue, normalisation and ranking; writes `src/data/*.json` and `SOURCES.md` |
| `scripts/derive_climate.py`, `scripts/derive_broadband.py` | Turn WorldClim/GeoNames and Ookla tile data into country values |
| `data/sources/peacenow_settlements_2024.geojson`, `data/sources/ocha_pse_admin0.geojson` | Peace Now's built-up areas of Israeli settlements (November 2024) and OCHA's boundary of the West Bank and Gaza, for Palestine's broadband speed |
| `src/data/indexBiases.ts` | The commentary on Behind the rankings |
| `src/lib/scoring.ts` | The scoring in the browser: overall scores, ranks, and each country's strengths and weaknesses |
| `scripts/build_map.mjs` | Builds the map's geometry, `src/data/world-50m.json` |
| `scripts/map_paths.mjs` | Makes the map's paths from the geometry, `src/data/world-paths.json` ([decision 28](DECISIONS.md#28-the-maps-paths-are-made-ahead-of-time)) |
