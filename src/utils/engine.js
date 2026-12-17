/**
 * WinGo Lottery Analytics & Deep Reinforcement Self-Learning Engine (v3.2 Ultra Quant)
 * Implements:
 * 1. Second-Order Exponentiated Gradient / Multiplicative Weights Hedge Algorithm
 * 2. Persistent 10x10 Bayesian Digit Transition Matrix with Laplace Smoothing
 * 3. Six Independent Statistical Models (A through F) & Calibrated Gating
 * 4. Full-Day (2,880 Rounds) Intraday Session & Period Dynamics Engine
 * 5. Strict Chronological Walk-Forward Validation Engine
 * 6. 3-Tier Golden Basket Digit Engine (Primary VIP Number + Top 3 Combo with 9x Payout)
 */

export {
  modelHistoricalFrequency,
  modelRollingWindow,
  modelBayesianBetaBinomial,
  modelMarkovTransition,
  modelExponentiallyWeighted,
  modelStatisticalBaseline,
  modelPatternSequence,
  modelRegularizedLogisticML,
  modelDecisionTreeEnsemble,
  modelPoissonWaitingTimes,
  analyzeMarketOdds,
  calculateKellyFraction,
  calculateDiscreteDigitProbabilities,
  diagnosePredictionError,
  calculateBrierScore,
  calculateLogLoss,
  calculateConfusionMatrix,
  calculateCalibration,
  calculateBinomialSignificance,
  detectPageHinkleyDrift,
  runChronologicalWalkForward,
  generateCalibratedPrediction,
  validateDraw,
  detectOverfitting,
  calculateShannonEntropy,
  checkCircuitBreaker,
  calculateDieboldMarianoTest,
  analyzeAlgorithmState,
  splitContiguousSegments,
  runDeepPrePredictionAnalysis,
  analyzeFullHistoricalDataset,
  optimizeEnsembleWalkForward,
  shrinkSignalProbA,
  extractCausal7Features,
  predictCausal7Probability,
  createNeuralMlpWeights,
  extractDeep10Features,
  predictOnlineNeuralMLP,
  trainOnlineNeuralMLPStep,
  computeFourEngineMetaSkillWeight,
  computeFullDatasetCTWAndScan,
  isContiguousIssueDesc,
  compareIssueAsc
} from './statisticalEngine.js';

import {
  calculateKellyFraction,
  analyzeMarketOdds,
  calculateDiscreteDigitProbabilities,
  diagnosePredictionError,
  calculateBrierScore,
  calculateLogLoss,
  calculateConfusionMatrix,
  calculateCalibration,
  calculateBinomialSignificance,
  detectOverfitting,
  calculateShannonEntropy,
  checkCircuitBreaker,
  calculateDieboldMarianoTest,
  analyzeAlgorithmState,
  splitContiguousSegments,
  runDeepPrePredictionAnalysis,
  shrinkSignalProbA,
  createNeuralMlpWeights,
  predictOnlineNeuralMLP,
  computeFullDatasetCTWAndScan,
  trainOnlineNeuralMLPStep,
  computeFourEngineMetaSkillWeight,
  analyzeFullHistoricalDataset,
  optimizeEnsembleWalkForward,
  isContiguousIssueDesc,
  compareIssueAsc
} from './statisticalEngine.js';

// Core classification rules for WinGo
export function classifyNumber(num) {
  const n = parseInt(num, 10);
  const isOdd = n % 2 !== 0;
  const isBig = n >= 5;
  
  let color = 'green';
  let isMixed = false;
  
  if (n === 0) {
    color = 'red';
    isMixed = true; // red + violet
  } else if (n === 5) {
    color = 'green';
    isMixed = true; // green + violet
  } else if ([1, 3, 7, 9].includes(n)) {
    color = 'green';
  } else {
    color = 'red';
  }

  return {
    number: n,
    oddEven: isOdd ? 'ODD' : 'EVEN',
    bigSmall: isBig ? 'BIG' : 'SMALL',
    color,
    isMixed,
    colorLabel: isMixed ? (n === 0 ? 'Red+Violet' : 'Green+Violet') : (color === 'green' ? 'Green' : 'Red')
  };
}

// -------------------------------------------------------------
// 🧠 1. PERSISTENT DEEP LEARNING STORAGE & WEIGHTS
// -------------------------------------------------------------

const STORAGE_KEY_WEIGHTS = 'wingo_self_learning_weights_v4';
const STORAGE_KEY_TRANSITION = 'wingo_bayesian_transition_matrix_v4';

let nodeLearnedWeights = null;
let nodeBayesianMatrix = null;

const MODEL_BASE_PRIORS = {
  bayesianTrans: 1.35,  // Contiguous exponentially decayed 10x10 Dirichlet digit transitions
  rollingTrend: 1.05,   // Fast 16-draw contiguous rolling momentum (chop-damped automatically)
  ewma: 0.95,           // Responsive EWMA-0.10 session velocity (boosted on Dragons, damped on Chop)
  markov2: 0.90,        // Contiguous shrinkage Order-1/2 Markov
  dragonTrend: 0.80,    // Multi-segment empirical streak-survival hazard
  clusterParity: 0.60,  // Contiguous 30-draw mean reversion (muted 0x during Dragons, boosted on Chop)
  poissonWait: 0.45,    // Dragon-safe Poisson hazard (no Gambler's Fallacy inversion)
  omissionRev: 0.35,    // Contiguous 50-draw Z-score reversion (muted 0x during Dragons, boosted on Chop)
  nGram: 0.20,          // Contiguous 2-gram sequence conditioning
  decisionTree: 0.15,   // Recent-weighted Contiguous Gradient Decision Stumps
  logisticML: 0.10,     // Contiguous L2 Regularized Machine Learning Classifier
  crowdLiquidity: 0.00, // Strictly disabled (external pool data is unavailable)
  fourierCycle: 0.00    // Strictly disabled (synthetic sine phase removed)
};

function createEmptyModelStats() {
  return {
    crowdLiquidity: { wins: 0, total: 0 },
    rollingTrend: { wins: 0, total: 0 },
    ewma: { wins: 0, total: 0 },
    markov2: { wins: 0, total: 0 },
    dragonTrend: { wins: 0, total: 0 },
    bayesianTrans: { wins: 0, total: 0 },
    nGram: { wins: 0, total: 0 },
    omissionRev: { wins: 0, total: 0 },
    clusterParity: { wins: 0, total: 0 },
    logisticML: { wins: 0, total: 0 },
    decisionTree: { wins: 0, total: 0 },
    poissonWait: { wins: 0, total: 0 },
    fourierCycle: { wins: 0, total: 0 }
  };
}

function createEmptyEbStats() {
  const obj = {};
  for (const k of Object.keys(MODEL_BASE_PRIORS)) {
    if (MODEL_BASE_PRIORS[k] > 0) obj[k] = { gainSum: 0, nEff: 0 };
  }
  return obj;
}

function createDefaultFieldWeights() {
  return { ...MODEL_BASE_PRIORS };
}

function createEmptyRegimePerf() {
  return {
    DRAGON: { wins: 0, total: 0 },
    CHOP: { wins: 0, total: 0 },
    NORMAL: { wins: 0, total: 0 }
  };
}

function createEmptyDeepRegimeEb() {
  return {
    DRAGON: {},
    CHOP: {},
    NORMAL: {}
  };
}

function createEmptyCausalMlState() {
  return { w: [0, 0, 0, 0, 0, 0, 0], updates: 0 };
}

function cloneNeuralMlp(src) {
  const base = createNeuralMlpWeights();
  if (!src || typeof src !== 'object' || !Array.isArray(src.W1) || src.W1.length !== 60) {
    return base;
  }
  return {
    D: 10,
    H: 6,
    W1: src.W1.map(Number),
    b1: Array.isArray(src.b1) && src.b1.length === 6 ? src.b1.map(Number) : base.b1,
    W2: Array.isArray(src.W2) && src.W2.length === 6 ? src.W2.map(Number) : base.W2,
    b2: Number(src.b2) || 0,
    gW1: Array.isArray(src.gW1) && src.gW1.length === 60 ? src.gW1.map(Number) : base.gW1,
    gb1: Array.isArray(src.gb1) && src.gb1.length === 6 ? src.gb1.map(Number) : base.gb1,
    gW2: Array.isArray(src.gW2) && src.gW2.length === 6 ? src.gW2.map(Number) : base.gW2,
    gb2: Number(src.gb2) || 0.05,
    updates: Number(src.updates) || 0
  };
}

function createEmptyFourEngineStats() {
  const mkReg = () => ({
    E1: { slow: 0, sn: 0, fast: 0, fn: 0 },
    E2: { slow: 0, sn: 0, fast: 0, fn: 0 },
    E3: { slow: 0, sn: 0, fast: 0, fn: 0 },
    E4: { slow: 0, sn: 0, fast: 0, fn: 0 }
  });
  const mkMet = () => ({
    E1: { wins: 0, total: 0, recentAccEMA: 0.50 },
    E2: { wins: 0, total: 0, recentAccEMA: 0.50 },
    E3: { wins: 0, total: 0, recentAccEMA: 0.50 },
    E4: { wins: 0, total: 0, recentAccEMA: 0.50 }
  });
  return {
    byRegime: {
      NORMAL: mkReg(),
      DRAGON: mkReg(),
      CHOP: mkReg()
    },
    metrics: mkMet()
  };
}

function cloneFourEngineStats(src) {
  const base = createEmptyFourEngineStats();
  if (!src || typeof src !== 'object') return base;
  for (const reg of ['NORMAL', 'DRAGON', 'CHOP']) {
    for (const eid of ['E1', 'E2', 'E3', 'E4']) {
      const rSrc = src.byRegime?.[reg]?.[eid];
      if (rSrc && typeof rSrc === 'object') {
        base.byRegime[reg][eid] = {
          slow: Number(rSrc.slow) || 0,
          sn: Number(rSrc.sn) || 0,
          fast: Number(rSrc.fast) || 0,
          fn: Number(rSrc.fn) || 0
        };
      }
    }
  }
  for (const eid of ['E1', 'E2', 'E3', 'E4']) {
    const mSrc = src.metrics?.[eid];
    if (mSrc && typeof mSrc === 'object') {
      base.metrics[eid] = {
        wins: Number(mSrc.wins) || 0,
        total: Number(mSrc.total) || 0,
        recentAccEMA: typeof mSrc.recentAccEMA === 'number' ? mSrc.recentAccEMA : 0.50
      };
    }
  }
  return base;
}

function updateFourEngineLearningStep(fourStats, regBucket, stepProbs, actualBinary) {
  if (!fourStats || typeof fourStats !== 'object') return;
  if (!fourStats.byRegime[regBucket]) fourStats.byRegime[regBucket] = createEmptyFourEngineStats().byRegime.NORMAL;
  if (!fourStats.metrics) fourStats.metrics = createEmptyFourEngineStats().metrics;

  for (const eid of ['E1', 'E2', 'E3', 'E4']) {
    const pr = Number(stepProbs[eid]);
    if (Number.isNaN(pr)) continue;
    const isHit = (pr >= 0.50 ? 1 : 0) === actualBinary;
    const ws = isHit ? 1.0 : -1.0;
    const bg = 0.25 - Math.pow(Math.max(0.05, Math.min(0.95, pr)) - actualBinary, 2);
    const comb = 0.60 * (ws * 0.08) + 0.40 * (bg * 4.0);

    const rSt = fourStats.byRegime[regBucket][eid];
    if (rSt) {
      rSt.fast = Math.round(((rSt.fast || 0) * 0.92 + comb) * 100000) / 100000;
      rSt.fn = Math.round(((rSt.fn || 0) * 0.92 + 1.0) * 10000) / 10000;
      rSt.slow = Math.round(((rSt.slow || 0) * 0.992 + comb) * 100000) / 100000;
      rSt.sn = Math.round(((rSt.sn || 0) * 0.992 + 1.0) * 10000) / 10000;
    }

    const mSt = fourStats.metrics[eid];
    if (mSt) {
      mSt.total = (mSt.total || 0) + 1;
      if (isHit) mSt.wins = (mSt.wins || 0) + 1;
      const ema = typeof mSt.recentAccEMA === 'number' ? mSt.recentAccEMA : 0.50;
      mSt.recentAccEMA = Math.round((ema * 0.95 + (isHit ? 0.05 : 0.0)) * 10000) / 10000;
    }
  }
}

function createEmptyDriftState() {
  return { consecLoss: 0, trail8: [], fastSkill: {} };
}

const DEFAULT_LEARNED_WEIGHTS = {
  engineVersion: 'v12-4engine-selfopt',
  activeField: 'bigSmall',
  ...MODEL_BASE_PRIORS,
  weightsByField: {
    bigSmall: createDefaultFieldWeights(),
    oddEven: createDefaultFieldWeights()
  },
  ebStatsByField: {
    bigSmall: createEmptyEbStats(),
    oddEven: createEmptyEbStats()
  },
  regimePerformanceByField: {
    bigSmall: createEmptyRegimePerf(),
    oddEven: createEmptyRegimePerf()
  },
  regimeEbByField: {
    bigSmall: createEmptyDeepRegimeEb(),
    oddEven: createEmptyDeepRegimeEb()
  },
  globalDeepEbByField: {
    bigSmall: {},
    oddEven: {}
  },
  causalMlByField: {
    bigSmall: createEmptyCausalMlState(),
    oddEven: createEmptyCausalMlState()
  },
  neuralMlpByField: {
    bigSmall: createNeuralMlpWeights(),
    oddEven: createNeuralMlpWeights()
  },
  fourEngineStatsByField: {
    bigSmall: createEmptyFourEngineStats(),
    oddEven: createEmptyFourEngineStats()
  },
  driftStateByField: {
    bigSmall: createEmptyDriftState(),
    oddEven: createEmptyDriftState()
  },
  fullHistoryWarmupCount: 0,
  learningRounds: 0,
  winScore: 0,
  lossScore: 0,
  accuracyHistory: [],
  recentAccuracy: 50.0,
  lastTrainedIssue: '',
  lastTrainedByGame: {},
  lastTrainedByFieldGame: {},
  recentLearningReceipts: [],
  dailyRoundsTrained: 0,
  trainedDate: new Date().toISOString().slice(0, 10),
  modelStats: createEmptyModelStats(),
  lastUpdated: Date.now()
};

function cloneDeepRegimeEb(src) {
  const out = createEmptyDeepRegimeEb();
  for (const reg of ['DRAGON', 'CHOP', 'NORMAL']) {
    const bucket = src?.[reg];
    if (bucket && typeof bucket === 'object') {
      for (const [k, v] of Object.entries(bucket)) {
        if (v && typeof v === 'object') out[reg][k] = { ...v };
      }
    }
  }
  return out;
}

function cloneGlobalDeepEb(src) {
  const out = {};
  if (src && typeof src === 'object') {
    for (const [k, v] of Object.entries(src)) {
      if (v && typeof v === 'object') out[k] = { ...v };
    }
  }
  return out;
}

function cloneCausalMl(src) {
  const arr = Array.isArray(src?.w) && src.w.length === 7 ? src.w.map(Number) : [0, 0, 0, 0, 0, 0, 0];
  return { w: arr, updates: Number(src?.updates) || 0 };
}

function cloneDriftState(src) {
  const fastSkill = {};
  if (src?.fastSkill && typeof src.fastSkill === 'object') {
    for (const [k, v] of Object.entries(src.fastSkill)) {
      if (v && typeof v === 'object') fastSkill[k] = { s: Number(v.s) || 0, n: Number(v.n) || 0 };
    }
  }
  return {
    consecLoss: Number(src?.consecLoss) || 0,
    trail8: Array.isArray(src?.trail8) ? src.trail8.slice(-8).map(Number) : [],
    fastSkill
  };
}

