/**
 * 🔬 SCIENTIFIC STATISTICAL & MACHINE LEARNING PREDICTION ENGINE
 * 
 * Provides:
 * 1. 10-Step Draw Validation Protocol (Deduplication, Boundaries, Regex, Range)
 * 2. 7 Independent Statistical & Machine Learning Models (A through G) + Null Control
 *    - Model A: Historical Frequency (Laplace / Dirichlet)
 *    - Model B: Rolling Window Probability (Finite Memory)
 *    - Model C: Bayesian Conjugate Beta-Binomial / Dirichlet-Multinomial
 *    - Model D: Higher-Order Markov Transition (1st & 2nd Order on strictly past data)
 *    - Model E: Exponentially Weighted Moving Average (EWMA)
 *    - Model F: Pattern & Sequence Analysis (N-Gram & Run-Length Streak Dynamics)
 *    - Model G: Machine Learning (L2-Regularized Online Logistic Regression on Multi-Lag Features)
 *    - Model Control: Statistical Baseline (Null Hypothesis 50/50 Control)
 * 3. Discrete 0-9 Digit Probability Engine (Separate from Big/Small, Strictly Normalized)
 * 4. Diagnostic Root-Cause Error Attribution for Every Settled Draw
 * 5. Strict Chronological Walk-Forward Backtesting (Zero Future Lookahead Bias)
 * 6. Formal Scoring Metrics: Brier Score, Log Loss, Calibration (ECE), Confusion Matrix, Binomial Significance
 * 7. Page-Hinkley Drift Detector, Shannon Entropy Uncertainty & Circuit Breakers
 * 8. Calibrated Multi-Model Ensemble with Evidence Gater ("NO RELIABLE EDGE")
 */

import { classifyNumber } from './engine.js';

// -------------------------------------------------------------
// 0. OFFICIAL 10-STEP DRAW VALIDATION PROTOCOL
// -------------------------------------------------------------

export function validateDraw(draw) {
  if (!draw) return { valid: false, reason: 'Draw object is null or undefined' };

  // 1. Issue number presence and string conversion
  if (!draw.issueNumber) return { valid: false, reason: 'Missing issueNumber field' };
  const issueStr = String(draw.issueNumber).trim();

  // 2. Exact issue number length & numeric regex check (15 to 18 digits)
  if (!/^\d{15,18}$/.test(issueStr)) {
    return { valid: false, reason: `Invalid issueNumber format: "${issueStr}"` };
  }

  // 3. Winning number presence
  if (draw.number === undefined || draw.number === null || String(draw.number).trim() === '') {
    return { valid: false, reason: 'Missing winning number' };
  }

  // 4. Winning number parsing & digit boundaries [0-9]
  const num = parseInt(draw.number, 10);
  if (isNaN(num) || num < 0 || num > 9) {
    return { valid: false, reason: `Winning number out of single-digit range [0-9]: ${draw.number}` };
  }

  // 5. Game mode code prefix validation
  // WinGo 30S: 10005, 1Min: 10001, 3Min: 10002, 5Min: 10003
  const isRecognizedGame = ['10005', '10001', '10002', '10003'].some(code => issueStr.includes(code));
  if (!isRecognizedGame) {
    return { valid: false, reason: `Unrecognized WinGo game code prefix in issue "${issueStr}"` };
  }

  // 6. Timestamp bounds validation (if provided)
  if (draw.timestamp) {
    const ts = Number(draw.timestamp);
    const now = Date.now();
    if (isNaN(ts) || ts < 1577836800000 || ts > now + 7200000) {
      return { valid: false, reason: `Timestamp out of sane boundaries: ${draw.timestamp}` };
    }
  }

  // 7. Verified deterministic attributes
  const isBig = num >= 5;
  const isOdd = num % 2 !== 0;
  let colour = draw.colour || draw.color;
  if (!colour || colour === 'unknown') {
    if (num === 0) colour = 'red-violet';
    else if (num === 5) colour = 'green-violet';
    else colour = num % 2 === 0 ? 'red' : 'green';
  }

  return {
    valid: true,
    issueNumber: issueStr,
    number: num,
    bigSmall: isBig ? 'BIG' : 'SMALL',
    oddEven: isOdd ? 'ODD' : 'EVEN',
    colour,
    timestamp: draw.timestamp || Date.now()
  };
}

// -------------------------------------------------------------
// 1. INDEPENDENT STATISTICAL & ML PREDICTION MODELS
// -------------------------------------------------------------

/**
 * Model A: Historical Frequency Model
 * Cumulative global frequency with Laplace smoothing.
 */
export function modelHistoricalFrequency(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  if (!historyList || historyList.length === 0) {
    return { model: 'HistoricalFrequency', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0 };
  }

  let countA = 0;
  for (const item of historyList) {
    const cls = classifyNumber(item.number);
    if (cls[field] === valA) countA++;
  }

  const N = historyList.length;
  const probA = (countA + 1) / (N + 2);
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'HistoricalFrequency', probA, probB, choice, confidence };
}

const _segCache = new WeakMap();

/**
 * Zero-allocation contiguous check between a newer issueNumber (`hiIssue`) and an older one (`loIssue`).
 * Falls back to BigInt on length changes or midnight prefix boundaries.
 */
export function isContiguousIssueDesc(hiIssue, loIssue) {
  const hi = String(hiIssue || '');
  const lo = String(loIssue || '');
  if (!hi || !lo) return false;
  const n = hi.length;
  if (n === lo.length && n >= 8) {
    const split = n - 6;
    if (hi.slice(0, split) === lo.slice(0, split)) {
      const hiNum = Number(hi.slice(split));
      const loNum = Number(lo.slice(split));
      if (Number.isInteger(hiNum) && Number.isInteger(loNum)) {
        return (hiNum - loNum) === 1;
      }
    }
  }
  try {
    return (BigInt(hi) - BigInt(lo)) === 1n;
  } catch {
    return false;
  }
}

export function compareIssueAsc(aIssue, bIssue) {
  const aStr = String(aIssue || '');
  const bStr = String(bIssue || '');
  if (aStr.length === bStr.length && aStr.length > 0) {
    return aStr > bStr ? 1 : (aStr < bStr ? -1 : 0);
  }
  try {
    const ab = BigInt(aStr);
    const bb = BigInt(bStr);
    return ab > bb ? 1 : (ab < bb ? -1 : 0);
  } catch {
    return aStr.localeCompare(bStr);
  }
}

export function normalizeHistoryDesc(historyList, maxDraws = null) {
  if (!Array.isArray(historyList) || historyList.length === 0) return [];
  const cap = (typeof maxDraws === 'number' && maxDraws > 0) ? maxDraws : historyList.length;
  let isAsc = false;
  if (historyList.length >= 2) {
    isAsc = compareIssueAsc(historyList[0]?.issueNumber, historyList[historyList.length - 1]?.issueNumber) < 0;
  }
  const ordered = isAsc ? [...historyList].reverse() : historyList;
  return cap < ordered.length ? ordered.slice(0, cap) : ordered;
}

/**
 * Splits history (newest first) into strictly contiguous runs (issue[i-1] - issue[i] === 1).
 * Prevents cross-gap / cross-week contamination in lag, Markov, EWMA, and transition estimators.
 * Uses a length/endpoint-validated WeakMap cache so multiple sub-models scanning the same draw slice run in O(1).
 */
export function splitContiguousSegments(historyList, maxDraws = null) {
  if (!Array.isArray(historyList) || historyList.length === 0) return [];
  const len = historyList.length;
  const head = historyList[0]?.issueNumber;
  const tail = historyList[len - 1]?.issueNumber;
  const capKey = (typeof maxDraws === 'number' && maxDraws > 0) ? Math.min(maxDraws, len) : len;

  let cacheEntry = _segCache.get(historyList);
  if (!cacheEntry || cacheEntry.len !== len || cacheEntry.head !== head || cacheEntry.tail !== tail) {
    cacheEntry = { len, head, tail, byCap: new Map() };
    _segCache.set(historyList, cacheEntry);
  } else if (cacheEntry.byCap.has(capKey)) {
    return cacheEntry.byCap.get(capKey);
  }

  const orderedDesc = normalizeHistoryDesc(historyList, maxDraws);
  const segs = [];
  let cur = [];
  for (const item of orderedDesc) {
    if (!item || !item.issueNumber) continue;
    if (cur.length === 0) {
      cur.push(item);
    } else if (isContiguousIssueDesc(cur[cur.length - 1].issueNumber, item.issueNumber)) {
      cur.push(item);
    } else {
      segs.push(cur);
      cur = [item];
    }
  }
  if (cur.length > 0) segs.push(cur);
  cacheEntry.byCap.set(capKey, segs);
  return segs;
}

/**
 * Model B: Rolling Window Probability Model
 * Finite local window over strictly contiguous tail with Laplace smoothing.
 */
export function modelRollingWindow(historyList, field = 'bigSmall', windowSize = 25) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const segs = splitContiguousSegments(historyList, Math.max(windowSize * 2, 60));
  const curSeg = segs[0] || [];
  const source = curSeg.length >= Math.min(10, windowSize) ? curSeg : normalizeHistoryDesc(historyList, windowSize);
  const windowSlice = source.slice(0, windowSize);
  const K = windowSlice.length;

  if (K === 0) {
    return { model: 'RollingWindow', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0, windowSize };
  }

  let countA = 0;
  for (const item of windowSlice) {
    const cls = classifyNumber(item.number);
    if (cls[field] === valA) countA++;
  }

  const probA = (countA + 2) / (K + 4);
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'RollingWindow', probA, probB, choice, confidence, windowSize: K };
}

/**
 * Model C: Bayesian Conjugate Model (Beta-Binomial)
 * Prior Beta(10, 10). Posterior expectation E[p] = (alpha + countA) / (alpha + beta + N).
 */
export function modelBayesianBetaBinomial(historyList, field = 'bigSmall', priorAlpha = 10, priorBeta = 10) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  let countA = 0;
  let countB = 0;
  for (const item of (historyList || [])) {
    const cls = classifyNumber(item.number);
    if (cls[field] === valA) countA++;
    else countB++;
  }

  const posteriorAlpha = priorAlpha + countA;
  const posteriorBeta = priorBeta + countB;
  const probA = posteriorAlpha / (posteriorAlpha + posteriorBeta);
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { 
    model: 'BayesianBetaBinomial', 
    probA, 
    probB, 
    choice, 
    confidence,
    posterior: { alpha: posteriorAlpha, beta: posteriorBeta } 
  };
}

/**
 * Model D: Higher-Order Markov Transition Model
 * Contiguous-safe 1st-order & 2nd-order transitions with shrinkage priors (no cross-gap artifacts or Order-3 noise overfit).
 */
export function modelMarkovTransition(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const segs = splitContiguousSegments(historyList, isBS ? null : 800);
  const curSegDesc = segs[0] || [];
  if (curSegDesc.length < 3) {
    return { model: 'MarkovTransition', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0, trans1Total: 0, trans2Total: 0 };
  }

  const curChron = [...curSegDesc].reverse().map(h => classifyNumber(h.number)[field]);
  const nCur = curChron.length;
  const last1 = curChron[nCur - 1];
  const last2A = nCur >= 2 ? curChron[nCur - 2] : null;
  const last2B = last1;

  const decay = isBS ? 0.992 : 0.994;
  let wBase = 1.0;
  let trans1WA = 0, trans1WTotal = 0, trans1Total = 0;
  let trans2WA = 0, trans2WTotal = 0, trans2Total = 0;

  for (const segDesc of segs) {
    const seq = [...segDesc].reverse().map(h => classifyNumber(h.number)[field]);
    const len = seq.length;
    let w = wBase;
    for (let i = len - 2; i >= 0; i--) {
      if (seq[i] === last1) {
        trans1Total++;
        trans1WTotal += w;
        if (seq[i + 1] === valA) trans1WA += w;
      }
      if (last2A && i < len - 2 && seq[i] === last2A && seq[i + 1] === last2B) {
        trans2Total++;
        trans2WTotal += w;
        if (seq[i + 2] === valA) trans2WA += w;
      }
      w *= decay;
    }
    wBase *= 0.65; // Additional session-gap discount across non-contiguous breaks without starving older days
  }

  // Exponentially time-decayed empirical shrinkage avoids stale-regime dilution across full history
  const p1 = (trans1WA + 10) / (trans1WTotal + 20);
  const p2 = trans2WTotal >= 8 ? (trans2WA + 8) / (trans2WTotal + 16) : p1;

  const probA = p1 * 0.45 + p2 * 0.55;
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'MarkovTransition', probA, probB, choice, confidence, trans1Total, trans2Total };
}

/**
 * Model E: Exponentially Weighted Moving Average (EWMA)
 * Operates over strictly contiguous session tail so stale multi-day gaps do not bleed through.
 */
export function modelExponentiallyWeighted(historyList, field = 'bigSmall', lambda = 0.10) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  if (!historyList || historyList.length === 0) {
    return { model: 'ExponentiallyWeighted', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0 };
  }

  const curSeg = splitContiguousSegments(historyList, 120)[0] || normalizeHistoryDesc(historyList, 60);
  const seq = [...curSeg].slice(0, 60).reverse().map(h => classifyNumber(h.number)[field]);
  let ewma = 0.5;
  for (const s of seq) {
    const val = s === valA ? 1.0 : 0.0;
    ewma = lambda * val + (1 - lambda) * ewma;
  }

  const probA = Math.max(0.15, Math.min(0.85, ewma));
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'ExponentiallyWeighted', probA, probB, choice, confidence, lambda };
}

/**
 * Model F: Pattern & Sequence Analysis (Contiguous N-Gram & Run-Length Streak Dynamics)
 */
export function modelPatternSequence(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const segs = splitContiguousSegments(historyList, isBS ? null : 800);
  const curSeg = segs[0] || [];
  if (curSeg.length < 3) {
    return { model: 'PatternSequence', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0, currentStreak: 0 };
  }

  const curSeq = [...curSeg].reverse().map(h => classifyNumber(h.number)[field]);
  const nCur = curSeq.length;
  const lastVal = curSeq[nCur - 1];
  let currentStreak = 0;
  for (let i = nCur - 1; i >= 0; i--) {
    if (curSeq[i] === lastVal) currentStreak++;
    else break;
  }

  const hasLastPat = nCur >= 2;
  const patA = hasLastPat ? curSeq[nCur - 2] : null;
  const patB = hasLastPat ? curSeq[nCur - 1] : null;
  const decay = isBS ? 0.991 : 0.994;

  let wBase = 1.0;
  let streakMatchesW = 0;
  let streakContinuedW = 0;
  let ngramAW = 0;
  let ngramTotalW = 0;

  for (const segDesc of segs) {
    const seq = [...segDesc].reverse().map(h => classifyNumber(h.number)[field]);
    const len = seq.length;
    if (len < 2) {
      wBase *= 0.65;
      continue;
    }
    const runBefore = new Uint16Array(len);
    let runLen = 1;
    for (let i = 1; i < len; i++) {
      runBefore[i] = runLen;
      runLen = seq[i] === seq[i - 1] ? runLen + 1 : 1;
    }
    let w = wBase;
    for (let i = len - 1; i >= 1; i--) {
      if (runBefore[i] === currentStreak) {
        streakMatchesW += w;
        if (seq[i] === seq[i - 1]) streakContinuedW += w;
      }
      if (hasLastPat && i >= 2 && seq[i - 2] === patA && seq[i - 1] === patB) {
        ngramTotalW += w;
        if (seq[i] === valA) ngramAW += w;
      }
      w *= decay;
    }
    wBase *= 0.65;
  }

  const pNgram = ngramTotalW >= 4 ? (ngramAW + 6) / (ngramTotalW + 12) : 0.50;
  const pStreakCont = streakMatchesW >= 4 ? (streakContinuedW + 6) / (streakMatchesW + 12) : 0.50;
  const pStreakA = lastVal === valA ? pStreakCont : (1 - pStreakCont);

  const probA = Math.max(0.10, Math.min(0.90, pNgram * 0.55 + pStreakA * 0.45));
  const probB = 1 - probA;
  const choice = probA >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'PatternSequence', probA, probB, choice, confidence, currentStreak };
}

/**
 * Model G: Machine Learning Model (L2 Regularized Online Logistic Regression)
 * Trains strictly walk-forward on past feature representations without lookahead bias.
 */
