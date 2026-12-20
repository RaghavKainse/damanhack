"""Generate the six-round historical reveal demo from the locked offline snapshot."""
import json
from pathlib import Path
import re

from backtest import evaluate, digest, load_history, VALIDATION, WARMUP

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_SIZE = 6


class Capture:
    offset = WARMUP + VALIDATION

    def __init__(self, side_model, digit_model):
        self.side_model, self.digit_model = side_model, digit_model
        self.samples = []

    def add(self, i, issue, digit, previous_issue, phase, picks):
        if phase != "holdout" or i >= self.offset + SAMPLE_SIZE:
            return
        self.samples.append({"issue": issue, "previousIssue": previous_issue,
                             "predictionSide": picks[self.side_model]["big_small"],
                             "predictionDigit": picks[self.digit_model]["exact_number"],
                             "actualDigit": digit})


def fixture(root=ROOT):
    raw = (root / "src/data/seedHistory.js").read_text(encoding="utf-8")
    seed = json.loads(re.search(
        r"\s*export\s+const\s+INITIAL_SEED_HISTORY\s*=\s*(\[.*?\])\s*;?\s*", raw, re.S
    )[1])
    store = json.loads((root / "data/learning_store.json").read_text(encoding="utf-8"))
    report = json.loads((root / "research/dashboard/report.json").read_text(encoding="utf-8"))
    rows, source = load_history(store, seed)
    locked_count = report["data"]["draws"]
    rows = rows[:locked_count]
    expected = report["data"]["canonical_sha256"]
    if len(rows) != locked_count or digest(rows) != expected:
        raise ValueError("locked historical snapshot is missing or revised")
    selection = report["selection_excluding_baselines"]
    capture = Capture(selection["big_small"], selection["exact_number"])
    evaluated = evaluate(rows, source, ledger=capture)
    if (len(capture.samples) != SAMPLE_SIZE or
            evaluated["selection_excluding_baselines"] != selection):
        raise ValueError("locked model selection or replay sample changed")
    return {"kind": "historical_simulation_only", "sourceDigest": expected,
            "sideModel": capture.side_model, "digitModel": capture.digit_model,
            "rounds": capture.samples}


if __name__ == "__main__":
    print(json.dumps(fixture(), indent=2, allow_nan=False))
