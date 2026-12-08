#!/usr/bin/env bash
# Re-download every source from its publisher and rebuild the snapshots in data/sources/.
# Then run:  python3 scripts/build_dataset.py
# Needs: curl, unzip, 7z (p7zip), pdftotext (poppler), python3 with pandas, python-calamine, pyreadr, pycountry,
#        rasterio (with netCDF), geopandas, pyarrow, numpy
#        (pip install pandas python-calamine pyreadr pycountry rasterio geopandas pyarrow numpy)
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=data/raw; OUT=data/sources
mkdir -p "$RAW/ne" "$RAW/ookla" "$OUT"
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
get() { curl -fsSL -A "$UA" --retry 3 -o "$1" "$2"; }

# APIs
python3 scripts/fetch_worldbank.py "$OUT/worldbank.json"
python3 scripts/fetch_pip.py "$OUT/pip.json"
python3 scripts/fetch_who.py "$OUT/who.json"

# Published files
get "$OUT/cpi2025.xlsx"   https://images.transparencycdn.org/images/CPI2025_Results.xlsx
get "$OUT/rsf2026.csv"    https://rsf.org/sites/default/files/import_classement/2026.csv
get "$OUT/hdr25.csv"      https://hdr.undp.org/sites/default/files/2025_HDR/HDR25_Composite_indices_complete_time_series.csv
get "$OUT/ocindex.xlsx"   https://ocindex.net/assets/downloads/global_oc_index.xlsx
get "$OUT/wps2025.xlsx"   https://giwps.georgetown.edu/wp-content/uploads/2025/10/WPS-Index-2025-Data.xlsx
get "$OUT/epi2026.xlsx"   https://epi.yale.edu/sites/default/files/2026-09/epi2026results2026-07-07.xlsx
get "$OUT/eci.csv"        "https://dataverse.harvard.edu/api/access/datafile/13439575?format=original"
get "$OUT/owid_lgbt-legal-equality-index.csv" "https://ourworldindata.org/grapher/lgbt-legal-equality-index.csv?v=1&csvType=full&useColumnShortNames=true"
get "$OUT/ilo_hours.csv"  "https://sdmx.ilo.org/rest/data/ILO,DF_HOW_TEMP_SEX_AGE_NB/.A..SEX_T.AGE_YTHADULT_YGE15?startPeriod=2015&format=csvfile"
# OECD: GDP and actual individual consumption per head, US$ at current PPPs, for Behind the rankings (decision 46).
# Context, not scored. 2023 is the newest year with every country the table covers, New Zealand included.
get "$OUT/oecd_gdp_aic_2023.csv" "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAMAIN10@DF_TABLE1_EXPENDITURE_HCPC/A....B1GQ_POP+P41_POP.......?startPeriod=2023&endPeriod=2023&format=csvfile"

get "$RAW/ndgain.zip" https://gain.nd.edu/assets/647440/ndgain_countryindex_2026.zip
unzip -o -q "$RAW/ndgain.zip" -d "$RAW/ndgain"
cp "$(find "$RAW/ndgain" -path '*gain/gain.csv' | head -1)" "$OUT/ndgain_gain.csv"

get "$RAW/wri_trend.csv" "https://data.humdata.org/dataset/1efb6ee7-051a-440f-a2cf-e652fecccf73/resource/3a2320fa-41b4-4dda-a847-3f397d865378/download/worldriskindex-trend.csv"
python3 -c "import pandas as pd; df=pd.read_csv('$RAW/wri_trend.csv'); df[df.Year==df.Year.max()].iloc[:,:9].to_csv('$OUT/worldriskindex_2026.csv',index=False)"

# Global Peace Index: IEP publishes country scores only in the report PDF
get "$RAW/gpi2026.pdf" https://www.visionofhumanity.org/wp-content/uploads/2026/06/Global-Peace-Index-2026-Report.pdf
pdftotext -layout "$RAW/gpi2026.pdf" "$RAW/gpi.txt"
sed -n 570,690p "$RAW/gpi.txt" > "$OUT/gpi2026_table_extract.txt"
python3 scripts/parse_gpi.py "$RAW/gpi.txt" "$OUT/gpi2026.json"

# V-Dem v16, from the V-Dem Institute's own R data package
[ -d "$RAW/vdemdata" ] || git clone --depth 1 --filter=blob:none --sparse https://github.com/vdeminstitute/vdemdata "$RAW/vdemdata"
git -C "$RAW/vdemdata" sparse-checkout set data
python3 - <<PY
import pyreadr
df = list(pyreadr.read_r('$RAW/vdemdata/data/vdem.RData').values())[0]
cols = ['country_name','country_text_id','year','v2x_libdem','v2xca_academ','v2clrelig','v2clrelig_osp','v2x_gencl',
        'v2x_freexp_altinf','v2x_rule','v2x_clphy','v2x_civlib','v2x_polyarchy','v2mecenefm','v2mecenefm_osp','v2cldiscm','v2cldiscw','v2clacfree']
# last three years: religious freedom is averaged over them (see build_dataset.py)
df[df.year >= df.year.max() - 2][[c for c in cols if c in df.columns]].to_csv('$OUT/vdem_v16_2023_2025.csv', index=False)
PY

