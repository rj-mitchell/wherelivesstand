"""How the weather and climate dimension scores a place's climate (docs/DECISIONS.md, decision 33).

Pure functions of monthly climate normals, with no file handling, so that scripts/derive_climate.py and the tests
(test/climate_score_test.py) use the same arithmetic. Every function takes NumPy arrays (or numbers) of monthly
values and works element by element; a place's score on an indicator is the average of its 12 monthly scores.

The three indicators, each 0 to 100, higher is more pleasant:

- Heat and humidity: afternoon heat stress, from the simplified wet-bulb globe temperature (sWBGT) of the average
  daily high and the vapour pressure. A month scores 100 at an sWBGT of HEAT_OK or less, falling evenly to 0 at
  HEAT_WORST or more.
- Cold and dark: a month loses COLD_PER_DEG points for each degree the feels-like daytime high (the average high,
  with wind chill when it is 10°C or less) is below COLD_DAY_OK, NIGHT_PER_DEG for each degree the average low is
  below NIGHT_OK, and up to DARK_MAX points as the sunlight (solar radiation) falls from DARK_OK to DARK_WORST.
- Rain: a month loses up to RAIN_DAYS_MAX points as the days with rain rise from RAIN_DAYS_OK to RAIN_DAYS_WORST,
  and up to RAIN_MM_MAX as the rainfall rises from RAIN_MM_OK to RAIN_MM_WORST.
"""
import numpy as np

# Heat and humidity: sWBGT in °C
HEAT_OK, HEAT_WORST = 26.0, 36.0
# Cold and dark
COLD_DAY_OK, COLD_PER_DEG = 18.0, 4.0     # feels-like daytime high, °C; points per °C below
NIGHT_OK, NIGHT_PER_DEG = 5.0, 2.0        # average low, °C; points per °C below
DARK_OK, DARK_WORST, DARK_MAX = 3.0, 0.5, 40.0  # solar radiation, kWh/m²/day; at most 40 points
# Rain
RAIN_DAYS_OK, RAIN_DAYS_WORST, RAIN_DAYS_MAX = 8.0, 26.0, 50.0  # days with 0.1 mm or more in the month (CRU TS)
RAIN_MM_OK, RAIN_MM_WORST, RAIN_MM_MAX = 50.0, 400.0, 50.0      # mm in the month

INDICATORS = ('climate_heat', 'climate_cold', 'climate_rain')


def ramp(x, ok, worst):
    """0 at `ok` or better, 1 at `worst` or beyond, linear between (works whichever way round the two are)."""
    return np.clip((np.asarray(x, dtype=float) - ok) / (worst - ok), 0.0, 1.0)


def swbgt(tmax_c, vapour_hpa):
    """Simplified wet-bulb globe temperature (°C) of the Australian Bureau of Meteorology, for moderately high
    sunshine and light wind: 0.567 × air temperature + 0.393 × vapour pressure (hPa) + 3.94."""
    return 0.567 * np.asarray(tmax_c, dtype=float) + 0.393 * np.asarray(vapour_hpa, dtype=float) + 3.94


def wind_chill(t_c, wind_ms):
    """The North American and UK wind chill index (2001) for air temperature t_c (°C) and wind at 10 m (m/s),
    applied where t_c is 10°C or less and the wind is over 4.8 km/h; elsewhere the air temperature itself.
    Never warmer than the air temperature."""
    t = np.asarray(t_c, dtype=float)
    v = np.maximum(np.asarray(wind_ms, dtype=float) * 3.6, 0.0)  # km/h
    vp = np.power(np.maximum(v, 1e-9), 0.16)
    wct = 13.12 + 0.6215 * t - 11.37 * vp + 0.3965 * t * vp
    return np.where((t <= 10.0) & (v > 4.8), np.minimum(wct, t), t)


def heat_month(tmax_c, vapour_hpa):
    """Heat and humidity score of a month, 0 to 100."""
    return 100.0 * (1.0 - ramp(swbgt(tmax_c, vapour_hpa), HEAT_OK, HEAT_WORST))


def cold_month(tmax_c, tmin_c, wind_ms, srad_kwh):
    """Cold and dark score of a month, 0 to 100."""
    feels = wind_chill(tmax_c, wind_ms)
    loss = (COLD_PER_DEG * np.maximum(COLD_DAY_OK - feels, 0.0)
            + NIGHT_PER_DEG * np.maximum(NIGHT_OK - np.asarray(tmin_c, dtype=float), 0.0)
            + DARK_MAX * ramp(srad_kwh, DARK_OK, DARK_WORST))
    return np.clip(100.0 - loss, 0.0, 100.0)


def rain_month(rain_days, rain_mm):
    """Rain score of a month, 0 to 100."""
    loss = (RAIN_DAYS_MAX * ramp(rain_days, RAIN_DAYS_OK, RAIN_DAYS_WORST)
            + RAIN_MM_MAX * ramp(rain_mm, RAIN_MM_OK, RAIN_MM_WORST))
    return np.clip(100.0 - loss, 0.0, 100.0)


def monthly_scores(m):
    """The three indicators' monthly scores for a dict of monthly normals with keys tmax, tmin (°C), vap (hPa),
    wind (m/s), srad (kWh/m²/day), wet (days with rain) and pre (mm). Arrays end in a 12-month axis."""
    return {
        'climate_heat': heat_month(m['tmax'], m['vap']),
        'climate_cold': cold_month(m['tmax'], m['tmin'], m['wind'], m['srad']),
        'climate_rain': rain_month(m['wet'], m['pre']),
    }


def place_scores(m):
    """Each indicator's score for each place: the average of its 12 monthly scores (last axis)."""
    return {k: v.mean(axis=-1) for k, v in monthly_scores(m).items()}


def weighted_mean(values, weights):
    """Population-weighted mean over places (the first axis), scored place by place first."""
    w = np.asarray(weights, dtype=float)
    return np.tensordot(w, np.asarray(values, dtype=float), axes=(0, 0)) / w.sum()


# Guard rails for the population each country's score rests on (derive_climate.py)
MIN_COVERAGE = 0.5   # a country's mapped population must be at least half its reference population, or it has no score
MAX_COVERAGE = 1.5   # and at most one and a half times it: beyond that it has no score, and for a country of
STOP_ABOVE = 1_000_000  # a million people or more the build stops, since something is counted twice


def coverage_ok(mapped, reference):
    """Whether a country's population on the grid is close enough to its reference population to score it. None (no
    reference) is accepted. Raises if a country of STOP_ABOVE people or more has far more people on the grid than it
    has: a sign of double counting. (Small places' reference figures are often dated, so they are only left out.)"""
    if reference is None or reference <= 0:
        return True
    share = mapped / reference
    if share > MAX_COVERAGE and reference >= STOP_ABOVE:
        raise ValueError(f'mapped population is {share:.0%} of the reference: counted twice?')
    return MIN_COVERAGE <= share <= MAX_COVERAGE


def assert_no_duplicates(cell_country_pairs):
    """Each (grid cell, country) pair must appear once: a cell's people are split between countries by the finer
    population grid, never counted twice."""
    a = np.asarray(cell_country_pairs)
    if len(a) and len(np.unique(a, axis=0)) != len(a):
        raise ValueError('a grid cell is counted twice for the same country')
