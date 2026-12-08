"""Build src/data/{countries,indicators,categories}.json from the source snapshots in data/sources/.

Every indicator value comes straight from its publisher's own release (see SOURCES.md).
Nothing is imputed: a country that a source does not cover has no value for it.

Scoring: each indicator is rescaled to 0-100 between "goalposts" set at the 2.5th and 97.5th
percentile of all countries' values (on a log scale where the data are heavily skewed), and
flipped where lower raw values are better. Values beyond the goalposts are clipped to 0 or 100.
A dimension score is the average of the indicator scores a country has in it; if it has fewer than half
of that dimension's indicators, the dimension is n/a and the overall score uses the remaining dimensions.

Run from the repo root:  python3 scripts/build_dataset.py
"""
import json, math, os, re, sys
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'sources')
OUT = os.path.join(ROOT, 'src', 'data')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from country_names import CODE_ALIAS, to_iso3
import climate_score as cs

# Countries with fewer indicator values are shown but not ranked (decision 12). It was 20 of 34; when the climate
# indicator became three (decision 33) it rose by the two added, so that splitting it changed nobody's ranking. With
# life expectancy and median income added (decision 44) it is 23 of 38, about the same share (60%): 24 would have
# dropped Hong Kong, Andorra and Micronesia, and 22 would have ranked four places more.
MIN_INDICATORS = 23
MIN_YEAR = 2015      # older observations are treated as missing
MIN_DIM_SHARE = 0.5  # a dimension needs at least this share of its indicators, otherwise it is n/a
# Places whose figures from before a war count as missing (docs/DECISIONS.md, decision 30), with the first year whose
# figures are used and the sentence their page shows. The figures are annual, so for Palestine, where the war began on
# 7 October 2023, every figure for 2023 or earlier is left out. The climate indicators have no year and are kept.
MISSING_BEFORE = {
    'PSE': (2024, 'Figures for Palestine from before the war that began on 7 October 2023 are left out, because they '
                  'don’t describe life there now. Most figures are published by year, so this leaves out every figure '
                  'for 2023 or earlier.'),
}
# How one place's figures are made differently, said on its page after any note on figures left out. Palestine's
# broadband speed leaves out tests from Israeli settlements (decision 32, scripts/derive_broadband.py).
FIGURE_NOTES = {
    'PSE': 'Tests from Israeli settlements are left out of Palestine’s broadband speed.',
}
# Sanity checks on the governance figures (check_governance): the build stops if a country's average WGI score is
# further than this from its Corruption Perceptions Index score (the widest gap in the 2025 data is 27 points; Syria's
# was 84 when the World Bank's API gave it Taiwan's figures), or if a WGI value is more than a year older than the
# newest. test/data.test.ts checks the published figures in the same way.
MAX_WGI_CPI_GAP = 40
WGI = ('wgi_rule_of_law', 'wgi_gov_effectiveness', 'wgi_regulatory_quality')


def src(name):
    return os.path.join(SRC, name)


# Loaders: each returns {iso3: (value, year)}
WB = json.load(open(src('worldbank.json')))
WHO = json.load(open(src('who.json')))


def wb(code):
    return {k: (v['v'], int(v['y'])) for k, v in WB[code]['values'].items() if len(k) == 3}


def who(code):
    return {k: (v['v'], int(v['y'])) for k, v in WHO[code].items()}


def who_interval(code):
    """WHO's uncertainty interval for its modelled figures, where it gives one (docs/DECISIONS.md, 45)."""
    return lambda: {k: (v['lo'], v['hi']) for k, v in WHO[code].items() if 'lo' in v}


def igme_interval():
    """UN IGME's uncertainty interval for under-five mortality, as WHO publishes it with the estimate. The figure
    itself comes from the World Bank's WDI, so the interval is used only where WHO's copy of the estimate is the same
    figure for the same year."""
    wdi = WB['SH.DYN.MORT']['values']
    return {k: (v['lo'], v['hi']) for k, v in WHO['MDG_0000000007'].items()
            if 'lo' in v and k in wdi and int(wdi[k]['y']) == v['y'] and abs(wdi[k]['v'] - v['v']) < 0.051}


def cpi():
    df = pd.read_excel(src('cpi2025.xlsx'), 'CPI2025', header=3, engine='calamine')
    return {r['ISO3']: (float(r['CPI 2025 score']), 2025) for _, r in df.iterrows() if isinstance(r['ISO3'], str)}


def rsf():
    df = pd.read_csv(src('rsf2026.csv'), sep=';', encoding='latin1')
    return {r['ISO']: (float(str(r['Score 2026']).replace(',', '.')), 2026) for _, r in df.iterrows()}


# The publishers' own ranks, where their files give one (docs/DECISIONS.md, 39): each country's rank as the publisher
# gives it, and how many countries and territories the publisher ranks. Shown beside the rank among the countries
# ranked here, which is worked out again over those alone and so usually differs. Each returns ({iso3: rank}, count).
def cpi_ranks():
    df = pd.read_excel(src('cpi2025.xlsx'), 'CPI2025', header=3, engine='calamine')
    rows = [r for _, r in df.iterrows() if isinstance(r['ISO3'], str)]
    return {r['ISO3']: int(r['Rank']) for r in rows}, len(rows)


def rsf_ranks():
    df = pd.read_csv(src('rsf2026.csv'), sep=';', encoding='latin1')
    return {r['ISO']: int(r['Rank']) for _, r in df.iterrows()}, len(df)


def gpi_ranks():
    # IEP's own rank, from the results table of its report (scripts/parse_gpi.py); "=70" is a tie, shown as 70
    d = json.load(open(src('gpi2026.json')))
    return {k: int(v['rank'].lstrip('=')) for k, v in d.items()}, len(d)


VDEM = pd.read_csv(src('vdem_v16_2023_2025.csv'))
VDEM_YEAR = int(VDEM.year.max())


def vdem(col):
    latest = VDEM[VDEM.year == VDEM_YEAR]
    return {r['country_text_id']: (float(r[col]), VDEM_YEAR) for _, r in latest.iterrows() if pd.notna(r[col])}


def vdem_3yr(col):
    # Single expert-coded questions (rated by ~3-10 experts per country) can swing sharply in one year,
    # so average the last three years; V-Dem's composite indices are stable enough to use as is.
    g = VDEM.dropna(subset=[col]).groupby('country_text_id')[col].mean()
    return {k: (float(v), VDEM_YEAR) for k, v in g.items()}


HDR = pd.read_csv(src('hdr25.csv'), encoding='latin1')


def education_index():
    # UNDP HDI education index: mean of (mean years of schooling / 15) and (expected years / 18), each capped at 1
    out = {}
    for _, r in HDR.iterrows():
        if len(str(r['iso3'])) != 3 or str(r['iso3']).startswith('ZZ'):
            continue
        if pd.notna(r['mys_2023']) and pd.notna(r['eys_2023']):
            out[r['iso3']] = ((min(r['mys_2023'] / 15, 1) + min(r['eys_2023'] / 18, 1)) / 2, 2023)
    return out


def gpi():
    d = json.load(open(src('gpi2026.json')))
    return {k: (v['v'], 2026) for k, v in d.items()}


def ocindex(col='Criminality avg.'):
    df = pd.read_excel(src('ocindex.xlsx'), '2025_dataset', engine='calamine')
    out = {}
    for _, r in df.iterrows():
        iso = to_iso3(r['Country'])
        if iso is None:
            raise SystemExit(f"OC Index: unmatched country {r['Country']!r}")
        out[iso] = (float(r[col]), 2025)
    return out


def wri():
    df = pd.read_csv(src('worldriskindex_2026.csv'))
    return {r['ISO3.Code']: (float(r['W']), int(r['Year'])) for _, r in df.iterrows()}


