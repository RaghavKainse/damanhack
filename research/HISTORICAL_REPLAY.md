# Historical prediction replay

On the research branch, `/backtest` includes six chronological rounds from the beginning of the locked final holdout. Both picks come from the validation-selected predictive model. The generator checks the locked data digest and replays each known outcome only after generating its pick. It does not use the live feed, MongoDB, or a newly selected model.

Run from the repository root:

```sh
python3 research/generate_replay_fixture.py > /tmp/wingo-replay.json
cmp /tmp/wingo-replay.json src/data/wingoHistoricalReplay.json
node tests/replay_state.test.js
```

The actual result is hidden in the interface until **Reveal result**, not encrypted or otherwise secret; it is shipped in the static historical fixture. No new results or daily accuracy metrics are inferred from this sample.