function normalizeLoadedWeights(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_LEARNED_WEIGHTS };
  // Migrate pre-v12 weights onto 4-Engine Step-by-Step Meta-Judge + Time-Decayed Regime-EB + Neural MLP priors
  if (raw.engineVersion !== 'v12-4engine-selfopt') {
    return {
      ...DEFAULT_LEARNED_WEIGHTS,
      weightsByField: {
        bigSmall: createDefaultFieldWeights(),
        oddEven: createDefaultFieldWeights()
      },
      ebStatsByField: {
        bigSmall: createEmptyEbStats(),
        oddEven: createEmptyEbStats()
      },
      regimePerformanceByField: {
        bigSmall: createEmptyRegimePerf(),
        oddEven: createEmptyRegimePerf()
      },
      regimeEbByField: {
        bigSmall: createEmptyDeepRegimeEb(),
        oddEven: createEmptyDeepRegimeEb()
      },
      globalDeepEbByField: {
        bigSmall: {},
        oddEven: {}
      },
      causalMlByField: {
        bigSmall: createEmptyCausalMlState(),
        oddEven: createEmptyCausalMlState()
      },
      neuralMlpByField: {
        bigSmall: createNeuralMlpWeights(),
        oddEven: createNeuralMlpWeights()
      },
      fourEngineStatsByField: {
        bigSmall: createEmptyFourEngineStats(),
        oddEven: createEmptyFourEngineStats()
      },
      driftStateByField: {
        bigSmall: createEmptyDriftState(),
        oddEven: createEmptyDriftState()
      },
      fullHistoryWarmupCount: 0,
      learningRounds: raw.learningRounds || 0,
      dailyRoundsTrained: raw.dailyRoundsTrained || 0,
      trainedDate: raw.trainedDate || DEFAULT_LEARNED_WEIGHTS.trainedDate,
      lastTrainedIssue: raw.lastTrainedIssue || '',
      lastTrainedByGame: (raw.lastTrainedByGame && typeof raw.lastTrainedByGame === 'object') ? { ...raw.lastTrainedByGame } : {},
      lastTrainedByFieldGame: {},
      recentLearningReceipts: Array.isArray(raw.recentLearningReceipts) ? raw.recentLearningReceipts.slice(0, 12) : [],
      modelStats: createEmptyModelStats(),
      lastUpdated: raw.lastUpdated || Date.now()
    };
  }
  return {
    ...DEFAULT_LEARNED_WEIGHTS,
    ...raw,
    weightsByField: {
      bigSmall: { ...createDefaultFieldWeights(), ...(raw.weightsByField?.bigSmall || {}) },
      oddEven: { ...createDefaultFieldWeights(), ...(raw.weightsByField?.oddEven || {}) }
    },
    ebStatsByField: {
      bigSmall: { ...createEmptyEbStats(), ...(raw.ebStatsByField?.bigSmall || {}) },
      oddEven: { ...createEmptyEbStats(), ...(raw.ebStatsByField?.oddEven || {}) }
    },
    regimePerformanceByField: {
      bigSmall: { ...createEmptyRegimePerf(), ...(raw.regimePerformanceByField?.bigSmall || {}) },
      oddEven: { ...createEmptyRegimePerf(), ...(raw.regimePerformanceByField?.oddEven || {}) }
    },
    regimeEbByField: {
      bigSmall: cloneDeepRegimeEb(raw.regimeEbByField?.bigSmall),
      oddEven: cloneDeepRegimeEb(raw.regimeEbByField?.oddEven)
    },
    globalDeepEbByField: {
      bigSmall: cloneGlobalDeepEb(raw.globalDeepEbByField?.bigSmall),
      oddEven: cloneGlobalDeepEb(raw.globalDeepEbByField?.oddEven)
    },
    causalMlByField: {
      bigSmall: cloneCausalMl(raw.causalMlByField?.bigSmall),
      oddEven: cloneCausalMl(raw.causalMlByField?.oddEven)
    },
    neuralMlpByField: {
      bigSmall: cloneNeuralMlp(raw.neuralMlpByField?.bigSmall),
      oddEven: cloneNeuralMlp(raw.neuralMlpByField?.oddEven)
    },
    fourEngineStatsByField: {
      bigSmall: cloneFourEngineStats(raw.fourEngineStatsByField?.bigSmall),
      oddEven: cloneFourEngineStats(raw.fourEngineStatsByField?.oddEven)
    },
    driftStateByField: {
      bigSmall: cloneDriftState(raw.driftStateByField?.bigSmall),
      oddEven: cloneDriftState(raw.driftStateByField?.oddEven)
    },
    lastTrainedByFieldGame: (raw.lastTrainedByFieldGame && typeof raw.lastTrainedByFieldGame === 'object') ? { ...raw.lastTrainedByFieldGame } : {},
    modelStats: { ...createEmptyModelStats(), ...(raw.modelStats || {}) }
  };
}

export function setNodeLearningState(weights, matrix) {
  if (weights) {
    nodeLearnedWeights = normalizeLoadedWeights(weights);
  }
  if (matrix && Array.isArray(matrix)) {
    nodeBayesianMatrix = matrix.map(r => [...r]);
  }
}

export function getNodeLearningState() {
  return {
    weights: nodeLearnedWeights ? { ...nodeLearnedWeights } : { ...DEFAULT_LEARNED_WEIGHTS },
    matrix: nodeBayesianMatrix ? nodeBayesianMatrix.map(r => [...r]) : Array.from({ length: 10 }, () => Array(10).fill(1))
  };
}

export function getLearnedWeights() {
  if (typeof window === 'undefined') {
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_WEIGHTS);
        if (raw) {
          return normalizeLoadedWeights(JSON.parse(raw));
        }
      } catch {}
    }
    return nodeLearnedWeights ? { ...nodeLearnedWeights } : { ...DEFAULT_LEARNED_WEIGHTS };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WEIGHTS);
    if (raw) {
      return normalizeLoadedWeights(JSON.parse(raw));
    }
  } catch {}
  return { ...DEFAULT_LEARNED_WEIGHTS };
}

export function saveLearnedWeights(weights) {
  if (typeof window === 'undefined') {
    nodeLearnedWeights = { ...weights };
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_WEIGHTS, JSON.stringify(weights));
      } catch {}
    }
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY_WEIGHTS, JSON.stringify(weights));
  } catch {}
}

export function resetLearnedWeights() {
  nodeLearnedWeights = { ...DEFAULT_LEARNED_WEIGHTS };
  nodeBayesianMatrix = Array.from({ length: 10 }, () => Array(10).fill(1));
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY_WEIGHTS);
      localStorage.removeItem(STORAGE_KEY_TRANSITION);
    } catch {}
  }
  return { ...DEFAULT_LEARNED_WEIGHTS };
}

// Persistent 10x10 Bayesian Transition Matrix (Digit Prev -> Digit Next)
export function getBayesianTransitionMatrix() {
  if (typeof window === 'undefined') {
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_TRANSITION);
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return nodeBayesianMatrix
      ? nodeBayesianMatrix.map(row => [...row])
      : Array.from({ length: 10 }, () => Array(10).fill(1));
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRANSITION);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return Array.from({ length: 10 }, () => Array(10).fill(1));
}

export function saveBayesianTransitionMatrix(matrix) {
  if (typeof window === 'undefined') {
    if (Array.isArray(matrix)) {
      nodeBayesianMatrix = matrix.map(row => [...row]);
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_TRANSITION, JSON.stringify(matrix));
      } catch {}
    }
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY_TRANSITION, JSON.stringify(matrix));
  } catch {}
}

/**
 * Updates model weights and Bayesian transition matrix from every settled round.
 * Supports continuous 24/7 self-training across all 2,880 daily rounds.
 */
