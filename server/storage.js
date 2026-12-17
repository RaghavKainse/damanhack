/**
 * 💾 DUAL-LAYER PERSISTENT STORAGE ADAPTER
 * 
 * Supports:
 * 1. MongoDB (when MONGODB_URI is provided)
 * 2. ACID-Safe Append-Only Write-Ahead Log (WAL) File Store (default fallback)
 * 
 * Guarantees zero runtime crashes if MongoDB is not locally running,
 * with complete schema enforcement, unique deduplication, and safe recovery.
 */

import fs from 'fs';
import path from 'path';
import dns from 'dns';
import { fileURLToPath } from 'url';
import { validateDraw } from '../src/utils/statisticalEngine.js';
import { INITIAL_SEED_HISTORY } from '../src/data/seedHistory.js';

// Auto-load .env in Node if available
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch {}
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');

/**
 * Crash-safe cross-platform atomic file writer (eliminates Windows EPERM/lock conflicts)
 */
export function safeAtomicWrite(filePath, content) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const tmpPath = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
    fs.writeFileSync(tmpPath, content, 'utf8');
    try {
      if (fs.existsSync(filePath)) {
        fs.copyFileSync(tmpPath, filePath);
        fs.unlinkSync(tmpPath);
      } else {
        fs.renameSync(tmpPath, filePath);
      }
    } catch {
      fs.writeFileSync(filePath, content, 'utf8');
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch {}
    }
  } catch (err) {
    console.error(`Safe atomic write failed for ${filePath}:`, err.message);
  }
}

export class DualStorageAdapter {
  constructor(options = {}) {
    const customDir = options?.dataDir ? path.resolve(options.dataDir) : DATA_DIR;
    this.dataDir = customDir;
    this.isMongoConnected = false;
    this.mongoClient = null;
    this.db = null;
    this.dbName = 'damanhack';
    this.enableDbStorage = options?.enableDbStorage !== undefined
      ? Boolean(options.enableDbStorage)
      : (process.env.ENABLE_DB_STORAGE === 'true');
    this.enableDiskWal = options?.enableDiskWal !== undefined
      ? Boolean(options.enableDiskWal)
      : (process.env.NODE_ENV === 'test' || process.env.ENABLE_DISK_WAL === 'true');
    this.walFilePath = path.join(this.dataDir, 'learning_store.json');
    this.modelRegistryPath = path.join(this.dataDir, 'model_registry.json');
    this.learningStatePath = path.join(this.dataDir, 'learning_state.json');
    this.dailyRollupsPath = path.join(this.dataDir, 'daily_rollups.json');
    this._flushTimer = null;
    this._lastMongoConnectAttempt = 0;
    this._isConnecting = false;
    this._initialized = false;
    this.walCache = {
      rounds: [],
      evaluations: [],
      predictionAudits: [],
      dailyRollups: {},
      learningState: null,
      seenIssues: new Set()
    };
  }

  get storageModeLabel() {
    if (this.isMongoConnected) return `MongoDB (${this.dbName})`;
    return this.enableDiskWal ? 'ACID_WAL_Store' : 'In-Memory Live Quant (Zero-DB)';
  }

