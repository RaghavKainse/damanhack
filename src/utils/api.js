import { validateDraw } from './statisticalEngine.js';

/**
 * Real-time Data Connector for WinGo Draw Server (Daman / AR-Lottery)
 * Connects directly to the official draw backend:
 * 1. /WinGo/{gameCode}.json -> Official live countdown, issue numbers, and end time.
 * 2. /WinGo/{gameCode}/GetHistoryIssuePage.json -> Live winning numbers, colors, and server time.
 */

export const GAME_MODES = {
  'WinGo_30S': { id: 'WinGo_30S', name: 'Win Go 30s', duration: 30, codePrefix: '10005', title: 'WinGo 30 Second (Fast)' },
  'WinGo_1M': { id: 'WinGo_1M', name: 'Win Go 1Min', duration: 60, codePrefix: '10001', title: 'WinGo 1 Minute' },
  'WinGo_3M': { id: 'WinGo_3M', name: 'Win Go 3Min', duration: 180, codePrefix: '10002', title: 'WinGo 3 Minute' },
  'WinGo_5M': { id: 'WinGo_5M', name: 'Win Go 5Min', duration: 300, codePrefix: '10003', title: 'WinGo 5 Minute' },
  'Aviator': { id: 'Aviator', name: '✈️ Aviator', duration: 20, codePrefix: 'AVIATOR', title: 'Aviator Crash Multiplier Predictor' }
};

/**
 * Low-latency concurrent fetch race: queries endpoints with immediate first-success return
 */
async function fetchFirstSuccessful(endpoints, validateAndFormat, timeoutMs = 2500) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const promises = endpoints.map(async (url) => {
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json, text/plain, */*' },
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const formatted = validateAndFormat(json, url);
      if (formatted && formatted.success) {
        controller.abort(); // Cancel remaining slow requests once first valid answer arrives
        return formatted;
      }
      throw new Error('Invalid payload');
    } catch (e) {
      throw e;
    }
  });

  try {
    const result = await Promise.any(promises);
    clearTimeout(timeoutId);
    return result;
  } catch {
    clearTimeout(timeoutId);
    return null;
  }
}

/**
 * Fetch official server game state (exact current issue, next issue, and exact endTime timestamp)
 */
export async function fetchGameState(gameCode = 'WinGo_30S') {
  const ts = Date.now();
  const endpoints = [
    `/draw-api/WinGo/${gameCode}.json?ts=${ts}`,
    `https://draw.ar-lottery06.com/WinGo/${gameCode}.json?ts=${ts}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://draw.ar-lottery06.com/WinGo/${gameCode}.json?ts=${ts}`)}`
  ];

  const result = await fetchFirstSuccessful(endpoints, (json, url) => {
    if (json?.current?.issueNumber) {
      return {
        success: true,
        source: url.startsWith('/draw-api') ? 'Vite Live Proxy' : 'Direct Server',
        current: json.current,
        previous: json.previous,
        next: json.next,
        intervalMinute: json.intervalMinute,
        state: json.state
      };
    }
    return null;
  }, 2500);

  return result || { success: false };
}

/**
 * Fetch official draw history list
 */
export async function fetchLiveHistory(gameCode = 'WinGo_30S') {
  const ts = Date.now();
  const endpoints = [
    `/draw-api/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${ts}`,
    `https://draw.ar-lottery06.com/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${ts}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://draw.ar-lottery06.com/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${ts}`)}`
  ];

  const result = await fetchFirstSuccessful(endpoints, (json, url) => {
    if (json?.data?.list && Array.isArray(json.data.list) && json.data.list.length > 0) {
      const validatedList = json.data.list
        .filter(item => validateDraw(item).valid)
        .map(item => {
          const v = validateDraw(item);
          return {
            issueNumber: v.issueNumber,
            number: String(v.number),
            colour: v.colour,
            timestamp: v.timestamp
          };
        });

      if (validatedList.length > 0) {
        return {
          success: true,
          source: url.startsWith('/draw-api') ? 'Daman Live CDN' : 'Direct Server',
          list: validatedList,
          totalPage: json.data.totalPage,
          totalCount: json.data.totalCount,
          serviceTime: json.serviceTime || Date.now()
        };
      }
    }
    return null;
  }, 2800);

  if (result) return result;

  return {
    success: false,
    source: 'Offline / Network Disconnected',
    list: [],
    totalPage: 0,
    totalCount: 0,
    serviceTime: Date.now()
  };
}