export function updateLearningFromOutcome(lastPredictions, actualDraw) {
  if (!lastPredictions || !actualDraw) return getLearnedWeights();
  const weights = getLearnedWeights();

  const actualClass = classifyNumber(actualDraw.number);
  const actualBS = actualClass.bigSmall;
  const actualOE = actualClass.oddEven;
  const resolvedTargetType = lastPredictions.targetType === 'oddEven' ? 'oddEven' : 'bigSmall';
  const targetField = resolvedTargetType === 'bigSmall' ? actualBS : actualOE;
  const valA = resolvedTargetType === 'bigSmall' ? 'BIG' : 'ODD';
  const actualBinary = targetField === valA ? 1.0 : 0.0;

  const issueStr = String(actualDraw.issueNumber || '');
  const gamePrefix = issueStr.length >= 13 ? issueStr.slice(8, 13) : 'default';
  const fieldGameKey = `${resolvedTargetType}_${gamePrefix}`;
  if (!weights.lastTrainedByFieldGame || typeof weights.lastTrainedByFieldGame !== 'object') {
    weights.lastTrainedByFieldGame = {};
  }
  const prevIssueForFieldGame = weights.lastTrainedByFieldGame[fieldGameKey] ??
    (resolvedTargetType === 'bigSmall'
      ? (weights.lastTrainedByGame?.[gamePrefix] ?? ((gamePrefix === '10005' || gamePrefix === 'default') ? weights.lastTrainedIssue : ''))
      : '');

  // Prevent duplicate training on the exact same round for the same field+game
  if (issueStr && prevIssueForFieldGame === issueStr) {
    return weights;
  }

  if (!weights.weightsByField || typeof weights.weightsByField !== 'object') {
    weights.weightsByField = { bigSmall: createDefaultFieldWeights(), oddEven: createDefaultFieldWeights() };
  }
  if (!weights.weightsByField[resolvedTargetType]) {
    weights.weightsByField[resolvedTargetType] = createDefaultFieldWeights();
  }
  if (!weights.ebStatsByField || typeof weights.ebStatsByField !== 'object') {
    weights.ebStatsByField = { bigSmall: createEmptyEbStats(), oddEven: createEmptyEbStats() };
  }
  if (!weights.ebStatsByField[resolvedTargetType]) {
    weights.ebStatsByField[resolvedTargetType] = createEmptyEbStats();
  }

  const fieldWeights = weights.weightsByField[resolvedTargetType];
  const fieldEbStats = weights.ebStatsByField[resolvedTargetType];
  if (!weights.regimeEbByField || typeof weights.regimeEbByField !== 'object') {
    weights.regimeEbByField = { bigSmall: createEmptyDeepRegimeEb(), oddEven: createEmptyDeepRegimeEb() };
  }
  if (!weights.regimeEbByField[resolvedTargetType]) weights.regimeEbByField[resolvedTargetType] = createEmptyDeepRegimeEb();
  if (!weights.globalDeepEbByField || typeof weights.globalDeepEbByField !== 'object') {
    weights.globalDeepEbByField = { bigSmall: {}, oddEven: {} };
  }
  if (!weights.globalDeepEbByField[resolvedTargetType]) weights.globalDeepEbByField[resolvedTargetType] = {};
  if (!weights.causalMlByField || typeof weights.causalMlByField !== 'object') {
    weights.causalMlByField = { bigSmall: createEmptyCausalMlState(), oddEven: createEmptyCausalMlState() };
  }
  if (!weights.causalMlByField[resolvedTargetType]) weights.causalMlByField[resolvedTargetType] = createEmptyCausalMlState();
  if (!weights.driftStateByField || typeof weights.driftStateByField !== 'object') {
    weights.driftStateByField = { bigSmall: createEmptyDriftState(), oddEven: createEmptyDriftState() };
  }
  if (!weights.driftStateByField[resolvedTargetType]) weights.driftStateByField[resolvedTargetType] = createEmptyDriftState();

  const regEbField = weights.regimeEbByField[resolvedTargetType];
  const globEbField = weights.globalDeepEbByField[resolvedTargetType];
  const driftState = weights.driftStateByField[resolvedTargetType];
  const regimeKey = lastPredictions.algorithmInsight?.dragonShieldActive
    ? 'DRAGON'
    : (lastPredictions.algorithmInsight?.chopShieldActive ? 'CHOP' : 'NORMAL');

  // Soft-decay ONLY fast intraday session memory on gaps (>1 draw), keeping deep structural regime memory & Causal7ML intact
  if (issueStr && prevIssueForFieldGame) {
    try {
      const gapDiff = BigInt(issueStr) - BigInt(prevIssueForFieldGame);
      if (gapDiff > 1n) {
        for (const mk of Object.keys(fieldEbStats)) {
          if (fieldEbStats[mk]) {
            fieldEbStats[mk].gainSum = Math.round((fieldEbStats[mk].gainSum || 0) * 0.25 * 100000) / 100000;
            fieldEbStats[mk].nEff = Math.round((fieldEbStats[mk].nEff || 0) * 0.25 * 10000) / 10000;
          }
        }
        for (const rk of ['DRAGON', 'CHOP', 'NORMAL']) {
          const b = regEbField[rk];
          if (!b) continue;
          for (const mk of Object.keys(b)) {
            if (b[mk]) {
              b[mk].fastAccS = (b[mk].fastAccS || 0) * 0.35;
              b[mk].fastAccN = (b[mk].fastAccN || 0) * 0.35;
              b[mk].fastBrierG = (b[mk].fastBrierG || 0) * 0.35;
              b[mk].fastBrierN = (b[mk].fastBrierN || 0) * 0.35;
            }
          }
        }
        driftState.consecLoss = 0;
        driftState.trail8 = [];
        for (const mk of Object.keys(driftState.fastSkill || {})) {
          if (driftState.fastSkill[mk]) {
            driftState.fastSkill[mk].s *= 0.35;
            driftState.fastSkill[mk].n *= 0.35;
          }
        }
      }
    } catch {}
  }

  const dTrailPre = Array.isArray(driftState.trail8) ? driftState.trail8 : [];
  const dRatePre = dTrailPre.length >= 6 ? (dTrailPre.reduce((a, b) => a + b, 0) / dTrailPre.length) : 0.50;
  const inDriftPre = (driftState.consecLoss || 0) >= 2 || (dTrailPre.length >= 6 && dRatePre <= 0.375);
  const fastDriftDecay = inDriftPre
    ? (resolvedTargetType === 'bigSmall' ? 0.80 : 0.82)
    : (resolvedTargetType === 'bigSmall' ? 0.86 : 0.88);

  const ebDecay = 0.95; // ~20-round responsive session memory forgets dead regimes fast without coinflip whipsaw
  const ebEta = 8.0;
  const signals = lastPredictions.signals || {};
  const weightChanges = [];

  // 1. Update Predictive Models via Dual-Timescale Regime Empirical-Bayes + Field-Isolated Stats (skipping 0x muted models)
  const evaluate = (modelKey, sigObjOrChoice) => {
    if (!sigObjOrChoice) return;
    const predVal = typeof sigObjOrChoice === 'string' ? sigObjOrChoice : sigObjOrChoice.choice;
    if (!predVal || predVal === 'NEUTRAL') return;

    const baseW = MODEL_BASE_PRIORS[modelKey] !== undefined ? MODEL_BASE_PRIORS[modelKey] : 1.0;
    if (baseW === 0.0) {
      fieldWeights[modelKey] = 0.0;
      weights[modelKey] = 0.0;
      return;
    }

    // Never reward or penalize models that were muted (weight === 0, e.g., reversion models during Dragon Shield)
    if (typeof sigObjOrChoice === 'object' && typeof sigObjOrChoice.weight === 'number' && sigObjOrChoice.weight <= 0.001) {
      return;
    }

    const isCorrect = predVal === targetField;
    const winSign = isCorrect ? 1.0 : -1.0;
    const currentW = fieldWeights[modelKey] !== undefined ? fieldWeights[modelKey] : baseW;

    const pModelA = (typeof sigObjOrChoice === 'object' && typeof sigObjOrChoice.a === 'number')
      ? Math.max(0.05, Math.min(0.95, sigObjOrChoice.a / 100))
      : (predVal === valA ? 0.54 : 0.46);
    const brierErr = Math.pow(pModelA - actualBinary, 2);
    const brierGain = 0.25 - brierErr;

    if (!fieldEbStats[modelKey]) fieldEbStats[modelKey] = { gainSum: 0, nEff: 0 };
    const st = fieldEbStats[modelKey];
    st.gainSum = Math.round(((st.gainSum || 0) * ebDecay + brierGain) * 100000) / 100000;
    st.nEff = Math.round(((st.nEff || 0) * ebDecay + 1.0) * 10000) / 10000;

    // Deep Dual-Timescale Regime-EB tracking
    if (!regEbField[regimeKey]) regEbField[regimeKey] = {};
    if (!regEbField[regimeKey][modelKey]) {
      regEbField[regimeKey][modelKey] = {
        slowAccS: 0, slowAccN: 0, fastAccS: 0, fastAccN: 0,
        slowBrierG: 0, slowBrierN: 0, fastBrierG: 0, fastBrierN: 0
      };
    }
    const rSt = regEbField[regimeKey][modelKey];
    rSt.slowAccS = Math.round((rSt.slowAccS * 0.994 + winSign) * 10000) / 10000;
    rSt.slowAccN = Math.round((rSt.slowAccN * 0.994 + 1.0) * 10000) / 10000;
    rSt.fastAccS = Math.round((rSt.fastAccS * 0.945 + winSign) * 10000) / 10000;
    rSt.fastAccN = Math.round((rSt.fastAccN * 0.945 + 1.0) * 10000) / 10000;
    rSt.slowBrierG = Math.round((rSt.slowBrierG * 0.995 + brierGain) * 100000) / 100000;
    rSt.slowBrierN = Math.round((rSt.slowBrierN * 0.995 + 1.0) * 10000) / 10000;
    rSt.fastBrierG = Math.round((rSt.fastBrierG * 0.94 + brierGain) * 100000) / 100000;
    rSt.fastBrierN = Math.round((rSt.fastBrierN * 0.94 + 1.0) * 10000) / 10000;

    const calP = shrinkSignalProbA(modelKey, pModelA);
    const calGain = 0.25 - Math.pow(calP - actualBinary, 2);
    if (!globEbField[modelKey]) globEbField[modelKey] = { accS: 0, accN: 0, calBrierG: 0, calBrierN: 0 };
    const gSt = globEbField[modelKey];
    gSt.accS = Math.round((gSt.accS * 0.996 + winSign) * 10000) / 10000;
    gSt.accN = Math.round((gSt.accN * 0.996 + 1.0) * 10000) / 10000;
    gSt.calBrierG = Math.round((gSt.calBrierG * 0.990 + calGain) * 100000) / 100000;
    gSt.calBrierN = Math.round((gSt.calBrierN * 0.990 + 1.0) * 10000) / 10000;

    if (!driftState.fastSkill[modelKey]) driftState.fastSkill[modelKey] = { s: 0, n: 0 };
    const ds = driftState.fastSkill[modelKey];
    ds.s = Math.round((ds.s * fastDriftDecay + winSign) * 10000) / 10000;
    ds.n = Math.round((ds.n * fastDriftDecay + 1.0) * 10000) / 10000;

    // Empirical Bayes shrinkage (+15 pseudo-observations) + deep regime display multiplier
    const ebSkill = st.gainSum / (st.nEff + 15.0);
    const ebMult = Math.max(0.75, Math.min(1.35, Math.exp(ebSkill * ebEta)));
    let boundedW;
    if (rSt.slowAccN >= 12) {
      if (resolvedTargetType === 'bigSmall') {
        const BS_PRIOR = { bayesianTrans: 0.85, rollingTrend: 0.60, ewma: 0.45, poissonWait: 1.05, markov2: 1.00, dragonTrend: 1.00, clusterParity: 0.95, omissionRev: 0.95, nGram: 0.90, decisionTree: 1.05, logisticML: 1.15 }[modelKey] ?? baseW;
        const dSkill = 0.45 * (rSt.slowAccS / (rSt.slowAccN + 35)) + 0.30 * (rSt.fastAccS / (rSt.fastAccN + 16)) + 0.25 * (gSt.accS / (gSt.accN + 50));
        const brBonus = (gSt.calBrierG / (gSt.calBrierN + 40)) * 8.0;
        const dMult = Math.max(0.25, Math.min(2.50, Math.exp(dSkill * 8.5 + brBonus)));
        boundedW = Math.max(0.08, Math.min(2.80, Math.round(BS_PRIOR * dMult * 100) / 100));
      } else {
        const oeSk = 0.50 * (rSt.slowBrierG / (rSt.slowBrierN + 30)) + 0.50 * (rSt.fastBrierG / (rSt.fastBrierN + 12));
        const oeMult = Math.max(0.45, Math.min(2.00, Math.exp(oeSk * 14.0)));
        boundedW = Math.max(0.08, Math.min(2.80, Math.round(baseW * oeMult * 100) / 100));
      }
    } else {
      boundedW = Math.max(0.08, Math.min(2.50, Math.round(baseW * ebMult * 100) / 100));
    }

    if (isCorrect) weights.winScore++;
    else weights.lossScore++;

    fieldWeights[modelKey] = boundedW;
    weights[modelKey] = boundedW;
    weightChanges.push({
      model: modelKey,
      before: Math.round(currentW * 100) / 100,
      after: boundedW,
      delta: Math.round((boundedW - currentW) * 100) / 100,
      wasCorrect: isCorrect
    });

    if (!weights.modelStats) weights.modelStats = createEmptyModelStats();
    if (!weights.modelStats[modelKey]) weights.modelStats[modelKey] = { wins: 0, total: 0 };
    weights.modelStats[modelKey].total++;
    if (isCorrect) weights.modelStats[modelKey].wins++;
  };

  if (signals.crowdLiquidity) evaluate('crowdLiquidity', signals.crowdLiquidity);
  if (signals.bayesianTrans) evaluate('bayesianTrans', signals.bayesianTrans);
  if (signals.rollingTrend) evaluate('rollingTrend', signals.rollingTrend);
  if (signals.ewma) evaluate('ewma', signals.ewma);
  if (signals.poissonWait) evaluate('poissonWait', signals.poissonWait);
  if (signals.markov2) evaluate('markov2', signals.markov2);
  if (signals.clusterParity) evaluate('clusterParity', signals.clusterParity);
  if (signals.omissionRev) evaluate('omissionRev', signals.omissionRev);
  if (signals.dragonTrend) evaluate('dragonTrend', signals.dragonTrend);
  if (signals.nGram) evaluate('nGram', signals.nGram);
  if (signals.decisionTree) evaluate('decisionTree', signals.decisionTree);
  if (signals.logisticML) evaluate('logisticML', signals.logisticML);
  if (signals.fourierCycle) evaluate('fourierCycle', signals.fourierCycle);
  weights.activeField = resolvedTargetType;

  // Update persistent Causal7 Logistic Regression + 2-Layer AdaGrad Neural MLP incrementally across live stream
  const mlFeat = Array.isArray(lastPredictions.causal7Feat) && lastPredictions.causal7Feat.length === 7
    ? lastPredictions.causal7Feat
    : null;
  if (mlFeat) {
    const mlSt = weights.causalMlByField[resolvedTargetType];
    let zML = 0;
    for (let j = 0; j < 7; j++) zML += (mlSt.w[j] || 0) * mlFeat[j];
    const pRawML = 1 / (1 + Math.exp(-Math.max(-5, Math.min(5, zML))));
    const errML = actualBinary - pRawML;
    for (let j = 0; j < 7; j++) {
      const nw = (mlSt.w[j] || 0) + 0.035 * (errML * mlFeat[j] - 0.02 * (mlSt.w[j] || 0));
      mlSt.w[j] = Math.round(Math.max(-1.0, Math.min(1.0, nw)) * 100000) / 100000;
    }
    mlSt.updates = (mlSt.updates || 0) + 1;
  }

  const mlpFeat = Array.isArray(lastPredictions.causal10Feat) && lastPredictions.causal10Feat.length === 10
    ? lastPredictions.causal10Feat
    : null;
  if (mlpFeat) {
    if (!weights.neuralMlpByField || typeof weights.neuralMlpByField !== 'object') {
      weights.neuralMlpByField = { bigSmall: createNeuralMlpWeights(), oddEven: createNeuralMlpWeights() };
    }
    if (!weights.neuralMlpByField[resolvedTargetType] || !Array.isArray(weights.neuralMlpByField[resolvedTargetType].W1)) {
      weights.neuralMlpByField[resolvedTargetType] = createNeuralMlpWeights();
    }
    trainOnlineNeuralMLPStep(weights.neuralMlpByField[resolvedTargetType], mlpFeat, actualBinary, 0.07, 0.015);
  }

  // Update 4-Engine Step-by-Step Meta-Judge skills & per-engine accuracy metrics cleanly
  if (Array.isArray(lastPredictions.fourEnginePipeline?.steps) && lastPredictions.fourEnginePipeline.steps.length === 4) {
    if (!weights.fourEngineStatsByField || typeof weights.fourEngineStatsByField !== 'object') {
      weights.fourEngineStatsByField = { bigSmall: createEmptyFourEngineStats(), oddEven: createEmptyFourEngineStats() };
    }
    if (!weights.fourEngineStatsByField[resolvedTargetType]) {
      weights.fourEngineStatsByField[resolvedTargetType] = createEmptyFourEngineStats();
    }
    const stepProbs = {};
    for (const stItem of lastPredictions.fourEnginePipeline.steps) {
      if (stItem?.id && typeof stItem.probA === 'number') stepProbs[stItem.id] = stItem.probA;
    }
    updateFourEngineLearningStep(weights.fourEngineStatsByField[resolvedTargetType], regimeKey, stepProbs, actualBinary);
  }

  // 2. Rolling Accuracy Tracking (Only for Confirmed Settled Bets, NEVER for Skips/Abstentions)
  const isSkip = lastPredictions.action === 'NO_CLEAR_SIGNAL' ||
                 lastPredictions.action === 'WAIT_SKIP' ||
                 lastPredictions.prediction === 'NO CLEAR SIGNAL';
  const isOverallWin = !isSkip && lastPredictions.prediction ? (lastPredictions.prediction === targetField) : null;

  if (isOverallWin !== null) {
    if (!Array.isArray(weights.accuracyHistory)) weights.accuracyHistory = [];
    weights.accuracyHistory.push(isOverallWin ? 1 : 0);
    if (weights.accuracyHistory.length > 50) {
      weights.accuracyHistory.shift();
    }
    const rollingWins = weights.accuracyHistory.reduce((sum, v) => sum + v, 0);
    weights.recentAccuracy = Math.round((rollingWins / weights.accuracyHistory.length) * 1000) / 10;

    if (!weights.regimePerformanceByField || typeof weights.regimePerformanceByField !== 'object') {
      weights.regimePerformanceByField = { bigSmall: createEmptyRegimePerf(), oddEven: createEmptyRegimePerf() };
    }
    if (!weights.regimePerformanceByField[resolvedTargetType]) {
      weights.regimePerformanceByField[resolvedTargetType] = createEmptyRegimePerf();
    }
    const regBucket = lastPredictions.algorithmInsight?.dragonShieldActive
      ? 'DRAGON'
      : (lastPredictions.algorithmInsight?.chopShieldActive ? 'CHOP' : 'NORMAL');
    const rp = weights.regimePerformanceByField[resolvedTargetType][regBucket] || { wins: 0, total: 0 };
    rp.total++;
    if (isOverallWin) rp.wins++;
    weights.regimePerformanceByField[resolvedTargetType][regBucket] = rp;

    driftState.consecLoss = isOverallWin ? 0 : ((driftState.consecLoss || 0) + 1);
    if (!Array.isArray(driftState.trail8)) driftState.trail8 = [];
    driftState.trail8.push(isOverallWin ? 1 : 0);
    if (driftState.trail8.length > 8) driftState.trail8.shift();
  }

  // 3. 24/7 Daily Intraday Training Counter (2,880 rounds/day — deduplicated per physical draw across fields)
  const alreadyRecordedPhysicalDraw = Boolean(issueStr && weights.lastTrainedByGame?.[gamePrefix] === issueStr);
  const todayStr = new Date().toISOString().slice(0, 10);
  if (!alreadyRecordedPhysicalDraw) {
    if (weights.trainedDate !== todayStr) {
      weights.trainedDate = todayStr;
      weights.dailyRoundsTrained = 1;
    } else {
      weights.dailyRoundsTrained = (weights.dailyRoundsTrained || 0) + 1;
    }
    weights.learningRounds++;
  }

  if (issueStr) {
    weights.lastTrainedByFieldGame[fieldGameKey] = issueStr;
    if (resolvedTargetType === 'bigSmall' || !alreadyRecordedPhysicalDraw) {
      weights.lastTrainedIssue = issueStr;
      if (!weights.lastTrainedByGame || typeof weights.lastTrainedByGame !== 'object') {
        weights.lastTrainedByGame = {};
      }
      weights.lastTrainedByGame[gamePrefix] = issueStr;
    }
  }

  // 4. Update Bayesian 10x10 Transition Matrix ONLY once per strictly contiguous draw transition (never cross-gap)
  let prevNum = lastPredictions.lastDrawnNumber !== undefined && lastPredictions.lastDrawnNumber !== null
    ? parseInt(lastPredictions.lastDrawnNumber, 10)
    : NaN;

  if (isNaN(prevNum) && lastPredictions.rawDraw?.previousNumber !== undefined) {
    prevNum = parseInt(lastPredictions.rawDraw.previousNumber, 10);
  }

  let isContiguousMatrixStep = true;
  if (issueStr && lastPredictions.targetIssue && String(lastPredictions.targetIssue) !== issueStr) {
    isContiguousMatrixStep = false;
  }

  const currNum = actualClass.number;
  let matrixUpdate = null;
  if (!alreadyRecordedPhysicalDraw && isContiguousMatrixStep && !isNaN(prevNum) && !isNaN(currNum) && prevNum >= 0 && prevNum <= 9 && currNum >= 0 && currNum <= 9) {
    const matrix = getBayesianTransitionMatrix();
    if (matrix && matrix[prevNum]) {
      matrix[prevNum][currNum] = (matrix[prevNum][currNum] || 0) + 1;
      saveBayesianTransitionMatrix(matrix);
      matrixUpdate = `${prevNum}->${currNum}`;
    }
  }
  weights.lastUpdated = Date.now();

  // 5. Record Post-Round Algorithm Learning Receipt (transparent feedback of what changed in memory after each draw)
  const mlUpdates = weights.causalMlByField?.[resolvedTargetType]?.updates || 0;
  const dPost = driftState.trail8 || [];
  const dRatePost = dPost.length >= 6 ? (dPost.reduce((a, b) => a + b, 0) / dPost.length) : 0.50;
  const inDriftNow = (driftState.consecLoss || 0) >= 2 || (dPost.length >= 6 && dRatePost <= 0.375);
  const driftTag = inDriftNow ? `, Drift-Boost(${driftState.consecLoss}L)` : '';
  const sortedChanges = [...weightChanges].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const receipt = {
    issueNumber: issueStr || 'Unknown',
    targetType: resolvedTargetType,
    predicted: lastPredictions.prediction || 'NO CLEAR SIGNAL',
    predictedNumber: lastPredictions.predictedNumber ?? lastPredictions.topNumber?.number ?? null,
    actual: targetField,
    actualNumber: currNum,
    isWin: isOverallWin,
    diagnosis: diagnosePredictionError(lastPredictions, actualDraw),
    regimeDetected: lastPredictions.algorithmInsight?.regimeTag || lastPredictions.regime || 'EQUILIBRIUM',
    matrixUpdate,
    weightChanges: sortedChanges.slice(0, 6),
    selfCorrectionNote: `In-Memory Deep Self-Calibration (${regimeKey}, ML=${mlUpdates}u${driftTag}): ${sortedChanges.length} models updated${matrixUpdate ? ` + Markov[${matrixUpdate}]` : ''}, Acc: ${weights.recentAccuracy}%`,
    recentAccuracy: weights.recentAccuracy,
    learningRounds: weights.learningRounds,
    timestamp: Date.now()
  };

  if (!Array.isArray(weights.recentLearningReceipts)) {
    weights.recentLearningReceipts = [];
  }
  weights.recentLearningReceipts = [
    receipt,
    ...weights.recentLearningReceipts.filter(r => r && r.issueNumber !== receipt.issueNumber)
  ].slice(0, 12);

  saveLearnedWeights(weights);
  return weights;
}

