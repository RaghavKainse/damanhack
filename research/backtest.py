"""Simulation-only, offline walk-forward evaluation. Python 3.10+, stdlib only."""
import argparse
import hashlib
import json
import math
import random
import re
from collections import Counter, defaultdict, deque
from pathlib import Path
from statistics import mean

CLASSES = 10
SMALL, BIG = 0, 1
SEED = 271828
WARMUP, VALIDATION = 600, 350
RULE = "0–4 Small, 5–9 Big (same rule as src/utils/engine.js)"
GAME_CODE = "10005"
MODEL_SPEC = [
    ("uniform_random", "baseline"),
    ("expanding_frequency", "baseline"),
    ("rolling_96", "statistical"),
    ("markov_1", "statistical"),
    ("markov_2", "statistical"),
    ("online_softmax", "machine_learning"),
]

def digest(rows):
    return hashlib.sha256(json.dumps(rows, separators=(",", ":")).encode()).hexdigest()

def load_history(store, seed):
    if not isinstance(store, dict) or not isinstance(store.get("rounds"), list):
        raise ValueError("historical store must contain a rounds list")
    if not isinstance(seed, list):
        raise ValueError("seed must contain a JSON array")
    yields = [("learning_store", store["rounds"]), ("seed_history", seed)]
    unique, counts, duplicates = {}, {}, 0
    for source, items in yields:
        counts[source] = {"rows": len(items), "new": 0, "duplicates": 0, "other_game": 0}
        for position, row in enumerate(items):
            if not isinstance(row, dict):
                raise ValueError(f"{source} row {position}: expected an object")
            issue = str(row.get("issueNumber", ""))
            digit = str(row.get("number", ""))
            if not re.fullmatch(r"[0-9]{17}", issue) or not re.fullmatch(r"[0-9]", digit):
                raise ValueError(f"{source} row {position}: invalid issue/digit")
            if issue[8:13] != GAME_CODE:
                counts[source]["other_game"] += 1
                continue
            if issue in unique:
                if unique[issue] != int(digit):
                    raise ValueError(f"conflicting outcomes for round {issue}")
                duplicates += 1
                counts[source]["duplicates"] += 1
            else:
                unique[issue] = int(digit)
                counts[source]["new"] += 1
    return sorted(unique.items()), {"sources": counts, "duplicate_rows": duplicates,
                                  "other_game_rows": sum(v["other_game"] for v in counts.values())}

def is_consecutive(previous, current):
    return bool(previous and previous[:13] == current[:13] and int(current) == int(previous) + 1)

def contexts(previous):
    # The current issue ID is used only to detect gaps; the outcome is unseen.
    ctx = tuple(previous)
    return ctx[-1:], ctx[-2:] if len(ctx) >= 2 else ()

def smooth(counts, prior=None, strength=10.0):
    prior = [0.1] * CLASSES if prior is None else prior
    n = sum(counts.values())
    return [(counts.get(i, 0) + strength * prior[i]) / (n + strength) for i in range(CLASSES)]

def ml_features(previous, rolling):
    one, two = contexts(previous)
    features = [("bias", 1.0)]
    if one:
        features.extend(((f"last-digit-{one[0]}", 1.0), (f"last-side-{one[0] >= 5}", 1.0)))
    if two:
        features.append((f"last-sides-{two[0] >= 5}-{two[1] >= 5}", 1.0))
    if rolling:
        features.append(("rolling-big-rate", 2 * sum(x >= 5 for x in rolling) / len(rolling) - 1))
    return features

class Models:
    def __init__(self):
        self.counts = Counter()
        self.rolling = deque(maxlen=96)
        self.transition1 = defaultdict(Counter)
        self.transition2 = defaultdict(Counter)
        self.weights = defaultdict(lambda: [0.0] * CLASSES)
        self.seed = random.Random(SEED)
        self.n = 0

    def probabilities(self, previous):
        one, two = contexts(previous)
        past = smooth(self.counts)
        markov1 = smooth(self.transition1.get(one, {}), past, 40.0)
        markov2 = smooth(self.transition2.get(two, {}), markov1, 30.0)
        rolling = smooth(Counter(self.rolling), past, 24.0)
        features = ml_features(previous, self.rolling)
        scores = [sum(self.weights[key][i] * value for key, value in features) for i in range(CLASSES)]
        exp = [math.exp(s - max(scores)) for s in scores]
        ml = [x / sum(exp) for x in exp]
        return {
            "uniform_random": [0.1] * CLASSES,
            "expanding_frequency": past,
            "rolling_96": rolling,
            "markov_1": markov1,
            "markov_2": markov2,
            "online_softmax": ml,
        }, features

    def observe(self, digit, previous, ml, features):
        one, two = contexts(previous)
        if one:
            self.transition1[one][digit] += 1
        if two:
            self.transition2[two][digit] += 1
        step = 0.12 / math.sqrt(1.0 + self.n / 150)
        for key, value in features:
            w = self.weights[key]
            for i in range(CLASSES):
                w[i] += step * (((i == digit) - ml[i]) * value - 0.015 * w[i])
        self.counts[digit] += 1
        self.rolling.append(digit)
        self.n += 1

