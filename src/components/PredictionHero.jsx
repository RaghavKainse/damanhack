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
  language,
  predictionMode = 'all',
  onTogglePredictionMode
}) {
  const isHi = language === 'hi';
  const [showAllNumbers, setShowAllNumbers] = useState(true);

  if (!predictionData) {
    return (
      <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
        <p style={{ color: '#64748b' }}>
          {isHi ? 'डेटा गणना हो रही है...' : 'Calculating prediction...'}
        </p>
      </div>
    );
  }

  const {
    action,
    prediction,
    confidence,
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

  const primaryColor = isBig ? '#059669' : '#2563eb';
  const primaryBg = isBig ? '#f0fdf4' : '#eff6ff';
  const primaryBorder = isBig ? '#a7f3d0' : '#bfdbfe';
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
        background: '#ffffff'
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
            background: '#f8fafc',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            padding: '5px 11px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Maximize2 size={13} color="#0284c7" />
          <span>{isHi ? 'BIG / SMALL व अंक (0–9)' : 'BIG / SMALL & NUMBERS (0–9)'}</span>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'flex',
            background: '#f1f5f9',
            padding: '3px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            gap: '3px'
          }}
        >
          <button
            onClick={() => onTogglePredictionMode('all')}
            style={{
              background: predictionMode === 'all' ? '#ffffff' : 'transparent',
              color: predictionMode === 'all' ? '#0f172a' : '#64748b',
              border: predictionMode === 'all' ? '1px solid #cbd5e1' : '1px solid transparent',
              boxShadow: predictionMode === 'all' ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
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
            <Zap size={11} color="#d97706" />
            <span>{isHi ? 'सभी राउंड' : 'All'}</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('sniper')}
            style={{
              background: predictionMode === 'sniper' ? '#ffffff' : 'transparent',
              color: predictionMode === 'sniper' ? '#0f172a' : '#64748b',
              border: predictionMode === 'sniper' ? '1px solid #cbd5e1' : '1px solid transparent',
              boxShadow: predictionMode === 'sniper' ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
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
            <Crosshair size={11} color="#0284c7" />
            <span>{isHi ? 'संतुलित' : 'Balanced'}</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('ultra_sniper')}
            style={{
              background: predictionMode === 'ultra_sniper' ? '#ffffff' : 'transparent',
              color: predictionMode === 'ultra_sniper' ? '#0f172a' : '#64748b',
              border: predictionMode === 'ultra_sniper' ? '1px solid #cbd5e1' : '1px solid transparent',
              boxShadow: predictionMode === 'ultra_sniper' ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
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
            <ShieldCheck size={11} color="#059669" />
            <span>{isHi ? 'हाई-एज' : 'Strict'}</span>
          </button>
        </div>

        <span className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0284c7' }}>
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
                background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <AlertTriangle size={12} /> {isHi ? 'कम साक्ष्य — रुकें' : 'No Clear Edge'}
              </span>
            ) : hasShieldAlert ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <ShieldCheck size={12} />
                {shields?.isDragonActive
                  ? (isHi ? 'ड्रैगन शील्ड सक्रिय' : 'Dragon Shield Active')
                  : (isHi ? 'चॉप शील्ड सक्रिय' : 'Chop Shield Active')}
              </span>
            ) : isLowEdgeCoinflip ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <AlertTriangle size={12} /> {isHi ? 'हल्का एज' : 'Low Edge'}
              </span>
            ) : (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857',
                padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800
              }}>
                <Sparkles size={12} />
                {badge === 'ULTRA_SNIPER' ? (isHi ? 'उच्च सहमति' : 'High Consensus') : (isHi ? 'पुष्ट अनुमान' : 'Confirmed Signal')}
              </span>
            )}
          </div>

          <h2
            className="font-heading"
            style={{
              fontSize: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? '2rem' : '3.4rem',
              fontWeight: 900,
              color: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? '#d97706' : primaryColor,
              lineHeight: 1.05,
              letterSpacing: '-1px'
            }}
          >
            {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'SKIP' : prediction}
          </h2>

          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569', marginTop: '4px' }}>
            {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL')
              ? (isHi ? '50/50 समता' : '50/50 Equilibrium')
              : (isBig ? '5, 6, 7, 8, 9' : '0, 1, 2, 3, 4')}
          </div>

          {/* Primary VIP Digit + Top-3 Digits Basket */}
          {topNumber && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '10px',
                  borderBottom: '1px solid #f1f5f9'
                }}
              >
                <span style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Crown size={13} color="#d97706" /> {isHi ? 'मुख्य VIP अंक' : 'VIP DIGIT'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    className={`ball-badge ${topNumber.color === 'green' ? 'ball-green' : 'ball-red'}`}
                    style={{ width: '36px', height: '36px', fontSize: '1.15rem' }}
                  >
                    {topNumber.number}
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.95rem', fontWeight: 900, color: '#059669' }}>
                    {topNumber.prob}%
                  </span>
                </div>
              </div>

              <div style={{ marginTop: '10px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#0284c7', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Award size={12} color="#0284c7" />
                    {isHi ? 'टॉप-3 अंक' : 'Top-3 Digits'}
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 800 }}>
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
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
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
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: '#0f172a', fontWeight: 800 }}>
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
                background: '#ffffff',
                color: '#0284c7',
                border: '1px solid #bae6fd',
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
              <span>{isHi ? '0–9 नंबर संभावना' : '0–9 Probabilities'}</span>
              {showAllNumbers ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {showAllNumbers && numberProbabilities.length > 0 && (
            <div
              style={{
                marginTop: '8px',
                background: '#ffffff',
                borderRadius: '10px',
                padding: '8px',
                border: '1px solid #e2e8f0'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '5px' }}>
                {numberProbabilities.map(np => (
                  <div
                    key={np.number}
                    style={{
                      background: np.number === topNumber?.number ? '#ecfdf5' : '#f8fafc',
                      padding: '5px 3px',
                      borderRadius: '7px',
                      textAlign: 'center',
                      border: np.number === topNumber?.number ? '1px solid #059669' : '1px solid #e2e8f0'
                    }}
                  >
                    <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 900, color: np.color === 'green' ? '#059669' : '#dc2626' }}>
                      {np.number}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: '#0f172a', fontWeight: 800 }}>
                      {np.prob}%
                    </div>
                    <div style={{ fontSize: '0.58rem', color: np.omission >= 15 ? '#d97706' : '#64748b' }}>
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
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '14px 16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <TrendingUp size={14} color="#059669" />
                {isHi ? `${prediction} कॉन्फिडेंस` : 'Confidence'}
              </span>
              <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: primaryColor }}>
                {probabilityPercent ?? confidence}%
              </span>
            </div>

            {probabilities && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.72rem',
                  color: '#475569',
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
                background: '#e2e8f0',
                borderRadius: '9999px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${confidence}%`,
                  height: '100%',
                  background: isBig
                    ? 'linear-gradient(90deg, #0284c7 0%, #059669 100%)'
                    : 'linear-gradient(90deg, #3b82f6 0%, #0284c7 100%)',
                  borderRadius: '9999px',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>

            <div style={{ marginTop: '8px', fontSize: '0.72rem', color: '#64748b', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>{agreementCount}/{activeModelsCount} {isHi ? 'मॉडल एकमत' : 'Signals Aligned'}</span>
              <span>{algorithmInsight?.fullDataScan?.totalDrawsScanned ? `${algorithmInsight.fullDataScan.totalDrawsScanned} draws` : 'Live'}</span>
            </div>
          </div>

          {fourEnginePipeline && Array.isArray(fourEnginePipeline.steps) && fourEnginePipeline.steps.length === 4 && (
            <div
              style={{
                padding: '14px',
                background: '#ffffff',
                border: `1px solid ${fourEnginePipeline.allAligned ? '#a7f3d0' : '#e2e8f0'}`,
                borderRadius: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                <span style={{ color: '#0f172a', fontSize: '0.78rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={14} color="#059669" />
                  {isHi ? '4-इंजन स्टेप-बाई-स्टेप जांच' : '4-Engine Step-by-Step Verification'}
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.67rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: fourEnginePipeline.allAligned ? '#ecfdf5' : '#eff6ff',
                    border: `1px solid ${fourEnginePipeline.allAligned ? '#a7f3d0' : '#bfdbfe'}`,
                    color: fourEnginePipeline.allAligned ? '#047857' : '#1d4ed8'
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
                    ? '#ecfdf5'
                    : isStepWarn
                    ? '#fffbeb'
                    : '#eff6ff';
                  const badgeCol = isStepFinal || isStepOk ? '#047857' : (isStepWarn ? '#b45309' : '#1d4ed8');
                  const statusLabel = {
                    PROPOSED: isHi ? 'स्टेप 1' : 'STEP 1',
                    CONFIRMED: isHi ? '✓ पुष्ट' : '✓ OK',
                    ADJUSTED: isHi ? '⚠ भिन्न' : '⚠ ADJ',
                    APPROVED: isHi ? '✓ OK' : '✓ OK',
                    PARTIAL_OK: isHi ? '✓ ठीक' : '✓ PART',
                    CHALLENGED: isHi ? '⚠ अलर्ट' : '⚠ WARN',
                    FINAL_ANSWER: isHi ? '★ फाइनल' : '★ FINAL'
                  }[st.status] || st.status;

                  return (
                    <div
                      key={st.id}
                      style={{
                        background: isStepFinal ? '#f0fdf4' : '#f8fafc',
                        border: `1px solid ${isStepFinal ? '#86efac' : '#e2e8f0'}`,
                        borderRadius: '10px',
                        padding: '8px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '0.67rem', fontWeight: 800, color: '#334155' }}>
                          {isHi ? st.nameHi : `${st.step}. ${st.name}`}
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
                            color: stChoiceBig ? '#059669' : '#2563eb'
                          }}
                        >
                          {st.choice}
                        </span>
                        <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0f172a' }}>
                          {st.probSidePct}%
                        </span>
                      </div>

                      <div
                        className="font-mono"
                        style={{
                          fontSize: '0.61rem',
                          color: st.learnedWinRate >= 51.5 ? '#047857' : '#64748b',
                          paddingTop: '3px',
                          borderTop: '1px solid #e2e8f0',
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