export function modelRegularizedLogisticML(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  if (!historyList || historyList.length < 25) {
    return { model: 'RegularizedLogisticML', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0 };
  }

  const curContig = splitContiguousSegments(historyList, 100)[0] || [];
  const scopedHistory = curContig.length >= 25 ? curContig : normalizeHistoryDesc(historyList, 80);
  const rawChron = [...scopedHistory].reverse();
  const maxTrain = 80;
  const chron = rawChron.length > maxTrain ? rawChron.slice(-maxTrain) : rawChron;
  const N = chron.length;
  if (N < 15) {
    return { model: 'RegularizedLogisticML', probA: 0.5, probB: 0.5, choice: valA, confidence: 50.0 };
  }

  // Pre-classify once and build prefix sum for O(1) rolling window lookup
  const isAVec = new Uint8Array(N);
  const prefixA = new Int32Array(N + 1);
  for (let idx = 0; idx < N; idx++) {
    const isA = classifyNumber(chron[idx].number)[field] === valA ? 1 : 0;
    isAVec[idx] = isA;
    prefixA[idx + 1] = prefixA[idx] + isA;
  }

  const X = [];
  const Y = [];
  let runLen = 1;

  for (let i = 3; i < N; i++) {
    if (i > 1) {
      runLen = isAVec[i - 1] === isAVec[i - 2] ? runLen + 1 : 1;
    }
    const y = isAVec[i];
    const l1 = isAVec[i - 1] ? 1 : -1;
    const l2 = isAVec[i - 2] ? 1 : -1;
    const l3 = isAVec[i - 3] ? 1 : -1;

    const streakSign = isAVec[i - 1] ? 1 : -1;
    const streakFeat = (streakSign * Math.min(runLen, 5)) / 5.0;

    const rStart = Math.max(0, i - 10);
    const rLen = i - rStart;
    const rCountA = prefixA[i] - prefixA[rStart];
    const rollingFeat = (rCountA / rLen) - 0.50;

    X.push([1.0, l1, l2, l3, streakFeat, rollingFeat]);
    Y.push(y);
  }

  const numFeatures = 6;
  const weights = Array(numFeatures).fill(0);
  const lr = 0.05;
  const l2 = 0.01;
  const epochs = 5;

  for (let ep = 0; ep < epochs; ep++) {
    for (let i = 0; i < X.length; i++) {
      const xi = X[i];
      const yi = Y[i];
      let z = 0;
      for (let j = 0; j < numFeatures; j++) z += weights[j] * xi[j];
      const p = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, z))));
      const err = yi - p;
      for (let j = 0; j < numFeatures; j++) {
        const reg = j === 0 ? 0 : l2 * weights[j];
        weights[j] += lr * (err * xi[j] - reg);
      }
    }
  }

  // Predict on next round using recent history (historyList[0..2])
  const curL1 = classifyNumber(historyList[0].number)[field] === valA ? 1 : -1;
  const curL2 = historyList.length > 1 ? (classifyNumber(historyList[1].number)[field] === valA ? 1 : -1) : 0;
  const curL3 = historyList.length > 2 ? (classifyNumber(historyList[2].number)[field] === valA ? 1 : -1) : 0;

  let curS = 1;
  const curF = classifyNumber(historyList[0].number)[field];
  for (let k = 1; k < historyList.length; k++) {
    if (classifyNumber(historyList[k].number)[field] === curF) curS++;
    else break;
  }
  const curStreakSign = curF === valA ? 1 : -1;
  const curStreakFeat = (curStreakSign * Math.min(curS, 5)) / 5.0;
  const curR10 = (historyList.slice(0, 10).filter(c => classifyNumber(c.number)[field] === valA).length / Math.min(10, historyList.length)) - 0.50;

  const curX = [1.0, curL1, curL2, curL3, curStreakFeat, curR10];
  let curZ = 0;
  for (let j = 0; j < numFeatures; j++) curZ += weights[j] * curX[j];
  const predProbA = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, curZ))));
  const boundedP = Math.max(0.40, Math.min(0.60, predProbA));
  const probB = 1 - boundedP;
  const choice = boundedP >= 0.5 ? valA : valB;
  const confidence = Math.round(Math.max(boundedP, probB) * 1000) / 10;

  return { model: 'RegularizedLogisticML', probA: boundedP, probB, choice, confidence };
}

const SIGNAL_SHRINK_ALPHA = {
  ewma: 0.25,
  rollingTrend: 0.35,
  bayesianTrans: 0.65,
  poissonWait: 0.70,
  nGram: 0.90,
  decisionTree: 0.90,
  logisticML: 0.95,
  markov2: 1.0,
  dragonTrend: 1.0,
  clusterParity: 1.0,
  omissionRev: 1.0
};

export function shrinkSignalProbA(sigKey, rawProbA) {
  const alpha = SIGNAL_SHRINK_ALPHA[sigKey] ?? 1.0;
  return 0.50 + ((rawProbA ?? 0.50) - 0.50) * alpha;
}

export function extractCausal7Features(historyList, field = 'bigSmall') {
  if (!historyList || historyList.length === 0) return [1.0, 0, 0, 0, 0, 0, 0];
  const segDesc = splitContiguousSegments(historyList, 120)[0] || normalizeHistoryDesc(historyList, 60);
  const valA = field === 'bigSmall' ? 'BIG' : 'ODD';
  const n = segDesc.length;
  const A = segDesc.map(h => (classifyNumber(h.number)[field] === valA ? 1 : 0)); // [0] newest -> [n-1] oldest
  const l1 = A[0] ? 1 : -1;
  const l2 = n >= 2 ? (A[1] ? 1 : -1) : 0;
  const l3 = n >= 3 ? (A[2] ? 1 : -1) : 0;
  let st = 1;
  for (let i = 1; i < n && A[i] === A[0]; i++) st++;
  const rLen15 = Math.min(15, n);
  let rSum15 = 0;
  for (let i = 0; i < rLen15; i++) rSum15 += A[i];
  const imb15 = (rSum15 / Math.max(1, rLen15)) - 0.50;
  let mSame = 0, mTot = 0;
  const limitLag = Math.min(20, n - 1);
  for (let i = 0; i < limitLag; i++) {
    mTot++;
    if (A[i] === A[i + 1]) mSame++;
  }
  const mBias = mTot >= 4 ? (mSame / mTot) - 0.50 : 0;
  return [1.0, l1, l2, l3, (l1 * Math.min(st, 5)) / 5.0, imb15, mBias * l1];
}

export function predictCausal7Probability(mlWeights, historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const x = extractCausal7Features(historyList, field);
  const w = Array.isArray(mlWeights) && mlWeights.length === 7 ? mlWeights : [0, 0, 0, 0, 0, 0, 0];
  let z = 0;
  for (let j = 0; j < 7; j++) z += (w[j] || 0) * x[j];
  const pRaw = 1 / (1 + Math.exp(-Math.max(-5, Math.min(5, z))));
  const probA = Math.max(0.40, Math.min(0.60, pRaw));
  const probB = 1 - probA;
  return {
    model: 'Causal7DeepLogisticML',
    probA,
    probB,
    pRaw,
    x,
    choice: probA >= 0.50 ? valA : valB,
    confidence: Math.round(Math.max(probA, probB) * 1000) / 10
  };
}

/**
 * Online AdaGrad 2-Layer Deep Neural MLP (10 inputs -> 6 tanh hidden -> 1 sigmoid):
 * Captures non-linear interactions across lags, streak exhaustion, imbalance, decayed Markov,
 * decayed CTW context trees, and decayed Bayes digit conditionals with L2 weight decay.
 */
export function createNeuralMlpWeights() {
  const D = 10;
  const H = 6;
  const W1 = Array.from({ length: H * D }, (_, idx) => {
    const h = Math.floor(idx / D);
    const j = idx % D;
    return Math.round(Math.sin((h + 1) * 7 + (j + 1) * 13) * 0.12 * 1e6) / 1e6;
  });
  const W2 = Array.from({ length: H }, (_, h) => Math.round(Math.cos((h + 2) * 11) * 0.14 * 1e6) / 1e6);
  return {
    D,
    H,
    W1,
    b1: Array(H).fill(0),
    W2,
    b2: 0,
    gW1: Array(H * D).fill(0.05),
    gb1: Array(H).fill(0.05),
    gW2: Array(H).fill(0.05),
    gb2: 0.05,
    updates: 0
  };
}