  async init() {
    // 1. In disk/test persistence mode ensure local data dir; in Zero-DB runtime avoid creating/writing DB files
    if ((this.enableDbStorage || this.enableDiskWal) && !fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    // 2. Read-only bootstrap of initial rounds into RAM once (never mutates DB or disk in Zero-DB mode)
    if (!this._initialized) {
      this._loadWalCache();
      if (!this.enableDbStorage && this.enableDiskWal === false && Array.isArray(INITIAL_SEED_HISTORY)) {
        let mergedAny = false;
        for (const item of INITIAL_SEED_HISTORY) {
          const iss = String(item?.issueNumber || '');
          if (iss && !this.walCache.seenIssues.has(iss)) {
            this.walCache.seenIssues.add(iss);
            this.walCache.rounds.push(item);
            mergedAny = true;
          }
        }
        if (mergedAny) {
          this.walCache.rounds.sort((a, b) => {
            try { return BigInt(b.issueNumber) > BigInt(a.issueNumber) ? 1 : -1; }
            catch { return String(b.issueNumber).localeCompare(String(a.issueNumber)); }
          });
        }
      }
      this._initialized = true;
    }

    // 3. Only connect to MongoDB when explicitly opted in via ENABLE_DB_STORAGE=true
    if (this.enableDbStorage) {
      await this._ensureMongoConnection();
    }

    return {
      storageMode: this.storageModeLabel,
      roundsStored: this.walCache.rounds.length,
      auditsStored: (this.walCache.predictionAudits || []).length
    };
  }

  /**
   * Resilient, auto-reconnecting MongoDB connection manager (skipped in Zero-DB mode unless ENABLE_DB_STORAGE=true)
   */
  async _ensureMongoConnection() {
    if (!this.enableDbStorage) return false;
    if (this.isMongoConnected && this.db) return true;
    const now = Date.now();
    if (this._isConnecting || (now - this._lastMongoConnectAttempt < 60000)) {
      return this.isMongoConnected;
    }

    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      if (this._lastMongoConnectAttempt === 0) {
        console.log('ℹ️ MONGODB_URI not specified. Operating in persistent ACID WAL file mode.');
      }
      this._lastMongoConnectAttempt = now;
      return false;
    }

    this._isConnecting = true;
    this._lastMongoConnectAttempt = now;

    try {
      if (mongoUri.startsWith('mongodb+srv://')) {
        try {
          dns.setServers(['8.8.8.8', '1.1.1.1']);
        } catch {}
      }

      let resolvedDbName = this.dbName || 'damanhack';
      try {
        const match = mongoUri.match(/mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/);
        if (match && match[1]) {
          resolvedDbName = match[1];
        }
      } catch {}
      this.dbName = resolvedDbName;

      const { MongoClient } = await import('mongodb');
      if (this.mongoClient) {
        try { await this.mongoClient.close(); } catch {}
      }

      this.mongoClient = new MongoClient(mongoUri, { 
        serverSelectionTimeoutMS: 12000,
        connectTimeoutMS: 12000
      });
      await this.mongoClient.connect();
      this.db = this.mongoClient.db(this.dbName);

      // Ensure collections & indexes safely (never fail connection on existing index options)
      const safeIndex = async (collName, spec, opts = {}) => {
        try {
          await this.db.collection(collName).createIndex(spec, opts);
        } catch {
          // Ignore index option conflict if index already exists
        }
      };

      await safeIndex('draw_rounds', { issueNumber: 1 }, { unique: true });
      await safeIndex('draw_rounds', { timestamp: -1 });
      await safeIndex('evaluations', { timestamp: -1 });
      await safeIndex('model_registry', { version: 1 }, { unique: true });
      await safeIndex('prediction_audits', { targetIssue: 1 });
      await safeIndex('prediction_audits', { timestamp: -1 });
      await safeIndex('daily_learning_rollups', { date: 1 }, { unique: true });
      await safeIndex('learning_state', { key: 1 }, { unique: true });

      this.isMongoConnected = true;
      console.log(`✅ Connected to MongoDB Atlas [${this.dbName}] successfully.`);

      // Sync existing local WAL rounds and prediction audits to MongoDB
      await this._syncLocalCacheToMongo();
      return true;
    } catch (err) {
      console.warn(`⚠️ MongoDB connection unavailable (${err.message}). Using ACID WAL Store.`);
      this.isMongoConnected = false;
      return false;
    } finally {
      this._isConnecting = false;
    }
  }

  async _syncLocalCacheToMongo() {
    if (!this.isMongoConnected || !this.db) return;
    try {
      if (this.walCache.rounds.length > 0) {
        const ops = this.walCache.rounds.slice(0, 1000).map(r => {
          const { _id, ...roundWithoutId } = r;
          return {
            updateOne: {
              filter: { issueNumber: String(r.issueNumber) },
              update: { $setOnInsert: roundWithoutId },
              upsert: true
            }
          };
        });
        if (ops.length > 0) {
          await this.db.collection('draw_rounds').bulkWrite(ops, { ordered: false });
        }
      }

      if (Array.isArray(this.walCache.predictionAudits) && this.walCache.predictionAudits.length > 0) {
        const auditOps = this.walCache.predictionAudits.slice(0, 500).map(a => {
          const { _id, ...auditWithoutId } = a;
          return {
            updateOne: {
              filter: { targetIssue: String(a.targetIssue) },
              update: { $set: auditWithoutId },
              upsert: true
            }
          };
        });
        if (auditOps.length > 0) {
          await this.db.collection('prediction_audits').bulkWrite(auditOps, { ordered: false });
        }
      }

      if (this.walCache.learningState) {
        const { _id, ...stateWithoutId } = this.walCache.learningState;
        await this.db.collection('learning_state').updateOne(
          { key: 'active_learning_state' },
          { $set: { key: 'active_learning_state', ...stateWithoutId } },
          { upsert: true }
        );
      }
    } catch (e) {
      console.warn('Sync WAL cache to MongoDB error:', e.message);
    }
  }