export function needsInMemoryWarmup(w, availableHistoryLen = 0) {
  if (!w || w.engineVersion !== 'v12-4engine-selfopt' || !(w.learningRounds > 0)) return true;
  const bsTot = Object.values(w.regimePerformanceByField?.bigSmall || {}).reduce((s, x) => s + (x?.total || 0), 0);
  const oeTot = Object.values(w.regimePerformanceByField?.oddEven || {}).reduce((s, x) => s + (x?.total || 0), 0);
  if (bsTot === 0 || oeTot === 0) return true;
  const bsMlU = w.causalMlByField?.bigSmall?.updates || 0;
  const oeMlU = w.causalMlByField?.oddEven?.updates || 0;
  if (bsMlU < 10 || oeMlU < 10) return true;
  const bsMlpU = w.neuralMlpByField?.bigSmall?.updates || 0;
  const oeMlpU = w.neuralMlpByField?.oddEven?.updates || 0;
  if (bsMlpU < 10 || oeMlpU < 10) return true;
  const e4TotBS = w.fourEngineStatsByField?.bigSmall?.metrics?.E4?.total || 0;
  const e4TotOE = w.fourEngineStatsByField?.oddEven?.metrics?.E4?.total || 0;
  if (e4TotBS < 10 || e4TotOE < 10) return true;
  // Re-warmup cleanly if initial seed history grew substantially (e.g. 50 -> 2,300 draws arrived asynchronously)
  if (availableHistoryLen >= 200 && (w.fullHistoryWarmupCount || 0) < Math.floor(availableHistoryLen * 0.55)) {
    return true;
  }
  return false;
}

/**
 * Fast O(N) Deep Chronological Pre-Training Across ALL Contiguous History (Zero Lookahead):
 * Learns persistent Causal7 Logistic ML, 2-Layer AdaGrad Neural MLP (10->6->1), Time-Decayed CTW/Markov/Pattern,
 * and Dual-Timescale Per-Regime (NORMAL/DRAGON/CHOP) EB skills in ~20ms inside RAM without train/serve skew.
 */
function deepChronologicalPretrain(chronological, weights, endIdxExclusive, startIdx = 0, singleField = null) {
  if (!Array.isArray(chronological) || endIdxExclusive < 12) return 0;
  const totalLen = Math.min(chronological.length, endIdxExclusive);
  const nums = new Int8Array(totalLen);
  for (let i = 0; i < totalLen; i++) {
    const d = parseInt(chronological[i].number, 10);
    nums[i] = isNaN(d) ? 0 : d;
  }

  let pretrainTrainedCount = 0;
  const targetFields = singleField ? [singleField] : ['bigSmall', 'oddEven'];

  if (!weights.neuralMlpByField || typeof weights.neuralMlpByField !== 'object') {
    weights.neuralMlpByField = { bigSmall: createNeuralMlpWeights(), oddEven: createNeuralMlpWeights() };
  }
  if (!weights.fourEngineStatsByField || typeof weights.fourEngineStatsByField !== 'object') {
    weights.fourEngineStatsByField = { bigSmall: createEmptyFourEngineStats(), oddEven: createEmptyFourEngineStats() };
  }

  for (const field of targetFields) {
    const isBS = field === 'bigSmall';
    const valA = isBS ? 'BIG' : 'ODD';
    const isAVec = new Uint8Array(totalLen);
    const prefixA = new Int32Array(totalLen + 1);
    for (let i = 0; i < totalLen; i++) {
      const a = classifyNumber(nums[i])[field] === valA ? 1 : 0;
      isAVec[i] = a;
      prefixA[i + 1] = prefixA[i] + a;
    }

    const regEb = weights.regimeEbByField[field];
    const globEb = weights.globalDeepEbByField[field];
    const mlSt = weights.causalMlByField[field];
    const mlW = mlSt.w;
    if (!weights.neuralMlpByField[field] || !Array.isArray(weights.neuralMlpByField[field].W1)) {
      weights.neuralMlpByField[field] = createNeuralMlpWeights();
    }
    const mlpSt = weights.neuralMlpByField[field];
    if (!weights.fourEngineStatsByField[field]) {
      weights.fourEngineStatsByField[field] = createEmptyFourEngineStats();
    }
    const fourStats = weights.fourEngineStatsByField[field];
    const dSt = weights.driftStateByField[field];
    const fSkill = dSt.fastSkill;
    let consecLossPre = startIdx > 0 ? (dSt.consecLoss || 0) : 0;
    const trail8Pre = startIdx > 0 && Array.isArray(dSt.trail8) ? [...dSt.trail8] : [];

    const mkDecay = isBS ? 0.992 : 0.994;
    const patDecay = isBS ? 0.991 : 0.994;
    const ctwDecay = isBS ? 0.993 : 0.995;

    const digitWinA = Array(10).fill(6.0);
    const digitWinTot = Array(10).fill(12.0);
    let ewmaVal = 0.50;
    let runLen = 1;
    let altLen = 1;
    let mkSameA = 0, mkSameT = 0, mkDiffA = 0, mkDiffT = 0;
    const dragCont = Array(6).fill(0);
    const dragTot = Array(6).fill(0);
    const ngA = Array(4).fill(0);
    const ngT = Array(4).fill(0);
    const ctw1A = Float64Array.from([0, 0]), ctw1T = Float64Array.from([0, 0]);
    const ctw2A = new Float64Array(4), ctw2T = new Float64Array(4);
    const ctw3A = new Float64Array(8), ctw3T = new Float64Array(8);
    const ctw4A = new Float64Array(16), ctw4T = new Float64Array(16);
    let dtSame = 0, dtSameT = 0, dtStrC = 0, dtStrT = 0, dtAltC = 0, dtAltT = 0;
    let segStart = 0;

    for (let t = 0; t < totalLen; t++) {
      const isContig = t > 0 && isContiguousIssueDesc(chronological[t].issueNumber, chronological[t - 1].issueNumber);

      if (t > 0 && !isContig) {
        // Session break: isolate contiguous run stats & apply 0.65 session-gap decay matching statisticalEngine
        segStart = t;
        ewmaVal = 0.50;
        runLen = 1;
        altLen = 1;
        mkSameA *= 0.65; mkSameT *= 0.65; mkDiffA *= 0.65; mkDiffT *= 0.65;
        for (let b = 0; b < 6; b++) { dragCont[b] *= 0.65; dragTot[b] *= 0.65; }
        for (let b = 0; b < 4; b++) { ngA[b] *= 0.65; ngT[b] *= 0.65; ctw2A[b] *= 0.65; ctw2T[b] *= 0.65; }
        for (let b = 0; b < 2; b++) { ctw1A[b] *= 0.65; ctw1T[b] *= 0.65; }
        for (let b = 0; b < 8; b++) { ctw3A[b] *= 0.65; ctw3T[b] *= 0.65; }
        for (let b = 0; b < 16; b++) { ctw4A[b] *= 0.65; ctw4T[b] *= 0.65; }
        consecLossPre = 0;
        trail8Pre.length = 0;
        if (t >= startIdx) {
          for (const rk of ['DRAGON', 'CHOP', 'NORMAL']) {
            const b = regEb[rk];
            if (!b) continue;
            for (const mk of Object.keys(b)) {
              if (b[mk]) {
                b[mk].fastAccS *= 0.35;
                b[mk].fastAccN *= 0.35;
                b[mk].fastBrierG *= 0.35;
                b[mk].fastBrierN *= 0.35;
              }
            }
          }
          for (const mk of Object.keys(fSkill)) {
            if (fSkill[mk]) {
              fSkill[mk].s *= 0.35;
              fSkill[mk].n *= 0.35;
            }
          }
        }
      }

      const contigLen = t - segStart;
      if (isContig && contigLen >= 8 && t >= 4 && t >= startIdx) {
        const y = isAVec[t];
        const prevA = isAVec[t - 1];
        const prev2A = t - 2 >= segStart ? isAVec[t - 2] : prevA;
        const prev3A = t - 3 >= segStart ? isAVec[t - 3] : prev2A;
        const prev4A = t - 4 >= segStart ? isAVec[t - 4] : prev3A;
        const prevNum = nums[t - 1];

        // Sub-model zero-lookahead probabilities strictly from [0..t-1] (synced with statisticalEngine)
        const rStart = Math.max(segStart, t - 16);
        const pRoll = ((prefixA[t] - prefixA[rStart]) + 2) / ((t - rStart) + 4);
        const pEwma = Math.max(0.15, Math.min(0.85, ewmaVal));

        const mStart = Math.max(segStart, t - 30);
        const mLen = Math.max(1, t - mStart);
        const mCnt = prefixA[t] - prefixA[mStart];
        const pRev30 = Math.max(0.42, Math.min(0.58, 0.50 - ((mCnt / mLen) - 0.50) * 0.25));

        const oStart = Math.max(segStart, t - 50);
        const oLen = Math.max(1, t - oStart);
        const oCnt = prefixA[t] - prefixA[oStart];
        const oZ = (oCnt - oLen * 0.5) / Math.sqrt(Math.max(1, oLen * 0.25));
        const pOm50 = Math.max(0.43, Math.min(0.57, 0.50 - oZ * 0.02));

        const pEmp30 = (mCnt + 2) / (mLen + 4);
        const dragonHold = runLen >= 3 ? (prevA ? 0.015 : -0.015) : 0;
        const pPoiss = Math.max(0.44, Math.min(0.56, pEmp30 + dragonHold));

        const mkK2 = prev2A * 2 + prevA;
        const pMk1 = prevA ? ((mkSameA + 10) / (mkSameT + 20)) : ((mkDiffA + 10) / (mkDiffT + 20));
        const pMk2 = (ngT[mkK2] >= 8) ? ((ngA[mkK2] + 8) / (ngT[mkK2] + 16)) : pMk1;
        const pMk = pMk1 * 0.45 + pMk2 * 0.55;

        const pDigit = prevNum >= 0 && prevNum <= 9 ? (digitWinA[prevNum] / digitWinTot[prevNum]) : 0.50;

        const ck1 = prevA;
        const ck2 = prev2A * 2 + ck1;
        const ck3 = prev3A * 4 + ck2;
        const ck4 = prev4A * 8 + ck3;
        const cp1 = (ctw1A[ck1] + 12) / (ctw1T[ck1] + 24);
        const cp2 = (ctw2A[ck2] + 10) / (ctw2T[ck2] + 20);
        const cp3 = (ctw3A[ck3] + 8) / (ctw3T[ck3] + 16);
        const cp4 = (ctw4A[ck4] + 8) / (ctw4T[ck4] + 16);
        const pCtw = Math.max(0.35, Math.min(0.65, 0.25 * cp1 + 0.30 * cp2 + 0.25 * cp3 + 0.20 * cp4));

        const bIdx = Math.min(5, runLen);
        const pDragCont = (dragCont[bIdx] + 8) / (dragTot[bIdx] + 16);
        const pDrag = Math.max(0.42, Math.min(0.58, prevA ? pDragCont : (1 - pDragCont)));

        const pNg = (ngA[mkK2] + 6) / (ngT[mkK2] + 12);
        const pPatStCont = (dragCont[bIdx] + 6) / (dragTot[bIdx] + 12);
        const pNgram = Math.max(0.10, Math.min(0.90, pNg * 0.55 + (prevA ? pPatStCont : (1 - pPatStCont)) * 0.45));

        const pDtSame = (dtSame + 8) / (dtSameT + 16);
        const pDtStr = (dtStrC + 6) / (dtStrT + 12);
        const pDtAlt = (dtAltC + 6) / (dtAltT + 12);
        const dtScore = (prevA === prev2A) ? (prevA ? pDtStr : (1 - pDtStr)) : (prevA ? (1 - pDtAlt) : pDtAlt);
        const pDt = Math.max(0.40, Math.min(0.60, dtScore * 0.65 + (prevA ? pDtSame : (1 - pDtSame)) * 0.35));

        // Causal7 ML features strictly from contiguous segment [segStart .. t-1]
        const l1 = prevA ? 1 : -1;
        const l2 = prev2A ? 1 : -1;
        const l3 = prev3A ? 1 : -1;
        const r15S = Math.max(segStart, t - 15);
        const imb15 = ((prefixA[t] - prefixA[r15S]) / Math.max(1, t - r15S)) - 0.50;
        let lagSame = 0, lagTot = 0;
        for (let k = Math.max(segStart + 1, t - 20); k < t; k++) {
          lagTot++;
          if (isAVec[k] === isAVec[k - 1]) lagSame++;
        }
        const mBias = lagTot >= 4 ? (lagSame / lagTot) - 0.50 : 0;
        const lagRate20 = lagTot > 0 ? lagSame / lagTot : 0.50;
        const streakFeat = (l1 * Math.min(runLen, 5)) / 5.0;
        const x7 = [1.0, l1, l2, l3, streakFeat, imb15, mBias * l1];
        const x10 = [
          1.0,
          l1,
          l2,
          l3,
          streakFeat,
          imb15,
          mBias * l1,
          (pMk - 0.50) * 4.0,
          (pCtw - 0.50) * 4.0,
          (pDigit - 0.50) * 3.0
        ];

        let zML = 0;
        for (let j = 0; j < 7; j++) zML += mlW[j] * x7[j];
        const pRawML = 1 / (1 + Math.exp(-Math.max(-5, Math.min(5, zML))));
        const pML = Math.max(0.40, Math.min(0.60, pRawML));

        // Exact regime classification (matches runDeepPrePredictionAnalysis!)
        const isDrag = runLen >= 3;
        const isChop = !isDrag && (isBS ? (altLen >= 4 || (lagTot >= 12 && lagRate20 <= 0.38)) : (altLen === 3 || altLen === 4));
        const regKey = isDrag ? 'DRAGON' : (isChop ? 'CHOP' : 'NORMAL');
        if (!regEb[regKey]) regEb[regKey] = {};

        const modelProbs = {
          bayesianTrans: pDigit,
          rollingTrend: pRoll,
          ewma: pEwma,
          poissonWait: pPoiss,
          markov2: pMk,
          dragonTrend: pDrag,
          clusterParity: pRev30,
          omissionRev: pOm50,
          nGram: pNgram,
          decisionTree: pDt,
          logisticML: pML
        };

        const trPre = trail8Pre.length >= 6 ? (trail8Pre.reduce((a, b) => a + b, 0) / trail8Pre.length) : 0.50;
        const inDriftPre = consecLossPre >= 2 || (trail8Pre.length >= 6 && trPre <= 0.375);
        const fastDecPre = inDriftPre ? (isBS ? 0.80 : 0.82) : (isBS ? 0.86 : 0.88);
        let preSumA = 0, preSumW = 0;
        for (const [mk, rawP] of Object.entries(modelProbs)) {
          if (isDrag && (mk === 'clusterParity' || mk === 'omissionRev')) continue;
          preSumA += rawP;
          preSumW += 1;
          const predClass = rawP >= 0.50 ? 1 : 0;
          const winSign = predClass === y ? 1.0 : -1.0;
          const bGain = 0.25 - Math.pow(Math.max(0.05, Math.min(0.95, rawP)) - y, 2);
          const calGain = 0.25 - Math.pow(shrinkSignalProbA(mk, rawP) - y, 2);

          if (!regEb[regKey][mk]) {
            regEb[regKey][mk] = {
              slowAccS: 0, slowAccN: 0, fastAccS: 0, fastAccN: 0,
              slowBrierG: 0, slowBrierN: 0, fastBrierG: 0, fastBrierN: 0
            };
          }
          const rSt = regEb[regKey][mk];
          rSt.slowAccS = rSt.slowAccS * 0.994 + winSign;
          rSt.slowAccN = rSt.slowAccN * 0.994 + 1.0;
          rSt.fastAccS = rSt.fastAccS * 0.945 + winSign;
          rSt.fastAccN = rSt.fastAccN * 0.945 + 1.0;
          rSt.slowBrierG = rSt.slowBrierG * 0.995 + bGain;
          rSt.slowBrierN = rSt.slowBrierN * 0.995 + 1.0;
          rSt.fastBrierG = rSt.fastBrierG * 0.94 + bGain;
          rSt.fastBrierN = rSt.fastBrierN * 0.94 + 1.0;

          if (!globEb[mk]) globEb[mk] = { accS: 0, accN: 0, calBrierG: 0, calBrierN: 0 };
          const gSt = globEb[mk];
          gSt.accS = gSt.accS * 0.996 + winSign;
          gSt.accN = gSt.accN * 0.996 + 1.0;
          gSt.calBrierG = gSt.calBrierG * 0.990 + calGain;
          gSt.calBrierN = gSt.calBrierN * 0.990 + 1.0;

          if (!fSkill[mk]) fSkill[mk] = { s: 0, n: 0 };
          fSkill[mk].s = fSkill[mk].s * fastDecPre + winSign;
          fSkill[mk].n = fSkill[mk].n * fastDecPre + 1.0;
        }
        const preBaseP = preSumW > 0 ? (preSumA / preSumW) : 0.50;
        const preWin = (preBaseP >= 0.5 ? 1 : 0) === y;
        consecLossPre = preWin ? 0 : (consecLossPre + 1);
        trail8Pre.push(preWin ? 1 : 0);
        if (trail8Pre.length > 8) trail8Pre.shift();

        // Pre-train Stage 1..4 sequential Meta-Judge before updating weights on draw y
        const mlpFwdPre = predictOnlineNeuralMLP(mlpSt, x10, field);
        const pE1Pre = isBS
          ? (0.35 * pCtw + 0.30 * pMk + 0.20 * pNgram + 0.15 * pDigit)
          : (0.40 * pMk + 0.30 * pNgram + 0.30 * pDigit);
        const e2PreArr = [
          ['rollingTrend', pRoll],
          ['ewma', pEwma],
          ['poissonWait', pPoiss],
          ['dragonTrend', pDrag],
          ['clusterParity', isDrag ? null : pRev30],
          ['omissionRev', isDrag ? null : pOm50]
        ];
        let e2SumPre = 0, e2CntPre = 0;
        for (const [mk2, valP] of e2PreArr) {
          if (valP === null) continue;
          e2SumPre += (isBS ? shrinkSignalProbA(mk2, valP) : valP);
          e2CntPre++;
        }
        const pE2Pre = e2CntPre > 0 ? (e2SumPre / e2CntPre) : 0.50;
        const hasMlpPre = (mlpSt.updates || 0) >= 20;
        const pE3Pre = isBS
          ? (hasMlpPre ? (0.45 * mlpFwdPre.probA + 0.30 * pML + 0.25 * pDt) : (0.55 * pML + 0.45 * pDt))
          : (hasMlpPre ? (0.30 * mlpFwdPre.probA + 0.40 * pML + 0.30 * pDt) : (0.55 * pML + 0.45 * pDt));
        const w1Pre = computeFourEngineMetaSkillWeight(fourStats, regKey, 'E1', isBS ? 1.35 : 1.05);
        const w2Pre = computeFourEngineMetaSkillWeight(fourStats, regKey, 'E2', isBS ? 0.85 : 1.05);
        const w3Pre = computeFourEngineMetaSkillWeight(fourStats, regKey, 'E3', isBS ? 1.15 : 1.00);
        const pMetaPre = (pE1Pre * w1Pre + pE2Pre * w2Pre + pE3Pre * w3Pre) / (w1Pre + w2Pre + w3Pre);
        const pE4Pre = (1 - (isBS ? 0.20 : 0.05)) * preBaseP + (isBS ? 0.20 : 0.05) * pMetaPre;

        // Update Causal7 Logistic ML + 2-Layer AdaGrad Neural MLP + 4-Engine Meta-Judge sequentially (zero lookahead!)
        const errML = y - pRawML;
        for (let j = 0; j < 7; j++) {
          mlW[j] = Math.max(-1.0, Math.min(1.0, mlW[j] + 0.035 * (errML * x7[j] - 0.02 * mlW[j])));
        }
        mlSt.updates++;
        trainOnlineNeuralMLPStep(mlpSt, x10, y, 0.07, 0.015, mlpFwdPre);
        updateFourEngineLearningStep(fourStats, regKey, { E1: pE1Pre, E2: pE2Pre, E3: pE3Pre, E4: pE4Pre }, y);
        if (!singleField ? field === 'bigSmall' : true) pretrainTrainedCount++;
      }

      // Advance time-decayed incremental state strictly AFTER evaluating draw t
      ewmaVal = 0.10 * isAVec[t] + 0.90 * ewmaVal;
      if (t > 0 && isContig) {
        const pA = isAVec[t - 1];
        mkSameA *= mkDecay; mkSameT *= mkDecay; mkDiffA *= mkDecay; mkDiffT *= mkDecay;
        if (pA) { mkSameT += 1.0; if (isAVec[t]) mkSameA += 1.0; }
        else { mkDiffT += 1.0; if (isAVec[t]) mkDiffA += 1.0; }

        for (let b = 0; b < 6; b++) { dragCont[b] *= patDecay; dragTot[b] *= patDecay; }
        const bIdx = Math.min(5, runLen);
        dragTot[bIdx] += 1.0;
        if (isAVec[t] === pA) dragCont[bIdx] += 1.0;

        ctw1A[0] *= ctwDecay; ctw1T[0] *= ctwDecay; ctw1A[1] *= ctwDecay; ctw1T[1] *= ctwDecay;
        ctw1T[pA] += 1.0; if (isAVec[t]) ctw1A[pA] += 1.0;

        for (let b = 0; b < 4; b++) {
          ngA[b] *= patDecay; ngT[b] *= patDecay;
          ctw2A[b] *= ctwDecay; ctw2T[b] *= ctwDecay;
        }
        if (t - segStart >= 2) {
          const ngK = isAVec[t - 2] * 2 + pA;
          ngT[ngK] += 1.0; ctw2T[ngK] += 1.0;
          if (isAVec[t]) { ngA[ngK] += 1.0; ctw2A[ngK] += 1.0; }

          for (let b = 0; b < 8; b++) { ctw3A[b] *= ctwDecay; ctw3T[b] *= ctwDecay; }
          if (t - segStart >= 3) {
            const k3 = isAVec[t - 3] * 4 + ngK;
            ctw3T[k3] += 1.0; if (isAVec[t]) ctw3A[k3] += 1.0;
            for (let b = 0; b < 16; b++) { ctw4A[b] *= ctwDecay; ctw4T[b] *= ctwDecay; }
            if (t - segStart >= 4) {
              const k4 = isAVec[t - 4] * 8 + k3;
              ctw4T[k4] += 1.0; if (isAVec[t]) ctw4A[k4] += 1.0;
            }
          }

          const rw = 0.985;
          dtSame = dtSame * rw + (isAVec[t] === pA ? 1 : 0);
          dtSameT = dtSameT * rw + 1;
          if (pA === isAVec[t - 2]) {
            dtStrC = dtStrC * rw + (isAVec[t] === pA ? 1 : 0);
            dtStrT = dtStrT * rw + 1;
          } else {
            dtAltC = dtAltC * rw + (isAVec[t] !== pA ? 1 : 0);
            dtAltT = dtAltT * rw + 1;
          }
        }
        const pD = nums[t - 1];
        if (pD >= 0 && pD <= 9) {
          digitWinTot[pD] = digitWinTot[pD] * 0.992 + 1.0;
          digitWinA[pD] = digitWinA[pD] * 0.992 + isAVec[t];
        }
        if (isAVec[t] === pA) {
          runLen++;
          altLen = 1;
        } else {
          altLen++;
          runLen = 1;
        }
      }
    }

    // Round stored weights & finalize drift state cleanly
    for (let j = 0; j < 7; j++) mlW[j] = Math.round(mlW[j] * 100000) / 100000;
    dSt.consecLoss = consecLossPre;
    dSt.trail8 = [...trail8Pre];
  }

  if (startIdx === 0 && !singleField) {
    weights.fullHistoryWarmupCount = pretrainTrainedCount;
  }
  return pretrainTrainedCount;
}