def eci():
    df = pd.read_csv(src('eci.csv'))
    df = df[df.eci_hs92.notna()].sort_values('year').groupby('country_iso3_code').last()
    return {k: (float(r.eci_hs92), int(r.year)) for k, r in df.iterrows() if r.year >= 2022}


def ilo_hours():
    df = pd.read_csv(src('ilo_hours.csv'))
    df = df[df.TIME_PERIOD <= 2025]
    out = {}
    survey = df[~df.SOURCE.str.contains('Modelled', na=False)].sort_values('TIME_PERIOD').groupby('REF_AREA').last()
    modelled = df[df.SOURCE.str.contains('Modelled', na=False)].sort_values('TIME_PERIOD').groupby('REF_AREA').last()
    for k, r in modelled.iterrows():
        out[k] = (float(r.OBS_VALUE), int(r.TIME_PERIOD))
    for k, r in survey.iterrows():
        if r.TIME_PERIOD >= 2018:  # prefer a recent national survey over the ILO model
            out[k] = (float(r.OBS_VALUE), int(r.TIME_PERIOD))
    return out


def wps():
    df = pd.read_excel(src('wps2025.xlsx'), 'TABLE 1', header=None, engine='calamine')
    d = df.iloc[6:, [2, 4]]
    d.columns = ['code', 'wps']
    d = d[d.code.astype(str).str.fullmatch(r'[A-Z]{3}') & pd.to_numeric(d.wps, errors='coerce').notna()]
    return {r.code: (float(r.wps), 2025) for r in d.itertuples()}


def epi():
    df = pd.read_excel(src('epi2026.xlsx'), 'data', engine='calamine')
    return {r['iso']: (float(r['EPI.new']), 2026) for _, r in df.iterrows() if pd.notna(r['EPI.new'])}


def equaldex():
    df = pd.read_csv(src('owid_lgbt-legal-equality-index.csv'))
    df = df[df.code.astype(str).str.len() == 3].sort_values('year').groupby('code').last()
    return {k: (float(r.ei_legal), int(r.year)) for k, r in df.iterrows()}


PIP = json.load(open(src('pip.json')))


def pip_median():
    """The median income or consumption per person a day, from the World Bank's Poverty and Inequality Platform (2021
    PPP dollars; scripts/fetch_pip.py). Each country's newest national survey, or urban where PIP has no national one
    (only Argentina). Where a survey gives both income and consumption for that year, the welfare type is the one the
    World Bank's own Gini in WDI uses, so this figure and the Gini come from the same survey (docs/DECISIONS.md, 44)."""
    gini = WB['SI.POV.GINI']['values']
    rows = {}
    for r in PIP['rows']:
        rows.setdefault(r['country_code'], []).append(r)
    out = {}
    for k, rs in rows.items():
        pool = [r for r in rs if r['reporting_level'] == 'national'] or [r for r in rs if r['reporting_level'] == 'urban']
        year = max(r['reporting_year'] for r in pool)
        pick = [r for r in pool if r['reporting_year'] == year]
        g = gini.get(k)
        same = [r for r in pick if g and int(g['y']) == year and abs(r['gini'] * 100 - g['v']) < 0.06]
        r = (same or sorted(pick, key=lambda r: r['welfare_type'] != 'income'))[0]
        out[k] = (r['median'], year)
        PIP_WELFARE[k] = r['welfare_type'] + (', urban only' if r['reporting_level'] == 'urban' else '')
    return out


PIP_WELFARE = {}  # iso3 -> 'income' or 'consumption', said beside the figure


def ndgain():
    df = pd.read_csv(src('ndgain_gain.csv'))
    return {r['ISO3']: (float(r['2024']), 2024) for _, r in df.iterrows() if pd.notna(r['2024'])}


# The weather and climate indicators, scored where people live by scripts/derive_climate.py (decision 33). A place
# whose population the grid covers too poorly has no scores ('excluded').
CLIMATE = {k: v for k, v in json.load(open(src('climate.json'))).items() if not k.startswith('_') and 'excluded' not in v}
CLIMATE_YEARS = '1991 to 2020 climate averages'


def climate(key):
    return lambda: {k: (v[key], None) for k, v in CLIMATE.items()}


OOKLA = json.load(open(src('ookla_fixed.json')))
SETTLEMENT_MARGIN_M = OOKLA['PSE']['detail']['settlementMarginM']  # scripts/derive_broadband.py


def ookla():
    d = OOKLA
    return {k: (v['v'], 2026) for k, v in d.items() if v['tests'] >= 2000}


def three_measures(meta):
    """GDP per head, actual individual consumption (AIC) per head and the HDI for the countries the OECD's table
    covers, for Behind the rankings' section on why the three disagree (docs/DECISIONS.md, 46). Context only: AIC
    covers too few countries to be scored (decision 12). Ranks are among these countries alone, 1 the highest."""
    df = pd.read_csv(src('oecd_gdp_aic_2023.csv'))
    df = df[df.REF_AREA.isin(meta) & (df.TIME_PERIOD == 2023)]
    gdp = df[df.TRANSACTION == 'B1GQ_POP'].set_index('REF_AREA').OBS_VALUE
    aic = df[df.TRANSACTION == 'P41_POP'].set_index('REF_AREA').OBS_VALUE
    hdi = HDR.set_index('iso3')
    both = sorted(set(gdp.index) & set(aic.index) & set(hdi.index[hdi.hdi_2023.notna()]))
    rank = lambda s: s[both].rank(ascending=False, method='min').astype(int)
    gr, ar, hr = rank(gdp), rank(aic), rank(hdi.hdi_2023)
    # The HDI's parts the page names: life expectancy and adults' mean years of schooling
    ler, mysr = rank(hdi.le_2023), rank(hdi.mys_2023)
    share = (aic / gdp)[both]
    shr = share.rank(ascending=False, method='min').astype(int)
    rows = [{'iso3': k, 'name': meta[k]['name'], 'gdp': round(float(gdp[k])), 'aic': round(float(aic[k])),
             'hdi': round(float(hdi.hdi_2023[k]), 3), 'gdpRank': int(gr[k]), 'aicRank': int(ar[k]), 'hdiRank': int(hr[k]),
             'undpRank': int(hdi.hdi_rank_2023[k]),
             'aicShare': round(float(share[k]), 3), 'aicShareRank': int(shr[k]), 'lifeRank': int(ler[k]),
             'schoolingRank': int(mysr[k])} for k in both]
    return {'year': 2023, 'count': len(rows), 'undpOf': int(hdi.hdi_rank_2023.notna().sum()),
            'rows': sorted(rows, key=lambda r: r['aicRank'])}


# Indicator catalogue. transform: 'log' rescales on a log10 scale; 'band' uses fixed goalposts (lo, hi)
I = []


def ind(id, name, short, cat, source, url, unit, desc, tier, tier_label, inverted, loader, fmt, transform=None, band=None, kind=None, interval=None):
    I.append(dict(id=id, name=name, shortName=short, category=cat, source=source, sourceUrl=url, unit=unit,
                  description=desc, tier=tier, tierLabel=tier_label, inverted=inverted,
                  _loader=loader, _fmt=fmt, _transform=transform, _band=band, _kind=kind, _interval=interval))


EMP, EXP, NORM, DER = 'Technocratic / Empirical', 'Expert / Institutional', 'Normative Consensus', 'Derived Empirical'

# Safety and peace
ind('unodc_homicide', 'Intentional homicide rate', 'Homicide rate', 'safety',
    'UNODC via World Bank WDI', 'https://data.worldbank.org/indicator/VC.IHR.PSRC.P5', 'per 100,000',
    'Intentional homicides per 100,000 people (UNODC International Homicide Statistics). The most comparable cross-country measure of lethal violence.',
    1, EMP, True, lambda: wb('VC.IHR.PSRC.P5'), lambda v: f'{v:.1f} / 100k', 'log')