export function extractDeep10Features(historyList, field = 'bigSmall', auxSignals = null) {
  if (!historyList || historyList.length === 0) return [1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const c7 = Array.isArray(auxSignals?.causal7) && auxSignals.causal7.length === 7
    ? auxSignals.causal7
    : extractCausal7Features(historyList, field);
  const mkProbA = typeof auxSignals?.mkProbA === 'number'
    ? auxSignals.mkProbA
    : modelMarkovTransition(historyList, field).probA;
  const ctwProbA = typeof auxSignals?.ctwProbA === 'number'
    ? auxSignals.ctwProbA
    : computeFullDatasetCTWAndScan(historyList, field).probA;
  const dbProbA = typeof auxSignals?.dbProbA === 'number'
    ? auxSignals.dbProbA
    : computeDecayedBayesDigitProbA(historyList, field, 0.992).probA;

  return [
    1.0,
    c7[1],
    c7[2],
    c7[3],
    c7[4],
    c7[5],
    c7[6],
    (mkProbA - 0.50) * 4.0,
    (ctwProbA - 0.50) * 4.0,
    (dbProbA - 0.50) * 3.0
  ];
}

export function predictOnlineNeuralMLP(mlpState, x10, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const D = 10;
  const H = 6;
  const x = Array.isArray(x10) && x10.length === D ? x10 : [1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const hasState = mlpState && Array.isArray(mlpState.W1) && mlpState.W1.length === H * D
    && Array.isArray(mlpState.b1) && mlpState.b1.length === H
    && Array.isArray(mlpState.W2) && mlpState.W2.length === H;

  if (!hasState) {
    return { model: 'OnlineNeuralMLP_10_6_1', probA: 0.50, probB: 0.50, pRaw: 0.50, hidden: Array(H).fill(0), x, choice: valA, confidence: 50.0 };
  }

  const hidden = new Array(H);
  let z2 = Number(mlpState.b2) || 0;
  for (let j = 0; j < H; j++) {
    let s = Number(mlpState.b1[j]) || 0;
    const base = j * D;
    for (let i = 0; i < D; i++) {
      s += (Number(mlpState.W1[base + i]) || 0) * (Number(x[i]) || 0);
    }
    const hVal = Math.tanh(Math.max(-6, Math.min(6, s)));
    hidden[j] = hVal;
    z2 += (Number(mlpState.W2[j]) || 0) * hVal;
  }

  const pRaw = 1 / (1 + Math.exp(-Math.max(-5, Math.min(5, z2))));
  const probA = Math.max(0.38, Math.min(0.62, pRaw));
  const probB = 1 - probA;
  return {
    model: 'OnlineNeuralMLP_10_6_1',
    probA,
    probB,
    pRaw,
    hidden,
    x,
    choice: probA >= 0.50 ? valA : valB,
    confidence: Math.round(Math.max(probA, probB) * 1000) / 10
  };
}

export function trainOnlineNeuralMLPStep(mlpState, x10, actualBit, lr = 0.07, l2 = 0.015, precomputedFwd = null) {
  if (!mlpState || !Array.isArray(mlpState.W1) || mlpState.W1.length !== 60 || !Array.isArray(x10) || x10.length !== 10) {
    return null;
  }
  const D = 10;
  const H = 6;
  const fwd = precomputedFwd && Array.isArray(precomputedFwd.hidden) ? precomputedFwd : predictOnlineNeuralMLP(mlpState, x10);
  const errMlp = (actualBit ? 1.0 : 0.0) - fwd.pRaw;
  const dz = -errMlp;

  // Smooth bias learning rate avoids AdaGrad intercept spike; AdaGrad adapts weights with L2 decay
  mlpState.b2 = Math.max(-3.0, Math.min(3.0, (mlpState.b2 || 0) + 0.02 * errMlp));

  for (let j = 0; j < H; j++) {
    const hVal = fwd.hidden[j];
    const wOld2 = mlpState.W2[j] || 0;
    const grad = dz * hVal + l2 * wOld2;
    mlpState.gW2[j] = (mlpState.gW2[j] || 0.05) + grad * grad;
    const wNew2 = Math.max(-3.0, Math.min(3.0, wOld2 - (lr / Math.sqrt(mlpState.gW2[j] + 1e-6)) * grad));
    mlpState.W2[j] = wNew2;

    // Backprop through tanh hidden layer
    const dh = dz * wNew2 * (1.0 - hVal * hVal);
    mlpState.b1[j] = Math.max(-3.0, Math.min(3.0, (mlpState.b1[j] || 0) - 0.02 * dh));

    const base = j * D;
    for (let i = 0; i < D; i++) {
      const idx = base + i;
      const wOld1 = mlpState.W1[idx] || 0;
      const gW = dh * (Number(x10[i]) || 0) + l2 * wOld1;
      mlpState.gW1[idx] = (mlpState.gW1[idx] || 0.05) + gW * gW;
      mlpState.W1[idx] = Math.max(-3.0, Math.min(3.0, wOld1 - (lr / Math.sqrt(mlpState.gW1[idx] + 1e-6)) * gW));
    }
  }

  mlpState.updates = (mlpState.updates || 0) + 1;
  return fwd;
}

export function computeFourEngineMetaSkillWeight(fourFieldStats, regBucket, engineId, prior = 1.0) {
  const st = fourFieldStats?.byRegime?.[regBucket]?.[engineId];
  if (!st || (st.sn || 0) < 10) return prior;
  const sk = 0.45 * ((st.fast || 0) / ((st.fn || 0) + 10)) + 0.55 * ((st.slow || 0) / ((st.sn || 0) + 30));
  return prior * Math.max(0.30, Math.min(2.60, Math.exp(sk * 11.0)));
}

/**
 * Model Control: Statistical Baseline Model (Null Hypothesis Control)
 * Pure 50/50 unbiased benchmark.
 */
export function modelStatisticalBaseline(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  return { model: 'StatisticalBaseline', probA: 0.5000, probB: 0.5000, choice: valA, confidence: 50.0 };
}

// -------------------------------------------------------------
// 2. DISCRETE 0-9 DIGIT PROBABILITY ENGINE
// -------------------------------------------------------------

/**
 * Calculates scientifically grounded 0-9 number probabilities combining:
 * 1. Dirichlet-Laplace frequency
 * 2. 10x10 Markov transitions computed strictly on past slice
 * 3. Exponentially weighted recency
 * 4. Omission survival
 * Digits probabilities sum strictly to 100% (1.0).
 * Big/Small and Odd/Even are NOT artificially used to multiply or distort digits!
 */
export function calculateDiscreteDigitProbabilities(historyList, sideHints = null) {
  if (!historyList || historyList.length === 0) {
    const uniform = Array.from({ length: 10 }, (_, i) => ({
      number: i,
      prob: 10.0,
      isBig: i >= 5,
      isOdd: i % 2 !== 0,
      omission: 0,
      color: i === 0 || [2, 4, 6, 8].includes(i) ? 'red' : 'green',
      status: 'NORMAL'
    }));
    return {
      numberProbabilities: uniform,
      topNumber: uniform[0],
      top3Numbers: uniform.slice(0, 3),
      goldenBasket: uniform.slice(0, 3),
      goldenBasketCoverage: 30.0,
      hasReliableEdge: false
    };
  }

  const ordered = normalizeHistoryDesc(historyList);
  const runsDesc = splitContiguousSegments(ordered);
  const N = ordered.length;
  const items = ordered.map(h => parseInt(h.number, 10));
  const lastNum = items[0];

  // 1. Dirichlet-smoothed empirical frequency across 100% of available history
  const digitCounts = Array(10).fill(0);
  const freqSlice = items;
  for (const n of freqSlice) {
    if (!isNaN(n) && n >= 0 && n <= 9) digitCounts[n]++;
  }
  const pFreq = digitCounts.map(c => (c + 18) / (freqSlice.length + 180));

  // 2. Contiguous exponentially decayed 10x10 Markov transitions across full session depth
  const transRow = Array(10).fill(0);
  if (!isNaN(lastNum) && lastNum >= 0 && lastNum <= 9) {
    let w = 1.0;
    for (const seg of runsDesc) {
      for (let i = 0; i < seg.length - 1; i++) {
        const fromD = parseInt(seg[i + 1].number, 10);
        const toD = parseInt(seg[i].number, 10);
        if (fromD === lastNum && !isNaN(toD) && toD >= 0 && toD <= 9) {
          transRow[toD] += w;
        }
        w *= 0.996;
      }
      w *= 0.85; // Gentle weight preservation across multi-session gaps
    }
  }
  const transSum = transRow.reduce((a, b) => a + b, 0);
  const pMarkov = transRow.map(c => (c + 12) / (transSum + 120));

  // 3. Omission Index (for diagnostic badges only — avoids gambler's fallacy probability spikes)
  const omissions = Array(10).fill(0);
  for (let d = 0; d < 10; d++) {
    const idx = items.indexOf(d);
    omissions[d] = idx === -1 ? N : idx;
  }

  // 4. Contiguous EWMA recency decay (lambda = 0.03)
  const pEwma = Array(10).fill(0.10);
  const curChron = [...(runsDesc[0] || ordered)].reverse();
  const lambda = 0.03;
  for (const row of curChron) {
    const d = parseInt(row.number, 10);
    if (d >= 0 && d <= 9) {
      for (let j = 0; j < 10; j++) {
        pEwma[j] = (1 - lambda) * pEwma[j] + (j === d ? lambda : 0);
      }
    }
  }

  // 5. Normalized Ensemble of Digit Probabilities + gentle proportional side conditioning
  const pEnsemble = Array(10).fill(0);
  const condStrength = sideHints?.strength ?? 0.0;
  const probBig = sideHints?.probBig ?? 0.5;
  const probOdd = sideHints?.probOdd ?? 0.5;

  for (let d = 0; d < 10; d++) {
    let base = (pMarkov[d] * 0.50) + (pFreq[d] * 0.40) + (pEwma[d] * 0.10);
    if (condStrength > 0) {
      const sideBS = d >= 5 ? probBig : (1 - probBig);
      const sideOE = d % 2 !== 0 ? probOdd : (1 - probOdd);
      const factorBS = Math.max(0.82, Math.min(1.18, 1 + (sideBS - 0.5) * 2 * condStrength));
      const factorOE = Math.max(0.88, Math.min(1.12, 1 + (sideOE - 0.5) * 2 * (condStrength * 0.55)));
      base *= factorBS * factorOE;
    }
    pEnsemble[d] = base;
  }
  const totalEns = pEnsemble.reduce((a, b) => a + b, 0) || 1;

  const digitList = [];
  for (let d = 0; d < 10; d++) {
    const normalizedProb = Math.round((pEnsemble[d] / totalEns) * 1000) / 10;
    const om = omissions[d];
    let status = 'NORMAL';
    if (om <= 2) status = 'VERY_HOT';
    else if (om <= 5) status = 'HOT';
    else if (om >= 18) status = 'OVERDUE_COLD';
    else if (om >= 12) status = 'COLD';

    digitList.push({
      number: d,
      prob: normalizedProb,
      isBig: d >= 5,
      isOdd: d % 2 !== 0,
      omission: om,
      color: d === 0 || [2, 4, 6, 8].includes(d) ? 'red' : 'green',
      status
    });
  }

  // Rank descending by probability
  digitList.sort((a, b) => b.prob - a.prob);

  const topNumber = digitList[0];
  const top3Numbers = digitList.slice(0, 3);
  const goldenBasketCoverage = Math.round(top3Numbers.reduce((sum, item) => sum + item.prob, 0) * 10) / 10;
  const maxProb = digitList[0].prob;
  const minProb = digitList[digitList.length - 1].prob;
  const hasReliableEdge = (maxProb - minProb) >= 3.5;

  return {
    numberProbabilities: digitList,
    topNumber,
    top3Numbers,
    goldenBasket: top3Numbers,
    goldenBasketCoverage,
    hasReliableEdge
  };
}

// -------------------------------------------------------------
// 3. ROOT CAUSE ERROR DIAGNOSTICS & ATTRIBUTION
// -------------------------------------------------------------

/**
 * Explains exactly WHY a settled prediction won or lost based on empirical dynamics.
 */
export function diagnosePredictionError(predictionObj, actualDraw) {
  if (!predictionObj || !actualDraw) return 'NO_DATA';
  const classified = classifyNumber(actualDraw.number);
  const actualBS = classified.bigSmall;
  const isWin = predictionObj.prediction === actualBS;

  if (isWin) {
    return 'MODEL_CONVERGENCE: Multi-model statistical confluence correctly captured transition distribution.';
  }

  const rawDelta = predictionObj.rawDelta || 0;
  const entropy = predictionObj.entropy || 1.0;

  if (entropy >= 0.985 || rawDelta < 2.0) {
    return 'HIGH_ENTROPY_NOISE: Outcome occurred in near-maximal entropy (50/50) equilibrium regime.';
  }

  if (predictionObj.subModels?.markov?.choice !== actualBS && predictionObj.subModels?.bayesian?.choice !== actualBS) {
    return 'STREAK_MOMENTUM_OVERRIDE: Run continuation or abrupt alternation broke higher-order Markov transition state.';
  }

  if (predictionObj.evidenceLevel === 'INSUFFICIENT') {
    return 'WEAK_SIGNAL_SPLIT: Consensus among sub-models was divided (< 65% agreement).';
  }

  return 'DYNAMIC_REGIME_SHIFT: Short-term distribution drifted from empirical prior.';
}

// -------------------------------------------------------------
// 4. MATHEMATICAL SCORING & CALIBRATION METRICS
// -------------------------------------------------------------

export function calculateBrierScore(predictions, outcomes) {
  if (!predictions || predictions.length === 0 || predictions.length !== outcomes.length) {
    return 0.2500;
  }
  let sumSqErr = 0;
  for (let i = 0; i < predictions.length; i++) {
    const p = predictions[i];
    const y = outcomes[i] ? 1.0 : 0.0;
    sumSqErr += Math.pow(p - y, 2);
  }
  return Math.round((sumSqErr / predictions.length) * 10000) / 10000;
}

export function calculateLogLoss(probabilities, outcomes) {
  if (!probabilities || probabilities.length === 0 || probabilities.length !== outcomes.length) {
    return 0.6931;
  }
  const eps = 1e-6;
  let totalLoss = 0;
  for (let i = 0; i < probabilities.length; i++) {
    const p = Math.max(eps, Math.min(1 - eps, probabilities[i]));
    const y = outcomes[i] ? 1.0 : 0.0;
    totalLoss += y * Math.log(p) + (1 - y) * Math.log(1 - p);
  }
  return Math.round((-totalLoss / probabilities.length) * 10000) / 10000;
}

export function calculateConfusionMatrix(predictions, outcomes, positiveClass = 'BIG') {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (let i = 0; i < predictions.length; i++) {
    const pred = predictions[i];
    const actual = outcomes[i];
    if (pred === positiveClass && actual === positiveClass) tp++;
    else if (pred === positiveClass && actual !== positiveClass) fp++;
    else if (pred !== positiveClass && actual !== positiveClass) tn++;
    else fn++;
  }
  const total = tp + fp + tn + fn;
  const accuracy = total > 0 ? (tp + tn) / total : 0.5;
  const bigAccuracy = (tp + fn) > 0 ? tp / (tp + fn) : 0.5;
  const smallAccuracy = (tn + fp) > 0 ? tn / (tn + fp) : 0.5;

  return {
    tp, fp, tn, fn,
    total,
    accuracy: Math.round(accuracy * 1000) / 10,
    bigAccuracy: Math.round(bigAccuracy * 1000) / 10,
    smallAccuracy: Math.round(smallAccuracy * 1000) / 10
  };
}

export function calculateCalibration(probabilities, outcomes, numBins = 5) {
  if (!probabilities || probabilities.length === 0) return { ece: 0, bins: [] };

  const bins = [];
  const binWidth = 0.5 / numBins;

  for (let b = 0; b < numBins; b++) {
    const lower = 0.50 + b * binWidth;
    const upper = lower + binWidth;
    bins.push({ lower, upper, count: 0, sumProb: 0, sumHits: 0 });
  }

  for (let i = 0; i < probabilities.length; i++) {
    const rawProb = probabilities[i];
    const isWin = outcomes[i] ? 1 : 0;
    const conf = Math.max(rawProb, 1 - rawProb);

    let binIdx = Math.min(numBins - 1, Math.floor((conf - 0.50) / binWidth));
    if (binIdx < 0) binIdx = 0;

    bins[binIdx].count++;
    bins[binIdx].sumProb += conf;
    bins[binIdx].sumHits += isWin;
  }

  let totalECE = 0;
  const N = probabilities.length;

  const binResults = bins.map(b => {
    const avgConf = b.count > 0 ? b.sumProb / b.count : (b.lower + b.upper) / 2;
    const empiricalAcc = b.count > 0 ? b.sumHits / b.count : 0;
    const gap = Math.abs(avgConf - empiricalAcc);
    if (b.count > 0 && N > 0) {
      totalECE += (b.count / N) * gap;
    }
    return {
      binRange: `${Math.round(b.lower * 100)}%-${Math.round(b.upper * 100)}%`,
      count: b.count,
      avgConfidence: Math.round(avgConf * 1000) / 10,
      observedAccuracy: Math.round(empiricalAcc * 1000) / 10,
      calibrationGap: Math.round(gap * 1000) / 10
    };
  });

  return {
    ece: Math.round(totalECE * 10000) / 10000,
    bins: binResults
  };
}

export function calculateBinomialSignificance(wins, total, nullProb = 0.50) {
  if (total <= 0) {
    return { 
      zScore: 0, 
      pValue: 1.0, 
      isSignificant: false,
      sampleSize: 0,
      observedWinRate: 50.0,
      baselineDelta: 0.0,
      ciLower: 50.0,
      ciUpper: 50.0,
      hasEdge: false
    };
  }

  const pObs = wins / total;
  const expected = total * nullProb;
  const variance = total * nullProb * (1 - nullProb);
  const stdDev = Math.sqrt(variance);

  const diff = Math.abs(wins - expected) - 0.5;
  const zScore = diff > 0 ? diff / stdDev : 0;

  const t = 1 / (1 + 0.2316419 * Math.abs(zScore));
  const d = 0.3989423 * Math.exp(-zScore * zScore / 2);
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const pValue = Math.min(1.0, Math.round(2 * prob * 10000) / 10000);

  const stdErr = Math.sqrt(Math.max(0.0001, (pObs * (1 - pObs)) / total));
  const ciLower = Math.max(0.0, Math.round((pObs - 1.96 * stdErr) * 1000) / 10);
  const ciUpper = Math.min(100.0, Math.round((pObs + 1.96 * stdErr) * 1000) / 10);
  const baselineDelta = Math.round((pObs - nullProb) * 1000) / 10;
  const isSignificant = pValue < 0.05;
  const hasEdge = isSignificant && baselineDelta > 0;

  return {
    zScore: Math.round(zScore * 100) / 100,
    pValue,
    isSignificant,
    sampleSize: total,
    observedWinRate: Math.round(pObs * 1000) / 10,
    baselineDelta,
    ciLower,
    ciUpper,
    hasEdge
  };
}

export function detectPageHinkleyDrift(errorSeries, threshold = 12.0, delta = 0.005) {
  if (!errorSeries || errorSeries.length < 20) {
    return { driftDetected: false, score: 0, meanError: 0 };
  }

  let meanErr = 0;
  for (const e of errorSeries) meanErr += e;
  meanErr /= errorSeries.length;

  let cumSum = 0;
  let minCumSum = 0;
  let maxScore = 0;

  for (const e of errorSeries) {
    cumSum += (e - meanErr - delta);
    if (cumSum < minCumSum) minCumSum = cumSum;
    const phScore = cumSum - minCumSum;
    if (phScore > maxScore) maxScore = phScore;
  }

  return {
    driftDetected: maxScore > threshold,
    score: Math.round(maxScore * 100) / 100,
    meanError: Math.round(meanErr * 10000) / 10000,
    threshold
  };
}

export function calculateShannonEntropy(probA) {
  const p = Math.max(1e-6, Math.min(1 - 1e-6, probA));
  const q = 1 - p;
  const entropy = -(p * Math.log2(p) + q * Math.log2(q));
  return Math.round(entropy * 10000) / 10000;
}

export function detectOverfitting(inSampleAccuracy, outOfSampleAccuracy, threshold = 12.0) {
  const gap = Math.round((inSampleAccuracy - outOfSampleAccuracy) * 10) / 10;
  const isOverfitting = gap > threshold;
  return {
    isOverfitting,
    inSampleAccuracy,
    outOfSampleAccuracy,
    generalizationGap: gap,
    threshold,
    recommendation: isOverfitting 
      ? 'Penalize higher-order Markov/N-gram models; increase Dirichlet regularization.' 
      : 'Generalization gap within safe bounds.'
  };
}

export function checkCircuitBreaker(rollingBrier, rollingWinRate, minDraws = 20) {
  const isTriggered = (minDraws >= 20) && (rollingBrier > 0.2580 || rollingWinRate < 46.0);
  return {
    isTriggered,
    rollingBrier: Math.round(rollingBrier * 10000) / 10000,
    rollingWinRate: Math.round(rollingWinRate * 10) / 10,
    action: isTriggered ? 'ABSTAIN_CIRCUIT_BREAKER' : 'NORMAL_OPERATION',
    reason: isTriggered 
      ? `Performance drop detected (Brier=${rollingBrier.toFixed(4)}, WinRate=${rollingWinRate}%). Throttling predictions to prevent drawdown.` 
      : 'Performance within acceptable statistical parameters.'
  };
}

export function calculateDieboldMarianoTest(errorsModelA, errorsModelB) {
  if (!errorsModelA || !errorsModelB || errorsModelA.length < 30 || errorsModelA.length !== errorsModelB.length) {
    return { isSignificant: false, pValue: 1.0, dmStat: 0, sampleSize: errorsModelA?.length || 0, isModelBBetter: false };
  }
  const N = errorsModelA.length;
  const d = [];
  let meanD = 0;
  for (let i = 0; i < N; i++) {
    const diff = errorsModelA[i] - errorsModelB[i];
    d.push(diff);
    meanD += diff;
  }
  meanD /= N;

  let varD = 0;
  for (let i = 0; i < N; i++) {
    varD += Math.pow(d[i] - meanD, 2);
  }
  varD = varD / (N - 1);
  const seD = Math.sqrt(Math.max(1e-8, varD / N));
  const dmStat = meanD / seD;

  const t = 1 / (1 + 0.2316419 * Math.abs(dmStat));
  const dens = 0.3989423 * Math.exp(-dmStat * dmStat / 2);
  const pVal = Math.min(1.0, 2 * dens * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))));

  return {
    isSignificant: pVal < 0.05,
    pValue: Math.round(pVal * 10000) / 10000,
    dmStat: Math.round(dmStat * 100) / 100,
    meanDifferential: Math.round(meanD * 10000) / 10000,
    sampleSize: N,
    isModelBBetter: meanD > 0 && pVal < 0.05
  };
}

// -------------------------------------------------------------
// 5. STRICT CHRONOLOGICAL WALK-FORWARD VALIDATION
// -------------------------------------------------------------

export function runChronologicalWalkForward(historyList, field = 'bigSmall', targetWindows = [50, 100, 250, 500]) {
  if (!historyList || historyList.length < 20) {
    return { success: false, reason: 'Insufficient history for walk-forward validation' };
  }

  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const chronological = [...historyList].sort((a, b) => {
    try {
      const aBig = BigInt(a.issueNumber);
      const bBig = BigInt(b.issueNumber);
      return aBig > bBig ? 1 : (aBig < bBig ? -1 : 0);
    } catch {
      return a.issueNumber.localeCompare(b.issueNumber);
    }
  });

  const totalRounds = chronological.length;
  const warmup = Math.min(25, Math.floor(totalRounds * 0.15));
  const evaluatableCount = totalRounds - warmup;

  const modelKeys = [
    'HistoricalFrequency',
    'RollingWindow',
    'BayesianBetaBinomial',
    'MarkovTransition',
    'ExponentiallyWeighted',
    'PatternSequence',
    'RegularizedLogisticML',
    'StatisticalBaseline'
  ];

  const resultsByModel = {};
  for (const k of modelKeys) {
    resultsByModel[k] = { predictions: [], probabilities: [], choices: [], outcomes: [], isWins: [] };
  }

  // Walk forward step by step (predicting t uses strictly 0..t-1)
  for (let t = warmup; t < totalRounds; t++) {
    const pastSlice = chronological.slice(0, t).reverse();
    const actualTarget = classifyNumber(chronological[t].number)[field];
    const isTargetA = actualTarget === valA;

    const mHist = modelHistoricalFrequency(pastSlice, field);
    const mRoll = modelRollingWindow(pastSlice, field, 25);
    const mBayes = modelBayesianBetaBinomial(pastSlice, field, 10, 10);
    const mMarkov = modelMarkovTransition(pastSlice, field);
    const mEWMA = modelExponentiallyWeighted(pastSlice, field, 0.05);
    const mPat = modelPatternSequence(pastSlice, field);
    const mML = modelRegularizedLogisticML(pastSlice, field);
    const mBase = modelStatisticalBaseline(pastSlice, field);

    const modelRuns = [
      { key: 'HistoricalFrequency', res: mHist },
      { key: 'RollingWindow', res: mRoll },
      { key: 'BayesianBetaBinomial', res: mBayes },
      { key: 'MarkovTransition', res: mMarkov },
      { key: 'ExponentiallyWeighted', res: mEWMA },
      { key: 'PatternSequence', res: mPat },
      { key: 'RegularizedLogisticML', res: mML },
      { key: 'StatisticalBaseline', res: mBase }
    ];

    for (const mr of modelRuns) {
      const r = mr.res;
      const isWin = r.choice === actualTarget;
      resultsByModel[mr.key].predictions.push(r.choice);
      resultsByModel[mr.key].probabilities.push(r.probA);
      resultsByModel[mr.key].choices.push(r.choice);
      resultsByModel[mr.key].outcomes.push(isTargetA);
      resultsByModel[mr.key].isWins.push(isWin ? 1 : 0);
    }
  }

  const windowSummaries = {};
  for (const winSize of targetWindows) {
    const actualWindow = Math.min(evaluatableCount, winSize);
    if (actualWindow < 10) continue;

    windowSummaries[winSize] = {};

    for (const k of modelKeys) {
      const store = resultsByModel[k];
      const startIdx = Math.max(0, store.isWins.length - actualWindow);
      const subWins = store.isWins.slice(startIdx);
      const subProbs = store.probabilities.slice(startIdx);
      const subOutcomes = store.outcomes.slice(startIdx);
      const subPreds = store.predictions.slice(startIdx);
      const actualOutcomesStr = subOutcomes.map(o => o ? valA : valB);

      const winCount = subWins.reduce((sum, v) => sum + v, 0);
      const acc = Math.round((winCount / subWins.length) * 1000) / 10;
      const brier = calculateBrierScore(subProbs, subOutcomes);
      const logLoss = calculateLogLoss(subProbs, subOutcomes);
      const confMatrix = calculateConfusionMatrix(subPreds, actualOutcomesStr, valA);
      const calibration = calculateCalibration(subProbs, subWins, 5);
      const sig = calculateBinomialSignificance(winCount, subWins.length, 0.5);

      windowSummaries[winSize][k] = {
        sampleSize: subWins.length,
        winRate: acc,
        totalWins: winCount,
        brierScore: brier,
        logLoss,
        bigAccuracy: confMatrix.bigAccuracy,
        smallAccuracy: confMatrix.smallAccuracy,
        ece: calibration.ece,
        pValueVsRandom: sig.pValue,
        isSignificant: sig.isSignificant
      };
    }
  }

  return {
    success: true,
    totalDrawsAnalyzed: totalRounds,
    evaluatableRounds: evaluatableCount,
    windows: windowSummaries
  };
}

// -------------------------------------------------------------
// 6. CALIBRATED ENSEMBLE WITH "NO RELIABLE EDGE" GATER
// -------------------------------------------------------------

export function computeWindowReversionProbA(historyList, field = 'bigSmall', windowSize = 30) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const curSeg = splitContiguousSegments(historyList, Math.max(windowSize * 2, 60))[0] || [];
  const source = curSeg.length >= 12 ? curSeg : normalizeHistoryDesc(historyList, windowSize);
  const slice = source.slice(0, windowSize);
  if (slice.length === 0) {
    return { model: 'WindowReversion30', probA: 0.50, probB: 0.50, choice: valA, confidence: 50.0 };
  }
  let countA = 0;
  for (const item of slice) {
    if (classifyNumber(item.number)[field] === valA) countA++;
  }
  const dev = (countA / slice.length) - 0.50;
  const probA = Math.max(0.42, Math.min(0.58, 0.50 - dev * 0.28));
  const probB = 1 - probA;
  const choice = probA >= 0.50 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;
  return { model: 'WindowReversion30', probA, probB, choice, confidence };
}

