import { useReducer } from 'react';
import demo from '../data/wingoHistoricalReplay.json';
import { firstReplayState, replayStep, replayView } from '../utils/replayState.js';

const resultsLabel = { true: 'Correct', false: 'Incorrect' };

export default function HistoricalReplay() {
  const rounds = demo.rounds;
  const [state, dispatch] = useReducer((current, action) => replayStep(current, action, rounds.length), firstReplayState);
  const view = replayView(rounds[state.index], state.revealed);
  const last = state.index === rounds.length - 1;
  return (
    <section className="glass-panel backtest-panel" aria-labelledby="historical-replay-title">
      <p className="backtest-kicker">HISTORICAL SIMULATION ONLY</p>
      <h2 id="historical-replay-title" className="font-heading">Prediction replay</h2>
      <p>See the locked model’s pick first, then reveal what actually happened. These six past rounds are not live predictions or betting signals.</p>
      <p>Big–Small model: {demo.sideModel.replaceAll('_', ' ')} · Exact digit model: {demo.digitModel.replaceAll('_', ' ')}</p>
      <p className="backtest-replay-round">Round {state.index + 1} of {rounds.length} · {view.issue}</p>
      <div className="backtest-replay-box">
        <div>
          <strong>Simulated pick</strong>
          <p>{view.predictionSide} · Digit {view.predictionDigit}</p>
        </div>
        <div aria-live="polite">
          {state.revealed ? <>
            <strong>Actual result</strong>
            <p>{view.actualSide} · Digit {view.actualDigit}</p>
            <p>Big–Small: {resultsLabel[view.sideCorrect]} · Exact digit: {resultsLabel[view.digitCorrect]}</p>
          </> : <p>Result hidden until you reveal it.</p>}
        </div>
      </div>
      <div className="backtest-replay-actions">
        <button type="button" className="backtest-link" onClick={() => dispatch(!state.revealed ? 'reveal' : last ? 'restart' : 'next')}>
          {!state.revealed ? 'Reveal result' : last ? 'Replay from start' : 'Next round'}
        </button>
      </div>
    </section>
  );
}