ind('who_traffic_safety', 'Road traffic death rate', 'Road deaths', 'safety',
    'WHO Global Health Observatory', 'https://www.who.int/data/gho/data/indicators/indicator-details/GHO/estimated-road-traffic-death-rate-(per-100-000-population)',
    'deaths per 100,000', 'WHO-modelled road traffic deaths per 100,000 people (Global Status Report on Road Safety).',
    1, EMP, True, lambda: who('RS_198'), lambda v: f'{v:.1f} / 100k', 'log', interval=who_interval('RS_198'))
ind('global_peace_index', 'Global Peace Index 2026', 'Peace Index', 'safety',
    'Institute for Economics & Peace (IEP)', 'https://www.visionofhumanity.org/maps/', 'Score 1 to 5 (lower is more peaceful)',
    '23 indicators of societal safety, ongoing domestic and international conflict, and militarisation. Includes terrorism impact.',
    2, NORM, True, gpi, lambda v: f'{v:.3f} / 5 (GPI)')
ind('organized_crime_index', 'Organised crime: criminality score', 'Organised crime', 'safety',
    'Global Initiative Against Transnational Organized Crime', 'https://ocindex.net/', 'Score 1 to 10 (lower is less crime)',
    'Expert-assessed scale and influence of 15 criminal markets and 5 types of criminal actor (Global Organized Crime Index 2025).',
    3, EXP, True, ocindex, lambda v: f'{v:.2f} / 10')
ind('world_risk_index', 'WorldRiskIndex 2026 (disaster risk)', 'Disaster risk', 'safety',
    'Bündnis Entwicklung Hilft & IFHV Ruhr University Bochum', 'https://weltrisikobericht.de/en/', 'Risk score 0 to 100 (lower is safer)',
    'Exposure to earthquakes, tsunamis, floods, cyclones, drought and sea-level rise, combined with societal vulnerability.',
    2, NORM, True, wri, lambda v: f'{v:.2f} WRI', 'log')

# Governance
ind('ti_cpi', 'Corruption Perceptions Index 2025', 'Anti-corruption', 'governance',
    'Transparency International', 'https://www.transparency.org/en/cpi/2025', 'Score 0 to 100 (higher is cleaner)',
    'Perceived public-sector corruption, aggregated from 13 expert and business surveys.',
    3, 'Expert Perception', False, cpi, lambda v: f'{v:.0f} / 100')
ind('wgi_rule_of_law', 'Rule of law (WGI)', 'Rule of law', 'governance',
    'World Bank Worldwide Governance Indicators', 'https://www.worldbank.org/en/publication/worldwide-governance-indicators', 'Estimate −2.5 to +2.5',
    'Confidence in and abidance by the rules of society: contract enforcement, property rights, police, courts and crime.',
    3, EXP, False, lambda: wb('GOV_WGI_RL.EST'), lambda v: f'{v:+.2f} WGI')
ind('wgi_gov_effectiveness', 'Government effectiveness (WGI)', 'Government effectiveness', 'governance',
    'World Bank Worldwide Governance Indicators', 'https://www.worldbank.org/en/publication/worldwide-governance-indicators', 'Estimate −2.5 to +2.5',
    'Quality of public services and the civil service, and the credibility of policy formulation and implementation.',
    3, EXP, False, lambda: wb('GOV_WGI_GE.EST'), lambda v: f'{v:+.2f} WGI')
ind('wgi_regulatory_quality', 'Regulatory quality (WGI)', 'Regulatory quality', 'governance',
    'World Bank Worldwide Governance Indicators', 'https://www.worldbank.org/en/publication/worldwide-governance-indicators', 'Estimate −2.5 to +2.5',
    'Ability of government to formulate and implement sound policies and regulations that permit and promote private-sector development.',
    3, EXP, False, lambda: wb('GOV_WGI_RQ.EST'), lambda v: f'{v:+.2f} WGI')
ind('organized_crime_resilience', 'Organised crime: resilience score', 'Crime resilience', 'governance',
    'Global Initiative Against Transnational Organized Crime', 'https://ocindex.net/', 'Score 1 to 10 (higher is more resilient)',
    'Expert-assessed ability to withstand and disrupt organised crime: leadership, transparency, international cooperation, '
    'laws, courts, policing, territorial control, anti-money-laundering, regulation, victim support, prevention and civil society '
    '(Global Organized Crime Index 2025).',
    3, EXP, False, lambda: ocindex('Resilience avg.'), lambda v: f'{v:.2f} / 10')

# Economy
ind('gdp_per_capita_ppp', 'GDP per capita (PPP)', 'GDP per capita', 'economy',
    'World Bank WDI / ICP', 'https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD', 'current international $',
    'Gross domestic product per person at purchasing-power parity, i.e. adjusted for local price levels.',
    1, EMP, False, lambda: wb('NY.GDP.PCAP.PP.CD'), lambda v: f'${v:,.0f}', 'log')
ind('pip_median_income', 'Median income or consumption', 'Median income', 'economy',
    'World Bank Poverty and Inequality Platform', 'https://pip.worldbank.org/', '2021 PPP $ a person a day',
    'Half of people live in households with more than this a person a day, half with less, from national household '
    'surveys, adjusted for local prices (2021 purchasing-power parity). Some countries’ surveys measure income, others '
    'consumption (what households spend), which runs lower; each figure says which. Survey years vary by country.',
    1, EMP, False, pip_median, lambda v: f'${v:,.2f} a day', 'log', kind=lambda k: PIP_WELFARE.get(k))
ind('gini_inequality', 'Income inequality (Gini)', 'Income equality', 'economy',
    'World Bank Poverty & Inequality Platform', 'https://data.worldbank.org/indicator/SI.POV.GINI', 'Gini 0 to 100 (lower is more equal)',
    'Gini index of household income or consumption from national surveys. Latest available survey year varies by country.',
    1, EMP, True, lambda: wb('SI.POV.GINI'), lambda v: f'{v:.1f} Gini')
ind('ilo_unemployment', 'Unemployment rate', 'Unemployment', 'economy',
    'ILO modelled estimates via World Bank WDI', 'https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS', '% of labour force',
    'Share of the labour force without work but available for and seeking employment (ILO harmonised definition).',
    1, EMP, True, lambda: wb('SL.UEM.TOTL.ZS'), lambda v: f'{v:.1f}%')
ind('ilo_working_hours', 'Average weekly working hours', 'Working hours', 'economy',
    'International Labour Organization (ILOSTAT)', 'https://ilostat.ilo.org/topics/working-time/', 'hours per week',
    'Mean weekly hours actually worked per employed person. Scored 100 at 35 hours or fewer, falling to 0 at 50 hours.',
    1, EMP, True, ilo_hours, lambda v: f'{v:.1f} h/week', 'band', (35, 50))
ind('atlas_economic_complexity', 'Economic Complexity Index', 'Economic complexity', 'economy',
    'Harvard Growth Lab (Atlas of Economic Complexity)', 'https://atlas.hks.harvard.edu/rankings', 'ECI (HS92)',
    'Diversity and sophistication of the goods a country exports: a proxy for productive know-how and future growth.',
    1, EMP, False, eci, lambda v: f'{v:+.2f} ECI')

# Health and education
ind('who_hale', 'Healthy life expectancy (HALE)', 'Healthy lifespan', 'health',
    'WHO Global Health Observatory', 'https://www.who.int/data/gho/data/indicators/indicator-details/GHO/gho-ghe-hale-healthy-life-expectancy-at-birth',
    'years', 'Average number of years a newborn can expect to live in full health.',
    1, EMP, False, lambda: who('WHOSIS_000002'), lambda v: f'{v:.1f} years', interval=who_interval('WHOSIS_000002'))
