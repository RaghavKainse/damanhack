import React, { useState } from 'react';
import {
  Database,
  BarChart3,
  TrendingUp,
  Layers,
  Clock,
  Activity,
  CheckCircle2,
  AlertCircle,
  Cpu
} from 'lucide-react';

/**
 * Transparent, Non-Fabricated Deep Historical Analytics & Walk-Forward Optimization Panel.
 * Displays real measured statistics across ALL available verified draws (with honest disclosure
 * of exact historical span toward the 1-year benchmark — never fabricating unavailable dates).
 */
function HistoricalDeepAnalytics({
  deepAnalysis,
  optimizationReport,
  onRunOptimization,
  isOptimizing = false,
  language = 'hi'
}) {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState('frequencies'); // 'frequencies' | 'sequences' | 'trends' | 'optimizer'

  if (!deepAnalysis || !deepAnalysis.metadata || deepAnalysis.metadata.totalDraws === 0) {
    return null;
  }

  const {
    metadata,
    digitFrequencies = [],
    chiSquareTest = {},
    digitGaps = [],
    binaryTrends = {},
    streakDistribution = [],
    patterns = {},
    topSequences = { order2: [], order3: [] }
  } = deepAnalysis;

  const gapMap = Object.fromEntries(digitGaps.map(g => [g.number, g]));

  return (
    <div className="glass-panel" style={{ padding: '22px', marginBottom: '20px', position: 'relative' }}>

      {/* 1. Header & Dataset Span Disclosure */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.2), rgba(0, 245, 155, 0.2))',
            border: '1px solid rgba(0, 242, 254, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--neon-cyan)'
          }}>
            <Database size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h3 className="font-heading" style={{ fontSize: '1.08rem', fontWeight: 900 }}>
                {isHi ? '📊 संपूर्ण ऐतिहासिक डेटा विश्लेषण (Full Historical Dataset)' : '📊 COMPLETE HISTORICAL DATASET ANALYTICS'}
              </h3>
              <span className="font-mono" style={{
                background: 'rgba(0, 245, 155, 0.14)',
                color: 'var(--neon-green)',
                border: '1px solid rgba(0, 245, 155, 0.35)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 800
              }}>
                {metadata.totalDraws.toLocaleString()} {isHi ? 'सत्यापित राउंड्स' : 'Verified Rounds'}
              </span>
            </div>
            <p style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '3px' }}>
              {isHi
                ? `उपलब्ध अवधि: ${metadata.earliestDate} से ${metadata.latestDate} (${metadata.spanDays} दिन / 365-दिन लक्ष्य का ${metadata.oneYearCoveragePercent}% — बिना किसी नकली डेटा के)`
                : `Verified Archive Span: ${metadata.earliestDate} to ${metadata.latestDate} (${metadata.spanDays} days / ${metadata.oneYearCoveragePercent}% of 1-Year goal — non-fabricated archive)`}
            </p>
          </div>
        </div>

        {/* Chi-Square RNG Uniformity Pill */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.45)',
          border: `1px solid ${chiSquareTest.isUniform ? 'rgba(0, 242, 254, 0.35)' : 'rgba(255, 183, 3, 0.45)'}`,
          borderRadius: '10px',
          padding: '6px 12px',
          fontSize: '0.75rem'
        }}>
          <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>
            {isHi ? 'काइ-स्क्वायर समरूपता जांच (χ² df=9):' : 'Chi-Square Uniformity (χ² df=9):'}
          </div>
          <div className="font-mono" style={{ fontWeight: 800, color: chiSquareTest.isUniform ? 'var(--neon-cyan)' : 'var(--neon-gold)' }}>
            χ² = {chiSquareTest.chiSquare} ({chiSquareTest.isUniform ? (isHi ? 'संतुलित RNG' : 'Uniform RNG') : (isHi ? 'विचलन पाया गया' : 'Deviation')})
          </div>
        </div>
      </div>

      {/* Honest Data Notice Banner if < 365 Days */}
      {!metadata.isFullYearAvailable && (
        <div style={{
          background: 'rgba(255, 183, 3, 0.08)',
          border: '1px solid rgba(255, 183, 3, 0.3)',
          borderRadius: '10px',
          padding: '8px 12px',
          marginBottom: '14px',
          fontSize: '0.73rem',
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={15} color="var(--neon-gold)" style={{ flexShrink: 0 }} />
          <span>
            {isHi
              ? `ईमानदार डेटा प्रकटीकरण: बाहरी ड्रॉ सर्वर केवल नवीनतम 10 राउंड्स देता है; हमारा स्टोरेज लगातार ${metadata.spanDays} दिनों के ${metadata.totalDraws.toLocaleString()} वास्तविक राउंड्स जमा कर चुका है। अप्राप्य 1-वर्षीय डेटा कभी नकली (fabricate) नहीं बनाया जाता।`
              : `Transparent Data Note: The upstream draw CDN only exposes the latest 10 rounds; our archive currently stores ${metadata.totalDraws.toLocaleString()} verified rounds spanning ${metadata.spanDays} days and continuously grows toward 365 days without fabricating missing dates.`}
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap',
        marginBottom: '16px',
        background: 'rgba(0, 0, 0, 0.35)',
        padding: '4px',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle)'
      }}>
        {[
          { id: 'frequencies', label: isHi ? '🔢 आवृत्ति व गैप्स (0-9)' : '🔢 Frequencies & Gaps (0-9)' },
          { id: 'sequences', label: isHi ? '🧬 सीक्वेंस व पैटर्न' : '🧬 Sequences & Patterns' },
          { id: 'trends', label: isHi ? '📈 मल्टी-विंडो ट्रेंड्स' : '📈 Multi-Window Trends' },
          { id: 'optimizer', label: isHi ? '⚙️ वॉक-फॉरवर्ड ऑप्टिमाइज़र' : '⚙️ Walk-Forward Optimizer' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              background: activeTab === t.id ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
              color: activeTab === t.id ? 'var(--neon-cyan)' : '#94a3b8',
              border: activeTab === t.id ? '1px solid rgba(0, 242, 254, 0.45)' : '1px solid transparent',
              padding: '6px 12px',
              borderRadius: '7px',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Digit Frequencies & Gap Matrix */}
      {activeTab === 'frequencies' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: '#94a3b8', fontSize: '0.72rem' }}>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'अंक' : 'Digit'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'कुल बार' : 'Count'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'प्रायिकता %' : 'Observed %'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'Z-स्कोर' : 'Z-Score'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'वर्तमान गैप' : 'Current Gap'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'औसत गैप' : 'Mean Gap'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'अधिकतम गैप' : 'Max Gap'}</th>
                <th style={{ padding: '8px 10px' }}>{isHi ? 'स्थिति' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {digitFrequencies.map(df => {
                const gap = gapMap[df.number] || {};
                const isMixed = df.number === 0 || df.number === 5;
                const ballClass = isMixed
                  ? (df.number === 0 ? 'ball-violet-red' : 'ball-violet-green')
                  : (df.number % 2 !== 0 ? 'ball-green' : 'ball-red');

                return (
                  <tr key={df.number} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '7px 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className={`ball-badge ${ballClass}`} style={{ width: '26px', height: '26px', fontSize: '0.82rem' }}>
                          {df.number}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                          {df.isBig ? 'BIG' : 'SMALL'} / {df.isOdd ? 'ODD' : 'EVEN'}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono" style={{ padding: '7px 10px', fontWeight: 700 }}>{df.count}</td>
                    <td className="font-mono" style={{ padding: '7px 10px', color: df.percent >= 10.5 ? 'var(--neon-green)' : (df.percent <= 9.5 ? 'var(--neon-cyan)' : '#e2e8f0') }}>
                      {df.percent.toFixed(2)}%
                    </td>
                    <td className="font-mono" style={{ padding: '7px 10px', color: Math.abs(df.zScore) >= 1.5 ? 'var(--neon-gold)' : '#94a3b8' }}>
                      {df.zScore >= 0 ? `+${df.zScore}` : df.zScore}
                    </td>
                    <td className="font-mono" style={{ padding: '7px 10px', fontWeight: 800, color: gap.isOverdue ? 'var(--neon-gold)' : '#f8fafc' }}>
                      {gap.currentGap ?? 0} {isHi ? 'राउंड' : 'rds'}
                    </td>
                    <td className="font-mono" style={{ padding: '7px 10px', color: '#94a3b8' }}>{gap.meanGap ?? 9}</td>
                    <td className="font-mono" style={{ padding: '7px 10px', color: '#94a3b8' }}>{gap.maxGap ?? 0}</td>
                    <td style={{ padding: '7px 10px' }}>
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '5px',
                        background: gap.isOverdue ? 'rgba(255,183,3,0.18)' : (df.status === 'HOT' ? 'rgba(0,245,155,0.15)' : 'rgba(255,255,255,0.06)'),
                        color: gap.isOverdue ? 'var(--neon-gold)' : (df.status === 'HOT' ? 'var(--neon-green)' : '#cbd5e1')
                      }}>
                        {gap.isOverdue ? (isHi ? 'विलंबित (Overdue)' : 'OVERDUE') : df.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: Sequences, Patterns & Streak Lengths */}
      {activeTab === 'sequences' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          {/* Empirical Pattern Transitions */}
          <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '14px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--neon-cyan)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={15} />
              {isHi ? `अनुक्रम संक्रमण (${patterns.totalTransitions} ट्रांज़िशन)` : `Empirical Sequence Rates (${patterns.totalTransitions} transitions)`}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.76rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Big/Small Same vs Flip:</span>
                <span className="font-mono" style={{ fontWeight: 800 }}>{patterns.bsSamePercent}% / {patterns.bsFlipPercent}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Odd/Even Same vs Flip:</span>
                <span className="font-mono" style={{ fontWeight: 800 }}>{patterns.oeSamePercent}% / {patterns.oeFlipPercent}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Double-Pair Completion (A-A-B -&gt; B):</span>
                <span className="font-mono" style={{ fontWeight: 800 }}>{patterns.doubleFormingCompleteRate}% ({patterns.doubleFormingTotal}x)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Mirror Break Rate (A-B-B-A -&gt; B):</span>
                <span className="font-mono" style={{ fontWeight: 800 }}>{patterns.mirrorContinueRate}% ({patterns.mirrorAbbaTotal}x)</span>
              </div>
            </div>

            <div style={{ marginTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#cbd5e1', marginBottom: '6px' }}>
                {isHi ? '2-स्टेप व शीर्ष 3-स्टेप अनुक्रम:' : '2-Gram & Top 3-Gram Binary Sequences:'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', fontSize: '0.72rem' }}>
                {(topSequences.order2 || []).map(g => (
                  <div key={g.pattern} style={{ background: 'rgba(255,255,255,0.03)', padding: '5px 8px', borderRadius: '6px' }}>
                    <span className="font-mono" style={{ fontWeight: 800, color: 'var(--neon-gold)' }}>{g.pattern}</span>{' '}
                    <span style={{ color: '#94a3b8' }}>({g.total})</span>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>
                      Next B: {g.nextBigPercent}% | S: {g.nextSmallPercent}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Streak Distribution */}
          <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '14px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--neon-green)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BarChart3 size={15} />
              {isHi ? 'स्ट्रीक लंबाई बनाम सैद्धांतिक वितरण' : 'Streak Length Observed vs Geometric Theory'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {streakDistribution.map(st => (
                <div key={st.length} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.74rem' }}>
                  <span className="font-mono" style={{ width: '32px', fontWeight: 800, color: '#cbd5e1' }}>{st.length}x</span>
                  <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.min(100, st.observedPercent * 1.8)}%`,
                      height: '100%',
                      background: 'var(--neon-green)'
                    }} />
                  </div>
                  <span className="font-mono" style={{ width: '135px', textAlign: 'right', color: '#94a3b8' }}>
                    {st.count} ({st.observedPercent}% vs {st.expectedPercent}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Multi-Window Trends */}
      {activeTab === 'trends' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {Object.values(binaryTrends).filter(Boolean).map(tr => (
            <div key={tr.label} style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '12px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>{tr.label}</span>
                <span className="font-mono" style={{ fontSize: '0.72rem', color: '#94a3b8' }}>H={tr.entropyBS}</span>
              </div>
              <div style={{ fontSize: '0.75rem', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--neon-green)' }}>BIG: {tr.bigPercent}% ({tr.bigCount})</span>
                <span style={{ color: 'var(--neon-blue)' }}>SMALL: {tr.smallPercent}% ({tr.smallCount})</span>
              </div>
              <div style={{ fontSize: '0.75rem', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--neon-cyan)' }}>ODD: {tr.oddPercent}%</span>
                <span style={{ color: 'var(--neon-gold)' }}>EVEN: {tr.evenPercent}%</span>
              </div>
              <div className="font-mono" style={{ fontSize: '0.69rem', color: '#64748b' }}>
                Z(B/S) = {tr.zScoreBS} | Z(O/E) = {tr.zScoreOE}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: Continuous Walk-Forward Backtest Optimizer */}
      {activeTab === 'optimizer' && (
        <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--neon-gold)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={16} />
                {isHi ? 'वॉक-फॉरवर्ड एल्गोरिदम ऑप्टिमाइज़र (Zero Future Lookahead)' : 'Walk-Forward Algorithm Optimizer (Zero Lookahead)'}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '2px' }}>
                {isHi
                  ? 'वास्तविक ऐतिहासिक राउंड्स पर अनेक हेज लर्निंग रेट्स को आउट-ऑफ-सैंपल टेस्ट कर सबसे कम Brier त्रुटि वाले वेट्स चुनता है।'
                  : 'Evaluates multiple online Exponentiated Gradient configurations strictly out-of-sample on historical draws and selects lowest Brier loss.'}
              </div>
            </div>

            {onRunOptimization && (
              <button
                onClick={onRunOptimization}
                disabled={isOptimizing}
                className="btn-primary"
                style={{ padding: '8px 14px', fontSize: '0.78rem' }}
              >
                <TrendingUp size={14} />
                <span>{isOptimizing ? (isHi ? 'ऑप्टिमाइज़ हो रहा है...' : 'Optimizing...') : (isHi ? 'वॉक-फॉरवर्ड ऑप्टिमाइज़ चलाएं' : 'Run Backtest Optimizer')}</span>
              </button>
            )}
          </div>

          {optimizationReport?.success && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Best Config</div>
                  <div className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--neon-green)' }}>
                    {optimizationReport.bestConfig.name}
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Evaluated / Accuracy</div>
                  <div className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800 }}>
                    {optimizationReport.bestConfig.winRate}% ({optimizationReport.bestConfig.wins}W / {optimizationReport.bestConfig.losses}L)
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Brier / LogLoss</div>
                  <div className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
                    {optimizationReport.bestConfig.brierScore} / {optimizationReport.bestConfig.logLoss}
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Diebold-Mariano vs Base</div>
                  <div className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800 }}>
                    p = {optimizationReport.baselineComparison.dmPValue}
                  </div>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.74rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: '#94a3b8' }}>
                      <th style={{ padding: '6px 8px', textAlign: 'left' }}>Candidate</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>Rounds</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>Win Rate</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>Brier</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>LogLoss</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>p-val</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(optimizationReport.candidates || []).map(c => (
                      <tr key={c.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '6px 8px', fontWeight: 700 }}>{c.name}</td>
                        <td className="font-mono" style={{ padding: '6px 8px', textAlign: 'right' }}>{c.sampleSize}</td>
                        <td className="font-mono" style={{ padding: '6px 8px', textAlign: 'right' }}>{c.winRate}%</td>
                        <td className="font-mono" style={{ padding: '6px 8px', textAlign: 'right', color: 'var(--neon-cyan)' }}>{c.brierScore}</td>
                        <td className="font-mono" style={{ padding: '6px 8px', textAlign: 'right' }}>{c.logLoss}</td>
                        <td className="font-mono" style={{ padding: '6px 8px', textAlign: 'right' }}>{c.pValueVsRandom}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default React.memo(HistoricalDeepAnalytics);