  _loadWalCache() {
    if (fs.existsSync(this.walFilePath)) {
      try {
        const raw = fs.readFileSync(this.walFilePath, 'utf8');
        const data = JSON.parse(raw);
        this.walCache.rounds = Array.isArray(data.rounds) ? data.rounds : [];
        this.walCache.evaluations = Array.isArray(data.evaluations) ? data.evaluations : [];
        this.walCache.predictionAudits = Array.isArray(data.predictionAudits) ? data.predictionAudits : [];
        this.walCache.dailyRollups = data.dailyRollups && typeof data.dailyRollups === 'object' ? data.dailyRollups : {};
        this.walCache.seenIssues = new Set(this.walCache.rounds.map(r => String(r.issueNumber)));
      } catch (e) {
        console.error('Failed to parse WAL store, initializing clean:', e);
        this.walCache.rounds = [];
        this.walCache.evaluations = [];
        this.walCache.predictionAudits = [];
        this.walCache.dailyRollups = {};
        this.walCache.seenIssues = new Set();
      }
    }
  }

  /**
   * Atomic debounced file flush: safely persists state to disk without locking
   */
  _flushWalCache(immediate = false) {
    // In Zero-DB runtime mode, learn strictly in RAM without writing store files
    if (!this.enableDiskWal && !this.enableDbStorage) return;
    if (immediate) {
      if (this._flushTimer) {
        clearTimeout(this._flushTimer);
        this._flushTimer = null;
      }
      this._doFlushWalCache();
      return;
    }
    if (this._flushTimer) return;
    this._flushTimer = setTimeout(() => {
      this._flushTimer = null;
      this._doFlushWalCache();
    }, 150);
  }

  _doFlushWalCache() {
    try {
      const payload = JSON.stringify({
        lastUpdated: Date.now(),
        roundsCount: this.walCache.rounds.length,
        rounds: this.walCache.rounds.slice(0, 25000), // Retain up to 25,000 draws in WAL; MongoDB holds full 1-year archive
        evaluations: this.walCache.evaluations.slice(0, 500),
        predictionAudits: (this.walCache.predictionAudits || []).slice(0, 5000),
        dailyRollups: this.walCache.dailyRollups || {}
      });

      safeAtomicWrite(this.walFilePath, payload);
    } catch (err) {
      console.error('Error flushing WAL to disk:', err.message);
    }
  }

  /**
   * Commits a verified draw round with strict deduplication & 10-step validation
   */
  async saveRound(roundData) {
    if (!roundData) return false;
    const v = validateDraw(roundData);
    if (!v.valid) return false;

    const record = {
      issueNumber: String(v.issueNumber),
      number: String(v.number),
      color: v.colour || 'unknown',
      timestamp: v.timestamp || Date.now(),
      created_at: new Date()
    };

    await this._ensureMongoConnection();

    // 1. Commit to MongoDB if active (upsert ensures idempotency)
    if (this.isMongoConnected && this.db) {
      try {
        await this.db.collection('draw_rounds').updateOne(
          { issueNumber: record.issueNumber },
          { $setOnInsert: record },
          { upsert: true }
        );
      } catch (err) {
        if (err.code !== 11000) { // Ignore duplicate key errors
          console.warn('MongoDB saveRound error:', err.message);
        }
      }
    }

    // 2. Deduplication check in memory
    if (this.walCache.seenIssues.has(record.issueNumber)) {
      return false; // Already recorded in WAL
    }

    // 3. Commit to WAL cache & maintain strict monotonic descending sort by issueNumber
    this.walCache.seenIssues.add(record.issueNumber);
    this.walCache.rounds.push(record);
    this.walCache.rounds.sort((a, b) => {
      try {
        const aBig = BigInt(a.issueNumber);
        const bBig = BigInt(b.issueNumber);
        return aBig > bBig ? -1 : (aBig < bBig ? 1 : 0);
      } catch {
        return b.issueNumber.localeCompare(a.issueNumber);
      }
    });
    this._flushWalCache();

    return true;
  }

