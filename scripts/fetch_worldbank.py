"""Fetch the most recent non-empty value per country from the World Bank API (WDI = source 2, WGI = source 3).
Usage: fetch_worldbank.py <out.json>"""
import json, sys, urllib.request, time
OUT = sys.argv[1]
# (code, source) - source 2 = WDI, 3 = WGI
IND = {
 'SL.UEM.TOTL.ZS':2,'EG.ELC.ACCS.ZS':2,'SH.DYN.MORT':2,
 'NY.GDP.PCAP.PP.CD':2,'IT.NET.USER.ZS':2,'VC.IHR.PSRC.P5':2,'SH.STA.TRAF.P5':2,'EN.ATM.PM25.MC.M3':2,
 'SP.DYN.LE00.IN':2,'SI.POV.GINI':2,'SH.H2O.SMDW.ZS':2,'SH.H2O.BASW.ZS':2,'LP.LPI.OVRL.XQ':2,'LP.LPI.INFR.XQ':2,
 'IT.NET.BBND.P2':2,'SP.DYN.IMRT.IN':2,'SH.STA.SMSS.ZS':2,'SH.UHC.SRVS.CV.XD':2,'SH.STA.SUIC.P5':2,
 'GOV_WGI_RL.EST':3,'GOV_WGI_GE.EST':3,'GOV_WGI_CC.EST':3,'GOV_WGI_VA.EST':3,'GOV_WGI_PV.EST':3,'GOV_WGI_RQ.EST':3,
 'GOV_WGI_RL.SC':3,'GOV_WGI_GE.SC':3,'GOV_WGI_PV.SC':3,
}
# The WGI rows for places outside the World Bank's list of economies come with no country id, and some with another
# economy's ISO3 code: in September 2026 "Taiwan, China" came labelled SYR and "Netherlands Antilles" NLD, and so
# overwrote Syria's and the Netherlands' values. So a row's code is trusted only when the World Bank gives the row
# its own country id; a row without one is kept only if its name is listed here, and dropped otherwise.
UNLISTED = {'Taiwan, China': 'TWN'}


def code_of(r):
    if r['country']['id']:
        return r['countryiso3code'] or r['country']['id']
    return UNLISTED.get(r['country']['value'])


res = {}
for code, src in IND.items():
    url = f'https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&per_page=20000&mrnev=1&source={src}'
    for attempt in range(4):
        try:
            data = json.load(urllib.request.urlopen(url, timeout=600)); break
        except Exception as e:
            print('retry', code, e); time.sleep(3 * 2 ** attempt)
    else:
        raise SystemExit(f'{code}: the World Bank API did not answer')
    rows = data[1] if len(data) > 1 and data[1] else []
    values = {}
    for r in rows:
        if r['value'] is None:
            continue
        k = code_of(r)
        if k is None:
            print(f"  {code}: dropped {r['country']['value']!r} (no World Bank country id)")
            continue
        if k in values:
            raise SystemExit(f"{code}: two rows for {k} ({r['country']['value']!r} and an earlier one)")
        values[k] = {'v': r['value'], 'y': r['date']}
    res[code] = {'name': rows[0]['indicator']['value'] if rows else None, 'values': values}
    print(code, src, len(values), res[code]['name'])
json.dump(res, open(OUT, 'w'))