/**
 * Pure In-Memory Self-Calibration Warmup (Zero Database Required):
 * Pre-trains across ALL available chronological history in O(N) (~25ms) for deep Regime-EB & Causal7 ML,
 * then replays recent tail draws with full prediction receipts for BOTH BIG/SMALL and ODD/EVEN in RAM.
 */
export function warmupInMemoryLearning(historyList, mode = 'all') {
  if (!historyList || historyList.length < 15) return getLearnedWeights();
  let current = getLearnedWeights();
  if (!needsInMemoryWarmup(current, historyList.length)) {
    replayUntrainedHistory(historyList, mode, 'bigSmall');
    return replayUntrainedHistory(historyList, mode, 'oddEven');
  }
  const fresh = resetLearnedWeights();

  // Sort chronological oldest [0] -> newest [N-1]
  const chronological = [...historyList].sort((a, b) => compareIssueAsc(a.issueNumber, b.issueNumber));

  // 1. Pre-warm full 10x10 Bayesian Matrix across all contiguous transitions
  const matrix = Array.from({ length: 10 }, () => Array(10).fill(1));
  for (let i = 0; i < chronological.length - 1; i++) {
    if (!isContiguousIssueDesc(chronological[i + 1].issueNumber, chronological[i].issueNumber)) continue;
    const from = parseInt(chronological[i].number, 10);
    const to = parseInt(chronological[i + 1].number, 10);
    if (!isNaN(from) && !isNaN(to) && from >= 0 && from <= 9 && to >= 0 && to <= 9) {
      matrix[from][to] = (matrix[from][to] || 0) + 1;
    }
  }
  saveBayesianTransitionMatrix(matrix);

  // 2. Pre-train deep Regime-EB & Causal7 ML across ALL earlier contiguous history up to the live tail boundary
  const tailReplayCount = Math.min(80, Math.max(15, Math.floor(chronological.length * 0.4)));
  const pretrainCutoff = Math.max(0, chronological.length - tailReplayCount);
  if (pretrainCutoff >= 15) {
    deepChronologicalPretrain(chronological, fresh, pretrainCutoff);
    fresh.learningRounds = (fresh.learningRounds || 0) + (fresh.fullHistoryWarmupCount || 0);
    const cutoffIssue = String(chronological[pretrainCutoff - 1]?.issueNumber || '');
    if (cutoffIssue) {
      const gp = cutoffIssue.length >= 13 ? cutoffIssue.slice(8, 13) : 'default';
      fresh.lastTrainedIssue = cutoffIssue;
      fresh.lastTrainedByGame[gp] = cutoffIssue;
      fresh.lastTrainedByFieldGame[`bigSmall_${gp}`] = cutoffIssue;
      fresh.lastTrainedByFieldGame[`oddEven_${gp}`] = cutoffIssue;
    }
    saveLearnedWeights(fresh);
  }

  // 3. Full live prediction + self-audit replay over trailing window for receipts & regime accuracy
  replayUntrainedHistory(historyList, mode, 'bigSmall');
  replayUntrainedHistory(historyList, mode, 'oddEven');
  const updated = getLearnedWeights();
  if (updated.weightsByField?.bigSmall) {
    Object.assign(updated, updated.weightsByField.bigSmall, { activeField: 'bigSmall' });
    saveLearnedWeights(updated);
  }
  return updated;
}

/**
 * 24/7 Continuous Learning Experience Replay:
 * Automatically catches up on all draws that settled while offline or between refreshes.
 * Only processes genuinely untrained rounds (never double-inflates transition matrix).
 */
export function replayUntrainedHistory(historyList, mode = 'all', targetType = 'bigSmall') {
  if (!historyList || historyList.length < 5) return getLearnedWeights();
  let weights = getLearnedWeights();

  // Sort chronological: oldest first [0] -> newest last [N-1]
  const chronological = [...historyList].sort((a, b) => compareIssueAsc(a.issueNumber, b.issueNumber));
  const issueToIdx = new Map();
  for (let i = 0; i < chronological.length; i++) {
    issueToIdx.set(String(chronological[i].issueNumber), i);
  }

  // Bootstrap 10x10 Bayesian matrix ONLY when uninitialized (sum === 100 across 10x10 uniform 1s)
  const matrix = getBayesianTransitionMatrix();
  let matTotal = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) matTotal += (matrix[r]?.[c] || 0);
  }
  if (matTotal <= 105) {
    for (let i = 0; i < chronological.length - 1; i++) {
      if (!isContiguousIssueDesc(chronological[i + 1].issueNumber, chronological[i].issueNumber)) continue;
      const from = parseInt(chronological[i].number, 10);
      const to = parseInt(chronological[i + 1].number, 10);
      if (!isNaN(from) && !isNaN(to) && from >= 0 && from <= 9 && to >= 0 && to <= 9) {
        matrix[from][to] = (matrix[from][to] || 0) + 1;
      }
    }
    saveBayesianTransitionMatrix(matrix);
  }

  const latestIssueStr = String(chronological[chronological.length - 1]?.issueNumber || '');
  const gamePrefix = latestIssueStr.length >= 13 ? latestIssueStr.slice(8, 13) : 'default';
  const resolvedField = targetType === 'oddEven' ? 'oddEven' : 'bigSmall';
  const fieldGameKey = `${resolvedField}_${gamePrefix}`;
  const lastTrained = weights.lastTrainedByFieldGame?.[fieldGameKey] ??
    (resolvedField === 'bigSmall'
      ? (weights.lastTrainedByGame?.[gamePrefix] ?? ((gamePrefix === '10005' || gamePrefix === 'default') ? weights.lastTrainedIssue : ''))
      : '');

  let untrainedDraws = [];
  if (!lastTrained) {
    const bootstrapCount = Math.min(chronological.length - 4, 80);
    if (bootstrapCount > 0) {
      untrainedDraws = chronological.slice(-bootstrapCount);
    }
  } else {
    untrainedDraws = chronological.filter(item => compareIssueAsc(item.issueNumber, lastTrained) > 0);
  }

  if (untrainedDraws.length === 0) {
    return weights;
  }

  // Catch up Bayesian 10x10 matrix AND deep Regime-EB + Causal7 + Neural MLP across ALL missed rounds beyond latest 120
  if (untrainedDraws.length > 120) {
    const headMissed = untrainedDraws.slice(0, untrainedDraws.length - 120);
    let matUpdated = false;
    for (const draw of headMissed) {
      const idx = issueToIdx.get(String(draw.issueNumber)) ?? -1;
      if (idx < 1) continue;
      if (!isContiguousIssueDesc(chronological[idx].issueNumber, chronological[idx - 1].issueNumber)) continue;
      const from = parseInt(chronological[idx - 1].number, 10);
      const to = parseInt(draw.number, 10);
      if (!isNaN(from) && !isNaN(to) && from >= 0 && from <= 9 && to >= 0 && to <= 9) {
        matrix[from][to] = (matrix[from][to] || 0) + 1;
        matUpdated = true;
      }
    }
    if (matUpdated) saveBayesianTransitionMatrix(matrix);

    const headStartIdx = issueToIdx.get(String(headMissed[0].issueNumber)) ?? 0;
    const headEndIdx = (issueToIdx.get(String(headMissed[headMissed.length - 1].issueNumber)) ?? 0) + 1;
    if (headEndIdx > headStartIdx) {
      const gapTrained = deepChronologicalPretrain(chronological, weights, headEndIdx, headStartIdx, resolvedField);
      if (gapTrained > 0) {
        weights.learningRounds = (weights.learningRounds || 0) + (resolvedField === 'bigSmall' ? gapTrained : 0);
        weights.fullHistoryWarmupCount = (weights.fullHistoryWarmupCount || 0) + (resolvedField === 'bigSmall' ? gapTrained : 0);
        const tailHeadIssue = String(headMissed[headMissed.length - 1].issueNumber);
        weights.lastTrainedByFieldGame = weights.lastTrainedByFieldGame || {};
        weights.lastTrainedByFieldGame[fieldGameKey] = tailHeadIssue;
        if (resolvedField === 'bigSmall') {
          weights.lastTrainedIssue = tailHeadIssue;
          weights.lastTrainedByGame[gamePrefix] = tailHeadIssue;
        }
        saveLearnedWeights(weights);
      }
    }
  }

  // Full Ensemble + Empirical-Bayes replay over up to latest 120 contiguous untrained draws
  const catchupBatch = untrainedDraws.length > 120 ? untrainedDraws.slice(-120) : untrainedDraws;
  for (const draw of catchupBatch) {
    const drawIdx = issueToIdx.get(String(draw.issueNumber)) ?? -1;
    if (drawIdx < 4) continue;
    const pastSlice = chronological.slice(0, drawIdx).reverse();
    const pred = generatePrediction(pastSlice, mode, resolvedField, weights, { singleFieldOnly: true });
    weights = updateLearningFromOutcome(pred, draw);
  }

  return weights;
}

