/**
 * 📊 INTERNAL PERFORMANCE DASHBOARD & METRICS API
 * 
 * Provides verifiable, non-fabricated telemetry endpoints:
 * - GET /api/learning/status -> Daemon status & storage info
 * - GET /api/learning/metrics -> Latest multi-model evaluation metrics (50, 100, 250, 500)
 * - GET /api/learning/prediction -> Latest calibrated prediction with probabilities
 * - GET /api/learning/models -> Model version registry and promotion history
 * - GET /api/learning/report -> Comprehensive HTML performance report
 */

import http from 'http';
import { storage } from './storage.js';
import { generateCalibratedPrediction, runChronologicalWalkForward } from '../src/utils/statisticalEngine.js';
import { 
  getLearnedWeights, 
  getBayesianTransitionMatrix, 
  replayUntrainedHistory,
  setNodeLearningState 
} from '../src/utils/engine.js';

// Auto-load .env in Node if available
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch {}
}

export function createMetricsServer(port = 4001) {
  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host}`);

    try {
      if (url.pathname === '/api/learning/status') {
        const history = await storage.getHistory(10);
        const latestRound = await storage.getLatestRound();
        const registry = await storage.getModelRegistry();
        const evalReport = await storage.getLatestEvaluation();
        const daily = await storage.getDailyProgress();
        const weights = getLearnedWeights();

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'ONLINE',
          storageMode: storage.isMongoConnected ? `MongoDB (${storage.dbName})` : 'ACID_WAL_Store',
          isMongoConnected: storage.isMongoConnected,
          activeVersion: registry.activeVersion,
          totalVerifiedRounds: storage.walCache.rounds.length,
          latestRound,
          dailyProgress: {
            date: daily.date,
            totalDrawsProcessed: daily.totalDrawsProcessed,
            targetDailyRounds: daily.targetDailyRounds,
            completionPercent: daily.completionPercent,
            settledPredictions: daily.settledPredictions,
            winCount: daily.winCount,
            lossCount: daily.lossCount,
            skippedCount: daily.skippedCount,
            winRatePercent: daily.winRatePercent,
            meanBrierScore: daily.meanBrierScore
          },
          learnedWeights: {
            engineVersion: weights.engineVersion,
            rollingTrend: weights.rollingTrend,
            bayesianTrans: weights.bayesianTrans,
            dragonTrend: weights.dragonTrend,
            logisticML: weights.logisticML,
            markov2: weights.markov2,
            nGram: weights.nGram
          },
          lastEvaluationAt: evalReport?.evaluatedAt || null,
          uptimeSeconds: Math.floor(process.uptime())
        }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/history' || url.pathname === '/api/history') {
        const limit = Math.min(50000, Math.max(10, parseInt(url.searchParams.get('limit') || '10000', 10)));
        const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));
        const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
        const history = await storage.getHistory(limit, offset, gameCode);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, count: history.length, limit, offset, list: history }));
        return;
      }

      if (url.pathname === '/api/learning/day') {
        const dateParam = url.searchParams.get('date');
        const daily = await storage.getDailyProgress(dateParam);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(daily, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/days') {
        const limit = parseInt(url.searchParams.get('limit') || '7', 10);
        const rollups = await storage.getAllDailyRollups(limit);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ count: rollups.length, rollups }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/state') {
        const state = await storage.loadLearningState() || {
          weights: getLearnedWeights(),
          matrix: getBayesianTransitionMatrix(),
          source: 'Default_Memory'
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(state, null, 2));
        return;
      }

      if ((url.pathname === '/api/record-prediction-result' || url.pathname === '/api/learning/record-prediction' || url.pathname === '/api/prediction/settle') && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
          try {
            const data = body ? JSON.parse(body) : {};
            const { classifyNumber, updateLearningFromOutcome, getBayesianTransitionMatrix, saveLearnedWeights } = await import('../src/utils/engine.js');
            const { diagnosePredictionError } = await import('../src/utils/statisticalEngine.js');

            await storage.init();

            const targetIssue = String(data.targetIssue || '');
            const rawDraw = data.rawDraw || {
              issueNumber: targetIssue,
              number: String(data.actualNumber ?? 0),
              color: 'unknown'
            };

            await storage.saveRound(rawDraw);

            const classified = classifyNumber(rawDraw.number);
            const targetType = data.targetType === 'oddEven' ? 'oddEven' : 'bigSmall';
            const actualTarget = targetType === 'oddEven' ? classified.oddEven : classified.bigSmall;
            const valA = targetType === 'oddEven' ? 'ODD' : 'BIG';
            const predicted = data.predicted || 'NO CLEAR SIGNAL';
            const action = data.action || 'CONFIRMED_BET';
            const isSkip = action === 'NO_CLEAR_SIGNAL' || action === 'WAIT_SKIP' || predicted === 'NO CLEAR SIGNAL';
            const isWin = isSkip ? null : (predicted === actualTarget);

            const probA = typeof data.probA === 'number' ? data.probA : 0.50;
            const actualBinary = actualTarget === valA ? 1.0 : 0.0;
            const brierError = Math.round(Math.pow(probA - actualBinary, 2) * 10000) / 10000;
            const boundedP = Math.max(1e-6, Math.min(1 - 1e-6, probA));
            const logLossError = Math.round(-(actualBinary * Math.log(boundedP) + (1 - actualBinary) * Math.log(1 - boundedP)) * 10000) / 10000;

            const diagnosis = diagnosePredictionError({ prediction: predicted, probA, action, confidence: data.confidence }, rawDraw);

            const auditRecord = {
              targetIssue,
              targetType,
              predicted,
              predictedNumber: data.predictedNumber ?? null,
              predictedNumberProb: data.predictedNumberProb ?? null,
              actual: actualTarget,
              actualNumber: classified.number,
              probA,
              probabilityPercent: data.probabilityPercent ?? (predicted === valA ? Math.round(probA * 1000) / 10 : Math.round((1 - probA) * 1000) / 10),
              isWin,
              action,
              brierError,
              logLossError,
              calibratedConfidence: data.confidence || 50,
              diagnosis,
              timestamp: Date.now()
            };

            await storage.savePredictionAudit(auditRecord);
            const daily = await storage.updateDailyProgress(auditRecord);

            try {
              const freshWeights = updateLearningFromOutcome({
                prediction: predicted,
                action,
                targetType,
                signals: data.signals || {},
                lastDrawnNumber: data.lastDrawnNumber,
                rawDraw
              }, rawDraw);
              saveLearnedWeights(freshWeights);
              await storage.saveLearningState(freshWeights, getBayesianTransitionMatrix());
            } catch {}

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              success: true,
              targetIssue,
              isWin,
              storageMode: storage.isMongoConnected ? `MongoDB (${storage.dbName})` : 'ACID_WAL_Store',
              auditRecord,
              daily
            }));
          } catch (e) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      if (url.pathname === '/api/learning/train-now' && req.method === 'POST') {
        const history = await storage.getHistory(500);
        const updatedWeights = replayUntrainedHistory(history, 'all', 'bigSmall');
        await storage.saveLearningState(updatedWeights, getBayesianTransitionMatrix());
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          trainedRounds: history.length,
          activeWeights: updatedWeights
        }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/metrics') {
        let evalReport = await storage.getLatestEvaluation();
        if (!evalReport) {
          const history = await storage.getHistory(500);
          if (history.length >= 20) {
            const wf = runChronologicalWalkForward(history, 'bigSmall', [50, 100, 250, 500]);
            evalReport = {
              evaluatedAt: new Date().toISOString(),
              totalVerifiedDraws: history.length,
              windows: wf.windows
            };
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(evalReport || { message: 'Collecting initial history...' }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/prediction') {
        const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
        const history = await storage.getHistory(1500, 0, gameCode);
        const pred = generateCalibratedPrediction(history, 'bigSmall', getLearnedWeights(), { alwaysPredict: true });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(pred, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/models') {
        const registry = await storage.getModelRegistry();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(registry, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/audits' || url.pathname === '/api/audits') {
        const limit = parseInt(url.searchParams.get('limit') || '500', 10);
        const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
        const audits = await storage.getPredictionAudits(limit, gameCode);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ count: audits.length, audits }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/diagnostics') {
        const history = await storage.getHistory(300);
        const audits = await storage.getPredictionAudits(50);
        const brierScores = audits.map(a => a.brierError ?? 0.2500);
        const wins = audits.filter(a => a.isWin).length;
        const total = audits.length;
        const rollingWinRate = total > 0 ? Math.round((wins / total) * 1000) / 10 : null;
        const rollingBrier = total > 0 ? brierScores.reduce((a, b) => a + b, 0) / total : 0.2500;

        const pred = generateCalibratedPrediction(history, 'bigSmall');
        const wf = history.length >= 50 ? runChronologicalWalkForward(history, 'bigSmall', [50, 100]) : null;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'DIAGNOSTICS_OK',
          timestamp: Date.now(),
          entropy: pred.entropy,
          evidenceLevel: pred.evidenceLevel,
          isLowConfidence: pred.isLowConfidence,
          insufficientData: pred.insufficientData,
          action: pred.action,
          rollingBrier: Math.round(rollingBrier * 10000) / 10000,
          rollingWinRate,
          evaluatedDraws: total,
          driftStatus: audits[0]?.driftDetected ? 'REGIME_DRIFT_ACTIVE' : 'STABLE',
          walkForwardReady: !!wf
        }, null, 2));
        return;
      }

      if (url.pathname === '/api/learning/rollback' && req.method === 'POST') {
        const result = await storage.rollbackModelVersion('Manual rollback requested via API');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result, null, 2));
        return;
      }

      // Default 404
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Endpoint not found' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });

  server.listen(port, () => {
    console.log(`📡 Metrics API Server listening at http://localhost:${port}/api/learning/status`);
  });

  return server;
}

if (process.argv[1] && process.argv[1].endsWith('api.js')) {
  storage.init().then(() => {
    createMetricsServer(4001);
  });
}