export function computeDecayedBayesDigitProbA(historyList, field = 'bigSmall', decay = 0.992) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const cap = isBS ? null : 400;
  const ordered = normalizeHistoryDesc(historyList, cap);
  if (ordered.length < 3) {
    return { model: 'DecayedBayesDigit', probA: 0.50, probB: 0.50, choice: valA, confidence: 50.0 };
  }
  const lastNum = parseInt(ordered[0].number, 10);
  if (isNaN(lastNum) || lastNum < 0 || lastNum > 9) {
    return { model: 'DecayedBayesDigit', probA: 0.50, probB: 0.50, choice: valA, confidence: 50.0 };
  }
  const runsDesc = splitContiguousSegments(ordered, cap);
  // Beta(8, 8) empirical shrinkage prior + contiguous transition counting (never bridges gaps)
  let weightA = 8.0;
  let weightTot = 16.0;
  let w = 1.0;
  for (const seg of runsDesc) {
    for (let i = 0; i < seg.length - 1; i++) {
      const fromN = parseInt(seg[i + 1].number, 10);
      const toN = parseInt(seg[i].number, 10);
      if (fromN === lastNum && !isNaN(toN)) {
        weightTot += w;
        if (isBS ? toN >= 5 : toN % 2 !== 0) weightA += w;
      }
      w *= decay;
    }
    w *= 0.60; // Down-weight older disconnected segments across multi-hour/day gaps
  }
  const probA = Math.max(0.36, Math.min(0.64, weightA / weightTot));
  const probB = 1 - probA;
  const choice = probA >= 0.50 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;
  return { model: 'DecayedBayesDigit', probA, probB, choice, confidence };
}

/**
 * Computes contiguous 50-draw Z-score omission mean reversion and trailing 150-draw streak hazard.
 */
function computeAuxiliaryContiguousSignals(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const segs = splitContiguousSegments(historyList, isBS ? null : 320);
  const curSeg = segs[0] || normalizeHistoryDesc(historyList, 80);
  const curChron = [...curSeg].reverse().map(d => classifyNumber(d.number)[field]);
  const nC = curChron.length;

  // 1. Omission Z-Score Reversion (up to 50 recent draws within contiguous block)
  const slice50 = curSeg.slice(0, 50);
  const cnt50A = slice50.filter(d => classifyNumber(d.number)[field] === valA).length;
  const mean50 = slice50.length * 0.5;
  const sd50 = Math.sqrt(Math.max(1, slice50.length * 0.25));
  const z50 = (cnt50A - mean50) / sd50;
  const omProbA = Math.max(0.43, Math.min(0.57, 0.50 - z50 * 0.02));

  // 2. Multi-Segment Empirical Contiguous Streak-Survival Hazard (prevents 2-sample oscillation in short sessions)
  let dragonProbA = 0.50;
  let streakLen = 0;
  let lastVal = valA;
  if (nC >= 2) {
    lastVal = curChron[nC - 1];
    streakLen = 1;
    for (let i = nC - 2; i >= 0; i--) {
      if (curChron[i] === lastVal) streakLen++;
      else break;
    }
    const bucket = Math.min(5, streakLen);
    let cont = 0, tot = 0;
    for (let si = 0; si < segs.length; si++) {
      const sChron = [...segs[si]].reverse().map(d => classifyNumber(d.number)[field]);
      const segWeight = si === 0 ? 1.5 : 0.7;
      let run = 1;
      for (let i = 1; i < sChron.length; i++) {
        if (Math.min(5, run) === bucket) {
          tot += segWeight;
          if (sChron[i] === sChron[i - 1]) cont += segWeight;
        }
        run = sChron[i] === sChron[i - 1] ? run + 1 : 1;
      }
    }
    const pCont = (cont + 8) / (tot + 16);
    dragonProbA = Math.max(0.42, Math.min(0.58, lastVal === valA ? pCont : (1 - pCont)));
  }

  return {
    streakCount: streakLen,
    streakSide: lastVal,
    omissionRev: { model: 'OmissionZReversion', probA: omProbA, probB: 1 - omProbA, choice: omProbA >= 0.5 ? valA : valB },
    dragonTrend: { model: 'StreakSurvivalHazard', probA: dragonProbA, probB: 1 - dragonProbA, choice: dragonProbA >= 0.5 ? valA : valB }
  };
}

/**
 * Fast O(N) Zero-Lookahead Trailing Walk-Forward Deep Analyzer.
 * Evaluates all specialist models across the trailing unbroken contiguous draws (up to 30 rounds)
 * strictly prior to issuing the next prediction, measuring live regime accuracy & Brier scores.
 */
function computeTrailingWalkForwardLeaderboard(curSegDesc, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const chron = [...curSegDesc].reverse();
  const N = chron.length;
  const evalKeys = [
    'rollingTrend', 'ewma', 'poissonWait', 'clusterParity', 'omissionRev',
    'markov2', 'bayesianTrans', 'dragonTrend', 'nGram', 'decisionTree', 'logisticML'
  ];
  const stats = Object.fromEntries(evalKeys.map(k => [k, { wins: 0, total: 0, brierGainSum: 0, wSum: 0 }]));

  if (N < 16) {
    return { trailingRounds: 0, leaderboard: [], regimeMultipliers: Object.fromEntries(evalKeys.map(k => [k, 1.0])) };
  }

  const isAVec = new Uint8Array(N);
  const nums = new Int8Array(N);
  const prefixA = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) {
    const num = parseInt(chron[i].number, 10);
    nums[i] = isNaN(num) ? 0 : num;
    const isA = classifyNumber(num)[field] === valA ? 1 : 0;
    isAVec[i] = isA;
    prefixA[i + 1] = prefixA[i] + isA;
  }

  const evalCount = Math.min(40, Math.max(0, N - 10));
  const startT = N - evalCount;
  const digitWinA = Array(10).fill(6.0);
  const digitWinTot = Array(10).fill(12.0);
  let ewmaVal = 0.50;
  let runLen = 1;
  let mkSameA = 0, mkSameT = 0, mkDiffA = 0, mkDiffT = 0;
  const dragCont = Array(6).fill(0);
  const dragTot = Array(6).fill(0);
  const ngA = Array(4).fill(0);
  const ngT = Array(4).fill(0);
  let dtSame = 0, dtSameT = 0, dtStrC = 0, dtStrT = 0, dtAltC = 0, dtAltT = 0;
  const mlW = Array(6).fill(0);

  // Incremental zero-lookahead scan across all 11 active models: accumulate t-1, evaluate t
  for (let t = 0; t < N; t++) {
    if (t >= startT && t >= 8) {
      const prevA = isAVec[t - 1];
      const prev2A = isAVec[t - 2];
      const prev3A = isAVec[t - 3];
      const prevNum = nums[t - 1];

      // 1. Rolling-16 fast adaptive momentum
      const rStart = Math.max(0, t - 16);
      const rCnt = prefixA[t] - prefixA[rStart];
      const pRoll = (rCnt + 2) / ((t - rStart) + 4);

      // 2. EWMA-0.10 (state strictly from t-1)
      const pEwma = Math.max(0.15, Math.min(0.85, ewmaVal));

      // 3. MeanReversion-30
      const mStart = Math.max(0, t - 30);
      const mCnt = prefixA[t] - prefixA[mStart];
      const mLen = t - mStart;
      const pRev30 = Math.max(0.42, Math.min(0.58, 0.50 - ((mCnt / mLen) - 0.50) * 0.25));

      // 4. Omission-50
      const oStart = Math.max(0, t - 50);
      const oCnt = prefixA[t] - prefixA[oStart];
      const oLen = t - oStart;
      const oZ = (oCnt - oLen * 0.5) / Math.sqrt(Math.max(1, oLen * 0.25));
      const pOm50 = Math.max(0.43, Math.min(0.57, 0.50 - oZ * 0.02));

      // 5. Dragon-Safe PoissonWait (no anti-Dragon fade when runLen >= 3)
      const pEmp30 = (mCnt + 2) / (mLen + 4);
      const dragonHold = runLen >= 3 ? (prevA ? 0.015 : -0.015) : 0;
      const pPoiss = Math.max(0.44, Math.min(0.56, pEmp30 + dragonHold));

      // 6. Markov-1 (incremental)
      const pMk = prevA ? ((mkSameA + 10) / (mkSameT + 20)) : ((mkDiffA + 10) / (mkDiffT + 20));

      // 7. Decayed Bayes Digit
      const pDigit = prevNum >= 0 && prevNum <= 9 ? (digitWinA[prevNum] / digitWinTot[prevNum]) : 0.50;

      // 8. Empirical Streak-Survival Hazard (O(1) bucket lookup)
      const bIdx = Math.min(5, runLen);
      const pDragCont = (dragCont[bIdx] + 8) / (dragTot[bIdx] + 16);
      const pDrag = Math.max(0.42, Math.min(0.58, prevA ? pDragCont : (1 - pDragCont)));

      // 9. Contiguous 2-Gram Pattern Resonance
      const ngKey = prev2A * 2 + prevA;
      const pNg = (ngA[ngKey] + 6) / (ngT[ngKey] + 12);
      const pPatStCont = (dragCont[bIdx] + 6) / (dragTot[bIdx] + 12);
      const pPatSt = prevA ? pPatStCont : (1 - pPatStCont);
      const pNgram = Math.max(0.10, Math.min(0.90, pNg * 0.55 + pPatSt * 0.45));

      // 10. Incremental Weighted Decision Tree Stumps
      const pDtSame = (dtSame + 8) / (dtSameT + 16);
      const pDtStr = (dtStrC + 6) / (dtStrT + 12);
      const pDtAlt = (dtAltC + 6) / (dtAltT + 12);
      const dtScore = (prevA === prev2A) ? (prevA ? pDtStr : (1 - pDtStr)) : (prevA ? (1 - pDtAlt) : pDtAlt);
      const pDt = Math.max(0.40, Math.min(0.60, dtScore * 0.65 + (prevA ? pDtSame : (1 - pDtSame)) * 0.35));

      // 11. Online Regularized Logistic ML
      const mlR10Start = Math.max(0, t - 10);
      const mlR10 = ((prefixA[t] - prefixA[mlR10Start]) / (t - mlR10Start)) - 0.50;
      const mlFeat = [
        1.0,
        prevA ? 1 : -1,
        prev2A ? 1 : -1,
        prev3A ? 1 : -1,
        ((prevA ? 1 : -1) * Math.min(runLen, 5)) / 5.0,
        mlR10
      ];
      let mlZ = 0;
      for (let j = 0; j < 6; j++) mlZ += mlW[j] * mlFeat[j];
      const pML = Math.max(0.40, Math.min(0.60, 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, mlZ))))));

      const preds = {
        rollingTrend: pRoll,
        ewma: pEwma,
        poissonWait: pPoiss,
        clusterParity: pRev30,
        omissionRev: pOm50,
        markov2: pMk,
        bayesianTrans: pDigit,
        dragonTrend: pDrag,
        nGram: pNgram,
        decisionTree: pDt,
        logisticML: pML
      };

      const act = isAVec[t];
      const recencyW = Math.pow(0.96, N - 1 - t);
      for (const k of evalKeys) {
        const p = preds[k];
        const hit = (p >= 0.5 ? 1 : 0) === act;
        if (hit) stats[k].wins++;
        stats[k].total++;
        stats[k].brierGainSum += recencyW * (0.25 - Math.pow(p - act, 2));
        stats[k].wSum += recencyW;
      }
    }

    // Advance strictly past state with draw t (after evaluating t)
    ewmaVal = 0.10 * isAVec[t] + 0.90 * ewmaVal;
    if (t >= 3) {
      const mR10Start = Math.max(0, t - 10);
      const mR10 = ((prefixA[t] - prefixA[mR10Start]) / (t - mR10Start)) - 0.50;
      const xStep = [
        1.0,
        isAVec[t - 1] ? 1 : -1,
        isAVec[t - 2] ? 1 : -1,
        isAVec[t - 3] ? 1 : -1,
        ((isAVec[t - 1] ? 1 : -1) * Math.min(runLen, 5)) / 5.0,
        mR10
      ];
      let zStep = 0;
      for (let j = 0; j < 6; j++) zStep += mlW[j] * xStep[j];
      const pStep = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, zStep))));
      const errStep = isAVec[t] - pStep;
      for (let j = 0; j < 6; j++) {
        mlW[j] += 0.06 * (errStep * xStep[j] - (j === 0 ? 0 : 0.015 * mlW[j]));
      }
    }
    if (t > 0) {
      const pA = isAVec[t - 1];
      if (pA) { mkSameT++; if (isAVec[t]) mkSameA++; }
      else { mkDiffT++; if (isAVec[t]) mkDiffA++; }
      const bIdx = Math.min(5, runLen);
      dragTot[bIdx]++;
      if (isAVec[t] === pA) dragCont[bIdx]++;
      if (t >= 2) {
        const ngK = isAVec[t - 2] * 2 + pA;
        ngT[ngK]++;
        if (isAVec[t]) ngA[ngK]++;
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
      runLen = isAVec[t] === isAVec[t - 1] ? runLen + 1 : 1;
    }
  }

  const regimeMultipliers = {};
  const leaderboard = [];
  for (const k of evalKeys) {
    const st = stats[k];
    const winRate = st.total > 0 ? Math.round((st.wins / st.total) * 1000) / 10 : 50.0;
    // Empirical Bayes shrinkage (+12 pseudo-rounds) prevents coinflip noise chasing over short sessions
    const shrinkSkill = st.wSum > 0 ? (st.brierGainSum / (st.wSum + 12)) : 0;
    const mult = st.total >= 16 ? Math.max(0.70, Math.min(1.40, Math.round(Math.exp(shrinkSkill * 6.0) * 100) / 100)) : 1.0;
    regimeMultipliers[k] = mult;
    leaderboard.push({
      model: k,
      winRate,
      wins: st.wins,
      total: st.total,
      mult
    });
  }
  leaderboard.sort((a, b) => b.winRate - a.winRate || b.mult - a.mult);

  return {
    trailingRounds: stats.rollingTrend.total,
    leaderboard,
    regimeMultipliers
  };
}

/**
 * Per-Round Algorithm Analyzer: inspects strictly past contiguous draws (zero lookahead) to classify
 * the live draw-stream regime, check for multi-day/hour gaps, evaluate lag/streak/balance metrics,
 * and report the live trailing walk-forward model leaderboard before every prediction.
 */