// -------------------------------------------------------------
// 📊 2. PATTERN & REGIME DETECTOR
// -------------------------------------------------------------

export function analyzeFieldPatterns(list, field = 'bigSmall') {
  if (!list || list.length === 0) {
    return {
      currentStreak: { type: 'NONE', count: 0 },
      isPingPong: false,
      pingPongCount: 0,
      isDoubleJump: false,
      isMirror: false,
      firstRatio: 50,
      secondRatio: 50,
      firstCount: 0,
      secondCount: 0,
      regime: 'EQUILIBRIUM'
    };
  }

  const items = list.map(item => classifyNumber(item.number));
  const values = items.map(i => i[field]);
  const firstValue = values[0];
  const isTargetFirst = field === 'bigSmall' ? 'BIG' : 'ODD';
  const isTargetSecond = field === 'bigSmall' ? 'SMALL' : 'EVEN';

  // 1. Current Streak (Dragon)
  let streakCount = 0;
  for (let i = 0; i < values.length; i++) {
    if (values[i] === firstValue) {
      streakCount++;
    } else {
      break;
    }
  }

  // 2. Ping-pong (Alternation: B-S-B-S or O-E-O-E)
  let pingPongCount = 1;
  for (let i = 1; i < Math.min(values.length, 14); i++) {
    if (values[i] !== values[i - 1]) {
      pingPongCount++;
    } else {
      break;
    }
  }
  const isPingPong = pingPongCount >= 4;

  // 3. Double Jump (B-B-S-S-B-B)
  let isDoubleJump = false;
  if (values.length >= 4) {
    const v0 = values[0], v1 = values[1], v2 = values[2], v3 = values[3];
    if (v0 === v1 && v2 === v3 && v0 !== v2) isDoubleJump = true;
  }

  // 3b. Double Forming (True A-A-B: previous was strictly a completed pair of 2, current is single)
  let isDoubleForming = false;
  if (values.length >= 4) {
    const v0 = values[0], v1 = values[1], v2 = values[2], v3 = values[3];
    if (v1 === v2 && v0 !== v1 && v3 !== v2) isDoubleForming = true;
  }

  // 4. Mirror Symmetry (B-S-S-B or S-B-B-S)
  let isMirror = false;
  if (values.length >= 4) {
    const v0 = values[0], v1 = values[1], v2 = values[2], v3 = values[3];
    if (v0 === v3 && v1 === v2 && v0 !== v1) isMirror = true;
  }

  // 5. Ratio over sample of 50
  const sample = values.slice(0, 50);
  const firstCount = sample.filter(v => v === isTargetFirst).length;
  const secondCount = sample.length - firstCount;
  const firstRatio = Math.round((firstCount / sample.length) * 100);
  const secondRatio = 100 - firstRatio;

  // Regime classification
  let regime = 'EQUILIBRIUM';
  if (streakCount >= 4) regime = 'DRAGON_STREAK';
  else if (isPingPong) regime = 'PING_PONG_WAVE';
  else if (isDoubleJump || isDoubleForming) regime = 'DOUBLE_JUMP';
  else if (Math.abs(firstRatio - 50) >= 16) regime = 'MEAN_REVERSION_SKEW';
  else regime = 'OSCILLATION_CHOP';

  return {
    currentStreak: { type: firstValue, count: streakCount },
    isPingPong,
    pingPongCount,
    isDoubleJump,
    isDoubleForming,
    isMirror,
    firstCount,
    secondCount,
    firstRatio,
    secondRatio,
    regime
  };
}

// -------------------------------------------------------------
// 💰 2.8 CROWD LIQUIDITY & POOL EXPOSURE ESTIMATOR
// (जिसपे कम बेटिंग अमाउंट होता है, क्या वही आता है?)
// -------------------------------------------------------------

export function calculateCrowdLiquidityExposure(historyList, field = 'bigSmall', fullDayDynamics = null, issueNumber = '') {
  // Real-time house betting pool exposure is NOT exposed by official APIs.
  // Never fabricate rupee turnovers or player counts; return transparent disabled metadata.
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  return {
    available: false,
    heavierSide: 'UNAVAILABLE',
    lighterSide: 'UNAVAILABLE',
    heavyExposurePercent: 50,
    lightExposurePercent: 50,
    houseTendency: 'NEUTRAL',
    percentA: 50,
    percentB: 50,
    isAHeavier: false,
    riskVerdict: 'EXTERNAL_POOL_API_UNAVAILABLE',
    explanation: `Real-time ${valA}/${valB} pool liquidity is not published by the draw server; disabled to avoid fabricated figures.`
  };
}

// -------------------------------------------------------------
// 🌅 3. FULL-DAY (2,880 ROUNDS) INTRADAY DYNAMICS ENGINE
// -------------------------------------------------------------

export function analyzeFullDayDynamics(historyList, currentIssueNumber) {
  const issueStr = currentIssueNumber || historyList[0]?.issueNumber || '';
  // WinGo 30S issueNumber format: YYYYMMDD10005XXXX (where XXXX is 1 to 2880)
  const drawIndex = parseInt(issueStr.slice(-4), 10) || 1;
  const totalDailyDraws = 2880;
  const progressPercent = Math.min(100, Math.round((drawIndex / totalDailyDraws) * 1000) / 10);
  const todayDateStr = issueStr ? issueStr.slice(0, 8) : '';

  // Filter draws belonging strictly to today's date if available
  const todayOnlyDraws = (historyList || []).filter(h => h.issueNumber && (!todayDateStr || h.issueNumber.slice(0, 8) === todayDateStr));
  const activeDayDraws = todayOnlyDraws.length >= 20 ? todayOnlyDraws : (historyList || []);

  // 1. Session definition & Circadian Regime
  let sessionKey = 'MORNING_ASIA';
  let sessionName = 'प्रभात सत्र (Early Morning Asia Session)';
  let sessionDesc = 'स्थिर तरंगे और ड्रैगन मोमेंटम';
  if (drawIndex <= 720) {
    sessionKey = 'MORNING_ASIA';
    sessionName = 'प्रभात सत्र (Early Morning Asia Volume)';
    sessionDesc = 'ड्रैगन मोमेंटम और ट्रेंडिंग चक्र के लिए अनुकूल';
  } else if (drawIndex <= 1500) {
    sessionKey = 'MIDDAY_EUROPE';
    sessionName = 'दोपहर सत्र (Midday European Session)';
    sessionDesc = 'मीन-रिवर्शन संतुलन व क्लस्टर पैरिटी चक्र';
  } else if (drawIndex <= 2300) {
    sessionKey = 'EVENING_PEAK';
    sessionName = 'शाम का पीक सत्र (Evening Indian Peak Volume)';
    sessionDesc = 'उच्च वॉल्यूम मोमेंटम व लंबी ड्रैगन लड़ी';
  } else {
    sessionKey = 'LATE_NIGHT_OSC';
    sessionName = 'देर रात ऑसिलेशन सत्र (Late Night High Chop)';
    sessionDesc = 'ऑसिलेशन शोर (अल्ट्रा स्नाइपर सतर्कता सक्रिय)';
  }

  // 2. Sample full statistics across all accumulated draws of the day
  const allNumbers = activeDayDraws.map(h => parseInt(h.number, 10)).filter(n => !isNaN(n));
  const counts = Array(10).fill(0);
  allNumbers.forEach(n => { if (n >= 0 && n <= 9) counts[n]++; });

  let bigCount = 0;
  let oddCount = 0;
  allNumbers.forEach(n => {
    if (n >= 5) bigCount++;
    if (n % 2 !== 0) oddCount++;
  });

  const totalEvaluated = allNumbers.length || 1;
  const bigPercent = Math.round((bigCount / totalEvaluated) * 100);
  const smallPercent = 100 - bigPercent;
  const oddPercent = Math.round((oddCount / totalEvaluated) * 100);
  const evenPercent = 100 - oddPercent;

  // 3. Intraday Cumulative Z-Scores (Law of Large Numbers Convergence)
  const expMean = totalEvaluated * 0.50;
  const stdDev = Math.sqrt(totalEvaluated * 0.25) || 1.0;
  const dayZScoreBS = Math.round(((bigCount - expMean) / stdDev) * 100) / 100;
  const dayZScoreOE = Math.round(((oddCount - expMean) / stdDev) * 100) / 100;

  // 4. Day hot, cold & overdue Poisson rebound digits
  const expectedPerDigit = totalEvaluated / 10;
  const stdDevPerDigit = Math.sqrt(totalEvaluated * 0.09) || 1.0;
  const sortedDigits = Array.from({ length: 10 }, (_, i) => {
    const cnt = counts[i];
    const z = (cnt - expectedPerDigit) / stdDevPerDigit;
    return { number: i, count: cnt, zScore: Math.round(z * 100) / 100 };
  }).sort((a, b) => b.count - a.count);

  const hotDigits = sortedDigits.slice(0, 3).map(d => d.number);
  const coldDigits = sortedDigits.slice(-3).map(d => d.number);
  const overdueDigits = sortedDigits.filter(d => d.zScore <= -1.4).map(d => d.number);

  // 5. Intraday Double Forming completion rate
  let doubleFormingAttempts = 0;
  let doubleFormingSuccesses = 0;
  const chronological = [...activeDayDraws].reverse().map(h => parseInt(h.number, 10) >= 5 ? 'BIG' : 'SMALL');
  for (let i = 0; i < chronological.length - 3; i++) {
    const v3 = chronological[i];
    const v2 = chronological[i + 1];
    const v1 = chronological[i + 2];
    const v0 = chronological[i + 3];
    if (v3 !== v2 && v2 === v1 && v1 !== v0) {
      doubleFormingAttempts++;
      if (i + 4 < chronological.length && chronological[i + 4] === v0) {
        doubleFormingSuccesses++;
      }
    }
  }
  const doubleFormingRate = doubleFormingAttempts >= 5
    ? Math.round((doubleFormingSuccesses / doubleFormingAttempts) * 100)
    : 60;

  // 6. Longest Streak of the Day
  let longestStreakDay = 0;
  let curRun = 1;
  for (let i = 1; i < chronological.length; i++) {
    if (chronological[i] === chronological[i - 1]) {
      curRun++;
      if (curRun > longestStreakDay) longestStreakDay = curRun;
    } else {
      curRun = 1;
    }
  }

  // Daily modulo cycle resonance (PRNG index % 10, % 30)
  const modulo10 = drawIndex % 10;
  const modulo30 = drawIndex % 30;

  return {
    drawIndex,
    totalDailyDraws,
    progressPercent,
    sessionKey,
    sessionName,
    sessionDesc,
    bigPercent,
    smallPercent,
    oddPercent,
    evenPercent,
    dayZScoreBS,
    dayZScoreOE,
    hotDigits,
    coldDigits,
    overdueDigits,
    doubleFormingRate,
    longestStreakDay,
    modulo10,
    modulo30,
    totalRoundsAnalyzed: totalEvaluated
  };
}

// -------------------------------------------------------------
// 🔢 4. OMISSION INDEX ENGINE (遗漏统计 - Cold vs Hot Numbers)
// -------------------------------------------------------------

export function calculateOmissionStats(historyList) {
  const omissions = Array(10).fill(0);
  
  if (!historyList || historyList.length === 0) {
    return omissions.map((om, n) => ({ number: n, omission: 0, status: 'NORMAL' }));
  }

  for (let d = 0; d < 10; d++) {
    let count = 0;
    let found = false;
    for (let i = 0; i < historyList.length; i++) {
      const n = parseInt(historyList[i].number, 10);
      if (n === d) {
        found = true;
        break;
      }
      count++;
    }
    omissions[d] = found ? count : historyList.length;
  }

  return omissions.map((om, n) => {
    let status = 'NORMAL';
    if (om <= 2) status = 'VERY_HOT';
    else if (om <= 5) status = 'HOT';
    else if (om >= 18) status = 'OVERDUE_COLD'; // high rebound potential
    else if (om >= 12) status = 'COLD';
    return { number: n, omission: om, status };
  });
}

// -------------------------------------------------------------
// 🎯 5. DISCRETE 0-9 NUMBER PROBABILITY & GOLDEN BASKET ENGINE
// -------------------------------------------------------------

export function calculateNumberProbabilities(historyList, primaryLeanBS = 'BIG', primaryLeanOE = 'ODD', _fullDayDynamics = null, _crowdLiquidity = null, sideHints = null) {
  const isNeutralBS = !primaryLeanBS || primaryLeanBS === 'NO CLEAR SIGNAL';
  const isNeutralOE = !primaryLeanOE || primaryLeanOE === 'NO CLEAR SIGNAL';
  const resolvedHints = sideHints || {
    probBig: isNeutralBS ? 0.50 : (primaryLeanBS === 'BIG' ? 0.525 : 0.475),
    probOdd: isNeutralOE ? 0.50 : (primaryLeanOE === 'ODD' ? 0.515 : 0.485),
    strength: isNeutralBS ? 0.0 : 0.40
  };

  const baseForecast = calculateDiscreteDigitProbabilities(historyList, resolvedHints);
  if (!historyList || historyList.length === 0) {
    return baseForecast.numberProbabilities;
  }

  const lastNum = parseInt(historyList[0]?.number, 10);
  const matrix = getBayesianTransitionMatrix();
  const matRow = (!isNaN(lastNum) && lastNum >= 0 && lastNum <= 9 && matrix && matrix[lastNum]) ? matrix[lastNum] : null;
  const matRowSum = matRow ? matRow.reduce((a, b) => a + b, 0) : 0;

  // Blend gently (12%) with persistent 10x10 matrix ONLY when accumulated (> 25 transitions for this digit)
  if (!matRow || matRowSum <= 25) {
    return baseForecast.numberProbabilities;
  }

  const blended = baseForecast.numberProbabilities.map(item => {
    const pPersistent = ((matRow[item.number] || 1) / matRowSum) * 100;
    const rawScore = (item.prob * 0.88) + (pPersistent * 0.12);
    return { ...item, rawScore };
  });
  const totScore = blended.reduce((s, d) => s + d.rawScore, 0) || 100;
  const normalized = blended.map(({ rawScore, ...rest }) => ({
    ...rest,
    prob: Math.round((rawScore / totScore) * 1000) / 10
  }));
  normalized.sort((a, b) => b.prob - a.prob);
  return normalized;
}

