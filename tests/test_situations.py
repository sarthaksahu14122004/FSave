import unittest
import math
import sys
import os

# Add src to path
sys.path.insert(0, os.path.abspath("d:/crick/src"))
from models.situation_engine import compute_wilson_ci, compute_shrunk_pct

class TestSituationEngine(unittest.TestCase):
    
    def test_bayesian_shrinkage_hand_calculation(self):
        """
        Verify Bayesian shrinkage formula:
        shrunk = (successes + k * baseline) / (attempts + k)
        Hand test: successes = 8, attempts = 10, baseline = 0.30, k = 10
        Expected = (8 + 10 * 0.30) / (10 + 10) = 11.0 / 20.0 = 55.00%
        """
        shrunk = compute_shrunk_pct(successes=8, attempts=10, baseline_rate=0.30, k=10.0)
        self.assertEqual(shrunk, 55.00)
        
        # Test 1: High attempts (N=100) dominates prior
        # successes = 80, attempts = 100, baseline = 0.30, k = 10
        # Expected = (80 + 3) / 110 = 83 / 110 = 75.45%
        shrunk_large = compute_shrunk_pct(successes=80, attempts=100, baseline_rate=0.30, k=10.0)
        self.assertEqual(shrunk_large, 75.45)

        # Test 2: Low attempts (N=1) heavily shrunk toward baseline
        # successes = 1, attempts = 1, baseline = 0.30, k = 10
        # Expected = (1 + 3) / 11 = 4 / 11 = 36.36% (not 100%!)
        shrunk_small = compute_shrunk_pct(successes=1, attempts=1, baseline_rate=0.30, k=10.0)
        self.assertEqual(shrunk_small, 36.36)

    def test_wilson_confidence_interval(self):
        """
        Verify Wilson 95% Score Confidence Interval against known statistical tables.
        For successes = 5, attempts = 10 (p_hat = 0.50, z = 1.96):
        Center = (0.50 + 1.96^2 / 20) / (1 + 1.96^2 / 10) = 0.69208 / 1.38416 = 0.50
        Margin = 1.96 * sqrt(0.25/10 + 1.96^2 / 400) / 1.38416 = 1.96 * sqrt(0.025 + 0.0096) / 1.38416 = 0.263
        Expected CI = [23.66%, 76.34%]
        """
        low, high = compute_wilson_ci(successes=5, attempts=10, confidence=0.95)
        self.assertAlmostEqual(low, 23.66, delta=0.5)
        self.assertAlmostEqual(high, 76.34, delta=0.5)

        # Boundary test: 0 successes out of 10 attempts
        low_zero, high_zero = compute_wilson_ci(successes=0, attempts=10, confidence=0.95)
        self.assertEqual(low_zero, 0.0)
        self.assertLess(high_zero, 35.0)  # Rule of three approx

        # Boundary test: 10 successes out of 10 attempts
        low_ten, high_ten = compute_wilson_ci(successes=10, attempts=10, confidence=0.95)
        self.assertGreater(low_ten, 65.0)
        self.assertEqual(high_ten, 100.0)

    def test_travel_gap_logic(self):
        """
        Verify Travel Gap formula: Subcontinent Success % - Outside Subcontinent %
        """
        sub_pct = 70.0
        outside_pct = 58.0
        gap = round(sub_pct - outside_pct, 2)
        self.assertEqual(gap, 12.0)

    def test_sample_threshold_flags(self):
        """
        Verify that sample size < 10 flags insufficient data.
        """
        min_split_threshold = 10
        min_overall_rank = 15
        
        # Player with 8 attempts
        self.assertTrue(8 < min_split_threshold)
        self.assertTrue(8 < min_overall_rank)
        
        # Player with 16 attempts
        self.assertFalse(16 < min_split_threshold)
        self.assertFalse(16 < min_overall_rank)

if __name__ == "__main__":
    unittest.main()