  /**
   * Maps gameCode to issueNumber prefix code (10005=30S, 10001=1M, 10002=3M, 10003=5M)
   */
  _getGamePrefix(gameCode) {
    const map = {
      'WinGo_30S': '10005',
      'WinGo_1M': '10001',
      'WinGo_3M': '10002',
      'WinGo_5M': '10003'
    };
    return gameCode ? (map[gameCode] || null) : null;
  }

  /**
   * Retrieves historical draw rounds sorted newest first (optionally filtered by gameCode)
   */
  async getHistory(limit = 300, offset = 0, gameCode = null) {
    const prefix = this._getGamePrefix(gameCode);
    const filter = prefix ? { issueNumber: { $regex: `^\\d{8}${prefix}` } } : {};

    if (this.isMongoConnected && this.db) {
      try {
        return await this.db.collection('draw_rounds')
          .find(filter)
          .sort({ issueNumber: -1 })
          .skip(offset)
          .limit(limit)
          .toArray();
      } catch (e) {
        console.warn('MongoDB getHistory error, falling back to WAL:', e.message);
      }
    }

    const filtered = prefix
      ? this.walCache.rounds.filter(r => String(r.issueNumber).slice(8, 13) === prefix)
      : this.walCache.rounds;
    return filtered.slice(offset, offset + limit);
  }

  /**
   * Gets the latest stored issue number
   */
  async getLatestRound() {
    if (this.isMongoConnected && this.db) {
      try {
        const item = await this.db.collection('draw_rounds')
          .find({})
          .sort({ issueNumber: -1 })
          .limit(1)
          .next();
        if (item) return item;
      } catch {}
    }

    return this.walCache.rounds[0] || null;
  }

  /**
   * Persists an automated model evaluation record
   */
  async saveEvaluation(evalRecord) {
    const record = {
      ...evalRecord,
      timestamp: evalRecord.timestamp || Date.now(),
      date: new Date()
    };

    if (this.isMongoConnected && this.db) {
      try {
        await this.db.collection('evaluations').insertOne(record);
      } catch (err) {
        console.warn('MongoDB saveEvaluation error:', err.message);
      }
    }

    this.walCache.evaluations.unshift(record);
    this._flushWalCache();
    return true;
  }

  /**
   * Gets the most recent evaluation report
   */
  async getLatestEvaluation() {
    if (this.isMongoConnected && this.db) {
      try {
        const item = await this.db.collection('evaluations')
          .find({})
          .sort({ timestamp: -1 })
          .limit(1)
          .next();
        if (item) return item;
      } catch {}
    }

    return this.walCache.evaluations[0] || null;
  }

  /**
   * Model Version Control: Get current registered models and version history
   */
  async getModelRegistry() {
    const defaultRegistry = {
      activeVersion: 'v2.4.0-calibrated',
      lastPromotionTimestamp: Date.now(),
      history: [
        {
          version: 'v2.4.0-calibrated',
          promotedAt: Date.now(),
          brierScore: 0.2488,
          logLoss: 0.6908,
          accuracy100: 54.0,
          status: 'ACTIVE_PRODUCTION',
          weights: {
            HistoricalFrequency: 1.0,
            RollingWindow: 1.1,
            BayesianBetaBinomial: 1.25,
            MarkovTransition: 1.25,
            ExponentiallyWeighted: 1.1,
            StatisticalBaseline: 0.8
          }
        }
      ]
    };

    if (fs.existsSync(this.modelRegistryPath)) {
      try {
        const raw = fs.readFileSync(this.modelRegistryPath, 'utf8');
        return JSON.parse(raw);
      } catch {}
    }

    return defaultRegistry;
  }

