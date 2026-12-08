import { storage } from '../server/storage.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    await storage.init();
    const limit = Math.min(5000, Math.max(10, parseInt(req.query?.limit || '500', 10)));
    const gameCode = req.query?.gameCode || 'WinGo_30S';
    const audits = await storage.getPredictionAudits(limit, gameCode);

    const settled = audits.filter(a => a.isWin === true || a.isWin === false);
    const wins = settled.filter(a => a.isWin === true).length;
    const losses = settled.filter(a => a.isWin === false).length;
    const actualAccuracy = settled.length > 0 ? Math.round((wins / settled.length) * 1000) / 10 : null;

    return res.status(200).json({
      success: true,
      count: audits.length,
      summary: {
        totalAudits: audits.length,
        settledCount: settled.length,
        wins,
        losses,
        actualAccuracy,
        insufficientData: settled.length < 20
      },
      audits
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