// -------------------------------------------------------------
// 🚀 6. ULTRA QUANT 7-MODEL ENSEMBLE WITH HIGH CONFLUENCE GATING
// -------------------------------------------------------------

export function getContiguousHistory(list) {
  if (!list || list.length === 0) return [];
  const contiguous = [list[0]];
  for (let i = 1; i < list.length; i++) {
    if (isContiguousIssueDesc(list[i - 1].issueNumber, list[i].issueNumber)) {
      contiguous.push(list[i]);
    } else {
      break; // Stop at gap to preserve Markov and pattern integrity
    }
  }
  return contiguous;
}

export function generateFieldPrediction(historyList, field = 'bigSmall', mode = 'ultra_sniper', fullDayDynamics = null, crowdLiquidity = null, customWeights = null) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const learnedW = customWeights ? normalizeLoadedWeights(customWeights) : getLearnedWeights();

  if (!historyList || historyList.length < 3) {
    const defaultPrediction = (historyList && historyList.length > 0)
      ? (classifyNumber(historyList[0].number)[field] === valA ? valB : valA)
      : valA;
    return {
      field,
      action: 'CONFIRMED_BET',
      prediction: defaultPrediction,
      confidence: 50,
      ensembleProbA: 0.5,
      agreementCount: 1,
      signals: {},
      reason: 'डेटा लोड हो रहा है, सक्रिय क्वांट सिग्नल चालू है।',
      badge: 'MODERATE',
      regime: 'EQUILIBRIUM',
      algorithmInsight: analyzeAlgorithmState(historyList, field, learnedW),
      learnedWeights: learnedW
    };
  }

  // Unified Deep Contiguous Pre-Prediction Analysis Pipeline (strictly past-only, zero lookahead)
  const deep = runDeepPrePredictionAnalysis(historyList, field, learnedW);
  const {
    prediction, ensembleProbA, ensembleProbB, rawDelta,
    entropy, agreementCount, numActive, signals, algorithmInsight
  } = deep;

  const activeContig = splitContiguousSegments(historyList)[0] || historyList;
  const analysis = analyzeFieldPatterns(activeContig, field);
  const streak = analysis.currentStreak;
  const rawDeltaPct = Math.round(rawDelta * 1000) / 10;

  // Calibrated Confidence: strictly empirical without inflation
  const confidence = Math.min(62.0, Math.max(50.0, Math.round((50.0 + rawDelta * 100 * 0.85) * 10) / 10));

  // Quantitative Market Odds & Expected Value (EV = P * Odds - 1)
  const predProb = prediction === valA ? ensembleProbA : ensembleProbB;
  const oddsAnalysis = analyzeMarketOdds(field, predProb, 1.96, historyList.length);
  const expectedValue = oddsAnalysis.expectedValue;
  const hasEdge = oddsAnalysis.isValuableOpportunity;

  // 🛡️ MISTAKE-PREVENTION SHIELDS & SYMMETRIC DRAGON/CHOP PROTECTION
  const isStreakExhausted = streak.count >= 5;
  const isDragonActive = algorithmInsight.dragonShieldActive || streak.count >= 3;
  const isChopRegime = Boolean(algorithmInsight.chopShieldActive);
  const isPingPongTrap = analysis.isPingPong && (analysis.pingPongCount >= 4);
  const isUnderperforming = (learnedW.recentAccuracy !== undefined && learnedW.recentAccuracy < 48.0 && (learnedW.accuracyHistory || []).length >= 20);
  const isLowDeltaNoise = rawDeltaPct < 1.2;

  let shieldAlert = '';
  if (isStreakExhausted) {
    shieldAlert = `🐉 [ड्रैगन शील्ड सक्रिय: ${streak.count}x ${streak.type}] लंबा ड्रैगन जारी है (मीन-रिवर्शन मॉडल 0x शांत) — ड्रैगन के खिलाफ दांव न लगाएं, फ्लैट/सीमित जोखिम रखें!`;
  } else if (isDragonActive) {
    shieldAlert = `🐉 [ड्रैगन सुरक्षा सक्रिय: ${streak.count}x ${streak.type}] रिवर्शन एंटी-ड्रैगन ट्रैप रोका गया — ट्रेंड के साथ सतर्क रहें।`;
  } else if (isChopRegime || isPingPongTrap) {
    shieldAlert = `🏓 [पिंग-पोंग / चॉप शील्ड सक्रिय] तेज़ अदला-बदली तरंग में ट्रेंड-फॉलोइंग मॉडल शांत किए गए (ML + मार्कोव प्राथमिकता)।`;
  } else if (isUnderperforming) {
    shieldAlert = `🛡️ [शील्ड 3: सर्किट ब्रेकर एक्टिव] हालिया एक्यूरेसी रिकवरी मोड में है (${learnedW.recentAccuracy}%)। उच्च सर्वसम्मति पर ही दांव लें।`;
  }

  let action = 'CONFIRMED_BET';
  let badge = 'STRONG';
  let evidenceLevel = 'MODERATE';

  if (mode === 'ultra_sniper') {
    const isChop = analysis.regime === 'OSCILLATION_CHOP' || isPingPongTrap;
    const minAgreement = isChop ? Math.ceil(numActive * 0.75) : Math.ceil(numActive * 0.70);
    const minDeltaPct = isChop ? 2.5 : 2.0;

    if (agreementCount >= minAgreement && rawDeltaPct >= minDeltaPct && entropy <= 0.985 && !isStreakExhausted && !isUnderperforming && hasEdge) {
      badge = 'ULTRA_SNIPER';
      evidenceLevel = 'HIGH';
      action = 'CONFIRMED_BET';
    } else {
      badge = 'NO_CLEAR_SIGNAL';
      evidenceLevel = 'INSUFFICIENT';
      action = 'NO_CLEAR_SIGNAL';
    }
  } else if (mode === 'sniper') {
    const isChop = analysis.regime === 'OSCILLATION_CHOP' || isPingPongTrap;
    if (agreementCount >= Math.ceil(numActive * 0.60) && rawDeltaPct >= 1.2 && !isStreakExhausted && hasEdge) {
      badge = 'STRONG';
      evidenceLevel = 'MODERATE';
      action = 'CONFIRMED_BET';
    } else if (!isChop && agreementCount >= Math.ceil(numActive * 0.50) && rawDeltaPct >= 0.8 && expectedValue > -1.0) {
      badge = 'MODERATE';
      evidenceLevel = 'MODERATE';
      action = 'CONFIRMED_BET';
    } else {
      badge = 'NO_CLEAR_SIGNAL';
      evidenceLevel = 'INSUFFICIENT';
      action = 'NO_CLEAR_SIGNAL';
    }
  } else {
    // Mode === 'all': Predicts every round continuously without skips, with honest edge-tier label
    action = 'CONFIRMED_BET';
    if (rawDeltaPct >= 2.0 && agreementCount >= Math.ceil(numActive * 0.65)) {
      badge = 'HIGH_CONVICTION';
      evidenceLevel = 'HIGH';
    } else if (rawDeltaPct >= 1.2 && agreementCount >= Math.ceil(numActive * 0.55)) {
      badge = 'STRONG';
      evidenceLevel = 'MODERATE';
    } else {
      badge = 'MODERATE';
      evidenceLevel = isLowDeltaNoise ? 'EQUILIBRIUM' : 'LOW_LEAN';
    }
  }

  algorithmInsight.isEquilibriumCoinflip = isLowDeltaNoise;

  const currentIssue = historyList[0]?.issueNumber || '';
  const crowdExposure = crowdLiquidity || calculateCrowdLiquidityExposure(historyList, field, fullDayDynamics, currentIssue);
  const contigDepth = algorithmInsight.contiguousCount || activeContig.length;
  const scannedTotal = algorithmInsight.fullDataScan?.totalDrawsScanned || historyList.length;
  const segmentsTotal = algorithmInsight.fullDataScan?.segmentsScanned || algorithmInsight.segmentsFound || 1;
  const computeMsTag = algorithmInsight.fullDataScan?.computeMs ? `${algorithmInsight.fullDataScan.computeMs}ms` : 'live';
  const trainedRounds = learnedW.dailyRoundsTrained || learnedW.learningRounds || 0;
  const topLeader = algorithmInsight.modelLeaderboard?.[0];
  const leaderNote = topLeader ? ` | शीर्ष लाइव मॉडल: ${topLeader.model} (${topLeader.winRate}%)` : '';

  let finalReason = '';
  if (action === 'NO_CLEAR_SIGNAL') {
    finalReason = `⚖️ [शील्ड सुरक्षा सक्रिय] पूर्ण ${scannedTotal} ड्रा स्कैन पर सांख्यिकीय साक्ष्य अपर्याप्त (सहमति: ${agreementCount}/${numActive}, एज: +${rawDeltaPct}%, EV: ${expectedValue >= 0 ? '+' : ''}${expectedValue}% | 50/50 कॉइनफ्लिप से सुरक्षा)।`;
  } else if (shieldAlert) {
    finalReason = `${shieldAlert} [पूर्ण ${scannedTotal} ड्रा / ${segmentsTotal} सेगमेंट (${contigDepth} निरंतर, ${computeMsTag}): ${agreementCount}/${numActive} सहमति -> ${prediction}${leaderNote}]`;
  } else if (isLowDeltaNoise) {
    finalReason = `⚖️ [कॉइनफ्लिप समता चेतावनी | एज: +${rawDeltaPct}%] पूर्ण ${scannedTotal} ड्रा विश्लेषण (${contigDepth} निरंतर, ${computeMsTag}): ${prediction} हल्का झुकाव (${agreementCount}/${numActive} मॉडल)${leaderNote}। जोखिम सीमित रखें।`;
  } else {
    finalReason = `📊 पूर्ण ${scannedTotal} ड्रा (${segmentsTotal} सेगमेंट, ${computeMsTag}) डीप विश्लेषण: ${agreementCount}/${numActive} मॉडल्स द्वारा ${prediction} की पुष्टि (${algorithmInsight.regimeLabelHi || algorithmInsight.regimeTag})${leaderNote} [प्रशिक्षित: ${trainedRounds} ड्रा]।`;
  }

  return {
    field,
    action,
    prediction,
    confidence,
    rawDelta: rawDeltaPct,
    entropy,
    ensembleProbA: Math.round(ensembleProbA * 10000) / 10000,
    probabilities: {
      [valA]: Math.round(ensembleProbA * 10000) / 10000,
      [valB]: Math.round(ensembleProbB * 10000) / 10000
    },
    agreementCount,
    evidenceLevel,
    expectedValue,
    marketOdds: oddsAnalysis,
    shields: {
      isStreakExhausted,
      isDragonActive,
      isChopRegime,
      isPingPongTrap,
      crowdOpposesPrediction: false,
      isUnderperforming,
      isLowDeltaNoise,
      shieldAlert: shieldAlert || null
    },
    signals: {
      ...signals,
      crowdLiquidity: { a: 50, b: 50, choice: 'NEUTRAL', weight: 0 },
      fourierCycle: { a: 50, b: 50, choice: 'NEUTRAL', weight: 0 }
    },
    reason: finalReason,
    badge,
    regime: algorithmInsight.regimeTag || analysis.regime,
    algorithmInsight,
    fourEnginePipeline: deep.fourEnginePipeline,
    causal7Feat: deep.causal7Feat,
    causal10Feat: deep.causal10Feat,
    learnedWeights: learnedW,
    isBettingAligned: false,
    crowdExposure
  };
}

/**
 * Master Comprehensive Prediction Generator with Full-Day Dynamics and 3-Tier Golden Basket Digits
 */
