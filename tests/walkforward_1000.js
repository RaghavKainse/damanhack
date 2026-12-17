import { generatePrediction, classifyNumber } from '../src/utils/engine.js';

console.log('======================================================');
console.log('🔬 RUNNING A SEEDED SYNTHETIC WALK-FORWARD SMOKE TEST');
console.log('======================================================\n');

// Synthetic uniform digits, using a fixed seed for repeatability.
function create1000DrawDataset() {
  const startIssue = 20261124100050001n;
  let state = 0x1a2b3c4d;
  return Array.from({ length: 1050 }, (_, i) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return {
      issueNumber: (startIssue + BigInt(i)).toString(),
      number: String(Math.floor((state / 2 ** 32) * 10))
    };
  });
}

const fullDataset = create1000DrawDataset();
console.log(`Generated benchmark dataset of ${fullDataset.length} synthetic draws (not evidence of real-world accuracy).`);

// 2. Execute Walk-Forward Evaluation across 1,000 rounds
let evaluatedRounds = 0;
let winsAll = 0;
let lossesAll = 0;
let brierSum = 0;
let goldenBasketHits = 0;
let exactTopNumberHits = 0;
let bsMismatchCount = 0;
let maxLatencyMs = 0;
let totalLatencyMs = 0;

const startTime = Date.now();

for (let t = 50; t < fullDataset.length; t++) {
  // Strictly past slice (newest at [0])
  const pastSlice = [...fullDataset.slice(0, t)].reverse();
  const nextActualDraw = fullDataset[t];
  const actualClass = classifyNumber(nextActualDraw.number);

  const t0 = performance.now();
  const pred = generatePrediction(pastSlice, 'all', 'bigSmall');
  const t1 = performance.now();

  const elapsed = t1 - t0;
  totalLatencyMs += elapsed;
  if (elapsed > maxLatencyMs) maxLatencyMs = elapsed;

  const actualBS = actualClass.bigSmall;
  const isWin = pred.prediction === actualBS;

  if (isWin) winsAll++;
  else lossesAll++;

  // Golden basket hit
  const basket = (pred.goldenBasket || []).map(b => b.number);
  if (basket.includes(actualClass.number)) {
    goldenBasketHits++;
  }

  // Exact VIP number hit
  if (pred.topNumber?.number === actualClass.number) {
    exactTopNumberHits++;
  }

  // Mismatch verification: VIP number must never contradict Big/Small
  const topNum = pred.topNumber?.number;
  if (topNum !== undefined && !isNaN(topNum)) {
    const isTopNumBig = topNum >= 5;
    const isPredBig = pred.prediction === 'BIG';
    if (isTopNumBig !== isPredBig) {
      bsMismatchCount++;
    }
  }

  // Brier score calculation
  if (!Number.isFinite(pred.confidence) || pred.confidence < 0 || pred.confidence > 100) {
    throw new Error(`Invalid probability on synthetic round ${t}`);
  }
  const probBig = pred.prediction === 'BIG' ? (pred.confidence / 100) : (1 - pred.confidence / 100);
  const actualBinary = actualBS === 'BIG' ? 1.0 : 0.0;
  brierSum += Math.pow(probBig - actualBinary, 2);

  evaluatedRounds++;
}

const totalWallTimeMs = Date.now() - startTime;
const avgLatencyMs = (totalLatencyMs / evaluatedRounds).toFixed(2);
const winRate = ((winsAll / evaluatedRounds) * 100).toFixed(1);
const meanBrier = (brierSum / evaluatedRounds).toFixed(4);
const basketPct = ((goldenBasketHits / evaluatedRounds) * 100).toFixed(1);
const topNumPct = ((exactTopNumberHits / evaluatedRounds) * 100).toFixed(1);

console.log('\n--- 1,000-ROUND CONTINUOUS WALK-FORWARD RESULTS ---');
console.log(`Evaluated Rounds:         ${evaluatedRounds}`);
console.log(`Big/Small accuracy:      ${winRate}% (${winsAll} Wins / ${lossesAll} Losses)`);
console.log(`Basket coverage:       ${goldenBasketHits}/${evaluatedRounds} (${basketPct}% coverage)`);
console.log(`Exact digit hits:    ${exactTopNumberHits}/${evaluatedRounds} (${topNumPct}% strike rate)`);
console.log(`Big/Small vs VIP Mismatch:${bsMismatchCount} (0% contradiction)`);
console.log(`Mean Brier Score:         ${meanBrier} (uniform reference: 0.2500)`);
console.log(`Average Latency per Round:${avgLatencyMs} ms`);
console.log(`Max Latency per Round:    ${maxLatencyMs.toFixed(2)} ms`);
console.log(`Total Backtest Time:      ${totalWallTimeMs} ms`);

// Assertions
if (evaluatedRounds < 1000) {
  console.error(`❌ FAIL: Evaluated fewer than 1,000 rounds (${evaluatedRounds})`);
  process.exit(1);
}
if (bsMismatchCount > 0) {
  console.error(`❌ FAIL: Detected ${bsMismatchCount} VIP Number vs Big/Small contradictions!`);
  process.exit(1);
}
console.log('\n✅ Synthetic walk-forward smoke checks passed. These are not proof of predictive accuracy.');
