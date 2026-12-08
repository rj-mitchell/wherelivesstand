"""Fetch latest country values from the WHO Global Health Observatory OData API, with WHO's uncertainty interval
('lo' and 'hi') where it gives one (docs/DECISIONS.md, 45). Usage: fetch_who.py <out.json>"""
import json, sys, urllib.request
OUT = sys.argv[1]
# MDG_0000000007 is UN IGME's under-five mortality, which WHO publishes with IGME's uncertainty interval; the figure
# itself comes from the World Bank's WDI, and this only gives its interval (scripts/build_dataset.py)
codes = ['WHOSIS_000002','UHC_INDEX_REPORTED','RS_198','SDGPM25','WHOSIS_000001','MDG_0000000007']
res = {}
for c in codes:
    url = f"https://ghoapi.azureedge.net/api/{c}"
    rows = json.load(urllib.request.urlopen(url, timeout=180))['value']
    best = {}
    for r in rows:
        if r.get('SpatialDimType') != 'COUNTRY' or r.get('NumericValue') is None: continue
        if r.get('Dim1') not in (None, 'SEX_BTSX', 'RESIDENCEAREATYPE_TOTL'): continue
        if r.get('Dim3') not in (None, 'WEALTHQUINTILE_TOTL'): continue
        iso, y = r['SpatialDim'], r['TimeDim']
        if iso not in best or y > best[iso]['y']:
            best[iso] = {'v': r['NumericValue'], 'y': y}
            if r.get('Low') is not None and r.get('High') is not None:
                best[iso] |= {'lo': r['Low'], 'hi': r['High']}
    res[c] = best
    print(c, len(best), best.get('GBR'), sorted(set(b['y'] for b in best.values()))[-3:])
json.dump(res, open(OUT, 'w'))