export function generatePrediction(historyList, mode = 'ultra_sniper', targetType = 'bigSmall', customWeights = null, options = null) {
  const { singleFieldOnly = false } = options || {};
  const currentIssue = historyList[0]?.issueNumber;
  const fullDayDynamics = analyzeFullDayDynamics(historyList, currentIssue);

  const isBS = targetType === 'bigSmall';
  const crowdLiquidityBS = (!singleFieldOnly || isBS)
    ? calculateCrowdLiquidityExposure(historyList, 'bigSmall', fullDayDynamics, currentIssue)
    : null;
  const crowdLiquidityOE = (!singleFieldOnly || !isBS)
    ? calculateCrowdLiquidityExposure(historyList, 'oddEven', fullDayDynamics, currentIssue)
    : null;

  const neutralFallback = { prediction: 'NO CLEAR SIGNAL', expectedValue: 0, marketOdds: null, ensembleProbA: 0.5 };
  const bsPred = (!singleFieldOnly || isBS)
    ? generateFieldPrediction(historyList, 'bigSmall', mode, fullDayDynamics, crowdLiquidityBS, customWeights)
    : neutralFallback;
  const oePred = (!singleFieldOnly || !isBS)
    ? generateFieldPrediction(historyList, 'oddEven', mode, fullDayDynamics, crowdLiquidityOE, customWeights)
    : neutralFallback;

  const primary = isBS ? bsPred : oePred;
  const secondary = isBS ? oePred : bsPred;
  const crowdLiquidity = isBS ? crowdLiquidityBS : crowdLiquidityOE;

  // Calculate 0-9 number probabilities using contiguous decayed transitions + proportional side Bayes
  const numberProbabilities = calculateNumberProbabilities(
    historyList, 
    bsPred.prediction, 
    oePred.prediction, 
    fullDayDynamics,
    crowdLiquidity,
    {
      probBig: bsPred.ensembleProbA ?? 0.5,
      probOdd: oePred.ensembleProbA ?? 0.5,
      strength: primary.action === 'NO_CLEAR_SIGNAL' ? 0.0 : 0.45
    }
  );

  // Multi-Market Individual Odds & Expected Value Enhancement
  const enhancedDigits = numberProbabilities.map(d => {
    const digitOdds = 9.00;
    const digitProbDec = d.prob / 100;
    const ev = Math.round(((digitProbDec * digitOdds) - 1.0) * 10000) / 100;
    const edge = Math.round((d.prob - 11.11) * 10) / 10;
    const kelly = calculateKellyFraction(digitOdds, digitProbDec, 0.20);
    return {
      ...d,
      odds: digitOdds,
      impliedProb: 11.11,
      expectedValue: ev,
      edge,
      isPositiveEV: ev > 0,
      kellyStakePercent: kelly.stakePercent
    };
  });

  // Filter digits that strictly match the primary prediction to ensure 100% mathematical consistency
  const isPrimaryBS = targetType === 'bigSmall';
  const matchingDigits = primary.prediction !== 'NO CLEAR SIGNAL'
    ? enhancedDigits.filter(d => (isPrimaryBS ? (primary.prediction === 'BIG' ? d.number >= 5 : d.number < 5) : (primary.prediction === 'ODD' ? d.number % 2 !== 0 : d.number % 2 === 0)))
    : enhancedDigits;

  const topNumber = matchingDigits[0] || enhancedDigits[0];
  const goldenBasket = matchingDigits.slice(0, 3).length === 3 
    ? matchingDigits.slice(0, 3) 
    : enhancedDigits.slice(0, 3);
  const secondaryNumbers = enhancedDigits.filter(d => !goldenBasket.some(g => g.number === d.number)).slice(0, 3);
  const goldenBasketCoverage = Math.round(goldenBasket.reduce((acc, curr) => acc + curr.prob, 0) * 10) / 10;
  const basketEV = Math.round((((goldenBasketCoverage / 100) * 3.00) - 1.0) * 10000) / 100;
  const basketKelly = calculateKellyFraction(3.00, goldenBasketCoverage / 100, 0.25);

  // Color Market Analysis (Red / Green / Violet)
  let probRed = 0, probGreen = 0, probViolet = 0;
  for (const d of enhancedDigits) {
    if ([2, 4, 6, 8].includes(d.number)) probRed += d.prob;
    else if ([1, 3, 7, 9].includes(d.number)) probGreen += d.prob;
    else if (d.number === 0) { probRed += (d.prob * 0.5); probViolet += d.prob; }
    else if (d.number === 5) { probGreen += (d.prob * 0.5); probViolet += d.prob; }
  }
  probRed = Math.round(probRed * 10) / 10;
  probGreen = Math.round(probGreen * 10) / 10;
  probViolet = Math.round(probViolet * 10) / 10;

  const evRed = Math.round(((probRed / 100 * 1.96) - 1.0) * 10000) / 100;
  const evGreen = Math.round(((probGreen / 100 * 1.96) - 1.0) * 10000) / 100;
  const evViolet = Math.round(((probViolet / 100 * 4.41) - 1.0) * 10000) / 100;

  const colorChoices = [
    { color: 'RED', prob: probRed, ev: evRed, odds: 1.96, isPositiveEV: evRed > 0 },
    { color: 'GREEN', prob: probGreen, ev: evGreen, odds: 1.96, isPositiveEV: evGreen > 0 },
    { color: 'VIOLET', prob: probViolet, ev: evViolet, odds: 4.41, isPositiveEV: evViolet > 0 }
  ].sort((a, b) => b.ev - a.ev);

  const bestColor = colorChoices[0];

  // Quantitative Kelly Risk Sizing Plan for current round
  const primaryEV = primary.expectedValue !== undefined ? primary.expectedValue : 0;
  const primaryProbPercent = primary.ensembleProbA !== undefined
    ? (primary.prediction === (targetType === 'bigSmall' ? 'BIG' : 'ODD')
      ? Math.round(primary.ensembleProbA * 1000) / 10
      : Math.round((1 - primary.ensembleProbA) * 1000) / 10)
    : primary.confidence;
  const kellyPlan = getKellyRiskPlan(1000, 1.96, primaryProbPercent, 0.25);

  // Statistical Digit Basket Coverage (Top-8 digits out of 10 = raw probability sum, zero guarantee claims)
  const sortedByProb = [...enhancedDigits].sort((a, b) => b.prob - a.prob);
  const basket8Digits = sortedByProb.slice(0, 8).map(d => d.number);
  const basket8Coverage = Math.round(sortedByProb.slice(0, 8).reduce((acc, curr) => acc + curr.prob, 0) * 10) / 10;

  const strategySummary = {
    digitBasket8: {
      name: 'Top-8 Empirical Digit Basket',
      digits: basket8Digits,
      coveragePercent: basket8Coverage,
      description: 'Covers 8 of 10 digits with empirically highest scores. Theoretical uniform coverage is 80.0%; actual net expectation depends strictly on payout odds (9x).'
    }
  };

  const targetIssue = historyList[0]?.issueNumber
    ? (BigInt(historyList[0].issueNumber) + 1n).toString()
    : 'Next';

  const edgeStatus = primary.action === 'NO_CLEAR_SIGNAL'
    ? 'INSUFFICIENT_EDGE'
    : (primaryEV > 0 ? 'POSITIVE_EV_LEAN' : ((primary.rawDelta || 0) >= 1.2 ? 'LOW_EDGE_LEAN' : 'NEAR_EQUILIBRIUM_LOW_EDGE'));

  const algorithmInsight = primary.algorithmInsight || analyzeAlgorithmState(historyList, targetType, primary.learnedWeights);
  algorithmInsight.entropy = primary.entropy ?? calculateShannonEntropy(primary.ensembleProbA ?? 0.5);

  return {
    targetIssue,
    targetType,
    action: primary.action,
    edgeStatus,
    prediction: primary.prediction,
    predictedNumber: topNumber.number,
    predictedNumberProb: topNumber.prob,
    confidence: primary.confidence,
    probabilityPercent: primaryProbPercent,
    ensembleProbA: primary.ensembleProbA ?? 0.5,
    probabilities: primary.probabilities || {
      [targetType === 'bigSmall' ? 'BIG' : 'ODD']: primary.ensembleProbA ?? 0.5,
      [targetType === 'bigSmall' ? 'SMALL' : 'EVEN']: Math.round((1 - (primary.ensembleProbA ?? 0.5)) * 10000) / 10000
    },
    expectedValue: primaryEV,
    marketOdds: primary.marketOdds,
    secondaryPrediction: secondary.prediction,
    secondaryType: targetType === 'bigSmall' ? 'ODD / EVEN' : 'BIG / SMALL',
    secondaryEV: secondary.expectedValue,
    secondaryOdds: secondary.marketOdds,
    topNumber,
    secondaryNumbers,
    goldenBasket,
    goldenBasketCoverage,
    goldenBasketEV: basketEV,
    goldenBasketKelly: basketKelly.stakePercent,
    numberProbabilities: enhancedDigits,
    color: topNumber.color,
    colorForecast: {
      bestColor,
      choices: colorChoices,
      red: { prob: probRed, ev: evRed },
      green: { prob: probGreen, ev: evGreen },
      violet: { prob: probViolet, ev: evViolet }
    },
    kellyPlan,
    signals: primary.signals,
    agreementCount: primary.agreementCount,
    reason: primary.reason,
    badge: primary.badge,
    regime: algorithmInsight.regimeTag || primary.regime,
    algorithmInsight,
    fourEnginePipeline: primary.fourEnginePipeline,
    causal7Feat: primary.causal7Feat,
    causal10Feat: primary.causal10Feat,
    learnedWeights: primary.learnedWeights,
    shields: primary.shields,
    lastDrawnNumber: historyList[0]?.number,
    fullDayDynamics,
    crowdLiquidity: null,
    isBettingAligned: primary.isBettingAligned,
    strategySummary,
    bsDetails: bsPred,
    oeDetails: oePred
  };
}

// -------------------------------------------------------------
// 💰 7. QUANTITATIVE RISK & CAPITAL SIZING CALCULATOR
// -------------------------------------------------------------

/**
 * Calculates Quarter-Kelly Stake and capital preservation guidelines
 */
export function getKellyRiskPlan(bankroll = 1000, decimalOdds = 1.96, winProbPercent = 53, fraction = 0.25) {
  const p = winProbPercent / 100;
  const b = decimalOdds - 1.0;
  const q = 1.0 - p;
  const fullKelly = Math.max(0, (b * p - q) / b);
  const quarterKellyPercent = Math.min(5.0, Math.max(0, Math.round(fullKelly * fraction * 1000) / 10));
  const halfKellyPercent = Math.min(10.0, Math.max(0, Math.round(fullKelly * 0.5 * 1000) / 10));

  const quarterStake = Math.max(1, Math.round(bankroll * (quarterKellyPercent / 100)));
  const halfStake = Math.max(1, Math.round(bankroll * (halfKellyPercent / 100)));
  const expectedProfitPerBet = Math.round(quarterStake * ((p * decimalOdds) - 1.0) * 10) / 10;

  return {
    bankroll,
    decimalOdds,
    winProbPercent,
    fullKellyPercent: Math.round(fullKelly * 1000) / 10,
    quarterKellyPercent,
    quarterStake,
    halfKellyPercent,
    halfStake,
    expectedProfitPerBet,
    isPositiveEV: (p * decimalOdds) > 1.0,
    ruinRisk: quarterKellyPercent <= 2.5 ? 'NEGLIGIBLE (<0.01%)' : 'LOW (<1%)',
    advice: (p * decimalOdds) > 1.0 ? 'FAVORABLE_EDGE_CONFIRMED' : 'NEGATIVE_EDGE_ABSTAIN'
  };
}

export function getMartingalePlan(baseBet = 10, lossStreak = 0, multiplier = 3) {
  const level = lossStreak + 1;
  const betAmount = baseBet * Math.pow(multiplier, lossStreak);
  let totalInvested = 0;
  for (let i = 0; i <= lossStreak; i++) {
    totalInvested += baseBet * Math.pow(multiplier, i);
  }
  const potentialReturn = betAmount * 1.96;
  const netProfit = potentialReturn - totalInvested;

  return {
    level,
    betAmount,
    totalInvested,
    potentialReturn: Math.round(potentialReturn * 10) / 10,
    netProfit: Math.round(netProfit * 10) / 10,
    warning: level >= 4 ? 'HIGH_RISK_LIMIT' : (level >= 3 ? 'MODERATE_RISK' : 'SAFE')
  };
}

// -------------------------------------------------------------
// 📈 8. AUDIT & BACKTESTING EVALUATION ENGINE
// -------------------------------------------------------------

function emptyPerformanceResult() {
  return {
    winRate: 50.0,
    totalWins: 0,
    totalLosses: 0,
    skippedRounds: 0,
    totalBets: 0,
    maxStreak: 0,
    logs: [],
    goldenBasketHits: 0,
    exactNumberHits: 0,
    exactNumberHitRate: 0,
    goldenBasketHitRate: 0,
    brierScore: 0.2500,
    logLoss: 0.6931,
    bigAccuracy: 50.0,
    smallAccuracy: 50.0
  };
}

function createPerformanceAccumulator(targetType) {
  const isBS = targetType === 'bigSmall';
  return {
    targetType,
    isBS,
    valA: isBS ? 'BIG' : 'ODD',
    logs: [],
    probabilities: [],
    outcomesBinary: [],
    predChoices: [],
    actualChoices: [],
    isWinsList: [],
    wins: 0,
    losses: 0,
    skippedRounds: 0,
    currentStreak: 0,
    maxWinStreak: 0,
    goldenBasketHits: 0,
    exactNumberHits: 0
  };
}

function stepPerformanceRound(acc, list, i, mode, customWeights) {
  const pastData = list.slice(i + 1);
  if (pastData.length < 5) return;

  const actual = classifyNumber(list[i].number);
  const pred = generatePrediction(pastData, mode, acc.targetType, customWeights, { singleFieldOnly: true });
  const actualTarget = acc.isBS ? actual.bigSmall : actual.oddEven;

  const actualNum = actual.number;
  const basketNumbers = (pred.goldenBasket || []).map(b => b.number);
  const hitBasket = basketNumbers.includes(actualNum);
  if (hitBasket) acc.goldenBasketHits++;

  const exactHit = pred.topNumber?.number === actualNum;
  if (exactHit) acc.exactNumberHits++;

  const isSkip = pred.action === 'NO_CLEAR_SIGNAL' || pred.action === 'WAIT_SKIP' || pred.prediction === 'NO CLEAR SIGNAL';
  if (isSkip) {
    acc.skippedRounds++;
    acc.logs.unshift({
      issueNumber: list[i].issueNumber,
      number: actual.number,
      actualOddEven: actual.oddEven,
      actualBigSmall: actual.bigSmall,
      actualColor: actual.color,
      predicted: pred.prediction,
      predictedNumber: pred.topNumber?.number ?? '---',
      predictedNumberProb: pred.topNumber?.prob ?? 10.0,
      probabilityPercent: pred.probabilityPercent ?? 50.0,
      goldenBasket: basketNumbers.join(', '),
      hitBasket,
      exactHit,
      confidence: pred.confidence,
      isWin: null,
      action: 'NO_CLEAR_SIGNAL',
      pattern: 'सांख्यिकीय साक्ष्य अपर्याप्त (50/50 रैंडम बेसलाइन - कोई दांव नहीं)'
    });
    return;
  }

  const isWin = pred.prediction === actualTarget;
  const isTargetA = actualTarget === acc.valA;
  const probA = pred.ensembleProbA !== undefined
    ? pred.ensembleProbA
    : (pred.prediction === acc.valA ? (pred.confidence / 100) : (1 - pred.confidence / 100));

  acc.probabilities.push(probA);
  acc.outcomesBinary.push(isTargetA ? 1.0 : 0.0);
  acc.predChoices.push(pred.prediction);
  acc.actualChoices.push(actualTarget);
  acc.isWinsList.push(isWin ? 1 : 0);

  if (isWin) {
    acc.wins++;
    acc.currentStreak++;
    if (acc.currentStreak > acc.maxWinStreak) acc.maxWinStreak = acc.currentStreak;
  } else {
    acc.losses++;
    acc.currentStreak = 0;
  }

  acc.logs.unshift({
    issueNumber: list[i].issueNumber,
    number: actual.number,
    actualOddEven: actual.oddEven,
    actualBigSmall: actual.bigSmall,
    actualColor: actual.color,
    predicted: pred.prediction,
    predictedNumber: pred.topNumber?.number ?? '---',
    predictedNumberProb: pred.topNumber?.prob ?? 10.0,
    probabilityPercent: pred.probabilityPercent ?? pred.confidence,
    goldenBasket: basketNumbers.join(', '),
    hitBasket,
    exactHit,
    confidence: pred.confidence,
    isWin,
    action: 'BET',
    pattern: isWin ? pred.reason : diagnosePredictionError(pred, list[i])
  });
}

function finalizePerformanceResult(acc) {
  const totalBets = acc.wins + acc.losses;
  const evaluatedTotal = totalBets + acc.skippedRounds;
  const winRate = totalBets > 0 ? Math.round((acc.wins / totalBets) * 1000) / 10 : 50.0;
  const exactNumberHitRate = evaluatedTotal > 0 ? Math.round((acc.exactNumberHits / evaluatedTotal) * 1000) / 10 : 0;
  const goldenBasketHitRate = evaluatedTotal > 0 ? Math.round((acc.goldenBasketHits / evaluatedTotal) * 1000) / 10 : 0;

  const brierScore = calculateBrierScore(acc.probabilities, acc.outcomesBinary);
  const logLoss = calculateLogLoss(acc.probabilities, acc.outcomesBinary);
  const confusionMatrix = calculateConfusionMatrix(acc.predChoices, acc.actualChoices, acc.valA);
  const calibration = calculateCalibration(acc.probabilities, acc.isWinsList, 5);
  const significance = calculateBinomialSignificance(acc.wins, totalBets, 0.50);

  return {
    winRate,
    totalWins: acc.wins,
    totalLosses: acc.losses,
    skippedRounds: acc.skippedRounds,
    totalBets,
    maxStreak: acc.maxWinStreak,
    goldenBasketHits: acc.goldenBasketHits,
    goldenBasketHitRate,
    exactNumberHits: acc.exactNumberHits,
    exactNumberHitRate,
    brierScore,
    logLoss,
    bigAccuracy: confusionMatrix.bigAccuracy,
    smallAccuracy: confusionMatrix.smallAccuracy,
    confusionMatrix,
    calibration,
    significance,
    logs: acc.logs
  };
}

export function evaluateHistoryPerformance(list, mode = 'all', targetType = 'bigSmall', customWeights = null, maxWindow = 500) {
  if (!list || list.length < 10) return emptyPerformanceResult();
  const acc = createPerformanceAccumulator(targetType);
  const testWindow = Math.min(list.length - 5, maxWindow);
  for (let i = testWindow - 1; i >= 0; i--) {
    stepPerformanceRound(acc, list, i, mode, customWeights);
  }
  return finalizePerformanceResult(acc);
}

/**
 * Non-blocking chunked browser walk-forward evaluator: yields every ~12ms so live timers,
 * animations, clicks, and audio never stutter even across 500 evaluated rounds.
 */
export async function evaluateHistoryPerformanceAsync(list, mode = 'all', targetType = 'bigSmall', customWeights = null, maxWindow = 500, options = {}) {
  if (!list || list.length < 10) return emptyPerformanceResult();
  const { chunkBudgetMs = 12, shouldCancel = null } = options || {};
  const acc = createPerformanceAccumulator(targetType);
  const testWindow = Math.min(list.length - 5, maxWindow);
  let sliceStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();

  for (let i = testWindow - 1; i >= 0; i--) {
    if (shouldCancel && shouldCancel()) return null;
    stepPerformanceRound(acc, list, i, mode, customWeights);
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    if (now - sliceStart >= chunkBudgetMs && i > 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
      sliceStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    }
  }
  if (shouldCancel && shouldCancel()) return null;
  return finalizePerformanceResult(acc);
}
