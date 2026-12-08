"""Fetch the World Bank Poverty and Inequality Platform's survey figures (2021 PPP), for the median income or
consumption indicator (docs/DECISIONS.md, 44). Keeps the national rows (and Argentina's urban ones, the only survey
PIP has for it) from 2015 on, with the fields the build reads. Usage: fetch_pip.py <out.json>"""
import json, sys, time, urllib.request

OUT = sys.argv[1]
INFO = 'https://api.worldbank.org/pip/v1/pip-info'
FIELDS = ('country_code', 'country_name', 'reporting_year', 'reporting_level', 'welfare_type', 'survey_acronym',
          'survey_year', 'median', 'mean', 'gini')


def get(url):
    for attempt in range(4):
        try:
            return json.load(urllib.request.urlopen(url, timeout=600))
        except Exception as e:
            print('retry', url, e); time.sleep(3 * 2 ** attempt)
    raise SystemExit(f'{url}: the Poverty and Inequality Platform did not answer')


# The newest release in 2021 PPP, named so that a rebuild fetches the same figures
version = next(v for v in get(INFO)['available_data_versions'] if '_2021_' in v)
url = f'https://api.worldbank.org/pip/v1/pip?country=all&year=all&povline=3&ppp_version=2021&version={version}&format=json'
rows = [{f: r[f] for f in FIELDS} for r in get(url)
        if r['reporting_year'] >= 2015 and r['median'] is not None and r['reporting_level'] in ('national', 'urban')]
json.dump({'_source': url, '_licence': 'CC BY 4.0', '_version': version, 'rows': rows}, open(OUT, 'w'), indent=0)
print('PIP', version, len(rows), 'rows,', len({r['country_code'] for r in rows}), 'places')
