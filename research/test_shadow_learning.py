"""Synthetic protocol checks; no claims about historical or future outcomes."""
import unittest
from shadow_learning import evaluate

class ShadowTest(unittest.TestCase):
    def setUp(self):
        self.warmup = [[f"2026120810005{i:04d}", i%10] for i in range(2325)]
        self.warmup.append(["20261209100050401", 3])
        self.first = [["20261210100050001", 6]]
        self.second = [["20261211100050001", 2]]

    def test_future_label_does_not_affect_first_batch(self):
        a = evaluate(self.warmup, self.first, self.second)
        b = evaluate(self.warmup, self.first, [["20261211100050001", 7]])
        self.assertEqual(a["batches"][0], b["batches"][0])
        self.assertFalse(a["promotion_eligible"])
        self.assertFalse(a["batches"][1]["minimum_coverage"])

    def test_overlap_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "disjoint"):
            evaluate(self.warmup, self.first, self.first)

    def test_wrong_warmup_boundary_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Warmup"):
            evaluate(self.warmup[:-1], self.first, self.second)

    def test_screen_only_awards_perfect_big_small(self):
        from unittest.mock import patch
        import shadow_learning as mod

        class Fixed:
            def probabilities(self, previous):
                return {name: [.02] * 5 + [.18] * 5 for name in mod.EXPERTS}, None
            def observe(self, *args):
                pass

        first = [[f"2026121010005{i:04d}", 6] for i in range(19)]
        first.append(["20261211100050001", 7])
        with patch.object(mod, "Models", Fixed):
            a = evaluate(self.warmup, first, screen_20=True)
            self.assertTrue(a["screen_20"]["big_small_pass"])
            self.assertFalse(a["promotion_eligible"])
            self.assertEqual(a["batches"][0]["results"]["shadow"], {"big_small_hits": 20, "exact_hits": 0})
            self.assertEqual(a["batches"][0]["gaps"], 2)
            first[-1][1] = 1
            a = evaluate(self.warmup, first, screen_20=True)
            self.assertFalse(a["screen_20"]["big_small_pass"])
            self.assertEqual(a["batches"][0]["results"]["shadow"]["big_small_hits"], 19)

    def test_screen_rejects_incomplete_list(self):
        with self.assertRaisesRegex(ValueError, "first 20"):
            evaluate(self.warmup, self.first, screen_20=True)