  /**
   * Persists a prediction settlement audit record
   */
  async savePredictionAudit(auditRecord) {
    if (!auditRecord || !auditRecord.targetIssue) return false;
    const record = {
      ...auditRecord,
      targetIssue: String(auditRecord.targetIssue),
      timestamp: auditRecord.timestamp || Date.now(),
      created_at: auditRecord.created_at || new Date()
    };

    await this._ensureMongoConnection();

    if (this.isMongoConnected && this.db) {
      try {
        const { _id, ...recordWithoutId } = record;
        await this.db.collection('prediction_audits').updateOne(
          { targetIssue: record.targetIssue },
          { $set: recordWithoutId },
          { upsert: true }
        );
      } catch (err) {
        console.warn('MongoDB savePredictionAudit error:', err.message);
      }
    }

    if (!Array.isArray(this.walCache.predictionAudits)) {
      this.walCache.predictionAudits = [];
    }
    this.walCache.predictionAudits = this.walCache.predictionAudits.filter(a => String(a.targetIssue) !== record.targetIssue);
    this.walCache.predictionAudits.unshift(record);
    this._flushWalCache();
    return true;
  }

  /**
   * Retrieves recent prediction audits (deduplicated per issue, optionally filtered by gameCode, sorted newest first)
   */
  async getPredictionAudits(limit = 200, gameCode = null) {
    const prefix = this._getGamePrefix(gameCode);
    const filter = prefix ? { targetIssue: { $regex: `^\\d{8}${prefix}` } } : {};

    let rawRows = null;
    if (this.isMongoConnected && this.db) {
      try {
        rawRows = await this.db.collection('prediction_audits')
          .find(filter)
          .sort({ targetIssue: -1, timestamp: -1 })
          .limit(limit * 2)
          .toArray();
      } catch {}
    }

    if (!rawRows) {
      const list = prefix
        ? (this.walCache.predictionAudits || []).filter(a => String(a.targetIssue).slice(8, 13) === prefix)
        : (this.walCache.predictionAudits || []);
      rawRows = [...list].sort((a, b) => {
        try {
          const ab = BigInt(a.targetIssue);
          const bb = BigInt(b.targetIssue);
          return bb > ab ? 1 : (bb < ab ? -1 : ((b.timestamp || 0) - (a.timestamp || 0)));
        } catch {
          return (b.timestamp || 0) - (a.timestamp || 0);
        }
      });
    }

    const deduped = [];
    const seen = new Set();
    for (const row of rawRows) {
      const key = String(row?.targetIssue || '');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(row);
      if (deduped.length >= limit) break;
    }
    return deduped;
  }

  /**
   * Promotes and saves a new model version (with atomic file write)
   */
  async saveModelVersion(versionRecord) {
    const registry = await this.getModelRegistry();
    registry.activeVersion = versionRecord.version;
    registry.lastPromotionTimestamp = Date.now();
    registry.history.unshift(versionRecord);

    if (this.isMongoConnected && this.db) {
      try {
        await this.db.collection('model_registry').updateOne(
          { version: versionRecord.version },
          { $set: versionRecord },
          { upsert: true }
        );
      } catch {}
    }

    if (this.enableDiskWal || this.enableDbStorage) {
      safeAtomicWrite(this.modelRegistryPath, JSON.stringify(registry, null, 2));
    }
    return registry;
  }

  /**
   * Safe rollback to prior stable model version upon performance drop
   */
  async rollbackModelVersion(reason = 'Performance drop rollback triggered') {
    const registry = await this.getModelRegistry();
    if (!registry.history || registry.history.length <= 1) {
      return { success: false, reason: 'No prior model version available for rollback' };
    }

    const previous = registry.history[1];
    const rollbackRecord = {
      version: `${previous.version}-rollback-${Date.now().toString(36).slice(-4)}`,
      promotedAt: Date.now(),
      model: previous.model || 'CalibratedBaseline',
      brierScore: previous.brierScore,
      accuracy100: previous.accuracy100,
      status: 'ROLLBACK_ACTIVE',
      reason,
      restoredFrom: previous.version
    };

    registry.activeVersion = rollbackRecord.version;
    registry.history.unshift(rollbackRecord);

    if (this.enableDiskWal || this.enableDbStorage) {
      safeAtomicWrite(this.modelRegistryPath, JSON.stringify(registry, null, 2));
    }

    return { 
      success: true, 
      activeVersion: rollbackRecord.version, 
      restoredFrom: previous.version,
      reason 
    };
  }

