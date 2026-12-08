# Data sources

This list is made by the same build as the figures, so the two always match.

## Countries ranked

187 countries are ranked. A country needs at least 23 of the 38 indicators to be ranked. Figures from before 2015 are left out, and nothing is imputed: a country a source does not cover has no value for it.

For Palestine, figures from before the war that began on 7 October 2023 are left out too, because they don’t describe life there now. Most figures are published by year, so every figure for 2023 or earlier counts as missing.

Palestine’s broadband speed leaves out tests from Israeli settlements, outposts and settler farms in the West Bank: every Speedtest tile within 250 m of one of their built-up areas on [Peace Now’s map](https://peacenow.org.il/en/maps-and-gis-layers) (November 2024). It also leaves out every tile outside or straddling [OCHA’s boundary of the West Bank and Gaza](https://data.humdata.org/dataset/cod-ab-pse), whose tests could come from Israel. A copy of OCHA’s boundary is kept with the site’s source code; Peace Now publishes no licence for its map, so we keep no copy of it, and download it from Peace Now whenever the figures are rebuilt.

The figures count each place with the country that runs it, as Natural Earth’s de facto boundaries do. So Crimea’s people count with Russia in the climate scores, and its Speedtest results would count with Russia too (Ookla published none from Crimea for July to September 2026), although the map draws Crimea as part of Ukraine. Western Sahara and the Golan Heights count as the map draws them in the climate scores, and as Natural Earth’s de facto boundaries do in the broadband speeds.

## Scoring each indicator

Each indicator is rescaled to a score from 0 to 100 between two goalposts, set at the 2.5th and 97.5th percentiles of the countries’ values (on a log scale for skewed figures such as income), and turned round where a lower value is better. A value beyond a goalpost scores 0 or 100. A country’s rank on an indicator is its rank among the 187 countries ranked here that the publisher covers, worked out from its value, so values beyond the goalposts still rank in order. It is not the publisher’s own rank, which counts every country and territory the publisher covers, ranked here or not; where the publisher’s file gives its own rank (RSF’s World Press Freedom Index, Transparency International’s Corruption Perceptions Index and IEP’s Global Peace Index), a country’s page shows that too. A dimension’s score is the average of the indicator scores a country has in it; if the country has fewer than half of them, the dimension is n/a and the overall score is the average of the other dimensions.

Where the publisher of a modelled figure gives its uncertainty interval (WHO for road deaths, healthy life expectancy and air pollution; UN IGME, through WHO, for under-five mortality), a country’s page shows it under the figure as the likely range. It is not used in the scores.

The median income or consumption is each country’s newest national household survey in the World Bank’s [Poverty and Inequality Platform](https://pip.worldbank.org/) (release 20260922_2021_01_02_PROD, 2021 purchasing-power parities; Argentina’s survey covers towns and cities only). Some surveys measure income and others consumption, and each figure says which. Where a survey gives both for the same year, the welfare type is the one the World Bank’s Gini in WDI uses, so the two indicators rest on the same survey.

V-Dem’s freedom-of-religion score is averaged over its last three years (2023 to 2025), because it rests on a single question rated by a handful of experts per country and moves a lot from year to year. It is the only averaged value.

A copy of every publisher’s file, as downloaded, is kept with the site’s source code, so anyone can rebuild the figures and check them. The exceptions are the grids and tiles the climate and broadband figures are worked out from, which are too large, and Peace Now’s map; the rebuild downloads those again from their publishers.

## Weather and climate

The three weather and climate indicators are worked out for this site, from climate averages for 1991 to 2020, where people live:

- The climate: monthly averages on a grid of 2.5 minutes of arc (about 4.6 km at the equator) from [WorldClim 2.1](https://www.worldclim.org/data/worldclim21.html) for 1970 to 2000, brought to 1991 to 2020 by the change between the two periods in [CRU TS 4.09](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/) (Climatic Research Unit, University of East Anglia, and the Met Office). Days with rain are CRU TS’s own 1991 to 2020 averages. Sunlight and wind are WorldClim’s 1970 to 2000 averages, which CRU TS doesn’t cover in the same form.
- The people: the [GHS-POP](https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php) grid of population in 2020 (European Commission, Joint Research Centre), about 1 km across, each square counted in the country whose outline holds it: Natural Earth’s de facto outlines, so Crimea counts with Russia, with Western Sahara and the Golan Heights as the map draws them.
- Each place on the climate grid is scored month by month, its 12 monthly scores are averaged, and a country’s score is the average over its places, weighted by the people living in each. So a country of hot coasts and cool highlands scores as its people find it, not as an average climate that nobody lives in.

Each month scores from 0 to 100 on each indicator, higher being more pleasant:

- **Heat and humidity**: the afternoon heat stress, as the Australian Bureau of Meteorology’s simplified wet-bulb globe temperature: 0.567 × the average daily high (°C) + 0.393 × the vapour pressure (hPa) + 3.94. A month scores 100 at 26 or less and 0 at 36 or more, evenly between.
- **Cold and dark**: 100, less 4 points for each degree the average high is below 18°C (with wind chill when it is 10°C or less), less 2 points for each degree the average low is below 5°C, and less up to 40 points as the sunlight falls from 3 to 0.5 kWh per square metre a day; never below 0.
- **Rain**: 100, less up to 50 points as the days with rain rise from 8 to 26 in the month, and up to 50 points as the rainfall rises from 50 to 400 mm.

The three scores are then rescaled between goalposts like any other indicator. A place has no climate scores if fewer than 50% or more than 150% of the people its population figure (GeoNames) counts are on the population grid, or if climate values are missing for more than 5% of them. `scripts/climate_score.py` holds the formulas and `scripts/derive_climate.py` the rest.

## The indicators

Grouped by dimension. “Lower is better” marks an indicator turned round for scoring. The goalposts are the values that score 0 and 100, in the publisher’s units.

### Safety and peace

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Intentional homicide rate](https://data.worldbank.org/indicator/VC.IHR.PSRC.P5) | UNODC via World Bank WDI | 2015 to 2023 | 148 | yes | 41.97 to 0.218 per 100,000 |
| [Road traffic death rate](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/estimated-road-traffic-death-rate-(per-100-000-population)) | WHO Global Health Observatory | 2023 | 183 | yes | 35.447 to 2.36 deaths per 100,000 |
| [Global Peace Index 2026](https://www.visionofhumanity.org/maps/) | Institute for Economics & Peace (IEP) | 2026 | 160 | yes | 3.126 to 1.371 Score 1 to 5 (lower is more peaceful) |
| [Organised crime: criminality score](https://ocindex.net/) | Global Initiative Against Transnational Organized Crime | 2025 | 186 | yes | 7.474 to 2.58 Score 1 to 10 (lower is less crime) |
| [WorldRiskIndex 2026 (disaster risk)](https://weltrisikobericht.de/en/) | Bündnis Entwicklung Hilft & IFHV Ruhr University Bochum | 2026 | 186 | yes | 38.128 to 0.839 Risk score 0 to 100 (lower is safer) |

### Governance and rule of law

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Corruption Perceptions Index 2025](https://www.transparency.org/en/cpi/2025) | Transparency International | 2025 | 179 |  | 13 to 80.55 Score 0 to 100 (higher is cleaner) |
| [Rule of law (WGI)](https://www.worldbank.org/en/publication/worldwide-governance-indicators) | World Bank Worldwide Governance Indicators | 2025 | 187 |  | −1.853 to 1.718 Estimate −2.5 to +2.5 |
| [Government effectiveness (WGI)](https://www.worldbank.org/en/publication/worldwide-governance-indicators) | World Bank Worldwide Governance Indicators | 2025 | 187 |  | −1.884 to 1.947 Estimate −2.5 to +2.5 |
| [Regulatory quality (WGI)](https://www.worldbank.org/en/publication/worldwide-governance-indicators) | World Bank Worldwide Governance Indicators | 2025 | 187 |  | −1.835 to 1.652 Estimate −2.5 to +2.5 |
| [Organised crime: resilience score](https://ocindex.net/) | Global Initiative Against Transnational Organized Crime | 2025 | 186 |  | 1.88 to 8 Score 1 to 10 (higher is more resilient) |

### Civil liberties and inclusion

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [World Press Freedom Index 2026](https://rsf.org/en/index) | Reporters Without Borders (RSF) | 2026 | 174 |  | 19.24 to 87.158 Score 0 to 100 |
| [Liberal Democracy Index](https://www.v-dem.net/data/the-v-dem-dataset/) | V-Dem Institute (v16) | 2025 | 173 |  | 0.023 to 0.832 Index 0 to 1 |
| [Academic Freedom Index](https://academic-freedom-index.net/) | V-Dem Institute / FAU Erlangen-Nürnberg | 2025 | 173 |  | 0.056 to 0.936 Index 0 to 1 |
| [Freedom of religion](https://www.v-dem.net/data/the-v-dem-dataset/) | V-Dem Institute (v16) | 2025 | 173 |  | −2.523 to 2.487 Latent scale, about −3 to +3 |
| [Women, Peace and Security Index 2025](https://giwps.georgetown.edu/the-index/) | Georgetown Institute for Women, Peace and Security & PRIO | 2025 | 177 |  | 0.398 to 0.92 Index 0 to 1 |
| [LGBTQ+ legal equality index](https://ourworldindata.org/grapher/lgbt-legal-equality-index) | Equaldex Equality Index via Our World in Data | 2026 | 186 |  | 2.22 to 97.349 Score 0 to 100 |

### Economy, labour and living costs

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [GDP per capita (PPP)](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD) | World Bank WDI / ICP | 2015 to 2025 | 182 |  | 1800.84 to 103237 current international $ |
| [Median income or consumption](https://pip.worldbank.org/) | World Bank Poverty and Inequality Platform | 2015 to 2025 | 149 |  | 1.845 to 72.453 2021 PPP $ a person a day |
| [Income inequality (Gini)](https://data.worldbank.org/indicator/SI.POV.GINI) | World Bank Poverty & Inequality Platform | 2015 to 2025 | 149 | yes | 54.19 to 24.7 Gini 0 to 100 (lower is more equal) |
| [Unemployment rate](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS) | ILO modelled estimates via World Bank WDI | 2021 to 2025 | 179 | yes | 20.029 to 0.983 % of labour force |
| [Average weekly working hours](https://ilostat.ilo.org/topics/working-time/) | International Labour Organization (ILOSTAT) | 2018 to 2025 | 136 | yes | 50 to 35 hours per week |
| [Economic Complexity Index](https://atlas.hks.harvard.edu/rankings) | Harvard Growth Lab (Atlas of Economic Complexity) | 2024 | 144 |  | −2.389 to 1.426 ECI (HS92) |

### Health, education and family

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Healthy life expectancy (HALE)](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/gho-ghe-hale-healthy-life-expectancy-at-birth) | WHO Global Health Observatory | 2023 | 183 |  | 52.555 to 71.2 years |
| [Life expectancy at birth](https://data.worldbank.org/indicator/SP.DYN.LE00.IN) | UN Population Division via World Bank WDI | 2024 | 187 |  | 58.558 to 84.046 years |
| [Essential health services coverage](https://www.who.int/data/gho/data/indicators/indicator-details/GHO/uhc-index-of-service-coverage) | WHO / World Bank (SDG 3.8.1) | 2023 | 186 |  | 36.125 to 88.375 Index 0 to 100 |
| [Under-5 mortality rate](https://data.worldbank.org/indicator/SH.DYN.MORT) | UN IGME via World Bank WDI | 2024 | 186 | yes | 93.799 to 2.4 per 1,000 live births |
| [Education Index (HDI)](https://hdr.undp.org/data-center/documentation-and-downloads) | UNDP Human Development Report 2025 | 2023 | 186 |  | 0.315 to 0.933 Index 0 to 1 |

### Infrastructure and tech

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Fixed broadband download speed](https://github.com/teamookla/ookla-open-data) | Ookla Open Data (Speedtest, Q3 2026) | 2026 | 163 |  | 23.587 to 412.917 Mbps (test-weighted mean) |
| [Internet users](https://data.worldbank.org/indicator/IT.NET.USER.ZS) | ITU via World Bank WDI | 2015 to 2025 | 185 |  | 14.123 to 99.385 % of population |
| [Access to electricity](https://data.worldbank.org/indicator/EG.ELC.ACCS.ZS) | World Bank / SDG 7.1.1 | 2024 | 187 |  | 20.88 to 100 % of population |
| [Logistics Performance Index](https://lpi.worldbank.org/) | World Bank LPI | 2016 to 2022 | 167 |  | 2.071 to 4.1 Score 1 to 5 |

### Weather and climate

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Heat and humidity (where people live)](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/) | CRU TS 4.09 and WorldClim 2.1, with GHS-POP 2020 populations | 1991 to 2020 climate averages | 187 |  | 28.79 to 100 Comfort score 0 to 100 |
| [Cold and dark (where people live)](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/) | CRU TS 4.09 and WorldClim 2.1, with GHS-POP 2020 populations | 1991 to 2020 climate averages | 187 |  | 48.075 to 100 Comfort score 0 to 100 |
| [Rain (where people live)](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/) | CRU TS 4.09 and WorldClim 2.1, with GHS-POP 2020 populations | 1991 to 2020 climate averages | 187 |  | 41.2 to 100 Comfort score 0 to 100 |

### Environment and resilience

| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |
|---|---|---|---|---|---|
| [Air pollution (PM2.5)](https://www.who.int/data/gho/data/themes/air-pollution) | WHO Global Health Observatory (SDG 11.6.2) | 2023 | 186 | yes | 49.853 to 5.493 μg/m³ annual mean |
| [Safely managed drinking water](https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS) | WHO/UNICEF JMP via World Bank WDI | 2017 to 2024 | 133 |  | 12.375 to 100 % of population |
| [Environmental Performance Index 2026](https://epi.yale.edu/) | Yale & Columbia (EPI) | 2026 | 174 |  | 24.005 to 70.308 Score 0 to 100 |
| [ND-GAIN Climate Adaptation Index](https://gain.nd.edu/our-work/country-index/) | Notre Dame Global Adaptation Initiative | 2024 | 185 |  | 29.521 to 68.539 Score 0 to 100 |

## Credits and licences for the derived figures

The climate, broadband and boundary data behind the figures this site works out for itself are used under these terms. Each indicator’s other figures are its publisher’s, under the publisher’s terms.

- Climate: WorldClim 2.1, Fick, S.E. and R.J. Hijmans, 2017. WorldClim 2: new 1km spatial resolution climate surfaces for global land areas. International Journal of Climatology 37 (12): 4302-4315. [WorldClim’s licence](https://www.worldclim.org/about.html): “The data are freely available for academic use and other non-commercial use. Redistribution or commercial use is not allowed without prior permission.” No copy of its grids is kept here.
- Climate: Climatic Research Unit (University of East Anglia) and Met Office. CRU TS 4.09, under the [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). University of East Anglia Climatic Research Unit; Harris, I.C.; Jones, P.D.; Osborn, T. (2025): CRU TS4.09: Climatic Research Unit (CRU) Time-Series (TS) version 4.09 of high-resolution gridded data of month-by-month variation in climate (Jan. 1901- Dec. 2024). NERC EDS Centre for Environmental Data Analysis, 6 December 2026. [Catalogue record](https://catalogue.ceda.ac.uk/uuid/9cf07e92afaa405da4f40b6733f362d3).
- Population: Schiavina, Marcello; Freire, Sergio; Alessandra Carioli; MacManus, Kytt (2023): GHS-POP R2023A - GHS population grid multitemporal (1975-2030). European Commission, Joint Research Centre (JRC) [Dataset] [doi:10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE](https://doi.org/10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE). © European Union, 2023; reuse is authorised, provided the source is acknowledged (Commission Decision 2011/833/EU). The grid was summed into the climate grid’s squares and each country’s people.
- Reference populations: [GeoNames](https://www.geonames.org/), under the [Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/); only its country populations are used, to check the population grid.
- Broadband: Speedtest® by Ookla® Global Fixed and Mobile Network Performance Maps was accessed on 5 December 2026 from [AWS](https://aws.amazon.com/marketplace/pp/prodview-breawk6ljkovm#resources). Based on Where Lives Stand’s analysis of Speedtest® by Ookla® Global Fixed and Mobile Network Performance Maps for July to September 2026 (Q3 2026). Ookla trademarks used under license and reprinted with permission. Ookla’s open data is under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 licence](https://creativecommons.org/licenses/by-nc-sa/4.0/) (CC BY-NC-SA 4.0), so the broadband speeds this site works out from it (the figures on the site, and the copy kept with its source code) are under the same licence: they may be reused only for non-commercial purposes, with this credit, and shared on the same terms.
- Israeli settlements: Peace Now ([www.peacenow.org.il](https://peacenow.org.il/en/maps-and-gis-layers)), its GIS layers of November 2024. Peace Now publishes no licence for them, so no copy is kept here.
- The boundary of the West Bank and Gaza: OCHA, from the Palestinian Ministry of Planning, State of Palestine - Subnational Administrative Boundaries ([COD-AB](https://data.humdata.org/dataset/cod-ab-pse)), under the [Creative Commons Attribution for Intergovernmental Organisations 3.0 licence](https://creativecommons.org/licenses/by/3.0/igo/legalcode) (CC BY-IGO). The copy kept with the site’s source code is OCHA’s outline of the whole territory (admin level 0), unchanged. OCHA has not endorsed this site or its use of the boundary.
- Country outlines: Made with Natural Earth. Free vector and raster map data @ [naturalearthdata.com](https://www.naturalearthdata.com/). Natural Earth is in the public domain.

## Context, not scored

- Behind the rankings compares GDP per head, actual individual consumption per head and the Human Development Index for the 45 countries in the OECD’s table “Annual GDP and consumption per capita, US $, current prices, current PPPs” for 2023 ([OECD Data Explorer](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_NAMAIN10%40DF_TABLE1_EXPENDITURE_HCPC&df[ag]=OECD.SDD.NAD)), used under the OECD’s terms, which allow any use with credit to the OECD. The HDI is UNDP’s, from the Human Development Report 2025 file already used for the education index.

## Considered and left out

- Actual individual consumption per head was left out of the scores, because the OECD and Eurostat publish it for only about 45 countries; Behind the rankings shows it as context.
- The Global Terrorism Index (IEP) was left out because terrorism is already one of the 23 indicators in the Global Peace Index, and more than half of countries score exactly 0.
- The International Property Rights Index was left out because it is published by an advocacy group and largely repeats the World Bank’s rule-of-law measure.
- The ITUC Global Rights Index was left out because its website was offline when this dataset was built. The ILO’s SDG indicator 8.8.2 was also left out, because the ILO says it “is not intended as a tool to compare compliance among ILO member States”.
- Wind on its own was left out of the weather and climate indicators: it counts only as wind chill on a cold day, since a breeze is welcome in the heat, and monthly averages can’t tell a steady sea breeze from a few gales.
- TerraClimate’s 1991 to 2020 climate averages, on the same grid, would have needed no adjustment, but its servers couldn’t be reached when the climate indicators were built, so WorldClim’s were adjusted with CRU TS instead.
- Housing affordability, access to public transport and the KidsRights Index were left out because no source covers most countries.
- Taiwan, Kosovo, Macao, Monaco, Liechtenstein and other small places are shown, with every figure that covers them, but not ranked: the UN-system sources (the World Bank, WHO and UNDP) report them in part or not at all, which leaves them short of the minimum number of indicators.
