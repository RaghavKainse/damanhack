# WinGo simulation research

This directory is separate from live prediction, wagering, storage services, and scraping. It needs Python 3.10+ and the standard library only. No network calls are made by the evaluator.

```sh
python3 -m unittest discover -s research -p 'test_*.py'
python3 research/backtest.py --output /tmp/wingo-first-run.json
```

The locked result is [dashboard/report.json](dashboard/report.json). Use a new output filename each time; the CLI refuses to overwrite a report. To audit a later snapshot, pass the latest previous report and the downloaded **historical** inputs explicitly:

```sh
python3 research/backtest.py --store /path/to/new/learning_store.json \
  --seed-history /path/to/seedHistory.js \
  --prior-report research/dashboard/report.json \
  --output /tmp/wingo-next-run.json
```

If the input has not added any new rounds, stop rather than repeat experiments. Never replace prior scores. Duplicate IDs deduplicate; conflicting outcomes or a changed historical prefix fail closed. A non-append revision needs a separately documented benchmark, not a silently reset holdout. New results are scored before being used for subsequent predictions. Reports include a separately scored `fresh_append` section on extension runs so cumulative accuracy cannot hide performance on fresh data. The standalone dashboard shows the original locked run; subsequent reports can be inspected as JSON.

## Per-round SQLite audit ledger (optional)

Add `--ledger /private/path/wingo-rounds.sqlite` to the offline command and reuse the same database when a verified historical snapshot is extended. Keep the database and timestamped output reports outside the repo. For example:

```sh
python3 research/backtest.py --ledger /private/path/wingo-rounds.sqlite \
  --output /private/path/first.json
python3 research/backtest.py --ledger /private/path/wingo-rounds.sqlite \
  --store /path/to/new/learning_store.json --seed-history /path/to/seedHistory.js \
  --prior-report /private/path/first.json --output /private/path/second.json
```

The `rounds` table keeps the round ID, prefix length, previous settled ID, actual digit, evaluation phase, initial/fresh label and each functioning model's simulated Big–Small and exact-digit picks and hits. These are **offline walk-forward picks**, not timestamps proving a prediction existed before the original live draw. Picks use only the earlier chronological prefix; the settled result scores them, then updates model state. Reruns replay the prefix to rebuild model state and reports but never overwrite or duplicate ledger entries. An append is transactional. A revised or incomplete stored prefix, a mismatching prior report, or an unsupported schema is rejected. To continue after a successful append use the newest report, not the older first report. Warm-up picks are stored for inspection, not counted as evaluation scores.

## Offline 24-hour comparison

Run this only against saved, settled simulation inputs with verified settlement timestamps:

```sh
python3 research/compare_24h.py --ledger /private/path/wingo-rounds.sqlite \
  --settled-at /private/path/verified-settled-at.json \
  --as-of 2026-12-20T19:00:00+05:30
```

The timestamp file is a JSON object keyed by ledger issue ID, with a timezone-aware ISO 8601 settlement time for each supplied issue. Verify those times independently; do not derive them from IDs, fallback ingestion times, or today's clock. An empty object means timestamps are unavailable. The report uses the two non-overlapping intervals `(as-of - 24h, as-of]` and `(as-of - 48h, as-of - 24h]`, plus UTC calendar-day segments clipped to that 48-hour range. It reports model and baseline hits/sample, percentage-point changes, and timestamp coverage. No-data results have null accuracy, and even fully timestamped ledger rows do not prove complete game-feed coverage. Warm-up rows are counted for coverage but excluded from accuracy. No input database is changed or pruned.

## Locked snapshot

The sources are the tracked `data/learning_store.json` and `src/data/seedHistory.js` at main commit `88e01ed7fcedb2abbfc5490729ed16052904f109`. Together they supply 1,553 rows (including duplicates). The 30-second game has 1,323 eligible unique settled outcomes across seven observed dates, November 5–24, 2026. The run discarded 215 duplicate 30-second rows and 15 rows from the 1-minute game. No result was scraped, imputed, or manufactured. The history is incomplete; audit records, snapshots of learned weights, and legacy model scores are not inputs.

- Big–Small: digits 0–4 Small, 5–9 Big. Exact digit: one top pick, not a three-number basket.
- Split: 600 warm-up, 350 chronological selection, 373 final holdout. The history was already in the repository; this is a holdout for the protocol, not an independent prospective trial. The validation chooser sees only its own split. Holdout failures cannot cause a new winner to be selected.
- Compare seeded uniform random and empirical expanding frequency against fixed rolling-frequency, first- and second-order Markov, and regularized online multiclass softmax. Every attempted model appears, even when it fails or loses to baseline. Predictions update from settled outcomes only; sequence features reset across missing rounds and dates.
- Metrics: hits/sample, nominal Wilson intervals, Brier score, log loss and calibration bins for each task, plus diagnostic Monte Carlo comparisons. Hit intervals assume independence and are not betting confidence. Calibration is observed here, not a warranty.
- Exploratory diagnostics: digit uniformity p = 0.925; adjacent Big/Small label exchangeability p = 0.632. Neither detected a deviation at the predeclared 0.025-per-test threshold. This is not proof that the process is random or fair.

| Experiment | Final Big–Small | Final exact digit |
|---|---:|---:|
| Uniform random (seeded) | 187/373 = 50.13% | 54/373 = 14.48% |
| Expanding-frequency baseline | 197/373 = 52.82% | 42/373 = 11.26% |
| Rolling frequency (96) | 191/373 = 51.21% | 27/373 = 7.24% |
| Markov-1 | 187/373 = 50.13% | 23/373 = 6.17% |
| Markov-2 | 187/373 = 50.13% | 33/373 = 8.85% |
| Online softmax | 182/373 = 48.79% | 34/373 = 9.12% |

Markov-1 was the validation-selected predictive model for both tasks. Its Big–Small nominal interval was 45.08%–55.18%, and it did not beat sampled chance. For exact digits the validation-selected overall strategy was the uniform baseline; 14.48% is one sampled realization, not its expected rate of 10%. The two baselines and all model rows are included so no holdout winner is retroactively promoted. No evidence here supports chasing the 70% target on this snapshot.

## Repo audit and scope

- Isolated disk-backed unit-test fixtures so tests do not rewrite tracked reports or use a production database. The seeded synthetic smoke test now verifies structural behavior without presenting synthetic accuracy as historical performance.
- The legacy browser replay no longer uses the live learned weights to score past rounds or claims an independent holdout. Removed synthetic fallback intervals and empty-sample coverage/probability scores in its summary.
- Legacy server backfill audits can still pass a globally warmed learner into retrospective calls. Some older standalone benchmark scripts substitute Markov probabilities for ensemble calibration. Those routes and results are **not used or deployed** by this research project; the live server and routes were not migrated.
- Verified locally: 41 prediction engine tests, 6 unrelated Aviator engine tests, 1,000 seeded smoke rounds, 10 Python tests, Vite production build, no changes in tracked `data/`, and the browser dashboard's validation/holdout switch. These verify software behavior, not a real-world forecasting edge.
- CI validates subsequent research branch inputs and preserves logs as artifacts. Periodic checks use committed historical snapshots only and stop when no new evidence justifies retraining.