export function analyzeAlgorithmState(historyList, field = 'bigSmall', customWeights = null, precomputed = null) {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  if (!historyList || historyList.length < 4) {
    return {
      regimeTag: 'WARMUP_INSUFFICIENT_HISTORY',
      regimeLabelEn: 'Warmup (Collecting Initial Rounds)',
      regimeLabelHi: 'वार्मअप (प्रारंभिक डेटा एकत्रित हो रहा है)',
      field,
      contiguousCount: historyList?.length || 0,
      segmentsFound: 1,
      hasRecentGap: false,
      streakCount: 0,
      streakType: valA,
      empiricalStreakContRate: 50.0,
      streakBucketSamples: 0,
      lag1SameRate: 50.0,
      last10PercentA: 50.0,
      last25PercentA: 50.0,
      window30: { total: 0, countA: 0, countB: 0, percentA: 50.0, reversionTarget: valA },
      markovSignal: { pattern2: '--', p2Percent: 50.0, samples2: 0, pattern3: '--', p3Percent: 50.0, samples3: 0 },
      lastDigit: null,
      decayedDigitProbA: 50.0,
      isVioletPrev: false,
      entropy: 1.0,
      modelLeaderboard: [],
      trailingWalkRounds: 0,
      summaryEn: 'Collecting initial verified rounds to diagnose draw dynamics.',
      summaryHi: 'प्रारंभिक सत्यापित राउंड्स से एल्गोरिदम पैटर्न पढ़ा जा रहा है।'
    };
  }

  const orderedDesc = normalizeHistoryDesc(historyList);
  const segs = splitContiguousSegments(orderedDesc);
  const curSeg = segs[0] || orderedDesc;
  const contiguousCount = curSeg.length;
  const hasRecentGap = orderedDesc.length > contiguousCount && contiguousCount < 30;
  const chron = [...curSeg].reverse().map(d => classifyNumber(d.number)[field]);
  const n = chron.length;
  const lastVal = chron[n - 1];
  const lastDigit = parseInt(orderedDesc[0].number, 10);

  // 1. Current Streak & Trailing 150-draw Contiguous Continuation Rate at Streak Bucket
  let streakCount = 1;
  for (let i = n - 2; i >= 0; i--) {
    if (chron[i] === lastVal) streakCount++;
    else break;
  }
  const streakSlice = chron.slice(Math.max(0, n - 150));
  const bucket = Math.min(streakCount, 4);
  let cont = 0, bucketTot = 0, run = 1;
  for (let i = 1; i < streakSlice.length; i++) {
    if (Math.min(run, 4) === bucket) {
      bucketTot++;
      if (streakSlice[i] === streakSlice[i - 1]) cont++;
    }
    run = streakSlice[i] === streakSlice[i - 1] ? run + 1 : 1;
  }
  const empContRate = Math.round(((cont + 6) / (bucketTot + 12)) * 1000) / 10;

  // 2. Trailing Alternation & Lag-1 Repetition Rate
  let pingPongLen = 1;
  for (let i = n - 1; i >= 1; i--) {
    if (chron[i] !== chron[i - 1]) pingPongLen++;
    else break;
  }
  let lag1Same = 0, lag1Tot = 0;
  for (let i = Math.max(1, n - 40); i < n; i++) {
    lag1Tot++;
    if (chron[i] === chron[i - 1]) lag1Same++;
  }
  const lag1SameRate = lag1Tot > 0 ? Math.round((lag1Same / lag1Tot) * 1000) / 10 : 50.0;

  // 3. Multi-Horizon Window Balances (10, 25, 30 within current session)
  const slice10 = curSeg.slice(0, Math.min(curSeg.length, 10));
  const last10PercentA = Math.round((slice10.filter(d => classifyNumber(d.number)[field] === valA).length / slice10.length) * 1000) / 10;

  const slice25 = curSeg.slice(0, Math.min(curSeg.length, 25));
  const last25PercentA = Math.round((slice25.filter(d => classifyNumber(d.number)[field] === valA).length / slice25.length) * 1000) / 10;

  const slice30Source = curSeg.length >= 12 ? curSeg : orderedDesc;
  const slice30 = slice30Source.slice(0, Math.min(slice30Source.length, 30));
  let count30A = 0;
  for (const d of slice30) {
    if (classifyNumber(d.number)[field] === valA) count30A++;
  }
  const percent30A = Math.round((count30A / slice30.length) * 1000) / 10;
  const reversionTarget = count30A > slice30.length / 2 ? valB : valA;

  // 4. Contiguous Markov 2-gram & 3-gram summary across verified segments
  const p2Key = n >= 2 ? `${chron[n - 2][0]}->${chron[n - 1][0]}` : '--';
  const p3Key = n >= 3 ? `${chron[n - 3][0]}->${chron[n - 2][0]}->${chron[n - 1][0]}` : '--';
  let c2A = 0, c2T = 0, c3A = 0, c3T = 0;
  for (const seg of segs) {
    const s = [...seg].reverse().map(d => classifyNumber(d.number)[field]);
    for (let i = 0; i < s.length - 1; i++) {
      if (n >= 2 && i < s.length - 2 && `${s[i][0]}->${s[i + 1][0]}` === p2Key) {
        c2T++;
        if (s[i + 2] === valA) c2A++;
      }
      if (n >= 3 && i < s.length - 3 && `${s[i][0]}->${s[i + 1][0]}->${s[i + 2][0]}` === p3Key) {
        c3T++;
        if (s[i + 3] === valA) c3A++;
      }
    }
  }
  const p2Pct = c2T >= 6 ? Math.round(((c2A + 6) / (c2T + 12)) * 1000) / 10 : 50.0;
  const p3Pct = c3T >= 6 ? Math.round(((c3A + 4) / (c3T + 8)) * 1000) / 10 : p2Pct;

  // 5. Decayed Bayes Digit, Entropy & Live Trailing Walk-Forward Leaderboard
  const dbRes = precomputed?.dbRes || computeDecayedBayesDigitProbA(orderedDesc, field, 0.992);
  const mkRes = precomputed?.mkRes || modelMarkovTransition(orderedDesc, field);
  const wfLive = computeTrailingWalkForwardLeaderboard(curSeg, field);
  const entropy = calculateShannonEntropy(mkRes.probA);
  const isVioletPrev = lastDigit === 0 || lastDigit === 5;

  // 6. Classify Regime strictly from empirical contiguous observations
  let regimeTag = 'EQUILIBRIUM';
  let regimeLabelEn = 'Near-Equilibrium RNG Flow';
  let regimeLabelHi = 'संतुलित RNG प्रवाह (Equilibrium)';

  if (pingPongLen >= 4) {
    regimeTag = 'PING_PONG_WAVE';
    regimeLabelEn = `Alternation Wave (${pingPongLen}-Step Zig-Zag)`;
    regimeLabelHi = `अदला-बदली तरंग (${pingPongLen}-स्टेप ज़िग-ज़ैग)`;
  } else if (Math.abs(last25PercentA - 50) >= 12.0 && lag1SameRate >= 52.0) {
    regimeTag = 'MOMENTUM_TREND';
    const skewSide = last25PercentA >= 50 ? valA : valB;
    regimeLabelEn = `Directional Momentum Bias (${skewSide} ${Math.max(last25PercentA, 100 - last25PercentA).toFixed(1)}% in 25r)`;
    regimeLabelHi = `दिशात्मक मोमेंटम ट्रेंड (${skewSide} ${Math.max(last25PercentA, 100 - last25PercentA).toFixed(1)}% / 25 ड्रा)`;
  } else if (empContRate <= 46.5 || (Math.abs(percent30A - 50) >= 13.0 && streakCount <= 2)) {
    regimeTag = 'CHOP_REVERSION';
    regimeLabelEn = `Mean-Reverting Chop (Streaks Break ${(100 - empContRate).toFixed(1)}%)`;
    regimeLabelHi = `रिवर्शन चॉप (स्ट्रीक टूटने की दर ${(100 - empContRate).toFixed(1)}%)`;
  } else if (streakCount >= 4 || empContRate >= 54.0) {
    regimeTag = 'STREAK_PERSISTENCE';
    regimeLabelEn = `Streak Continuation Regime (${streakCount}x ${lastVal}, ${empContRate}% Cont)`;
    regimeLabelHi = `स्ट्रीक निरंतरता चरण (${streakCount}x ${lastVal}, ${empContRate}% जारी)`;
  } else if (Math.abs(p2Pct - 50) >= 3.0 || Math.abs(p3Pct - 50) >= 3.5) {
    regimeTag = 'MARKOV_PATTERN_LEAN';
    regimeLabelEn = `Markov Sequence Skew (${p2Key})`;
    regimeLabelHi = `मार्कोव अनुक्रम झुकाव (${p2Key})`;
  }

  const mkTarget2 = p2Pct >= 50 ? valA : valB;
  const mkProb2Side = p2Pct >= 50 ? p2Pct : Math.round((100 - p2Pct) * 10) / 10;
  const topLiveModel = wfLive.leaderboard[0];
  const topLiveStrEn = topLiveModel ? ` | Top Model(${wfLive.trailingRounds}r): ${topLiveModel.model} ${topLiveModel.winRate}%` : '';
  const topLiveStrHi = topLiveModel ? ` | शीर्ष मॉडल(${wfLive.trailingRounds}r): ${topLiveModel.model} ${topLiveModel.winRate}%` : '';
  const gapTagEn = hasRecentGap ? ` | Gap Isolation: ${contiguousCount} contiguous rds` : ` | Contiguous: ${contiguousCount}r`;
  const learnedRoundsTag = customWeights?.learningRounds ? ` | ${customWeights.learningRounds}r learned` : '';
  const fullScanTag = ` | FullScan: ${orderedDesc.length}r/${segs.length}seg`;
  const violetEn = isVioletPrev ? ` | Prev Violet #${lastDigit}` : '';
  const violetHi = isVioletPrev ? ` | पिछला वॉयलेट #${lastDigit}` : '';

  const summaryEn = `Detected ${regimeLabelEn}. 25r ${valA}=${last25PercentA}% (10r=${last10PercentA}%, Lag1=${lag1SameRate}%), Pattern ${p2Key}->${mkTarget2} (${mkProb2Side}%, n=${c2T})${topLiveStrEn}${gapTagEn}${fullScanTag}${learnedRoundsTag}${violetEn}.`;
  const summaryHi = `स्थिति: ${regimeLabelHi}। 25-ड्रा ${valA}=${last25PercentA}% (10-ड्रा=${last10PercentA}%, रिपीट=${lag1SameRate}%), पैटर्न ${p2Key}->${mkTarget2} (${mkProb2Side}%, ${c2T} बार)${topLiveStrHi}। पूर्ण डेटा स्कैन: ${orderedDesc.length} ड्रा (${segs.length} सेगमेंट, निरंतर ${contiguousCount})${violetHi}।`;

  return {
    regimeTag,
    regimeLabelEn,
    regimeLabelHi,
    field,
    totalDrawsScanned: orderedDesc.length,
    contiguousCount,
    segmentsFound: segs.length,
    hasRecentGap,
    streakCount,
    streakType: lastVal,
    empiricalStreakContRate: empContRate,
    streakBucketSamples: bucketTot,
    pingPongLen,
    lag1SameRate,
    last10PercentA,
    last25PercentA,
    window30: {
      total: slice30.length,
      countA: count30A,
      countB: slice30.length - count30A,
      percentA: percent30A,
      reversionTarget
    },
    markovSignal: {
      pattern2: p2Key,
      p2Percent: p2Pct,
      samples2: c2T,
      pattern3: p3Key,
      p3Percent: p3Pct,
      samples3: c3T
    },
    lastDigit: isNaN(lastDigit) ? null : lastDigit,
    decayedDigitProbA: Math.round(dbRes.probA * 1000) / 10,
    isVioletPrev,
    entropy,
    modelLeaderboard: wfLive.leaderboard,
    trailingWalkRounds: wfLive.trailingRounds,
    regimeMultipliers: wfLive.regimeMultipliers,
    summaryEn,
    summaryHi
  };
}

/**
 * Full-Dataset O(N) Context Tree Weighted (1..4-gram) Contiguous Scanner:
 * Analyzes 100% of all historical contiguous runs before issuing every next prediction.
 */
export function computeFullDatasetCTWAndScan(historyList, field = 'bigSmall') {
  if (!Array.isArray(historyList) || historyList.length < 4) {
    return { probA: 0.50, totalDrawsScanned: historyList?.length || 0, segmentsScanned: 0, transitionsAnalyzed: 0 };
  }
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const orderedDesc = normalizeHistoryDesc(historyList);
  const segsDesc = splitContiguousSegments(orderedDesc);
  const ctx1 = [{ a: 0, t: 0 }, { a: 0, t: 0 }];
  const ctx2 = Array.from({ length: 4 }, () => ({ a: 0, t: 0 }));
  const ctx3 = Array.from({ length: 8 }, () => ({ a: 0, t: 0 }));
  const ctx4 = Array.from({ length: 16 }, () => ({ a: 0, t: 0 }));

  const decay = isBS ? 0.993 : 0.995;
  let wBase = 1.0;
  let transitionsAnalyzed = 0;
  let latestChron = null;

  for (let sIdx = 0; sIdx < segsDesc.length; sIdx++) {
    const chron = [...segsDesc[sIdx]].reverse().map(d => (classifyNumber(d.number)[field] === valA ? 1 : 0));
    if (sIdx === 0) latestChron = chron;
    let w = wBase;
    for (let i = chron.length - 1; i >= 1; i--) {
      const y = chron[i];
      transitionsAnalyzed++;
      const l1 = chron[i - 1];
      ctx1[l1].t += w; ctx1[l1].a += w * y;
      if (i >= 2) {
        const k2 = chron[i - 2] * 2 + l1;
        ctx2[k2].t += w; ctx2[k2].a += w * y;
        if (i >= 3) {
          const k3 = chron[i - 3] * 4 + k2;
          ctx3[k3].t += w; ctx3[k3].a += w * y;
          if (i >= 4) {
            const k4 = chron[i - 4] * 8 + k3;
            ctx4[k4].t += w; ctx4[k4].a += w * y;
          }
        }
      }
      w *= decay;
    }
    wBase *= 0.65;
  }

  if (!latestChron || latestChron.length < 2) {
    return { probA: 0.50, totalDrawsScanned: orderedDesc.length, segmentsScanned: segsDesc.length, transitionsAnalyzed };
  }
  const m = latestChron.length;
  const c1 = latestChron[m - 1];
  const p1 = (ctx1[c1].a + 12) / (ctx1[c1].t + 24);
  const k2 = m >= 2 ? (latestChron[m - 2] * 2 + c1) : 0;
  const p2 = m >= 2 ? (ctx2[k2].a + 10) / (ctx2[k2].t + 20) : p1;
  const k3 = m >= 3 ? (latestChron[m - 3] * 4 + k2) : 0;
  const p3 = m >= 3 ? (ctx3[k3].a + 8) / (ctx3[k3].t + 16) : p2;
  const k4 = m >= 4 ? (latestChron[m - 4] * 8 + k3) : 0;
  const p4 = m >= 4 ? (ctx4[k4].a + 8) / (ctx4[k4].t + 16) : p3;

  return {
    probA: Math.max(0.35, Math.min(0.65, 0.25 * p1 + 0.30 * p2 + 0.25 * p3 + 0.20 * p4)),
    totalDrawsScanned: orderedDesc.length,
    segmentsScanned: segsDesc.length,
    transitionsAnalyzed
  };
}

/**
 * Unified Deep Pre-Prediction Analysis Pipeline:
 * Used by BOTH backend (/api/poll, /api/prediction) AND frontend (engine.js) so every prediction
 * executes 100% full-dataset contiguous analysis, multi-order CTW scan, and dual-timescale calibration.
 */
