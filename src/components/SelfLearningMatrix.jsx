import React from 'react';
import { Brain, Sparkles, RotateCcw, Activity, Shield, Zap, Database, TrendingUp, HelpCircle } from 'lucide-react';

function SelfLearningMatrix({
  learnedWeights,
  onResetLearning,
  regime,
  targetType = 'bigSmall',
  language
}) {
  const isHi = language === 'hi';
  const {
    crowdLiquidity = 0.00,
    bayesianTrans = 1.35,
    rollingTrend = 1.05,
    ewma = 0.95,
    markov2 = 0.90,
    dragonTrend = 0.80,
    clusterParity = 0.60,
    poissonWait = 0.45,
    omissionRev = 0.35,
    nGram = 0.20,
    decisionTree = 0.15,
    logisticML = 0.10,
    fourierCycle = 0.00,
    learningRounds = 0,
    recentAccuracy = 50.0,
    dailyRoundsTrained = 0,
    fullHistoryWarmupCount = 0,
    causalMlByField = {},
    driftStateByField = {},
    regimePerformanceByField = {},
    recentLearningReceipts = []
  } = learnedWeights || {};
  const activeField = targetType === 'oddEven' ? 'oddEven' : 'bigSmall';
  const activeRegimePerf = regimePerformanceByField?.[activeField] || {};
  const mlUpdatesCount = causalMlByField?.[activeField]?.updates || 0;
  const activeDrift = driftStateByField?.[activeField] || {};
  const driftTrail = Array.isArray(activeDrift.trail8) ? activeDrift.trail8 : [];
  const driftRate = driftTrail.length >= 6 ? (driftTrail.reduce((a, b) => a + b, 0) / driftTrail.length) : 0.50;
  const isDriftBoostActive = Boolean((activeDrift.consecLoss || 0) >= 2 || (driftTrail.length >= 6 && driftRate <= 0.375));

  const models = [
    { key: 'bayesianTrans', name: isHi ? 'निरंतर डिकेड 10x10 बायेस' : 'Contiguous Decayed 10x10 Bayes', weight: bayesianTrans, color: '#ffb703' },
    { key: 'markov2', name: isHi ? 'श्रिंकेज निरंतर मार्कोव' : 'Contiguous Shrinkage Markov', weight: markov2, color: '#00f2fe' },
    { key: 'rollingTrend', name: isHi ? 'फास्ट-16 रोलिंग (चॉप-शील्डेड)' : 'Fast-16 Rolling (Chop-Shielded)', weight: rollingTrend, color: '#00f59b' },
    { key: 'ewma', name: isHi ? 'EWMA-0.10 सेशन वेग' : 'EWMA-0.10 Session Velocity', weight: ewma, color: '#38bdf8' },
    { key: 'dragonTrend', name: isHi ? 'मल्टी-सेगमेंट ड्रैगन हैज़र्ड' : 'Multi-Segment Dragon Hazard', weight: dragonTrend, color: '#fb923c' },
    { key: 'clusterParity', name: isHi ? '30-ड्रा मीन रिवर्शन (ड्रैगन-शील्डेड)' : '30-Draw Reversion (Dragon-Shielded)', weight: clusterParity, color: '#a3e635' },
    { key: 'poissonWait', name: isHi ? 'ड्रैगन-सेफ प्वासों हैज़र्ड' : 'Dragon-Safe Poisson Hazard', weight: poissonWait, color: '#06d6a0' },
    { key: 'nGram', name: isHi ? 'निरंतर N-ग्राम अनुक्रम' : 'Contiguous 2-Gram Pattern', weight: nGram, color: '#4facfe' },
    { key: 'omissionRev', name: isHi ? 'ओमिशन Z-रिवर्शन (ड्रैगन-शील्डेड)' : 'Omission Z (Dragon-Shielded)', weight: omissionRev, color: '#ff3366' },
    { key: 'logisticML', name: isHi ? 'L2 लॉजिस्टिक ML (चॉप-सक्रिय)' : 'Regularized Logistic ML', weight: logisticML, color: '#e040fb' },
    { key: 'decisionTree', name: isHi ? 'डिसीजन ट्री एन्सेम्बल v2' : 'Weighted Decision Tree v2', weight: decisionTree, color: '#c084fc' },
    { key: 'fourierCycle', name: isHi ? 'हार्मोनिक वेव (निष्क्रिय)' : 'Fourier Harmonic (Disabled)', weight: fourierCycle, color: '#64748b' },
    { key: 'crowdLiquidity', name: isHi ? 'पूल मॉनिटर (निष्क्रिय)' : 'Pool Monitor (Disabled)', weight: crowdLiquidity, color: '#64748b' }
  ];

  // Regime labels matching analyzeAlgorithmState & analyzeFieldPatterns
  const regimeLabels = {
    MOMENTUM_TREND: isHi ? '🚀 दिशात्मक मोमेंटम ट्रेंड सक्रिय' : '🚀 Directional Momentum Trend Active',
    CHOP_REVERSION: isHi ? '⚖️ रिवर्शन चॉप (स्ट्रीक टूटने की प्रवृत्ति सक्रिय)' : '⚖️ Chop Mean-Reversion Active',
    STREAK_PERSISTENCE: isHi ? '🐉 स्ट्रीक निरंतरता चरण (ड्रैगन सक्रिय)' : '🐉 Streak Persistence Regime',
    DRAGON_STREAK: isHi ? '🐉 ड्रैगन स्ट्रीक चरण' : '🐉 Dragon Streak Regime',
    PING_PONG_WAVE: isHi ? '🏓 पिंग-पोंग तरंग (अदला-बदली ज़िग-ज़ैग)' : '🏓 Ping-Pong Wave Regime',
    MARKOV_PATTERN_LEAN: isHi ? '🧬 मार्कोव अनुक्रम झुकाव सक्रिय' : '🧬 Markov Sequence Skew Active',
    MEAN_REVERSION_SKEW: isHi ? '⚖️ मीन रिवर्शन असंतुलन' : '⚖️ Mean Reversion Skew',
    OSCILLATION_CHOP: isHi ? '🌀 ऑसिलेशन शोर' : '🌀 Choppy Oscillation',
    EQUILIBRIUM: isHi ? '⚖️ संतुलित RNG साम्यावस्था' : '⚖️ Balanced RNG Equilibrium'
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px' }}>
      
      {/* Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.25), rgba(157, 78, 221, 0.25))',
            border: '1px solid rgba(0, 242, 254, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--neon-cyan)'
          }}>
            <Brain size={22} className="pulse-badge" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 className="font-heading" style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                {isHi ? '🧠 सांख्यिकीय एडेप्टिव लर्निंग मैट्रिक्स (Adaptive Quant Matrix)' : '🧠 ADAPTIVE STATISTICAL QUANT MATRIX'}
              </h3>
              <span style={{
                background: 'rgba(0, 245, 155, 0.15)',
                color: 'var(--neon-green)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 800,
                border: '1px solid rgba(0, 245, 155, 0.3)'
              }}>
                IN-MEMORY SELF-LEARNING (ZERO DB)
              </span>
              {isDriftBoostActive && (
                <span style={{
                  background: 'rgba(245, 158, 11, 0.16)',
                  color: '#fbbf24',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  border: '1px solid rgba(245, 158, 11, 0.35)'
                }}>
                  ⚡ DRIFT-BOOST RECOVERY ({activeDrift.consecLoss || 0}L)
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
              {isHi 
                ? 'पूर्ण-डेटा एडेप्टिव इंजन (v10) बिना डेटाबेस के 100% ऐतिहासिक ड्रा (CTW 1–4 + Causal7 ML + ड्रिफ्ट-रिकवरी) सीधे RAM में कैलकुलेट व लर्न करता है।'
                : 'Zero-DB Full-Data Engine (v10) scans 100% of available history (CTW 1–4 + Causal7 ML + Drift-Boost + Regime-EB) directly in RAM.'}
            </p>
          </div>
        </div>

        {/* Learning Stats & Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{
            background: 'rgba(0, 245, 155, 0.1)',
            border: '1px solid rgba(0, 245, 155, 0.3)',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--neon-green)'
          }}>
            {isHi ? '24/7 प्रशिक्षित ड्रा:' : '24/7 Trained Draws:'} <strong>{dailyRoundsTrained || learningRounds} / 2880</strong>
          </div>

          <div style={{
            background: 'rgba(0, 242, 254, 0.1)',
            border: '1px solid rgba(0, 242, 254, 0.3)',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--neon-cyan)'
          }}>
            {isHi ? 'रोलिंग सटीकता:' : 'Rolling Acc:'} <strong>{recentAccuracy}%</strong>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            color: '#cbd5e1'
          }}>
            {isHi ? 'कुल राउंड्स:' : 'Total Rounds:'} <strong style={{ color: 'var(--neon-gold)' }}>{learningRounds}</strong>
          </div>

          <button
            onClick={onResetLearning}
            title={isHi ? 'लर्निंग रीसेट करें' : 'Reset Learning Weights'}
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '0.75rem', gap: '4px' }}
          >
            <RotateCcw size={13} />
            <span>{isHi ? 'रीसेट' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* 4-Tier Statistical Guardrails Badge Strip */}
      <div style={{
        background: 'linear-gradient(90deg, rgba(0, 245, 155, 0.08), rgba(0, 242, 254, 0.08))',
        border: '1px solid rgba(0, 245, 155, 0.25)',
        borderRadius: '8px',
        padding: '8px 12px',
        marginBottom: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        fontSize: '0.74rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--neon-green)', fontWeight: 700 }}>
          <Shield size={14} />
          <span>{isHi ? '🛡️ 4x सांख्यिकीय सुरक्षा गार्ड्स सक्रिय (Statistical Guardrails Active)' : '🛡️ 4x Statistical Guardrails Active'}</span>
        </div>
        <div style={{ display: 'flex', gap: '10px', color: '#94a3b8', flexWrap: 'wrap' }}>
          <span>✓ {isHi ? '5+ स्ट्रीक थकावट' : '5+ Streak'}</span>
          <span>✓ {isHi ? '4+ पिंग-पोंग चॉप' : '4+ PingPong'}</span>
          <span>✓ {isHi ? 'अति-दांव क्राउड ट्रैप' : 'Crowd Trap'}</span>
          <span>✓ {isHi ? 'सर्किट ब्रेकर (कम सहमति पर रोक)' : 'Circuit Breaker'}</span>
        </div>
      </div>

      {/* Current Market Regime Badge */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.3)',
        borderRadius: '10px',
        padding: '10px 14px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        border: '1px solid var(--border-subtle)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={16} color="var(--neon-gold)" />
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            {isHi ? 'वर्तमान बाज़ार स्थिति (Active Regime):' : 'Active Market Regime:'}
          </span>
          <strong className="glow-text-gold" style={{ fontSize: '0.85rem' }}>
            {regimeLabels[regime] || regimeLabels['EQUILIBRIUM']}
          </strong>
        </div>

        <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Database size={12} color="var(--neon-cyan)" />
          <span>{isHi ? 'बायेसियन 10x10 स्टेट्स एक्टिव' : '10x10 Bayesian State Active'}</span>
        </div>
      </div>

      {/* 8 Models Adaptive Weights Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: '10px'
      }}>
        {models.map(m => {
          const percent = Math.min(100, Math.round((m.weight / 2.5) * 100));
          return (
            <div
              key={m.key}
              style={{
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '10px 12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.74rem', color: '#cbd5e1', fontWeight: 600 }}>
                  {m.name}
                </span>
                <span className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: m.weight === 0 ? '#64748b' : m.color }}>
                  {m.weight === 0 ? 'OFF' : `${m.weight.toFixed(2)}x`}
                </span>
              </div>

              {/* Weight Power Bar */}
              <div style={{
                width: '100%',
                height: '6px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '9999px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${percent}%`,
                  height: '100%',
                  background: m.color,
                  boxShadow: `0 0 8px ${m.color}`,
                  borderRadius: '9999px',
                  transition: 'width 0.4s ease'
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Post-Round Learning Receipt: What the Engine Learned After Each Settled Answer */}
      {recentLearningReceipts && recentLearningReceipts.length > 0 && (
        <div style={{
          marginTop: '16px',
          background: 'rgba(0, 0, 0, 0.45)',
          border: '1px solid rgba(0, 242, 254, 0.3)',
          borderRadius: '12px',
          padding: '14px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrendingUp size={15} />
              <span>{isHi ? '🔄 पोस्ट-राउंड लर्निंग रसीद (हर परिणाम के बाद सीखा गया अपडेट)' : '🔄 Post-Round Continuous Learning Feed (Weight Adaptation After Every Result)'}</span>
            </div>
            <span className="font-mono" style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              {isHi ? `नवीनतम ${Math.min(5, recentLearningReceipts.length)} राउंड्स` : `Latest ${Math.min(5, recentLearningReceipts.length)} Updates`}
            </span>
          </div>

          {(() => {
            const latest = recentLearningReceipts[0];
            return (
              <div style={{
                background: latest.isWin === true ? 'rgba(0, 245, 155, 0.08)' : (latest.isWin === false ? 'rgba(255, 51, 102, 0.08)' : 'rgba(255, 255, 255, 0.04)'),
                border: `1px solid ${latest.isWin === true ? 'rgba(0, 245, 155, 0.35)' : (latest.isWin === false ? 'rgba(255, 51, 102, 0.3)' : 'var(--border-subtle)')}`,
                borderRadius: '10px',
                padding: '10px 12px',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.76rem', marginBottom: '6px' }}>
                  <span>
                    <strong className="font-mono" style={{ color: '#e2e8f0' }}>#{String(latest.issueNumber).slice(-6)}</strong>
                    {' · '}
                    {isHi ? 'अनुमान:' : 'Pred:'}{' '}
                    <strong style={{ color: 'var(--neon-cyan)' }}>{latest.predicted}</strong>
                    {' vs '}
                    {isHi ? 'वास्तविक:' : 'Actual:'}{' '}
                    <strong style={{ color: '#f8fafc' }}>{latest.actual} (#{latest.actualNumber})</strong>
                  </span>
                  <span className="font-mono" style={{
                    fontWeight: 900,
                    color: latest.isWin === true ? 'var(--neon-green)' : (latest.isWin === false ? 'var(--neon-red)' : 'var(--neon-gold)')
                  }}>
                    {latest.isWin === true ? '✅ WIN -> Weights Reinforced' : (latest.isWin === false ? '❌ LOSS -> Weights Penalized & Adapted' : '⏸️ SKIPPED')}
                  </span>
                </div>

                <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginBottom: '6px' }}>
                  <strong>{isHi ? 'निदान (Diagnosis):' : 'Root Cause:'}</strong> {latest.diagnosis}
                  {latest.matrixUpdate ? ` · Bayesian Matrix[${latest.matrixUpdate}] +1` : ''}
                </div>
                {latest.selfCorrectionNote && (
                  <div style={{ fontSize: '0.7rem', color: '#6ee7b7', marginBottom: '8px' }}>
                    {latest.selfCorrectionNote}
                  </div>
                )}
                {(['NORMAL', 'DRAGON', 'CHOP'].some(k => (activeRegimePerf?.[k]?.total || 0) > 0) || mlUpdatesCount > 0) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                    {mlUpdatesCount > 0 && (
                      <span
                        style={{
                          fontSize: '0.67rem',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: '#7dd3fc',
                          border: '1px solid rgba(56, 189, 248, 0.25)'
                        }}
                      >
                        Causal7 ML: {mlUpdatesCount}u{fullHistoryWarmupCount > 0 ? ` · DeepWarmup: ${fullHistoryWarmupCount}r` : ''}
                      </span>
                    )}
                    {['NORMAL', 'DRAGON', 'CHOP'].map(bucket => {
                      const st = activeRegimePerf?.[bucket];
                      if (!st || !st.total) return null;
                      const pct = ((st.wins / st.total) * 100).toFixed(1);
                      return (
                        <span
                          key={bucket}
                          style={{
                            fontSize: '0.67rem',
                            padding: '2px 7px',
                            borderRadius: '4px',
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#a7f3d0',
                            border: '1px solid rgba(16, 185, 129, 0.25)'
                          }}
                        >
                          {bucket}: {st.wins}/{st.total} ({pct}%)
                        </span>
                      );
                    })}
                  </div>
                )}

                {Array.isArray(latest.weightChanges) && latest.weightChanges.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {latest.weightChanges.map(wc => (
                      <span
                        key={wc.model}
                        className="font-mono"
                        style={{
                          fontSize: '0.69rem',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          background: wc.wasCorrect ? 'rgba(0, 245, 155, 0.14)' : 'rgba(255, 51, 102, 0.12)',
                          border: `1px solid ${wc.wasCorrect ? 'rgba(0, 245, 155, 0.35)' : 'rgba(255, 51, 102, 0.3)'}`,
                          color: wc.wasCorrect ? 'var(--neon-green)' : '#fda4af'
                        }}
                      >
                        {wc.model}: {wc.before}→{wc.after} ({wc.delta >= 0 ? `+${wc.delta}` : wc.delta})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {recentLearningReceipts.length > 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.71rem', color: '#94a3b8' }}>
              {recentLearningReceipts.slice(1, 5).map((rec, idx) => (
                <div key={`${rec.issueNumber}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', padding: '4px 6px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                  <span className="font-mono">#{String(rec.issueNumber).slice(-5)} · {rec.predicted}→{rec.actual}({rec.actualNumber})</span>
                  <span style={{ color: rec.isWin ? 'var(--neon-green)' : 'var(--neon-red)', fontWeight: 700 }}>
                    {rec.isWin ? 'WIN' : 'LOSS'} · {rec.regimeDetected} · Acc:{rec.recentAccuracy}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default React.memo(SelfLearningMatrix);
