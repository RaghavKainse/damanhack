import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firstReplayState, replayStep, replayView } from '../src/utils/replayState.js';

const demo = JSON.parse(readFileSync(new URL('../src/data/wingoHistoricalReplay.json', import.meta.url)));
assert.equal(demo.kind, 'historical_simulation_only');
assert.equal(demo.rounds.length, 6);
assert.deepEqual(demo.rounds.map(r => r.issue), [...new Set(demo.rounds.map(r => r.issue))].sort());
for (const row of demo.rounds) {
  assert.ok(row.previousIssue < row.issue);
  assert.ok(Number.isInteger(row.predictionDigit) && row.predictionDigit >= 0 && row.predictionDigit < 10);
  assert.ok(Number.isInteger(row.actualDigit) && row.actualDigit >= 0 && row.actualDigit < 10);
  const hidden = replayView(row, false);
  assert.deepEqual(Object.keys(hidden), ['issue', 'predictionSide', 'predictionDigit']);
  const shown = replayView(row, true);
  assert.equal(shown.actualDigit, row.actualDigit);
  assert.equal(shown.digitCorrect, row.actualDigit === row.predictionDigit);
  assert.equal(shown.sideCorrect, row.predictionSide === (row.actualDigit < 5 ? 'Small' : 'Big'));
}
let state = firstReplayState;
for (let index = 0; index < demo.rounds.length; index += 1) {
  assert.deepEqual(state, { index, revealed: false });
  assert.equal(replayStep(state, 'next', demo.rounds.length), state);
  state = replayStep(state, 'reveal', demo.rounds.length);
  assert.deepEqual(state, { index, revealed: true });
  state = replayStep(state, 'next', demo.rounds.length);
}
assert.deepEqual(state, { index: demo.rounds.length - 1, revealed: true });
assert.equal(replayStep(state, 'restart', demo.rounds.length), firstReplayState);
console.log('Historical simulation replay: six rounds, reveal gate, picks and outcomes verified');
