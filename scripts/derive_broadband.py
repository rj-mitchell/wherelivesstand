"""Country fixed-broadband download speed from Ookla Open Data (tile level),
aggregated as the test-weighted mean of tile average download speed (Ookla's documented method).

Each tile goes to the country whose Natural Earth polygon holds its centre. Palestine alone is treated more
carefully (docs/DECISIONS.md, decision 32), because Natural Earth's coarse line and Israeli settlements put tests
from Israeli networks into its figure:
  - its tiles must also lie inside OCHA's boundary of the West Bank and Gaza (COD-AB, from the Palestinian Ministry
    of Planning), and a tile that straddles that boundary is left out, since its tests could come from either side;
  - a tile within SETTLEMENT_MARGIN_M of the built-up area of an Israeli settlement, outpost, settler farm or
    settlement industrial area (Peace Now's map, November 2024, with its East Jerusalem settlements) is left out.
Every other country's figure is computed as before.

Usage: python3 scripts/derive_broadband.py <raw dir> <out json> [<sources dir>]
  <raw dir> holds ookla/2026q3_fixed.parquet, ne/ne_10m_admin_0_countries.shp and Peace Now's map,
  peacenow_settlements_2024.geojson, which scripts/fetch_sources.sh makes there: Peace Now publishes no licence for
  it, so no copy is kept in the repository (docs/DECISIONS.md, decision 34). <sources dir> (data/sources/ by default)
  holds OCHA's boundary, ocha_pse_admin0.geojson.
"""
import sys, json, os
import numpy as np, pandas as pd, geopandas as gpd, pyarrow.parquet as pq, shapely

RAW = sys.argv[1]; OUT = sys.argv[2]
SRC = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'sources')

# A tile is a zoom-16 square, about 520 m across at Palestine's latitude, and its tests can come from anywhere in it.
# A tile is left out if any part of it comes within this distance of a settlement's built-up area: the margin
# covers building since Peace Now's survey of November 2024 and the error in a phone's location. The result hardly
# depends on it (Q3 2026: 162.4 Mbps when only tiles touching a built-up area are left out, 161.7 at 250 m, 163.4 at
# 500 m, 161.5 at 1 km), while a wider margin starts to take in Palestinian towns next to settlements.
SETTLEMENT_MARGIN_M = 250
# Peace Now's map includes one planned settlement (E1) that is not built; nobody lives there yet.
SETTLEMENT_TYPES_LEFT_OUT = {'Planned'}
METRIC_CRS = 2039  # Israel Transverse Mercator, in metres


def tiles():
    t = pq.read_table(f'{RAW}/ookla/2026q3_fixed.parquet', columns=['tile', 'avg_d_kbps', 'tests', 'devices']).to_pandas()
    # Tile corners from the WKT polygons (small zoom-16 squares), parsed with a regular expression for speed
    xy = t['tile'].str.extract(r'POLYGON\(\(([-\d\.]+) ([-\d\.]+), ([-\d\.]+) ([-\d\.]+), ([-\d\.]+) ([-\d\.]+)').astype(float)
    t['x0'], t['y0'], t['x1'], t['y1'] = xy[0], xy[1], xy[4], xy[5]
    t['lon'] = (t.x0 + t.x1) / 2; t['lat'] = (t.y0 + t.y1) / 2
    return t.drop(columns='tile')


def mean_speed(d):
    return {'v': round(float((d.avg_d_kbps * d.tests).sum() / d.tests.sum() / 1000), 1), 'tests': int(d.tests.sum()), 'tiles': len(d)}


def palestine(d):
    """Palestine's tiles, from those whose centre is in Natural Earth's Palestine: the figure, the figure before
    this treatment, and what was left out."""
    sq = gpd.GeoSeries(shapely.box(d.x0, d.y0, d.x1, d.y1), index=d.index, crs=4326).to_crs(METRIC_CRS)
    cent = gpd.GeoSeries(gpd.points_from_xy(d.lon, d.lat), index=d.index, crs=4326)
    ocha = gpd.read_file(f'{SRC}/ocha_pse_admin0.geojson').to_crs(4326).union_all()
    inside = cent.within(ocha)
    straddles = sq.intersects(gpd.GeoSeries([ocha], crs=4326).to_crs(METRIC_CRS).boundary.iloc[0])
    s = gpd.read_file(f'{RAW}/peacenow_settlements_2024.geojson')
    s = s[~s['type'].isin(SETTLEMENT_TYPES_LEFT_OUT)].to_crs(METRIC_CRS)
    built = shapely.union_all(shapely.make_valid(s.geometry.values))
    near = sq.intersects(built.buffer(SETTLEMENT_MARGIN_M))
    keep = inside & ~straddles & ~near
    return mean_speed(d[keep]), {
        'before': mean_speed(d),
        'outsideOchaBoundary': mean_speed(d[~inside | straddles]),
        'nearSettlements': mean_speed(d[inside & ~straddles & near]),
        'settlementMarginM': SETTLEMENT_MARGIN_M,
    }


def main():
    t = tiles()
    print('tiles', len(t))
    pts = gpd.GeoDataFrame(t, geometry=gpd.points_from_xy(t.lon, t.lat), crs=4326)
    ne = gpd.read_file(f'{RAW}/ne/ne_10m_admin_0_countries.shp')[['ISO_A3', 'ADM0_A3', 'geometry']]
    ne['iso'] = ne['ISO_A3'].where(ne['ISO_A3'] != '-99', ne['ADM0_A3'])
    ne.loc[ne['ADM0_A3'] == 'KOS', 'iso'] = 'XKX'
    j = gpd.sjoin(pts, ne[['iso', 'geometry']], predicate='within', how='inner')
    res = {k: mean_speed(d) for k, d in j.groupby('iso')}
    res['PSE'], detail = palestine(j[j.iso == 'PSE'])
    res['PSE']['detail'] = detail
    json.dump(res, open(OUT, 'w'))
    print(len(res)); print({k: res[k] for k in ['GBR', 'USA', 'SGP', 'FRA', 'IND', 'NGA', 'ROU', 'ISR', 'PSE'] if k in res})


if __name__ == '__main__':
    main()
