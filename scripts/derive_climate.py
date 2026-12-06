"""The weather and climate dimension's three indicators for each country, scored where people live
(docs/DECISIONS.md, decision 33).

1. Climate, 1991 to 2020: WorldClim 2.1's monthly normals for 1970 to 2000 at 2.5 arc-minutes (about 4.6 km),
   moved to 1991 to 2020 by the change CRU TS 4.09 recorded between the two periods, month by month (the "change
   factor" method, which WorldClim uses for its own monthly series): plus the change in average high, low and
   vapour pressure, times the ratio of rainfall. Days with rain are CRU TS's own 1991 to 2020 average. Solar
   radiation and wind are WorldClim's 1970 to 2000 normals, which CRU TS does not cover.
2. Where people live: GHS-POP 2020 (the European Commission's Global Human Settlement Layer) at 30 arc-seconds
   (about 1 km), each cell assigned to the Natural Earth country that holds its centre (de facto, so Crimea counts with
   Russia, which runs it; Western Sahara and the Golan Heights drawn as on the site's map), and summed into the 2.5-minute
   climate cells. A climate cell on a border is split between countries by its 1 km cells, so nobody is counted twice.
3. Scores: each climate cell is scored month by month (scripts/climate_score.py), and a country's score on each
   indicator is the average over its cells, weighted by the people in them.

Guard rails: a country's population on the grid is checked against GeoNames' reference population. Under half of it,
or over one and a half times it, the country has no climate scores; over one and a half times in a country of a
million people or more, the build stops (climate_score.coverage_ok). A climate
cell is counted once per country (climate_score.assert_no_duplicates), and the people assigned to countries can't
exceed the grid's total.

Usage: python3 scripts/derive_climate.py <raw dir> <out json> [<cache .npz>]
  <raw dir> holds worldclim25/wc2.1_2.5m_<var>_<mm>.tif, cru/cru_ts4.09.<decade>.<var>.dat.nc.gz,
  ghs/GHS_POP_E2020_GLOBE_R2023A_4326_30ss_V1_0.tif, ne/ne_10m_admin_0_countries.shp,
  ne/ne_10m_admin_0_countries_gbr.shp (the UK point of view, for Western Sahara and the Golan Heights) and
  countryInfo.txt.
"""
import gzip, json, os, shutil, sys, tempfile
import numpy as np, rasterio, geopandas as gpd
from rasterio import features
from rasterio.windows import Window

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import climate_score as cs

BASE, NOW = (1970, 2000), (1991, 2020)
CRU_DECADES = ['1961.1970', '1971.1980', '1981.1990', '1991.2000', '2001.2010', '2011.2020']
RES = 2.5 / 60  # the climate grid, degrees
NX, NY = 8640, 4320
# Natural Earth draws some places apart that the site counts with a country (docs/DECISIONS.md, decision 16)
COUNTED_WITH = {'SOL': 'SOM', 'CYN': 'CYP', 'KOS': 'XKX'}
# and two boundaries drawn as in its point of view for the UK, as on the site's map: whole place, from the UK view: the
# country it is cut from in the de facto view (the Golan Heights are cut from Israel in countries()). Crimea is not
# among them: the map draws it as part of Ukraine, but the figures count it with Russia, which runs it (decision 34).
UK_VIEW = {'ESH': 'MAR'}
UK_VIEW_A3 = {'ESH': 'SAH'}
STRIP = 1080  # rows of the population grid read at a time
COAST_MARGIN = 0.02  # degrees (about 2 km): how far off a country's outline its people are still counted as its own
RAIN_RATIO = (0.5, 2.0)  # the CRU rainfall ratio is kept within this range, against small dry-season totals
RAIN_OFFSET_MM = 10.0    # added to both periods' rainfall before the ratio, for the same reason