ind('life_expectancy', 'Life expectancy at birth', 'Life expectancy', 'health',
    'UN Population Division via World Bank WDI', 'https://data.worldbank.org/indicator/SP.DYN.LE00.IN', 'years',
    'Average number of years a newborn would live if the death rates of the year of its birth stayed the same all its '
    'life (UN World Population Prospects, or national statistics offices).',
    1, EMP, False, lambda: wb('SP.DYN.LE00.IN'), lambda v: f'{v:.1f} years')
ind('who_uhc_coverage', 'Essential health services coverage', 'Essential health services', 'health',
    'WHO / World Bank (SDG 3.8.1)', 'https://www.who.int/data/gho/data/indicators/indicator-details/GHO/uhc-index-of-service-coverage',
    'Index 0 to 100', 'Coverage of essential health services (the UN Universal Health Coverage service index): reproductive and child health, '
    'infectious and non-communicable disease, service capacity. It does not measure insurance coverage or what care costs.',
    2, NORM, False, lambda: who('UHC_INDEX_REPORTED'), lambda v: f'{v:.0f} / 100')
ind('under5_mortality', 'Under-5 mortality rate', 'Child survival', 'health',
    'UN IGME via World Bank WDI', 'https://data.worldbank.org/indicator/SH.DYN.MORT', 'per 1,000 live births',
    'Probability of a child dying before age five (UN Inter-agency Group for Child Mortality Estimation).',
    1, EMP, True, lambda: wb('SH.DYN.MORT'), lambda v: f'{v:.1f} / 1,000', 'log', interval=igme_interval)
ind('undp_education', 'Education Index (HDI)', 'Education', 'health',
    'UNDP Human Development Report 2025', 'https://hdr.undp.org/data-center/documentation-and-downloads', 'Index 0 to 1',
    'UNDP education index: average of mean years of schooling (adults) and expected years of schooling (children).',
    1, EMP, False, education_index, lambda v: f'{v:.3f} / 1')

# Civil liberties and rights
ind('rsf_press_freedom', 'World Press Freedom Index 2026', 'Press freedom', 'rights',
    'Reporters Without Borders (RSF)', 'https://rsf.org/en/index', 'Score 0 to 100',
    'Political, economic, legal, social and safety conditions for journalists, from expert questionnaires and abuse counts.',
    3, 'Expert Rights', False, rsf, lambda v: f'{v:.2f} / 100')  # two decimals, as RSF publishes them
ind('vdem_liberal_democracy', 'Liberal Democracy Index', 'Liberal democracy', 'rights',
    'V-Dem Institute (v16)', 'https://www.v-dem.net/data/the-v-dem-dataset/', 'Index 0 to 1',
    'Electoral democracy plus constraints on the executive, judicial independence and protection of individual liberties.',
    3, 'Expert Academic', False, lambda: vdem('v2x_libdem'), lambda v: f'{v:.2f} / 1')
ind('academic_freedom', 'Academic Freedom Index', 'Academic freedom', 'rights',
    'V-Dem Institute / FAU Erlangen-Nürnberg', 'https://academic-freedom-index.net/', 'Index 0 to 1',
    'Freedom to research and teach, academic exchange, institutional autonomy, campus integrity and freedom of academic expression.',
    3, 'Expert Academic', False, lambda: vdem('v2xca_academ'), lambda v: f'{v:.2f} / 1')
ind('vdem_religious_freedom', 'Freedom of religion', 'Religious freedom', 'rights',
    'V-Dem Institute (v16)', 'https://www.v-dem.net/data/the-v-dem-dataset/', 'Latent scale, about −3 to +3',
    'Expert-coded freedom to choose, practise and change religion, including freedom from state religious repression. '
    'Averaged over the last three years, because this single question is rated by only a handful of experts per country.',
    3, 'Expert Academic', False, lambda: vdem_3yr('v2clrelig'), lambda v: f'{v:+.2f} V-Dem, three-year average')
ind('georgetown_wps', 'Women, Peace and Security Index 2025', "Women’s status", 'rights',
    'Georgetown Institute for Women, Peace and Security & PRIO', 'https://giwps.georgetown.edu/the-index/', 'Index 0 to 1',
    "Women’s inclusion (education, jobs, finance, politics), justice (legal discrimination, son bias) and security (intimate partner violence, community safety).",
    2, NORM, False, wps, lambda v: f'{v:.3f} / 1')
ind('lgbtq_equality', 'LGBTQ+ legal equality index', 'LGBTQ+ equality', 'rights',
    'Equaldex Equality Index via Our World in Data', 'https://ourworldindata.org/grapher/lgbt-legal-equality-index', 'Score 0 to 100',
    'Legal status of same-sex relationships, marriage, adoption, discrimination protection, gender-marker changes and conversion therapy.',
    2, NORM, False, equaldex, lambda v: f'{v:.0f} / 100')

# Infrastructure and technology
ind('ookla_broadband', 'Fixed broadband download speed', 'Broadband speed', 'infrastructure',
    'Ookla Open Data (Speedtest, Q3 2026)', 'https://github.com/teamookla/ookla-open-data', 'Mbps (test-weighted mean)',
    'Test-weighted mean fixed-broadband download speed across all Speedtest map tiles in the country, July–September 2026.',
    1, EMP, False, ookla, lambda v: f'{v:.0f} Mbps', 'log')
ind('itu_internet_penetration', 'Internet users', 'Internet use', 'infrastructure',
    'ITU via World Bank WDI', 'https://data.worldbank.org/indicator/IT.NET.USER.ZS', '% of population',
    'Share of the population that used the internet in the last three months.',
    1, EMP, False, lambda: wb('IT.NET.USER.ZS'), lambda v: f'{v:.1f}%')
ind('electricity_access', 'Access to electricity', 'Electricity access', 'infrastructure',
    'World Bank / SDG 7.1.1', 'https://data.worldbank.org/indicator/EG.ELC.ACCS.ZS', '% of population',
    'Share of the population with access to electricity.',
    1, EMP, False, lambda: wb('EG.ELC.ACCS.ZS'), lambda v: f'{v:.1f}%')
ind('wb_lpi_infrastructure', 'Logistics Performance Index', 'Logistics', 'infrastructure',
    'World Bank LPI', 'https://lpi.worldbank.org/', 'Score 1 to 5',
    'Efficiency of customs, quality of trade and transport infrastructure, shipment timeliness and tracking, from a survey of logistics professionals.',
    2, NORM, False, lambda: wb('LP.LPI.OVRL.XQ'), lambda v: f'{v:.1f} / 5')

# Weather and climate: three indicators, each a comfort score from 0 to 100 (scripts/climate_score.py), then scored
# between goalposts like any other indicator, so that the dimension spreads as widely as the others (decision 33)
CLIMATE_SRC = ('CRU TS 4.09 and WorldClim 2.1, with GHS-POP 2020 populations',
               'https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/', 'Comfort score 0 to 100')
ind('climate_heat', 'Heat and humidity (where people live)', 'Heat and humidity', 'climate', *CLIMATE_SRC,
    'Afternoon heat stress month by month, from the average daily high and the humidity (the simplified wet-bulb globe '
    f'temperature). A month scores 100 at {cs.HEAT_OK:g}°C or less, falling to 0 at {cs.HEAT_WORST:g}°C. Scored for each place '
    'and averaged over the year and the population.',
    4, DER, False, climate('climate_heat'), lambda v: f'{v:.0f} / 100')
