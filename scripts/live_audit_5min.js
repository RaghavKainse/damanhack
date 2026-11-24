import { fetchLiveHistory, fetchGameState, fetchFullDayServerHistory } from '../src/utils/api.js';
import { generatePrediction, classifyNumber, updateLearningFromOutcome, getLearnedWeights, saveLearnedWeights } from '../src/utils/engine.js';
import { diagnosePredictionError } from '../src/utils/statisticalEngine.js';

console.log('===========================================================');
console.log('🔴 LIVE IN-FLIGHT 5-MINUTE AUDIT (10 CONSECUTIVE ROUNDS)');
console.log('===========================================================');
console.log('Target: WinGo 30S | Official AR-Lottery / Daman API');
console.log('Auditing real-time predictions against actual server draws...\n');

const TOTAL_ROUNDS = 10;
const results = [];
let accumulatedHistory = [];

async function initHistory() {
  const deepRes = await fetchFullDayServerHistory(500);
  if (deepRes.success && deepRes.list.length > 0) {
    accumulatedHistory = [...deepRes.list];
  }
  const liveRes = await fetchLiveHistory('WinGo_30S');
  if (liveRes.success && liveRes.list.length > 0) {
    const seen = new Set(accumulatedHistory.map(x => x.issueNumber));
    for (const item of liveRes.list) {
      if (!seen.has(item.issueNumber)) {
        accumulatedHistory.unshift(item);
        seen.add(item.issueNumber);
      }
    }
  }
  // Sort descending: newest first
  accumulatedHistory.sort((a, b) => {
    try {
      const aBig = BigInt(a.issueNumber);
      const bBig = BigInt(b.issueNumber);
      return aBig > bBig ? -1 : (aBig < bBig ? 1 : 0);
    } catch {
      return b.issueNumber.localeCompare(a.issueNumber);
    }
  });
  console.log(`Initialized historical context with ${accumulatedHistory.length} verified past rounds.`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForResult(targetIssue, maxWaitMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const live = await fetchLiveHistory('WinGo_30S');
    if (live.success && live.list.length > 0) {
      const found = live.list.find(x => String(x.issueNumber) === String(targetIssue));
      if (found) return found;
      // Also check if latest issue is already greater than targetIssue
      try {
        const topIssue = BigInt(live.list[0].issueNumber);
        if (topIssue >= BigInt(targetIssue)) {
          const matched = live.list.find(x => String(x.issueNumber) === String(targetIssue));
          if (matched) return matched;
        }
      } catch {}
    }
    await sleep(1500);
  }
  return null;
}

async function runLiveAudit() {
  await initHistory();

  for (let roundIdx = 1; roundIdx <= TOTAL_ROUNDS; roundIdx++) {
    console.log(`\n───────────────────────────────────────────────────────────`);
    console.log(`⏳ ROUND #${roundIdx} OF ${TOTAL_ROUNDS} (Live Clock: ${new Date().toLocaleTimeString()})`);
    console.log(`───────────────────────────────────────────────────────────`);

    // 1. Fetch official game state
    const gameState = await fetchGameState('WinGo_30S');
    const targetIssue = gameState.success && gameState.current?.issueNumber
      ? gameState.current.issueNumber
      : (BigInt(accumulatedHistory[0].issueNumber) + 1n).toString();

    const endTime = gameState.success && gameState.current?.endTime
      ? gameState.current.endTime
      : Date.now() + 25000;

    const remainingSec = Math.max(1, Math.round((endTime - Date.now()) / 1000));
    console.log(`🎯 Target Issue: #${targetIssue} (Countdown: ${remainingSec}s remaining)`);

    // 2. Generate Prediction BEFORE draw closes (Zero future lookahead)
    const weights = getLearnedWeights();
    const predBS = generatePrediction(accumulatedHistory, 'all', 'bigSmall', weights);
    const predOE = generatePrediction(accumulatedHistory, 'all', 'oddEven', weights);

    const predictedBS = predBS.prediction;
    const predictedOE = predOE.prediction;
    const topNum = predBS.topNumber?.number ?? '---';
    const basket = (predBS.goldenBasket || []).map(b => b.number);

    console.log(`🔮 Prediction Generated:`);
    console.log(`   Big/Small:  [ ${predictedBS} ] (${predBS.confidence}% conf | EV: ${predBS.expectedValue}%)`);
    console.log(`   Odd/Even:   [ ${predictedOE} ] (${predOE.confidence}% conf | EV: ${predOE.expectedValue}%)`);
    console.log(`   VIP Number: [ #${topNum} ] | Golden Basket: [ ${basket.join(', ')} ] (${predBS.goldenBasketCoverage}% cov)`);
    console.log(`   Sub-Signals:`);
    const sig = predBS.signals || {};
    console.log(`     Markov: ${sig.markov2?.choice || 'N/A'} (${sig.markov2?.a}%) | Dragon: ${sig.dragonTrend?.choice || 'N/A'} (${sig.dragonTrend?.a}%)`);
    console.log(`     Bayes:  ${sig.bayesianTrans?.choice || 'N/A'} (${sig.bayesianTrans?.a}%) | Omission: ${sig.omissionRev?.choice || 'N/A'} (${sig.omissionRev?.a}%)`);

    // 3. Wait for official server draw settlement
    const now = Date.now();
    const waitTime = Math.max(1000, (endTime - now) + 3000); // Wait until endTime + 3s for draw write
    console.log(`⏳ Waiting ${Math.round(waitTime / 1000)}s for official server draw to settle...`);
    await sleep(waitTime);

    // 4. Poll and retrieve confirmed winning draw
    console.log(`📡 Fetching confirmed winning result for Issue #${targetIssue}...`);
    const confirmedDraw = await waitForResult(targetIssue);

    if (!confirmedDraw) {
      console.warn(`⚠️ Warning: Result for Issue #${targetIssue} timed out or was delayed on CDN.`);
      results.push({
        issue: targetIssue,
        status: 'TIMEOUT',
        predictedBS,
        predictedOE,
        actualBS: '---',
        actualOE: '---',
        isWinBS: false,
        isWinOE: false
      });
      continue;
    }

    const actualClass = classifyNumber(confirmedDraw.number);
    const actualBS = actualClass.bigSmall;
    const actualOE = actualClass.oddEven;
    const actualNumber = actualClass.number;

    const isWinBS = predictedBS === actualBS;
    const isWinOE = predictedOE === actualOE;
    const isBasketHit = basket.includes(actualNumber);
    const isTopHit = topNum === actualNumber;

    console.log(`\n📢 OFFICIAL DRAW RESULT FOR #${targetIssue}:`);
    console.log(`   Winning Number: [ ${actualNumber} ] (${actualClass.colorLabel.toUpperCase()})`);
    console.log(`   Actual B/S:     [ ${actualBS} ] -> Result: ${isWinBS ? '✅ WIN 🎉' : '❌ LOSS 🛑'}`);
    console.log(`   Actual O/E:     [ ${actualOE} ] -> Result: ${isWinOE ? '✅ WIN 🎉' : '❌ LOSS 🛑'}`);
    console.log(`   Basket Hit:     ${isBasketHit ? '✅ HIT (3.00x Payout)' : '❌ MISS'} | Exact VIP Hit: ${isTopHit ? '✅ EXACT HIT (9.00x)' : '❌ MISS'}`);

    if (!isWinBS) {
      const diag = diagnosePredictionError(predBS, confirmedDraw);
      console.log(`   🔍 Loss Diagnosis: ${diag.primaryDiagnosis || diag.details || 'Regime mismatch'}`);
    }

    // 5. Online self-learning update
    try {
      const updatedW = updateLearningFromOutcome(predBS, confirmedDraw);
      saveLearnedWeights(updatedW);
    } catch {}

    // 6. Update accumulated history for next round
    if (!accumulatedHistory.some(x => String(x.issueNumber) === String(confirmedDraw.issueNumber))) {
      accumulatedHistory.unshift(confirmedDraw);
    }

    results.push({
      issue: targetIssue,
      status: 'SETTLED',
      predictedBS,
      predictedOE,
      actualBS,
      actualOE,
      actualNumber,
      isWinBS,
      isWinOE,
      isBasketHit,
      isTopHit
    });
  }

  // Final 5-Minute Scorecard
  console.log(`\n===========================================================`);
  console.log(`📊 5-MINUTE LIVE IN-FLIGHT AUDIT SCORECARD`);
  console.log(`===========================================================`);

  const settled = results.filter(r => r.status === 'SETTLED');
  const winsBS = settled.filter(r => r.isWinBS).length;
  const winsOE = settled.filter(r => r.isWinOE).length;
  const basketHits = settled.filter(r => r.isBasketHit).length;
  const topHits = settled.filter(r => r.isTopHit).length;

  const rateBS = settled.length > 0 ? ((winsBS / settled.length) * 100).toFixed(1) : 0;
  const rateOE = settled.length > 0 ? ((winsOE / settled.length) * 100).toFixed(1) : 0;
  const rateBasket = settled.length > 0 ? ((basketHits / settled.length) * 100).toFixed(1) : 0;
  const rateTop = settled.length > 0 ? ((topHits / settled.length) * 100).toFixed(1) : 0;

  console.log(`Total Rounds Audited:     ${settled.length} / ${TOTAL_ROUNDS}`);
  console.log(`Big/Small Live Win Rate:  ${rateBS}% (${winsBS} Wins / ${settled.length - winsBS} Losses)`);
  console.log(`Odd/Even Live Win Rate:   ${rateOE}% (${winsOE} Wins / ${settled.length - winsOE} Losses)`);
  console.log(`Golden Basket Hit Rate:   ${rateBasket}% (${basketHits} Hits on 3.00x Odds)`);
  console.log(`Exact VIP Number Hits:    ${rateTop}% (${topHits} Hits on 9.00x Odds)`);
  console.log(`===========================================================\n`);
}

runLiveAudit().catch(console.error);