def countries(raw):
    """Natural Earth's de facto countries, so Crimea is part of Russia, which runs it (decision 34), but with two of the
    boundaries the site's map draws as in Natural Earth's point of view for the United Kingdom (decision 16): Western
    Sahara is one area apart from Morocco, and the Golan Heights are apart from Israel, an area of their own (GOLAN)
    that is not ranked."""
    ne = gpd.read_file(f'{raw}/ne/ne_10m_admin_0_countries.shp')[['ISO_A3', 'ADM0_A3', 'geometry']]
    ne['iso'] = ne['ISO_A3'].where(ne['ISO_A3'] != '-99', ne['ADM0_A3'])
    ne['iso'] = ne['ADM0_A3'].map(COUNTED_WITH).fillna(ne['iso'])
    ne = ne.dissolve('iso').reset_index()[['iso', 'geometry']]
    gbr = gpd.read_file(f'{raw}/ne/ne_10m_admin_0_countries_gbr.shp')
    uk = lambda a3: gbr.loc[gbr['ADM0_A3'] == a3, 'geometry'].union_all().buffer(0)
    geom = dict(zip(ne['iso'], ne.geometry))
    for whole, cut_from in UK_VIEW.items():
        g = uk(UK_VIEW_A3.get(whole, whole))
        geom[cut_from] = geom[cut_from].difference(g)
        geom[whole] = g
    golan = geom['ISR'].difference(uk('ISR').buffer(0.001))
    golan = gpd.GeoSeries([golan]).explode().pipe(lambda s: s[s.area > 0.01]).union_all()  # not slivers along the line
    geom['ISR'], geom['GOLAN'] = geom['ISR'].difference(golan), golan
    ne = gpd.GeoDataFrame({'iso': list(geom)}, geometry=list(geom.values()), crs=ne.crs)
    ne['id'] = np.arange(1, len(ne) + 1, dtype=np.uint16)
    return ne


def population_by_cell(raw, ne):
    """{(climate cell, country id): people}, as arrays, from the 1 km grid; and the grid's total and unassigned people."""
    keys, vals = [], []
    total = unassigned = 0.0
    shapes = list(zip(ne.geometry, ne.id))
    margin = ne.geometry.buffer(COAST_MARGIN).values  # degrees; see below
    bounds = ne.geometry.bounds.values
    with rasterio.open(f'{raw}/ghs/GHS_POP_E2020_GLOBE_R2023A_4326_30ss_V1_0.tif') as ds:
        tr, H, W = ds.transform, ds.height, ds.width
        lon = tr.c + (np.arange(W) + 0.5) * tr.a
        ccol = np.clip(np.floor((lon + 180) / RES).astype(np.int64), 0, NX - 1)
        inside = (lon > -180) & (lon < 180)  # the grid has a column beyond the antimeridian at each edge
        for r0 in range(0, H, STRIP):
            h = min(STRIP, H - r0)
            pop = ds.read(1, window=Window(0, r0, W, h)).astype(np.float64)
            pop[~np.isfinite(pop) | (pop < 0)] = 0
            pop[:, ~inside] = 0
            if ds.nodata is not None:
                pop[pop == ds.nodata] = 0
            if not pop.any():
                continue
            wt = rasterio.windows.transform(Window(0, r0, W, h), tr)
            top, bottom = wt.f, wt.f + h * wt.e
            sel = [s for s, b in zip(shapes, bounds) if b[1] <= top and b[3] >= bottom]
            cid = np.zeros((h, W), np.uint16)
            if sel:
                # A cell goes to the country that holds its centre. People in cells whose centre is just off a coast
                # (atolls, small islands, the edge of a coastal city) go to a country whose outline touches the cell,
                # or failing that one within COAST_MARGIN of it. Each cell still goes to one country only.
                cid = features.rasterize(sel, out_shape=(h, W), transform=wt, fill=0, dtype='uint16')
                if ((cid == 0) & (pop > 0)).any():
                    touch = features.rasterize(sel, out_shape=(h, W), transform=wt, fill=0, dtype='uint16', all_touched=True)
                    cid = np.where(cid == 0, touch, cid)
                if ((cid == 0) & (pop > 0)).any():
                    near = features.rasterize([(g, i) for g, i in zip(margin, ne.id) if g.bounds[1] <= top and g.bounds[3] >= bottom],
                                              out_shape=(h, W), transform=wt, fill=0, dtype='uint16', all_touched=True)
                    cid = np.where(cid == 0, near, cid)
            lat = wt.f + (np.arange(h) + 0.5) * wt.e
            crow = np.clip(np.floor((90 - lat) / RES).astype(np.int64), 0, NY - 1)
            total += pop.sum()
            unassigned += pop[cid == 0].sum()
            rr, cc = np.nonzero((pop > 0) & (cid > 0))
            k = (crow[rr] * NX + ccol[cc]) * 1000 + cid[rr, cc]
            u, inv = np.unique(k, return_inverse=True)
            keys.append(u); vals.append(np.bincount(inv, weights=pop[rr, cc]))
    k = np.concatenate(keys); v = np.concatenate(vals)
    u, inv = np.unique(k, return_inverse=True)
    return u // 1000, (u % 1000).astype(np.int64), np.bincount(inv, weights=v), total, unassigned


