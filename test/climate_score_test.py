"""Tests for the climate scoring (scripts/climate_score.py) and its guard rails.
Run: python3 -m unittest discover -s test -p '*_test.py'   (needs NumPy)"""
import os, sys, unittest
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'scripts'))
import climate_score as cs


def months(**kw):
    """A place with the same normals in all 12 months, mild unless told otherwise."""
    base = dict(tmax=24.0, tmin=14.0, vap=12.0, wind=3.0, srad=5.0, wet=4.0, pre=30.0)
    base.update(kw)
    return {k: np.full(12, float(v)) for k, v in base.items()}


class Formulas(unittest.TestCase):
    def test_swbgt_is_the_bureau_of_meteorology_formula(self):
        self.assertAlmostEqual(float(cs.swbgt(30, 20)), 0.567 * 30 + 0.393 * 20 + 3.94)

    def test_wind_chill_matches_the_published_table(self):
        # Environment Canada's table: −10°C in a 20 km/h wind feels like −18°C (rounded)
        self.assertEqual(round(float(cs.wind_chill(-10, 20 / 3.6))), -18)
        # Not applied above 10°C or in calm air, and never warmer than the air
        self.assertEqual(float(cs.wind_chill(15, 10)), 15)
        self.assertEqual(float(cs.wind_chill(5, 1)), 5)
        self.assertLessEqual(float(cs.wind_chill(10, 3)), 10)

    def test_ramp(self):
        self.assertEqual(float(cs.ramp(20, 25, 33)), 0)
        self.assertEqual(float(cs.ramp(29, 25, 33)), 0.5)
        self.assertEqual(float(cs.ramp(40, 25, 33)), 1)
        self.assertEqual(float(cs.ramp(1.75, 3.0, 0.5)), 0.5)  # works turned round too


class Scores(unittest.TestCase):
    def test_a_mild_dry_sunny_place_scores_100_on_everything(self):
        for k, v in cs.place_scores(months()).items():
            self.assertEqual(float(v), 100, k)

    def test_scores_stay_between_0_and_100(self):
        rng = np.random.default_rng(1)
        m = dict(tmax=rng.uniform(-40, 50, (500, 12)), tmin=rng.uniform(-50, 35, (500, 12)), vap=rng.uniform(0.1, 45, (500, 12)),
                 wind=rng.uniform(0, 15, (500, 12)), srad=rng.uniform(0, 9, (500, 12)), wet=rng.uniform(0, 31, (500, 12)),
                 pre=rng.uniform(0, 1500, (500, 12)))
        for k, v in cs.monthly_scores(m).items():
            self.assertTrue(((v >= 0) & (v <= 100)).all(), k)

    def test_heat(self):
        # Singapore-like: 31°C highs and 30 hPa of vapour (dew point about 24°C) all year
        self.assertLess(float(cs.place_scores(months(tmax=31, vap=30))['climate_heat']), 30)
        # A Gulf summer month (41°C, 33 hPa) is as bad as it gets
        self.assertEqual(float(cs.heat_month(41, 33)), 0)
        # A 28°C afternoon at moderate humidity is still fine
        self.assertEqual(float(cs.heat_month(28, 13)), 100)
        # Hotter or muggier is never better
        self.assertLess(float(cs.heat_month(35, 14)), float(cs.heat_month(33, 14)))
        self.assertLess(float(cs.heat_month(33, 25)), float(cs.heat_month(33, 15)))

    def test_cold_and_dark(self):
        # 4 points per °C of feels-like high below 18°C, 2 per °C of low below 5°C
        self.assertAlmostEqual(float(cs.cold_month(14, 6, 0, 5)), 100 - 16)
        self.assertAlmostEqual(float(cs.cold_month(18, 1, 0, 5)), 100 - 8)
        # Up to 40 points for little daylight
        self.assertAlmostEqual(float(cs.cold_month(25, 10, 0, 0.5)), 60)
        self.assertAlmostEqual(float(cs.cold_month(25, 10, 0, 1.75)), 80)
        # Wind makes a cold day worse, never a warm one
        self.assertLess(float(cs.cold_month(5, 0, 8, 2)), float(cs.cold_month(5, 0, 0, 2)))
        self.assertEqual(float(cs.cold_month(20, 10, 8, 5)), 100)
        self.assertEqual(float(cs.cold_month(-20, -30, 5, 0.2)), 0)

    def test_rain(self):
        self.assertEqual(float(cs.rain_month(cs.RAIN_DAYS_OK, cs.RAIN_MM_OK)), 100)
        half_days = (cs.RAIN_DAYS_OK + cs.RAIN_DAYS_WORST) / 2
        half_mm = (cs.RAIN_MM_OK + cs.RAIN_MM_WORST) / 2
        self.assertEqual(float(cs.rain_month(half_days, cs.RAIN_MM_OK)), 75)  # half the rain-days range
        self.assertEqual(float(cs.rain_month(cs.RAIN_DAYS_OK, half_mm)), 75)  # half the rainfall range
        self.assertEqual(float(cs.rain_month(28, 900)), 0)    # a monsoon month

    def test_places_are_scored_before_they_are_averaged(self):
        # A hot coast and a cool highland, half the people in each: the country's score is the average of the two
        # places' scores, not the score of an average climate that nobody lives in
        coast, high = months(tmax=36, vap=28), months(tmax=12, tmin=2)
        both = {k: np.stack([coast[k], high[k]]) for k in coast}
        s = cs.place_scores(both)
        avg = cs.weighted_mean(s['climate_heat'], [1, 1])
        self.assertAlmostEqual(float(avg), (float(s['climate_heat'][0]) + float(s['climate_heat'][1])) / 2)
        mixed = cs.place_scores({k: (coast[k] + high[k]) / 2 for k in coast})
        self.assertNotAlmostEqual(float(avg), float(mixed['climate_heat']))

    def test_weighted_mean_weights_by_people(self):
        self.assertAlmostEqual(float(cs.weighted_mean(np.array([0.0, 100.0]), [3, 1])), 25)


class GuardRails(unittest.TestCase):
    def test_coverage(self):
        self.assertTrue(cs.coverage_ok(900, 1000))
        self.assertTrue(cs.coverage_ok(1400, 1000))
        self.assertFalse(cs.coverage_ok(400, 1000))  # too few of the people: no score
        self.assertTrue(cs.coverage_ok(400, None))   # no reference to check against
        self.assertFalse(cs.coverage_ok(1900, 1000))  # far too many in a small place: no score
        with self.assertRaises(ValueError):          # far too many in a country of millions: counted twice
            cs.coverage_ok(19_000_000, 10_000_000)

    def test_no_duplicates(self):
        cs.assert_no_duplicates([[1, 5], [1, 6], [2, 5]])
        with self.assertRaises(ValueError):
            cs.assert_no_duplicates([[1, 5], [2, 5], [1, 5]])


class Boundaries(unittest.TestCase):
    def test_crimea_counts_with_russia(self):
        # docs/DECISIONS.md, decision 34: the figures count Crimea with Russia, which runs it (Natural Earth's de facto
        # outline), though the map draws it as part of Ukraine. Only Western Sahara is taken whole from the UK's point
        # of view (and the Golan Heights cut from Israel). Read from the source, since the script needs rasterio.
        import ast
        src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'scripts', 'derive_climate.py')).read()
        uk_view = next(ast.literal_eval(n.value) for n in ast.parse(src).body
                       if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', None) == 'UK_VIEW')
        self.assertEqual(uk_view, {'ESH': 'MAR'})


if __name__ == '__main__':
    unittest.main()
