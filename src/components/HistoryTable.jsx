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

function HistoryTable({ historyLogs = [], liveAudits = [], targetType = 'bigSmall', language }) {
  const isHi = language === 'hi';
  const [sourceTab, setSourceTab] = useState('WALK_FORWARD'); // 'WALK_FORWARD' | 'LIVE'
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'WINS', 'LOSSES', 'EXACT', 'BIG', 'SMALL', 'ODD', 'EVEN'
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(30);

  const normalizedLiveRows = useMemo(
    () => normalizeAuditRows(liveAudits, targetType),
    [liveAudits, targetType]
  );

  const activeRows = sourceTab === 'LIVE' && normalizedLiveRows.length > 0
    ? normalizedLiveRows
    : (historyLogs || []);

  if ((!historyLogs || historyLogs.length === 0) && normalizedLiveRows.length === 0) {
    return null;
  }

  // Calculate live summary stats across all audited rounds (Never hiding losses!)
  const totalAudited = activeRows.length;
  const totalWins = activeRows.filter(l => l.isWin === true).length;
  const totalLosses = activeRows.filter(l => l.isWin === false && l.action !== 'NO_CLEAR_SIGNAL' && l.action !== 'SKIP').length;
  const totalSkips = activeRows.filter(l => l.action === 'NO_CLEAR_SIGNAL' || l.action === 'SKIP' || l.isWin === null || l.isWin === undefined).length;
  const exactDigitHits = activeRows.filter(l => l.exactHit === true).length;
  const decidedRounds = totalWins + totalLosses;
  const actualAccuracy = decidedRounds > 0 ? Math.round((totalWins / decidedRounds) * 1000) / 10 : 0;

  // Filter logs
  const filtered = activeRows.filter(log => {
    if (searchQuery && !String(log.issueNumber || '').includes(searchQuery)) {
      return false;
    }
    if (filterType === 'WINS') return log.isWin === true;
    if (filterType === 'LOSSES') return log.isWin === false && log.action !== 'NO_CLEAR_SIGNAL' && log.action !== 'SKIP';
    if (filterType === 'EXACT') return log.exactHit === true;
    if (filterType === 'SKIPS') return log.action === 'NO_CLEAR_SIGNAL' || log.action === 'SKIP' || log.isWin === null || log.isWin === undefined;
    if (filterType === 'BIG') return log.actualBigSmall === 'BIG';
    if (filterType === 'SMALL') return log.actualBigSmall === 'SMALL';
    if (filterType === 'ODD') return log.actualOddEven === 'ODD';
    if (filterType === 'EVEN') return log.actualOddEven === 'EVEN';
    return true;
  });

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
    <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px' }}>
      
      {/* Table Header Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '12px'
      }}>
        <div>
          <h3 className="font-heading" style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            {isHi ? 'विस्तृत ड्रा हिस्ट्री एवं लाइव प्रेडिक्शन ऑडिट' : 'COMPLETE ROUND HISTORY & PREDICTION AUDIT'}
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            {isHi ? 'हर राउंड के वास्तविक परिणाम, नंबर अनुमान और WIN/LOSS का पारदर्शी ऑडिट' : 'Transparent tracking of every round prediction vs official result (losses never hidden)'}
          </p>
        </div>

        {/* Source Toggle + Search + CSV */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {normalizedLiveRows.length > 0 && (
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <button
                onClick={() => { setSourceTab('WALK_FORWARD'); setFilterType('ALL'); }}
                style={{
                  background: sourceTab === 'WALK_FORWARD' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                  color: sourceTab === 'WALK_FORWARD' ? 'var(--neon-cyan)' : '#94a3b8',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isHi ? `वॉक-फॉरवर्ड (${historyLogs.length})` : `Backtest All (${historyLogs.length})`}
              </button>
              <button
                onClick={() => { setSourceTab('LIVE'); setFilterType('ALL'); }}
                style={{
                  background: sourceTab === 'LIVE' ? 'rgba(0, 245, 155, 0.2)' : 'transparent',
                  color: sourceTab === 'LIVE' ? 'var(--neon-green)' : '#94a3b8',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isHi ? `लाइव सेव्ड ऑडिट (${normalizedLiveRows.length})` : `Live Saved (${normalizedLiveRows.length})`}
              </button>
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
            { id: 'SMALL', label: isHi ? 'छोटा (SMALL 0-4)' : 'Small Only' },
            { id: 'ODD', label: isHi ? 'विषम (ODD)' : 'Odd Only' },
            { id: 'EVEN', label: isHi ? 'सम (EVEN)' : 'Even Only' }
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
          {[30, 60, 100, 'ALL'].map(ps => (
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
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.82rem',
          textAlign: 'left'
        }}>
          <thead>
            <tr style={{
              borderBottom: '1px solid var(--border-subtle)',
              color: '#94a3b8',
              fontSize: '0.74rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'पीरियड नंबर' : 'Period ID'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'ड्रॉ संख्या' : 'Winning Number'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'परिणाम' : 'Odd / Even'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'आकार' : 'Size'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'अनुमानित (नंबर)' : 'Prediction (#)'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'संभावना / कॉन्फिडेंस' : 'Prob / Conf'}</th>
              <th style={{ padding: '10px 12px' }}>{isHi ? 'निर्णय' : 'Result'}</th>
            </tr>
          </thead>
          <tbody>
            {displayedLogs.map((log, index) => {
              const isOdd = log.actualOddEven === 'ODD';
              const num = parseInt(log.number, 10);
              const hasValidNum = !Number.isNaN(num);
              const isMixed = num === 0 || num === 5;
              const probDisplay = log.probabilityPercent ?? log.confidence;

              return (
                <tr
                  key={`${log.issueNumber}-${index}`}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                    background: index % 2 === 0 ? 'rgba(0, 0, 0, 0.15)' : 'transparent',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? 'rgba(0, 0, 0, 0.15)' : 'transparent'}
                >
                  {/* Period ID */}
                  <td className="font-mono" style={{ padding: '10px 12px', color: '#cbd5e1' }}>
                    {log.issueNumber}
                  </td>

                  {/* Winning Ball Number */}
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className={`ball-badge ${
                        isMixed
                          ? (num === 0 ? 'ball-violet-red' : 'ball-violet-green')
                          : (log.actualColor === 'green' ? 'ball-green' : 'ball-red')
                      }`} style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}>
                        {hasValidNum ? num : '-'}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        {log.actualColor}
                      </span>
                    </div>
                  </td>

                  {/* Odd / Even Result */}
                  <td style={{ padding: '10px 12px' }}>
                    <span className={isOdd ? 'pill-odd' : 'pill-even'} style={{ fontSize: '0.75rem', padding: '2px 8px' }}>
                      {log.actualOddEven}
                    </span>
                  </td>

                  {/* Big / Small */}
                  <td style={{ padding: '10px 12px' }}>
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

                  {/* Predicted + Exact Number */}
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{
                        color: log.predicted === 'BIG' ? 'var(--neon-green)' : (log.predicted === 'SMALL' ? 'var(--neon-blue)' : (log.predicted === 'ODD' ? 'var(--neon-cyan)' : 'var(--neon-gold)')),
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
                          padding: '1px 6px',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 800
                        }}>
                          #{log.predictedNumber}{log.exactHit ? ' ✓' : ''}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Probability / Confidence */}
                  <td className="font-mono" style={{ padding: '10px 12px', color: '#94a3b8' }}>
                    <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{probDisplay}%</span>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}> ({log.confidence}%)</span>
                  </td>

                  {/* Win / Loss Verdict */}
                  <td style={{ padding: '10px 12px' }}>
                    {(log.action === 'NO_CLEAR_SIGNAL' || log.action === 'SKIP' || log.isWin === null || log.isWin === undefined) ? (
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
