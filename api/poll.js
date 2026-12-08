import { storage } from '../server/storage.js';
import { 
  validateDraw, 
  generateCalibratedPrediction,
  diagnosePredictionError
} from '../src/utils/statisticalEngine.js';
import { 
  classifyNumber,
  getLearnedWeights,
  saveLearnedWeights,
  updateLearningFromOutcome,
  getBayesianTransitionMatrix,
  setNodeLearningState 
} from '../src/utils/engine.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    // 1. Initialize Storage (MongoDB Atlas loccomirror)
    await storage.init();

    // 2. Load prior learning state (weights + 10x10 Bayesian transition matrix)
    const priorState = await storage.loadLearningState();
    if (priorState) {
      setNodeLearningState(priorState.weights, priorState.matrix);
    }

    // 3. Fetch latest live draws from redundant mirrors
    const ts = Date.now();
    const gameCode = 'WinGo_30S';
    const endpoints = [
      `https://draw.ar-lottery06.com/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${ts}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://draw.ar-lottery06.com/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${ts}`)}`
    ];

    let rawList = null;
    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const fetchRes = await fetch(ep, {
          signal: controller.signal,
          headers: { 'Accept': 'application/json, text/plain, */*' }
        });
        clearTimeout(timeoutId);

        if (fetchRes.ok) {
          const json = await fetchRes.json();
          const list = json?.data?.list;
          if (Array.isArray(list) && list.length > 0) {
            rawList = list;
            break;
          }
        }
      } catch {}
    }

    let newlyCommitted = 0;
    if (rawList && rawList.length > 0) {
      // Load prior history ONCE and grow chronologically in memory (eliminates 10x redundant Mongo queries)
      let runningHistory = await storage.getHistory(1500, 0, gameCode);
      const knownIssues = new Set(runningHistory.map(r => String(r.issueNumber)));
      const chrono = [...rawList].reverse();
      for (const raw of chrono) {
        const v = validateDraw(raw);
        if (!v.valid) continue;
        const issueStr = String(v.issueNumber);
        if (knownIssues.has(issueStr)) continue;

        // Predict strictly using draws earlier than v.issueNumber (zero future lookahead)
        const priorSlice = runningHistory.filter(h => {
          try { return BigInt(h.issueNumber) < BigInt(issueStr); }
          catch { return String(h.issueNumber) < issueStr; }
        });
        const currentWeights = getLearnedWeights();
        const pred = generateCalibratedPrediction(priorSlice, 'bigSmall', currentWeights, { alwaysPredict: true });

        const isNew = await storage.saveRound(raw);
        knownIssues.add(issueStr);
        runningHistory = [
          { issueNumber: issueStr, number: String(v.number), colour: v.colour, timestamp: v.timestamp },
          ...runningHistory
        ].sort((a, b) => (BigInt(b.issueNumber) > BigInt(a.issueNumber) ? 1 : -1));

        if (isNew) {
          newlyCommitted++;
          // Settle & online learn
          const updatedWeights = updateLearningFromOutcome(pred, raw);
          saveLearnedWeights(updatedWeights);

          const classified = classifyNumber(raw.number);
          const isWin = pred.prediction === classified.bigSmall;
          const probBig = pred.probabilities?.BIG ?? 0.50;
          const actualBinary = classified.bigSmall === 'BIG' ? 1.0 : 0.0;
          const brier = Math.pow(probBig - actualBinary, 2);

          const diagnosis = diagnosePredictionError(pred, raw);

          const auditRec = {
            targetIssue: issueStr,
            gameCode,
            predicted: pred.prediction,
            predictedNumber: pred.predictedNumber,
            predictedNumberProb: pred.predictedNumberProb,
            actual: classified.bigSmall,
            actualNumber: classified.number,
            probA: probBig,
            probabilityPercent: pred.prediction === 'BIG' ? Math.round(probBig * 1000) / 10 : Math.round((1 - probBig) * 1000) / 10,
            isWin,
            action: pred.action,
            edgeStatus: pred.edgeStatus,
            regime: pred.algorithmInsight?.regimeTag || null,
            brierError: Math.round(brier * 10000) / 10000,
            calibratedConfidence: pred.calibratedConfidence,
            diagnosis,
            timestamp: Date.now()
          };

          await storage.savePredictionAudit(auditRec);
          await storage.updateDailyProgress(auditRec);
        }
      }

      if (newlyCommitted > 0) {
        await storage.saveLearningState(getLearnedWeights(), getBayesianTransitionMatrix());
      }
    }

    // 4. Generate next upcoming prediction (every round, zero skips)
    const history = await storage.getHistory(1500, 0, gameCode);
    const weights = getLearnedWeights();
    const nextPred = generateCalibratedPrediction(history, 'bigSmall', weights, { alwaysPredict: true });
    const daily = await storage.getDailyProgress();

    return res.status(200).json({
      status: 'ONLINE',
      cloud: 'Vercel_Serverless_Edge',
      storageMode: storage.isMongoConnected ? `MongoDB (${storage.dbName})` : 'ACID_WAL_Store',
      timestamp: Date.now(),
      newDrawsIngested: newlyCommitted,
      totalVerifiedDraws: storage.walCache.rounds.length,
      dailyProgress: {
        date: daily.date,
        totalDrawsProcessed: daily.totalDrawsProcessed,
        targetDailyRounds: 2880,
        completionPercent: daily.completionPercent,
        winRatePercent: daily.winRatePercent,
        winCount: daily.winCount,
        lossCount: daily.lossCount,
        skippedCount: daily.skippedCount
      },
      nextPrediction: {
        targetIssue: nextPred.targetIssue,
        action: nextPred.action,
        edgeStatus: nextPred.edgeStatus,
        evidenceLevel: nextPred.evidenceLevel,
        isLowConfidence: nextPred.isLowConfidence,
        insufficientData: nextPred.insufficientData,
        forecast: nextPred.prediction,
        predictedNumber: nextPred.predictedNumber,
        predictedNumberProb: nextPred.predictedNumberProb,
        goldenBasket: nextPred.digitForecast?.goldenBasket || [],
        confidence: nextPred.calibratedConfidence,
        probabilities: nextPred.probabilities,
        modelAgreement: nextPred.modelAgreement,
        entropy: nextPred.entropy,
        algorithmInsight: nextPred.algorithmInsight
      },
      learnedWeights: weights
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

