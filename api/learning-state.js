import { storage } from '../server/storage.js';
import { getLearnedWeights, getBayesianTransitionMatrix, setNodeLearningState } from '../src/utils/engine.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    await storage.init();
    const state = await storage.loadLearningState();
    if (state && state.weights) {
      setNodeLearningState(state.weights, state.matrix);
    }
    const normalizedWeights = getLearnedWeights();
    const daily = await storage.getDailyProgress();
    return res.status(200).json({
      success: true,
      storageMode: storage.isMongoConnected ? `MongoDB (${storage.dbName})` : 'ACID_WAL_Store',
      weights: normalizedWeights,
      learnedWeights: normalizedWeights,
      matrix: state?.matrix || getBayesianTransitionMatrix(),
      dailyProgress: daily,
      lastUpdated: state?.lastUpdated || Date.now(),
      source: state?.source || 'Default_Memory'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

