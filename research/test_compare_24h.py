import tempfile
import unittest
from pathlib import Path

from compare_24h import compare, parse_time, unique_object
from round_ledger import open_ledger


class Compare24hTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "rounds.sqlite"
        self.rows = [(str(i), i % 10) for i in range(6)]
        with open_ledger(self.path, self.rows) as log:
            for i, (issue, digit) in enumerate(self.rows):
                picks = {
                    "uniform_random": dict(big_small_correct=i % 2 == 0, exact_number_correct=False),
                    "expanding_frequency": dict(big_small_correct=True, exact_number_correct=i == 4),
                }
                log.add(i, issue, digit, str(i - 1) if i else None, "holdout", picks)
        self.as_of = parse_time("2026-12-20T18:00:00+05:30")
        self.timestamps = {
            "0": "2026-12-18T12:30:00Z",       # excluded: exact lower bound
            "1": "2026-12-18T12:30:01Z",
            "2": "2026-12-19T12:30:00Z",       # previous window end
            "3": "2026-12-19T12:30:01Z",
            "4": "2026-12-20T12:30:00Z",       # latest window end
            "5": "2026-12-20T12:30:01Z",       # excluded: future at as-of
        }

    def test_exact_cutoffs_and_separate_baselines(self):
        before = self.path.read_bytes()
        result = compare(self.path, self.timestamps, self.as_of)
        self.assertEqual(self.path.read_bytes(), before)
        a, b = result["latest_24h"], result["previous_24h"]
        self.assertEqual(a["settled_records"], 2)
        self.assertEqual(b["settled_records"], 2)
        self.assertEqual(a["results"]["expanding_frequency"]["exact_number"],
                         {"hits": 1, "sample": 2, "accuracy": 0.5})
        self.assertEqual(a["results"]["uniform_random"]["big_small"],
                         {"hits": 1, "sample": 2, "accuracy": 0.5})
        self.assertEqual(result["change_percentage_points"]["expanding_frequency"]["exact_number"], 50)
        self.assertEqual(result["coverage"]["timestamped_after_as_of"], 1)
        self.assertEqual(len(result["utc_calendar_day_segments_within_48h"]), 3)

    def test_absence_and_partial_coverage_explicit(self):
        r = compare(self.path, {}, self.as_of)
        self.assertEqual(r["latest_24h"]["status"], "unavailable")
        self.assertIsNone(r["latest_24h"]["results"]["uniform_random"]["big_small"]["accuracy"])
        r = compare(self.path, {"0": self.timestamps["0"]}, self.as_of)
        self.assertEqual(r["coverage"]["status"], "partial")
        self.assertEqual(r["coverage"]["without_trusted_timestamp"], 5)
        self.assertEqual(r["latest_24h"]["status"], "no_data")

    def test_invalid_timestamps_rejected(self):
        with self.assertRaises(ValueError):
            compare(self.path, {"0": "2026-12-18T12:30:00"}, self.as_of)
        with self.assertRaisesRegex(ValueError, "absent"):
            compare(self.path, {"missing": self.timestamps["0"]}, self.as_of)
        with self.assertRaisesRegex(ValueError, "chronology"):
            compare(self.path, {"0": self.timestamps["1"], "1": self.timestamps["0"]}, self.as_of)
        with self.assertRaisesRegex(ValueError, "duplicate"):
            unique_object([("issue", 1), ("issue", 2)])
