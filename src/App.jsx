import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';

import Header from './components/Header';
import LiveTimerCard from './components/LiveTimerCard';
import PredictionHero from './components/PredictionHero';
import HistoryTable from './components/HistoryTable';
import ManualModal from './components/ManualModal';

import {
  fetchLiveHistory,
  fetchGameState,
  fetchFullDayServerHistory,
  fetchPredictionAudits,
  fetchServerLearningState,
  recordPredictionSettlement,
  GAME_MODES
} from './utils/api';
import {
  generatePrediction,
  evaluateHistoryPerformanceAsync,
  classifyNumber,
  getLearnedWeights,
  saveLearnedWeights,
  saveBayesianTransitionMatrix,
  updateLearningFromOutcome,
  replayUntrainedHistory,
  warmupInMemoryLearning,
  needsInMemoryWarmup
} from './utils/engine';
import { soundManager } from './utils/audio';
import { INITIAL_SEED_HISTORY } from './data/seedHistory';

const STORAGE_CLOCK_OFFSET = 'wingo_server_clock_offset_v3';

function getGamePrefix(gameCode) {
  if (gameCode === 'WinGo_1M') return '10001';
  if (gameCode === 'WinGo_3M') return '10002';
  if (gameCode === 'WinGo_5M') return '10003';
  return '10005';
}

function getAccumStorageKey(gameCode) {
  return `wingo_accumulated_history_v4_${gameCode || 'WinGo_30S'}`;
}

function matchesGamePrefix(issueNumber, gameCode) {
  const s = String(issueNumber || '');
  return s.length < 13 || s.slice(8, 13) === getGamePrefix(gameCode);
}

function sortHistoryDesc(list) {
  return [...list].sort((a, b) => {
    try {
      const aBig = BigInt(a.issueNumber);
      const bBig = BigInt(b.issueNumber);
      return aBig > bBig ? -1 : (aBig < bBig ? 1 : 0);
    } catch {
      return String(b.issueNumber || '').localeCompare(String(a.issueNumber || ''));
    }
  });
}

function hasHistoryChanged(prevList, nextList) {
  if (!Array.isArray(prevList) || !Array.isArray(nextList)) return true;
  if (prevList.length !== nextList.length) return true;
  if (prevList.length === 0) return false;
  return (
    String(prevList[0]?.issueNumber) !== String(nextList[0]?.issueNumber) ||
    String(prevList[prevList.length - 1]?.issueNumber) !== String(nextList[nextList.length - 1]?.issueNumber)
  );
}

function getSavedClockOffset() {
  if (typeof window === 'undefined') return 0;
  try {
    const val = localStorage.getItem(STORAGE_CLOCK_OFFSET);
    const parsed = val ? parseInt(val, 10) : 0;
    // Wipe and discard if contaminated with large CDN cache skew (> 2500ms)
    if (Math.abs(parsed) > 2500) {
      localStorage.removeItem(STORAGE_CLOCK_OFFSET);
      return 0;
    }
    return parsed;
  } catch {
    return 0;
  }
}

function getInitialHistory(gameCode = 'WinGo_30S') {
  const fallback = gameCode === 'WinGo_30S' ? (INITIAL_SEED_HISTORY || []) : [];
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(getAccumStorageKey(gameCode));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const filtered = parsed.filter(item => matchesGamePrefix(item?.issueNumber, gameCode));
        if (filtered.length >= 10) {
          if (gameCode === 'WinGo_30S' && fallback.length > 0) {
            try {
              const seedLatest = BigInt(fallback[0].issueNumber);
              const cachedLatest = BigInt(filtered[0].issueNumber);
              if (cachedLatest >= seedLatest) {
                return filtered;
              }
            } catch {
              return filtered;
            }
          } else {
            return filtered;
          }
        }
      }
    }
  } catch {}
  return fallback;
}