ind('climate_cold', 'Cold and dark (where people live)', 'Cold and dark', 'climate', *CLIMATE_SRC,
    f'Month by month, {cs.COLD_PER_DEG:g} points off for each °C the feels-like daytime high (with wind chill) is below '
    f'{cs.COLD_DAY_OK:g}°C, {cs.NIGHT_PER_DEG:g} for each °C the average low is below {cs.NIGHT_OK:g}°C, and up to '
    f'{cs.DARK_MAX:g} for short, grey days. Scored for each place and averaged over the year and the population.',
    4, DER, False, climate('climate_cold'), lambda v: f'{v:.0f} / 100')
ind('climate_rain', 'Rain (where people live)', 'Rain', 'climate', *CLIMATE_SRC,
    f'Month by month, up to {cs.RAIN_DAYS_MAX:g} points off as the days with rain rise from {cs.RAIN_DAYS_OK:g} to '
    f'{cs.RAIN_DAYS_WORST:g}, and up to {cs.RAIN_MM_MAX:g} as the rainfall rises from {cs.RAIN_MM_OK:g} to '
    f'{cs.RAIN_MM_WORST:g} mm. Scored for each place and averaged over the year and the population.',
    4, DER, False, climate('climate_rain'), lambda v: f'{v:.0f} / 100')
# Environment
ind('who_pm25', 'Air pollution (PM2.5)', 'Clean air', 'environment',
    'WHO Global Health Observatory (SDG 11.6.2)', 'https://www.who.int/data/gho/data/themes/air-pollution', 'μg/m³ annual mean',
    'Population-weighted annual mean concentration of fine particulate matter. WHO guideline: 5 μg/m³.',
    1, EMP, True, lambda: who('SDGPM25'), lambda v: f'{v:.1f} μg/m³', 'log', interval=who_interval('SDGPM25'))
ind('safe_drinking_water', 'Safely managed drinking water', 'Safe water', 'environment',
    'WHO/UNICEF JMP via World Bank WDI', 'https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS', '% of population',
    'Share of people using an improved water source on premises, available when needed and free from contamination.',
    1, EMP, False, lambda: wb('SH.H2O.SMDW.ZS'), lambda v: f'{v:.1f}%')
ind('yale_epi', 'Environmental Performance Index 2026', 'Environmental performance', 'environment',
    'Yale & Columbia (EPI)', 'https://epi.yale.edu/', 'Score 0 to 100',
    '58 indicators of environmental health, ecosystem vitality and climate-change mitigation.',
    2, NORM, False, epi, lambda v: f'{v:.1f} / 100')
ind('nd_gain_resilience', 'ND-GAIN Climate Adaptation Index', 'Climate resilience', 'environment',
    'Notre Dame Global Adaptation Initiative', 'https://gain.nd.edu/our-work/country-index/', 'Score 0 to 100',
    'Vulnerability to climate change combined with readiness (economic, governance, social) to adapt.',
    2, NORM, False, ndgain, lambda v: f'{v:.1f} / 100')

CATEGORIES = [
    dict(id='safety', name='Safety and peace',
         description='Lethal violence, road danger, armed conflict and militarisation, organised crime, and exposure to natural disasters.'),
    dict(id='governance', name='Governance and rule of law',
         description='Clean government, courts and contracts that work, effective public services, and sound regulation.'),
    dict(id='rights', name='Civil liberties and inclusion',
         description="Press freedom, liberal democracy, academic and religious freedom, women’s status, and LGBTQ+ legal equality."),
    dict(id='economy', name='Economy, labour and living costs',
         description='Income levels adjusted for local prices, median income or spending, inequality, joblessness, working hours, and economic sophistication.'),
    dict(id='health', name='Health, education and family',
         description='Life expectancy and healthy lifespan, access to essential health care, child survival, and schooling.'),
    dict(id='infrastructure', name='Infrastructure and tech',
         description='Measured broadband speeds, internet use, electricity access, and logistics quality.'),
    dict(id='climate', name='Weather and climate',
         description='How pleasant the weather is where people live: heat and humidity, cold and darkness, and rain.'),
    dict(id='environment', name='Environment and resilience',
         description='Clean air, safe drinking water, environmental performance, and readiness to cope with climate change.'),
]


# Build
def percentile(vals, q):
    s = sorted(vals)
    k = (len(s) - 1) * q
    f, c = math.floor(k), math.ceil(k)
    return s[f] + (s[c] - s[f]) * (k - f)


def check_governance(raw, scores):
    """Stops the build when the WGI figures disagree wildly with Transparency International's, or are stale: the
    signs of a value filed under the wrong country (see scripts/fetch_worldbank.py)."""
    problems = []
    for iid in WGI:
        newest = max(y for _, y in raw[iid].values())
        problems += [f'{iid} for {k} is from {y}, the newest is {newest}' for k, (_, y) in raw[iid].items() if y < newest - 1]
    for k, cpi_score in scores['ti_cpi'].items():
        w = [scores[i][k] for i in WGI if k in scores[i]]
        if w and abs(sum(w) / len(w) - cpi_score) > MAX_WGI_CPI_GAP:
            problems.append(f'{k}: average WGI score {sum(w) / len(w):.1f}, CPI score {cpi_score:.1f}')
    if problems:
        raise SystemExit('Governance figures fail the sanity checks (MAX_WGI_CPI_GAP = '
                         f'{MAX_WGI_CPI_GAP}); check data/sources/worldbank.json against the publisher:\n  '
                         + '\n  '.join(problems))


# Places drawn on the map but counted with the country they belong to, and given no page of their own
# (docs/DECISIONS.md, decision 16). A source's figures for them alone are not used.
NOT_SEPARATE = {'CYN'}  # Northern Cyprus, counted with Cyprus as Somaliland is with Somalia


def formatted(d, k, v, y):
    """The figure as a page shows it: the value, what it measures where that differs by country (income or
    consumption), and the year."""
    kind = d['_kind'](k) if d['_kind'] else None
    return d['_fmt'](v) + (f', {kind}' if kind else '') + (f' ({y})' if y else '')


def data_note(k):
    return ' '.join(n for n in (MISSING_BEFORE.get(k, (None, None))[1], FIGURE_NOTES.get(k)) if n)


PUBLISHER_RANKS = {'ti_cpi': cpi_ranks, 'rsf_press_freedom': rsf_ranks, 'global_peace_index': gpi_ranks}