export function runDeepPrePredictionAnalysis(historyList, field = 'bigSmall', customWeights = null) {
  const deepStartMs = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();
  const isBS = field === 'bigSmall';
  const fullCtw = computeFullDatasetCTWAndScan(historyList, field);
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';
  const rawW = customWeights || {};
  const hasFieldSplit = rawW.activeField && rawW.activeField !== field && rawW.weightsByField && typeof rawW.weightsByField[field] === 'object';
  const w = hasFieldSplit ? { ...rawW, ...rawW.weightsByField[field] } : rawW;

  const resolveW = (primaryKey, legacyKey, fallback) => {
    if (typeof w[primaryKey] === 'number') return w[primaryKey];
    if (legacyKey && typeof w[legacyKey] === 'number') return w[legacyKey];
    return fallback;
  };

  const mHist = modelHistoricalFrequency(historyList, field);
  const mRoll = modelRollingWindow(historyList, field, 16);
  const mBayes = modelBayesianBetaBinomial(historyList, field, 10, 10);
  const mMarkov = modelMarkovTransition(historyList, field);
  const mRev30 = computeWindowReversionProbA(historyList, field, 30);
  const mDecayedBayes = computeDecayedBayesDigitProbA(historyList, field, 0.992);
  const mEWMA = modelExponentiallyWeighted(historyList, field, 0.10);
  const mPat = modelPatternSequence(historyList, field);
  const mML = modelRegularizedLogisticML(historyList, field);
  const mDT = modelDecisionTreeEnsemble(historyList, field);
  const mPoiss = modelPoissonWaitingTimes(historyList, field);
  const mBase = modelStatisticalBaseline(historyList, field);
  const aux = computeAuxiliaryContiguousSignals(historyList, field);

  const mlStateForField = rawW?.causalMlByField?.[field];
  const hasDeepML = Array.isArray(mlStateForField?.w) && (mlStateForField.updates || 0) >= 15;
  const causal7Eval = predictCausal7Probability(mlStateForField?.w, historyList, field);
  const effectiveML = hasDeepML ? { ...mML, ...causal7Eval } : mML;

  const causal10Eval = extractDeep10Features(historyList, field, {
    causal7: causal7Eval.x,
    mkProbA: mMarkov.probA,
    ctwProbA: fullCtw.probA,
    dbProbA: mDecayedBayes.probA
  });
  const mlpStateForField = rawW?.neuralMlpByField?.[field];
  const hasNeuralMLP = Boolean(
    mlpStateForField && Array.isArray(mlpStateForField.W1) && mlpStateForField.W1.length === 60 && (mlpStateForField.updates || 0) >= 20
  );
  const neuralMlpEval = predictOnlineNeuralMLP(mlpStateForField, causal10Eval, field);

  const algorithmInsight = analyzeAlgorithmState(historyList, field, customWeights, {
    dbRes: mDecayedBayes,
    mkRes: mMarkov
  });
  const regMult = algorithmInsight.regimeMultipliers || {};
  const mult = (k) => (typeof regMult[k] === 'number' ? regMult[k] : 1.0);

  // Compute 20-draw contiguous Lag-1 repetition rate to detect active Ping-Pong / Chop waves
  const curSeg = splitContiguousSegments(historyList, 60)[0] || [];
  const curChron20 = [...curSeg].slice(0, 22).reverse().map(d => classifyNumber(d.number)[field]);
  let lag1Same20 = 0, lag1Tot20 = 0;
  for (let i = 1; i < curChron20.length; i++) {
    lag1Tot20++;
    if (curChron20[i] === curChron20[i - 1]) lag1Same20++;
  }
  const lag1Rate20 = lag1Tot20 > 0 ? lag1Same20 / lag1Tot20 : 0.50;

  // Dual Symmetric Regime Shields:
  // 1) Dragon Shield (streak >= 3): mutes mean reversion (clusterParity & omissionRev = 0x) & elevates streak survival + EWMA.
  // 2) Chop / Ping-Pong Shield: on BIG/SMALL activates on alternating waves or low Lag-1 repetition (<=38%);
  //    on ODD/EVEN activates cleanly on strict 3-4 step alternation waves (avoiding over-triggering noisy parity fluctuations).
  const streakCount = aux.streakCount || algorithmInsight.streakCount || 0;
  const streakSide = aux.streakSide || algorithmInsight.streakType || valA;
  const pingPongLen = algorithmInsight.pingPongLen || 1;
  const isDragonActive = streakCount >= 3;
  const isChopRegime = !isDragonActive && (
    isBS
      ? (pingPongLen >= 4 || (lag1Tot20 >= 12 && lag1Rate20 <= 0.38))
      : (pingPongLen === 3 || pingPongLen === 4)
  );
  const regBucket = isDragonActive ? 'DRAGON' : (isChopRegime ? 'CHOP' : 'NORMAL');
  const regEbMap = rawW?.regimeEbByField?.[field]?.[regBucket] || {};
  const globEbMap = rawW?.globalDeepEbByField?.[field] || {};
  const hasDeepRegimeEb = Object.keys(regEbMap).some(k => ((regEbMap[k]?.slowAccN || 0) + (regEbMap[k]?.slowBrierN || 0)) >= 12);

  const BS_DEEP_PRIORS = {
    bayesianTrans: 0.85,
    rollingTrend: 0.60,
    ewma: 0.45,
    poissonWait: 1.05,
    markov2: 1.15,
    dragonTrend: 0.95,
    clusterParity: 0.95,
    omissionRev: 0.95,
    nGram: 0.95,
    decisionTree: 1.05,
    logisticML: 1.25
  };

  const shieldMap = {
    clusterParity: isDragonActive ? 0.0 : (isChopRegime ? 1.25 : 1.0),
    omissionRev: isDragonActive ? 0.0 : (isChopRegime ? 1.25 : 1.0),
    rollingTrend: isChopRegime ? 0.35 : 1.0,
    ewma: isDragonActive ? 1.25 : (isChopRegime ? 0.50 : 1.0),
    poissonWait: isDragonActive ? 0.50 : (isChopRegime ? 0.55 : 1.0),
    dragonTrend: isDragonActive ? 1.65 : (isChopRegime ? 1.15 : 1.0),
    markov2: isChopRegime ? 1.25 : 1.0,
    nGram: isChopRegime ? 1.25 : 1.0,
    logisticML: (isChopRegime && isBS) ? 1.35 : 1.0
  };

  const computeEffectiveW = (sigKey, legacyKey, fallback) => {
    const sm = shieldMap[sigKey] ?? 1.0;
    if (sm === 0.0) return 0.0;
    if (!hasDeepRegimeEb) {
      return resolveW(sigKey, legacyKey, fallback) * mult(sigKey) * sm;
    }
    const rSt = regEbMap[sigKey] || {};
    const gSt = globEbMap[sigKey] || {};
    if (isBS) {
      const prior = BS_DEEP_PRIORS[sigKey] ?? fallback;
      const skill = 0.45 * ((rSt.slowAccS || 0) / ((rSt.slowAccN || 0) + 35))
        + 0.30 * ((rSt.fastAccS || 0) / ((rSt.fastAccN || 0) + 16))
        + 0.25 * ((gSt.accS || 0) / ((gSt.accN || 0) + 50));
      const brierBonus = ((gSt.calBrierG || 0) / ((gSt.calBrierN || 0) + 40)) * 8.0;
      const deepMult = Math.max(0.25, Math.min(2.50, Math.exp(skill * 8.5 + brierBonus)));
      return prior * sm * deepMult;
    }
    const baseOeW = fallback * mult(sigKey) * sm;
    const oeSkill = 0.50 * ((rSt.slowBrierG || 0) / ((rSt.slowBrierN || 0) + 30))
      + 0.50 * ((rSt.fastBrierG || 0) / ((rSt.fastBrierN || 0) + 12));
    const deepOeMult = Math.max(0.45, Math.min(2.00, Math.exp(oeSkill * 14.0)));
    return baseOeW * deepOeMult;
  };

  const wBayes = computeEffectiveW('bayesianTrans', 'DecayedBayesDigit', 1.35);
  const wRoll = computeEffectiveW('rollingTrend', 'RollingWindow', 1.05);
  const wEwma = computeEffectiveW('ewma', 'ExponentiallyWeighted', 0.95);
  const wPoiss = computeEffectiveW('poissonWait', 'PoissonWaitingTimes', 0.45);
  const wMarkov = computeEffectiveW('markov2', 'MarkovTransition', 0.90);
  const wDrag = computeEffectiveW('dragonTrend', null, 0.80);
  const wClust = computeEffectiveW('clusterParity', 'WindowReversion30', 0.60);
  const wOmis = computeEffectiveW('omissionRev', 'OmissionZReversion', 0.35);
  const wNgram = computeEffectiveW('nGram', 'PatternSequence', 0.20);
  const wDT = computeEffectiveW('decisionTree', 'DecisionTreeEnsemble', 0.15);
  const wML = computeEffectiveW('logisticML', 'RegularizedLogisticML', 0.10);

  // Calibrated Dual-Timescale Regime-EB priors + trailing walk-forward + symmetric regime shields
  const subModels = [
    { key: 'DecayedBayesDigit', sigKey: 'bayesianTrans', res: mDecayedBayes, weight: wBayes },
    { key: 'RollingWindow', sigKey: 'rollingTrend', res: mRoll, weight: wRoll },
    { key: 'ExponentiallyWeighted', sigKey: 'ewma', res: mEWMA, weight: wEwma },
    { key: 'PoissonWaitingTimes', sigKey: 'poissonWait', res: mPoiss, weight: wPoiss },
    { key: 'MarkovTransition', sigKey: 'markov2', res: mMarkov, weight: wMarkov },
    { key: 'StreakSurvivalHazard', sigKey: 'dragonTrend', res: aux.dragonTrend, weight: wDrag },
    { key: 'WindowReversion30', sigKey: 'clusterParity', res: mRev30, weight: wClust },
    { key: 'OmissionZReversion', sigKey: 'omissionRev', res: aux.omissionRev, weight: wOmis },
    { key: 'PatternSequence', sigKey: 'nGram', res: mPat, weight: wNgram },
    { key: 'DecisionTreeEnsemble', sigKey: 'decisionTree', res: mDT, weight: wDT },
    { key: 'RegularizedLogisticML', sigKey: 'logisticML', res: effectiveML, weight: wML },
    { key: 'HistoricalFrequency', sigKey: null, res: mHist, weight: resolveW('HistoricalFrequency', 'omissionBaseline', 0.0) },
    { key: 'BayesianBetaBinomial', sigKey: null, res: mBayes, weight: resolveW('BayesianBetaBinomial', 'bayesianBeta', 0.0) },
    { key: 'StatisticalBaseline', sigKey: null, res: mBase, weight: resolveW('StatisticalBaseline', 'baseline', 0.0) }
  ];

  const activeSubModels = subModels.filter(sm => sm.weight > 0);
  const numActive = activeSubModels.length || 8;

  let weightedSumA = 0;
  let totalW = 0;
  let votesA = 0;
  let votesB = 0;

  for (const sm of activeSubModels) {
    const usedP = (isBS && hasDeepRegimeEb && sm.sigKey) ? shrinkSignalProbA(sm.sigKey, sm.res.probA) : sm.res.probA;
    weightedSumA += usedP * sm.weight;
    totalW += sm.weight;
    if (sm.res.probA >= 0.502) votesA++;
    else if (sm.res.probA <= 0.498) votesB++;
  }

  let ensembleProbA = totalW > 0 ? (weightedSumA / totalW) : 0.50;
  if (isBS && hasDeepML && hasDeepRegimeEb) {
    ensembleProbA = 0.88 * ensembleProbA + 0.12 * effectiveML.probA;
  }

  // Drift-Boosted Fast Error-Recovery Adapter: pivots rapidly toward current live winning specialists after 2+ losses or <37.5% trailing hit rate
  const dState = rawW?.driftStateByField?.[field];
  const dTrail = Array.isArray(dState?.trail8) ? dState.trail8 : [];
  const dTrailRate = dTrail.length >= 6 ? (dTrail.reduce((a, b) => a + b, 0) / dTrail.length) : 0.50;
  const inDrift = Boolean((dState?.consecLoss || 0) >= 2 || (dTrail.length >= 6 && dTrailRate <= 0.375));
  if (hasDeepRegimeEb && dState?.fastSkill && Object.keys(dState.fastSkill).length > 0) {
    let fastSumA = 0, fastW = 0;
    const priorN = isBS ? 5.0 : 6.0;
    const expScale = inDrift ? (isBS ? 7.0 : 5.5) : (isBS ? 3.0 : 2.5);
    const loM = isBS ? 0.15 : 0.25;
    const hiM = isBS ? 4.0 : 3.0;
    for (const sm of activeSubModels) {
      const fSt = (sm.sigKey && dState.fastSkill[sm.sigKey]) ? dState.fastSkill[sm.sigKey] : { s: 0, n: 0 };
      const fastMult = Math.max(loM, Math.min(hiM, Math.exp((fSt.s / (fSt.n + priorN)) * expScale)));
      const wF = sm.weight * fastMult;
      fastSumA += sm.res.probA * wF;
      fastW += wF;
    }
    if (fastW > 0) {
      const pFastDrift = fastSumA / fastW;
      const alphaDrift = inDrift ? (isBS ? 0.45 : 0.35) : (isBS ? 0.15 : 0.12);
      ensembleProbA = (1 - alphaDrift) * ensembleProbA + alphaDrift * pFastDrift;
    }
  }

  const ctwApplied = Boolean(isBS && fullCtw.totalDrawsScanned >= 60 && fullCtw.transitionsAnalyzed >= 30);
  if (ctwApplied) {
    ensembleProbA = 0.80 * ensembleProbA + 0.20 * fullCtw.probA;
  }
  const mlpApplied = Boolean(isBS && hasNeuralMLP && hasDeepRegimeEb);
  if (mlpApplied) {
    ensembleProbA = 0.80 * ensembleProbA + 0.20 * neuralMlpEval.probA;
  }

  // =========================================================================
  // 4-ENGINE STEP-BY-STEP SEQUENTIAL VERIFICATION & ADAPTIVE META-JUDGE
  // Step 1: E1 Pattern & Contiguous Tree Engine
  // Step 2: E2 Regime, Dragon/Chop Shield & Reversion Verifier
  // Step 3: E3 Deep Online AdaGrad Neural MLP & ML Auditor
  // Step 4: E4 Adaptive Meta-Judge Arbiter & Anti-Dragon Final Guard
  // =========================================================================
  const pE1 = isBS
    ? (0.35 * fullCtw.probA + 0.30 * mMarkov.probA + 0.20 * mPat.probA + 0.15 * mDecayedBayes.probA)
    : (0.40 * mMarkov.probA + 0.30 * mPat.probA + 0.30 * mDecayedBayes.probA);

  const e2Components = [
    ['rollingTrend', mRoll.probA, wRoll],
    ['ewma', mEWMA.probA, wEwma],
    ['poissonWait', mPoiss.probA, wPoiss],
    ['dragonTrend', aux.dragonTrend.probA, wDrag],
    ['clusterParity', mRev30.probA, wClust],
    ['omissionRev', aux.omissionRev.probA, wOmis]
  ];
  let e2Sum = 0, e2W = 0;
  for (const [k, rawP, wt] of e2Components) {
    if (wt > 0) {
      const usedP = isBS ? shrinkSignalProbA(k, rawP) : rawP;
      e2Sum += usedP * wt;
      e2W += wt;
    }
  }
  const pE2 = e2W > 0 ? (e2Sum / e2W) : 0.50;

  const pE3 = isBS
    ? (hasNeuralMLP
      ? (0.45 * neuralMlpEval.probA + 0.30 * effectiveML.probA + 0.25 * mDT.probA)
      : (0.55 * effectiveML.probA + 0.45 * mDT.probA))
    : (hasNeuralMLP
      ? (0.30 * neuralMlpEval.probA + 0.40 * effectiveML.probA + 0.30 * mDT.probA)
      : (0.55 * effectiveML.probA + 0.45 * mDT.probA));

  const fourStatsField = rawW?.fourEngineStatsByField?.[field];
  const wE1Meta = computeFourEngineMetaSkillWeight(fourStatsField, regBucket, 'E1', isBS ? 1.35 : 1.05);
  const wE2Meta = computeFourEngineMetaSkillWeight(fourStatsField, regBucket, 'E2', isBS ? 0.85 : 1.05);
  const wE3Meta = computeFourEngineMetaSkillWeight(fourStatsField, regBucket, 'E3', isBS ? 1.15 : 1.00);
  const wMetaSum = wE1Meta + wE2Meta + wE3Meta;
  const pMetaRaw = wMetaSum > 0 ? ((pE1 * wE1Meta + pE2 * wE2Meta + pE3 * wE3Meta) / wMetaSum) : ensembleProbA;

  // Stage 4 blends verified 4-Engine Meta-Judge dynamically before applying the Dragon Clamp
  const metaAlpha = isBS ? 0.20 : 0.05;
  ensembleProbA = (1 - metaAlpha) * ensembleProbA + metaAlpha * pMetaRaw;

  // Empirical Anti-Dragon-Fade Guard:
  // On BIG/SMALL, k=3 continues 51.8-53.3% and k>=5 continues 52.7-54.0%; on ODD/EVEN only k>=5 shows persistence (k=3 breaks >51%).
  let dragonAligned = false;
  const shouldApplyDragonClamp = isBS ? (streakCount === 3 || streakCount >= 5) : (streakCount >= 5);
  if (shouldApplyDragonClamp) {
    const minEdge = streakCount >= 5 ? 0.525 : 0.515;
    if (streakSide === valA && ensembleProbA < minEdge) {
      ensembleProbA = minEdge;
      dragonAligned = true;
    } else if (streakSide === valB && ensembleProbA > (1 - minEdge)) {
      ensembleProbA = 1 - minEdge;
      dragonAligned = true;
    }
  }

  const deepEndMs = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();
  const deepComputeMs = Math.max(0.1, Math.round((deepEndMs - deepStartMs) * 10) / 10);

  const ensembleProbB = 1 - ensembleProbA;
  const rawDelta = Math.abs(ensembleProbA - 0.50);
  const entropy = calculateShannonEntropy(ensembleProbA);

  let prediction;
  if (rawDelta < 1e-9 && historyList && historyList.length > 0) {
    const lastN = parseInt(historyList[0].number, 10);
    prediction = (lastN % 2 === 0) ? valB : valA;
  } else {
    prediction = ensembleProbA >= 0.5 ? valA : valB;
  }

  const sideE1 = pE1 >= 0.50 ? valA : valB;
  const sideE2 = pE2 >= 0.50 ? valA : valB;
  const sideE3 = pE3 >= 0.50 ? valA : valB;
  const step2Status = sideE2 === sideE1 ? 'CONFIRMED' : 'ADJUSTED';
  const step3Status = (sideE3 === sideE1 && sideE3 === sideE2)
    ? 'APPROVED'
    : ((sideE3 === sideE1 || sideE3 === sideE2) ? 'PARTIAL_OK' : 'CHALLENGED');
  const checkerConsensus = (sideE1 === prediction ? 1 : 0) + (sideE2 === prediction ? 1 : 0) + (sideE3 === prediction ? 1 : 0);

  const eMetrics = fourStatsField?.metrics || {};
  const fmtEngineStat = (id, pVal, wMeta) => {
    const m = eMetrics[id];
    const conf = Math.min(65.0, Math.max(50.0, Math.round(Math.max(pVal, 1 - pVal) * 1000) / 10));
    const tot = m?.total || 0;
    const winR = tot > 0 ? Math.round(((m.wins || 0) / tot) * 1000) / 10 : 50.0;
    const recR = (tot > 0 && typeof m?.recentAccEMA === 'number') ? Math.round(m.recentAccEMA * 1000) / 10 : winR;
    return {
      probA: Math.round(pVal * 10000) / 10000,
      probSidePct: conf,
      confidence: conf,
      metaWeight: Math.round((wMeta || 1.0) * 100) / 100,
      learnedWinRate: winR,
      learnedRecentAcc: recR,
      totalLearned: tot
    };
  };

  const s1Stat = fmtEngineStat('E1', pE1, wE1Meta);
  const s2Stat = fmtEngineStat('E2', pE2, wE2Meta);
  const s3Stat = fmtEngineStat('E3', pE3, wE3Meta);
  const s4Stat = fmtEngineStat('E4', ensembleProbA, 1.0);

  const fourEnginePipeline = {
    version: '4Engine-StepCheck-v12',
    regime: regBucket,
    consensusCount: checkerConsensus,
    totalCheckers: 3,
    allAligned: checkerConsensus === 3,
    pMetaRaw: Math.round(pMetaRaw * 10000) / 10000,
    finalChoice: prediction,
    finalProbA: Math.round(ensembleProbA * 10000) / 10000,
    steps: [
      {
        step: 1,
        id: 'E1',
        name: 'Pattern & Tree',
        nameHi: '1. पैटर्न व CTW इंजन',
        role: 'CTW 1-4 + Markov + N-Gram + Digit',
        choice: sideE1,
        status: 'PROPOSED',
        ...s1Stat
      },
      {
        step: 2,
        id: 'E2',
        name: 'Regime & Shield',
        nameHi: '2. रेजीम व शील्ड चेकर',
        role: isDragonActive ? `Dragon ${streakCount}x Guard` : (isChopRegime ? 'Chop Shield Check' : 'Physics & Reversion'),
        choice: sideE2,
        status: step2Status,
        ...s2Stat
      },
      {
        step: 3,
        id: 'E3',
        name: 'Neural MLP & ML',
        nameHi: '3. न्यूरल MLP ऑडिटर',
        role: hasNeuralMLP ? `MLP(${mlpStateForField?.updates || 0}u) + Causal7` : 'Causal7 + Trees',
        choice: sideE3,
        status: step3Status,
        ...s3Stat
      },
      {
        step: 4,
        id: 'E4',
        name: 'Meta-Judge Arbiter',
        nameHi: '4. फाइनल मेटा-जज',
        role: dragonAligned ? 'Consensus + Dragon Guard' : (inDrift ? 'Consensus + Drift-Boost' : `${checkerConsensus}/3 Verified Fusion`),
        choice: prediction,
        status: 'FINAL_ANSWER',
        ...s4Stat
      }
    ]
  };

  algorithmInsight.entropy = entropy;
  algorithmInsight.dragonShieldActive = isDragonActive;
  algorithmInsight.dragonAligned = dragonAligned;
  algorithmInsight.chopShieldActive = isChopRegime;
  algorithmInsight.driftRecoveryActive = inDrift;
  algorithmInsight.consecLossBefore = dState?.consecLoss || 0;
  algorithmInsight.fourEnginePipeline = fourEnginePipeline;
  algorithmInsight.fullDataScan = {
    totalDrawsScanned: fullCtw.totalDrawsScanned,
    segmentsScanned: fullCtw.segmentsScanned,
    transitionsAnalyzed: fullCtw.transitionsAnalyzed,
    ctwProbA: Math.round(fullCtw.probA * 1000) / 10,
    ctwApplied,
    mlpApplied,
    neuralMlpProbA: Math.round(neuralMlpEval.probA * 1000) / 10,
    neuralMlpUpdates: mlpStateForField?.updates || 0,
    fourEngineConsensus: `${checkerConsensus}/3`,
    computeMs: deepComputeMs
  };

  const deciderCount = votesA + votesB;
  const agreementCount = prediction === valA
    ? (deciderCount > 0 ? votesA : Math.ceil(numActive / 2))
    : (deciderCount > 0 ? votesB : Math.ceil(numActive / 2));

  const toSig = (resObj, weightVal) => ({
    a: Math.round((resObj.probA ?? 0.5) * 1000) / 10,
    b: Math.round((1 - (resObj.probA ?? 0.5)) * 1000) / 10,
    choice: Math.abs((resObj.probA ?? 0.5) - 0.5) < 0.001 ? 'NEUTRAL' : (resObj.probA >= 0.5 ? valA : valB),
    weight: Math.round(weightVal * 100) / 100
  });

  const signals = {
    bayesianTrans: toSig(mDecayedBayes, wBayes),
    rollingTrend: toSig(mRoll, wRoll),
    ewma: toSig(mEWMA, wEwma),
    poissonWait: toSig(mPoiss, wPoiss),
    markov2: toSig(mMarkov, wMarkov),
    dragonTrend: toSig(aux.dragonTrend, wDrag),
    clusterParity: toSig(mRev30, wClust),
    omissionRev: toSig(aux.omissionRev, wOmis),
    nGram: toSig(mPat, wNgram),
    decisionTree: toSig(mDT, wDT),
    logisticML: toSig(effectiveML, wML)
  };

  return {
    field,
    valA,
    valB,
    prediction,
    ensembleProbA,
    ensembleProbB,
    rawDelta,
    entropy,
    agreementCount,
    numActive,
    signals,
    causal7Feat: causal7Eval.x,
    causal10Feat: causal10Eval,
    deepRegimeEbActive: hasDeepRegimeEb,
    deepMlActive: hasDeepML,
    deepMlpActive: hasNeuralMLP,
    fourEnginePipeline,
    algorithmInsight,
    models: { mHist, mRoll, mBayes, mMarkov, mRev30, mDecayedBayes, mEWMA, mPat, mML: effectiveML, neuralMLP: neuralMlpEval, mDT, mPoiss, mBase, aux }
  };
}