/**
 * High-fidelity realistic generator for offline/demo testing
 */
export function generateSimulatedList(count = 30) {
  const now = Date.now();
  const list = [];
  const basePeriod = Math.floor(now / 30000);
  
  for (let i = 0; i < count; i++) {
    const num = Math.floor(Math.random() * 10);
    let color = 'green';
    if (num === 0) color = 'red,violet';
    else if (num === 5) color = 'green,violet';
    else if ([1, 3, 7, 9].includes(num)) color = 'green';
    else color = 'red';

    const issueNumber = `2026110210005${(basePeriod - i).toString().slice(-4)}`;
    list.push({
      issueNumber,
      number: num.toString(),
      color,
      premium: num.toString(),
      sum: 0
    });
  }
  return list;
}

/**
 * Fetches deep historical draws (all available stored history up to 1 year) from MongoDB / WAL
 */
export async function fetchFullDayServerHistory(limit = 25000, gameCode = 'WinGo_30S') {
  if (typeof window === 'undefined') {
    try {
      const { storage } = await import('../../server/storage.js');
      await storage.init();
      const list = await storage.getHistory(limit, 0, gameCode);
      if (list && list.length > 0) {
        return {
          success: true,
          source: storage.isMongoConnected ? 'MongoDB Atlas' : 'Local Storage',
          count: list.length,
          list
        };
      }
    } catch {}
  }

  const gc = encodeURIComponent(gameCode);
  const endpoints = [
    `/api/history?limit=${limit}&gameCode=${gc}`,
    `/api/learning/history?limit=${limit}&gameCode=${gc}`,
    `http://localhost:4001/api/learning/history?limit=${limit}&gameCode=${gc}`
  ];

  for (const ep of endpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(ep, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timeoutId);
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.list)) {
          if (json.list.length === 0) break;
          return {
            success: true,
            source: 'Verified Server Storage',
            count: json.count || json.list.length,
            list: json.list
          };
        }
      }
    } catch {}
  }

  return { success: false, source: 'None', list: [] };
}

/**
 * Fetches persisted pre-draw prediction audits (never hiding losing rounds)
 */
export async function fetchPredictionAudits(limit = 1000, gameCode = 'WinGo_30S') {
  if (typeof window === 'undefined') {
    try {
      const { storage } = await import('../../server/storage.js');
      await storage.init();
      const audits = await storage.getPredictionAudits(limit, gameCode);
      return { success: true, audits };
    } catch {}
  }

  const gc = encodeURIComponent(gameCode);
  const endpoints = [
    `/api/audits?limit=${limit}&gameCode=${gc}`,
    `/api/learning/audits?limit=${limit}&gameCode=${gc}`,
    `http://localhost:4001/api/learning/audits?limit=${limit}&gameCode=${gc}`
  ];

  for (const ep of endpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(ep, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timeoutId);
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.audits)) {
          return { success: true, summary: json.summary, audits: json.audits };
        }
      }
    } catch {}
  }

  return { success: false, audits: [] };
}

/**
 * Fetches persisted continuous online-learning weights & receipts from server/MongoDB
 */
export async function fetchServerLearningState() {
  const endpoints = [
    '/api/learning/status',
    '/api/learning-state',
    'http://localhost:4001/api/learning/state'
  ];

  for (const ep of endpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(ep, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timeoutId);
      if (res.ok) {
        const json = await res.json();
        const weights = json?.learnedWeights || json?.weights;
        if (weights && typeof weights === 'object') {
          return {
            success: true,
            weights,
            matrix: json?.matrix || null,
            dailyProgress: json?.dailyProgress || null
          };
        }
      }
    } catch {}
  }
  return { success: false, weights: null, matrix: null };
}

/**
 * Persists prediction settlement and draw outcome directly to MongoDB & WAL storage
 */
export async function recordPredictionSettlement(settlementData) {
  const endpoints = [
    '/api/record-prediction-result',
    '/api/learning/record-prediction',
    'http://localhost:4001/api/record-prediction-result'
  ];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  const promises = endpoints.map(async (ep) => {
    try {
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settlementData),
        signal: controller.signal
      });
      if (res.ok) {
        const json = await res.json();
        return { success: true, ...json };
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      throw e;
    }
  });

  try {
    const result = await Promise.any(promises);
    clearTimeout(timeoutId);
    return result;
  } catch {
    clearTimeout(timeoutId);
    return { success: false };
  }
}

