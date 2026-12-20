// UI ordering only. Historical fixture results are bundled, not secret.
export const firstReplayState = { index: 0, revealed: false };

export function replayStep(state, action, length) {
  if (action === 'reveal' && state.index < length && !state.revealed) {
    return { ...state, revealed: true };
  }
  if (action === 'next' && state.revealed && state.index + 1 < length) {
    return { index: state.index + 1, revealed: false };
  }
  if (action === 'restart') return firstReplayState;
  return state;
}

export function replayView(round, revealed) {
  const { issue, predictionSide, predictionDigit } = round;
  const summary = { issue, predictionSide, predictionDigit };
  if (!revealed) return summary;
  const actualDigit = round.actualDigit;
  const actualSide = actualDigit >= 5 ? 'Big' : 'Small';
  return { ...summary, actualSide, actualDigit,
    sideCorrect: predictionSide === actualSide,
    digitCorrect: predictionDigit === actualDigit };
}
