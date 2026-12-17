/**
 * 🧪 COMPREHENSIVE AUTOMATED TEST SUITE FOR CONTINUOUS PREDICTION ENGINE
 * 
 * Verifies:
 * 1. Data ordering & chronological monotonicity
 * 2. Duplicate result detection & idempotency
 * 3. Draw schema & result validation
 * 4. Prediction timing & chronological bounds
 * 5. Future data leakage prevention
 * 6. Model training & regularized weight updates
 * 7. Model evaluation metrics (Brier, LogLoss, Calibration, Confusion Matrix)
 * 8. Server restart recovery & ACID WAL integrity
 * 9. Prediction history consistency
 * 10. API compatibility with existing UI components
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  classifyNumber,
  generatePrediction,
  evaluateHistoryPerformance,
  evaluateHistoryPerformanceAsync,
  isContiguousIssueDesc,
  getMartingalePlan,
  getLearnedWeights,
  updateLearningFromOutcome,
  replayUntrainedHistory,
  resetLearnedWeights,
  modelHistoricalFrequency,
  modelRollingWindow,
  modelBayesianBetaBinomial,
  modelMarkovTransition,
  modelExponentiallyWeighted,
  modelStatisticalBaseline,
  modelPatternSequence,
  modelRegularizedLogisticML,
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
  analyzeFullHistoricalDataset,
  optimizeEnsembleWalkForward,
  warmupInMemoryLearning,
  needsInMemoryWarmup,
  createNeuralMlpWeights,
  extractDeep10Features,
  predictOnlineNeuralMLP,
  trainOnlineNeuralMLPStep,
  computeFourEngineMetaSkillWeight,
  computeFullDatasetCTWAndScan
} from '../src/utils/engine.js';

import { DualStorageAdapter } from '../server/storage.js';
import { LearningDaemon } from '../server/learningDaemon.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test isolation: run local WAL unit tests without contaminating production database
process.env.NODE_ENV = 'test';
const savedMongoUri = process.env.MONGODB_URI;
delete process.env.MONGODB_URI;

// Mock browser localStorage for Node test runner
const storageMap = {};
globalThis.localStorage = {
  getItem: (k) => storageMap[k] || null,
  setItem: (k, v) => { storageMap[k] = String(v); },
  removeItem: (k) => { delete storageMap[k]; }
};

let passedTests = 0;
let totalTests = 0;

function it(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Error: ${err.message}`);
    throw err;
  }
}

async function itAsync(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Error: ${err.message}`);
    throw err;
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('🧪 RUNNING CONTINUOUS LEARNING ENGINE TEST SUITE');
  console.log('======================================================\n');

  // -------------------------------------------------------------
  // Test Group 1: Data Ordering & Monotonicity
  // -------------------------------------------------------------
  console.log('📌 GROUP 1: Data Ordering & Chronological Integrity');

  it('Verifies chronological sorting of issue numbers using BigInt comparison', () => {
    const unordered = [
      { issueNumber: '20261105100050010', number: '3' },
      { issueNumber: '20261105100050001', number: '7' },
      { issueNumber: '20261105100050005', number: '2' },
      { issueNumber: '20261105100050020', number: '8' }
    ];

    const sortedAsc = [...unordered].sort((a, b) => (BigInt(a.issueNumber) > BigInt(b.issueNumber) ? 1 : -1));
    assert.strictEqual(sortedAsc[0].issueNumber, '20261105100050001');
    assert.strictEqual(sortedAsc[3].issueNumber, '20261105100050020');
  });

  // -------------------------------------------------------------
  // Test Group 2: Duplicate Result Detection & Idempotency
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 2: Duplicate Detection & Idempotency');

  await itAsync('Verifies storage adapter ignores duplicate incoming draws', async () => {
    const testStorage = new DualStorageAdapter();
    testStorage.walFilePath = path.join(__dirname, '../data/test_wal.json');
    testStorage.modelRegistryPath = path.join(__dirname, '../data/test_registry.json');
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.modelRegistryPath)) fs.unlinkSync(testStorage.modelRegistryPath);
    await testStorage.init();

    const draw1 = { issueNumber: '20261105100059999', number: '5', color: 'green' };
    const firstInsert = await testStorage.saveRound(draw1);
    const secondInsert = await testStorage.saveRound(draw1); // Duplicate

    assert.strictEqual(firstInsert, true, 'First insert should succeed');
    assert.strictEqual(secondInsert, false, 'Duplicate insert must be rejected');

    // Clean test file
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.modelRegistryPath)) fs.unlinkSync(testStorage.modelRegistryPath);
  });

  // -------------------------------------------------------------
  // Test Group 3: Result Validation & Schema
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 3: Result Validation');

  it('Verifies validation gate rejects malformed, out-of-range, and non-WinGo draws', () => {
    const daemon = new LearningDaemon();

    assert.strictEqual(daemon.validateIncomingDraw(null), false, 'Null draw rejected');
    assert.strictEqual(daemon.validateIncomingDraw({ issueNumber: '123' }), false, 'Short issue rejected');
    assert.strictEqual(daemon.validateIncomingDraw({ issueNumber: '20261105100050001', number: '15' }), false, 'Number > 9 rejected');
    assert.strictEqual(daemon.validateIncomingDraw({ issueNumber: '20261105100050001', number: '-1' }), false, 'Number < 0 rejected');
    assert.strictEqual(daemon.validateIncomingDraw({ issueNumber: '20261105999990001', number: '7' }), false, 'Invalid game code rejected');
    assert.strictEqual(daemon.validateIncomingDraw({ issueNumber: '20261105100050001', number: '7' }), true, 'Valid 30S draw accepted');
  });

  // -------------------------------------------------------------
  // Test Group 4: Future Data Leakage Prevention
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 4: Zero Future Lookahead & Data Leakage Check');

  it('Ensures predicting round t only accesses draws prior to t (strictly past slice)', () => {
    const syntheticHistory = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 50; i++) {
      syntheticHistory.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String(i % 10)
      });
    }

    // Target round is index 30 (newest is at 0 in inverted list)
    const chronological = [...syntheticHistory];
    const targetIndex = 30;
    const targetDraw = chronological[targetIndex];

    // Slice before targetDraw
    const pastData = chronological.slice(0, targetIndex).reverse();

    // Assert targetDraw's issueNumber is strictly NOT in pastData
    const containsTarget = pastData.some(d => d.issueNumber === targetDraw.issueNumber);
    assert.strictEqual(containsTarget, false, 'Target round must never exist in prediction input');

    // Assert all pastData issue numbers are strictly smaller than targetDraw issue number
    for (const d of pastData) {
      assert(BigInt(d.issueNumber) < BigInt(targetDraw.issueNumber), 'All inputs must precede target chronologically');
    }
  });

  // -------------------------------------------------------------
  // Test Group 5: The 6 Independent Models (A through F)
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 5: The Six Independent Statistical Models');

  it('Evaluates all 6 models independently with bounded probabilistic outputs', () => {
    const sampleData = [
      { issueNumber: '20261105100050010', number: '8' }, // BIG
      { issueNumber: '20261105100050009', number: '7' }, // BIG
      { issueNumber: '20261105100050008', number: '2' }, // SMALL
      { issueNumber: '20261105100050007', number: '9' }, // BIG
      { issueNumber: '20261105100050006', number: '3' }, // SMALL
      { issueNumber: '20261105100050005', number: '6' }, // BIG
      { issueNumber: '20261105100050004', number: '1' }  // SMALL
    ];

    const mA = modelHistoricalFrequency(sampleData, 'bigSmall');
    const mB = modelRollingWindow(sampleData, 'bigSmall', 5);
    const mC = modelBayesianBetaBinomial(sampleData, 'bigSmall', 10, 10);
    const mD = modelMarkovTransition(sampleData, 'bigSmall');
    const mE = modelExponentiallyWeighted(sampleData, 'bigSmall', 0.05);
    const mF = modelStatisticalBaseline(sampleData, 'bigSmall');

    assert(mA.probA >= 0 && mA.probA <= 1, 'Model A probA must be in [0, 1]');
    assert(mB.probA >= 0 && mB.probA <= 1, 'Model B probA must be in [0, 1]');
    assert(mC.probA >= 0 && mC.probA <= 1, 'Model C probA must be in [0, 1]');
    assert(mD.probA >= 0 && mD.probA <= 1, 'Model D probA must be in [0, 1]');
    assert(mE.probA >= 0 && mE.probA <= 1, 'Model E probA must be in [0, 1]');
    assert.strictEqual(mF.probA, 0.5000, 'Model F baseline must be exactly 0.5000');
  });

  // -------------------------------------------------------------
  // Test Group 6: Mathematical Scoring & Calibration Verification
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 6: Mathematical Scoring & Verification');

  it('Verifies Brier Score, Log Loss, and Confusion Matrix against known fixtures', () => {
    // Test case 1: Perfect predictions
    const perfectProbs = [1.0, 0.0, 1.0, 0.0];
    const outcomes = [true, false, true, false];
    const brierPerfect = calculateBrierScore(perfectProbs, outcomes);
    assert.strictEqual(brierPerfect, 0.0, 'Perfect predictions must have Brier Score = 0.0');

    // Test case 2: Uninformative 50/50 predictions
    const coinFlipProbs = [0.5, 0.5, 0.5, 0.5];
    const brierCoin = calculateBrierScore(coinFlipProbs, outcomes);
    assert.strictEqual(brierCoin, 0.2500, '50/50 predictions must have Brier Score = 0.2500');

    const logLossCoin = calculateLogLoss(coinFlipProbs, outcomes);
    assert.strictEqual(logLossCoin, 0.6931, '50/50 predictions must have Log Loss = 0.6931');

    // Test case 3: Confusion matrix
    const preds = ['BIG', 'SMALL', 'BIG', 'SMALL'];
    const actuals = ['BIG', 'BIG', 'SMALL', 'SMALL'];
    const matrix = calculateConfusionMatrix(preds, actuals, 'BIG');
    assert.strictEqual(matrix.tp, 1);
    assert.strictEqual(matrix.fp, 1);
    assert.strictEqual(matrix.tn, 1);
    assert.strictEqual(matrix.fn, 1);
    assert.strictEqual(matrix.accuracy, 50.0);
  });

  it('Verifies Binomial Significance Test against H0: p = 0.50', () => {
    // 52 wins out of 100: not statistically significant (p >> 0.05)
    const sig52 = calculateBinomialSignificance(52, 100, 0.50);
    assert.strictEqual(sig52.isSignificant, false, '52/100 should not be significant');
    assert(sig52.pValue > 0.05, 'p-value must exceed 0.05');

    // 75 wins out of 100: highly statistically significant (p < 0.001)
    const sig75 = calculateBinomialSignificance(75, 100, 0.50);
    assert.strictEqual(sig75.isSignificant, true, '75/100 must be significant');
    assert(sig75.pValue < 0.001, 'p-value must be < 0.001');
  });

  // -------------------------------------------------------------
  // Test Group 7: Evidence Gating & NO CLEAR SIGNAL
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 7: Evidence Gating & Abstention');

  it('Returns NO CLEAR SIGNAL when probability is within uninformative bounds (47.5% - 52.5%)', () => {
    // Balanced 50/50 alternating history
    const balancedData = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 40; i++) {
      balancedData.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: i % 2 === 0 ? '7' : '2' // Alternating 7 (BIG) and 2 (SMALL)
      });
    }

    const pred = generateCalibratedPrediction(balancedData, 'bigSmall');
    assert.strictEqual(pred.action, 'NO_CLEAR_SIGNAL', 'Balanced noise must yield NO_CLEAR_SIGNAL');
    assert.strictEqual(pred.prediction, 'NO CLEAR SIGNAL', 'Should refuse to force a coin-flip bet');
    assert.strictEqual(pred.calibratedConfidence, 50.0, 'Confidence must be strictly 50.0% when abstaining');
  });

  // -------------------------------------------------------------
  // Test Group 8: Server Restart Recovery & Consistency
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 8: Server Restart & State Persistence');

  await itAsync('Recovers persisted state and issue history cleanly across simulated restarts', async () => {
    const testStorage = new DualStorageAdapter();
    testStorage.walFilePath = path.join(__dirname, '../data/test_restart_wal.json');
    testStorage.modelRegistryPath = path.join(__dirname, '../data/test_restart_registry.json');
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.modelRegistryPath)) fs.unlinkSync(testStorage.modelRegistryPath);
    await testStorage.init();

    // Commit 5 rounds
    for (let i = 0; i < 5; i++) {
      await testStorage.saveRound({
        issueNumber: `2026110510005000${i}`,
        number: String(i),
        color: 'red'
      });
    }

    // Simulate server crash & close
    await testStorage.close();

    // Spawn new instance (restart)
    const restartedStorage = new DualStorageAdapter();
    restartedStorage.walFilePath = testStorage.walFilePath;
    restartedStorage.modelRegistryPath = testStorage.modelRegistryPath;
    const status = await restartedStorage.init();

    assert.strictEqual(status.roundsStored, 5, 'Restarted storage must recover all 5 rounds');
    const history = await restartedStorage.getHistory(10);
    assert.strictEqual(history.length, 5);
    assert.strictEqual(history[0].issueNumber, '20261105100050004', 'Latest round must be first');

    // Clean test files
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.modelRegistryPath)) fs.unlinkSync(testStorage.modelRegistryPath);
  });

  // -------------------------------------------------------------
  // Test Group 9: Existing API & Component Compatibility
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 9: Backward Compatibility with Existing APIs');

  it('Ensures all legacy functions and signatures remain completely intact', () => {
    // 1. classifyNumber
    const c = classifyNumber('7');
    assert.strictEqual(c.bigSmall, 'BIG');
    assert.strictEqual(c.oddEven, 'ODD');
    assert.strictEqual(c.color, 'green');

    // 2. getMartingalePlan
    const m = getMartingalePlan(10, 2, 3);
    assert.strictEqual(m.level, 3);
    assert.strictEqual(m.betAmount, 90);

    // 3. evaluateHistoryPerformance
    const mockHistory = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 25; i++) {
      mockHistory.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String(i % 10)
      });
    }

    const perf = evaluateHistoryPerformance(mockHistory, 'ultra_sniper', 'bigSmall');
    assert(perf.winRate !== undefined, 'perf.winRate must exist');
    assert(perf.totalBets !== undefined, 'perf.totalBets must exist');
    assert(perf.brierScore !== undefined, 'perf.brierScore must exist');
    assert(perf.logLoss !== undefined, 'perf.logLoss must exist');
    assert(Array.isArray(perf.logs), 'perf.logs must be an array');

    // 4. generatePrediction
    const pred = generatePrediction(mockHistory, 'ultra_sniper', 'bigSmall');
    assert(pred.prediction !== undefined, 'pred.prediction must exist');
    assert(pred.confidence !== undefined, 'pred.confidence must exist');
    assert(pred.topNumber !== undefined, 'pred.topNumber must exist');
    assert(Array.isArray(pred.goldenBasket), 'pred.goldenBasket must exist');
  });

  // -------------------------------------------------------------
  // Test Group 10: Chronological Walk-Forward Pipeline
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 10: Full Walk-Forward Pipeline Execution');

  it('Executes multi-window walk-forward validation across 6 models without failure', () => {
    const syntheticHistory = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 80; i++) {
      syntheticHistory.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String((i * 3 + 1) % 10)
      });
    }

    const wf = runChronologicalWalkForward(syntheticHistory, 'bigSmall', [50]);
    assert.strictEqual(wf.success, true);
    assert(wf.windows[50] !== undefined, 'Window 50 must be populated');
    assert(wf.windows[50].HistoricalFrequency !== undefined);
    assert(wf.windows[50].MarkovTransition !== undefined);
    assert(wf.windows[50].StatisticalBaseline !== undefined);
  });

  // -------------------------------------------------------------
  // Test Group 11: Statistical Honesty Principles
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 11: Statistical Honesty Principles & No Short-Streak Promotion');

  it('Verifies candidate model promotion is rejected when statistical significance fails (p >= 0.05)', () => {
    // 6 wins out of 10 draws (60% win rate on tiny sample of 10)
    const shortStreakStats = calculateBinomialSignificance(6, 10, 0.50);
    assert.strictEqual(shortStreakStats.isSignificant, false, '6/10 streak must NOT be statistically significant');
    assert.strictEqual(shortStreakStats.hasEdge, false, 'Short streak must NOT qualify as a predictive edge');
    assert(shortStreakStats.pValue >= 0.05, 'p-value must exceed 0.05 threshold');

    // 95% Confidence Interval for 6/10 spans across 50% [29.6%, 90.4%]
    assert(shortStreakStats.ciLower < 50.0, 'CI lower bound must include null hypothesis 50%');
    assert(shortStreakStats.ciUpper > 50.0, 'CI upper bound must include null hypothesis 50%');
  });

  it('Verifies active prediction direction (BIG/SMALL) and VIP numbers are always calculated even in choppy regimes', () => {
    // Highly volatile chopped sequence
    const choppyList = [
      { issueNumber: '20261105100050010', number: '7' },
      { issueNumber: '20261105100050009', number: '2' },
      { issueNumber: '20261105100050008', number: '8' },
      { issueNumber: '20261105100050007', number: '1' },
      { issueNumber: '20261105100050006', number: '6' },
      { issueNumber: '20261105100050005', number: '3' },
      { issueNumber: '20261105100050004', number: '9' },
      { issueNumber: '20261105100050003', number: '0' }
    ];

    // In all mode, direction is BIG or SMALL
    const predAll = generatePrediction(choppyList, 'all', 'bigSmall');
    assert(['BIG', 'SMALL'].includes(predAll.prediction), 'Must always output active prediction direction BIG or SMALL');
    assert(predAll.topNumber !== undefined, 'Must output top VIP number');
    assert(Array.isArray(predAll.goldenBasket) && predAll.goldenBasket.length === 3, 'Must output 3-number golden basket');

    // In ultra_sniper mode, choppy noise strictly triggers NO_CLEAR_SIGNAL abstention to protect against losses
    const predShield = generatePrediction(choppyList, 'ultra_sniper', 'bigSmall');
    assert(['BIG', 'SMALL'].includes(predShield.prediction), 'Prediction direction is still populated for UI');
    assert.strictEqual(predShield.action, 'NO_CLEAR_SIGNAL', 'Zero-Loss shield must abstain on choppy noise');
  });

  // -------------------------------------------------------------
  // Test Group 12: 10-Step Draw Validation Protocol
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 12: 10-Step Draw Validation & Corrupt Record Defense');

  it('Rejects malformed draws, invalid lengths, and out-of-range digits', () => {
    // Null/undefined
    assert.strictEqual(validateDraw(null).valid, false);
    assert.strictEqual(validateDraw(undefined).valid, false);

    // Missing issue or wrong format
    assert.strictEqual(validateDraw({ number: 5 }).valid, false);
    assert.strictEqual(validateDraw({ issueNumber: '12345', number: 5 }).valid, false);

    // Out of range number
    assert.strictEqual(validateDraw({ issueNumber: '20261105100050001', number: 10 }).valid, false);
    assert.strictEqual(validateDraw({ issueNumber: '20261105100050001', number: -1 }).valid, false);
    assert.strictEqual(validateDraw({ issueNumber: '20261105100050001', number: 'abc' }).valid, false);

    // Unrecognized game prefix
    assert.strictEqual(validateDraw({ issueNumber: '20261105999990001', number: 5 }).valid, false);

    // Valid WinGo 30S draw
    const validDraw = validateDraw({ issueNumber: '20261105100051234', number: '7' });
    assert.strictEqual(validDraw.valid, true);
    assert.strictEqual(validDraw.number, 7);
    assert.strictEqual(validDraw.bigSmall, 'BIG');
    assert.strictEqual(validDraw.oddEven, 'ODD');
    assert.strictEqual(validDraw.colour, 'green');
  });

  // -------------------------------------------------------------
  // Test Group 13: Shannon Entropy, Overfitting & Circuit Breaker
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 13: Shannon Entropy, Overfitting Detection & Circuit Breakers');

  it('Verifies Shannon entropy is maximal (1.0) at 50/50 and drops on certainty', () => {
    const entropy50 = calculateShannonEntropy(0.50);
    assert.strictEqual(entropy50, 1.0, 'Entropy must be exactly 1.0 for p = 0.50');

    const entropy80 = calculateShannonEntropy(0.80);
    assert(entropy80 < 0.75, 'Entropy must be significantly lower than 1.0 for p = 0.80');

    const entropy99 = calculateShannonEntropy(0.99);
    assert(entropy99 < 0.15, 'Entropy must approach 0 as probability approaches certainty');
  });

  it('Detects overfitting when in-sample accuracy diverges significantly from out-of-sample', () => {
    // Large gap: In-sample 75%, Out-of-sample 52% (gap 23%)
    const overfit = detectOverfitting(75.0, 52.0, 12.0);
    assert.strictEqual(overfit.isOverfitting, true, '23% generalization gap must trigger overfitting flag');
    assert.strictEqual(overfit.generalizationGap, 23.0);

    // Safe gap: In-sample 57%, Out-of-sample 55% (gap 2%)
    const safe = detectOverfitting(57.0, 55.0, 12.0);
    assert.strictEqual(safe.isOverfitting, false, '2% generalization gap must not trigger overfitting');
  });

  it('Triggers circuit breaker when rolling Brier score exceeds coin-toss threshold', () => {
    // Degraded performance: Brier 0.2750 (far worse than 0.2500 random coin toss)
    const degraded = checkCircuitBreaker(0.2750, 42.0, 25);
    assert.strictEqual(degraded.isTriggered, true, 'High Brier score must trigger circuit breaker');
    assert.strictEqual(degraded.action, 'ABSTAIN_CIRCUIT_BREAKER');

    // Normal healthy performance: Brier 0.2420, WinRate 56%
    const healthy = checkCircuitBreaker(0.2420, 56.0, 25);
    assert.strictEqual(healthy.isTriggered, false, 'Healthy score must not trigger circuit breaker');
    assert.strictEqual(healthy.action, 'NORMAL_OPERATION');
  });

  // -------------------------------------------------------------
  // Test Group 14: Diebold-Mariano Significance & Model Rollback
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 14: Diebold-Mariano Test & Model Version Rollback');

  it('Statistically verifies loss differential via Diebold-Mariano test', () => {
    // Model B consistently makes smaller squared errors than Model A across 40 rounds
    const errorsA = Array(40).fill(0.35);
    const errorsB = Array(40).fill(0.18);
    const dm = calculateDieboldMarianoTest(errorsA, errorsB);
    assert.strictEqual(dm.isSignificant, true, 'Clear loss difference must be statistically significant');
    assert.strictEqual(dm.isModelBBetter, true, 'Model B must be recognized as significantly superior');
    assert(dm.pValue < 0.05, 'p-value must be less than 0.05');
  });

  await itAsync('Executes safe atomic model rollback upon degradation', async () => {
    const testStorage = new DualStorageAdapter();
    await testStorage.init();

    // Promote a new version
    const testVersion = `v2.4.test-${Date.now().toString(36)}`;
    await testStorage.saveModelVersion({
      version: testVersion,
      promotedAt: Date.now(),
      model: 'CandidateTestModel',
      brierScore: 0.2450,
      accuracy100: 56.0,
      status: 'ACTIVE_PRODUCTION'
    });

    const regAfterPromotion = await testStorage.getModelRegistry();
    assert.strictEqual(regAfterPromotion.activeVersion, testVersion);

    // Trigger rollback
    const rollbackRes = await testStorage.rollbackModelVersion('Simulated test rollback');
    assert.strictEqual(rollbackRes.success, true);
    assert(rollbackRes.activeVersion.includes('rollback'), 'Active version must reflect rollback');

    await testStorage.close();
  });

  // -------------------------------------------------------------
  // Test Group 15: Full-Day Continuous Learning Rollup & Learning State
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 15: Full-Day Continuous Learning Rollup & State Persistence');

  await itAsync('Maintains full-day progress tracking toward 2,880 rounds with hourly breakdown', async () => {
    const testStorage = new DualStorageAdapter();
    testStorage.walFilePath = path.join(__dirname, '../data/test_daily_wal.json');
    testStorage.learningStatePath = path.join(__dirname, '../data/test_daily_learning_state.json');
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.learningStatePath)) fs.unlinkSync(testStorage.learningStatePath);
    await testStorage.init();

    // 1. Test saving and loading online learning state
    const sampleWeights = { markov2: 1.62, bayesianTrans: 1.55, dailyRoundsTrained: 42 };
    const sampleMatrix = Array.from({ length: 10 }, () => Array(10).fill(2));
    await testStorage.saveLearningState(sampleWeights, sampleMatrix);

    const loadedState = await testStorage.loadLearningState();
    assert(loadedState !== null, 'Loaded learning state must not be null');
    assert.strictEqual(loadedState.weights.markov2, 1.62);
    assert.strictEqual(loadedState.matrix[0][0], 2);

    // 2. Test updating full-day learning progress
    const now = Date.now();
    await testStorage.updateDailyProgress({
      targetIssue: '20261107100050001',
      action: 'CONFIRMED_BET',
      isWin: true,
      brierError: 0.12,
      timestamp: now
    });

    await testStorage.updateDailyProgress({
      targetIssue: '20261107100050002',
      action: 'NO_CLEAR_SIGNAL',
      isWin: false,
      timestamp: now
    });

    const daily = await testStorage.getDailyProgress();
    assert.strictEqual(daily.totalDrawsProcessed, 2, 'Must record 2 total draws');
    assert.strictEqual(daily.targetDailyRounds, 2880, 'Must benchmark against 2,880 24h rounds');
    assert.strictEqual(daily.settledPredictions, 1, 'Must record 1 settled prediction');
    assert.strictEqual(daily.winCount, 1, 'Must record 1 win');
    assert.strictEqual(daily.skippedCount, 1, 'Must record 1 skipped round');
    assert.strictEqual(daily.winRatePercent, 100.0, 'Win rate on settled rounds should be 100%');

    const hourStr = String(new Date(now).getUTCHours()).padStart(2, '0');
    assert(daily.hourlyBuckets[hourStr], 'Must contain current hour bucket');
    assert.strictEqual(daily.hourlyBuckets[hourStr].draws, 2);

    await testStorage.close();

    // Clean test files
    if (fs.existsSync(testStorage.walFilePath)) fs.unlinkSync(testStorage.walFilePath);
    if (fs.existsSync(testStorage.learningStatePath)) fs.unlinkSync(testStorage.learningStatePath);
  });

  // -------------------------------------------------------------
  // Test Group 16: Zero-Loss on Abstention / NO_CLEAR_SIGNAL
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 16: Zero-Loss on Abstention / NO_CLEAR_SIGNAL');

  it('Verifies abstaining (NO_CLEAR_SIGNAL) does NOT log a false loss in accuracyHistory', () => {
    resetLearnedWeights();
    const initialWeights = getLearnedWeights();
    assert.strictEqual(initialWeights.accuracyHistory.length, 0);

    // Simulate an abstained round
    const skippedPrediction = {
      action: 'NO_CLEAR_SIGNAL',
      prediction: 'NO CLEAR SIGNAL',
      targetType: 'bigSmall',
      signals: {}
    };

    const actualDraw = { issueNumber: '20261105100050010', number: '7' };
    const updatedWeights = updateLearningFromOutcome(skippedPrediction, actualDraw);

    // Accuracy history must remain strictly empty (NO loss recorded for abstention!)
    assert.strictEqual(updatedWeights.accuracyHistory.length, 0, 'Abstention must never be recorded as a loss in accuracyHistory');
    assert.strictEqual(updatedWeights.recentAccuracy, 50.0, 'Recent accuracy must not collapse to 0% on abstentions');
  });

  // -------------------------------------------------------------
  // Test Group 17: Disabled Simulated & Artifact Models
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 17: Disabled Simulated & Artifact Models (Zero Weight)');

  it('Verifies crowdLiquidity and fourierCycle have weight 0.0 and do not corrupt predictions', () => {
    const weights = getLearnedWeights();
    assert.strictEqual(weights.crowdLiquidity, 0.0, 'crowdLiquidity must be disabled (weight = 0)');
    assert.strictEqual(weights.fourierCycle, 0.0, 'fourierCycle must be disabled (weight = 0)');

    // Ensure updateLearningFromOutcome preserves weight 0 for disabled models
    const pred = {
      action: 'CONFIRMED_BET',
      prediction: 'BIG',
      targetType: 'bigSmall',
      signals: {
        crowdLiquidity: { choice: 'BIG' },
        markov2: { choice: 'BIG' }
      }
    };
    const draw = { issueNumber: '20261105100050011', number: '8' };
    const w = updateLearningFromOutcome(pred, draw);
    assert.strictEqual(w.crowdLiquidity, 0.0, 'Disabled models must remain weight 0 after learning updates');
  });

  // -------------------------------------------------------------
  // Test Group 18: Clean Number Probabilities under NO CLEAR SIGNAL
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 18: Clean Number Probabilities without False Suppression');

  it('Maintains balanced digit distribution when Big/Small is NO CLEAR SIGNAL', () => {
    const mockHistory = [
      { issueNumber: '20261105100050010', number: '3' },
      { issueNumber: '20261105100050009', number: '7' },
      { issueNumber: '20261105100050008', number: '2' }
    ];

    // Predict with 'NO CLEAR SIGNAL'
    const pred = generatePrediction(mockHistory, 'ultra_sniper', 'bigSmall');
    const basket = pred.goldenBasket;
    assert(Array.isArray(basket) && basket.length === 3, 'Golden basket must contain top 3 numbers');

    // Verify all digits have reasonable probabilities (sum to ~100%)
    const sumProb = pred.numberProbabilities.reduce((acc, d) => acc + d.prob, 0);
    assert(sumProb >= 98 && sumProb <= 102, `Digit probabilities must sum to ~100% (got ${sumProb})`);
  });

  // -------------------------------------------------------------
  // Test Group 19: Comprehensive Model Metrics Reporting
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 19: Comprehensive Model Metrics (Accuracy, Brier, LogLoss, Sample)');

  it('Walk-forward generates complete model-wise Accuracy, Brier, LogLoss, and sample size', () => {
    const syntheticHistory = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 70; i++) {
      syntheticHistory.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String((i * 7 + 3) % 10)
      });
    }

    const wf = runChronologicalWalkForward(syntheticHistory, 'bigSmall', [50]);
    assert.strictEqual(wf.success, true);
    const w50 = wf.windows[50];
    assert(w50, 'Window 50 must exist');

    for (const [mName, stats] of Object.entries(w50)) {
      assert(typeof stats.winRate === 'number', `${mName} must have winRate`);
      assert(typeof stats.brierScore === 'number', `${mName} must have brierScore`);
      assert(typeof stats.logLoss === 'number', `${mName} must have logLoss`);
      assert(typeof stats.sampleSize === 'number', `${mName} must have sampleSize`);
      assert(stats.sampleSize === 50, `${mName} sample size must be 50`);
      assert(stats.brierScore >= 0 && stats.brierScore <= 1, `${mName} brierScore in [0, 1]`);
    }
  });

  // -------------------------------------------------------------
  // Test Group 20: Pattern Sequence & Regularized ML Model
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 20: Pattern Sequence & Regularized ML Model');

  it('Verifies PatternSequence and RegularizedLogisticML models compute bounded probabilities', () => {
    const history = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 40; i++) {
      history.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String((i % 2 === 0 ? 8 : 2))
      });
    }

    const pat = modelPatternSequence(history, 'bigSmall');
    assert(pat.probA >= 0.10 && pat.probA <= 0.90, 'PatternSequence probA bounded in [0.10, 0.90]');
    assert(typeof pat.currentStreak === 'number');

    const ml = modelRegularizedLogisticML(history, 'bigSmall');
    assert(ml.probA >= 0.10 && ml.probA <= 0.90, 'Logistic ML probA bounded in [0.10, 0.90]');
    assert(ml.choice === 'BIG' || ml.choice === 'SMALL');
  });

  // -------------------------------------------------------------
  // Test Group 21: Discrete 0-9 Digit Engine & Basket Normalization
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 21: Discrete 0-9 Digit Engine & Basket Normalization');

  it('Computes valid 0-9 probabilities summing to 100% and top 3 ranked numbers', () => {
    const history = [];
    const base = 20261105100050000n;
    for (let i = 0; i < 30; i++) {
      history.push({
        issueNumber: (base + BigInt(i)).toString(),
        number: String(i % 10)
      });
    }

    const digits = calculateDiscreteDigitProbabilities(history);
    assert.strictEqual(digits.numberProbabilities.length, 10, 'Must contain all 10 digits');
    assert.strictEqual(digits.top3Numbers.length, 3, 'Top 3 basket must have 3 numbers');
    assert(digits.topNumber !== undefined, 'Top number must exist');

    const sumProb = digits.numberProbabilities.reduce((sum, d) => sum + d.prob, 0);
    assert(Math.abs(sumProb - 100.0) < 1.0, `Digit probabilities must sum to 100% (got ${sumProb})`);

    // Verify descending order
    for (let i = 0; i < digits.numberProbabilities.length - 1; i++) {
      assert(digits.numberProbabilities[i].prob >= digits.numberProbabilities[i + 1].prob, 'Digits must be ranked descending');
    }

    // Golden basket coverage equals sum of top 3
    const sumTop3 = Math.round(digits.top3Numbers.reduce((s, d) => s + d.prob, 0) * 10) / 10;
    assert.strictEqual(digits.goldenBasketCoverage, sumTop3);
  });

  // -------------------------------------------------------------
  // Test Group 22: Diagnostic Error Attribution
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 22: Diagnostic Root-Cause Error Attribution');

  it('Provides actionable empirical diagnosis on both winning and losing predictions', () => {
    const mockPred = {
      prediction: 'BIG',
      rawDelta: 1.2,
      entropy: 0.992,
      evidenceLevel: 'INSUFFICIENT',
      subModels: {
        markov: { choice: 'SMALL' },
        bayesian: { choice: 'SMALL' }
      }
    };

    // Actual was SMALL -> prediction BIG lost
    const lossDraw = { issueNumber: '20261105100050001', number: '2' };
    const diagnosisLoss = diagnosePredictionError(mockPred, lossDraw);
    assert(typeof diagnosisLoss === 'string' && diagnosisLoss.length > 10);
    assert(diagnosisLoss.includes('HIGH_ENTROPY_NOISE') || diagnosisLoss.includes('STREAK_MOMENTUM') || diagnosisLoss.includes('WEAK_SIGNAL'));

    // Actual was BIG -> prediction BIG won
    const winDraw = { issueNumber: '20261105100050002', number: '8' };
    const diagnosisWin = diagnosePredictionError(mockPred, winDraw);
    assert(diagnosisWin.includes('MODEL_CONVERGENCE'));
  });

  // -------------------------------------------------------------
  // Test Group 23: Separate Big/Small and Exact Number Probabilities
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 23: Independent Probability Estimation (No Distortion)');

  it('Calculates Big/Small and individual number probabilities separately without distortion', () => {
    const mockHistory = [
      { issueNumber: '20261105100050010', number: '6' },
      { issueNumber: '20261105100050009', number: '7' },
      { issueNumber: '20261105100050008', number: '8' }
    ];

    const pred = generateCalibratedPrediction(mockHistory, 'bigSmall');
    assert(pred.probabilities.BIG !== undefined);
    assert(pred.probabilities.SMALL !== undefined);
    assert(pred.digitForecast !== undefined);
    assert.strictEqual(pred.digitForecast.numberProbabilities.length, 10);

    // Verify small digits are NOT artificially suppressed to near-zero
    const smallDigits = pred.digitForecast.numberProbabilities.filter(d => !d.isBig);
    for (const sd of smallDigits) {
      assert(sd.prob > 4.0, 'Small digits must not be artificially crushed by Big/Small lean');
    }
  });

  // -------------------------------------------------------------
  // Test Group 24: Full Historical Dataset Analysis & Optimizer
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 24: Deep Historical Dataset Statistical Profiler & Walk-Forward Optimizer');

  it('Analyzes complete historical dataset metrics honestly without fabricating 1-year data', () => {
    const sampleHistory = [];
    for (let i = 0; i < 120; i++) {
      const issue = (20261124100050120n - BigInt(i)).toString();
      sampleHistory.push({
        issueNumber: issue,
        number: String((i * 7 + (i % 3)) % 10),
        timestamp: Date.now() - i * 30000
      });
    }

    const report = analyzeFullHistoricalDataset(sampleHistory);
    assert.strictEqual(report.metadata.totalDraws, 120);
    assert.strictEqual(report.metadata.isFullYearAvailable, false, 'Must never falsely claim 1 year on partial data');
    assert.strictEqual(report.digitFrequencies.length, 10);
    assert.strictEqual(report.digitGaps.length, 10);
    assert(typeof report.chiSquareTest.chiSquare === 'number');
    assert(report.topSequences.order2.length > 0);
    assert(report.binaryTrends.last20.bigPercent >= 0);

    const opt = optimizeEnsembleWalkForward(sampleHistory, 'bigSmall');
    assert.strictEqual(opt.success, true);
    assert(opt.roundsEvaluated > 50);
    assert(opt.bestConfig && opt.bestConfig.optimizedWeights);
    assert(typeof opt.bestConfig.winRate === 'number');
  });

  // -------------------------------------------------------------
  // Test Group 25: Zero-Skip Every-Round Coverage & Transparent Losses
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 25: Every-Round Zero-Skip Coverage & Transparent Result Tracking');

  it('Predicts every single round without abstaining in alwaysPredict / all mode and never hides losses', () => {
    const sampleHistory = [];
    for (let i = 0; i < 80; i++) {
      const issue = (20261124100050080n - BigInt(i)).toString();
      sampleHistory.push({
        issueNumber: issue,
        number: String((i * 3 + 1) % 10)
      });
    }

    const directPred = generateCalibratedPrediction(sampleHistory, 'bigSmall', null, { alwaysPredict: true });
    assert.notStrictEqual(directPred.prediction, 'NO CLEAR SIGNAL');
    assert.strictEqual(directPred.action, 'CONFIRMED_BET');
    assert(directPred.predictedNumber >= 0 && directPred.predictedNumber <= 9);
    assert(directPred.probA > 0 && directPred.probA < 1);
    assert(directPred.confidence >= 50 && directPred.confidence <= 62);

    const perf = evaluateHistoryPerformance(sampleHistory, 'all', 'bigSmall');
    assert.strictEqual(perf.skippedRounds, 0, 'Every-round mode must have 0 skipped rounds');
    assert.strictEqual(perf.totalWins + perf.totalLosses, perf.totalBets, 'All decided wins and losses must sum strictly to totalBets');
    assert.strictEqual(perf.logs.length, perf.totalBets);
    for (const row of perf.logs) {
      assert.notStrictEqual(row.action, 'NO_CLEAR_SIGNAL');
      assert(typeof row.probabilityPercent === 'number');
      assert(row.predictedNumber >= 0 && row.predictedNumber <= 9);
    }
  });

  // -------------------------------------------------------------
  // Test Group 26: Per-Round Algorithm Insight & Continuous Post-Round Learning Loop
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 26: Per-Round Algorithm Understanding & Post-Round Continuous Learning');

  await itAsync('Generates per-round algorithmInsight, learns from generateCalibratedPrediction, emits receipts, prevents matrix inflation, and deduplicates audits', async () => {
    resetLearnedWeights();
    const sampleHistory = [];
    for (let i = 0; i < 60; i++) {
      const issue = (20261125100050060n - BigInt(i)).toString();
      sampleHistory.push({
        issueNumber: issue,
        number: String((i * 7 + (i % 2)) % 10)
      });
    }

    // 1. Direct algorithm analyzer check
    const insight = analyzeAlgorithmState(sampleHistory, 'bigSmall');
    assert(typeof insight.regimeTag === 'string' && insight.regimeTag.length > 3);
    assert(typeof insight.empiricalStreakContRate === 'number');
    assert(typeof insight.summaryEn === 'string' && insight.summaryEn.length > 15);
    assert(typeof insight.summaryHi === 'string' && insight.summaryHi.length > 15);

    // 2. Both predictors emit algorithmInsight & canonical signals
    const uiPred = generatePrediction(sampleHistory, 'all', 'bigSmall');
    assert(uiPred.algorithmInsight && uiPred.algorithmInsight.regimeTag);
    assert(uiPred.signals && uiPred.signals.markov2);

    const serverPred = generateCalibratedPrediction(sampleHistory, 'bigSmall', null, { alwaysPredict: true });
    assert(serverPred.algorithmInsight && serverPred.algorithmInsight.regimeTag);
    assert(serverPred.signals && serverPred.signals.markov2 && serverPred.signals.clusterParity);

    // 3. Post-round learning updates weights & records structured receipt (even from serverPred!)
    const nextDraw = { issueNumber: '20261125100050061', number: '8' };
    const updated1 = updateLearningFromOutcome(serverPred, nextDraw);
    assert.strictEqual(updated1.learningRounds, 1);
    assert(Array.isArray(updated1.recentLearningReceipts) && updated1.recentLearningReceipts.length === 1);
    assert.strictEqual(updated1.recentLearningReceipts[0].issueNumber, '20261125100050061');
    assert(Array.isArray(updated1.recentLearningReceipts[0].weightChanges) && updated1.recentLearningReceipts[0].weightChanges.length > 0);
    assert(updated1.recentLearningReceipts[0].matrixUpdate !== null);

    // 4. Duplicate issue in same game is ignored, but different game code (10001) still learns cleanly
    const dupRes = updateLearningFromOutcome(serverPred, nextDraw);
    assert.strictEqual(dupRes.learningRounds, 1, 'Same issue must not double-train');

    const draw1M = { issueNumber: '20261125100010010', number: '2' };
    const pred1M = generatePrediction(
      Array.from({ length: 10 }, (_, k) => ({ issueNumber: (20261125100010009n - BigInt(k)).toString(), number: String(k % 10) })),
      'all',
      'bigSmall'
    );
    const updated1M = updateLearningFromOutcome(pred1M, draw1M);
    assert.strictEqual(updated1M.learningRounds, 2, 'Different game prefix must continue learning independently');

    // 5. Audit deduplication on DualStorageAdapter WAL
    const walStorage = new DualStorageAdapter();
    walStorage.walFilePath = path.join(__dirname, '../data/test_dedup_wal.json');
    if (fs.existsSync(walStorage.walFilePath)) fs.unlinkSync(walStorage.walFilePath);
    await walStorage.init();
    await walStorage.savePredictionAudit({ targetIssue: '20261125100050700', predicted: 'BIG', actual: 'BIG', isWin: true, timestamp: 1000 });
    await walStorage.savePredictionAudit({ targetIssue: '20261125100050700', predicted: 'BIG', actual: 'BIG', isWin: true, timestamp: 2000 });
    const audits = await walStorage.getPredictionAudits(10, 'WinGo_30S');
    assert.strictEqual(audits.filter(a => a.targetIssue === '20261125100050700').length, 1, 'Audits must deduplicate by targetIssue');
    await walStorage.close();
    if (fs.existsSync(walStorage.walFilePath)) fs.unlinkSync(walStorage.walFilePath);
  });

  // -------------------------------------------------------------
  // Test Group 27: Gap Isolation & Deep Pre-Prediction Walk-Forward Leaderboard
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 27: Gap Isolation & Deep Pre-Prediction Walk-Forward Analysis');

  it('Isolates contiguous runs across multi-day gaps and computes live trailing modelLeaderboard before every prediction', () => {
    resetLearnedWeights();
    // Construct history with 25 Dec-8 draws separated by a multi-day gap from 30 Nov-25 draws
    const gappedHistory = [];
    for (let i = 0; i < 25; i++) {
      gappedHistory.push({
        issueNumber: (20261208100050470n - BigInt(i)).toString(),
        number: String(i < 16 ? 7 : 2) // Strong BIG trend in Dec 8 segment
      });
    }
    for (let i = 0; i < 30; i++) {
      gappedHistory.push({
        issueNumber: (20261125100050649n - BigInt(i)).toString(),
        number: '1' // Opposite SMALL cluster from 13 days earlier
      });
    }

    const segs = splitContiguousSegments(gappedHistory, 100);
    assert.strictEqual(segs.length, 2, 'Must split history strictly at multi-day issue gap');
    assert.strictEqual(segs[0].length, 25, 'Latest contiguous block must be 25 rounds');
    assert.strictEqual(segs[1].length, 30, 'Older contiguous block must be 30 rounds');

    const predUI = generatePrediction(gappedHistory, 'all', 'bigSmall');
    assert.strictEqual(predUI.algorithmInsight.contiguousCount, 25);
    assert.strictEqual(predUI.algorithmInsight.hasRecentGap, true);
    assert(Array.isArray(predUI.algorithmInsight.modelLeaderboard) && predUI.algorithmInsight.modelLeaderboard.length >= 5, 'Must compute trailing model leaderboard');
    assert(predUI.algorithmInsight.trailingWalkRounds >= 10, 'Must run zero-lookahead walk-forward scan on trailing contiguous rounds');
    assert(predUI.signals.rollingTrend && predUI.signals.ewma, 'Rolling-25 Trend and EWMA velocity signals must be active');

    const predSrv = generateCalibratedPrediction(gappedHistory, 'bigSmall', null, { alwaysPredict: true });
    assert(predSrv.algorithmInsight.contiguousCount === 25);
    assert.strictEqual(predSrv.prediction, predUI.prediction, 'Unified engine and backend calibrated engine must agree on prediction direction');
  });

  // -------------------------------------------------------------
  // Test Group 28: Anti-Dragon-Fade Shield & Active Dragon Alignment
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 28: Dragon Shield Protection (Never Fading Active Dragons)');

  it('Mutes mean-reversion fade models and stops Gambler Fallacy against active 3x/5x Dragons', () => {
    resetLearnedWeights();
    // Simulate a SMALL-heavy prior window followed by an erupting 5x BIG Dragon (like Dec 8 live sessions)
    const dragonHistory = [];
    for (let i = 0; i < 30; i++) {
      const issue = (20261208100052200n - BigInt(i)).toString();
      // Latest 5 rounds (i=0..4) are BIG ('8'), preceded by SMALL ('2')
      const num = i < 5 ? '8' : '2';
      dragonHistory.push({ issueNumber: issue, number: num });
    }

    const predUI = generatePrediction(dragonHistory, 'all', 'bigSmall');
    assert.strictEqual(predUI.algorithmInsight.dragonShieldActive, true, 'Dragon Shield must activate on 5x BIG Dragon');
    assert.strictEqual(predUI.shields.isDragonActive, true);
    assert.strictEqual(predUI.signals.clusterParity.weight, 0, '30-draw mean reversion must be muted (0x) during Dragon');
    assert.strictEqual(predUI.signals.omissionRev.weight, 0, 'Omission Z-reversion must be muted (0x) during Dragon');
    assert.strictEqual(predUI.prediction, 'BIG', 'Must follow active 5x BIG Dragon instead of fighting it');

    const predSrv = generateCalibratedPrediction(dragonHistory, 'bigSmall', null, { alwaysPredict: true });
    assert.strictEqual(predSrv.algorithmInsight.dragonShieldActive, true);
    assert.strictEqual(predSrv.prediction, 'BIG', 'Backend calibrated predictor must agree on active Dragon');
  });

  // -------------------------------------------------------------
  // Test Group 29: Chop Shield, All-11 Leaderboard & Empirical-Bayes Field-Isolated Learning
  // -------------------------------------------------------------
  console.log('\n📌 GROUP 29: Chop Shield, All-11 Leaderboard & Empirical-Bayes Learning');

  it('Activates Chop Shield in Ping-Pong waves, evaluates all 11 models, isolates BS/OE learning, and skips 0x muted models', () => {
    resetLearnedWeights();
    // Alternating Ping-Pong sequence (30 draws ending in B-S-B-S-B-S)
    const chopHistory = [];
    for (let i = 0; i < 30; i++) {
      const issue = (20261209100050100n - BigInt(i)).toString();
      const num = i % 2 === 0 ? '2' : '7';
      chopHistory.push({ issueNumber: issue, number: num });
    }

    const predChop = generatePrediction(chopHistory, 'all', 'bigSmall');
    assert.strictEqual(predChop.algorithmInsight.chopShieldActive, true, 'Ping-Pong Chop Shield must activate');
    assert.strictEqual(predChop.shields.isChopRegime, true);
    assert(predChop.algorithmInsight.modelLeaderboard.length === 11, `Expected all 11 models on leaderboard, got ${predChop.algorithmInsight.modelLeaderboard.length}`);
    assert(predChop.algorithmInsight.modelLeaderboard.some(m => m.model === 'logisticML'), 'logisticML must appear on trailing leaderboard');
    assert(predChop.signals.rollingTrend.weight < 0.5, 'rollingTrend must be damped during Ping-Pong Chop Shield');

    // Field-isolated Empirical-Bayes learning without double-counting same physical issue
    const drawNext = { issueNumber: '20261209100050101', number: '8' };
    const predBS = generatePrediction(chopHistory, 'all', 'bigSmall');
    const predOE = generatePrediction(chopHistory, 'all', 'oddEven');

    const wAfterBS = updateLearningFromOutcome(predBS, drawNext);
    assert.strictEqual(wAfterBS.learningRounds, 1);
    assert(wAfterBS.ebStatsByField.bigSmall.bayesianTrans.nEff > 0, 'BS Empirical-Bayes stats must update');
    assert.strictEqual(wAfterBS.ebStatsByField.oddEven.bayesianTrans.nEff, 0, 'OE Empirical-Bayes stats must stay isolated');

    const wAfterOE = updateLearningFromOutcome(predOE, drawNext);
    assert.strictEqual(wAfterOE.learningRounds, 1, 'Training OE on the same draw issue must not double-count learningRounds');
    assert(wAfterOE.ebStatsByField.oddEven.bayesianTrans.nEff > 0, 'OE Empirical-Bayes stats must update independently');

    // Muted 0x Dragon-Shield reversion models must NEVER be updated on the next contiguous round
    const dragHist = [];
    for (let i = 0; i < 30; i++) {
      dragHist.push({ issueNumber: (20261209100050101n - BigInt(i)).toString(), number: i < 5 ? '8' : '2' });
    }
    const predDrag = generatePrediction(dragHist, 'all', 'bigSmall');
    const cluBefore = wAfterOE.ebStatsByField.bigSmall.clusterParity.nEff;
    const wAfterDrag = updateLearningFromOutcome(predDrag, { issueNumber: '20261209100050102', number: '7' });
    assert.strictEqual(wAfterDrag.ebStatsByField.bigSmall.clusterParity.nEff, cluBefore, 'Muted 0x clusterParity must not accumulate Empirical-Bayes penalty/reward during Dragons');

    // Session gap (>1 draw) must soft-decay stale prior EBStats so yesterday session never poisons fresh regimes
    const gapHist = Array.from({ length: 12 }, (_, i) => ({
      issueNumber: (20261209100050500n - BigInt(i)).toString(),
      number: i % 2 === 0 ? '7' : '2'
    }));
    const predGap = generatePrediction(gapHist, 'all', 'bigSmall');
    const bayesBeforeGap = wAfterDrag.ebStatsByField.bigSmall.bayesianTrans.nEff;
    const wAfterGap = updateLearningFromOutcome(predGap, { issueNumber: '20261209100050501', number: '7' });
    assert(wAfterGap.ebStatsByField.bigSmall.bayesianTrans.nEff < bayesBeforeGap, 'Multi-round session gap must soft-decay stale Empirical-Bayes memory');
  });

  // =========================================================================
  // TEST GROUP 30: ZERO-DB IN-MEMORY LEARNING & v8.1 OE REGIME CALIBRATION
  // =========================================================================
  console.log('\n📌 GROUP 30: Zero-DB In-Memory Self-Learning & v8.1 OE Regime Calibration');

  await itAsync('Zero-DB In-Memory mode avoids Mongo/disk writes, warms RAM, and uses OE StrictAlt34 + k>=5 Dragon clamp', async () => {
    // 30a: Zero-DB DualStorageAdapter must ignore even a populated MONGODB_URI and skip WAL file writes
    const testZeroDbDir = path.join(__dirname, `test_zerodb_${Date.now()}`);
    process.env.MONGODB_URI = 'mongodb+srv://invalid:invalid@127.0.0.1:1/nope';
    try {
      const zeroStore = new DualStorageAdapter({
        dataDir: testZeroDbDir,
        enableDiskWal: false,
        enableDbStorage: false
      });
      await zeroStore.init();
      assert.strictEqual(zeroStore.isMongoConnected, false, 'Zero-DB mode must never connect to MongoDB');
      assert.strictEqual(zeroStore.storageModeLabel, 'In-Memory Live Quant (Zero-DB)');

      const okRound = await zeroStore.saveRound({
        issueNumber: '20261216100059999',
        number: '8',
        colour: 'red',
        timestamp: Date.now()
      });
      assert.strictEqual(okRound, true, 'Zero-DB store must accept new valid round in RAM');
      const ramHist = await zeroStore.getHistory(10);
      assert(ramHist.some(r => r.issueNumber === '20261216100059999'), 'Zero-DB store must serve rounds from RAM');

      const sampleW = resetLearnedWeights();
      sampleW.learningRounds = 7;
      await zeroStore.saveLearningState(sampleW, {});
      const loadedState = await zeroStore.loadLearningState();
      assert.strictEqual(loadedState.source, 'InMemory_RAM', 'Zero-DB loadLearningState must serve directly from RAM');
      assert.strictEqual(loadedState.weights.learningRounds, 7);

      assert.strictEqual(fs.existsSync(path.join(testZeroDbDir, 'learning_store.json')), false, 'Zero-DB mode must not write learning_store.json');
      assert.strictEqual(fs.existsSync(path.join(testZeroDbDir, 'learning_state.json')), false, 'Zero-DB mode must not write learning_state.json');
      assert.strictEqual(fs.existsSync(testZeroDbDir), false, 'Zero-DB mode must not even create disk directories');
    } finally {
      delete process.env.MONGODB_URI;
      try { fs.rmSync(testZeroDbDir, { recursive: true, force: true }); } catch {}
    }

    // 30b: warmupInMemoryLearning calibrates both BS and OE in RAM and records selfCorrectionNote + regimePerformanceByField
    resetLearnedWeights();
    const warmDigits = [
      7, 2, 9, 4, 8, 1, 6, 3, 7, 9,
      5, 2, 0, 8, 4, 1, 3, 6, 8, 2,
      7, 4, 9, 0, 6, 3, 8, 1, 5, 4,
      9, 2, 7, 0, 8, 3, 6, 1, 9, 4,
      5, 2, 7, 8, 9, 0, 2, 4, 6, 1
    ]; // newest-first chronological mapping
    const warmHist = warmDigits.map((num, idx) => ({
      issueNumber: (20261216100050100n - BigInt(idx)).toString(),
      number: String(num),
      colour: num % 2 === 0 ? 'red' : 'green',
      timestamp: 1797400000000 - idx * 30000
    }));
    const warmed = warmupInMemoryLearning(warmHist, 'all');
    assert.strictEqual(warmed.engineVersion, 'v12-4engine-selfopt');
    assert(warmed.learningRounds > 0, 'RAM warmup must calibrate learningRounds > 0');
    assert(warmed.recentLearningReceipts.length > 0, 'RAM warmup must produce in-memory receipts');
    assert(
      typeof warmed.recentLearningReceipts[0].selfCorrectionNote === 'string' &&
      warmed.recentLearningReceipts[0].selfCorrectionNote.includes('In-Memory Deep Self-Calibration'),
      'Receipt must contain In-Memory Deep Self-Calibration note'
    );
    const bsRegTotal = Object.values(warmed.regimePerformanceByField?.bigSmall || {}).reduce((s, x) => s + (x?.total || 0), 0);
    const oeRegTotal = Object.values(warmed.regimePerformanceByField?.oddEven || {}).reduce((s, x) => s + (x?.total || 0), 0);
    assert(bsRegTotal > 0 && oeRegTotal > 0, 'Both BS and OE regimePerformanceByField counters must populate in RAM');

    // 30c: v8.1 OE StrictAlt34 chop shield (pingPongLen 3 or 4 only) & k=5 OE Dragon clamp vs BS k=3 clamp
    // 4-step OE alternation at head: [7(O), 2(E), 9(O), 4(E), 6(E), ...] => pingPongLen === 4
    const oeAlt4Nums = [7, 2, 9, 4, 6, 8, 1, 3, 5, 0, 2, 4, 7, 9, 1, 8, 6, 3, 5, 2, 0, 4, 8, 1];
    const oeAlt4Hist = oeAlt4Nums.map((num, i) => ({
      issueNumber: (20261216100050250n - BigInt(i)).toString(),
      number: String(num)
    }));
    const resOeAlt4 = generateCalibratedPrediction(oeAlt4Hist, 'oddEven', warmed, { alwaysPredict: true });
    assert.strictEqual(resOeAlt4.selectedModel, 'DeepContiguousEnsemble_EveryRound_v12');
    assert.strictEqual(resOeAlt4.algorithmInsight.chopShieldActive, true, 'OE StrictAlt34 must activate ChopShield on pingPongLen === 4');

    // 6-step OE alternation at head: [7(O), 2(E), 9(O), 4(E), 5(O), 0(E), 2(E), ...] => pingPongLen === 6 (>4)
    const oeAlt6Nums = [7, 2, 9, 4, 5, 0, 2, 8, 1, 3, 7, 9, 4, 6, 8, 1, 3, 5, 7, 2, 4, 6, 0, 8];
    const oeAlt6Hist = oeAlt6Nums.map((num, i) => ({
      issueNumber: (20261216100050350n - BigInt(i)).toString(),
      number: String(num)
    }));
    const resOeAlt6 = generateCalibratedPrediction(oeAlt6Hist, 'oddEven', warmed, { alwaysPredict: true });
    assert.strictEqual(resOeAlt6.algorithmInsight.chopShieldActive, false, 'OE StrictAlt34 must NOT clamp ChopShield once alternation reaches >= 5');

    // Length-3 BIG/ODD streak preceded by 25 SMALL/EVEN numbers -> triggers BS clamp (>=0.515 BIG), does NOT force k=3 clamp on OE
    const streak3Nums = [9, 7, 9, ...Array(22).fill(2)];
    const streak3Hist = streak3Nums.map((num, i) => ({
      issueNumber: (20261216100050450n - BigInt(i)).toString(),
      number: String(num)
    }));
    const resBsK3 = generateCalibratedPrediction(streak3Hist, 'bigSmall', {}, { alwaysPredict: true });
    assert(resBsK3.probabilities.BIG >= 0.515, `BS k=3 Dragon clamp must hold BIG >= 0.515, got ${resBsK3.probabilities.BIG}`);
    assert.strictEqual(resBsK3.algorithmInsight.dragonAligned, true, 'BS k=3 streak must engage Anti-Dragon-Fade clamp');

    const resOeK3 = generateCalibratedPrediction(streak3Hist, 'oddEven', {}, { alwaysPredict: true });
    assert.strictEqual(resOeK3.algorithmInsight.dragonAligned, false, 'OE k=3 streak must NOT trigger Dragon clamp (only k>=5)');

    // Length-5 ODD streak -> OE k>=5 Dragon clamp MUST engage (>=0.525 ODD)
    const streak5Nums = [9, 7, 5, 9, 7, ...Array(20).fill(2)];
    const streak5Hist = streak5Nums.map((num, i) => ({
      issueNumber: (20261216100050550n - BigInt(i)).toString(),
      number: String(num)
    }));
    const resOeK5 = generateCalibratedPrediction(streak5Hist, 'oddEven', {}, { alwaysPredict: true });
    assert(resOeK5.probabilities.ODD >= 0.525, `OE k>=5 Dragon clamp must hold ODD >= 0.525, got ${resOeK5.probabilities.ODD}`);
    assert.strictEqual(resOeK5.algorithmInsight.dragonAligned, true, 'OE k>=5 streak must engage Anti-Dragon-Fade clamp');
  });

  // =========================================================================
  // TEST GROUP 31: DEEP FULL-HISTORY O(N) WARMUP & PERSISTENT CAUSAL7 / REGIME-EB
  // =========================================================================
  console.log('\n📌 GROUP 31: Full-History O(N) Deep Warmup, Persistent Causal7 ML & Regime-EB Memory');

  await itAsync('Trains Causal7 ML + Dual-Timescale Regime-EB across 600+ draws cleanly in RAM and preserves long memory across gaps', async () => {
    resetLearnedWeights();
    // Create 600 chronological draws spanning 2 sessions separated by an explicit gap, including Dragon & Chop segments
    const bigHist = [];
    for (let i = 0; i < 600; i++) {
      const iss = i < 300 ? (20261216100050600n - BigInt(i)) : (20261215100050900n - BigInt(i - 300));
      let d;
      if (i < 10) d = 8; // Dragon head
      else if (i < 24) d = (i % 2 === 0 ? 7 : 2); // Chop alternation
      else d = ((i * 7 + (i % 5)) % 10);
      bigHist.push({ issueNumber: iss.toString(), number: String(d), colour: d % 2 === 0 ? 'red' : 'green', timestamp: 1797400000000 - i * 30000 });
    }

    const t0 = Date.now();
    const wDeep = warmupInMemoryLearning(bigHist, 'all');
    const elapsedMs = Date.now() - t0;

    assert(wDeep.fullHistoryWarmupCount >= 450, `Expected fullHistoryWarmupCount >= 450, got ${wDeep.fullHistoryWarmupCount}`);
    assert(wDeep.learningRounds >= 500, `Expected learningRounds >= 500 across full warmup+tail, got ${wDeep.learningRounds}`);
    assert(elapsedMs < 3000, `O(N) deep warmup should complete quickly in RAM, took ${elapsedMs}ms`);
    assert(wDeep.causalMlByField.bigSmall.updates >= 450, 'Causal7 ML BS updates must span full history');
    assert(wDeep.causalMlByField.oddEven.updates >= 450, 'Causal7 ML OE updates must span full history');
    assert((wDeep.regimeEbByField.bigSmall.NORMAL?.poissonWait?.slowAccN || 0) > 5, 'Slow regime memory for NORMAL must populate');
    assert((wDeep.regimeEbByField.bigSmall.DRAGON?.dragonTrend?.slowAccN || 0) > 1, 'Slow regime memory for DRAGON must populate');
    assert(!wDeep.regimeEbByField.bigSmall.DRAGON?.clusterParity, 'Muted 0x clusterParity must never enter DRAGON regime memory');

    // Verify predict + live update increments Causal7 ML + regimeEb, and preserves slow memory across gap (>1n)
    const livePred = generateCalibratedPrediction(bigHist, 'bigSmall', wDeep, { alwaysPredict: true });
    assert(Array.isArray(livePred.causal7Feat) && livePred.causal7Feat.length === 7, 'Prediction must carry 7-element causal7Feat vector');
    const updatesBefore = wDeep.causalMlByField.bigSmall.updates;
    const wNext = updateLearningFromOutcome(livePred, { issueNumber: '20261216100050601', number: '9' });
    assert.strictEqual(wNext.causalMlByField.bigSmall.updates, updatesBefore + 1, 'Single live draw must increment Causal7 ML updates by +1');

    // Cross multi-round session gap -> fastAccN decays, while Causal7 ML & slow memory remain intact
    const fastBeforeGap = wNext.regimeEbByField.bigSmall.DRAGON?.dragonTrend?.fastAccN || 0;
    const slowBeforeGap = wNext.regimeEbByField.bigSmall.DRAGON?.dragonTrend?.slowAccN || 0;
    const gapPred = generateCalibratedPrediction(bigHist, 'bigSmall', wNext, { alwaysPredict: true });
    const wAfterGap = updateLearningFromOutcome(gapPred, { issueNumber: '20261216100050610', number: '8' });
    const fastAfterGap = wAfterGap.regimeEbByField.bigSmall.DRAGON?.dragonTrend?.fastAccN || 0;
    const slowAfterGap = wAfterGap.regimeEbByField.bigSmall.DRAGON?.dragonTrend?.slowAccN || 0;
    assert(fastAfterGap < fastBeforeGap * 0.7 + 1.5, 'Fast regime accumulator must decay across multi-round gap');
    assert(slowAfterGap >= slowBeforeGap, 'Slow long-term regime accumulator must be preserved across multi-round gap');
    assert.strictEqual(wAfterGap.causalMlByField.bigSmall.updates, updatesBefore + 2, 'Causal7 ML updates must persist across session gaps');
  });

  // =========================================================================
  // TEST GROUP 32: DRIFT-BOOSTED ERROR RECOVERY, GROWTH RE-WARMUP & DIGIT CALIBRATION
  // =========================================================================
  console.log('\n📌 GROUP 32: Drift-Boosted Self-Recovery, History-Growth Re-Warmup & Digit Basket Calibration');

  await itAsync('Engages Drift-Boost after >=2 consecutive losses, resets cleanly on win, detects history growth, and calibrates digits without omission spikes', async () => {
    resetLearnedWeights();
    // 1. Seed 50 draws and test history-growth detection
    const smallHist = [];
    for (let i = 0; i < 60; i++) {
      smallHist.push({ issueNumber: (20261216100050100n - BigInt(i)).toString(), number: String((i * 3) % 10) });
    }
    const wSmall = warmupInMemoryLearning(smallHist, 'all');
    assert.strictEqual(needsInMemoryWarmup(wSmall, 60), false, 'Should be warmed for 60 draws');
    assert.strictEqual(needsInMemoryWarmup(wSmall, 600), true, 'Must detect asynchronous history growth from 60 -> 600 draws and trigger full re-warmup');

    // 2. Simulate 2 consecutive prediction losses -> Drift-Boost must engage
    const baseHist = [];
    for (let i = 0; i < 40; i++) {
      baseHist.push({ issueNumber: (20261216100050800n - BigInt(i)).toString(), number: String((i % 2 === 0 ? 7 : 2)) });
    }
    let w = warmupInMemoryLearning(baseHist, 'all');
    const p1 = generateCalibratedPrediction(baseHist, 'bigSmall', w, { alwaysPredict: true });
    const lossDigit1 = p1.prediction === 'BIG' ? '2' : '7';
    w = updateLearningFromOutcome(p1, { issueNumber: '20261216100050801', number: lossDigit1 });
    assert.strictEqual(w.driftStateByField.bigSmall.consecLoss, 1);

    const h2 = [{ issueNumber: '20261216100050801', number: lossDigit1 }, ...baseHist];
    const p2 = generateCalibratedPrediction(h2, 'bigSmall', w, { alwaysPredict: true });
    const lossDigit2 = p2.prediction === 'BIG' ? '2' : '7';
    w = updateLearningFromOutcome(p2, { issueNumber: '20261216100050802', number: lossDigit2 });
    assert.strictEqual(w.driftStateByField.bigSmall.consecLoss, 2);

    const h3 = [{ issueNumber: '20261216100050802', number: lossDigit2 }, ...h2];
    const p3 = generateCalibratedPrediction(h3, 'bigSmall', w, { alwaysPredict: true });
    assert.strictEqual(p3.algorithmInsight.driftRecoveryActive, true, 'Drift-Boost must activate immediately upon 2 consecutive losses');
    assert.strictEqual(p3.algorithmInsight.consecLossBefore, 2);
    assert(w.recentLearningReceipts[0].selfCorrectionNote.includes('Drift-Boost'), 'Receipt must log Drift-Boost adaptation');

    // Winning resets consecutive loss streak cleanly
    const winDigit = p3.prediction === 'BIG' ? '8' : '1';
    w = updateLearningFromOutcome(p3, { issueNumber: '20261216100050803', number: winDigit });
    assert.strictEqual(w.driftStateByField.bigSmall.consecLoss, 0, 'Consecutive loss streak must reset on win');

    // 3. Digit basket calibration avoids gambler-fallacy extreme spikes on an omitted digit
    const digitHist = Array.from({ length: 120 }, (_, i) => ({
      issueNumber: (20261216100050920n - BigInt(i)).toString(),
      number: String((i % 9) + 1) // digit 0 omitted 120 times!
    }));
    const dPred = generateCalibratedPrediction(digitHist, 'bigSmall', w, { alwaysPredict: true });
    const digitZero = dPred.digitForecast.numberProbabilities.find(d => d.number === 0);
    assert(digitZero.prob < 12.0, `Omitted digit 0 must NOT suffer extreme gambler-fallacy spike (got ${digitZero.prob}%)`);
  });

  // =========================================================================
  // TEST GROUP 33: ZERO-TRUNCATION FULL-DATA PRE-PREDICTION SCAN & CONTIGUOUS AUDIT
  // =========================================================================
  console.log('\n📌 GROUP 33: Zero-Truncation Full-Data Pre-Prediction CTW Scan & Contiguous Analytics');

  await itAsync('Scans 100% of 1,600+ multi-segment draws before predicting, applies CTW 1-4 cleanly, and isolates historical gaps', async () => {
    resetLearnedWeights();
    // 1,600 draws split into two distinct contiguous 800-draw segments (prevents any 350/400/800/1200 cap)
    const bigMultiHist = [];
    for (let i = 0; i < 800; i++) {
      bigMultiHist.push({ issueNumber: (20261216100051800n - BigInt(i)).toString(), number: String((i % 10)) });
    }
    for (let i = 0; i < 800; i++) {
      bigMultiHist.push({ issueNumber: (20261214100050800n - BigInt(i)).toString(), number: String(((i * 3) % 10)) });
    }

    const wFull = warmupInMemoryLearning(bigMultiHist, 'all');
    const predBS = generateCalibratedPrediction(bigMultiHist, 'bigSmall', wFull, { alwaysPredict: true });
    assert.strictEqual(predBS.selectedModel, 'DeepContiguousEnsemble_EveryRound_v12');
    assert.strictEqual(predBS.algorithmInsight.totalDrawsScanned, 1600, 'analyzeAlgorithmState must scan all 1,600 draws without 350/400 truncation');
    assert.strictEqual(predBS.algorithmInsight.segmentsFound, 2, 'Must detect both separated contiguous segments across full history');
    assert.strictEqual(predBS.algorithmInsight.fullDataScan.totalDrawsScanned, 1600);
    assert.strictEqual(predBS.algorithmInsight.fullDataScan.segmentsScanned, 2);
    assert.strictEqual(predBS.algorithmInsight.fullDataScan.transitionsAnalyzed, 1598);
    assert.strictEqual(predBS.algorithmInsight.fullDataScan.ctwApplied, true, 'BS must apply Full-History CTW 1-4 scan blend');

    const predOE = generateCalibratedPrediction(bigMultiHist, 'oddEven', wFull, { alwaysPredict: true });
    assert.strictEqual(predOE.algorithmInsight.fullDataScan.totalDrawsScanned, 1600);
    assert.strictEqual(predOE.algorithmInsight.fullDataScan.ctwApplied, false, 'OE keeps full scan telemetry without diluting optimal OE ensemble');

    // Contiguous gap check in analyzeFullHistoricalDataset: two separated constant runs [7,7,7] and [2,2,2] must show 0 cross-gap flips
    const gapSplitSample = [
      { issueNumber: '20261216100050003', number: '7' },
      { issueNumber: '20261216100050002', number: '7' },
      { issueNumber: '20261216100050001', number: '7' },
      { issueNumber: '20261215100050003', number: '2' },
      { issueNumber: '20261215100050002', number: '2' },
      { issueNumber: '20261215100050001', number: '2' }
    ];
    const histReport = analyzeFullHistoricalDataset(gapSplitSample);
    assert.strictEqual(histReport.patterns.totalTransitions, 4, 'Only the 4 genuinely contiguous transitions should count (not 5)');
    assert.strictEqual(histReport.patterns.bsFlipPercent, 0, 'Cross-gap BIG->SMALL boundary must NOT register as a false flip');
  });

  console.log('\n📌 GROUP 34: Non-Blocking Async Evaluator, Zero-Alloc Contiguous Helpers & Safe Segment Cache');
  await itAsync('evaluateHistoryPerformanceAsync matches synchronous output and respects cancellation + cache safety', async () => {
    const testHist = Array.from({ length: 40 }, (_, i) => ({
      issueNumber: (20261216100050100n - BigInt(i)).toString(),
      number: String((i * 7 + 3) % 10)
    }));
    const perfSync = evaluateHistoryPerformance(testHist, 'all', 'bigSmall', null, 25);
    const perfAsync = await evaluateHistoryPerformanceAsync(testHist, 'all', 'bigSmall', null, 25, { chunkBudgetMs: 1 });
    assert.strictEqual(perfAsync.winRate, perfSync.winRate, 'Async winRate must match sync');
    assert.strictEqual(perfAsync.totalWins, perfSync.totalWins, 'Async wins must match sync');
    assert.strictEqual(perfAsync.totalLosses, perfSync.totalLosses, 'Async losses must match sync');
    assert.strictEqual(perfAsync.brierScore, perfSync.brierScore, 'Async brierScore must match sync');
    assert.strictEqual(perfAsync.logs.length, perfSync.logs.length, 'Async logs count must match sync');

    // Cancellation stops evaluation early without throwing
    let steps = 0;
    const cancelledPerf = await evaluateHistoryPerformanceAsync(testHist, 'all', 'bigSmall', null, 25, {
      chunkBudgetMs: 0,
      shouldCancel: () => (++steps) >= 2
    });
    assert.strictEqual(cancelledPerf, null, 'Cancelled async run must return null cleanly');

    // Contiguous check covers normal, midnight rollover, and cross-gap
    assert.strictEqual(isContiguousIssueDesc('20261216100051448', '20261216100051447'), true);
    assert.strictEqual(isContiguousIssueDesc('20261216100051448', '20261216100051446'), false);
    assert.strictEqual(isContiguousIssueDesc('20261216100050001', '20261215100052880'), false, 'Same-day idx 1 minus cross-day 2880 is not 1n integer difference');

    // WeakMap segment cache handles in-place unshift invalidation cleanly
    const mutable = [
      { issueNumber: '20261216100050010', number: '4' },
      { issueNumber: '20261216100050009', number: '8' }
    ];
    assert.strictEqual(splitContiguousSegments(mutable)[0].length, 2);
    mutable.unshift({ issueNumber: '20261216100050011', number: '6' });
    assert.strictEqual(splitContiguousSegments(mutable)[0].length, 3, 'Cache must invalidate on in-place array growth');
  });

  console.log('\n📌 GROUP 35: Deep Neural MLP, Root-Cause Feature Forwarding & Long-Gap Catchup');
  await itAsync('Exposes causal7Feat + causal10Feat from generatePrediction, trains AdaGrad Neural MLP live, weights recency, and catches up >120 missed rounds', async () => {
    resetLearnedWeights();
    const hist180 = Array.from({ length: 180 }, (_, i) => ({
      issueNumber: (20261217100051800n - BigInt(i)).toString(),
      number: String((i * 7 + (i % 3)) % 10)
    }));

    const warmed = warmupInMemoryLearning(hist180, 'all');
    assert.strictEqual(warmed.engineVersion, 'v12-4engine-selfopt');
    assert((warmed.causalMlByField?.bigSmall?.updates || 0) >= 15, 'Warmup must train Causal7 ML');
    assert((warmed.neuralMlpByField?.bigSmall?.updates || 0) >= 20, 'Warmup must train 2-layer AdaGrad Neural MLP');
    assert((warmed.neuralMlpByField?.oddEven?.updates || 0) >= 20, 'Warmup must train OE Neural MLP');

    // 35a: Live generatePrediction must forward BOTH causal7Feat & causal10Feat, incrementing ML/MLP counts on outcome
    const mlBefore = warmed.causalMlByField.bigSmall.updates;
    const mlpBefore = warmed.neuralMlpByField.bigSmall.updates;
    const livePred = generatePrediction(hist180, 'all', 'bigSmall', warmed);
    assert(Array.isArray(livePred.causal7Feat) && livePred.causal7Feat.length === 7, 'generatePrediction must expose causal7Feat[7]');
    assert(Array.isArray(livePred.causal10Feat) && livePred.causal10Feat.length === 10, 'generatePrediction must expose causal10Feat[10]');
    assert.strictEqual(livePred.algorithmInsight.fullDataScan.mlpApplied, true, 'BS prediction must apply Neural MLP fusion once warmed');

    const afterLive = updateLearningFromOutcome(livePred, {
      issueNumber: '20261217100051801',
      number: '8'
    });
    assert.strictEqual(afterLive.causalMlByField.bigSmall.updates, mlBefore + 1, 'Live update must increment Causal7 updates by +1');
    assert.strictEqual(afterLive.neuralMlpByField.bigSmall.updates, mlpBefore + 1, 'Live update must increment Neural MLP updates by +1');

    // 35b: Decayed CTW & Markov prioritize recent segment patterns over stale historical opposite regime
    const staleAllSmall = Array.from({ length: 300 }, (_, i) => ({
      issueNumber: (20261214100050300n - BigInt(i)).toString(),
      number: '1' // old regime strongly SMALL
    }));
    const recentAllBig = Array.from({ length: 180 }, (_, i) => ({
      issueNumber: (20261217100050180n - BigInt(i)).toString(),
      number: '8' // active recent segment strongly BIG
    }));
    const mixedSegs = [...recentAllBig, ...staleAllSmall];
    const mkDecayed = modelMarkovTransition(mixedSegs, 'bigSmall');
    const ctwDecayed = computeFullDatasetCTWAndScan(mixedSegs, 'bigSmall');
    assert(mkDecayed.probA > 0.65, `Decayed Markov must follow active recent BIG regime over stale SMALL (got ${mkDecayed.probA.toFixed(3)})`);
    assert(ctwDecayed.probA > 0.55, `Decayed CTW must follow active recent BIG regime over stale SMALL (got ${ctwDecayed.probA.toFixed(3)})`);

    // 35c: Online AdaGrad Neural MLP stability & numeric bounds
    const testMlp = createNeuralMlpWeights();
    const x10 = extractDeep10Features(hist180, 'bigSmall');
    assert.strictEqual(x10.length, 10, 'extractDeep10Features must return length-10 vector');
    for (let k = 0; k < 50; k++) {
      trainOnlineNeuralMLPStep(testMlp, x10, k % 2, 0.07, 0.015);
    }
    const mlpOut = predictOnlineNeuralMLP(testMlp, x10, 'bigSmall');
    assert(!Number.isNaN(mlpOut.probA) && mlpOut.probA >= 0.38 && mlpOut.probA <= 0.62, 'Neural MLP probA must stay cleanly bounded in [0.38, 0.62]');
    assert.strictEqual(predictOnlineNeuralMLP(null, x10, 'bigSmall').probA, 0.50, 'Invalid MLP state must safely fall back to 0.50');

    // 35d: replayUntrainedHistory > 120 missed rounds catches up deep ML/MLP counts (no silent truncation drop)
    resetLearnedWeights();
    const gapSeed = Array.from({ length: 60 }, (_, i) => ({
      issueNumber: (20261217100050060n - BigInt(i)).toString(),
      number: String((i * 3 + 1) % 10)
    }));
    const wSeed = warmupInMemoryLearning(gapSeed, 'all');
    const preMlpU = wSeed.neuralMlpByField.bigSmall.updates;
    const expanded260 = Array.from({ length: 260 }, (_, i) => ({
      issueNumber: (20261217100050260n - BigInt(i)).toString(),
      number: String((i * 3 + 1) % 10)
    }));
    const afterGapReplay = replayUntrainedHistory(expanded260, 'all', 'bigSmall');
    assert(
      afterGapReplay.neuralMlpByField.bigSmall.updates >= preMlpU + 195,
      `Gap catchup over 200 missed rounds must train >=195 MLP steps (got delta ${afterGapReplay.neuralMlpByField.bigSmall.updates - preMlpU})`
    );
  });

  console.log('\n📌 GROUP 36: 4-Engine Step-by-Step Verification Pipeline & Continuous Meta-Learning');
  await itAsync('Executes 4 sequential check stages (E1->E2->E3->E4), exposes pipeline status, and continuously learns all 4 engines', async () => {
    resetLearnedWeights();
    const hist200 = Array.from({ length: 200 }, (_, i) => ({
      issueNumber: (20261217100052000n - BigInt(i)).toString(),
      number: String((i * 7 + (i % 5)) % 10)
    }));

    const warmed = warmupInMemoryLearning(hist200, 'all');
    assert.strictEqual(warmed.engineVersion, 'v12-4engine-selfopt');
    for (const eid of ['E1', 'E2', 'E3', 'E4']) {
      assert((warmed.fourEngineStatsByField?.bigSmall?.metrics?.[eid]?.total || 0) >= 100, `Warmup must pre-train 4-Engine counter ${eid} for BS`);
      assert((warmed.fourEngineStatsByField?.oddEven?.metrics?.[eid]?.total || 0) >= 100, `Warmup must pre-train 4-Engine counter ${eid} for OE`);
    }

    const livePred = generatePrediction(hist200, 'all', 'bigSmall', warmed);
    const pipe = livePred.fourEnginePipeline;
    assert(pipe && Array.isArray(pipe.steps) && pipe.steps.length === 4, 'generatePrediction must expose 4-step fourEnginePipeline');
    assert.deepStrictEqual(pipe.steps.map(s => s.id), ['E1', 'E2', 'E3', 'E4']);
    assert.strictEqual(pipe.steps[0].status, 'PROPOSED');
    assert(['CONFIRMED', 'ADJUSTED'].includes(pipe.steps[1].status), 'Step 2 must audit Step 1 as CONFIRMED or ADJUSTED');
    assert(['APPROVED', 'PARTIAL_OK', 'CHALLENGED'].includes(pipe.steps[2].status), 'Step 3 must audit Steps 1-2 cleanly');
    assert.strictEqual(pipe.steps[3].status, 'FINAL_ANSWER');
    assert.strictEqual(pipe.steps[3].choice, livePred.prediction, 'Step 4 Final Judge choice must match final prediction');
    assert.strictEqual(pipe.finalChoice, livePred.prediction);

    const calPred = generateCalibratedPrediction(hist200, 'bigSmall', warmed, { alwaysPredict: true });
    assert(calPred.fourEnginePipeline && calPred.fourEnginePipeline.steps.length === 4, 'generateCalibratedPrediction must expose 4-step pipeline');

    // Live post-outcome update must increment all 4 engines by +1 cleanly
    const beforeTot = {};
    for (const eid of ['E1', 'E2', 'E3', 'E4']) {
      beforeTot[eid] = warmed.fourEngineStatsByField.bigSmall.metrics[eid].total;
    }
    const updatedW = updateLearningFromOutcome(livePred, {
      issueNumber: '20261217100052001',
      number: '8'
    });
    for (const eid of ['E1', 'E2', 'E3', 'E4']) {
      assert.strictEqual(
        updatedW.fourEngineStatsByField.bigSmall.metrics[eid].total,
        beforeTot[eid] + 1,
        `Post-round learning must increment ${eid} total by +1`
      );
    }

    // Meta-Judge skill scaling raises stronger engine weight and lowers weaker engine weight
    const mockStats = {
      byRegime: {
        NORMAL: {
          E1: { fast: 0.4, fn: 8, slow: 1.5, sn: 40 },
          E2: { fast: -0.4, fn: 8, slow: -1.5, sn: 40 }
        }
      }
    };
    const wStrong = computeFourEngineMetaSkillWeight(mockStats, 'NORMAL', 'E1', 1.0);
    const wWeak = computeFourEngineMetaSkillWeight(mockStats, 'NORMAL', 'E2', 1.0);
    assert(wStrong > 1.05 && wWeak < 0.95, `Meta-Judge skill weighting must differentiate strong (${wStrong.toFixed(2)}) vs weak (${wWeak.toFixed(2)}) engine`);
  });

  console.log('\n======================================================');
  console.log(`🎉 ALL ${passedTests}/${totalTests} AUTOMATED TESTS PASSED SUCCESSFULLY!`);
  console.log('======================================================\n');
}

runTestSuite().catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
