"""Tests for independent, simulation-only prediction evaluation."""
import unittest
from unittest.mock import patch

import backtest as bt


def draw(i, number, game="10005"):
    return {"issueNumber": f"20261105{game}{i:04}", "number": str(number)}


class BacktestTests(unittest.TestCase):
    def test_history_deduplication_and_other_games(self):
        a, b = draw(3, 5), draw(1, 4)
        rows, facts = bt.load_history({"rounds": [a, b, a, draw(1, 9, "10001")]}, [b])
        self.assertEqual(rows, [(b["issueNumber"], 4), (a["issueNumber"], 5)])
        self.assertEqual(facts["duplicate_rows"], 2)
        self.assertEqual(facts["other_game_rows"], 1)
        self.assertEqual(facts["sources"]["seed_history"]["new"], 0)

    def test_conflicting_outcome_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "conflicting outcomes"):
            bt.load_history({"rounds": [draw(6, 0)]}, [draw(6, 1)])

    def test_bad_digit_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "invalid issue/digit"):
            bt.load_history({"rounds": [draw(6, 10)]}, [])

    def test_gap_and_game_boundaries_reset_adjacent_context(self):
        code = lambda i, game="10005": draw(i, 0, game)["issueNumber"]
        self.assertTrue(bt.is_consecutive(code(1), code(2)))
        self.assertFalse(bt.is_consecutive(code(1), code(3)))
        self.assertFalse(bt.is_consecutive(code(9999, "10004"), code(0)))
        self.assertFalse(bt.is_consecutive(None, code(2)))

    def test_outcomes_update_models_only_after_prediction(self):
        m = bt.Models()
        p, f = m.probabilities([])
        self.assertEqual(p["expanding_frequency"], [0.1] * 10)
        m.observe(8, [], p["online_softmax"], f)
        next_p, _ = m.probabilities([8])
        self.assertEqual(p["online_softmax"], [0.1] * 10)
        self.assertGreater(next_p["online_softmax"][8], 0.1)
        self.assertGreater(next_p["expanding_frequency"][8], 0.1)

    def test_big_small_and_exact_are_scored_independently(self):
        probs = [0.04] * 5 + [0.16] * 5
        sides, exact = bt.output_score(probs, 9, 5, bt.BIG)
        self.assertEqual(sides[0], 1)
        self.assertEqual(exact[0], 0)
        self.assertAlmostEqual(sides[1], 0.04)
        self.assertAlmostEqual(exact[1], 0.816)

    @patch.object(bt, "diagnostics", return_value={})
    def test_holdout_cannot_change_validation_or_selection(self, _):
        rows, facts = bt.load_history({"rounds": [draw(i, (i*7) % 10) for i in range(220)]}, [])
        altered = rows[:150] + [(i, (n + 5) % 10) for i,n in rows[150:]]
        baseline = bt.evaluate(rows, facts, 100, 50)
        alternate = bt.evaluate(altered, facts, 100, 50)
        self.assertEqual(baseline["selection"], alternate["selection"])
        self.assertEqual(baseline["data"]["frozen_prefix_sha256"], alternate["data"]["frozen_prefix_sha256"])
        self.assertNotEqual(baseline["data"]["canonical_sha256"], alternate["data"]["canonical_sha256"])
        self.assertEqual([m["validation"] for m in baseline["experiments"]],
                         [m["validation"] for m in alternate["experiments"]])
        self.assertTrue(all(r["holdout"]["big_small"]["n"] == 70 for r in baseline["experiments"]))

    @patch.object(bt, "diagnostics", return_value={})
    def test_holdout_failure_never_reselects_the_validation_winner(self, _):
        rows, facts = bt.load_history({"rounds": [draw(i, (i*7) % 10) for i in range(220)]}, [])
        baseline = bt.evaluate(rows, facts, 100, 50)
        winner = baseline["selection"]["big_small"]
        original = bt.Models.probabilities

        def fail_after_validation(model, previous):
            probs, features = original(model, previous)
            if model.n == 150:
                probs[winner] = [0.0] * 10
            return probs, features

        with patch.object(bt.Models, "probabilities", fail_after_validation):
            failed = bt.evaluate(rows, facts, 100, 50)
        self.assertEqual(failed["selection"], baseline["selection"])
        row = next(r for r in failed["experiments"] if r["name"] == winner)
        self.assertEqual(row["failure"]["phase"], "holdout")
        self.assertIn("validation", row)
        self.assertNotIn("holdout", row)
        self.assertFalse(failed["interpretation"]["target_supported"])

    @patch.object(bt, "diagnostics", return_value={})
    def test_fresh_append_is_scored_separately(self, _):
        rows, facts = bt.load_history({"rounds": [draw(i, (i*7) % 10) for i in range(220)]}, [])
        result = bt.evaluate(rows, facts, 100, 50, fresh_start=200)
        self.assertEqual(result["fresh_append"]["rows"], 20)
        for model in result["experiments"]:
            self.assertEqual(model["holdout"]["big_small"]["n"], 70)
            self.assertEqual(model["fresh_append"]["big_small"]["n"], 20)
        no_change = bt.evaluate(rows, facts, 100, 50, fresh_start=220)
        self.assertEqual(no_change["fresh_append"]["rows"], 0)
        self.assertNotIn("fresh_append", no_change["experiments"][0])

    def test_baseline_null_reliability(self):
        big, exact = bt.output_score([0.1] * 10, 2, 2, bt.SMALL)
        self.assertAlmostEqual(big[1], 0.25)
        self.assertAlmostEqual(exact[1], 0.9)


if __name__ == "__main__":
    unittest.main()