def wilson(correct, n):
    p, z = correct / n, 1.959963984540054
    d = 1 + z*z/n
    mid = (p + z*z/(2*n))/d
    rad = z * math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
    return [max(0.0, mid-rad), min(1.0, mid+rad)]

def aggregate(rows, label):
    idx = 0 if label == "big_small" else 1
    n = len(rows)
    correct = sum(r[idx][0] for r in rows)
    confidence_buckets = defaultdict(list)
    for row in rows:
        hit, _, _, confidence = row[idx]
        confidence_buckets[min(9, int(10*confidence))].append((confidence, hit))
    buckets = [
        {"lower": bucket / 10, "upper": (bucket + 1) / 10, "n": len(values),
         "mean_model_probability": mean(c for c,_ in values), "observed_accuracy": mean(h for _,h in values)}
        for bucket, values in sorted(confidence_buckets.items())
    ]
    return {"n": n, "correct": correct, "accuracy": correct/n, "ci95": wilson(correct,n),
            "brier": mean(r[idx][1] for r in rows), "log_loss": mean(r[idx][2] for r in rows),
            "calibration_bins": buckets}

def output_score(prob, digit, number_pick, side_pick):
    p_big = sum(prob[5:])
    side = digit >= 5
    side_prob = p_big if side else 1 - p_big
    return (
        (int(side_pick == side), (p_big-side)**2, -math.log(max(1e-15, side_prob)),
         p_big if side_pick else 1-p_big),
        (int(number_pick == digit), sum((p-(i == digit))**2 for i,p in enumerate(prob)),
         -math.log(max(1e-15, prob[digit])), prob[number_pick]),
    )

def diagnostics(rows):
    counts = Counter(num for _,num in rows)
    binary = [int(digit >= 5) for _,digit in rows]
    adjoining = [i for i in range(1, len(rows)) if is_consecutive(rows[i-1][0], rows[i][0])]
    observed_same = sum(binary[i] == binary[i-1] for i in adjoining)
    expected_same = (sum(binary)*(sum(binary)-1) + (len(binary)-sum(binary))*(len(binary)-sum(binary)-1)) / (len(binary)*(len(binary)-1))
    rng = random.Random(SEED + 1)
    sample = binary[:]
    exp_n = len(rows) / 10
    chi_square = sum((counts[i]-exp_n)**2/exp_n for i in range(10))
    same_extreme = freq_extreme = 0
    for _ in range(1999):
        rng.shuffle(sample)
        simulated_same = sum(sample[i] == sample[i-1] for i in adjoining)
        same_extreme += abs(simulated_same - expected_same*len(adjoining)) >= abs(observed_same - expected_same*len(adjoining)) - 1e-9
        null_counts = Counter(rng.randrange(10) for _ in rows)
        freq_extreme += sum((null_counts[i]-exp_n)**2/exp_n for i in range(10)) >= chi_square - 1e-9
    return {
        "digit_counts": [counts[i] for i in range(10)], "observed_big_rate": mean(binary),
        "adjacent_round_pairs": len(adjoining), "adjacent_same_side_pairs": observed_same,
        "adjacent_same_side_expected": expected_same * len(adjoining),
        "digit_uniformity_p": (freq_extreme+1)/2000,
        "adjacent_side_dependence_p": (same_extreme+1)/2000 if adjoining else None,
        "exploratory_alpha_per_test": 0.025,
        "method": "Two exploratory 1,999-replicate tests (+1 Monte Carlo correction): uniform digit frequencies; exchangeable side labels with actual contiguous issue pairs. Bonferroni threshold 0.025 each. Neither alone establishes predictability."
    }