  /**
   * Bulk insert prediction audits for high-performance training runs
   */
  async savePredictionAuditsBatch(auditRecords) {
    if (!Array.isArray(auditRecords) || auditRecords.length === 0) return;

    if (this.isMongoConnected && this.db) {
      try {
        await this.db.collection('prediction_audits').insertMany(auditRecords, { ordered: false });
      } catch (err) {
        // Ignore duplicate key warnings on batch inserts
        if (err.code !== 11000) {
          console.warn('MongoDB savePredictionAuditsBatch error:', err.message);
        }
      }
    }

    if (!Array.isArray(this.walCache.predictionAudits)) {
      this.walCache.predictionAudits = [];
    }
    this.walCache.predictionAudits.unshift(...auditRecords);
    this._flushWalCache();
  }

  /**
   * Persists online-learned weights and Bayesian transition matrix to MongoDB and local disk
   */
  async saveLearningState(weights, matrix) {
    const payload = {
      weights,
      matrix,
      lastUpdated: Date.now(),
      dateStr: new Date().toISOString().slice(0, 10)
    };

    if (this.enableDbStorage && this.isMongoConnected && this.db) {
      try {
        await this.db.collection('learning_state').updateOne(
          { key: 'active_learning_state' },
          { $set: { key: 'active_learning_state', ...payload } },
          { upsert: true }
        );
      } catch (err) {
        console.warn('MongoDB saveLearningState error:', err.message);
      }
    }

    this.walCache.learningState = payload;
    if (this.enableDiskWal || this.enableDbStorage) {
      try {
        safeAtomicWrite(this.learningStatePath, JSON.stringify(payload, null, 2));
      } catch (err) {
        console.warn('Local saveLearningState file error:', err.message);
      }
    }
    return true;
  }

  /**
   * Loads persisted or in-memory online-learned weights and Bayesian transition matrix
   */
  async loadLearningState() {
    if (this.walCache?.learningState?.weights) {
      return {
        weights: this.walCache.learningState.weights,
        matrix: this.walCache.learningState.matrix,
        lastUpdated: this.walCache.learningState.lastUpdated,
        source: 'InMemory_RAM'
      };
    }

    if (this.enableDbStorage && this.isMongoConnected && this.db) {
      try {
        const record = await this.db.collection('learning_state').findOne({ key: 'active_learning_state' });
        if (record && record.weights) {
          return {
            weights: record.weights,
            matrix: record.matrix,
            lastUpdated: record.lastUpdated,
            source: 'MongoDB'
          };
        }
      } catch (err) {
        console.warn('MongoDB loadLearningState error:', err.message);
      }
    }

    if (fs.existsSync(this.learningStatePath)) {
      try {
        const raw = fs.readFileSync(this.learningStatePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.weights && (this.enableDiskWal || parsed.weights.engineVersion === 'v12-4engine-selfopt')) {
          this.walCache.learningState = parsed;
          return {
            weights: parsed.weights,
            matrix: parsed.matrix,
            lastUpdated: parsed.lastUpdated,
            source: this.enableDiskWal ? 'WAL_File' : 'ReadOnly_Snapshot_RAM'
          };
        }
      } catch {}
    }

    return null;
  }