def sample_nearest(grid, rows, cols, radius=15):
    """Grid values at the cells, or the nearest cell with a value within `radius` cells (coasts and small islands that
    the climate grid treats as sea). NaN if there is none."""
    out = grid[rows, cols].astype(np.float64)
    for i in np.nonzero(~np.isfinite(out))[0]:
        r, c = rows[i], cols[i]
        r0, r1 = max(r - radius, 0), min(r + radius + 1, grid.shape[0])
        cidx = np.arange(c - radius, c + radius + 1) % grid.shape[1]
        win = grid[r0:r1][:, cidx]
        ok = np.isfinite(win)
        if ok.any():
            yy, xx = np.nonzero(ok)
            d = (yy + r0 - r) ** 2 + (xx - radius) ** 2
            j = np.argmin(d)
            out[i] = win[yy[j], xx[j]]
    return out


def worldclim(raw, var, rows, cols):
    out = np.empty((len(rows), 12))
    for m in range(12):
        with rasterio.open(f'{raw}/worldclim25/wc2.1_2.5m_{var}_{m + 1:02d}.tif') as ds:
            g = ds.read(1).astype(np.float32)
            g[(g < -1e30) | (g == ds.nodata)] = np.nan
        out[:, m] = sample_nearest(g, rows, cols)
    return out


def cru_monthly_means(raw, var, period, tmp):
    """CRU TS 4.09's monthly means of `var` over the years `period` (inclusive), 12 × 360 × 720, NaN over the sea."""
    acc = np.zeros((12, 360, 720)); n = np.zeros((12, 360, 720))
    for dec in CRU_DECADES:
        y0, y1 = int(dec[:4]), int(dec[5:])
        years = [y for y in range(y0, y1 + 1) if period[0] <= y <= period[1]]
        if not years:
            continue
        nc = os.path.join(tmp, f'{var}.{dec}.nc')
        if not os.path.exists(nc):
            with gzip.open(f'{raw}/cru/cru_ts4.09.{dec}.{var}.dat.nc.gz') as f, open(nc, 'wb') as o:
                shutil.copyfileobj(f, o)
        with rasterio.open(f'netcdf:{nc}:{var}') as ds:
            for y in years:
                for m in range(12):
                    a = ds.read((y - y0) * 12 + m + 1).astype(np.float64)
                    ok = np.abs(a) < 1e30
                    acc[m][ok] += a[ok]; n[m][ok] += 1
    with np.errstate(invalid='ignore'):
        return np.where(n > 0, acc / np.maximum(n, 1), np.nan)


def fill_sea(a, steps=400):
    """Extends a coarse land field over the sea, one cell at a time, by the mean of its land neighbours, so that a
    coastal or island cell of the fine grid always has a value to interpolate."""
    a = a.copy()
    for _ in range(steps):
        miss = ~np.isfinite(a)
        if not miss.any():
            break
        s = np.zeros_like(a); n = np.zeros_like(a)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                sh = np.roll(np.roll(a, dy, axis=-2), dx, axis=-1)
                ok = np.isfinite(sh)
                s[ok] += sh[ok]; n[ok] += 1
        a = np.where(miss & (n > 0), s / np.maximum(n, 1), a)
    return a


