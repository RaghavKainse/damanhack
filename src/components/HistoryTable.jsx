import React, { useState, useMemo } from 'react';
import { Download, Search, CheckCircle, XCircle } from 'lucide-react';
import { classifyNumber } from '../utils/engine';

function normalizeAuditRows(liveAudits = [], fallbackTargetType = 'bigSmall') {
  return (liveAudits || [])
    .filter(a => a && a.targetIssue)
    .map(a => {
      const hasNum = a.actualNumber !== null && a.actualNumber !== undefined && !Number.isNaN(Number(a.actualNumber));
      const num = hasNum ? Number(a.actualNumber) : (a.rawDraw?.number !== undefined ? Number(a.rawDraw.number) : null);
      const cls = num !== null ? classifyNumber(num) : null;
      const tType = a.targetType || fallbackTargetType;
      const probA = typeof a.probA === 'number' ? a.probA : 0.5;
      const predictedSide = a.predicted || '---';
      const defaultSideProb = tType === 'bigSmall'
        ? (predictedSide === 'BIG' ? Math.round(probA * 1000) / 10 : Math.round((1 - probA) * 1000) / 10)
        : (predictedSide === 'ODD' ? Math.round(probA * 1000) / 10 : Math.round((1 - probA) * 1000) / 10);

      const predNum = a.predictedNumber !== null && a.predictedNumber !== undefined ? Number(a.predictedNumber) : null;
      return {
        issueNumber: String(a.targetIssue),
        number: num !== null ? num : '-',
        actualOddEven: cls?.oddEven || (tType === 'oddEven' ? a.actual : '-'),
        actualBigSmall: cls?.bigSmall || (tType === 'bigSmall' ? a.actual : '-'),
        actualColor: cls?.color || 'red',
        predicted: predictedSide,
        predictedNumber: predNum,
        predictedNumberProb: a.predictedNumberProb ?? null,
        probabilityPercent: a.probabilityPercent ?? defaultSideProb,
        confidence: a.confidence ?? 50,
        action: a.action || (a.isWin === null ? 'NO_CLEAR_SIGNAL' : 'CONFIRMED_BET'),
        isWin: a.isWin,
        exactHit: Boolean(a.exactHit || (predNum !== null && num !== null && predNum === num)),
        pattern: a.action === 'NO_CLEAR_SIGNAL' ? 'Legacy Skip' : 'Live Pre-Draw Prediction'
      };
    });
}

