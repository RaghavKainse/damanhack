import React, { useState } from 'react';
import {
  Zap,
  TrendingUp,
  Cpu,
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
        <p style={{ color: '#94a3b8' }}>
          {isHi ? 'क्वांट पैटर्न गणना हो रही है...' : 'Calculating predictive patterns...'}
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
    reason,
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

  const hasShieldAlert = Boolean(shields?.isStreakExhausted || shields?.isChopRegime || shields?.isPingPongTrap || shields?.shieldAlert);
  const isLowEdgeCoinflip = Boolean(shields?.isLowDeltaNoise || algorithmInsight?.isEquilibriumCoinflip || predictionData?.evidenceLevel === 'EQUILIBRIUM');
  const isBig = prediction === 'BIG';

  const primaryGlow = isBig ? '0 10px 36px rgba(16, 185, 129, 0.14)' : '0 10px 36px rgba(56, 189, 248, 0.14)';
  const primaryColor = isBig ? '#34d399' : '#60a5fa';
  const primaryBg = isBig
    ? 'linear-gradient(165deg, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.72) 100%)'
    : 'linear-gradient(165deg, rgba(56, 189, 248, 0.12) 0%, rgba(15, 23, 42, 0.72) 100%)';
  const primaryBorder = isBig ? 'rgba(52, 211, 153, 0.38)' : 'rgba(96, 165, 250, 0.38)';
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
        padding: '22px 24px',
        marginBottom: '20px',
        position: 'relative',
        overflow: 'hidden',
        border: `1px solid ${primaryBorder}`,
        boxShadow: `${primaryGlow}, var(--glass-shadow)`
      }}
    >
      {/* Subtle Top Accent Wash */}
      <div
        style={{
          position: 'absolute',
          top: '-80px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '440px',
          height: '200px',
          background: `radial-gradient(circle, ${isBig ? 'rgba(16,185,129,0.14)' : 'rgba(56,189,248,0.14)'} 0%, transparent 72%)`,
          filter: 'blur(50px)',
          pointerEvents: 'none'
        }}
      />

      {/* Top Bar: BIG/SMALL + Numbers Market Badge, Mode Switcher, Round ID & Edge Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '18px',
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Active Market Pill */}
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#6ee7b7',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            padding: '6px 12px',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Maximize2 size={14} />
          <span>{isHi ? '🎯 BIG / SMALL एवं संख्या (0–9)' : 'BIG / SMALL & NUMBERS (0–9)'}</span>
        </div>

        {/* 3-Tier Precision Mode Switcher */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(10, 15, 28, 0.72)',
            padding: '4px',
            borderRadius: '12px',
            border: '1px solid var(--border-subtle)',
            gap: '3px'
          }}
        >
          <button
            onClick={() => onTogglePredictionMode('all')}
            style={{
              background: predictionMode === 'all'
                ? 'rgba(245, 158, 11, 0.2)'
                : 'transparent',
              color: predictionMode === 'all' ? '#fbbf24' : '#94a3b8',
              border: predictionMode === 'all' ? '1px solid rgba(251, 191, 36, 0.45)' : '1px solid transparent',
              padding: '5px 10px',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Zap size={12} color="#fbbf24" />
            <span>{isHi ? 'हर राउंड (All)' : 'All Rounds'}</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('sniper')}
            style={{
              background: predictionMode === 'sniper' ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
              color: predictionMode === 'sniper' ? '#7dd3fc' : '#94a3b8',
              border: predictionMode === 'sniper' ? '1px solid rgba(56, 189, 248, 0.42)' : '1px solid transparent',
              padding: '5px 9px',
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Crosshair size={12} />
            <span>{isHi ? 'संतुलित' : 'Balanced'}</span>
          </button>

          <button
            onClick={() => onTogglePredictionMode('ultra_sniper')}
            style={{
              background: predictionMode === 'ultra_sniper'
                ? 'rgba(16, 185, 129, 0.2)'
                : 'transparent',
              color: predictionMode === 'ultra_sniper' ? '#6ee7b7' : '#94a3b8',
              border: predictionMode === 'ultra_sniper' ? '1px solid rgba(52, 211, 153, 0.45)' : '1px solid transparent',
              padding: '5px 9px',
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ShieldCheck size={12} color="#34d399" />
            <span>{isHi ? 'हाई-एज' : 'Strict Edge'}</span>
          </button>
        </div>

        {/* Round Period & Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="font-mono glow-text-cyan" style={{ fontSize: '0.84rem', fontWeight: 800 }}>
            #{targetPeriod || '---'}
          </span>

          <span
            style={{
              background: badge === 'ULTRA_SNIPER'
                ? 'rgba(16, 185, 129, 0.16)'
                : isLowEdgeCoinflip
                ? 'rgba(245, 158, 11, 0.14)'
                : hasShieldAlert
                ? 'rgba(245, 158, 11, 0.16)'
                : 'rgba(56, 189, 248, 0.14)',
              color: badge === 'ULTRA_SNIPER' ? '#6ee7b7' : (isLowEdgeCoinflip || hasShieldAlert ? '#fbbf24' : '#7dd3fc'),
              border: `1px solid ${badge === 'ULTRA_SNIPER' ? 'rgba(52, 211, 153, 0.42)' : (isLowEdgeCoinflip || hasShieldAlert ? 'rgba(251, 191, 36, 0.4)' : 'rgba(56, 189, 248, 0.35)')}`,
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {hasShieldAlert ? <ShieldCheck size={13} color="var(--neon-gold)" /> : (isLowEdgeCoinflip ? <AlertTriangle size={13} color="var(--neon-gold)" /> : <Sparkles size={13} color="var(--neon-gold)" />)}
            {badge === 'ULTRA_SNIPER'
              ? (isHi ? '💎 उच्च सहमति' : '💎 HIGH CONSENSUS')
              : hasShieldAlert
              ? (isHi ? '🛡️ शील्ड सक्रिय' : '🛡️ SHIELD ACTIVE')
              : isLowEdgeCoinflip
              ? (isHi ? '⚖️ 50/50 कम-एज' : '⚖️ LOW-EDGE')
              : (isHi ? 'पुष्ट एज' : 'CONFIRMED EDGE')}
          </span>
        </div>
      </div>

      {/* Main Hero Grid: BIG/SMALL + Numbers (Left) & Deep Statistical Analysis (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '18px',
          alignItems: 'start',
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Left Box: BIG/SMALL + VIP Digit + Top-3 Basket + 0-9 Probabilities */}
        <div
          style={{
            background: primaryBg,
            border: `1.5px solid ${primaryBorder}`,
            borderRadius: '18px',
            padding: '20px 18px',
            textAlign: 'center',
            boxShadow: `0 10px 28px ${isBig ? 'rgba(16, 185, 129, 0.14)' : 'rgba(56, 189, 248, 0.14)'}`
          }}
        >
          {/* Status Alert Banner */}
          {action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL' ? (
            <div
              style={{
                background: 'rgba(255, 183, 3, 0.15)',
                border: '1px solid rgba(255, 183, 3, 0.45)',
                borderRadius: '10px',
                padding: '6px 10px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '0.74rem',
                color: 'var(--neon-gold)',
                fontWeight: 800
              }}
            >
              <AlertTriangle size={14} color="var(--neon-gold)" />
              <span>{isHi ? '⚖️ सांख्यिकीय साक्ष्य अपर्याप्त (दांव से बचें)' : '⚖️ Insufficient Evidence (Abstain)'}</span>
            </div>
          ) : hasShieldAlert ? (
            <div
              style={{
                background: 'rgba(251, 133, 0, 0.18)',
                border: '1px solid rgba(251, 133, 0, 0.45)',
                borderRadius: '10px',
                padding: '6px 10px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '0.74rem',
                color: 'var(--neon-amber)',
                fontWeight: 700
              }}
            >
              <ShieldCheck size={14} color="var(--neon-gold)" />
              <span>{shields?.shieldAlert || (isHi ? '🛡️ सुरक्षा शील्ड सक्रिय' : '🛡️ Safety Guard Active')}</span>
            </div>
          ) : isLowEdgeCoinflip ? (
            <div
              style={{
                background: 'rgba(255, 183, 3, 0.15)',
                border: '1px solid rgba(255, 183, 3, 0.45)',
                borderRadius: '10px',
                padding: '6px 10px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '0.73rem',
                color: 'var(--neon-gold)',
                fontWeight: 800
              }}
            >
              <AlertTriangle size={14} color="var(--neon-gold)" />
              <span>{isHi ? '⚖️ 50/50 कम-एज (<1.2%) — जोखिम सीमित रखें' : '⚖️ Low-Edge Coinflip (<1.2%) — Keep Risk Low'}</span>
            </div>
          ) : (
            <div
              style={{
                background: 'rgba(0, 245, 155, 0.15)',
                border: '1px solid rgba(0, 245, 155, 0.45)',
                borderRadius: '10px',
                padding: '6px 10px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '0.74rem',
                color: 'var(--neon-green)',
                fontWeight: 800
              }}
            >
              <Sparkles size={14} color="var(--neon-gold)" />
              <span>{badge === 'ULTRA_SNIPER' ? (isHi ? '💎 उच्च सर्वसम्मति पुष्ट राउंड' : '💎 High Consensus Confirmed') : (isHi ? '✅ पुष्ट एज राउंड' : '✅ Confirmed Edge Signal')}</span>
            </div>
          )}

          <p
            style={{
              fontSize: '0.76rem',
              color: '#94a3b8',
              textTransform: 'uppercase',
              fontWeight: 800,
              letterSpacing: '1.2px',
              marginBottom: '4px'
            }}
          >
            {isHi ? '🎯 अगला अनुमान (BIG / SMALL)' : 'NEXT FORECAST (BIG / SMALL)'}
          </p>

          {/* Primary BIG / SMALL Callout */}
          <div style={{ margin: '4px 0' }}>
            <h2
              className="font-heading pulse-badge"
              style={{
                fontSize: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? '2.2rem' : '3.8rem',
                fontWeight: 900,
                color: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'var(--neon-gold)' : primaryColor,
                lineHeight: 1.1,
                letterSpacing: '-1px',
                textShadow: `0 4px 22px ${(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'rgba(251,191,36,0.22)' : (isBig ? 'rgba(52,211,153,0.25)' : 'rgba(96,165,250,0.25)')}`
              }}
            >
              {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'NO RELIABLE EDGE' : prediction}
            </h2>

            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#e2e8f0', marginTop: '4px' }}>
              {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL')
                ? (isHi ? '50/50 समता — दांव से बचें' : '50/50 Equilibrium — Abstain')
                : (isBig ? 'बड़ी संख्याएं (BIG: 5, 6, 7, 8, 9)' : 'छोटी संख्याएं (SMALL: 0, 1, 2, 3, 4)')}
            </div>
          </div>

          {/* Primary VIP Digit + Top-3 Digits Basket */}
          {topNumber && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px 14px',
                background: 'rgba(10, 15, 28, 0.76)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '10px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '0.74rem', color: '#ffb703', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Crown size={13} color="#ffb703" /> {isHi ? 'मुख्य VIP नंबर (Top Digit)' : 'PRIMARY VIP NUMBER'}
                  </span>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                    {isHi ? 'फुल-हिस्ट्री बायेसियन ट्रांज़िशन' : 'Full-History Bayesian Transition'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    className={`ball-badge ${topNumber.color === 'green' ? 'ball-green' : 'ball-red'}`}
                    style={{ width: '40px', height: '40px', fontSize: '1.3rem' }}
                  >
                    {topNumber.number}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span className="font-mono" style={{ fontSize: '1.02rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                      {topNumber.prob}%
                    </span>
                    <div style={{ fontSize: '0.66rem', color: '#94a3b8' }}>
                      {topNumber.isBig ? 'BIG' : 'SMALL'}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '10px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--neon-cyan)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Award size={13} color="var(--neon-cyan)" />
                    {isHi ? '🏆 टॉप-3 संख्या बास्केट' : '🏆 Top-3 Numbers Basket'}
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--neon-green)', fontWeight: 800 }}>
                    {goldenBasketCoverage}%
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {goldenBasket.map((gb) => (
                    <div
                      key={gb.number}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '4px 8px',
                        borderRadius: '8px',
                        flex: 1,
                        minWidth: '68px',
                        justifyContent: 'center'
                      }}
                    >
                      <div
                        className={`ball-badge ${gb.color === 'green' ? 'ball-green' : 'ball-red'}`}
                        style={{ width: '26px', height: '26px', fontSize: '0.86rem' }}
                      >
                        {gb.number}
                      </div>
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: '#e2e8f0', fontWeight: 800 }}>
                        {gb.prob}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 0-9 Digit Probability Toggle & Grid */}
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => setShowAllNumbers(!showAllNumbers)}
              style={{
                background: 'rgba(0, 242, 254, 0.1)',
                color: 'var(--neon-cyan)',
                border: '1px solid rgba(0, 242, 254, 0.3)',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>{isHi ? '0–9 सभी नंबर संभावनाएं व गैप' : '0–9 All Numbers & Gaps'}</span>
              {showAllNumbers ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {showAllNumbers && numberProbabilities.length > 0 && (
            <div
              style={{
                marginTop: '10px',
                background: 'rgba(10, 15, 28, 0.76)',
                borderRadius: '12px',
                padding: '10px',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                {numberProbabilities.map(np => (
                  <div
                    key={np.number}
                    style={{
                      background: np.number === topNumber?.number ? 'rgba(0, 245, 155, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                      padding: '6px 4px',
                      borderRadius: '8px',
                      textAlign: 'center',
                      border: np.number === topNumber?.number ? '1px solid var(--neon-green)' : '1px solid transparent'
                    }}
                  >
                    <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 900, color: np.color === 'green' ? 'var(--neon-green)' : 'var(--neon-red)' }}>
                      {np.number}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.7rem', color: '#f8fafc', fontWeight: 800 }}>
                      {np.prob}%
                    </div>
                    <div style={{ fontSize: '0.6rem', color: np.omission >= 15 ? 'var(--neon-gold)' : '#64748b' }}>
                      {isHi ? `गैप: ${np.omission}` : `Gap: ${np.omission}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Box: Clean Confidence Meter & Live Self-Learning Insight */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              background: 'rgba(10, 15, 28, 0.68)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '16px 18px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={15} color="var(--neon-green)" />
                {isHi ? `${prediction} संभावना / कॉन्फिडेंस` : 'BIG / SMALL Confidence'}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span className="font-mono glow-text-green" style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                  {probabilityPercent ?? confidence}%
                </span>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--neon-cyan)', fontWeight: 700 }}>
                  ({isHi ? 'कॉन्फि' : 'Conf'}: {confidence}%)
                </span>
              </div>
            </div>

            {probabilities && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.73rem',
                  color: '#cbd5e1',
                  fontFamily: 'var(--font-mono)',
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
                height: '10px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '9999px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${confidence}%`,
                  height: '100%',
                  background: isBig
                    ? 'linear-gradient(90deg, #38bdf8 0%, #34d399 100%)'
                    : 'linear-gradient(90deg, #60a5fa 0%, #38bdf8 100%)',
                  borderRadius: '9999px',
                  transition: 'width 0.5s ease',
                  boxShadow: `0 0 12px ${isBig ? 'rgba(52, 211, 153, 0.35)' : 'rgba(56, 189, 248, 0.35)'}`
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '10px',
                fontSize: '0.73rem'
              }}
            >
              <span style={{ color: 'var(--neon-cyan)', fontWeight: 700 }}>
                {agreementCount}/{activeModelsCount} {isHi ? 'मॉडल्स एकमत' : 'Models Aligned'}
              </span>
              <span style={{ color: '#94a3b8' }}>
                {isHi ? 'Zero-DB स्व-लर्निंग सक्रिय' : 'Zero-DB Self-Learning'}
              </span>
            </div>

            <p style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '8px', lineHeight: 1.45 }}>
              <strong>{isHi ? 'विश्लेषण:' : 'Analysis:'}</strong> {reason}
            </p>
          </div>

          {fourEnginePipeline && Array.isArray(fourEnginePipeline.steps) && fourEnginePipeline.steps.length === 4 && (
            <div
              style={{
                padding: '12px 14px',
                background: 'rgba(11, 18, 32, 0.85)',
                border: `1px solid ${fourEnginePipeline.allAligned ? 'rgba(52, 211, 153, 0.36)' : 'rgba(56, 189, 248, 0.25)'}`,
                borderRadius: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                <span style={{ color: '#e2e8f0', fontSize: '0.76rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={14} color="#34d399" />
                  {isHi ? '🔬 4-इंजन स्टेप-बाई-स्टेप जांच व लर्निंग' : '🔬 4-Engine Step-by-Step Verification'}
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.67rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: fourEnginePipeline.allAligned ? 'rgba(16, 185, 129, 0.16)' : 'rgba(56, 189, 248, 0.14)',
                    border: `1px solid ${fourEnginePipeline.allAligned ? 'rgba(52, 211, 153, 0.42)' : 'rgba(56, 189, 248, 0.35)'}`,
                    color: fourEnginePipeline.allAligned ? '#6ee7b7' : '#7dd3fc'
                  }}
                >
                  {isHi
                    ? `✓ ${fourEnginePipeline.consensusCount}/${fourEnginePipeline.totalCheckers} चेकर्स एकमत → ${fourEnginePipeline.finalChoice}`
                    : `✓ ${fourEnginePipeline.consensusCount}/${fourEnginePipeline.totalCheckers} Aligned → ${fourEnginePipeline.finalChoice}`}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                {fourEnginePipeline.steps.map((st) => {
                  const isStepFinal = st.status === 'FINAL_ANSWER';
                  const isStepOk = ['CONFIRMED', 'APPROVED', 'FINAL_ANSWER'].includes(st.status);
                  const isStepWarn = ['ADJUSTED', 'CHALLENGED'].includes(st.status);
                  const stChoiceBig = st.choice === 'BIG';
                  const badgeBg = isStepFinal
                    ? 'rgba(16, 185, 129, 0.2)'
                    : isStepOk
                    ? 'rgba(52, 211, 153, 0.14)'
                    : isStepWarn
                    ? 'rgba(245, 158, 11, 0.16)'
                    : 'rgba(56, 189, 248, 0.14)';
                  const badgeCol = isStepFinal || isStepOk ? '#6ee7b7' : (isStepWarn ? '#fbbf24' : '#7dd3fc');
                  const statusLabel = {
                    PROPOSED: isHi ? 'स्टेप 1' : 'PROPOSED',
                    CONFIRMED: isHi ? '✓ पुष्ट' : '✓ CONFIRMED',
                    ADJUSTED: isHi ? '⚠ जांच भिन्न' : '⚠ ADJUSTED',
                    APPROVED: isHi ? '✓ ऑडिट OK' : '✓ APPROVED',
                    PARTIAL_OK: isHi ? '✓ आंशिक' : '✓ PARTIAL',
                    CHALLENGED: isHi ? '⚠ अलर्ट' : '⚠ CHALLENGED',
                    FINAL_ANSWER: isHi ? '★ फाइनल' : '★ FINAL'
                  }[st.status] || st.status;

                  return (
                    <div
                      key={st.id}
                      style={{
                        background: isStepFinal ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${isStepFinal ? 'rgba(52, 211, 153, 0.42)' : 'rgba(148, 163, 184, 0.16)'}`,
                        borderRadius: '10px',
                        padding: '8px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '0.67rem', fontWeight: 800, color: '#cbd5e1' }}>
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
                            fontSize: '0.92rem',
                            fontWeight: 900,
                            color: stChoiceBig ? '#34d399' : '#60a5fa'
                          }}
                        >
                          {st.choice}
                        </span>
                        <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#e2e8f0' }}>
                          {st.probSidePct}%
                        </span>
                      </div>

                      <div style={{ fontSize: '0.61rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {st.role}
                      </div>

                      <div
                        className="font-mono"
                        style={{
                          fontSize: '0.6rem',
                          color: st.learnedWinRate >= 51.5 ? '#6ee7b7' : '#94a3b8',
                          paddingTop: '3px',
                          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                          display: 'flex',
                          justifyContent: 'space-between'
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

          {algorithmInsight && (
            <div
              style={{
                padding: '12px 14px',
                background: 'rgba(14, 22, 38, 0.78)',
                border: `1px solid ${algorithmInsight.isEquilibriumCoinflip ? 'rgba(251, 191, 36, 0.32)' : 'rgba(56, 189, 248, 0.24)'}`,
                borderRadius: '14px',
                fontSize: '0.73rem',
                color: '#cbd5e1',
                lineHeight: 1.48
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                <span style={{ color: 'var(--neon-cyan)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Cpu size={13} />
                  {isHi ? '🧠 डीप एल्गोरिदम स्कैन:' : '🧠 Deep Pre-Prediction Scan:'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                  {algorithmInsight.fullDataScan && (
                    <span
                      className="font-mono"
                      style={{
                        background: 'rgba(56, 189, 248, 0.14)',
                        color: '#7dd3fc',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        padding: '1px 6px',
                        borderRadius: '5px',
                        fontSize: '0.66rem',
                        fontWeight: 800
                      }}
                    >
                      {isHi
                        ? `🔍 ${algorithmInsight.fullDataScan.totalDrawsScanned} ड्रा (${algorithmInsight.fullDataScan.computeMs}ms)`
                        : `🔍 ${algorithmInsight.fullDataScan.totalDrawsScanned}r (${algorithmInsight.fullDataScan.computeMs}ms)`}
                    </span>
                  )}
                  <span
                    className="font-mono"
                    style={{
                      background: 'rgba(0,0,0,0.4)',
                      padding: '1px 7px',
                      borderRadius: '5px',
                      color: 'var(--neon-gold)',
                      fontSize: '0.66rem',
                      fontWeight: 800
                    }}
                  >
                    {isHi ? algorithmInsight.regimeLabelHi : algorithmInsight.regimeLabelEn}
                  </span>
                </div>
              </div>

              <div>{isHi ? algorithmInsight.summaryHi : algorithmInsight.summaryEn}</div>

              {algorithmInsight.dragonShieldActive && (
                <div
                  style={{
                    marginTop: '7px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(16, 185, 129, 0.14)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    color: 'var(--neon-green)',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}
                >
                  {isHi
                    ? `🐉 ड्रैगन शील्ड (${algorithmInsight.streakCount}x ${algorithmInsight.streakType}): एंटी-ड्रैगन फेड बंद है।`
                    : `🐉 Dragon Shield (${algorithmInsight.streakCount}x ${algorithmInsight.streakType}): Fade models muted.`}
                </div>
              )}

              {algorithmInsight.chopShieldActive && (
                <div
                  style={{
                    marginTop: '7px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(0, 242, 254, 0.14)',
                    border: '1px solid rgba(0, 242, 254, 0.35)',
                    color: 'var(--neon-cyan)',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}
                >
                  {isHi
                    ? '🏓 चॉप शील्ड सक्रिय: ML और मार्कोव प्राथमिकता।'
                    : '🏓 Chop Shield Active: ML & Markov prioritized.'}
                </div>
              )}

              {algorithmInsight.driftRecoveryActive && (
                <div
                  style={{
                    marginTop: '7px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(245, 158, 11, 0.14)',
                    border: '1px solid rgba(245, 158, 11, 0.38)',
                    color: '#fbbf24',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}
                >
                  {isHi
                    ? `⚡ ड्रिफ्ट-बूस्ट स्व-सुधार (${algorithmInsight.consecLossBefore || 0}L): तेज़ विनर्स सक्रिय।`
                    : `⚡ Drift-Boost Recovery (${algorithmInsight.consecLossBefore || 0}L): Live short-horizon pivot active.`}
                </div>
              )}

              {Array.isArray(algorithmInsight.modelLeaderboard) && algorithmInsight.modelLeaderboard.length > 0 && (
                <div style={{ marginTop: '8px', paddingTop: '7px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>
                    {isHi
                      ? `📊 टॉप लाइव मॉडल्स (${algorithmInsight.trailingWalkRounds} राउंड):`
                      : `📊 Top Live Models (${algorithmInsight.trailingWalkRounds}r):`}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {algorithmInsight.modelLeaderboard.slice(0, 5).map(m => (
                      <span
                        key={m.model}
                        className="font-mono"
                        style={{
                          fontSize: '0.64rem',
                          padding: '2px 6px',
                          borderRadius: '5px',
                          background: m.winRate >= 52 ? 'rgba(0, 245, 155, 0.14)' : (m.winRate < 47 ? 'rgba(255, 51, 102, 0.12)' : 'rgba(255, 255, 255, 0.05)'),
                          border: `1px solid ${m.winRate >= 52 ? 'rgba(0, 245, 155, 0.3)' : (m.winRate < 47 ? 'rgba(255, 51, 102, 0.25)' : 'rgba(255, 255, 255, 0.1)')}`,
                          color: m.winRate >= 52 ? 'var(--neon-green)' : (m.winRate < 47 ? '#fda4af' : '#cbd5e1')
                        }}
                      >
                        {m.model}: {m.winRate}% ({m.mult}x)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ fontSize: '0.7rem', color: '#94a3b8', textAlign: 'center', padding: '4px 8px' }}>
            {isHi
              ? '⚠️ कोई गारंटीड जीत नहीं • सभी WIN/LOSS दाईं ओर लाइव हिस्ट्री में पारदर्शी दिखते हैं'
              : '⚠️ No guaranteed wins • All WIN/LOSS results are tracked transparently in History'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(PredictionHero);