# Climate (docs/DECISIONS.md, decision 33): WorldClim 2.1 normals at 2.5 arc-minutes, moved to 1991-2020 by CRU TS 4.09,
# scored where people live (GHS-POP 2020, 30 arc-seconds). About 3 GB of downloads; the derivation takes 15 minutes.
mkdir -p "$RAW/worldclim25" "$RAW/cru" "$RAW/ghs"
for v in tmax tmin prec srad vapr wind; do
  [ -f "$RAW/worldclim25/wc2.1_2.5m_${v}_01.tif" ] || { get "$RAW/worldclim25/$v.zip" "https://geodata.ucdavis.edu/climate/worldclim/2_1/base/wc2.1_2.5m_${v}.zip"; unzip -o -q "$RAW/worldclim25/$v.zip" -d "$RAW/worldclim25"; }
done
CRU=https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/cruts.2503051245.v4.09
for v in tmx tmn vap pre wet; do for d in 1961.1970 1971.1980 1981.1990 1991.2000 2001.2010 2011.2020; do
  [ -f "$RAW/cru/cru_ts4.09.$d.$v.dat.nc.gz" ] || get "$RAW/cru/cru_ts4.09.$d.$v.dat.nc.gz" "$CRU/$v/cru_ts4.09.$d.$v.dat.nc.gz"
done; done
GHS=GHS_POP_E2020_GLOBE_R2023A_4326_30ss_V1_0
[ -f "$RAW/ghs/$GHS.tif" ] || { get "$RAW/ghs/$GHS.zip" "https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_30ss/V1-0/$GHS.zip"; unzip -o -q "$RAW/ghs/$GHS.zip" -d "$RAW/ghs"; }
get "$RAW/countryInfo.txt" https://download.geonames.org/export/dump/countryInfo.txt
get "$RAW/ne/ne10.zip" https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip && unzip -o -q "$RAW/ne/ne10.zip" -d "$RAW/ne"
# and its point of view for the UK, for Crimea, Western Sahara and the Golan Heights as the map draws them (decision 16)
get "$RAW/ne/ne10_gbr.zip" https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries_gbr.zip && unzip -o -q "$RAW/ne/ne10_gbr.zip" -d "$RAW/ne"
python3 scripts/derive_climate.py "$RAW" "$OUT/climate.json"

# Palestine's broadband speed leaves out Israeli settlements (docs/DECISIONS.md, decision 32): OCHA's boundary of
# the West Bank and Gaza (COD-AB, CC BY-IGO, so a copy is kept in data/sources/) and Peace Now's GIS layers (an ArcGIS
# map package, a 7-Zip archive). Peace Now publishes no licence for its layers, so its map is not kept in the
# repository (decision 34): it is downloaded into data/raw/ for scripts/derive_broadband.py.
get "$RAW/pse_admin_boundaries.geojson.zip" https://data.humdata.org/dataset/2caf8373-816f-458c-9913-71bddb9cab7c/resource/ca372385-4c79-4378-abf1-cb506fb98023/download/pse_admin_boundaries.geojson.zip
unzip -o -q "$RAW/pse_admin_boundaries.geojson.zip" -d "$RAW/pse" && cp "$RAW/pse/pse_admin0.geojson" "$OUT/ocha_pse_admin0.geojson"
get "$RAW/Peace_Now_Layers.mpk" "https://www.arcgis.com/sharing/rest/content/items/e3848dc0a04c44cc9ad9f7db228cd3a3/data"
7z x -y -o"$RAW/peacenow" "$RAW/Peace_Now_Layers.mpk" > /dev/null
python3 - "$RAW/peacenow/commondata" "$RAW/peacenow_settlements_2024.geojson" <<'PY'
import sys, geopandas as gpd, pandas as pd
d, out = sys.argv[1], sys.argv[2]
a = gpd.read_file(f'{d}/settlements/Settlements_and_outposts_14112024.shp')
a = a.assign(name=a.NameEng.fillna(a.Name), type=a.Type, layer='Settlements_and_outposts_14112024')[['name', 'type', 'layer', 'geometry']]
b = gpd.read_file(f'{d}/general_layers_to_share/Settlements in East Jerusalem.shp')
b = b.assign(name=b.Name, type='Settlement in East Jerusalem', layer='Settlements in East Jerusalem')[['name', 'type', 'layer', 'geometry']]
g = gpd.GeoDataFrame(pd.concat([a, b], ignore_index=True), crs=a.crs).to_crs(4326)
g[g.geometry.notna() & ~g.geometry.is_empty].to_file(out, driver='GeoJSON', COORDINATE_PRECISION=6)
PY

# Broadband: Ookla Open Data fixed tiles (Q3 2026, CC BY-NC-SA 4.0) joined to Natural Earth country polygons
get "$RAW/ookla/2026q3_fixed.parquet" "https://ookla-open-data.s3.amazonaws.com/parquet/performance/type=fixed/year=2026/quarter=3/2026-07-01_performance_fixed_tiles.parquet"
python3 scripts/derive_broadband.py "$RAW" "$OUT/ookla_fixed.json"

echo "Sources refreshed in $OUT. Now run: python3 scripts/build_dataset.py"
