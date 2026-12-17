import React, { useState } from 'react';
import {
  Zap,
  TrendingUp,
  ShieldCheck,
  Crosshair,
  Sparkles,
  Maximize2,
  ChevronDown,
  ChevronUp,
  Award,
  Crown,
  AlertTriangle
} from 'lucide-react';

function PredictionHero({
  predictionData,
  targetPeriod,
  predictionMode = 'all',
  onTogglePredictionMode
}) {
  const [showAllNumbers, setShowAllNumbers] = useState(true);

  if (!predictionData) {
    return (
      <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>
          Calculating prediction...
        </p>
      </div>
    );
  }

  const {
    action,
    prediction,
    signals = {},
    agreementCount = 0,
    badge,
    shields = {},
    probabilityPercent,
    probabilities,
    topNumber,
    goldenBasket = [],
    goldenBasketCoverage = 30,
    numberProbabilities = [],
    fourEnginePipeline: topPipeline,
    algorithmInsight
  } = predictionData;
  const fourEnginePipeline = topPipeline || algorithmInsight?.fourEnginePipeline || null;

  const hasShieldAlert = Boolean(shields?.isStreakExhausted || shields?.isChopRegime || shields?.isPingPongTrap);
  const isLowEdgeCoinflip = Boolean(shields?.isLowDeltaNoise || algorithmInsight?.isEquilibriumCoinflip || predictionData?.evidenceLevel === 'EQUILIBRIUM');
  const isBig = prediction === 'BIG';

  const primaryColor = isBig ? 'var(--neon-green)' : 'var(--neon-blue)';
  const primaryBg = isBig ? 'var(--big-bg)' : 'var(--small-bg)';
  const primaryBorder = isBig ? 'var(--big-border)' : 'var(--small-border)';
  const activeModelsCount = signals ? Object.values(signals).filter(s => s && s.weight > 0).length : 8;

  const fmtP = (val) => {
    if (val === undefined || val === null) return '--';
    const num = Number(val);
    return num <= 1.0 ? (num * 100).toFixed(1) : num.toFixed(1);
  };

  return (
    <div
      className="glass-panel"
      style={{
        padding: '18px 20px',
        marginBottom: '18px',
        position: 'relative',
        border: `1px solid ${primaryBorder}`,
        background: 'var(--bg-card)'
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px'
        }}
      >
        <div
          style={{
            background: 'var(--bg-inset)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
            padding: '5px 11px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Maximize2 size={13} color="var(--neon-cyan)" />
          <span>BIG / SMALL &amp; NUMBERS (0–9)</span>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'flex',
            background: 'var(--bg-pill)',
            padding: '3px',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            gap: '3px'
          }}
        >
          <button
            onClick={() => onTogglePredictionMode('all')}
            style={{
              background: predictionMode === 'all' ? 'var(--bg-card)' : 'transparent',
              color: predictionMode === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: predictionMode === 'all' ? '1px solid var(--border-strong)' : '1px solid transparent',
              boxShadow: predictionMode === 'all' ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
              padding: '4px 10px',
              borderRadius: '7px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Zap size={11} color="var(--neon-gold)" />
            <span>All</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('sniper')}
            style={{
              background: predictionMode === 'sniper' ? 'var(--bg-card)' : 'transparent',
              color: predictionMode === 'sniper' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: predictionMode === 'sniper' ? '1px solid var(--border-strong)' : '1px solid transparent',
              boxShadow: predictionMode === 'sniper' ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
              padding: '4px 9px',
              borderRadius: '7px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Crosshair size={11} color="var(--neon-cyan)" />
            <span>Balanced</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('ultra_sniper')}
            style={{
              background: predictionMode === 'ultra_sniper' ? 'var(--bg-card)' : 'transparent',
              color: predictionMode === 'ultra_sniper' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: predictionMode === 'ultra_sniper' ? '1px solid var(--border-strong)' : '1px solid transparent',
              boxShadow: predictionMode === 'ultra_sniper' ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
              padding: '4px 9px',
              borderRadius: '7px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ShieldCheck size={11} color="var(--neon-green)" />
            <span>Strict</span>
          </button>
        </div>

        <span className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
          #{targetPeriod || '---'}
        </span>
      </div>

      {/* Main Hero Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px',
          alignItems: 'start'
        }}
      >
        {/* Left Box: BIG/SMALL + VIP Digit + 0-9 */}
        <div
          style={{
            background: primaryBg,
            border: `1.5px solid ${primaryBorder}`,
            borderRadius: '14px',
            padding: '16px',
            textAlign: 'center'
          }}
        >
          {/* Concise Status Chip */}
          <div style={{ marginBottom: '10px' }}>
            {action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL' ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: 'var(--warn-bg)', border: '1px solid var(--warn-border)', color: 'var(--warn-text)',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <AlertTriangle size={12} /> No Clear Edge
              </span>
            ) : hasShieldAlert ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: 'var(--warn-bg)', border: '1px solid var(--warn-border)', color: 'var(--warn-text)',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <ShieldCheck size={12} />
                {shields?.isDragonActive ? 'Dragon Shield Active' : 'Chop Shield Active'}
              </span>
            ) : isLowEdgeCoinflip ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: 'var(--warn-bg)', border: '1px solid var(--warn-border)', color: 'var(--warn-text)',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <AlertTriangle size={12} /> Low Edge
              </span>
            ) : (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: 'var(--win-bg)', border: '1px solid var(--win-border)', color: 'var(--win-text)',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <Sparkles size={12} />
                {badge === 'ULTRA_SNIPER' ? 'High Consensus' : 'Confirmed Signal'}
              </span>
            )}
          </div>

          <h2
            className="font-heading"
            style={{
              fontSize: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? '2rem' : '3.4rem',
              fontWeight: 900,
              color: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'var(--neon-gold)' : primaryColor,
              lineHeight: 1.05,
              letterSpacing: '-1px'
            }}
          >
            {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'SKIP' : prediction}
          </h2>

          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '4px' }}>
            {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL')
              ? '50/50 Equilibrium'
              : (isBig ? '5, 6, 7, 8, 9' : '0, 1, 2, 3, 4')}
          </div>

          {/* Primary VIP Digit + Top-3 Digits Basket */}
          {topNumber && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '10px',
                  borderBottom: '1px solid var(--border-subtle)'
                }}
              >
                <span style={{ fontSize: '0.75rem', color: 'var(--warn-text)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Crown size={13} color="var(--neon-gold)" /> VIP DIGIT
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    className={`ball-badge ${topNumber.color === 'green' ? 'ball-green' : 'ball-red'}`}
                    style={{ width: '36px', height: '36px', fontSize: '1.15rem' }}
                  >
                    {topNumber.number}
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.95rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                    {topNumber.prob}%
                  </span>
                </div>
              </div>

              <div style={{ marginTop: '10px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--neon-cyan)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Award size={12} color="var(--neon-cyan)" />
                    Top-3 Digits
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--neon-green)', fontWeight: 800 }}>
                    {goldenBasketCoverage}%
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {goldenBasket.map((gb) => (
                    <div
                      key={gb.number}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: 'var(--bg-inset)',
                        border: '1px solid var(--border-subtle)',
                        padding: '4px 8px',
                        borderRadius: '8px',
                        flex: 1,
                        justifyContent: 'center'
                      }}
                    >
                      <div
                        className={`ball-badge ${gb.color === 'green' ? 'ball-green' : 'ball-red'}`}
                        style={{ width: '24px', height: '24px', fontSize: '0.82rem' }}
                      >
                        {gb.number}
                      </div>
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-primary)', fontWeight: 800 }}>
                        {gb.prob}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 0-9 Digit Grid Toggle */}
          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => setShowAllNumbers(!showAllNumbers)}
              style={{
                background: 'var(--bg-card)',
                color: 'var(--neon-cyan)',
                border: '1px solid var(--info-border)',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>0–9 Probabilities</span>
              {showAllNumbers ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {showAllNumbers && numberProbabilities.length > 0 && (
            <div
              style={{
                marginTop: '8px',
                background: 'var(--bg-card)',
                borderRadius: '10px',
                padding: '8px',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '5px' }}>
                {numberProbabilities.map(np => (
                  <div
                    key={np.number}
                    style={{
                      background: np.number === topNumber?.number ? 'var(--win-bg)' : 'var(--bg-inset)',
                      padding: '5px 3px',
                      borderRadius: '7px',
                      textAlign: 'center',
                      border: np.number === topNumber?.number ? '1px solid var(--neon-green)' : '1px solid var(--border-subtle)'
                    }}
                  >
                    <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 900, color: np.color === 'green' ? 'var(--neon-green)' : 'var(--neon-red)' }}>
                      {np.number}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-primary)', fontWeight: 800 }}>
                      {np.prob}%
                    </div>
                    <div style={{ fontSize: '0.58rem', color: np.omission >= 15 ? 'var(--neon-gold)' : 'var(--text-muted)' }}>
                      G:{np.omission}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Box: Confidence + 4-Engine Step-by-Step Verification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '14px',
              padding: '14px 16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <TrendingUp size={14} color="var(--neon-green)" />
                Model score (unvalidated)
              </span>
              <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: primaryColor }}>
                {Number.isFinite(probabilityPercent) ? `${probabilityPercent}%` : '—'}
              </span>
            </div>

            {probabilities && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.72rem',
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  marginBottom: '6px'
                }}
              >
                <span>BIG: {fmtP(probabilities.BIG)}%</span>
                <span>SMALL: {fmtP(probabilities.SMALL)}%</span>
              </div>
            )}

            <div
              style={{
                width: '100%',
                height: '8px',
                background: 'var(--track-bg)',
                borderRadius: '9999px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${Number.isFinite(probabilityPercent) ? Math.max(0, Math.min(100, probabilityPercent)) : 0}%`,
                  height: '100%',
                  background: isBig
                    ? 'linear-gradient(90deg, var(--neon-cyan) 0%, var(--neon-green) 100%)'
                    : 'linear-gradient(90deg, var(--neon-blue) 0%, var(--neon-cyan) 100%)',
                  borderRadius: '9999px',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>

            <div style={{ marginTop: '8px', fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>{agreementCount}/{activeModelsCount} Signals Aligned</span>
              <span>{algorithmInsight?.fullDataScan?.totalDrawsScanned ? `${algorithmInsight.fullDataScan.totalDrawsScanned} draws` : 'Live'}</span>
            </div>
          </div>

          {fourEnginePipeline && Array.isArray(fourEnginePipeline.steps) && fourEnginePipeline.steps.length === 4 && (
            <div
              style={{
                padding: '14px',
                background: 'var(--bg-card)',
                border: `1px solid ${fourEnginePipeline.allAligned ? 'var(--win-border)' : 'var(--border-subtle)'}`,
                borderRadius: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.78rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={14} color="var(--neon-green)" />
                  4-Engine Step-by-Step Verification
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.67rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: fourEnginePipeline.allAligned ? 'var(--win-bg)' : 'var(--info-bg)',
                    border: `1px solid ${fourEnginePipeline.allAligned ? 'var(--win-border)' : 'var(--info-border)'}`,
                    color: fourEnginePipeline.allAligned ? 'var(--win-text)' : 'var(--info-text)'
                  }}
                >
                  {fourEnginePipeline.consensusCount}/{fourEnginePipeline.totalCheckers} → {fourEnginePipeline.finalChoice}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                {fourEnginePipeline.steps.map((st) => {
                  const isStepFinal = st.status === 'FINAL_ANSWER';
                  const isStepOk = ['CONFIRMED', 'APPROVED', 'FINAL_ANSWER'].includes(st.status);
                  const isStepWarn = ['ADJUSTED', 'CHALLENGED'].includes(st.status);
                  const stChoiceBig = st.choice === 'BIG';
                  const badgeBg = isStepFinal || isStepOk
                    ? 'var(--win-bg)'
                    : isStepWarn
                    ? 'var(--warn-bg)'
                    : 'var(--info-bg)';
                  const badgeCol = isStepFinal || isStepOk ? 'var(--win-text)' : (isStepWarn ? 'var(--warn-text)' : 'var(--info-text)');
                  const statusLabel = {
                    PROPOSED: 'STEP 1',
                    CONFIRMED: '✓ OK',
                    ADJUSTED: '⚠ ADJ',
                    APPROVED: '✓ OK',
                    PARTIAL_OK: '✓ PART',
                    CHALLENGED: '⚠ WARN',
                    FINAL_ANSWER: '★ FINAL'
                  }[st.status] || st.status;

                  return (
                    <div
                      key={st.id}
                      style={{
                        background: isStepFinal ? 'var(--big-bg)' : 'var(--bg-inset)',
                        border: `1px solid ${isStepFinal ? 'var(--win-border)' : 'var(--border-subtle)'}`,
                        borderRadius: '10px',
                        padding: '8px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '0.67rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                          {st.step}. {st.name}
                        </span>
                        <span
                          className="font-mono"
                          style={{
                            fontSize: '0.6rem',
                            fontWeight: 800,
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: badgeBg,
                            color: badgeCol
                          }}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span
                          className="font-heading"
                          style={{
                            fontSize: '0.94rem',
                            fontWeight: 900,
                            color: stChoiceBig ? 'var(--neon-green)' : 'var(--neon-blue)'
                          }}
                        >
                          {st.choice}
                        </span>
                        <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {st.probSidePct}%
                        </span>
                      </div>

                      <div
                        className="font-mono"
                        style={{
                          fontSize: '0.61rem',
                          color: st.learnedWinRate >= 51.5 ? 'var(--win-text)' : 'var(--text-muted)',
                          paddingTop: '3px',
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontWeight: 700
                        }}
                      >
                        <span>Win: {st.learnedWinRate}%</span>
                        <span>{st.id === 'E4' ? `${st.totalLearned || 0}r` : `W:${st.metaWeight}x`}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(PredictionHero);
