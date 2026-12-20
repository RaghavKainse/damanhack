"""Frozen shadow simulation; no production, network or promotion path."""
import argparse
import json
import math
import random
import re
from collections import deque
from pathlib import Path

from backtest import Models, SEED, digest, is_consecutive

CUTOFF = "20261209100050401"
EXPERTS = ("expanding_frequency", "rolling_96", "markov_1", "markov_2", "online_softmax")
ETA, UNIFORM_FLOOR = 0.05, 0.20
MIN_ROUNDS = 300


def checked(rows):
    if not isinstance(rows, list):
        raise ValueError("Expected JSON array of chronological [issue, digit] pairs")
    prior = ""
    for row in rows:
        if not isinstance(row, list) or len(row) != 2:
            raise ValueError("Invalid row")
        issue, digit = row
        if (not isinstance(issue, str) or not re.fullmatch(r"[0-9]{8}10005[0-9]{4}", issue)
                or issue <= prior or type(digit) is not int or not 0 <= digit < 10):
            raise ValueError("Invalid, duplicate or out-of-order row")
        prior = issue
    return rows


def evaluate(warmup, first, second=None, *, screen_20=False):
    batches = (warmup, first) if screen_20 else (warmup, first, second)
    for batch in batches:
        checked(batch)
    if len(warmup) != 2326 or warmup[-1][0] != CUTOFF:
        raise ValueError("Warmup must match the known 2,326-round through-cutoff checkpoint")
    if screen_20:
        if second is not None or len(first) != 20 or first[0][0] <= CUTOFF:
            raise ValueError("Screen requires the first 20 eligible post-registration positions only")
    elif not first or not second or not CUTOFF < first[0][0] or first[-1][0] >= second[0][0]:
        raise ValueError("Two disjoint chronological post-cutoff batches are required")
    model, lookback, rng = Models(), deque(maxlen=2), random.Random(SEED)
    losses = dict.fromkeys(EXPERTS, 0.0)
    prior = None
    reports = []
    for index, batch in enumerate(batches):
        hits = {key: [0, 0] for key in ("shadow", "uniform_random", "expanding_frequency")}
        gaps = 0
        for issue, digit in batch:
            if not is_consecutive(prior, issue):
                gaps += prior is not None
                lookback.clear()
            probs, features = model.probabilities(lookback)
            for name in EXPERTS:
                p = probs[name]
                if len(p) != 10 or not all(math.isfinite(x) and x > 0 for x in p) or abs(sum(p)-1) > 1e-9:
                    raise ValueError(f"Invalid expert distribution {name} at {issue}")
            low = min(losses.values())
            w = [math.exp(-ETA*(losses[k]-low)) for k in EXPERTS]
            w = [UNIFORM_FLOOR/len(EXPERTS)+(1-UNIFORM_FLOOR)*v/sum(w) for v in w]
            mix = [sum(v*probs[k][i] for v,k in zip(w, EXPERTS)) for i in range(10)]
            freq = probs["expanding_frequency"]
            picks = {
                "shadow": (sum(mix[5:]) > 0.5 + 1e-12, max(range(10), key=mix.__getitem__)),
                "uniform_random": (None, rng.randrange(10)),
                "expanding_frequency": (sum(freq[5:]) > 0.5 + 1e-12, max(range(10), key=freq.__getitem__)),
            }
            picks["uniform_random"] = (rng.randrange(2), picks["uniform_random"][1])
            if index:
                for name, (side, exact) in picks.items():
                    hits[name][0] += side == (digit >= 5)
                    hits[name][1] += exact == digit
            for name in EXPERTS:
                losses[name] -= math.log(probs[name][digit])
            model.observe(digit, lookback, probs["online_softmax"], features)
            prior = issue
            lookback.append(digit)
        if index:
            dates = len({issue[:8] for issue, _ in batch})
            reports.append(dict(draws=len(batch), dates=dates, gaps=gaps, sha256=digest(batch),
                                first=batch[0][0], last=batch[-1][0],
                                minimum_coverage=len(batch)>=MIN_ROUNDS and dates>1,
                                results={name: {"big_small_hits": h[0], "exact_hits": h[1]} for name,h in hits.items()}))
    return dict(simulation_only=True, protocol="shadow-hedge-v1", warmup_sha256=digest(warmup),
                batches=reports, promotion_eligible=False,
                **({"screen_20": {"big_small_pass": hits['shadow'][0] == 20,
                                   "required_big_small_hits": 20}} if screen_20 else {}),
                caveat="Post-cutoff IDs alone are not prospective provenance. No inference or promotion is automated.")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    for name in ("warmup", "first", "output"):
        cli.add_argument("--"+name, type=Path, required=True)
    cli.add_argument("--second", type=Path)
    cli.add_argument("--screen-20", action="store_true", help="Only the first 20 locked forward observations")
    cli.add_argument("--warmup-sha256", required=True, help="Canonical digest from the independently verified checkpoint")
    args = cli.parse_args()
    if args.screen_20 == (args.second is not None):
        cli.error("specify either --screen-20 or --second, not both")
    try:
        warmup, first = [json.loads(p.read_text()) for p in (args.warmup, args.first)]
        second = json.loads(args.second.read_text()) if args.second else None
        if digest(warmup) != args.warmup_sha256:
            raise ValueError("Warmup digest mismatch")
        report = evaluate(warmup, first, second, screen_20=args.screen_20)
        with args.output.open("x", encoding="utf-8") as out:
            json.dump(report, out, indent=2, allow_nan=False)
    except (ValueError, OSError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