def evaluate(rows, source_data, warmup=WARMUP, validation=VALIDATION, fresh_start=None, ledger=None):
    if warmup < 100 or validation < 50 or len(rows) < warmup + validation + 50:
        raise ValueError("need at least 100 warmup, 50 selection and 50 holdout draws")
    if any(b[0] <= a[0] for a,b in zip(rows,rows[1:])):
        raise ValueError("rows must be distinct and chronological")
    targets = ("big_small", "exact_number")
    outcomes = {phase: {name: [] for name,_ in MODEL_SPEC} for phase in ("validation","holdout")}
    models = Models()
    failures = {}
    previous = deque(maxlen=2)
    prior_id = None
    cutoff = warmup + validation
    if fresh_start is not None and not cutoff <= fresh_start <= len(rows):
        raise ValueError("fresh boundary must lie within the holdout")
    for i, (issue, digit) in enumerate(rows):
        if not is_consecutive(prior_id, issue):
            previous.clear()
        # Prefix-only predictions. Scoring uses outcome before it enters any state.
        probabilities, features = models.probabilities(previous)
        random_digit, random_side = models.seed.randrange(CLASSES), models.seed.randrange(2)
        phase = "validation" if warmup <= i < cutoff else "holdout" if i >= cutoff else None
        picks = {} if ledger is not None and i >= ledger.offset else None
        for name, family in MODEL_SPEC:
            if name in failures:
                continue
            try:
                prob = probabilities[name]
                if len(prob) != CLASSES or any(not math.isfinite(p) or p <= 0 for p in prob) or abs(sum(prob)-1) > 1e-9:
                    raise ValueError("invalid probability distribution")
                if phase or picks is not None:
                    number_pick = random_digit if name == "uniform_random" else max(range(10), key=prob.__getitem__)
                    side_pick = random_side if name == "uniform_random" else sum(prob[5:]) > 0.5 + 1e-12
                    if phase:
                        outcomes[phase][name].append(output_score(prob, digit, number_pick, side_pick))
                    if picks is not None:
                        picks[name] = {"big_small": "Big" if side_pick else "Small",
                                       "exact_number": number_pick,
                                       "big_small_correct": bool(side_pick == (digit >= 5)),
                                       "exact_number_correct": number_pick == digit}
            except (ArithmeticError, ValueError) as exc:
                failures[name] = {"issue": issue, "phase": phase or "warmup", "error": str(exc)}
        if picks is not None:
            ledger.add(i, issue, digit, prior_id, phase or "warmup", picks)
        if "online_softmax" not in failures:
            models.observe(digit, previous, probabilities["online_softmax"], features)
        else:
            # A failed ML model must not prevent statistical models getting the settled outcome.
            models.observe(digit, previous, [0.1] * CLASSES, [])
        previous.append(digit)
        prior_id = issue
    experiments = []
    for name, family in MODEL_SPEC:
        row = {"name": name, "family": family, "status": "failed" if name in failures else "completed"}
        if name in failures:
            row["failure"] = failures[name]
        for phase, expected in (("validation", validation), ("holdout", len(rows)-cutoff)):
            if len(outcomes[phase][name]) == expected:
                row[phase] = {t: aggregate(outcomes[phase][name], t) for t in targets}
        if "holdout" in row and fresh_start is not None and fresh_start < len(rows):
            fresh = outcomes["holdout"][name][fresh_start-cutoff:]
            row["fresh_append"] = {t: aggregate(fresh, t) for t in targets}
        experiments.append(row)
    # A model that fails in the holdout remains eligible for validation selection.
    # Never replace a validation winner after looking at its holdout.
    eligible = [row for row in experiments if "validation" in row]
    def selected_for(candidates, target):
        return min(candidates, key=lambda r: (
            -r["validation"][target]["accuracy"], r["validation"][target]["log_loss"], r["name"]
        )) if candidates else None
    selected_rows = {t: selected_for(eligible, t) for t in targets}
    selected = {t: row["name"] if row else None for t, row in selected_rows.items()}
    predictor_rows = [row for row in eligible if row["family"] != "baseline"]
    predictors_only = {t: selected_for(predictor_rows, t) for t in targets}
    selected_predictive_models = {t: row["name"] if row else None for t, row in predictors_only.items()}
    holdout_rows = [r for r in experiments if "holdout" in r]
    winner = selected_rows["big_small"]
    winner_big = winner.get("holdout", {}).get("big_small") if winner else None
    random_holdout = next((r["holdout"] for r in holdout_rows if r["name"]=="uniform_random"), None)
    empirical_holdout = next((r["holdout"] for r in holdout_rows if r["name"]=="expanding_frequency"), None)
    for row in holdout_rows:
        for t, theoretical in zip(targets, (0.5,0.1)):
            metric = row["holdout"][t]
            metric["delta_vs_chance"] = metric["accuracy"]-theoretical
            metric["delta_vs_empirical"] = metric["accuracy"]-empirical_holdout[t]["accuracy"] if empirical_holdout else None
            metric["delta_vs_sampled_random"] = metric["accuracy"]-random_holdout[t]["accuracy"] if random_holdout else None
    fresh_baselines = {r["name"]: r["fresh_append"] for r in holdout_rows
                       if r["family"] == "baseline" and "fresh_append" in r}
    for row in holdout_rows:
        if "fresh_append" in row:
            for target, theoretical in zip(targets, (0.5, 0.1)):
                metric = row["fresh_append"][target]
                metric["delta_vs_chance"] = metric["accuracy"] - theoretical
                for baseline, label in (("expanding_frequency", "empirical"), ("uniform_random", "sampled_random")):
                    metric["delta_vs_" + label] = metric["accuracy"] - fresh_baselines[baseline][target]["accuracy"] if baseline in fresh_baselines else None
    gaps = sum(not is_consecutive(a[0],b[0]) for a,b in zip(rows,rows[1:]))
    return {
        **({"fresh_append": {"rows": len(rows)-fresh_start, "first_issue": rows[fresh_start][0] if fresh_start < len(rows) else None}} if fresh_start is not None else {}),
        "schema_version": 1, "simulation_only": True, "rule": RULE, "seed": SEED,
        "data": {**source_data, "draws": len(rows), "first_issue": rows[0][0], "last_issue": rows[-1][0],
                 "gaps": gaps, "canonical_sha256": digest(rows), "game_code": GAME_CODE,
                 "frozen_prefix_sha256": digest(rows[:cutoff]),
                 "validation_rows": validation, "holdout_rows": len(rows)-cutoff,
                 "holdout_first_issue": rows[cutoff][0]},
        "split": {"warmup_rows": warmup, "validation_rows": validation,
                  "holdout_rows": len(rows)-cutoff, "holdout_first_issue": rows[cutoff][0]},
        "experiments": experiments, "selection": selected,
        "selection_excluding_baselines": selected_predictive_models,
        "diagnostics": diagnostics(rows),
        "interpretation": {"target": 0.7,
            "target_supported": bool(winner_big and winner_big["ci95"][0] >= 0.7),
            "target_above_nominal_ci": bool(winner_big and winner_big["ci95"][1] < 0.7),
            "chance_accuracy": {"big_small": 0.5, "exact_number": 0.1},
            "limitations": [
                "Historical holdout means unseen by this protocol, not unseen by repo authors. Confirm on a new, independently collected chronological snapshot.",
                "95% Wilson intervals are nominal: they assume independent hits; correlated draws or collection defects may make them too narrow.",
                "Calibration bins show measured reliability on this snapshot, not a guarantee or a deployed confidence claim.",
                "Models use fixed settings. Pick model on validation only, then reveal holdout. Holdout outcomes update future predictions, never their own prediction.",
                "No retraining on the same holdout to chase the target. Failed tests and poor performers remain in the record.",
            ]},
    }

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--store", type=Path, default=Path("data/learning_store.json"))
    p.add_argument("--seed-history", type=Path, default=Path("src/data/seedHistory.js"))
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--prior-report", type=Path, help="Fail if locked training or selection prefix changed")
    p.add_argument("--ledger", type=Path, help="Append simulation rounds to a local SQLite audit ledger")
    args = p.parse_args()
    if args.output.exists():
        p.error("output already exists; choose a new report path")
    if args.ledger and args.ledger.resolve() in {args.output.resolve(), args.store.resolve(), args.seed_history.resolve(), *( [args.prior_report.resolve()] if args.prior_report else [])}:
        p.error("ledger must be a separate file")
    raw = args.seed_history.read_text(encoding="utf-8")
    match = re.search(r"export\s+const\s+INITIAL_SEED_HISTORY\s*=\s*(\[.*?\])\s*;?\s*$", raw, re.S)
    if not match:
        p.error("seed history must export only the JSON array INITIAL_SEED_HISTORY")
    rows, source = load_history(json.loads(args.store.read_text(encoding="utf-8")), json.loads(match[1]))
    n = None
    if args.prior_report:
        lock = json.loads(args.prior_report.read_text(encoding="utf-8"))
        expected = lock["data"]["frozen_prefix_sha256"]
        if digest(rows[:WARMUP+VALIDATION]) != expected:
            p.error("locked training/selection prefix changed; audit data revisions before comparing")
        n = lock["data"]["draws"]
        if len(rows) < n or digest(rows[:n]) != lock["data"]["canonical_sha256"]:
            p.error("previously scored rounds changed; only append to an existing evaluation series")
    def write_report(report):
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("x", encoding="utf-8") as output:
            output.write(json.dumps(report, indent=2, allow_nan=False)+"\n")

    if args.ledger:
        from round_ledger import open_ledger
        with open_ledger(args.ledger, rows, n) as ledger:
            fresh_start = n if n is not None else ledger.offset or None
            write_report(evaluate(rows, source, fresh_start=fresh_start, ledger=ledger))
    else:
        write_report(evaluate(rows, source, fresh_start=n))

if __name__ == "__main__":
    main()
