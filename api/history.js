import { storage } from '../server/storage.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    await storage.init();

    const gameCode = req.query?.gameCode || 'WinGo_30S';
    // Auto-ingest latest draws on access with redundant mirror + timeout guard
    const rawUrl = `https://draw.ar-lottery06.com/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${Date.now()}`;
    const mirrors = [
      rawUrl,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(rawUrl)}`
    ];
    for (const ep of mirrors) {
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 3500);
        const liveRes = await fetch(ep, { signal: controller.signal });
        clearTimeout(tid);
        if (liveRes.ok) {
          const liveJson = await liveRes.json();
          const list = liveJson.data?.list || [];
          if (list.length > 0) {
            for (const item of [...list].reverse()) {
              await storage.saveRound(item);
            }
            break;
          }
        }
      } catch {}
    }

    const limit = Math.min(50000, Math.max(10, parseInt(req.query?.limit || '10000', 10)));
    const offset = Math.max(0, parseInt(req.query?.offset || '0', 10));
    const history = await storage.getHistory(limit, offset, gameCode);

    return res.status(200).json({
      success: true,
      storageMode: storage.storageModeLabel || 'In-Memory Live Quant (Zero-DB)',
      count: history.length,
      limit,
      offset,
      list: history
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