function HistoryTable({
  historyLogs = [],
  historyList = [],
  liveAudits = [],
  targetType = 'bigSmall',
  language,
  heroSidebar = false
}) {
  const isHi = language === 'hi';
  const [sourceTab, setSourceTab] = useState('WALK_FORWARD'); // 'WALK_FORWARD' | 'LIVE' | 'DRAWS'
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'WINS', 'LOSSES', 'EXACT', 'BIG', 'SMALL', 'ODD', 'EVEN'
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(heroSidebar ? 20 : 30);

  const normalizedLiveRows = useMemo(
    () => normalizeAuditRows(liveAudits, targetType),
    [liveAudits, targetType]
  );

  const liveDrawsFallbackRows = useMemo(() => {
    if (!Array.isArray(historyList) || historyList.length === 0) return [];
    const auditByIssue = new Map();
    for (const r of (historyLogs || [])) {
      if (r?.issueNumber) auditByIssue.set(String(r.issueNumber), r);
    }
    for (const r of normalizedLiveRows) {
      if (r?.issueNumber) auditByIssue.set(String(r.issueNumber), r);
    }
    return historyList.slice(0, 150).map(item => {
      const issue = String(item.issueNumber || '');
      const matched = auditByIssue.get(issue);
      if (matched) return matched;
      const cls = classifyNumber(item.number);
      return {
        issueNumber: issue,
        number: cls.number,
        actualOddEven: cls.oddEven,
        actualBigSmall: cls.bigSmall,
        actualColor: cls.color,
        predicted: '---',
        predictedNumber: null,
        probabilityPercent: 50.0,
        confidence: 50.0,
        action: 'LIVE_DRAW',
        isWin: null,
        exactHit: false,
        pattern: 'Official Live Result'
      };
    });
  }, [historyList, historyLogs, normalizedLiveRows]);

  const effectiveTab = useMemo(() => {
    if (sourceTab === 'LIVE' && normalizedLiveRows.length > 0) return 'LIVE';
    if (sourceTab === 'DRAWS' && liveDrawsFallbackRows.length > 0) return 'DRAWS';
    if ((!historyLogs || historyLogs.length === 0) && liveDrawsFallbackRows.length > 0) return 'DRAWS';
    return 'WALK_FORWARD';
  }, [sourceTab, normalizedLiveRows.length, liveDrawsFallbackRows.length, historyLogs]);

  const activeRows = useMemo(() => {
    if (effectiveTab === 'LIVE') return normalizedLiveRows;
    if (effectiveTab === 'DRAWS') return liveDrawsFallbackRows;
    return historyLogs || [];
  }, [effectiveTab, normalizedLiveRows, liveDrawsFallbackRows, historyLogs]);

  const summaryStats = useMemo(() => {
    const totalAudited = activeRows.length;
    let totalWins = 0;
    let totalLosses = 0;
    let totalSkips = 0;
    let exactDigitHits = 0;
    for (const l of activeRows) {
      if (l.isWin === true) totalWins++;
      else if (l.isWin === false && l.action !== 'NO_CLEAR_SIGNAL' && l.action !== 'SKIP' && l.action !== 'LIVE_DRAW') totalLosses++;
      else if (l.action === 'NO_CLEAR_SIGNAL' || l.action === 'SKIP' || l.isWin === null || l.isWin === undefined) totalSkips++;
      if (l.exactHit === true) exactDigitHits++;
    }
    const decidedRounds = totalWins + totalLosses;
    const actualAccuracy = decidedRounds > 0 ? Math.round((totalWins / decidedRounds) * 1000) / 10 : 0;
    return { totalAudited, totalWins, totalLosses, totalSkips, exactDigitHits, decidedRounds, actualAccuracy };
  }, [activeRows]);

  const filtered = useMemo(() => {
    return activeRows.filter(log => {
      if (searchQuery && !String(log.issueNumber || '').includes(searchQuery)) {
        return false;
      }
      if (filterType === 'WINS') return log.isWin === true;
      if (filterType === 'LOSSES') return log.isWin === false && log.action !== 'NO_CLEAR_SIGNAL' && log.action !== 'SKIP' && log.action !== 'LIVE_DRAW';
      if (filterType === 'EXACT') return log.exactHit === true;
      if (filterType === 'SKIPS') return log.action === 'NO_CLEAR_SIGNAL' || log.action === 'SKIP' || log.isWin === null || log.isWin === undefined;
      if (filterType === 'BIG') return log.actualBigSmall === 'BIG';
      if (filterType === 'SMALL') return log.actualBigSmall === 'SMALL';
      if (filterType === 'ODD') return log.actualOddEven === 'ODD';
      if (filterType === 'EVEN') return log.actualOddEven === 'EVEN';
      return true;
    });
  }, [activeRows, searchQuery, filterType]);

  if (activeRows.length === 0) {
    return null;
  }

  const { totalAudited, totalWins, totalLosses, totalSkips, exactDigitHits, decidedRounds, actualAccuracy } = summaryStats;
  const displayedLogs = pageSize === 'ALL' ? filtered : filtered.slice(0, Number(pageSize));

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Period', 'Winning_Number', 'Actual_OddEven', 'Actual_BigSmall', 'Predicted_Target', 'Predicted_Number', 'Probability_Pct', 'Confidence_Pct', 'Exact_Hit', 'Verdict', 'Reason'];
    const rows = filtered.map(log => [
      log.issueNumber,
      log.number,
      log.actualOddEven,
      log.actualBigSmall,
      log.predicted,
      log.predictedNumber !== null && log.predictedNumber !== undefined ? log.predictedNumber : '---',
      `${log.probabilityPercent ?? log.confidence}%`,
      `${log.confidence}%`,
      log.exactHit ? 'YES' : 'NO',
      (log.action === 'SKIP' || log.action === 'NO_CLEAR_SIGNAL' || log.isWin === null) ? 'SKIPPED' : (log.isWin ? 'WIN' : 'LOSS'),
      `"${(log.pattern || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `WinGo_Tracked_Rounds_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="glass-panel"
      style={{
        padding: heroSidebar ? '16px 18px' : '20px',
        marginBottom: heroSidebar ? '0' : '20px',
        display: 'flex',
        flexDirection: 'column',
        height: heroSidebar ? '100%' : 'auto'
      }}
    >
      
      {/* Table Header Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '10px'
      }}>
        <div>
          <h3 className="font-heading" style={{ fontSize: heroSidebar ? '0.96rem' : '1.05rem', fontWeight: 800 }}>
            {isHi ? '📜 ड्रा हिस्ट्री एवं लाइव ऑडिट' : '📜 ROUND HISTORY & AUDIT'}
          </h3>
          <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
            {isHi ? 'हर राउंड के परिणाम, अनुमान और WIN/LOSS (पारदर्शी ऑडिट)' : 'Real results, predictions & WIN/LOSS (losses never hidden)'}
          </p>
        </div>

        {/* Source Toggle + Search + CSV */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {(normalizedLiveRows.length > 0 || liveDrawsFallbackRows.length > 0) && (
            <div style={{ display: 'flex', gap: '3px', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <button
                onClick={() => { setSourceTab('WALK_FORWARD'); setFilterType('ALL'); }}
                style={{
                  background: effectiveTab === 'WALK_FORWARD' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                  color: effectiveTab === 'WALK_FORWARD' ? 'var(--neon-cyan)' : '#94a3b8',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isHi ? `ऑडिट (${historyLogs.length})` : `Audit (${historyLogs.length})`}
              </button>
              {liveDrawsFallbackRows.length > 0 && (
                <button
                  onClick={() => { setSourceTab('DRAWS'); setFilterType('ALL'); }}
                  style={{
                    background: effectiveTab === 'DRAWS' ? 'rgba(255, 183, 3, 0.2)' : 'transparent',
                    color: effectiveTab === 'DRAWS' ? 'var(--neon-gold)' : '#94a3b8',
                    border: 'none',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {isHi ? `लाइव (${liveDrawsFallbackRows.length})` : `Draws (${liveDrawsFallbackRows.length})`}
                </button>
              )}
              {normalizedLiveRows.length > 0 && (
                <button
                  onClick={() => { setSourceTab('LIVE'); setFilterType('ALL'); }}
                  style={{
                    background: effectiveTab === 'LIVE' ? 'rgba(0, 245, 155, 0.2)' : 'transparent',
                    color: effectiveTab === 'LIVE' ? 'var(--neon-green)' : '#94a3b8',
                    border: 'none',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {isHi ? `सेव्ड (${normalizedLiveRows.length})` : `Saved (${normalizedLiveRows.length})`}
                </button>
              )}
            </div>
          )}

          {/* Search Input */}
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={14} color="#64748b" style={{ position: 'absolute', left: '10px' }} />
            <input
              type="text"
              placeholder={isHi ? 'पीरियड खोजें...' : 'Search Period...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '6px 12px 6px 30px',
                color: '#fff',
                fontSize: '0.8rem',
                outline: 'none',
                fontFamily: 'var(--font-mono)',
                width: '140px'
              }}
            />
          </div>

          {/* Export CSV button */}
          <button
            onClick={handleExportCSV}
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
          >
            <Download size={14} />
            <span>{isHi ? 'CSV डाउनलोड' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* 📊 Live Transparency & Accuracy Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        padding: '10px 14px',
        background: 'rgba(0, 0, 0, 0.45)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{
            background: 'rgba(0, 245, 155, 0.15)',
            color: 'var(--neon-green)',
            border: '1px solid rgba(0, 245, 155, 0.35)',
            padding: '4px 10px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <CheckCircle size={14} /> {isHi ? `जीत (Wins): ${totalWins}` : `Wins: ${totalWins}`}
          </span>

          <span style={{
            background: 'rgba(255, 51, 102, 0.15)',
            color: 'var(--neon-red)',
            border: '1px solid rgba(255, 51, 102, 0.35)',
            padding: '4px 10px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <XCircle size={14} /> {isHi ? `हार (Losses): ${totalLosses}` : `Losses: ${totalLosses}`}
          </span>

          <span style={{
            background: 'rgba(0, 242, 254, 0.15)',
            color: 'var(--neon-cyan)',
            border: '1px solid rgba(0, 242, 254, 0.35)',
            padding: '4px 10px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800
          }}>
            {isHi ? `सटीकता: ${actualAccuracy}%` : `Actual Accuracy: ${actualAccuracy}%`} ({decidedRounds}/{totalAudited})
          </span>

          <span style={{
            background: 'rgba(255, 183, 3, 0.15)',
            color: 'var(--neon-gold)',
            border: '1px solid rgba(255, 183, 3, 0.35)',
            padding: '4px 10px',
            borderRadius: '8px',
            fontSize: '0.74rem',
            fontWeight: 800
          }}>
            {isHi ? `सटीक अंक (#): ${exactDigitHits}` : `Exact # Hits: ${exactDigitHits}`}
          </span>

          {totalSkips > 0 && (
            <span style={{
              background: 'rgba(148, 163, 184, 0.12)',
              color: '#94a3b8',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 700
            }}>
              {isHi ? `पुराने स्किप्स: ${totalSkips}` : `Legacy Skips: ${totalSkips}`}
            </span>
          )}
        </div>

        <div style={{ fontSize: '0.72rem', color: '#ffb703', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span>💯 {isHi ? '100% पारदर्शी लाइव ऑडिट (हार कभी छिपाई नहीं जाती)' : '100% Transparent Live Audit (Losses Never Hidden)'}</span>
        </div>
      </div>

      {/* Filter Badges Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '14px',
        paddingBottom: '4px'
      }}>
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: isHi ? 'सभी' : 'All Draws' },
            { id: 'WINS', label: isHi ? 'जीत (WINS)' : 'Wins Only' },
            { id: 'LOSSES', label: isHi ? 'हार (LOSSES)' : 'Losses Only' },
            { id: 'EXACT', label: isHi ? 'सटीक अंक (#HIT)' : 'Exact Digit Hit' },
            { id: 'BIG', label: isHi ? 'बड़ा (BIG 5-9)' : 'Big Only' },
            { id: 'SMALL', label: isHi ? 'छोटा (SMALL 0-4)' : 'Small Only' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              style={{
                background: filterType === tab.id ? 'rgba(0, 242, 254, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                color: filterType === tab.id ? 'var(--neon-cyan)' : '#94a3b8',
                border: filterType === tab.id ? '1px solid rgba(0, 242, 254, 0.4)' : '1px solid var(--border-subtle)',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Page Size Selector */}
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: '#64748b', marginRight: '4px' }}>{isHi ? 'दिखाएं:' : 'Show:'}</span>
          {(heroSidebar ? [20, 50, 100, 'ALL'] : [30, 60, 100, 'ALL']).map(ps => (
            <button
              key={ps}
              onClick={() => setPageSize(ps)}
              style={{
                background: pageSize === ps ? 'rgba(0, 245, 155, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                color: pageSize === ps ? 'var(--neon-green)' : '#94a3b8',
                border: pageSize === ps ? '1px solid rgba(0, 245, 155, 0.4)' : '1px solid var(--border-subtle)',
                padding: '3px 8px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {ps === 'ALL' ? (isHi ? 'सभी' : 'All') : `${ps}`}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div style={{
        overflowX: 'auto',
        overflowY: heroSidebar ? 'auto' : 'visible',
        maxHeight: heroSidebar ? '760px' : 'none',
        flex: heroSidebar ? 1 : 'initial',
        borderRadius: heroSidebar ? '10px' : '0',
        border: heroSidebar ? '1px solid rgba(255, 255, 255, 0.06)' : 'none',
        background: heroSidebar ? 'rgba(0, 0, 0, 0.25)' : 'transparent'
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: heroSidebar ? '0.76rem' : '0.82rem',
          textAlign: 'left'
        }}>
          <thead style={heroSidebar ? { position: 'sticky', top: 0, zIndex: 2, background: 'rgba(12, 18, 30, 0.96)', backdropFilter: 'blur(8px)' } : undefined}>
            <tr style={{
              borderBottom: '1px solid var(--border-subtle)',
              color: '#94a3b8',
              fontSize: heroSidebar ? '0.68rem' : '0.74rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <th style={{ padding: heroSidebar ? '8px 8px' : '10px 12px' }}>{isHi ? 'पीरियड' : 'Period'}</th>
              <th style={{ padding: heroSidebar ? '8px 6px' : '10px 12px' }}>{isHi ? 'नंबर / आकार' : 'Winning #'}</th>
              {!heroSidebar && <th style={{ padding: '10px 12px' }}>{isHi ? 'परिणाम' : 'Odd / Even'}</th>}
              {!heroSidebar && <th style={{ padding: '10px 12px' }}>{isHi ? 'आकार' : 'Size'}</th>}
              <th style={{ padding: heroSidebar ? '8px 6px' : '10px 12px' }}>{isHi ? 'अनुमान (#)' : 'Pred (#)'}</th>
              {!heroSidebar && <th style={{ padding: '10px 12px' }}>{isHi ? 'संभावना / कॉन्फिडेंस' : 'Prob / Conf'}</th>}
              <th style={{ padding: heroSidebar ? '8px 8px' : '10px 12px', textAlign: heroSidebar ? 'right' : 'left' }}>{isHi ? 'निर्णय' : 'Result'}</th>
            </tr>
          </thead>
          <tbody>
            {displayedLogs.map((log, index) => {
              const isOdd = log.actualOddEven === 'ODD';
              const num = parseInt(log.number, 10);
              const hasValidNum = !Number.isNaN(num);
              const isMixed = num === 0 || num === 5;
              const probDisplay = log.probabilityPercent ?? log.confidence;
              const cellPad = heroSidebar ? '7px 8px' : '10px 12px';

              return (
                <tr
                  key={`${log.issueNumber}-${index}`}
                  className="history-row"
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                    background: index % 2 === 0 ? 'rgba(0, 0, 0, 0.15)' : 'transparent',
                    transition: 'background 0.15s ease'
                  }}
                >
                  {/* Period ID */}
                  <td className="font-mono" style={{ padding: cellPad, color: '#cbd5e1', whiteSpace: 'nowrap' }} title={String(log.issueNumber)}>
                    {heroSidebar && String(log.issueNumber || '').length > 6
                      ? `#${String(log.issueNumber).slice(-5)}`
                      : log.issueNumber}
                  </td>

                  {/* Winning Ball Number */}
                  <td style={{ padding: heroSidebar ? '7px 6px' : cellPad }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div className={`ball-badge ${
                        isMixed
                          ? (num === 0 ? 'ball-violet-red' : 'ball-violet-green')
                          : (log.actualColor === 'green' ? 'ball-green' : 'ball-red')
                      }`} style={{ width: heroSidebar ? '25px' : '28px', height: heroSidebar ? '25px' : '28px', fontSize: heroSidebar ? '0.78rem' : '0.85rem' }}>
                        {hasValidNum ? num : '-'}
                      </div>
                      {heroSidebar ? (
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: log.actualBigSmall === 'BIG' ? 'var(--neon-green)' : 'var(--neon-blue)' }}>
                          {log.actualBigSmall}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                          {log.actualColor}
                        </span>
                      )}
                    </div>
                  </td>

                  {!heroSidebar && (
                    <td style={{ padding: cellPad }}>
                      <span className={isOdd ? 'pill-odd' : 'pill-even'} style={{ fontSize: '0.75rem', padding: '2px 8px' }}>
                        {log.actualOddEven}
                      </span>
                    </td>
                  )}

                  {!heroSidebar && (
                    <td style={{ padding: cellPad }}>
                      <span style={{
                        background: 'rgba(255, 255, 255, 0.06)',
                        color: '#e2e8f0',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: 700
                      }}>
                        {log.actualBigSmall}
                      </span>
                    </td>
                  )}

                  {/* Predicted + Exact Number */}
                  <td style={{ padding: heroSidebar ? '7px 6px' : cellPad }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      <span style={{
                        color: log.predicted === 'BIG' ? 'var(--neon-green)' : (log.predicted === 'SMALL' ? 'var(--neon-blue)' : (log.predicted === 'ODD' ? 'var(--neon-cyan)' : (log.predicted === 'EVEN' ? 'var(--neon-gold)' : '#64748b'))),
                        fontWeight: 800,
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {log.predicted}
                      </span>
                      {log.predictedNumber !== null && log.predictedNumber !== undefined && log.predictedNumber !== '---' && (
                        <span style={{
                          background: log.exactHit ? 'rgba(0, 245, 155, 0.22)' : 'rgba(255, 183, 3, 0.15)',
                          color: log.exactHit ? 'var(--neon-green)' : '#ffb703',
                          border: `1px solid ${log.exactHit ? 'rgba(0, 245, 155, 0.5)' : 'rgba(255, 183, 3, 0.35)'}`,
                          padding: '1px 5px',
                          borderRadius: '4px',
                          fontSize: '0.68rem',
                          fontWeight: 800
                        }}>
                          #{log.predictedNumber}{log.exactHit ? ' ✓' : ''}
                        </span>
                      )}
                      {heroSidebar && log.predicted !== '---' && (
                        <span className="font-mono" style={{ fontSize: '0.64rem', color: '#94a3b8' }}>
                          {probDisplay}%
                        </span>
                      )}
                    </div>
                  </td>

                  {!heroSidebar && (
                    <td className="font-mono" style={{ padding: cellPad, color: '#94a3b8' }}>
                      <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{probDisplay}%</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}> ({log.confidence}%)</span>
                    </td>
                  )}

                  {/* Win / Loss Verdict */}
                  <td style={{ padding: cellPad, textAlign: heroSidebar ? 'right' : 'left' }}>
                    {log.action === 'LIVE_DRAW' ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: 'rgba(148, 163, 184, 0.12)',
                        color: '#94a3b8',
                        border: '1px solid rgba(148, 163, 184, 0.28)',
                        padding: '2px 7px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '0.68rem'
                      }}>
                        LIVE
                      </span>
                    ) : (log.action === 'NO_CLEAR_SIGNAL' || log.action === 'SKIP' || log.isWin === null || log.isWin === undefined) ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(251, 133, 0, 0.15)',
                        color: 'var(--neon-amber)',
                        border: '1px solid rgba(251, 133, 0, 0.4)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 800,
                        fontSize: '0.72rem'
                      }}>
                        ⏸️ SKIP
                      </span>
                    ) : log.isWin ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(0, 245, 155, 0.15)',
                        color: 'var(--neon-green)',
                        border: '1px solid rgba(0, 245, 155, 0.4)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 800,
                        fontSize: '0.72rem'
                      }}>
                        <CheckCircle size={12} /> WIN
                      </span>
                    ) : (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(255, 51, 102, 0.12)',
                        color: 'var(--neon-red)',
                        border: '1px solid rgba(255, 51, 102, 0.3)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 800,
                        fontSize: '0.72rem'
                      }}>
                        <XCircle size={12} /> LOSS
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length > displayedLogs.length && (
          <div style={{ textAlign: 'center', marginTop: '14px' }}>
            <button
              onClick={() => setPageSize(prev => typeof prev === 'number' ? prev + 30 : prev)}
              className="btn-secondary"
              style={{ padding: '6px 18px', fontSize: '0.8rem' }}
            >
              {isHi ? `और राउंड्स लोड करें (30 और दिखाएं) - कुल ${filtered.length}` : `Load More Rounds (+30) - ${filtered.length} total`}
            </button>
          </div>
        )}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
            {isHi ? 'कोई मेल नहीं मिला' : 'No records match your criteria'}
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(HistoryTable);
