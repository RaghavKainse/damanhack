import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function devApiPlugin() {
  let timer = null;
  let isPolling = false;

  async function pollAndIngest() {
    if (isPolling) return 0;
    isPolling = true;
    try {
      const { storage } = await import('./server/storage.js');
      const { generateCalibratedPrediction, diagnosePredictionError, validateDraw } = await import('./src/utils/statisticalEngine.js');
      const { classifyNumber, getLearnedWeights, updateLearningFromOutcome, saveLearnedWeights, getBayesianTransitionMatrix, setNodeLearningState, warmupInMemoryLearning, needsInMemoryWarmup } = await import('./src/utils/engine.js');
      
      await storage.init();
      const priorState = await storage.loadLearningState();
      if (priorState) {
        setNodeLearningState(priorState.weights, priorState.matrix);
      }
      const curW = getLearnedWeights();
      let warmupSlice = await storage.getHistory(25000, 0, 'WinGo_30S');
      if (warmupSlice.length >= 20 && needsInMemoryWarmup(curW, warmupSlice.length)) {
        const warmed = warmupInMemoryLearning(warmupSlice, 'all');
        await storage.saveLearningState(warmed, getBayesianTransitionMatrix());
      }
      const res = await fetch(`https://draw.ar-lottery06.com/WinGo/WinGo_30S/GetHistoryIssuePage.json?ts=${Date.now()}`, {
        signal: AbortSignal.timeout(3500)
      });
      let newlyCommitted = 0;
      if (res.ok) {
        const json = await res.json();
        const list = json.data?.list || [];
        let runningHistory = warmupSlice;
        const knownIssues = new Set(runningHistory.map(r => String(r.issueNumber)));
        const chrono = [...list].reverse();
        for (const raw of chrono) {
          const v = validateDraw(raw);
          if (!v.valid) continue;
          const issueStr = String(v.issueNumber);
          if (knownIssues.has(issueStr)) continue;

          const priorSlice = runningHistory.filter(h => {
            try { return BigInt(h.issueNumber) < BigInt(issueStr); }
            catch { return String(h.issueNumber) < issueStr; }
          });
          const currentWeights = getLearnedWeights();
          const pred = generateCalibratedPrediction(priorSlice, 'bigSmall', currentWeights, { alwaysPredict: true });
          const oePred = generateCalibratedPrediction(priorSlice, 'oddEven', currentWeights, { alwaysPredict: true });

          const isNew = await storage.saveRound(raw);
          knownIssues.add(issueStr);
          runningHistory = [
            { issueNumber: issueStr, number: String(v.number), colour: v.colour, timestamp: v.timestamp },
            ...runningHistory
          ].sort((a, b) => (BigInt(b.issueNumber) > BigInt(a.issueNumber) ? 1 : -1));

          if (isNew) {
            newlyCommitted++;
            const classified = classifyNumber(raw.number);
            const isWin = pred.prediction === classified.bigSmall;
            const probBig = pred.probabilities?.BIG ?? 0.50;
            const actualBinary = classified.bigSmall === 'BIG' ? 1.0 : 0.0;
            const brier = Math.pow(probBig - actualBinary, 2);
            const diagnosis = diagnosePredictionError(pred, raw);

            const auditRec = {
              targetIssue: issueStr,
              gameCode: 'WinGo_30S',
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

            try {
              updateLearningFromOutcome(pred, raw);
              const updatedWeights = updateLearningFromOutcome(oePred, raw);
              saveLearnedWeights(updatedWeights);
            } catch {}
          }
        }
        if (newlyCommitted > 0) {
          await storage.saveLearningState(getLearnedWeights(), getBayesianTransitionMatrix());
        }
      }
      return newlyCommitted;
    } catch { return 0; }
    finally { isPolling = false; }
  }

  return {
    name: 'dev-api-middleware',
    configureServer(server) {
      pollAndIngest();
      timer = setInterval(pollAndIngest, 15000);
      server.httpServer?.on('close', () => {
        if (timer) clearInterval(timer);
      });

      server.middlewares.use(async (req, res, next) => {
        const host = req.headers.host || 'localhost:5173';
        const url = new URL(req.url, `http://${host}`);

        // Settlement endpoint: commits each live prediction & draw outcome to MongoDB & WAL
        if ((url.pathname === '/api/record-prediction-result' || url.pathname === '/api/learning/record-prediction' || url.pathname === '/api/prediction/settle') && req.method === 'POST') {
          try {
            const data = await readJsonBody(req);
            const { storage } = await import('./server/storage.js');
            const { classifyNumber, updateLearningFromOutcome, getBayesianTransitionMatrix, saveLearnedWeights, getLearnedWeights, setNodeLearningState } = await import('./src/utils/engine.js');
            const { diagnosePredictionError } = await import('./src/utils/statisticalEngine.js');

            await storage.init();
            const savedState = await storage.loadLearningState();
            if (savedState?.weights) {
              setNodeLearningState(savedState.weights, savedState.matrix);
            }

            const targetIssue = String(data.targetIssue || '');
            const rawDraw = data.rawDraw || {
              issueNumber: targetIssue,
              number: String(data.actualNumber ?? 0),
              color: 'unknown'
            };

            // 1. Commit round to draw_rounds in MongoDB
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
              gameCode: data.gameCode || 'WinGo_30S',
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
              edgeStatus: data.edgeStatus || null,
              regime: data.regime || null,
              brierError,
              logLossError,
              calibratedConfidence: data.confidence || 50,
              diagnosis,
              timestamp: Date.now()
            };

            // 2. Upsert prediction audit into prediction_audits in MongoDB
            await storage.savePredictionAudit(auditRecord);

            // 3. Update daily learning rollups in MongoDB
            const daily = await storage.updateDailyProgress(auditRecord);

            // 4. Update online learning weights & transition matrix with full state context (deduped cleanly per field+game)
            let persistedWeights = getLearnedWeights();
            let alreadyTrained = false;
            try {
              const gamePrefix = targetIssue.length >= 13 ? targetIssue.slice(8, 13) : 'default';
              const fieldGameKey = `${targetType}_${gamePrefix}`;
              alreadyTrained = Boolean(
                targetIssue && (
                  persistedWeights?.lastTrainedByFieldGame?.[fieldGameKey] === targetIssue ||
                  (targetType === 'bigSmall' && persistedWeights?.lastTrainedByGame?.[gamePrefix] === targetIssue)
                )
              );
              if (!alreadyTrained) {
                const predContext = {
                  targetIssue,
                  prediction: predicted,
                  predictedNumber: data.predictedNumber,
                  action,
                  targetType,
                  signals: data.signals || {},
                  causal7Feat: Array.isArray(data.causal7Feat) ? data.causal7Feat : null,
                  causal10Feat: Array.isArray(data.causal10Feat) ? data.causal10Feat : null,
                  fourEnginePipeline: data.fourEnginePipeline || null,
                  algorithmInsight: data.algorithmInsight || null,
                  lastDrawnNumber: data.lastDrawnNumber,
                  rawDraw
                };
                const freshWeights = updateLearningFromOutcome(predContext, rawDraw);
                saveLearnedWeights(freshWeights);
                await storage.saveLearningState(freshWeights, getBayesianTransitionMatrix());
                persistedWeights = freshWeights;
              }
            } catch {}

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              success: true,
              targetIssue,
              isWin,
              alreadyTrained,
              storageMode: storage.storageModeLabel || 'In-Memory Live Quant (Zero-DB)',
              auditRecord,
              learnedWeights: persistedWeights,
              matrix: getBayesianTransitionMatrix(),
              daily
            }));
            return;
          } catch (e) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/poll') {
          try {
            const newlyCommitted = await pollAndIngest();
            const { storage } = await import('./server/storage.js');
            const { generateCalibratedPrediction } = await import('./src/utils/statisticalEngine.js');
            const { getLearnedWeights, setNodeLearningState, warmupInMemoryLearning, getBayesianTransitionMatrix, needsInMemoryWarmup } = await import('./src/utils/engine.js');
            await storage.init();
            const savedState = await storage.loadLearningState();
            if (savedState?.weights) setNodeLearningState(savedState.weights, savedState.matrix);
            const history = await storage.getHistory(25000, 0, 'WinGo_30S');
            let weights = getLearnedWeights();
            if (history.length >= 20 && needsInMemoryWarmup(weights, history.length)) {
              weights = warmupInMemoryLearning(history, 'all');
              await storage.saveLearningState(weights, getBayesianTransitionMatrix());
            }
            const nextPred = generateCalibratedPrediction(history, 'bigSmall', weights, { alwaysPredict: true });
            const daily = await storage.getDailyProgress();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              status: 'ONLINE',
              storageMode: storage.storageModeLabel || 'In-Memory Live Quant (Zero-DB)',
              newDrawsIngested: newlyCommitted,
              dailyProgress: daily,
              nextPrediction: {
                targetIssue: nextPred.targetIssue,
                action: nextPred.action,
                forecast: nextPred.prediction,
                predictedNumber: nextPred.predictedNumber,
                confidence: nextPred.calibratedConfidence,
                probabilities: nextPred.probabilities,
                algorithmInsight: nextPred.algorithmInsight
              },
              learnedWeights: weights
            }));
            return;
          } catch (e) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/learning/status' || url.pathname === '/api/learning-state' || url.pathname === '/api/learning/state') {
          try {
            const { storage } = await import('./server/storage.js');
            const { getLearnedWeights, getBayesianTransitionMatrix, setNodeLearningState, warmupInMemoryLearning, needsInMemoryWarmup } = await import('./src/utils/engine.js');
            await storage.init();
            const savedState = await storage.loadLearningState();
            if (savedState && savedState.weights) {
              setNodeLearningState(savedState.weights, savedState.matrix);
            }
            let normalizedWeights = getLearnedWeights();
            const warmupSlice = await storage.getHistory(25000, 0, 'WinGo_30S');
            if (warmupSlice.length >= 20 && needsInMemoryWarmup(normalizedWeights, warmupSlice.length)) {
              normalizedWeights = warmupInMemoryLearning(warmupSlice, 'all');
              await storage.saveLearningState(normalizedWeights, getBayesianTransitionMatrix());
            }
            const latestRound = await storage.getLatestRound();
            const daily = await storage.getDailyProgress();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              status: 'ONLINE',
              storageMode: storage.storageModeLabel || 'In-Memory Live Quant (Zero-DB)',
              isMongoConnected: storage.isMongoConnected,
              totalVerifiedRounds: storage.walCache.rounds.length,
              latestRound,
              dailyProgress: daily,
              learnedWeights: getLearnedWeights(),
              matrix: getBayesianTransitionMatrix()
            }));
            return;
          } catch (e) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/audits' || url.pathname === '/api/learning/audits') {
          try {
            const { storage } = await import('./server/storage.js');
            await storage.init();
            const limit = Math.min(5000, Math.max(10, parseInt(url.searchParams.get('limit') || '500', 10)));
            const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
            const audits = await storage.getPredictionAudits(limit, gameCode);
            const settled = audits.filter(a => a.isWin === true || a.isWin === false);
            const wins = settled.filter(a => a.isWin === true).length;
            const losses = settled.filter(a => a.isWin === false).length;
            const actualAccuracy = settled.length > 0 ? Math.round((wins / settled.length) * 1000) / 10 : 50.0;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              success: true,
              count: audits.length,
              summary: { totalAudits: audits.length, settledCount: settled.length, wins, losses, actualAccuracy },
              audits
            }));
            return;
          } catch (e) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/history' || url.pathname === '/api/learning/history') {
          try {
            const { storage } = await import('./server/storage.js');
            await storage.init();
            const limit = Math.min(50000, Math.max(10, parseInt(url.searchParams.get('limit') || '10000', 10)));
            const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));
            const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
            const history = await storage.getHistory(limit, offset, gameCode);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, count: history.length, limit, offset, list: history }));
            return;
          } catch (e) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/learning/analytics' || url.pathname === '/api/learning/optimize') {
          try {
            const { storage } = await import('./server/storage.js');
            const { analyzeFullHistoricalDataset, optimizeEnsembleWalkForward } = await import('./src/utils/statisticalEngine.js');
            await storage.init();
            const gameCode = url.searchParams.get('gameCode') || 'WinGo_30S';
            const history = await storage.getHistory(25000, 0, gameCode);
            const result = url.pathname === '/api/learning/optimize'
              ? optimizeEnsembleWalkForward(history, url.searchParams.get('field') || 'bigSmall')
              : analyzeFullHistoricalDataset(history);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
            return;
          } catch (e) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        if (url.pathname === '/api/day' || url.pathname === '/api/learning/day') {
          try {
            const { storage } = await import('./server/storage.js');
            await storage.init();
            const daily = await storage.getDailyProgress(url.searchParams.get('date'));
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(daily));
            return;
          } catch (e) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
            return;
          }
        }

        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devApiPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/draw-api': {
        target: 'https://draw.ar-lottery06.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/draw-api/, ''),
        secure: false,
      }
    }
  }
})