export default function App() {
  const [selectedGame, setSelectedGame] = useState('WinGo_30S');
  const [historyList, setHistoryList] = useState(() => getInitialHistory('WinGo_30S'));
  const [liveAudits, setLiveAudits] = useState([]);
  const [isLive, setIsLive] = useState(true);
  const [dataSource, setDataSource] = useState('Connecting to Daman...');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [language, setLanguage] = useState('hi'); // Default Hindi per user request
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [predictionMode, setPredictionMode] = useState('all'); // 'all' (Continuous prediction on every round without skips)
  const targetType = 'bigSmall';
  const [learnedWeights, setLearnedWeights] = useState(getLearnedWeights());

  // Modals
  const [isManualOpen, setIsManualOpen] = useState(false);

  // Official Time & Period State
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [currentPeriod, setCurrentPeriod] = useState('');
  const [nextPeriod, setNextPeriod] = useState('');

  // Prediction & History Audit state
  const [prediction, setPrediction] = useState(null);
  const [performance, setPerformance] = useState(null);

  // Synchronization Refs
  const prevIssueRef = useRef(null);
  const lastSpokenPeriodRef = useRef(null);
  const serverClockOffsetRef = useRef(getSavedClockOffset());
  const lastSecondRef = useRef(-1);
  const isFetchingRef = useRef(false);
  const perfCacheRef = useRef(new Map());
  const prevActiveIssueRef = useRef(null);
  const gameStateRef = useRef(null);
  const lastRefreshedIssueRef = useRef('');

  // Live state tracking refs to prevent stale closure traps
  const predictionRef = useRef(prediction);
  predictionRef.current = prediction;
  const historyListRef = useRef(historyList);
  historyListRef.current = historyList;
  const predictionByIssueRef = useRef(new Map());
  const selectedGameRef = useRef(selectedGame);
  selectedGameRef.current = selectedGame;
  const learnedWeightsRef = useRef(learnedWeights);
  learnedWeightsRef.current = learnedWeights;
  const predictionModeRef = useRef(predictionMode);
  predictionModeRef.current = predictionMode;
  const targetTypeRef = useRef(targetType);
  targetTypeRef.current = targetType;
  const handleNewResultArrivalRef = useRef(null);
  const loadDataRef = useRef(null);

  // Current game configuration
  const currentGame = GAME_MODES[selectedGame] || GAME_MODES['WinGo_30S'];
  const totalDuration = currentGame.duration;

  // Language update in sound manager
  useEffect(() => {
    soundManager.setLanguage(language);
  }, [language]);

  // Load official game state & history in parallel
  const loadData = useCallback(async (isManualRefresh = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    const activeGame = selectedGame;
    if (isManualRefresh) setIsRefreshing(true);
    try {
      const [historyRes, stateRes] = await Promise.all([
        fetchLiveHistory(activeGame),
        fetchGameState(activeGame)
      ]);

      // Discard stale response if user switched games mid-flight
      if (activeGame !== selectedGameRef.current) return;

      // Cache official game state and synchronize clock against server round boundary
      if (stateRes && stateRes.success && stateRes.current) {
        gameStateRef.current = stateRes;
        if (stateRes.current.endTime) {
          const durationMs = totalDuration * 1000;
          const now = Date.now();
          const clientCycleEnd = (Math.floor(now / durationMs) + 1) * durationMs;
          const rawSkew = stateRes.current.endTime - clientCycleEnd;
          // Apply minor EWMA smoothing if local clock has slight drift (<= 2500ms)
          if (Math.abs(rawSkew) <= 2500) {
            serverClockOffsetRef.current = Math.round((serverClockOffsetRef.current || 0) * 0.7 + rawSkew * 0.3);
          } else {
            serverClockOffsetRef.current = 0;
          }
        }
      }

      // 2. Process draw history and check for settled results
      if (historyRes && historyRes.list && historyRes.list.length > 0) {
        const cleanIncoming = historyRes.list.filter(x => matchesGamePrefix(x?.issueNumber, activeGame));
        if (cleanIncoming.length === 0) return;

        setIsLive(historyRes.success);
        setDataSource(historyRes.source);

        const latestDraw = cleanIncoming[0];
        if (latestDraw) {
          // Settle ALL newly arrived rounds chronologically (even if tab missed intermediate polls)
          if (prevIssueRef.current && prevIssueRef.current !== latestDraw.issueNumber) {
            let newDraws = [];
            try {
              const prevBig = BigInt(prevIssueRef.current);
              newDraws = cleanIncoming.filter(d => {
                try {
                  return BigInt(d.issueNumber) > prevBig;
                } catch {
                  return false;
                }
              });
            } catch {
              newDraws = [latestDraw];
            }
            newDraws.reverse(); // Chronological oldest-first order
            let runningHist = historyListRef.current || [];
            let runningWeights = learnedWeightsRef.current;
            for (const settledDraw of newDraws) {
              if (handleNewResultArrivalRef.current) {
                const resStep = handleNewResultArrivalRef.current(settledDraw, runningHist, runningWeights);
                if (resStep) {
                  runningHist = resStep.updatedHist;
                  runningWeights = resStep.updatedWeights;
                }
              }
            }
          }
          prevIssueRef.current = latestDraw.issueNumber;
        }

        // Merge and accumulate complete game-scoped history, strictly sorted descending (up to 25,000 draws)
        setHistoryList(prev => {
          const combined = [...cleanIncoming];
          const seen = new Set(cleanIncoming.map(x => x.issueNumber));
          for (const item of prev) {
            if (!item?.issueNumber || !matchesGamePrefix(item.issueNumber, activeGame)) continue;
            if (!seen.has(item.issueNumber)) {
              combined.push(item);
              seen.add(item.issueNumber);
            }
            if (combined.length >= 25000) break;
          }

          const activeCleanList = sortHistoryDesc(combined);
          if (!hasHistoryChanged(prev, activeCleanList)) return prev;
          try {
            localStorage.setItem(getAccumStorageKey(activeGame), JSON.stringify(activeCleanList.slice(0, 2500)));
          } catch {}
          return activeCleanList;
        });

          if (isManualRefresh) {
          fetchServerLearningState().then(res => {
            if (res?.success && res.weights && res.weights.engineVersion === 'v12-4engine-selfopt') {
              const localW = getLearnedWeights();
              if ((res.weights.learningRounds || 0) > (localW?.learningRounds || 0)) {
                saveLearnedWeights(res.weights);
                if (Array.isArray(res.matrix)) saveBayesianTransitionMatrix(res.matrix);
                setLearnedWeights({ ...getLearnedWeights() });
              }
            }
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Failed to load official Daman data:', err);
    } finally {
      isFetchingRef.current = false;
      if (isManualRefresh) setIsRefreshing(false);
    }
  }, [selectedGame, totalDuration]);

  // Handle new round settlement & trigger self-learning adaptation (sequential-safe across multi-draw catchups)
  const handleNewResultArrival = (newDraw, overrideHist = null, overrideWeights = null) => {
    const currentWeights = overrideWeights || learnedWeightsRef.current;
    const currentMode = predictionModeRef.current;
    const currentTarget = targetTypeRef.current;
    const activeGame = selectedGameRef.current;
    const currentHist = Array.isArray(overrideHist) ? overrideHist : historyListRef.current;
    const settledIssue = String(newDraw.issueNumber);

    // Strictly match prediction generated FOR this exact settled issue (never mis-grade with stale prediction!)
    let activePred = predictionByIssueRef.current.get(settledIssue)
      || (predictionRef.current?.targetIssue === settledIssue ? predictionRef.current : null);
    let priorOnlySlice = null;
    if (Array.isArray(currentHist) && currentHist.length >= 3) {
      priorOnlySlice = currentHist.filter(h => {
        try { return BigInt(h.issueNumber) < BigInt(settledIssue); }
        catch { return String(h.issueNumber) < settledIssue; }
      });
    }
    if (!activePred && priorOnlySlice && priorOnlySlice.length >= 3) {
      activePred = generatePrediction(priorOnlySlice, currentMode, currentTarget, currentWeights);
    }
    const classified = classifyNumber(newDraw.number);

    // 1. Online reinforcement learning: update BOTH active field & secondary field cleanly in RAM
    let freshWeights = currentWeights;
    if (activePred) {
      freshWeights = updateLearningFromOutcome(activePred, newDraw);
      const otherField = currentTarget === 'bigSmall' ? 'oddEven' : 'bigSmall';
      if (priorOnlySlice && priorOnlySlice.length >= 3) {
        try {
          const otherPred = generatePrediction(priorOnlySlice, currentMode, otherField, freshWeights, { singleFieldOnly: true });
          freshWeights = updateLearningFromOutcome(otherPred, newDraw);
        } catch {}
      }
      freshWeights = { ...freshWeights, activeField: currentTarget };
      saveLearnedWeights(freshWeights);
      learnedWeightsRef.current = freshWeights;
      setLearnedWeights({ ...freshWeights });
    }

    const updatedHist = [
      newDraw,
      ...(currentHist || []).filter(h => h.issueNumber !== newDraw.issueNumber && matchesGamePrefix(h.issueNumber, activeGame))
    ].slice(0, 25000);

    // 2. Continuous local data persistence: append confirmed result to game-scoped historical memory
    setHistoryList(currentHistory => {
      const merged = [
        newDraw,
        ...currentHistory.filter(h => h.issueNumber !== newDraw.issueNumber && matchesGamePrefix(h.issueNumber, activeGame))
      ].slice(0, 25000);
      try {
        localStorage.setItem(getAccumStorageKey(activeGame), JSON.stringify(merged.slice(0, 2500)));
      } catch {}
      return merged;
    });

      // Track settled prediction win/loss & audio/visual alert
      if (activePred && activePred.action === 'CONFIRMED_BET') {
        const actualTarget = classified.bigSmall;
        const isWin = activePred.prediction === actualTarget;
        if (isWin) {
          soundManager.playWin();
          confetti({
            particleCount: 85,
            spread: 75,
            origin: { y: 0.6 }
          });
        } else {
          soundManager.playWarning();
        }
      }

    // 4. Real-time MongoDB & WAL Settlement Persistence (Every single prediction round is committed)
    try {
      const actualTarget = currentTarget === 'bigSmall' ? classified.bigSmall : classified.oddEven;
      const isSkip = !activePred || activePred.action === 'NO_CLEAR_SIGNAL' || activePred.action === 'WAIT_SKIP' || activePred.prediction === 'NO CLEAR SIGNAL';
      const isWin = isSkip ? null : (activePred?.prediction === actualTarget);
      const predictedNumber = activePred?.predictedNumber ?? activePred?.topNumber?.number ?? null;
      const predictedNumberProb = activePred?.predictedNumberProb ?? activePred?.topNumber?.prob ?? null;
      const probPercent = activePred?.probabilityPercent ?? activePred?.confidence ?? 50;

      const payload = {
        targetIssue: String(newDraw.issueNumber),
        gameCode: activeGame,
        predicted: activePred?.prediction || 'NO CLEAR SIGNAL',
        predictedNumber,
        predictedNumberProb,
        actual: actualTarget,
        actualNumber: classified.number,
        probA: activePred?.ensembleProbA ?? ((activePred?.probabilities?.sideA ?? 50) / 100),
        probabilityPercent: probPercent,
        confidence: activePred?.confidence || 50,
        action: activePred?.action || 'NO_CLEAR_SIGNAL',
        edgeStatus: activePred?.edgeStatus || null,
        regime: activePred?.algorithmInsight?.regimeTag || activePred?.regime || null,
        isWin,
        predictionMode: currentMode,
        targetType: currentTarget,
        signals: activePred?.signals || null,
        causal7Feat: activePred?.causal7Feat || null,
        causal10Feat: activePred?.causal10Feat || null,
        fourEnginePipeline: activePred?.fourEnginePipeline || null,
        algorithmInsight: activePred?.algorithmInsight || null,
        lastDrawnNumber: activePred?.lastDrawnNumber ?? currentHist?.[0]?.number ?? null,
        rawDraw: newDraw
      };

      const optimisticAudit = {
        ...payload,
        timestamp: Date.now(),
        exactHit: predictedNumber !== null && Number(predictedNumber) === classified.number
      };
      setLiveAudits(prev => [optimisticAudit, ...prev.filter(a => a.targetIssue !== payload.targetIssue)].slice(0, 1000));

      recordPredictionSettlement(payload).then((settleRes) => {
        if (settleRes?.learnedWeights && typeof settleRes.learnedWeights === 'object') {
          setLearnedWeights(prev => {
            const prevRounds = prev?.learningRounds || 0;
            const srvRounds = settleRes.learnedWeights.learningRounds || 0;
            if (
              prev?.engineVersion === settleRes.learnedWeights.engineVersion &&
              prevRounds === srvRounds &&
              prev?.lastTrainedIssue === settleRes.learnedWeights.lastTrainedIssue
            ) {
              return prev;
            }
            if (settleRes.learnedWeights.engineVersion === 'v12-4engine-selfopt' && srvRounds > prevRounds) {
              saveLearnedWeights(settleRes.learnedWeights);
              if (Array.isArray(settleRes.matrix)) saveBayesianTransitionMatrix(settleRes.matrix);
              return { ...settleRes.learnedWeights };
            }
            return prev;
          });
        }
        fetchPredictionAudits(1000, activeGame).then(res => {
          if (res?.success && Array.isArray(res.audits) && activeGame === selectedGameRef.current) {
            setLiveAudits(res.audits);
          }
        }).catch(() => {});
      });
    } catch (e) {
      console.warn('Real-time settlement sync error:', e);
    }
    return { updatedWeights: freshWeights, updatedHist };
  };
  handleNewResultArrivalRef.current = handleNewResultArrival;

  // On initial mount: hydrate persistent online-learned brain & Bayesian 10x10 matrix from RAM/server
  useEffect(() => {
    let isMounted = true;
    fetchServerLearningState().then(res => {
      if (!isMounted || !res?.success || !res.weights) return;
      const localW = getLearnedWeights();
      const srvRounds = res.weights.learningRounds || 0;
      const locRounds = localW?.learningRounds || 0;
      const isV12Server = res.weights.engineVersion === 'v12-4engine-selfopt';
      if (isV12Server && (srvRounds > locRounds || localW?.engineVersion !== 'v12-4engine-selfopt' || !(localW?.recentLearningReceipts?.length))) {
        const mergedWeights = {
          ...localW,
          ...res.weights,
          recentLearningReceipts: (res.weights.recentLearningReceipts?.length ? res.weights.recentLearningReceipts : localW?.recentLearningReceipts) || []
        };
        saveLearnedWeights(mergedWeights);
        const cleanReloaded = getLearnedWeights();
        if (Array.isArray(res.matrix)) {
          saveBayesianTransitionMatrix(res.matrix);
        }
        if (
          cleanReloaded.learningRounds !== locRounds ||
          cleanReloaded.engineVersion !== localW?.engineVersion ||
          cleanReloaded.fullHistoryWarmupCount !== localW?.fullHistoryWarmupCount
        ) {
          setLearnedWeights({ ...cleanReloaded });
        }
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  // Asynchronous non-blocking in-memory catch-up & history-growth warmup across BOTH BIG/SMALL and ODD/EVEN
  useEffect(() => {
    if (!historyList || historyList.length < 15) return;
    let cancelled = false;
    const timerId = setTimeout(() => {
      if (cancelled) return;
      try {
        const curW = getLearnedWeights();
        const updated = needsInMemoryWarmup(curW, historyList.length)
          ? warmupInMemoryLearning(historyList, 'all')
          : (replayUntrainedHistory(historyList, predictionModeRef.current, 'bigSmall'),
             replayUntrainedHistory(historyList, predictionModeRef.current, 'oddEven'));
        if (
          !cancelled &&
          updated &&
          (updated.learningRounds !== curW?.learningRounds ||
           updated.fullHistoryWarmupCount !== curW?.fullHistoryWarmupCount ||
           updated.engineVersion !== curW?.engineVersion ||
           (updated.neuralMlpByField?.bigSmall?.updates || 0) !== (curW?.neuralMlpByField?.bigSmall?.updates || 0) ||
           (updated.fourEngineStatsByField?.bigSmall?.metrics?.E4?.total || 0) !== (curW?.fourEngineStatsByField?.bigSmall?.metrics?.E4?.total || 0))
        ) {
          setLearnedWeights({ ...updated });
        }
      } catch (e) {
        console.warn('Continuous self-training sync error:', e);
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timerId);
    };
  }, [historyList]);

  // Immediate live BIG/SMALL + Numbers prediction + non-blocking cached chunked walk-forward audit
  useEffect(() => {
    if (!historyList || historyList.length === 0) {
      setPrediction(null);
      setPerformance(null);
      return;
    }

    const pred = generatePrediction(historyList, predictionMode, 'bigSmall', learnedWeights, { singleFieldOnly: true });
    if (pred?.targetIssue) {
      predictionByIssueRef.current.set(String(pred.targetIssue), pred);
      if (predictionByIssueRef.current.size > 50) {
        const oldestKey = predictionByIssueRef.current.keys().next().value;
        predictionByIssueRef.current.delete(oldestKey);
      }
    }
    setPrediction(pred);

    const headIssue = String(historyList[0]?.issueNumber || '');
    const perfKey = `${headIssue}_${historyList.length}_${predictionMode}_bigSmall_${learnedWeights?.learningRounds || 0}`;
    if (perfCacheRef.current.has(perfKey)) {
      setPerformance(perfCacheRef.current.get(perfKey));
      return;
    }

    let cancelled = false;
    evaluateHistoryPerformanceAsync(historyList, predictionMode, 'bigSmall', learnedWeights, 500, {
      chunkBudgetMs: 10,
      shouldCancel: () => cancelled
    }).then(perf => {
      if (cancelled || !perf) return;
      perfCacheRef.current.set(perfKey, perf);
      if (perfCacheRef.current.size > 8) {
        const oldest = perfCacheRef.current.keys().next().value;
        perfCacheRef.current.delete(oldest);
      }
      setPerformance(perf);
    }).catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [historyList, predictionMode, learnedWeights]);

  // On startup & whenever selectedGame changes: isolate local cache + load deep server history & live audits
  useEffect(() => {
    let isMounted = true;
    prevIssueRef.current = null;
    prevActiveIssueRef.current = null;
    gameStateRef.current = null;
    lastRefreshedIssueRef.current = '';
    setHistoryList(getInitialHistory(selectedGame));
    setLiveAudits([]);

    fetchFullDayServerHistory(25000, selectedGame).then(res => {
      if (!isMounted || !res?.success || !Array.isArray(res.list) || res.list.length === 0) return;
      const cleanServer = res.list.filter(x => matchesGamePrefix(x?.issueNumber, selectedGame));
      if (cleanServer.length === 0) return;

      setHistoryList(prev => {
        const combined = [];
        const seen = new Set();
        for (const item of prev) {
          if (!item?.issueNumber || !matchesGamePrefix(item.issueNumber, selectedGame)) continue;
          if (!seen.has(item.issueNumber)) {
            combined.push(item);
            seen.add(item.issueNumber);
          }
        }
        for (const item of cleanServer) {
          if (!seen.has(item.issueNumber)) {
            combined.push(item);
            seen.add(item.issueNumber);
          }
          if (combined.length >= 25000) break;
        }

        const activeCleanList = sortHistoryDesc(combined);
        if (!hasHistoryChanged(prev, activeCleanList)) return prev;
        try {
          localStorage.setItem(getAccumStorageKey(selectedGame), JSON.stringify(activeCleanList.slice(0, 2500)));
        } catch {}
        return activeCleanList;
      });
    }).catch(() => {});

    fetchPredictionAudits(1000, selectedGame).then(res => {
      if (isMounted && res?.success && Array.isArray(res.audits)) {
        setLiveAudits(res.audits);
      }
    }).catch(() => {});

    return () => { isMounted = false; };
  }, [selectedGame]);

  // Background safety polling (every 6 seconds for zero lag)
  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData();
    }, 6000);
    return () => clearInterval(interval);
  }, [loadData]);

  loadDataRef.current = loadData;

  // Ultra-smooth, non-stuttering monotonic countdown tick synced to Daman UTC schedule
  useEffect(() => {
    const updateCountdown = () => {
      const serverNow = Date.now() + (serverClockOffsetRef.current || 0);
      const durationMs = totalDuration * 1000;

      // Exact cycle boundaries aligned strictly to UTC midnight
      const cycleEnd = (Math.floor(serverNow / durationMs) + 1) * durationMs;
      const cycleStart = cycleEnd - durationMs;
      const remainingMs = Math.max(0, cycleEnd - serverNow);

      // Countdown smoothly from totalDuration down to 1
      const remSec = Math.max(0, Math.min(totalDuration, Math.ceil(remainingMs / 1000)));

      // Deterministic issue period calculation from UTC midnight
      const cycleStartDate = new Date(cycleStart);
      const midnightUTC = Date.UTC(cycleStartDate.getUTCFullYear(), cycleStartDate.getUTCMonth(), cycleStartDate.getUTCDate());
      const secSinceMidnightUTC = Math.floor((cycleStart - midnightUTC) / 1000);
      const currentDrawIdx = Math.floor(secSinceMidnightUTC / totalDuration) + 1;
      const yyyymmdd = cycleStartDate.toISOString().slice(0, 10).replace(/-/g, '');
      const codePrefix = getGamePrefix(selectedGame);

      // Align active and next issues with official live game state when available
      const serverState = gameStateRef.current;
      const hasLiveServerMatch = serverState?.success && serverState?.current?.issueNumber &&
        Math.abs((serverState?.current?.endTime || 0) - cycleEnd) < 2500;

      let activeIssue = hasLiveServerMatch
        ? serverState.current.issueNumber
        : `${yyyymmdd}${codePrefix}${String(currentDrawIdx).padStart(4, '0')}`;

      // Guarantee activeIssue is strictly aligned to the next upcoming draw after latest history
      const latestIssue = historyListRef.current?.[0]?.issueNumber;
      if (latestIssue && matchesGamePrefix(latestIssue, selectedGame)) {
        try {
          const nextAfterHistory = (BigInt(latestIssue) + 1n).toString();
          if (!hasLiveServerMatch || BigInt(activeIssue) <= BigInt(latestIssue)) {
            activeIssue = nextAfterHistory;
          }
        } catch {}
      }

      let nextIssue = (hasLiveServerMatch && serverState?.next?.issueNumber)
        ? serverState.next.issueNumber
        : `${yyyymmdd}${codePrefix}${String(currentDrawIdx + 1).padStart(4, '0')}`;

      try {
        if (BigInt(nextIssue) <= BigInt(activeIssue)) {
          nextIssue = (BigInt(activeIssue) + 1n).toString();
        }
      } catch {}

      // ONLY update React state when the second value ACTUALLY changes!
      if (remSec !== lastSecondRef.current) {
        lastSecondRef.current = remSec;
        setRemainingSeconds(remSec);

        if (activeIssue !== prevActiveIssueRef.current) {
          prevActiveIssueRef.current = activeIssue;
          setCurrentPeriod(activeIssue);
          setNextPeriod(nextIssue);
          // Immediate zero-latency trigger on round rollover
          if (loadDataRef.current) {
            loadDataRef.current();
          }
        }

        // Fetch settled draw at remSec = totalDuration - 2, with fast retries at -4 and -7
        if (remSec === totalDuration - 2 || remSec === totalDuration - 4 || remSec === totalDuration - 7) {
          loadDataRef.current();
        }

        // Audio beeps for last 5 seconds (lock phase)
        if (remSec <= 5 && remSec > 0) {
          soundManager.playWarning();
        }

        // Voice announcement at 12 seconds remaining
        const currentPred = predictionRef.current;
        if (remSec === 12 && currentPred && activeIssue !== lastSpokenPeriodRef.current) {
          soundManager.speakPrediction(
            currentPred.prediction,
            currentPred.confidence,
            currentPred.action,
            currentPred.topNumber?.number,
            currentPred.badge === 'HIGH_CONVICTION' || currentPred.badge === 'ULTRA_SNIPER'
          );
          lastSpokenPeriodRef.current = activeIssue;
        }
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 100);
    return () => clearInterval(interval);
  }, [totalDuration, selectedGame]);

  // Audio toggles & memoized callbacks so 1s timer ticks never re-render heavy child panels
  const handleToggleSound = useCallback(() => {
    setSoundEnabled(soundManager.toggleSound());
  }, []);

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled(soundManager.toggleVoice());
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setLanguage(prev => (prev === 'hi' ? 'en' : 'hi'));
  }, []);

  const handleOpenManual = useCallback(() => setIsManualOpen(true), []);
  const handleRefresh = useCallback(() => loadData(true), [loadData]);

  // Manual result entry
  const handleAddManualResult = useCallback((newItem) => {
    const updated = [newItem, ...historyListRef.current];
    setHistoryList(updated);
    setCurrentPeriod(newItem.issueNumber);
    try {
      setNextPeriod((BigInt(newItem.issueNumber) + 1n).toString());
    } catch {
      setNextPeriod('Next');
    }
    if (handleNewResultArrivalRef.current) {
      handleNewResultArrivalRef.current(newItem);
    }
  }, []);

  return (
    <div style={{ maxWidth: '1420px', margin: '0 auto', padding: '16px 20px 40px' }}>
      
      {/* Top Navigation */}
      <Header
        selectedGame={selectedGame}
        onSelectGame={setSelectedGame}
        isLive={isLive}
        dataSource={dataSource}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onOpenManual={handleOpenManual}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      {/* 1. Live Countdown & Period Bar (Synced to Daman Server) */}
      <LiveTimerCard
        currentPeriod={currentPeriod}
        nextPeriod={nextPeriod}
        remainingSeconds={remainingSeconds}
        totalDuration={totalDuration}
        lastResult={historyList[0]}
        language={language}
      />

      {/* 2. Hero Prediction Showcase (BIG/SMALL + Numbers Left) + Live Round History & Audit (Right) */}
      <div className="hero-with-history-grid">
        <PredictionHero
          predictionData={prediction}
          targetPeriod={currentPeriod}
          language={language}
          predictionMode={predictionMode}
          onTogglePredictionMode={setPredictionMode}
        />

        <HistoryTable
          heroSidebar
          historyList={historyList}
          historyLogs={performance?.logs}
          liveAudits={liveAudits}
          targetType={targetType}
          language={language}
        />
      </div>

      <ManualModal
        isOpen={isManualOpen}
        onClose={() => setIsManualOpen(false)}
        onAddResult={handleAddManualResult}
        lastPeriod={currentPeriod}
        language={language}
      />

      {/* Footer Disclaimer */}
      <footer style={{
        textAlign: 'center',
        padding: '18px 0 8px',
        borderTop: '1px solid var(--border-subtle)',
        fontSize: '0.73rem',
        color: '#64748b'
      }}>
        <p>
          {language === 'hi' 
            ? 'अस्वीकरण: यह सॉफ्टवेयर केवल सांख्यिकीय BIG/SMALL और नंबर पैटर्न विश्लेषण के लिए है — किसी जीत की गारंटी नहीं है।'
            : 'Disclaimer: Quantitative BIG/SMALL and digit pattern analytics only — no wins are guaranteed.'}
        </p>
      </footer>

    </div>
  );
}
