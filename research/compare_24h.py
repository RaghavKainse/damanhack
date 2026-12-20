"""Read-only, simulation-only comparisons from trusted settled timestamps."""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import sqlite3

from round_ledger import VERSION


BASELINES = ("uniform_random", "expanding_frequency")
TASKS = ("big_small", "exact_number")
DAY = timedelta(hours=24)


def parse_time(value):
    if not isinstance(value, str):
        raise ValueError("timestamps must be ISO 8601 strings with a timezone")
    ts = datetime.fromisoformat(value)
    if ts.tzinfo is None:
        raise ValueError("timestamps must include an explicit timezone")
    return ts.astimezone(timezone.utc)


def unique_object(pairs):
    out = {}
    for key, value in pairs:
        if key in out:
            raise ValueError(f"duplicate JSON key: {key}")
        out[key] = value
    return out


def _summary(records):
    model_counts = defaultdict(Counter)
    phase_counts = Counter(phase for phase, _ in records)
    for phase, picks in records:
        if phase == "warmup":
            continue
        for model, pick in picks.items():
            for key in TASKS:
                flag = pick[key + "_correct"]
                if type(flag) is not bool:
                    raise ValueError("ledger correctness flags must be boolean")
                model_counts[(model, key)].update(("sample",))
                model_counts[(model, key)]["hits"] += flag
    names = sorted(set(BASELINES) | {model for model, _ in model_counts})
    summary = {}
    for name in names:
        summary[name] = {}
        for task in TASKS:
            n = model_counts[(name, task)]["sample"]
            hits = model_counts[(name, task)]["hits"]
            summary[name][task] = {"hits": hits, "sample": n, "accuracy": hits / n if n else None}
    return {"settled_records": len(records), "scored_records": len(records) - phase_counts["warmup"],
            "phase_counts": dict(phase_counts),
            "status": "available" if records else "no_data",
            "baselines": list(BASELINES), "results": summary}


def compare(ledger_path, supplied, as_of):
    if not isinstance(supplied, dict) or not all(isinstance(k, str) for k in supplied):
        raise ValueError("timestamps must be an issue-to-settled-at JSON object")
    timestamps = {issue: parse_time(value) for issue, value in supplied.items()}
    if as_of.tzinfo is None:
        raise ValueError("as-of time must include an explicit timezone")
    as_of = as_of.astimezone(timezone.utc)
    db = sqlite3.connect(ledger_path.resolve().as_uri() + "?mode=ro", uri=True)
    try:
        if db.execute("PRAGMA user_version").fetchone()[0] != VERSION:
            raise ValueError("unsupported ledger schema")
        rows = list(db.execute("SELECT issue, phase, predictions_json FROM rounds ORDER BY position"))
    finally:
        db.close()
    known = {issue for issue, _, _ in rows}
    if set(timestamps) - known:
        raise ValueError("timestamps contain issues absent from the ledger")
    ordered_times = [timestamps[issue] for issue, _, _ in rows if issue in timestamps]
    if any(a > b for a, b in zip(ordered_times, ordered_times[1:])):
        raise ValueError("settled timestamps contradict ledger chronology")
    lower = as_of - 2 * DAY
    cutoff = as_of - DAY
    latest, previous = [], []
    by_date = defaultdict(list)
    for issue, phase, payload in rows:
        stamp = timestamps.get(issue)
        if stamp is None or not lower < stamp <= as_of:
            continue
        record = (phase, json.loads(payload))
        (latest if stamp > cutoff else previous).append(record)
        by_date[stamp.date().isoformat()].append(record)
    coverage = {
        "ledger_records": len(rows), "trusted_timestamp_records": len(timestamps),
        "without_trusted_timestamp": len(rows) - len(timestamps),
        "timestamped_after_as_of": sum(ts > as_of for ts in timestamps.values()),
        "status": "unavailable" if not timestamps else "partial" if len(timestamps) != len(rows) else "all_ledger_rows_timestamped",
        "complete_game_feed_claimed": False,
    }
    def section(records, start, end):
        result = _summary(records)
        if not timestamps:
            result["status"] = "unavailable"
        result.update(start_exclusive=start.isoformat(), end_inclusive=end.isoformat())
        return result
    a, b = section(latest, cutoff, as_of), section(previous, lower, cutoff)
    delta = {}
    for model in sorted(set(a["results"]) & set(b["results"])):
        delta[model] = {}
        for task in TASKS:
            av = a["results"][model][task]["accuracy"]
            bv = b["results"][model][task]["accuracy"]
            delta[model][task] = 100 * (av - bv) if av is not None and bv is not None else None
    return {
        "kind": "offline_simulation_only",
        "as_of_utc": as_of.isoformat(),
        "coverage": coverage, "latest_24h": a, "previous_24h": b,
        "change_percentage_points": delta,
        "utc_calendar_day_segments_within_48h": {date: _summary(records) for date, records in sorted(by_date.items())},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ledger", required=True, type=Path)
    parser.add_argument("--settled-at", required=True, type=Path,
                        help="Trusted issue-to-ISO-8601-settlement JSON; do not use ingest/fallback times")
    parser.add_argument("--as-of", required=True, help="Explicit ISO 8601 timestamp with timezone")
    args = parser.parse_args()
    try:
        supplied = json.loads(args.settled_at.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
        result = compare(args.ledger, supplied, parse_time(args.as_of))
        print(json.dumps(result, indent=2, allow_nan=False))
    except (ValueError, OSError, sqlite3.Error) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