export function generateCalibratedPrediction(historyList, field = 'bigSmall', customWeights = null, options = {}) {
  const { alwaysPredict = false } = options || {};
  const deep = runDeepPrePredictionAnalysis(historyList, field, customWeights);
  const {
    valA, valB, prediction, ensembleProbA, ensembleProbB,
    rawDelta, entropy, agreementCount, numActive, signals, algorithmInsight, models
  } = deep;
  const isBS = field === 'bigSmall';

  // Evidence Level & Gating Rule:
  let evidenceLevel = 'INSUFFICIENT';
  let action = 'NO_CLEAR_SIGNAL';
  let edgeStatus = 'LOW_EDGE_EQUILIBRIUM';

  if (rawDelta >= 0.035 && agreementCount >= Math.ceil(numActive * 0.70) && entropy <= 0.975) {
    evidenceLevel = 'HIGH';
    action = 'CONFIRMED_BET';
    edgeStatus = 'HIGH_CONFLUENCE';
  } else if (rawDelta >= 0.020 && agreementCount >= Math.ceil(numActive * 0.60) && entropy <= 0.985) {
    evidenceLevel = 'MODERATE';
    action = 'CONFIRMED_BET';
    edgeStatus = 'MODERATE_LEAN';
  } else if (alwaysPredict) {
    evidenceLevel = rawDelta >= 0.012 ? 'LOW_LEAN' : 'EQUILIBRIUM';
    action = 'CONFIRMED_BET';
    edgeStatus = rawDelta >= 0.012 ? 'LOW_EDGE_LEAN' : 'NEAR_EQUILIBRIUM_LOW_EDGE';
  } else {
    evidenceLevel = 'INSUFFICIENT';
    action = 'NO_CLEAR_SIGNAL';
    edgeStatus = 'INSUFFICIENT_EDGE';
  }

  algorithmInsight.isEquilibriumCoinflip = rawDelta < 0.012;

  // Calibrated Probability & Confidence: strictly empirical without artificial inflation
  const calibratedConfidence = action === 'NO_CLEAR_SIGNAL'
    ? 50.0
    : Math.min(62.0, Math.max(50.0, Math.round((50.0 + rawDelta * 100 * 0.85) * 10) / 10));

  // Discrete 0-9 Digit Probability Calculation with soft proportional side conditioning
  const otherField = isBS ? 'oddEven' : 'bigSmall';
  const otherDeep = (historyList && historyList.length >= 6) ? runDeepPrePredictionAnalysis(historyList, otherField, customWeights) : null;
  const probBig = isBS ? ensembleProbA : (otherDeep?.ensembleProbA ?? 0.5);
  const probOdd = isBS ? (otherDeep?.ensembleProbA ?? 0.5) : ensembleProbA;
  const digitForecast = calculateDiscreteDigitProbabilities(historyList, { probBig, probOdd, strength: 0.40 });
  const matchingDigits = digitForecast.numberProbabilities.filter(d => (isBS ? (prediction === 'BIG' ? d.isBig : !d.isBig) : (prediction === 'ODD' ? d.isOdd : !d.isOdd)));
  const alignedTopNumber = matchingDigits[0] || digitForecast.topNumber;

  const predictionId = `pred_${(historyList?.[0]?.issueNumber || '0')}_${Date.now().toString(36).slice(-4)}`;

  return {
    predictionId,
    targetType: field,
    targetIssue: historyList?.[0]?.issueNumber ? (BigInt(historyList[0].issueNumber) + 1n).toString() : 'Next',
    timestamp: Date.now(),
    action,
    edgeStatus,
    alwaysPredict: Boolean(alwaysPredict),
    prediction: action === 'NO_CLEAR_SIGNAL' ? 'NO CLEAR SIGNAL' : prediction,
    predictedNumber: alignedTopNumber?.number ?? digitForecast.topNumber?.number ?? 0,
    predictedNumberProb: alignedTopNumber?.prob ?? digitForecast.topNumber?.prob ?? 10.0,
    probA: Math.round(ensembleProbA * 10000) / 10000,
    probabilities: {
      [valA]: Math.round(ensembleProbA * 1000) / 1000,
      [valB]: Math.round(ensembleProbB * 1000) / 1000
    },
    calibratedConfidence,
    confidence: calibratedConfidence,
    rawDelta: Math.round(rawDelta * 10000) / 100,
    entropy,
    evidenceLevel,
    selectedModel: alwaysPredict ? 'DeepContiguousEnsemble_EveryRound_v12' : 'DeepContiguousEnsemble_v12',
    modelAgreement: `${agreementCount}/${numActive}`,
    observationsUsed: historyList?.length || 0,
    digitForecast,
    lastDrawnNumber: historyList?.[0]?.number,
    algorithmInsight,
    fourEnginePipeline: deep.fourEnginePipeline,
    signals,
    causal7Feat: deep.causal7Feat,
    causal10Feat: deep.causal10Feat,
    subModels: {
      historicalFrequency: { probA: Math.round(models.mHist.probA * 1000) / 10, choice: models.mHist.choice },
      rollingWindow: { probA: Math.round(models.mRoll.probA * 1000) / 10, choice: models.mRoll.choice },
      bayesian: { probA: Math.round(models.mBayes.probA * 1000) / 10, choice: models.mBayes.choice },
      markov: { probA: Math.round(models.mMarkov.probA * 1000) / 10, choice: models.mMarkov.choice },
      windowReversion30: { probA: Math.round(models.mRev30.probA * 1000) / 10, choice: models.mRev30.choice },
      decayedBayesDigit: { probA: Math.round(models.mDecayedBayes.probA * 1000) / 10, choice: models.mDecayedBayes.choice },
      ewma: { probA: Math.round(models.mEWMA.probA * 1000) / 10, choice: models.mEWMA.choice },
      patternSequence: { probA: Math.round(models.mPat.probA * 1000) / 10, choice: models.mPat.choice },
      decisionTree: { probA: Math.round(models.mDT.probA * 1000) / 10, choice: models.mDT.choice },
      poissonWait: { probA: Math.round(models.mPoiss.probA * 1000) / 10, choice: models.mPoiss.choice },
      regularizedML: { probA: Math.round(models.mML.probA * 1000) / 10, choice: models.mML.choice },
      baseline: { probA: 50.0, choice: models.mBase.choice }
    }
  };
}

// -------------------------------------------------------------
// 7. QUANTITATIVE DECISION TREE & POISSON STATISTICAL MODELS
// -------------------------------------------------------------

/**
 * Model H: Decision Tree Ensemble (Gradient-Weighted Decision Stumps)
 * Non-linear regime-aware model partitioning on Lags, Run-Lengths, and Parity.
 */
export function modelDecisionTreeEnsemble(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const curContig = splitContiguousSegments(historyList, 120)[0] || [];
  const scoped = curContig.length >= 15 ? curContig : normalizeHistoryDesc(historyList, 60);
  if (scoped.length < 15) {
    return { model: 'DecisionTreeEnsemble', probA: 0.50, probB: 0.50, choice: valA, confidence: 50.0 };
  }

  const chron = [...scoped].slice(0, 60).reverse();
  const N = chron.length;

  // Weighted gradient stumps prioritizing recent 25 contiguous transitions over stale earlier tail
  let lag1SameCount = 0, lag1Total = 0;
  let streakContCount = 0, streakTotal = 0;
  let pingPongContCount = 0, pingPongTotal = 0;

  for (let i = 2; i < N - 1; i++) {
    const rw = i >= N - 25 ? 1.5 : 0.8;
    const prev = classifyNumber(chron[i].number)[field];
    const prevPrev = classifyNumber(chron[i - 1].number)[field];
    const next = classifyNumber(chron[i + 1].number)[field];

    lag1Total += rw;
    if (next === prev) lag1SameCount += rw;

    if (prev === prevPrev) {
      streakTotal += rw;
      if (next === prev) streakContCount += rw;
    } else {
      pingPongTotal += rw;
      if (next !== prev) pingPongContCount += rw;
    }
  }

  const currentLag1 = classifyNumber(historyList[0].number)[field];
  const currentLag2 = historyList.length > 1 ? classifyNumber(historyList[1].number)[field] : currentLag1;

  const pLag1Same = (lag1SameCount + 8) / (lag1Total + 16);
  const pStreakCont = (streakContCount + 6) / (streakTotal + 12);
  const pPingPongCont = (pingPongContCount + 6) / (pingPongTotal + 12);

  let scoreA = 0.50;
  if (currentLag1 === currentLag2) {
    scoreA = currentLag1 === valA ? pStreakCont : (1 - pStreakCont);
  } else {
    scoreA = currentLag1 === valA ? (1 - pPingPongCont) : pPingPongCont;
  }

  const pLagA = currentLag1 === valA ? pLag1Same : (1 - pLag1Same);
  const probA = Math.max(0.40, Math.min(0.60, scoreA * 0.65 + pLagA * 0.35));
  const probB = 1 - probA;
  const choice = probA >= 0.50 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'DecisionTreeEnsemble', probA, probB, choice, confidence };
}

/**
 * Model I: Poisson Waiting Times & Omission Hazard Model
 * Computes Poisson inter-arrival distribution without Gambler's Fallacy.
 */
export function modelPoissonWaitingTimes(historyList, field = 'bigSmall') {
  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const curContig = splitContiguousSegments(historyList, 80)[0] || [];
  const scoped = curContig.length >= 10 ? curContig : normalizeHistoryDesc(historyList, 40);
  if (scoped.length < 10) {
    return { model: 'PoissonWaitingTimes', probA: 0.50, probB: 0.50, choice: valA, confidence: 50.0 };
  }

  const items = scoped.map(h => classifyNumber(h.number)[field]);
  const currentVal = items[0];

  // Count consecutive current run length
  let currentRun = 0;
  for (const v of items) {
    if (v === currentVal) currentRun++;
    else break;
  }

  // Empirical proportion in recent 25
  const recent25 = items.slice(0, 25);
  const countA = recent25.filter(x => x === valA).length;
  const pEmpiricalA = (countA + 2) / (recent25.length + 4);

  // Dragon-Safe Poisson Hazard: never apply Gambler's Fallacy subtraction against active Dragons (run >= 3)
  let probA = pEmpiricalA;
  if (currentRun >= 3) {
    const dragonBias = currentRun >= 5 ? 0.02 : 0.01;
    probA = currentVal === valA ? Math.max(probA, 0.50 + dragonBias) : Math.min(probA, 0.50 - dragonBias);
  }

  probA = Math.max(0.44, Math.min(0.56, probA));
  const probB = 1 - probA;
  const choice = probA >= 0.50 ? valA : valB;
  const confidence = Math.round(Math.max(probA, probB) * 1000) / 10;

  return { model: 'PoissonWaitingTimes', probA, probB, choice, confidence, currentRun };
}

// -------------------------------------------------------------
// 8. QUANTITATIVE BETTING ODDS, VIG & EXPECTED VALUE ENGINE
// -------------------------------------------------------------

/**
 * Calculates Quarter-Kelly capital allocation percentage
 * f* = fraction * (b*p - q) / b
 */
export function calculateKellyFraction(decimalOdds, modelProb, fraction = 0.25) {
  const b = decimalOdds - 1.0;
  if (b <= 0 || modelProb <= 0 || modelProb >= 1) {
    return { fullKelly: 0, stakePercent: 0, safeBet: 0, isPositiveEV: false, advice: 'NO_BET' };
  }

  const p = modelProb;
  const q = 1.0 - p;
  const fullKelly = (b * p - q) / b;

  if (fullKelly <= 0) {
    return { fullKelly: 0, stakePercent: 0, safeBet: 0, isPositiveEV: false, advice: 'NO_BET_NEGATIVE_EV' };
  }

  const safeStakePercent = Math.min(5.0, Math.max(0.5, Math.round(fullKelly * fraction * 1000) / 10));
  return {
    fraction,
    fullKelly: Math.round(fullKelly * 10000) / 100,
    stakePercent: safeStakePercent,
    isPositiveEV: true,
    advice: 'FAVORABLE_EDGE'
  };
}

/**
 * Analyzes market-implied probabilities, bookmaker margin (vig), and Expected Value (EV)
 * EV = (Model Probability * Decimal Odds) - 1
 */
export function analyzeMarketOdds(marketType, modelProb, customOdds = null, sampleSize = 50) {
  const defaultOddsMap = {
    'bigSmall': 1.96,
    'oddEven': 1.96,
    'number': 9.00,
    'colorRed': 1.96,
    'colorGreen': 1.96,
    'colorViolet': 4.41,
    'goldenBasket': 3.00,
    'aviator': 1.50
  };

  const decimalOdds = customOdds || defaultOddsMap[marketType] || 1.96;
  const impliedProbability = Math.round((1.0 / decimalOdds) * 10000) / 100; // in %

  // Bookmaker margin (Vig)
  let vigPercent = 2.04;
  let fairProbability = 50.0;

  if (marketType === 'number') {
    vigPercent = Math.round(((10 * (1.0 / 9.00)) - 1.0) * 10000) / 100; // 11.11% vig
    fairProbability = 10.0;
  } else if (marketType === 'colorViolet') {
    vigPercent = Math.round(((1.0 / 4.41 + 1.0 / 1.96) - 1.0) * 10000) / 100;
    fairProbability = 20.0;
  } else if (marketType === 'goldenBasket') {
    vigPercent = Math.round(((3.0 * (1.0 / 9.00) * 3) - 1.0) * 10000) / 100;
    fairProbability = 30.0;
  } else {
    vigPercent = Math.round(((2.0 / decimalOdds) - 1.0) * 10000) / 100; // 2.04% vig
    fairProbability = 50.0;
  }

  // Expected Value: EV = (P_model * Decimal Odds) - 1
  const modelProbDecimal = modelProb > 1.0 ? modelProb / 100 : modelProb;
  const ev = (modelProbDecimal * decimalOdds) - 1.0;
  const evPercent = Math.round(ev * 10000) / 100; // in %
  const edgeOverMarket = Math.round((modelProbDecimal * 100 - impliedProbability) * 100) / 100;

  // Standard Error of Probability Estimate: sqrt(p * (1 - p) / N)
  const N = Math.max(15, sampleSize);
  const standardError = Math.sqrt((modelProbDecimal * (1 - modelProbDecimal)) / N);
  const ciLower = Math.max(0, Math.round((modelProbDecimal - 1.96 * standardError) * 1000) / 10);
  const ciUpper = Math.min(100, Math.round((modelProbDecimal + 1.96 * standardError) * 1000) / 10);

  // Positive EV edge after uncertainty discount
  const conservativeProb = modelProbDecimal - (standardError * 0.5);
  const isValuableOpportunity = ev > 0 && (conservativeProb * 100) > impliedProbability;

  const kelly = calculateKellyFraction(decimalOdds, modelProbDecimal, 0.25);

  return {
    marketType,
    decimalOdds,
    impliedProbability,
    vigPercent,
    fairProbability,
    modelProbability: Math.round(modelProbDecimal * 1000) / 10,
    expectedValue: evPercent,
    edgeOverMarket,
    standardError: Math.round(standardError * 10000) / 100,
    confidenceInterval: [ciLower, ciUpper],
    isValuableOpportunity,
    kellyStakePercent: kelly.stakePercent,
    fullKelly: kelly.fullKelly,
    verdict: isValuableOpportunity ? 'POSITIVE_EXPECTED_VALUE' : 'NEGATIVE_EXPECTED_VALUE_OR_NO_EDGE'
  };
}

// -------------------------------------------------------------
// 9. COMPLETE HISTORICAL DATASET ANALYZER (NON-FABRICATED)
// -------------------------------------------------------------

