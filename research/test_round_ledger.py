"""Regression tests for the offline round ledger."""
import sqlite3
import tempfile
import unittest
from pathlib import Path

import backtest as bt
from round_ledger import open_ledger


class RoundLedgerTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "rounds.sqlite3"
        self.rows = [(f"2026110510005{i:04}", (i + 4) % 10) for i in range(1, 204)]

    def records(self):
        with sqlite3.connect(self.path) as db:
            return list(db.execute("SELECT * FROM rounds ORDER BY position"))

    def replay(self, rows, prior_boundary=None):
        with open_ledger(self.path, rows, prior_boundary) as ledger:
            return bt.evaluate(rows, {}, warmup=100, validation=50, ledger=ledger)

    def test_replay_preserves_scores_and_append_does_not_replace_prior_entries(self):
        initial = self.rows[:202]
        self.assertEqual(self.replay(initial), bt.evaluate(initial, {}, warmup=100, validation=50))
        old = self.records()
        self.assertEqual(len(old), 202)
        self.assertEqual(old[0][:7], (0, initial[0][0], 0, None, 5, "warmup", "initial"))
        self.assertEqual(old[-1][:7], (201, initial[-1][0], 201, initial[-2][0],
                                      initial[-1][1], "holdout", "initial"))
        import json
        first = json.loads(old[0][7])["expanding_frequency"]
        second = json.loads(old[1][7])["expanding_frequency"]
        self.assertEqual(first["exact_number"], 0)  # neutral before first outcome
        self.assertFalse(first["exact_number_correct"])
        self.assertEqual(second["exact_number"], 5)  # only the first outcome observed
        self.replay(self.rows, prior_boundary=202)
        extended = self.records()
        self.assertEqual(extended[:-1], old)
        self.assertEqual(extended[-1][6], "fresh")
        self.replay(self.rows)
        self.assertEqual(self.records(), extended)

    def test_revisions_and_wrong_prior_fail_closed(self):
        self.replay(self.rows[:202])
        before = self.records()
        revised = self.rows[:]
        revised[0] = revised[0][0], 9
        with self.assertRaisesRegex(ValueError, "history changed"):
            self.replay(revised)
        with self.assertRaisesRegex(ValueError, "ledger length"):
            self.replay(self.rows, prior_boundary=201)
        self.assertEqual(self.records(), before)

    def test_exception_rolls_back_new_records(self):
        self.replay(self.rows[:202])
        before = self.records()
        with self.assertRaises(RuntimeError):
            with open_ledger(self.path, self.rows) as ledger:
                issue, digit = self.rows[202]
                ledger.add(202, issue, digit, self.rows[201][0], "holdout", {})
                raise RuntimeError("interrupted")
        self.assertEqual(self.records(), before)
