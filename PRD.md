# Project Requirements Document (PRD) — Wingo Predictor & Real-Time Continuous Learning Engine

## Executive Summary
This document defines the production requirements, statistical models, real-time data ingestion pipelines, and continuous self-learning mechanisms for the WinGo Predictor & Quantitative Analytics Suite. The goal is to maximize statistical prediction edge, eliminate API desynchronization/lag, cover every single round without skips, and maintain a 100% transparent verifiable track record.

## Core Directives & Ralph Loop Rules
1. **Single-Task Execution Boundary:** Execute exactly ONE atomic task per turn/iteration.
2. **Externalized Memory as Truth:** All state, past lessons, and pending tasks are persisted to `PRD.md` and `progress.txt`.
3. **Verification Before Mark Done:** Every task must pass automated unit tests or backtests before being marked `[x]`.
4. **Append-Only Progress:** Never delete historical entries in `progress.txt`.
5. **Atomic Git Commit:** Every completed task must be committed to git.

---

## Tasks Breakdown

### Phase 1: Real-Time API Data Synchronization & Lag Elimination
- [x] 1.1: Initialize Ralph Loop memory (`PRD.md` & `progress.txt`) and repository audit
- [x] 1.2: Fix Historical Contiguity Truncation in `src/App.jsx` (stop discarding valid history when a non-critical round gap occurs)
- [x] 1.3: Eliminate API Polling Lag & Network Deadlocks in `src/utils/api.js` and `src/App.jsx` with redundant fast-race fetching and countdown synchronization

### Phase 2: Quantitative Prediction Engine & Statistical Accuracy Optimization
- [x] 2.1: Enhance Bayesian Digit Transition Dynamics and Dirichlet priors in `src/utils/engine.js` with verified online feedback
- [x] 2.2: Optimize Multi-Model Confluence Ensemble (Markov + Omission Hazard + Streak Dynamics + Parity Clusters) to maximize Big/Small & Odd/Even win-rate
- [x] 2.3: Upgrade Golden Basket & VIP Number Generation to guarantee 100% mathematical consistency with predicted Big/Small and Odd/Even

### Phase 3: Continuous Coverage & Transparent Real-Time Tracking
- [x] 3.1: Enforce continuous prediction generation on EVERY round in `mode = 'all'` with zero missing rounds and real-time round ID alignment
- [x] 3.2: Implement robust real-time WIN/LOSS settlement and persistent metrics dashboard tracking actual accuracy, Brier score, and profit drawdown

### Phase 4: Large-Scale Backtesting, Verification & Production Deployment
- [x] 4.1: Run 1,000+ round chronological walk-forward backtest suite and verify model calibration, edge, and execution stability
- [x] 4.2: Build verification & production readiness report

### Phase 5: Real-Time Live Data 5-Minute In-Flight Audit & Ground-Truth Calibration
- [x] 5.1: Run 5-minute live in-flight auditor script (`scripts/live_audit_5min.js`) testing 10 consecutive live rounds against Daman/AR-Lottery API
- [x] 5.2: Root-cause diagnosis of real-world live loss rounds and recalibrate sub-model ensemble weights
- [x] 5.3: Verify live accuracy improvements and commit production fixes

### Phase 6: Complete Every-Round Coverage, Deep Historical Analytics, Walk-Forward Optimization & Total Transparency
- [x] 6.1: Upgrade storage & server endpoints (`server/storage.js`, `api/*`, `vite.config.js`, `learningDaemon.js`) for game-isolated deep retention, every-round prediction without skips, and clean audit persistence
- [x] 6.2: Build `analyzeFullHistoricalDataset` & `optimizeEnsembleWalkForward` in `statisticalEngine.js` analyzing all available draws (frequencies, gaps, sequences, patterns, trends, probabilities)
- [x] 6.3: Upgrade `engine.js` with Brier-loss Hedge online optimization and purge all fabricated/guaranteed-win claims (`CrowdLiquidity`, fake `91.1%`/`+₹512`)
- [x] 6.4: Upgrade live dashboard (`App.jsx`, `PredictionHero.jsx`, `HistoricalDeepAnalytics.jsx`, `HistoryTable.jsx`, `AccuracyMetrics.jsx`, `MartingaleModal.jsx`) with full transparent WIN/LOSS history
- [x] 6.5: Add automated tests for every-round coverage & historical analytics, verify `npm test`, `npm run build`, `oxlint`, and run a live API verification check