def main():
    base = json.load(open(os.path.join(OUT, 'countries.json')))  # geography metadata only (names, regions, map ids)
    base = {k: v for k, v in base.items() if k not in NOT_SEPARATE}
    meta = {k: {f: v[f] for f in ('iso3', 'numeric', 'name', 'region')} | (
        {'isDependency': True, 'parentIso': v['parentIso'], 'parentName': v['parentName']} if v.get('isDependency') else {})
        for k, v in base.items()}

    raw = {}
    for d in I:
        data = {}
        for k, v in d['_loader']().items():
            iso = CODE_ALIAS.get(k, k)
            if iso in data:
                raise SystemExit(f"{d['id']}: two values for {iso}")
            data[iso] = v
        raw[d['id']] = {k: v for k, v in data.items() if k in meta and v[0] is not None and not (isinstance(v[0], float) and math.isnan(v[0]))
                        and (v[1] is None or v[1] >= max(MIN_YEAR, MISSING_BEFORE.get(k, (0,))[0]))}

    eligible = {k for k, m in meta.items() if not m.get('isDependency')
                and sum(1 for d in I if k in raw[d['id']]) >= MIN_INDICATORS}

    # Scores. The goalposts come from the ranked countries alone; a place that is shown but not ranked is scored
    # against them too (in unranked_scores), so that its page can show its figures without moving anyone else's
    scores = {d['id']: {} for d in I}
    unranked_scores = {d['id']: {} for d in I}
    shown = {k for k, m in meta.items() if not m.get('isDependency') and k not in eligible}
    for d in I:
        vals = {k: v for k, (v, _) in raw[d['id']].items() if k in eligible}
        others = {k: v for k, (v, _) in raw[d['id']].items() if k in shown}
        tf = (lambda x: math.log10(max(x, 1e-3))) if d['_transform'] == 'log' else (lambda x: x)
        if d['_transform'] == 'band':
            lo, hi = d['_band']
            for out, group in ((scores, vals), (unranked_scores, others)):
                for k, v in group.items():
                    s = (v - lo) / (hi - lo)
                    out[d['id']][k] = round((1 - max(0.0, min(1.0, s)) if d['inverted'] else max(0.0, min(1.0, s))) * 100, 1)
            d['goalposts'] = list(d['_band'])
            continue
        t = {k: tf(v) for k, v in vals.items()}
        lo, hi = percentile(t.values(), 0.025), percentile(t.values(), 0.975)
        for out, group in ((scores, t), (unranked_scores, {k: tf(v) for k, v in others.items()})):
            for k, x in group.items():
                s = max(0.0, min(1.0, (x - lo) / (hi - lo)))
                if d['inverted']:
                    s = 1 - s
                out[d['id']][k] = round(s * 100, 1)
        inv = (lambda x: 10 ** x) if d['_transform'] == 'log' else (lambda x: x)
        d['goalposts'] = [round(inv(lo), 3), round(inv(hi), 3)]

    check_governance(raw, {i: scores[i] | unranked_scores[i] for i in ('ti_cpi',) + WGI})

    # Ranks (1 = best) use the raw values, so countries clipped to the same 0/100 score keep their true order
    ranks = {}
    for d in I:
        sign = 1 if d['inverted'] else -1
        ordered = sorted(((k, raw[d['id']][k][0]) for k in scores[d['id']]), key=lambda kv: sign * kv[1])
        r, out = 0, {}
        for i, (k, v) in enumerate(ordered):
            if i == 0 or v != ordered[i - 1][1]:
                r = i + 1
            out[k] = r
        ranks[d['id']] = (out, len(ordered))

    publisher_ranks = {}
    for iid, loader in PUBLISHER_RANKS.items():
        pr, of = loader()
        publisher_ranks[iid] = ({CODE_ALIAS.get(k, k): r for k, r in pr.items()}, of)

    intervals = {d['id']: d['_interval']() for d in I if d['_interval']}

    def with_interval(fig, d, k):
        # The publisher's uncertainty interval for a modelled figure, in the figure's own decimals
        lo_hi = intervals.get(d['id'], {}).get(k)
        if lo_hi:
            fig |= {'interval': [round(lo_hi[0], 4), round(lo_hi[1], 4)], 'formattedInterval': f'{lo_hi[0]:.1f} to {lo_hi[1]:.1f}'}
        return fig

    cat_inds = {c['id']: [d['id'] for d in I if d['category'] == c['id']] for c in CATEGORIES}
    countries = {}
    for k, m in meta.items():
        c = dict(m)
        c['indicators'] = {}
        if k in eligible:
            for d in I:
                if k not in scores[d['id']]:
                    continue
                v, y = raw[d['id']][k]
                r, n = ranks[d['id']]
                c['indicators'][d['id']] = {'raw': round(v, 4), 'formatted': formatted(d, k, v, y),
                                            'score': scores[d['id']][k], 'rank': r[k], 'total': n}
        elif k in shown:
            # Every figure a publisher reports for a place too few indices cover, with no rank here
            for d in I:
                if k in unranked_scores[d['id']]:
                    v, y = raw[d['id']][k]
                    c['indicators'][d['id']] = {'raw': round(v, 4), 'formatted': formatted(d, k, v, y),
                                                'score': unranked_scores[d['id']][k]}
        for iid, (pr, of) in publisher_ranks.items():
            if iid in c['indicators'] and k in pr:
                c['indicators'][iid] |= {'publisher_rank': pr[k], 'publisher_of': of}
        for d in I:
            if d['id'] in c['indicators']:
                with_interval(c['indicators'][d['id']], d, k)
        c['hasData'] = k in eligible
        c['dimensions'] = {}
        for cid, ids in cat_inds.items():
            # Missing indicators are skipped, but a dimension backed by too few of them is left out entirely,
            # so a single value can't stand in for the whole dimension. Unranked places have none.
            vals = [c['indicators'][i]['score'] for i in ids if i in c['indicators']] if k in eligible else []
            c['dimensions'][cid] = round(sum(vals) / len(vals), 1) if vals and len(vals) >= MIN_DIM_SHARE * len(ids) else None
        c['coverage'] = f"{sum(1 for d in I if k in raw[d['id']])}/{len(I)}"
        countries[k] = c

    # The note on an unranked country, and the climate figures in each ranked country's dossier. The indicators'
    # own figures are not repeated here: the dossier's table of indicators shows every one of them.
    for k, c in countries.items():
        if not c['hasData']:
            if c.get('isDependency'):
                c['rawFacts'] = {'note': f"Territory of {c['parentName']}. Most source indices report it under its parent state, so it is not ranked separately."}
            elif k in MISSING_BEFORE:
                c['rawFacts'] = {'note': f"With the figures from before the war left out, {len([d for d in I if k in raw[d['id']]])} of "
                                         f"the {len(I)} indicators cover {c['name']}, too few to rank it fairly.",
                                 'dataNote': data_note(k)}
            else:
                c['rawFacts'] = {'note': f"Only {len([d for d in I if k in raw[d['id']]])} of {len(I)} indices cover {c['name']}, too few to rank it fairly."}
            continue
        cl = CLIMATE.get(k)
        facts = []
        deg = lambda v: f'{v}°C'.replace('-', '\u2212')  # a true minus sign below freezing
        if cl:
            facts += [
                {'label': 'Mean temperature', 'value': deg(cl['meanTemp'])},
                {'label': 'Hottest month, average high', 'value': deg(cl['hottestMonthHigh'])},
                {'label': 'Coldest month, average low', 'value': deg(cl['coldestMonthLow'])},
                {'label': 'Heat stress in the hottest month (sWBGT)', 'value': deg(cl['peakSwbgt'])},
                {'label': 'Rainfall a year', 'value': f"{cl['annualPrecip']:,} mm"},
                {'label': 'Days with rain a year', 'value': f"{cl['rainDays']:,}"},
                {'label': 'Sunlight (solar radiation)', 'value': f"{cl['solarKwh']} kWh/m²/day"},
            ]
        c['rawFacts'] = {'keyFacts': facts} | ({'dataNote': data_note(k)} if data_note(k) else {})

    indicators_out = [{k: v for k, v in d.items() if not k.startswith('_')} | {'coverage': len(scores[d['id']])} for d in I]
    categories_out = [c | {'indicators': cat_inds[c['id']]} for c in CATEGORIES]
    json.dump(countries, open(os.path.join(OUT, 'countries.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(indicators_out, open(os.path.join(OUT, 'indicators.json'), 'w'), ensure_ascii=False, indent=2)
    json.dump(categories_out, open(os.path.join(OUT, 'categories.json'), 'w'), ensure_ascii=False, indent=2)
    json.dump(three_measures(meta), open(os.path.join(OUT, 'measures.json'), 'w'), ensure_ascii=False, indent=1)

    write_sources_md(indicators_out, categories_out, len(eligible))
    print(f"{len(eligible)} countries ranked (>= {MIN_INDICATORS} of {len(I)} indicators); {len(countries) - len(eligible)} unranked")
    for d in indicators_out:
        print(f"  {d['id']:28s} {d['coverage']:4d} countries  goalposts {d['goalposts']}")


def year_span(first, last):
    return str(first) if first == last else f'{first} to {last}'


def write_sources_md(inds, cats, n_ranked):
    """Writes SOURCES.md, which the site's How it works page shows as it is. Plain British English, sentence-case
    headings, colons rather than dashes. Only the Markdown that src/lib/markdown.tsx renders: headings,
    paragraphs, bullet lists, tables, links, bold and code."""
    years = {}
    for c in json.load(open(os.path.join(OUT, 'countries.json'))).values():
        for iid, v in c['indicators'].items():
            y = re.search(r' \((\d{4})\)$', v['formatted'])
            if y:
                years.setdefault(iid, set()).add(int(y.group(1)))
    vdem_years = year_span(VDEM_YEAR - 2, VDEM_YEAR)
    lines = ['# Data sources', '',
             'This list is made by the same build as the figures, so the two always match.', '',
             '## Countries ranked', '',
             f'{n_ranked} countries are ranked. A country needs at least {MIN_INDICATORS} of the {len(inds)} indicators '
             f'to be ranked. Figures from before {MIN_YEAR} are left out, and nothing is imputed: a country a source '
             'does not cover has no value for it.', '',
             'For Palestine, figures from before the war that began on 7 October 2023 are left out too, because they '
             'don’t describe life there now. Most figures are published by year, so every figure for 2023 or earlier '
             'counts as missing.', '',
             'Palestine’s broadband speed leaves out tests from Israeli settlements, outposts and settler farms in the '
             f'West Bank: every Speedtest tile within {SETTLEMENT_MARGIN_M} m of one of their built-up areas on '
             '[Peace Now’s map](https://peacenow.org.il/en/maps-and-gis-layers) (November 2024). It also leaves out '
             'every tile outside or straddling [OCHA’s boundary of the West Bank and Gaza]'
             '(https://data.humdata.org/dataset/cod-ab-pse), whose tests could come from Israel. A copy of OCHA’s '
             'boundary is kept with the site’s source code; Peace Now publishes no licence for its map, so we keep no '
             'copy of it, and download it from Peace Now whenever the figures are rebuilt.', '',
             'The figures count each place with the country that runs it, as Natural Earth’s de facto boundaries do. '
             'So Crimea’s people count with Russia in the climate scores, and its Speedtest results would count with '
             'Russia too (Ookla published none from Crimea for July to September 2026), although the map draws Crimea '
             'as part of Ukraine. Western Sahara and the Golan Heights count as the map draws them in the climate scores, and '
             'as Natural Earth’s de facto boundaries do in the broadband speeds.', '',
             '## Scoring each indicator', '',
             'Each indicator is rescaled to a score from 0 to 100 between two goalposts, set at the 2.5th and 97.5th '
             'percentiles of the countries’ values (on a log scale for skewed figures such as income), and turned '
             'round where a lower value is better. A value beyond a goalpost scores 0 or 100. A country’s rank on an '
             f'indicator is its rank among the {n_ranked} countries ranked here that the publisher covers, worked out '
             'from its value, so values beyond the goalposts still rank in order. It is not the publisher’s own rank, '
             'which counts every country and territory the publisher covers, ranked here or not; where the publisher’s '
             'file gives its own rank (RSF’s World Press Freedom Index, Transparency International’s Corruption '
             'Perceptions Index and IEP’s Global Peace Index), a country’s page shows that too. A dimension’s score is the average of the indicator scores a country has in it; if the '
             'country has fewer than half of them, the dimension is n/a and the overall score is the average of the '
             'other dimensions.', '',
             'Where the publisher of a modelled figure gives its uncertainty interval (WHO for road deaths, healthy '
             'life expectancy and air pollution; UN IGME, through WHO, for under-five mortality), a country’s page shows '
             'it under the figure as the likely range. It is not used in the scores.', '',
             'The median income or consumption is each country’s newest national household survey in the World Bank’s '
             f'[Poverty and Inequality Platform](https://pip.worldbank.org/) (release {PIP["_version"]}, '
             '2021 purchasing-power parities; Argentina’s survey covers towns and cities only). Some surveys measure '
             'income and others consumption, and each figure says which. Where a survey gives both for the same year, the '
             'welfare type is the one the World Bank’s Gini in WDI uses, so the two indicators rest on the same survey.', '',
             f'V-Dem’s freedom-of-religion score is averaged over its last three years ({vdem_years}), because it '
             'rests on a single question rated by a handful of experts per country and moves a lot from year to '
             'year. It is the only averaged value.', '',
             'A copy of every publisher’s file, as downloaded, is kept with the site’s source code, so anyone can '
             'rebuild the figures and check them. The exceptions are the grids and tiles the climate and broadband '
             'figures are worked out from, which are too large, and Peace Now’s map; the rebuild downloads those '
             'again from their publishers.', '',
             '## Weather and climate', '',
             'The three weather and climate indicators are worked out for this site, from climate averages for 1991 '
             'to 2020, where people live:', '',
             '- The climate: monthly averages on a grid of 2.5 minutes of arc (about 4.6 km at the equator) from '
             '[WorldClim 2.1](https://www.worldclim.org/data/worldclim21.html) for 1970 to 2000, brought to 1991 to '
             '2020 by the change between the two periods in [CRU TS 4.09](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/) '
             '(Climatic Research Unit, University of East Anglia, and the Met Office). Days with rain are CRU TS’s own 1991 to 2020 averages. Sunlight and wind '
             'are WorldClim’s 1970 to 2000 averages, which CRU TS doesn’t cover in the same form.',
             '- The people: the [GHS-POP](https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php) grid of '
             'population in 2020 (European Commission, Joint Research Centre), about 1 km across, each square counted '
             'in the country whose outline holds it: Natural Earth’s de facto outlines, so Crimea counts with Russia, '
             'with Western Sahara and the Golan Heights as the map draws them.',
             '- Each place on the climate grid is scored month by month, its 12 monthly scores are averaged, and a '
             'country’s score is the average over its places, weighted by the people living in each. So a country of '
             'hot coasts and cool highlands scores as its people find it, not as an average climate that nobody '
             'lives in.', '',
             'Each month scores from 0 to 100 on each indicator, higher being more pleasant:', '',
             f'- **Heat and humidity**: the afternoon heat stress, as the Australian Bureau of Meteorology’s simplified '
             'wet-bulb globe temperature: 0.567 × the average daily high (°C) + 0.393 × the vapour pressure (hPa) + '
             f'3.94. A month scores 100 at {cs.HEAT_OK:g} or less and 0 at {cs.HEAT_WORST:g} or more, evenly between.',
             f'- **Cold and dark**: 100, less {cs.COLD_PER_DEG:g} points for each degree the average high is below '
             f'{cs.COLD_DAY_OK:g}°C (with wind chill when it is 10°C or less), less {cs.NIGHT_PER_DEG:g} points for '
             f'each degree the average low is below {cs.NIGHT_OK:g}°C, and less up to {cs.DARK_MAX:g} points as the '
             f'sunlight falls from {cs.DARK_OK:g} to {cs.DARK_WORST:g} kWh per square metre a day; never below 0.',
             f'- **Rain**: 100, less up to {cs.RAIN_DAYS_MAX:g} points as the days with rain rise from '
             f'{cs.RAIN_DAYS_OK:g} to {cs.RAIN_DAYS_WORST:g} in the month, and up to {cs.RAIN_MM_MAX:g} points as '
             f'the rainfall rises from {cs.RAIN_MM_OK:g} to {cs.RAIN_MM_WORST:g} mm.', '',
             'The three scores are then rescaled between goalposts like any other indicator. A place has no climate '
             f'scores if fewer than {cs.MIN_COVERAGE * 100:g}% or more than {cs.MAX_COVERAGE * 100:g}% of the people '
             'its population figure (GeoNames) counts are on the population grid, or if climate values are missing for more than 5% of '
             'them. `scripts/climate_score.py` holds the formulas and `scripts/derive_climate.py` the rest.', '',
             '## The indicators', '',
             'Grouped by dimension. “Lower is better” marks an indicator turned round for scoring. The goalposts are '
             'the values that score 0 and 100, in the publisher’s units.', '']
    for c in cats:
        lines += [f"### {c['name']}", '',
                  '| Indicator | Publisher | Data years | Countries | Lower is better | Goalposts (score 0 to 100) |',
                  '|---|---|---|---|---|---|']
        for d in inds:
            if d['category'] != c['id']:
                continue
            ys = sorted(years.get(d['id'], []))
            yr = CLIMATE_YEARS if d['category'] == 'climate' else (year_span(ys[0], ys[-1]) if ys else '')
            gp = d['goalposts'] if not d['inverted'] else d['goalposts'][::-1]
            num = lambda v: f'{v:g}'.replace('-', '\u2212')  # a true minus sign in page text, as in the units
            lines.append(f"| [{d['name']}]({d['sourceUrl']}) | {d['source']} | {yr} | {d['coverage']} | "
                         f"{'yes' if d['inverted'] else ''} | {num(gp[0])} to {num(gp[1])} {d['unit']} |")
        lines.append('')
    lines += ['## Credits and licences for the derived figures', '',
              'The climate, broadband and boundary data behind the figures this site works out for itself are used '
              'under these terms. Each indicator’s other figures are its publisher’s, under the publisher’s terms.', '',
              '- Climate: WorldClim 2.1, Fick, S.E. and R.J. Hijmans, 2017. WorldClim 2: new 1km spatial resolution '
              'climate surfaces for global land areas. International Journal of Climatology 37 (12): 4302-4315. '
              '[WorldClim’s licence](https://www.worldclim.org/about.html): “The data are freely available for '
              'academic use and other non-commercial use. Redistribution or commercial use is not allowed without '
              'prior permission.” No copy of its grids is kept here.',
              '- Climate: Climatic Research Unit (University of East Anglia) and Met Office. CRU TS 4.09, under the '
              '[Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). '
              'University of East Anglia Climatic Research Unit; Harris, I.C.; Jones, P.D.; Osborn, T. (2025): '
              'CRU TS4.09: Climatic Research Unit (CRU) Time-Series (TS) version 4.09 of high-resolution gridded data '
              'of month-by-month variation in climate (Jan. 1901- Dec. 2024). NERC EDS Centre for Environmental Data '
              'Analysis, 6 December 2026. [Catalogue record](https://catalogue.ceda.ac.uk/uuid/9cf07e92afaa405da4f40b6733f362d3).',
              '- Population: Schiavina, Marcello; Freire, Sergio; Alessandra Carioli; MacManus, Kytt (2023): GHS-POP '
              'R2023A - GHS population grid multitemporal (1975-2030). European Commission, Joint Research Centre '
              '(JRC) [Dataset] [doi:10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE]'
              '(https://doi.org/10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE). © European Union, 2023; reuse is '
              'authorised, provided the source is acknowledged (Commission Decision 2011/833/EU). The grid was '
              'summed into the climate grid’s squares and each country’s people.',
              '- Reference populations: [GeoNames](https://www.geonames.org/), under the [Creative Commons '
              'Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/); only its country populations '
              'are used, to check the population grid.',
              '- Broadband: Speedtest® by Ookla® Global Fixed and Mobile Network Performance Maps was accessed on '
              '5 December 2026 from [AWS](https://aws.amazon.com/marketplace/pp/prodview-breawk6ljkovm#resources). Based on Where '
              'Lives Stand’s analysis of Speedtest® by Ookla® Global Fixed and Mobile Network Performance Maps for '
              'July to September 2026 (Q3 2026). Ookla trademarks used under license and reprinted with permission. '
              'Ookla’s open data is under the [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 '
              'licence](https://creativecommons.org/licenses/by-nc-sa/4.0/) (CC BY-NC-SA 4.0), so the broadband '
              'speeds this site works out from it (the figures on the site, and the copy kept with its source code) are '
              'under the same licence: they may be reused only for non-commercial purposes, with this credit, and '
              'shared on the same terms.',
              '- Israeli settlements: Peace Now ([www.peacenow.org.il](https://peacenow.org.il/en/maps-and-gis-layers)), '
              'its GIS layers of November 2024. Peace Now publishes no licence for them, so no copy is kept here.',
              '- The boundary of the West Bank and Gaza: OCHA, from the Palestinian Ministry of Planning, State of '
              'Palestine - Subnational Administrative Boundaries ([COD-AB](https://data.humdata.org/dataset/cod-ab-pse)), '
              'under the [Creative Commons Attribution for Intergovernmental Organisations 3.0 '
              'licence](https://creativecommons.org/licenses/by/3.0/igo/legalcode) (CC BY-IGO). The copy kept with '
              'the site’s source code is OCHA’s outline of the whole territory (admin level 0), unchanged. OCHA has not endorsed this site or its use of the boundary.',
              '- Country outlines: Made with Natural Earth. Free vector and raster map data @ '
              '[naturalearthdata.com](https://www.naturalearthdata.com/). Natural Earth is in the public domain.', '']
    lines += ['## Context, not scored', '',
              '- Behind the rankings compares GDP per head, actual individual consumption per head and the Human '
              'Development Index for the 45 countries in the OECD’s table “Annual GDP and consumption per capita, US $, '
              'current prices, current PPPs” for 2023 '
              '([OECD Data Explorer](https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_NAMAIN10%40DF_TABLE1_EXPENDITURE_HCPC&df[ag]=OECD.SDD.NAD)), '
              'used under the OECD’s terms, which allow any use with credit to the OECD. The HDI is UNDP’s, from the '
              'Human Development Report 2025 file already used for the education index.', '']
    lines += ['## Considered and left out', '',
              '- Actual individual consumption per head was left out of the scores, because the OECD and Eurostat publish '
              'it for only about 45 countries; Behind the rankings shows it as context.',
              '- The Global Terrorism Index (IEP) was left out because terrorism is already one of the 23 indicators '
              'in the Global Peace Index, and more than half of countries score exactly 0.',
              '- The International Property Rights Index was left out because it is published by an advocacy group '
              'and largely repeats the World Bank’s rule-of-law measure.',
              '- The ITUC Global Rights Index was left out because its website was offline when this dataset was '
              'built. The ILO’s SDG indicator 8.8.2 was also left out, because the ILO says it “is not intended as '
              'a tool to compare compliance among ILO member States”.',
              '- Wind on its own was left out of the weather and climate indicators: it counts only as wind chill on a '
              'cold day, since a breeze is welcome in the heat, and monthly averages can’t tell a steady sea breeze '
              'from a few gales.',
              '- TerraClimate’s 1991 to 2020 climate averages, on the same grid, would have needed no adjustment, but '
              'its servers couldn’t be reached when the climate indicators were built, so WorldClim’s were adjusted '
              'with CRU TS instead.',
              '- Housing affordability, access to public transport and the KidsRights Index were left out because no '
              'source covers most countries.',
              '- Taiwan, Kosovo, Macao, Monaco, Liechtenstein and other small places are shown, with every figure '
              'that covers them, but not ranked: the UN-system sources (the World Bank, WHO and UNDP) report them in '
              'part or not at all, which leaves them short of the minimum number of indicators.', '']
    open(os.path.join(ROOT, 'SOURCES.md'), 'w').write('\n'.join(lines))

if __name__ == '__main__':
    main()