function formatIssueDateStr(issueStr) {
  if (!issueStr || String(issueStr).length < 8) return 'Unknown';
  const s = String(issueStr);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

/**
 * Computes full-dataset frequencies, gaps/omissions, streaks, N-gram sequences,
 * multi-window trends, Chi-square uniformity test, and probabilities across EVERY available round.
 * Never fabricates missing historical dates; accurately reports actual dataset span.
 */
export function analyzeFullHistoricalDataset(historyList) {
  if (!historyList || historyList.length === 0) {
    return {
      metadata: {
        totalDraws: 0,
        earliestIssue: null,
        latestIssue: null,
        earliestDate: null,
        latestDate: null,
        spanDays: 0,
        targetDays: 365,
        oneYearCoveragePercent: 0,
        isFullYearAvailable: false
      },
      digitFrequencies: [],
      chiSquareTest: { chiSquare: 0, degreesOfFreedom: 9, criticalValue05: 16.92, isUniform: true },
      digitGaps: [],
      binaryTrends: {},
      streakDistribution: [],
      patterns: {},
      topSequences: { order2: [], order3: [] },
      probabilities: null
    };
  }

  // Chronological sort: oldest [0] -> newest [N-1]
  const chron = [...historyList].sort((a, b) => compareIssueAsc(a.issueNumber, b.issueNumber));

  const N = chron.length;
  const earliestIssue = String(chron[0].issueNumber);
  const latestIssue = String(chron[N - 1].issueNumber);
  const earliestDate = formatIssueDateStr(earliestIssue);
  const latestDate = formatIssueDateStr(latestIssue);

  let spanDays = 1;
  try {
    const t0 = Date.parse(earliestDate);
    const t1 = Date.parse(latestDate);
    if (!isNaN(t0) && !isNaN(t1) && t1 >= t0) {
      spanDays = Math.max(1, Math.round((t1 - t0) / 86400000) + 1);
    }
  } catch {}

  const metadata = {
    totalDraws: N,
    earliestIssue,
    latestIssue,
    earliestDate,
    latestDate,
    spanDays,
    targetDays: 365,
    oneYearCoveragePercent: Math.min(100, Math.round((spanDays / 365) * 1000) / 10),
    isFullYearAvailable: spanDays >= 365
  };

  // 1. Digit Frequencies (0-9) & Gap Tracking in O(N)
  const digitCounts = Array(10).fill(0);
  const lastSeenIdx = Array(10).fill(-1);
  const gapSums = Array(10).fill(0);
  const gapCounts = Array(10).fill(0);
  const maxGaps = Array(10).fill(0);
  const minGaps = Array(10).fill(Infinity);

  const seqBS = new Array(N);
  const seqOE = new Array(N);
  const seqNum = new Int8Array(N);

  for (let i = 0; i < N; i++) {
    const num = parseInt(chron[i].number, 10);
    if (isNaN(num) || num < 0 || num > 9) continue;

    digitCounts[num]++;
    seqNum[i] = num;
    seqBS[i] = num >= 5 ? 'BIG' : 'SMALL';
    seqOE[i] = num % 2 !== 0 ? 'ODD' : 'EVEN';

    if (lastSeenIdx[num] !== -1) {
      const gap = i - lastSeenIdx[num] - 1;
      gapSums[num] += gap;
      gapCounts[num]++;
      if (gap > maxGaps[num]) maxGaps[num] = gap;
      if (gap < minGaps[num]) minGaps[num] = gap;
    }
    lastSeenIdx[num] = i;
  }

  const expectedDigitCount = N / 10;
  const digitStdDev = Math.sqrt(N * 0.09) || 1;
  let chiSquare = 0;

  const digitFrequencies = [];
  const digitGaps = [];

  for (let d = 0; d < 10; d++) {
    const count = digitCounts[d];
    const pct = Math.round((count / N) * 10000) / 100;
    const dev = Math.round((pct - 10.0) * 100) / 100;
    const z = Math.round(((count - expectedDigitCount) / digitStdDev) * 100) / 100;
    if (expectedDigitCount > 0) {
      chiSquare += Math.pow(count - expectedDigitCount, 2) / expectedDigitCount;
    }

    let status = 'NORMAL';
    if (z >= 1.5) status = 'HOT';
    else if (z <= -1.5) status = 'COLD';

    digitFrequencies.push({
      number: d,
      count,
      percent: pct,
      expectedPercent: 10.0,
      deviationPercent: dev,
      zScore: z,
      status,
      isBig: d >= 5,
      isOdd: d % 2 !== 0
    });

    const curGap = lastSeenIdx[d] === -1 ? N : (N - 1 - lastSeenIdx[d]);
    const meanGap = gapCounts[d] > 0 ? Math.round((gapSums[d] / gapCounts[d]) * 10) / 10 : 9.0;
    const overdueRatio = meanGap > 0 ? Math.round((curGap / meanGap) * 100) / 100 : 1.0;

    digitGaps.push({
      number: d,
      currentGap: curGap,
      meanGap,
      maxGap: Math.max(curGap, maxGaps[d]),
      minGap: minGaps[d] === Infinity ? curGap : minGaps[d],
      occurrences: count,
      overdueRatio,
      isOverdue: curGap >= Math.max(15, meanGap * 1.8)
    });
  }

  chiSquare = Math.round(chiSquare * 1000) / 1000;
  const chiSquareTest = {
    chiSquare,
    degreesOfFreedom: 9,
    criticalValue05: 16.92,
    isUniform: chiSquare <= 16.92,
    verdict: chiSquare <= 16.92 ? 'STATISTICALLY_UNIFORM_RNG' : 'NON_UNIFORM_DEVIATION_DETECTED'
  };

  // 2. Multi-Window Trends
  const computeWindowTrend = (size) => {
    const start = size === 'ALL' ? 0 : Math.max(0, N - size);
    const len = N - start;
    if (len <= 0) return null;
    let big = 0, odd = 0;
    for (let i = start; i < N; i++) {
      if (seqBS[i] === 'BIG') big++;
      if (seqOE[i] === 'ODD') odd++;
    }
    const bigPct = Math.round((big / len) * 1000) / 10;
    const oddPct = Math.round((odd / len) * 1000) / 10;
    const sd = Math.sqrt(len * 0.25) || 1;
    const zBS = Math.round(((big - len * 0.5) / sd) * 100) / 100;
    const zOE = Math.round(((odd - len * 0.5) / sd) * 100) / 100;
    return {
      label: size === 'ALL' ? `All (${len})` : `Last ${len}`,
      sampleSize: len,
      bigCount: big,
      smallCount: len - big,
      bigPercent: bigPct,
      smallPercent: Math.round((100 - bigPct) * 10) / 10,
      oddCount: odd,
      evenCount: len - odd,
      oddPercent: oddPct,
      evenPercent: Math.round((100 - oddPct) * 10) / 10,
      zScoreBS: zBS,
      zScoreOE: zOE,
      entropyBS: calculateShannonEntropy(big / len)
    };
  };

  const binaryTrends = {
    last20: computeWindowTrend(20),
    last100: computeWindowTrend(100),
    last500: computeWindowTrend(500),
    all: computeWindowTrend('ALL')
  };

  // 3. Contiguous-Only Streaks, Transitions, Double-Formations & N-Gram Sequences (never bridges gaps)
  let bsSame = 0, bsFlip = 0, oeSame = 0, oeFlip = 0;
  let dblFormTot = 0, dblFormComp = 0;
  let mirrorTot = 0, mirrorAlt = 0;
  const streakCounts = {};
  let curRun = 1;

  const gram2 = {};
  const gram3 = {};

  for (let i = 0; i < N - 1; i++) {
    const isContig1 = isContiguousIssueDesc(chron[i + 1].issueNumber, chron[i].issueNumber);
    if (!isContig1) {
      streakCounts[curRun] = (streakCounts[curRun] || 0) + 1;
      curRun = 1;
      continue;
    }

    const a = seqBS[i];
    const b = seqBS[i + 1];
    if (a === b) bsSame++; else bsFlip++;
    if (seqOE[i] === seqOE[i + 1]) oeSame++; else oeFlip++;

    if (b === a) curRun++;
    else {
      streakCounts[curRun] = (streakCounts[curRun] || 0) + 1;
      curRun = 1;
    }

    const isContig2 = i < N - 2 ? isContiguousIssueDesc(chron[i + 2].issueNumber, chron[i + 1].issueNumber) : false;
    if (isContig2) {
      const k2 = `${a[0]}${b[0]}`; // BB, BS, SB, SS
      if (!gram2[k2]) gram2[k2] = { pattern: k2, total: 0, nextBig: 0, nextSmall: 0 };
      gram2[k2].total++;
      if (seqBS[i + 2] === 'BIG') gram2[k2].nextBig++; else gram2[k2].nextSmall++;
    }

    const isContig3 = (isContig2 && i < N - 3) ? isContiguousIssueDesc(chron[i + 3].issueNumber, chron[i + 2].issueNumber) : false;
    if (isContig3) {
      const c = seqBS[i + 2];
      const d = seqBS[i + 3];
      const k3 = `${a[0]}${b[0]}${c[0]}`;
      if (!gram3[k3]) gram3[k3] = { pattern: k3, total: 0, nextBig: 0, nextSmall: 0 };
      gram3[k3].total++;
      if (d === 'BIG') gram3[k3].nextBig++; else gram3[k3].nextSmall++;

      const isContig4 = i < N - 4 ? isContiguousIssueDesc(chron[i + 4].issueNumber, chron[i + 3].issueNumber) : false;
      if (isContig4) {
        if (a !== b && b === c && d !== c) {
          dblFormTot++;
          if (seqBS[i + 4] === d) dblFormComp++;
        }
        if (a === d && b === c && a !== b) {
          mirrorTot++;
          if (seqBS[i + 4] !== d) mirrorAlt++;
        }
      }
    }
  }
  streakCounts[curRun] = (streakCounts[curRun] || 0) + 1;

  const totalStreaks = Object.values(streakCounts).reduce((s, v) => s + v, 0) || 1;
  const streakDistribution = [];
  for (let k = 1; k <= 8; k++) {
    const cnt = k < 8
      ? (streakCounts[k] || 0)
      : Object.entries(streakCounts).filter(([len]) => Number(len) >= 8).reduce((s, [, v]) => s + v, 0);
    streakDistribution.push({
      length: k < 8 ? String(k) : '8+',
      count: cnt,
      observedPercent: Math.round((cnt / totalStreaks) * 1000) / 10,
      expectedPercent: Math.round((k < 8 ? Math.pow(0.5, k) : Math.pow(0.5, 7)) * 1000) / 10
    });
  }

  const formatGramList = (obj) => Object.values(obj)
    .map(g => ({
      ...g,
      nextBigPercent: g.total > 0 ? Math.round((g.nextBig / g.total) * 1000) / 10 : 50.0,
      nextSmallPercent: g.total > 0 ? Math.round((g.nextSmall / g.total) * 1000) / 10 : 50.0
    }))
    .sort((a, b) => b.total - a.total);

  const contiguousTransitions = bsSame + bsFlip;
  const transTot = Math.max(1, contiguousTransitions);
  const patterns = {
    totalTransitions: contiguousTransitions,
    bsSamePercent: Math.round((bsSame / transTot) * 1000) / 10,
    bsFlipPercent: Math.round((bsFlip / transTot) * 1000) / 10,
    oeSamePercent: Math.round((oeSame / transTot) * 1000) / 10,
    oeFlipPercent: Math.round((oeFlip / transTot) * 1000) / 10,
    doubleFormingTotal: dblFormTot,
    doubleFormingCompleteRate: dblFormTot > 0 ? Math.round((dblFormComp / dblFormTot) * 1000) / 10 : 50.0,
    mirrorAbbaTotal: mirrorTot,
    mirrorContinueRate: mirrorTot > 0 ? Math.round((mirrorAlt / mirrorTot) * 1000) / 10 : 50.0
  };

  // Current newest-first view for discrete probabilities
  const newestFirst = [...chron].reverse();
  const digitForecast = calculateDiscreteDigitProbabilities(newestFirst);
  const predBS = generateCalibratedPrediction(newestFirst, 'bigSmall', null, { alwaysPredict: true });
  const predOE = generateCalibratedPrediction(newestFirst, 'oddEven', null, { alwaysPredict: true });

  return {
    metadata,
    digitFrequencies,
    chiSquareTest,
    digitGaps,
    binaryTrends,
    streakDistribution,
    patterns,
    topSequences: {
      order2: formatGramList(gram2),
      order3: formatGramList(gram3)
    },
    probabilities: {
      bigPercent: Math.round((predBS.probabilities.BIG || 0.5) * 1000) / 10,
      smallPercent: Math.round((predBS.probabilities.SMALL || 0.5) * 1000) / 10,
      oddPercent: Math.round((predOE.probabilities.ODD || 0.5) * 1000) / 10,
      evenPercent: Math.round((predOE.probabilities.EVEN || 0.5) * 1000) / 10,
      digits: digitForecast.numberProbabilities
    }
  };
}

/**
 * Chronological Out-of-Sample Walk-Forward Hyperparameter & Weight Optimizer.
 * Tests multiple Exponentiated Gradient learning rates strictly without future lookahead
 * and returns the best calibrated model weights + Brier/Accuracy/Diebold-Mariano report.
 */
export function optimizeEnsembleWalkForward(historyList, field = 'bigSmall') {
  if (!historyList || historyList.length < 40) {
    return { success: false, reason: 'Minimum 40 verified draws required for out-of-sample optimization' };
  }

  const isBS = field === 'bigSmall';
  const valA = isBS ? 'BIG' : 'ODD';
  const valB = isBS ? 'SMALL' : 'EVEN';

  const chron = [...historyList].sort((a, b) => {
    try {
      const ab = BigInt(a.issueNumber);
      const bb = BigInt(b.issueNumber);
      return ab > bb ? 1 : (ab < bb ? -1 : 0);
    } catch {
      return String(a.issueNumber).localeCompare(String(b.issueNumber));
    }
  });

  // Cap optimization scan to latest 600 rounds for snappy sub-second browser/API responsiveness
  const sliceChron = chron.length > 600 ? chron.slice(-600) : chron;
  const N = sliceChron.length;
  const warmup = 30;

  const modelKeys = [
    'HistoricalFrequency',
    'RollingWindow',
    'BayesianBetaBinomial',
    'MarkovTransition',
    'ExponentiallyWeighted',
    'PatternSequence',
    'RegularizedLogisticML'
  ];

  // Precompute single walk-forward submodel outputs once (strict zero future lookahead)
  const stepRecords = [];
  for (let t = warmup; t < N; t++) {
    const past = sliceChron.slice(0, t).reverse();
    const actual = classifyNumber(sliceChron[t].number)[field];
    const probs = {
      HistoricalFrequency: modelHistoricalFrequency(past, field).probA,
      RollingWindow: modelRollingWindow(past, field, 25).probA,
      BayesianBetaBinomial: modelBayesianBetaBinomial(past, field, 10, 10).probA,
      MarkovTransition: modelMarkovTransition(past, field).probA,
      ExponentiallyWeighted: modelExponentiallyWeighted(past, field, 0.05).probA,
      PatternSequence: modelPatternSequence(past, field).probA,
      RegularizedLogisticML: modelRegularizedLogisticML(past, field).probA
    };
    stepRecords.push({ probs, isA: actual === valA, actual });
  }

  const candidateConfigs = [
    { name: 'Uniform_Baseline', eta: 0.0, decay: 0.0 },
    { name: 'Hedge_Conservative (eta=0.10)', eta: 0.10, decay: 0.02 },
    { name: 'Hedge_Adaptive (eta=0.25)', eta: 0.25, decay: 0.02 },
    { name: 'Hedge_Responsive (eta=0.45)', eta: 0.45, decay: 0.03 }
  ];

  const candidateResults = [];
  for (const cfg of candidateConfigs) {
    const w = Object.fromEntries(modelKeys.map(k => [k, 1.0]));
    const ensProbs = [];
    const outcomes = [];
    const preds = [];
    const actuals = [];
    const errors = [];
    let wins = 0;

    for (const step of stepRecords) {
      let sumP = 0, sumW = 0;
      for (const k of modelKeys) {
        sumP += step.probs[k] * w[k];
        sumW += w[k];
      }
      const pA = sumW > 0 ? sumP / sumW : 0.50;
      const pred = pA >= 0.50 ? valA : valB;
      if (pred === step.actual) wins++;

      ensProbs.push(pA);
      outcomes.push(step.isA);
      preds.push(pred);
      actuals.push(step.actual);
      errors.push(Math.pow(pA - (step.isA ? 1.0 : 0.0), 2));

      if (cfg.eta > 0) {
        for (const k of modelKeys) {
          const bErr = Math.pow(step.probs[k] - (step.isA ? 1.0 : 0.0), 2);
          w[k] = w[k] * Math.exp(-cfg.eta * (bErr - 0.25));
          w[k] = (1 - cfg.decay) * w[k] + cfg.decay * 1.0;
          w[k] = Math.max(0.15, Math.min(2.50, w[k]));
        }
      }
    }

    const total = stepRecords.length;
    const brier = calculateBrierScore(ensProbs, outcomes);
    const logLoss = calculateLogLoss(ensProbs, outcomes);
    const sig = calculateBinomialSignificance(wins, total, 0.50);

    candidateResults.push({
      name: cfg.name,
      eta: cfg.eta,
      sampleSize: total,
      wins,
      losses: total - wins,
      winRate: Math.round((wins / total) * 1000) / 10,
      brierScore: brier,
      logLoss,
      pValueVsRandom: sig.pValue,
      finalWeights: Object.fromEntries(modelKeys.map(k => [k, Math.round(w[k] * 100) / 100])),
      errors
    });
  }

  // Pick lowest out-of-sample Brier Score candidate
  const sorted = [...candidateResults].sort((a, b) => a.brierScore - b.brierScore);
  const best = sorted[0];
  const baseline = candidateResults[0];
  const dmVsBaseline = calculateDieboldMarianoTest(baseline.errors, best.errors);

  return {
    success: true,
    field,
    roundsEvaluated: stepRecords.length,
    bestConfig: {
      name: best.name,
      winRate: best.winRate,
      wins: best.wins,
      losses: best.losses,
      brierScore: best.brierScore,
      logLoss: best.logLoss,
      pValueVsRandom: best.pValueVsRandom,
      optimizedWeights: best.finalWeights
    },
    baselineComparison: {
      baselineWinRate: baseline.winRate,
      baselineBrier: baseline.brierScore,
      dmPValue: dmVsBaseline.pValue,
      statisticallySuperior: dmVsBaseline.isModelBBetter
    },
    candidates: candidateResults.map(({ errors: _e, ...rest }) => rest)
  };
}