def bilinear(field, lat, lon):
    """Bilinear interpolation of a 0.5° CRU field (…, 360, 720, north up) at points; returns (points, …)."""
    fy = (89.75 - lat) / 0.5; fx = (lon + 179.75) / 0.5
    y0 = np.clip(np.floor(fy).astype(int), 0, 358); x0 = np.floor(fx).astype(int)
    wy = np.clip(fy - y0, 0, 1); wx = fx - x0
    x0 %= 720; x1 = (x0 + 1) % 720
    f = np.moveaxis(field, (-2, -1), (0, 1))
    v = (f[y0, x0].T * (1 - wy) * (1 - wx) + f[y0, x1].T * (1 - wy) * wx
         + f[y0 + 1, x0].T * wy * (1 - wx) + f[y0 + 1, x1].T * wy * wx)
    return v.T


def reference_population(raw):
    ref = {}
    for line in open(f'{raw}/countryInfo.txt', encoding='utf-8'):
        if line.startswith('#'):
            continue
        p = line.rstrip('\n').split('\t')
        ref[{'XK': 'XKX'}.get(p[0], p[1])] = int(p[7] or 0)
    return ref


def climate_at_cells(raw):
    """The populated climate cells: their people by country, and their monthly normals for 1991 to 2020."""
    ne = countries(raw)
    cell, cid, pop, total, unassigned = population_by_cell(raw, ne)
    cs.assert_no_duplicates(np.stack([cell, cid], axis=1))
    assert pop.sum() <= total * (1 + 1e-9), 'more people assigned to countries than the grid holds'
    print(f'population grid: {total / 1e9:.3f} bn people, {unassigned / total:.2%} outside every country outline')
    ucell, inv = np.unique(cell, return_inverse=True)
    rows, cols = ucell // NX, ucell % NX
    lat = 90 - (rows + 0.5) * RES; lon = -180 + (cols + 0.5) * RES
    print(f'{len(ucell)} populated climate cells')

    wc = {v: worldclim(raw, v, rows, cols) for v in ('tmax', 'tmin', 'vapr', 'prec', 'srad', 'wind')}
    with tempfile.TemporaryDirectory() as tmp:
        base = {v: cru_monthly_means(raw, v, BASE, tmp) for v in ('tmx', 'tmn', 'vap', 'pre')}
        now = {v: cru_monthly_means(raw, v, NOW, tmp) for v in ('tmx', 'tmn', 'vap', 'pre', 'wet')}
    d = {v: bilinear(fill_sea(now[v] - base[v]), lat, lon) for v in ('tmx', 'tmn', 'vap')}
    ratio = np.clip((now['pre'] + RAIN_OFFSET_MM) / (base['pre'] + RAIN_OFFSET_MM), *RAIN_RATIO)
    d['pre'] = bilinear(fill_sea(ratio), lat, lon)
    wet = bilinear(fill_sea(now['wet']), lat, lon)

    days = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
    m = {
        'tmax': wc['tmax'] + d['tmx'],
        'tmin': wc['tmin'] + d['tmn'],
        'vap': np.maximum(wc['vapr'] * 10 + d['vap'], 0.1),   # WorldClim gives kPa, CRU hPa
        'pre': wc['prec'] * d['pre'],
        'wet': np.clip(wet, 0, days),
        'srad': wc['srad'] / 3600,                             # kJ/m²/day to kWh/m²/day
        'wind': wc['wind'],
    }
    meta = {'gridPeople': total, 'outsideCountryOutlines': unassigned, 'populatedCells': len(ucell)}
    return dict(cell=cell, cid=cid, pop=pop, inv=inv, ucell=ucell, iso=np.array(ne.iso), ids=np.array(ne.id, dtype=int),
                **{f'm_{k}': v for k, v in m.items()}, **{f'meta_{k}': v for k, v in meta.items()})


