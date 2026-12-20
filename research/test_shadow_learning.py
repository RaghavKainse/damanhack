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