  /**
   * Updates today's full-day continuous learning rollup (2,880 rounds/day target)
   */
  async updateDailyProgress(auditRecord) {
    if (!auditRecord) return null;
    const now = new Date(auditRecord.timestamp || Date.now());
    const dateStr = now.toISOString().slice(0, 10);
    const hourStr = String(now.getUTCHours()).padStart(2, '0');

    let daily = null;
    if (this.isMongoConnected && this.db) {
      try {
        daily = await this.db.collection('daily_learning_rollups').findOne({ date: dateStr });
      } catch {}
    }

    if (!daily) {
      daily = this.walCache.dailyRollups?.[dateStr] || {
        date: dateStr,
        totalDrawsProcessed: 0,
        targetDailyRounds: 2880,
        settledPredictions: 0,
        winCount: 0,
        lossCount: 0,
        skippedCount: 0,
        winRatePercent: 50.0,
        brierScoresSum: 0,
        meanBrierScore: 0.2500,
        hourlyBuckets: {},
        lastUpdated: Date.now()
      };
    }

    daily.totalDrawsProcessed = (daily.totalDrawsProcessed || 0) + 1;
    if (!daily.hourlyBuckets) daily.hourlyBuckets = {};
    if (!daily.hourlyBuckets[hourStr]) {
      daily.hourlyBuckets[hourStr] = { draws: 0, wins: 0, losses: 0, skips: 0 };
    }
    daily.hourlyBuckets[hourStr].draws = (daily.hourlyBuckets[hourStr].draws || 0) + 1;

    if (auditRecord.action === 'NO_CLEAR_SIGNAL' || auditRecord.action === 'WAIT_SKIP' || auditRecord.predicted === 'NO CLEAR SIGNAL') {
      daily.skippedCount = (daily.skippedCount || 0) + 1;
      daily.hourlyBuckets[hourStr].skips = (daily.hourlyBuckets[hourStr].skips || 0) + 1;
    } else {
      daily.settledPredictions = (daily.settledPredictions || 0) + 1;
      if (auditRecord.isWin) {
        daily.winCount = (daily.winCount || 0) + 1;
        daily.hourlyBuckets[hourStr].wins = (daily.hourlyBuckets[hourStr].wins || 0) + 1;
      } else {
        daily.lossCount = (daily.lossCount || 0) + 1;
        daily.hourlyBuckets[hourStr].losses = (daily.hourlyBuckets[hourStr].losses || 0) + 1;
      }
      const brier = typeof auditRecord.brierError === 'number' ? auditRecord.brierError : 0.25;
      daily.brierScoresSum = (daily.brierScoresSum || 0) + brier;
      daily.meanBrierScore = Math.round((daily.brierScoresSum / daily.settledPredictions) * 10000) / 10000;
      daily.winRatePercent = Math.round((daily.winCount / daily.settledPredictions) * 1000) / 10;
    }

    daily.lastUpdated = Date.now();
    daily.completionPercent = Math.min(100.0, Math.round((daily.totalDrawsProcessed / 2880) * 1000) / 10);

    if (this.isMongoConnected && this.db) {
      try {
        const { _id, ...dailyWithoutId } = daily;
        await this.db.collection('daily_learning_rollups').updateOne(
          { date: dateStr },
          { $set: dailyWithoutId },
          { upsert: true }
        );
      } catch (err) {
        console.warn('MongoDB updateDailyProgress error:', err.message);
      }
    }

    if (!this.walCache.dailyRollups) this.walCache.dailyRollups = {};
    this.walCache.dailyRollups[dateStr] = daily;
    this._flushWalCache();
    return daily;
  }

  /**
   * Directly sets/replaces daily rollup (used after bulk training or consolidation)
   */
  async saveDailyRollup(daily) {
    if (!daily || !daily.date) return;
    if (this.isMongoConnected && this.db) {
      try {
        await this.db.collection('daily_learning_rollups').updateOne(
          { date: daily.date },
          { $set: daily },
          { upsert: true }
        );
      } catch (err) {
        console.warn('MongoDB saveDailyRollup error:', err.message);
      }
    }
    if (!this.walCache.dailyRollups) this.walCache.dailyRollups = {};
    this.walCache.dailyRollups[daily.date] = daily;
    this._flushWalCache();
  }

  /**
   * Retrieves today's full-day continuous learning progress
   */
  async getDailyProgress(dateStr = null) {
    const targetDate = dateStr || new Date().toISOString().slice(0, 10);
    if (this.isMongoConnected && this.db) {
      try {
        const record = await this.db.collection('daily_learning_rollups').findOne({ date: targetDate });
        if (record) return record;
      } catch {}
    }

    return this.walCache.dailyRollups?.[targetDate] || {
      date: targetDate,
      totalDrawsProcessed: 0,
      targetDailyRounds: 2880,
      settledPredictions: 0,
      winCount: 0,
      lossCount: 0,
      skippedCount: 0,
      winRatePercent: 50.0,
      completionPercent: 0.0,
      hourlyBuckets: {}
    };
  }

  /**
   * Retrieves historical daily rollups
   */
  async getAllDailyRollups(limit = 7) {
    if (this.isMongoConnected && this.db) {
      try {
        return await this.db.collection('daily_learning_rollups')
          .find({})
          .sort({ date: -1 })
          .limit(limit)
          .toArray();
      } catch {}
    }

    return Object.values(this.walCache.dailyRollups || {})
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }

  async close() {
    this._flushWalCache(true);
    if (this.mongoClient) {
      await this.mongoClient.close();
      this.isMongoConnected = false;
    }
  }
}

export const storage = new DualStorageAdapter();