def main():
    raw, out_path = sys.argv[1], sys.argv[2]
    cache = sys.argv[3] if len(sys.argv) > 3 else None  # optional: keeps the cells between runs while tuning
    if cache and os.path.exists(cache):
        c = dict(np.load(cache, allow_pickle=True))
    else:
        c = climate_at_cells(raw)
        if cache:
            np.savez(cache, **c)
    cell, cid, pop, inv = c['cell'], c['cid'], c['pop'], c['inv']
    m = {k[2:]: c[k] for k in c if k.startswith('m_')}
    total, unassigned = float(c['meta_gridPeople']), float(c['meta_outsideCountryOutlines'])
    ok = np.all([np.isfinite(a).all(axis=1) for a in m.values()], axis=0)
    print(f'{(~ok).sum()} populated cells without climate values ({pop[~ok[inv]].sum() / pop.sum():.4%} of people)')
    monthly = cs.monthly_scores(m)
    month_avg = {k: v.mean(axis=1) for k, v in monthly.items()}
    sw = cs.swbgt(m['tmax'], m['vap'])
    per_cell = {
        **month_avg,
        'meanTemp': ((m['tmax'] + m['tmin']) / 2).mean(axis=1),
        'hottestMonthHigh': m['tmax'].max(axis=1),
        'coldestMonthLow': m['tmin'].min(axis=1),
        'annualPrecip': m['pre'].sum(axis=1),
        'rainDays': m['wet'].sum(axis=1),
        'peakSwbgt': sw.max(axis=1),
        'solarKwh': m['srad'].mean(axis=1),
    }
    ref = reference_population(raw)
    res, problems = {}, []
    iso_of = dict(zip(c['ids'].tolist(), c['iso'].tolist()))
    for i, iso in iso_of.items():
        sel = (cid == i) & ok[inv]
        mapped = float(pop[cid == i].sum())
        if mapped <= 0:
            continue
        w = pop[sel]; ci = inv[sel]
        covered = float(w.sum())
        r = ref.get(iso)
        entry = {'popMapped': round(mapped), 'popCovered': round(covered), 'popReference': r,
                 'nCells': int(sel.sum())}
        try:
            enough = cs.coverage_ok(mapped, r)
        except ValueError as e:
            problems.append(f'{iso}: {e} ({mapped:,.0f} on the grid, reference {r:,})')
            continue
        if not enough or covered < 0.95 * mapped or covered < 1000:
            entry['excluded'] = ('the population on the grid is too far from the reference' if not enough else
                                 'too little of the population has climate values' if covered >= 1000 else 'too few people')
            res[iso] = entry
            continue
        wm = lambda a: float(cs.weighted_mean(a[ci], w))
        entry |= {k: round(wm(per_cell[k]), 1) for k in cs.INDICATORS}
        entry |= {'monthly': {k: [round(float(x), 1) for x in cs.weighted_mean(v[ci], w)] for k, v in monthly.items()}}
        entry |= {k: round(wm(per_cell[k]), 1) for k in ('meanTemp', 'hottestMonthHigh', 'coldestMonthLow', 'peakSwbgt')}
        entry |= {'annualPrecip': round(wm(per_cell['annualPrecip'])), 'rainDays': round(wm(per_cell['rainDays'])),
                  'solarKwh': round(wm(per_cell['solarKwh']), 2)}
        res[iso] = entry
    if problems:
        raise SystemExit('Population guard rail failed:\n  ' + '\n  '.join(problems))
    res['_meta'] = {
        'climate': 'WorldClim 2.1 normals 1970-2000 at 2.5 arc-minutes, moved to 1991-2020 by CRU TS 4.09',
        'population': 'GHS-POP R2023A, 2020, 30 arc-seconds',
        'gridPeople': round(total), 'outsideCountryOutlines': round(unassigned), 'populatedCells': int(c['meta_populatedCells']),
    }
    json.dump(res, open(out_path, 'w'), indent=0)
    print(len(res) - 1, 'places;', sum(1 for k, v in res.items() if k != '_meta' and 'excluded' in v), 'without scores')
    for c in ['GBR', 'ESP', 'SGP', 'ERI', 'YEM', 'ECU', 'AUS', 'LBY', 'NOR', 'IND']:
        r = res.get(c)
        print(c, r and {k: r.get(k) for k in cs.INDICATORS + ('hottestMonthHigh', 'coldestMonthLow', 'annualPrecip', 'rainDays', 'peakSwbgt')})


if __name__ == '__main__':
    main()
