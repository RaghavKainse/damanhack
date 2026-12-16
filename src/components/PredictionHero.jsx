import React, { useState } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Cpu, 
  ShieldCheck, 
  BarChart3, 
  Layers, 
  Crosshair, 
  Sparkles, 
  Maximize2, 
  Binary,
  ChevronDown,
  ChevronUp,
  Award,
  Crown,
  Database,
  AlertTriangle,
  Scale
} from 'lucide-react';

function PredictionHero({ 
  predictionData, 
  targetPeriod, 
  martingalePlan, 
  language,
  predictionMode = 'all',
  onTogglePredictionMode,
  targetType = 'bigSmall',
  onToggleTargetType
}) {
  const isHi = language === 'hi';
  const [showAllNumbers, setShowAllNumbers] = useState(false);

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
    expectedValue,
    marketOdds,
    secondaryPrediction, 
    secondaryType, 
    secondaryEV,
    topNumber, 
    secondaryNumbers = [], 
    goldenBasket = [],
    goldenBasketCoverage = 75,
    goldenBasketEV,
    numberProbabilities = [], 
    color,
    colorForecast,
    kellyPlan,
    signals = {}, 
    agreementCount = 0,
    reason, 
    badge,
    shields = {},
    probabilityPercent,
    probabilities,
    strategySummary
  } = predictionData;

  const hasShieldAlert = Boolean(shields?.isStreakExhausted || shields?.isChopRegime || shields?.isPingPongTrap || shields?.shieldAlert);
  const isLowEdgeCoinflip = Boolean(shields?.isLowDeltaNoise || predictionData?.algorithmInsight?.isEquilibriumCoinflip || predictionData?.evidenceLevel === 'EQUILIBRIUM');
  const isBig = prediction === 'BIG';
  const isOdd = prediction === 'ODD';

  let primaryGlow = 'var(--glow-green)';
  let primaryColor = 'var(--neon-green)';
  let primaryBg = 'rgba(0, 245, 155, 0.12)';
  let primaryBorder = 'rgba(0, 245, 155, 0.45)';

  if (targetType === 'bigSmall') {
    if (isBig) {
      primaryGlow = '0 0 35px rgba(0, 245, 155, 0.45)';
      primaryColor = 'var(--neon-green)';
      primaryBg = 'rgba(0, 245, 155, 0.14)';
      primaryBorder = 'rgba(0, 245, 155, 0.55)';
    } else {
      primaryGlow = '0 0 35px rgba(79, 172, 254, 0.45)';
      primaryColor = 'var(--neon-blue)';
      primaryBg = 'rgba(79, 172, 254, 0.14)';
      primaryBorder = 'rgba(79, 172, 254, 0.55)';
    }
  } else {
    if (isOdd) {
      primaryGlow = 'var(--glow-cyan)';
      primaryColor = 'var(--neon-cyan)';
      primaryBg = 'rgba(0, 242, 254, 0.14)';
      primaryBorder = 'rgba(0, 242, 254, 0.5)';
    } else {
      primaryGlow = 'var(--glow-gold)';
      primaryColor = 'var(--neon-gold)';
      primaryBg = 'rgba(255, 183, 3, 0.14)';
      primaryBorder = 'rgba(255, 183, 3, 0.5)';
    }
  }

  return (
    <div className="glass-panel" style={{
      padding: '24px 28px',
      marginBottom: '20px',
      position: 'relative',
      overflow: 'hidden',
      border: `1px solid ${primaryBorder}`,
      boxShadow: `${primaryGlow}, var(--glass-shadow)`
    }}>
      {/* Decorative ambient rays */}
      <div style={{
        position: 'absolute',
        top: '-90px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '500px',
        height: '260px',
        background: `radial-gradient(circle, ${isBig ? 'rgba(0,245,155,0.22)' : 'rgba(79,172,254,0.22)'} 0%, transparent 70%)`,
        filter: 'blur(55px)',
        pointerEvents: 'none'
      }} />

      {/* Top Bar: Target Switcher, 3-Tier Precision Mode, Signal Quality */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '20px',
        position: 'relative',
        zIndex: 2
      }}>
        
        {/* Left: Target Market Toggle (BIG/SMALL vs ODD/EVEN) */}
        <div style={{
          display: 'flex',
          background: 'rgba(0, 0, 0, 0.45)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          gap: '4px'
        }}>
          <button
            onClick={() => onToggleTargetType('bigSmall')}
            style={{
              background: targetType === 'bigSmall' 
                ? 'linear-gradient(135deg, rgba(0, 245, 155, 0.25), rgba(79, 172, 254, 0.25))' 
                : 'transparent',
              color: targetType === 'bigSmall' ? 'var(--neon-green)' : '#94a3b8',
              border: targetType === 'bigSmall' ? '1px solid rgba(0, 245, 155, 0.5)' : '1px solid transparent',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Maximize2 size={14} />
            <span>{isHi ? '🎯 BIG / SMALL (बड़ा / छोटा)' : 'BIG / SMALL (5-9 / 0-4)'}</span>
          </button>

          <button
            onClick={() => onToggleTargetType('oddEven')}
            style={{
              background: targetType === 'oddEven' 
                ? 'linear-gradient(135deg, rgba(0, 242, 254, 0.25), rgba(255, 183, 3, 0.25))' 
                : 'transparent',
              color: targetType === 'oddEven' ? 'var(--neon-cyan)' : '#94a3b8',
              border: targetType === 'oddEven' ? '1px solid rgba(0, 242, 254, 0.5)' : '1px solid transparent',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Binary size={14} />
            <span>{isHi ? '⚡ ODD / EVEN (विषम / सम)' : 'ODD / EVEN'}</span>
          </button>
        </div>

        {/* Middle Mode Switcher: 3 Precision Modes */}
        <div style={{
          display: 'flex',
          background: 'rgba(0, 0, 0, 0.5)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          gap: '3px'
        }}>
          {/* 1. All Rounds Mode (Predicts Every Round) */}
          <button
            onClick={() => onTogglePredictionMode('all')}
            style={{
              background: predictionMode === 'all' 
                ? 'linear-gradient(135deg, rgba(255, 183, 3, 0.3), rgba(251, 133, 0, 0.3))' 
                : 'transparent',
              color: predictionMode === 'all' ? 'var(--neon-gold)' : '#94a3b8',
              border: predictionMode === 'all' ? '1px solid rgba(255, 183, 3, 0.6)' : '1px solid transparent',
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Zap size={13} color="var(--neon-gold)" />
            <span>{isHi ? '⚡ हर राउंड प्रेडिक्ट (All Rounds)' : '⚡ All Rounds (Every Draw)'}</span>
          </button>

          {/* 2. Balanced Sniper Mode */}
          <button
            onClick={() => onTogglePredictionMode('sniper')}
            style={{
              background: predictionMode === 'sniper' ? 'rgba(0, 242, 254, 0.25)' : 'transparent',
              color: predictionMode === 'sniper' ? 'var(--neon-cyan)' : '#94a3b8',
              border: predictionMode === 'sniper' ? '1px solid rgba(0, 242, 254, 0.5)' : '1px solid transparent',
              padding: '6px 10px',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Crosshair size={12} />
            <span>{isHi ? '🎯 संतुलित (7/11 सहमति)' : 'Balanced (7/11)'}</span>
          </button>

          {/* 3. Strict High-Edge Filter Mode */}
          <button
            onClick={() => onTogglePredictionMode('ultra_sniper')}
            style={{
              background: predictionMode === 'ultra_sniper' 
                ? 'linear-gradient(135deg, rgba(0, 245, 155, 0.3), rgba(0, 242, 254, 0.3))' 
                : 'transparent',
              color: predictionMode === 'ultra_sniper' ? 'var(--neon-green)' : '#94a3b8',
              border: predictionMode === 'ultra_sniper' ? '1px solid rgba(0, 245, 155, 0.6)' : '1px solid transparent',
              padding: '6px 10px',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ShieldCheck size={12} color="var(--neon-green)" />
            <span>{isHi ? '🔬 हाई-एज फिल्टर (Strict Filter)' : '🔬 High-Edge Filter'}</span>
          </button>
        </div>

        {/* Right: Full Round ID & Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="font-mono glow-text-cyan" style={{ fontSize: '0.88rem', fontWeight: 800 }}>
            Period #{targetPeriod || '---'}
          </span>

          <span style={{
            background: badge === 'ULTRA_SNIPER' 
              ? 'linear-gradient(135deg, rgba(0, 245, 155, 0.25), rgba(255, 183, 3, 0.25))' 
              : isLowEdgeCoinflip
              ? 'rgba(255, 183, 3, 0.16)'
              : hasShieldAlert
              ? 'rgba(251, 133, 0, 0.2)'
              : 'rgba(0, 242, 254, 0.15)',
            color: badge === 'ULTRA_SNIPER' ? 'var(--neon-green)' : (isLowEdgeCoinflip ? 'var(--neon-gold)' : (hasShieldAlert ? 'var(--neon-amber)' : 'var(--neon-cyan)')),
            border: `1px solid ${badge === 'ULTRA_SNIPER' ? 'rgba(0, 245, 155, 0.7)' : (isLowEdgeCoinflip ? 'rgba(255, 183, 3, 0.5)' : (hasShieldAlert ? 'rgba(251, 133, 0, 0.6)' : 'rgba(0, 242, 254, 0.4)'))}`,
            padding: '5px 12px',
            borderRadius: '8px',
            fontSize: '0.76rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            {hasShieldAlert ? <ShieldCheck size={14} color="var(--neon-gold)" /> : (isLowEdgeCoinflip ? <AlertTriangle size={14} color="var(--neon-gold)" /> : <Sparkles size={14} color="var(--neon-gold)" />)}
            {badge === 'ULTRA_SNIPER' 
              ? (isHi ? '💎 उच्च सर्वसम्मति पुष्ट' : '💎 HIGH CONSENSUS') 
              : hasShieldAlert
              ? (isHi ? '🛡️ सुरक्षा शील्ड सक्रिय' : '🛡️ SHIELD ACTIVE')
              : isLowEdgeCoinflip
              ? (isHi ? '⚖️ 50/50 कम-एज (कम जोखिम)' : '⚖️ LOW-EDGE COINFLIP')
              : (isHi ? 'पुष्ट एज' : 'CONFIRMED EDGE')}
          </span>
        </div>

      </div>

      {/* Main Prediction Display Grid - NUMBERS ARE ALWAYS PREDICTED ON EVERY ROUND */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        alignItems: 'center',
        position: 'relative',
        zIndex: 2
      }}>
        
        {/* Left Box: Active Target & Complete Number Forecast */}
        <div style={{
          background: primaryBg,
          border: `2px solid ${primaryBorder}`,
          borderRadius: '20px',
          padding: '22px 20px',
          textAlign: 'center',
          boxShadow: `0 8px 30px ${isBig ? 'rgba(0,245,155,0.25)' : 'rgba(79,172,254,0.25)'}`,
          position: 'relative'
        }}>
          
          {/* Status Alert Banner */}
          {action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL' ? (
            <div style={{
              background: 'rgba(255, 183, 3, 0.15)',
              border: '1px solid rgba(255, 183, 3, 0.45)',
              borderRadius: '10px',
              padding: '6px 12px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.76rem',
              color: 'var(--neon-gold)',
              fontWeight: 800
            }}>
              <AlertTriangle size={14} color="var(--neon-gold)" />
              <span>{isHi ? '⚖️ सांख्यिकीय साक्ष्य अपर्याप्त (NO RELIABLE EDGE - दांव से बचें)' : '⚖️ Insufficient Evidence (NO RELIABLE EDGE - Abstain)'}</span>
            </div>
          ) : hasShieldAlert ? (
            <div style={{
              background: 'rgba(251, 133, 0, 0.18)',
              border: '1px solid rgba(251, 133, 0, 0.45)',
              borderRadius: '10px',
              padding: '6px 12px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.76rem',
              color: 'var(--neon-amber)',
              fontWeight: 700
            }}>
              <ShieldCheck size={14} color="var(--neon-gold)" />
              <span>{shields?.shieldAlert || (isHi ? '🛡️ सुरक्षा शील्ड: सतर्क रहकर खेलें' : '🛡️ Safety Guard Active')}</span>
            </div>
          ) : isLowEdgeCoinflip ? (
            <div style={{
              background: 'rgba(255, 183, 3, 0.15)',
              border: '1px solid rgba(255, 183, 3, 0.45)',
              borderRadius: '10px',
              padding: '6px 12px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.75rem',
              color: 'var(--neon-gold)',
              fontWeight: 800
            }}>
              <AlertTriangle size={14} color="var(--neon-gold)" />
              <span>{isHi ? '⚖️ 50/50 कॉइनफ्लिप ज़ोन (<1.2% एज) — भारी दांव न लगाएं (Watch / Min Stake)' : '⚖️ Low-Edge Coinflip (<1.2% Edge) — Watch Only, Skip Heavy Bets'}</span>
            </div>
          ) : (
            <div style={{
              background: 'rgba(0, 245, 155, 0.15)',
              border: '1px solid rgba(0, 245, 155, 0.45)',
              borderRadius: '10px',
              padding: '6px 12px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.76rem',
              color: 'var(--neon-green)',
              fontWeight: 800
            }}>
              <Sparkles size={14} color="var(--neon-gold)" />
              <span>{badge === 'ULTRA_SNIPER' ? (isHi ? '💎 उच्च मॉडल सर्वसम्मति पुष्ट राउंड' : '💎 High Consensus Bet Confirmed') : (isHi ? '✅ पुष्ट एज राउंड' : '✅ Confirmed Edge Signal')}</span>
            </div>
          )}

          <p style={{
            fontSize: '0.8rem',
            color: '#94a3b8',
            textTransform: 'uppercase',
            fontWeight: 800,
            letterSpacing: '1.5px',
            marginBottom: '4px'
          }}>
            {isHi 
              ? (targetType === 'bigSmall' ? '🎯 30 सेकंड बाद आएगा (बड़ा / छोटा)' : '⚡ 30 सेकंड बाद आएगा (विषम / सम)')
              : '30-SECOND CONFIRMED FORECAST'}
          </p>

          {/* Big / Small Primary Text */}
          <div style={{ margin: '4px 0' }}>
            <h2 className="font-heading pulse-badge" style={{
              fontSize: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? '2.4rem' : '4.2rem',
              fontWeight: 900,
              color: (action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'var(--neon-gold)' : primaryColor,
              lineHeight: 1.15,
              letterSpacing: '-1px',
              textShadow: `0 0 35px ${(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'rgba(255,183,3,0.4)' : primaryColor}`
            }}>
              {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? 'NO RELIABLE EDGE' : prediction}
            </h2>

            <div style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#e2e8f0',
              marginTop: '4px'
            }}>
              {(action === 'NO_CLEAR_SIGNAL' || prediction === 'NO CLEAR SIGNAL') ? (
                isHi ? '50/50 सांख्यिकीय साम्यावस्था (कोई बढ़त नहीं - दांव से बचें)' : '50/50 Statistical Equilibrium (No Reliable Edge - Abstain)'
              ) : targetType === 'bigSmall' ? (
                isBig ? 'बड़ी संख्याएं (BIG: 5, 6, 7, 8, 9)' : 'छोटी संख्याएं (SMALL: 0, 1, 2, 3, 4)'
              ) : (
                isOdd ? 'विषम संख्याएं (ODD: 1, 3, 5, 7, 9)' : 'सम संख्याएं (EVEN: 0, 2, 4, 6, 8)'
              )}
            </div>
          </div>

          {/* 🎯 EXACT PREDICTED NUMBER + GOLDEN BASKET - ALWAYS RENDERED */}
          {topNumber && (
            <div style={{
              marginTop: '14px',
              padding: '12px 14px',
              background: 'rgba(0, 0, 0, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px'
            }}>
              {/* Top VIP Single Number */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '10px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '0.74rem', color: '#ffb703', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Crown size={13} color="#ffb703" /> {isHi ? 'मुख्य VIP सिंगल नंबर (Top Digit)' : 'PRIMARY VIP SINGLE NUMBER'}
                  </span>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                    {isHi ? '2,880 दैनिक चक्र व बायेसियन गणना' : 'Full Day Bayesian Prediction'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className={`ball-badge ${topNumber.color === 'green' ? 'ball-green' : 'ball-red'}`} style={{ width: '42px', height: '42px', fontSize: '1.35rem' }}>
                    {topNumber.number}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                      {topNumber.prob}%
                    </span>
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                      {topNumber.isBig ? 'BIG' : 'SMALL'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 🏆 3-NUMBER GOLDEN COMBO BASKET */}
              <div style={{ marginTop: '10px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--neon-cyan)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Award size={13} color="var(--neon-cyan)" />
                    {isHi ? '🏆 टॉप 3 संख्या बास्केट (Top 3 Digits Basket)' : '🏆 Top 3 Digits Basket'}
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--neon-green)', fontWeight: 800 }}>
                    {goldenBasketCoverage}% {isHi ? 'सांख्यिकीय संभावना' : 'Empirical Probability'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {goldenBasket.map((gb) => (
                      <div key={gb.number} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255, 255, 255, 0.05)', padding: '3px 6px', borderRadius: '8px' }}>
                        <div className={`ball-badge ${gb.color === 'green' ? 'ball-green' : 'ball-red'}`} style={{ width: '28px', height: '28px', fontSize: '0.9rem' }}>
                          {gb.number}
                        </div>
                        <span className="font-mono" style={{ fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 700 }}>
                          {gb.prob}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ fontSize: '0.68rem', color: '#ffb703', fontWeight: 700, textAlign: 'right' }}>
                    <div>{isHi ? '3 में से किसी 1 पर 9x पेआउट' : '9x payout on any hit'}</div>
                    {goldenBasketEV !== undefined && (
                      <span className="font-mono" style={{ color: goldenBasketEV >= 0 ? 'var(--neon-green)' : '#94a3b8', fontSize: '0.66rem' }}>
                        EV: {goldenBasketEV >= 0 ? `+${goldenBasketEV}%` : `${goldenBasketEV}%`}
                      </span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Secondary Forecast Tags */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '14px',
            flexWrap: 'wrap'
          }}>
            <span style={{
              background: 'rgba(255, 255, 255, 0.08)',
              padding: '4px 10px',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#f8fafc'
            }}>
              {secondaryType}: <strong style={{ color: 'var(--neon-cyan)' }}>{secondaryPrediction && secondaryPrediction !== 'NO CLEAR SIGNAL' ? secondaryPrediction : (targetType === 'bigSmall' ? 'ODD' : 'BIG')}</strong>
              {secondaryEV !== undefined && (
                <span className="font-mono" style={{ marginLeft: '6px', color: secondaryEV >= 0 ? 'var(--neon-green)' : '#94a3b8', fontSize: '0.7rem', fontWeight: 800 }}>
                  ({secondaryEV >= 0 ? `+${secondaryEV}%` : `${secondaryEV}%`} EV)
                </span>
              )}
            </span>

            <button
              onClick={() => setShowAllNumbers(!showAllNumbers)}
              style={{
                background: 'rgba(0, 242, 254, 0.1)',
                color: 'var(--neon-cyan)',
                border: '1px solid rgba(0, 242, 254, 0.3)',
                padding: '4px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>{isHi ? '0-9 सभी संख्याएं व ओमिशन' : '0-9 Prob & Omission'}</span>
              {showAllNumbers ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {/* Expandable 0-9 Probability & Omission Spectrum */}
          {showAllNumbers && (
            <div style={{
              marginTop: '12px',
              background: 'rgba(0, 0, 0, 0.6)',
              borderRadius: '12px',
              padding: '12px',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                {numberProbabilities.map(np => (
                  <div key={np.number} style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    padding: '6px 4px',
                    borderRadius: '8px',
                    textAlign: 'center',
                    border: np.number === topNumber.number ? '1px solid var(--neon-green)' : '1px solid transparent'
                  }}>
                    <div className="font-mono" style={{ fontSize: '0.95rem', fontWeight: 900, color: np.color === 'green' ? 'var(--neon-green)' : 'var(--neon-red)' }}>
                      {np.number}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.72rem', color: '#f8fafc', fontWeight: 800 }}>
                      {np.prob}%
                    </div>
                    <div style={{ fontSize: '0.62rem', color: np.omission >= 15 ? 'var(--neon-gold)' : '#64748b' }}>
                      {isHi ? `छूटा: ${np.omission}` : `Om: ${np.omission}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Box: 90%+ Confidence Meter & 7 Adaptive Model Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          
          {/* Confidence & Probability Breakdown Card */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '16px',
            padding: '16px 20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={16} color="var(--neon-green)" />
                {isHi ? `${prediction} संभावना / कॉन्फिडेंस` : 'Side Probability / Confidence'}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span className="font-mono glow-text-green" style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                  {probabilityPercent ?? confidence}%
                </span>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--neon-cyan)', fontWeight: 700 }}>
                  ({isHi ? 'कॉन्फि' : 'Conf'}: {confidence}%)
                </span>
              </div>
            </div>

            {probabilities && (() => {
              const fmtP = (val) => {
                if (val === undefined || val === null) return '--';
                const num = Number(val);
                return num <= 1.0 ? (num * 100).toFixed(1) : num.toFixed(1);
              };
              return (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.73rem',
                  color: '#cbd5e1',
                  fontFamily: 'var(--font-mono)',
                  marginBottom: '6px'
                }}>
                  <span>
                    {targetType === 'bigSmall' ? `BIG: ${fmtP(probabilities.BIG)}%` : `ODD: ${fmtP(probabilities.ODD)}%`}
                  </span>
                  <span>
                    {targetType === 'bigSmall' ? `SMALL: ${fmtP(probabilities.SMALL)}%` : `EVEN: ${fmtP(probabilities.EVEN)}%`}
                  </span>
                </div>
              );
            })()}

            {/* Progress Bar */}
            <div style={{
              width: '100%',
              height: '10px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '9999px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${confidence}%`,
                height: '100%',
                background: `linear-gradient(90deg, #4facfe 0%, #00f59b 100%)`,
                borderRadius: '9999px',
                transition: 'width 0.6s ease',
                boxShadow: `0 0 14px ${primaryColor}`
              }} />
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '10px',
              fontSize: '0.74rem'
            }}>
              <span style={{ color: 'var(--neon-cyan)', fontWeight: 700 }}>
                {agreementCount}/{signals ? Object.values(signals).filter(s => s && s.weight > 0).length : 8} {isHi ? 'क्वांट मॉडल्स एकमत' : 'Active Models Aligned'}
              </span>
              <span style={{ color: '#94a3b8' }}>
                {isHi ? 'हर राउंड इन-मेमोरी लर्निंग (Zero-DB)' : 'Per-Round RAM Self-Calibration'}
              </span>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: '8px', lineHeight: 1.45 }}>
              <strong>{isHi ? 'पैटर्न व बैटिंग विश्लेषण:' : 'Analysis:'}</strong> {reason}
            </p>

            {/* Live Per-Round Deep Analysis & Walk-Forward Algorithm Insight Box */}
            {predictionData?.algorithmInsight && (
              <div style={{
                marginTop: '10px',
                padding: '10px 12px',
                background: 'rgba(0, 242, 254, 0.07)',
                border: `1px solid ${predictionData.algorithmInsight.isEquilibriumCoinflip ? 'rgba(255, 183, 3, 0.35)' : 'rgba(0, 242, 254, 0.28)'}`,
                borderRadius: '10px',
                fontSize: '0.73rem',
                color: '#e2e8f0',
                lineHeight: 1.45
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '5px' }}>
                  <span style={{ color: 'var(--neon-cyan)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Cpu size={13} />
                    {isHi ? '🧠 इस राउंड का डीप एल्गोरिदम विश्लेषण:' : '🧠 Deep Pre-Prediction Analysis:'}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {predictionData.algorithmInsight.fullDataScan && (
                      <span className="font-mono" style={{
                        background: 'rgba(56, 189, 248, 0.14)',
                        color: '#7dd3fc',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        padding: '1px 6px',
                        borderRadius: '5px',
                        fontSize: '0.66rem',
                        fontWeight: 800
                      }}>
                        {isHi
                          ? `🔍 पूर्ण स्कैन: ${predictionData.algorithmInsight.fullDataScan.totalDrawsScanned} ड्रा (${predictionData.algorithmInsight.fullDataScan.computeMs}ms)`
                          : `🔍 Full Scan: ${predictionData.algorithmInsight.fullDataScan.totalDrawsScanned}r / ${predictionData.algorithmInsight.fullDataScan.segmentsScanned}seg (${predictionData.algorithmInsight.fullDataScan.computeMs}ms)`}
                      </span>
                    )}
                    {typeof predictionData.algorithmInsight.contiguousCount === 'number' && (
                      <span className="font-mono" style={{
                        background: predictionData.algorithmInsight.hasRecentGap ? 'rgba(251, 133, 0, 0.18)' : 'rgba(0, 245, 155, 0.12)',
                        color: predictionData.algorithmInsight.hasRecentGap ? 'var(--neon-amber)' : 'var(--neon-green)',
                        border: `1px solid ${predictionData.algorithmInsight.hasRecentGap ? 'rgba(251, 133, 0, 0.35)' : 'rgba(0, 245, 155, 0.3)'}`,
                        padding: '1px 6px',
                        borderRadius: '5px',
                        fontSize: '0.66rem',
                        fontWeight: 800
                      }}>
                        {isHi ? `निरंतर सत्र: ${predictionData.algorithmInsight.contiguousCount} ड्रा` : `Contiguous: ${predictionData.algorithmInsight.contiguousCount}r`}
                      </span>
                    )}
                    <span className="font-mono" style={{
                      background: 'rgba(0,0,0,0.4)',
                      padding: '1px 7px',
                      borderRadius: '5px',
                      color: 'var(--neon-gold)',
                      fontSize: '0.68rem',
                      fontWeight: 800
                    }}>
                      {isHi ? predictionData.algorithmInsight.regimeLabelHi : predictionData.algorithmInsight.regimeLabelEn}
                    </span>
                  </div>
                </div>

                <div>
                  {isHi ? predictionData.algorithmInsight.summaryHi : predictionData.algorithmInsight.summaryEn}
                </div>

                {predictionData.algorithmInsight.dragonShieldActive && (
                  <div style={{
                    marginTop: '6px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(16, 185, 129, 0.14)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    color: 'var(--neon-green)',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}>
                    {isHi
                      ? `🐉 ड्रैगन शील्ड सक्रिय (${predictionData.algorithmInsight.streakCount}x ${predictionData.algorithmInsight.streakType}): मीन-रिवर्शन मॉडल शांत किए गए हैं। ड्रैगन के विरुद्ध दांव (Anti-Dragon) न लगाएं!`
                      : `🐉 Dragon Shield Active (${predictionData.algorithmInsight.streakCount}x ${predictionData.algorithmInsight.streakType}): Mean-reversion fade models muted so the engine never fights an active Dragon.`}
                  </div>
                )}

                {predictionData.algorithmInsight.chopShieldActive && (
                  <div style={{
                    marginTop: '6px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(0, 242, 254, 0.14)',
                    border: '1px solid rgba(0, 242, 254, 0.35)',
                    color: 'var(--neon-cyan)',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}>
                    {isHi
                      ? '🏓 पिंग-पोंग चॉप शील्ड सक्रिय: तेज़ अदला-बदली तरंग में स्लो ट्रेंड मॉडल्स शांत किए गए हैं (ML + मार्कोव प्राथमिकता)।'
                      : '🏓 Ping-Pong Chop Shield Active: Trend-chasing models damped (0.35x-0.50x) while ML, Markov, and 2-Gram lead alternation.'}
                  </div>
                )}

                {predictionData.algorithmInsight.driftRecoveryActive && (
                  <div style={{
                    marginTop: '6px',
                    padding: '5px 9px',
                    borderRadius: '6px',
                    background: 'rgba(245, 158, 11, 0.14)',
                    border: '1px solid rgba(245, 158, 11, 0.38)',
                    color: '#fbbf24',
                    fontSize: '0.69rem',
                    fontWeight: 800
                  }}>
                    {isHi
                      ? `⚡ ड्रिफ्ट-बूस्ट स्व-सुधार (${predictionData.algorithmInsight.consecLossBefore || 0}L): तेज़ शॉर्ट-हॉरिज़न विनर्स पर वेट शिफ्ट सक्रिय है।`
                      : `⚡ Drift-Boost Recovery (${predictionData.algorithmInsight.consecLossBefore || 0}L): Pivoted live weight smoothly onto recent winning specialists.`}
                  </div>
                )}

                {predictionData.algorithmInsight.isEquilibriumCoinflip && (
                  <div style={{
                    marginTop: '6px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    background: 'rgba(255, 183, 3, 0.14)',
                    border: '1px solid rgba(255, 183, 3, 0.3)',
                    color: 'var(--neon-gold)',
                    fontSize: '0.69rem',
                    fontWeight: 700
                  }}>
                    {isHi
                      ? '⚠️ 50/50 समता चेतावनी: इस राउंड में सांख्यिकीय एज बहुत कम है (<1.2%) — दांव छोटा/सपाट रखें।'
                      : '⚠️ Near-50/50 Equilibrium: Statistical edge is minimal (<1.2%) on this draw — keep flat/minimal risk.'}
                  </div>
                )}

                {Array.isArray(predictionData.algorithmInsight.modelLeaderboard) && predictionData.algorithmInsight.modelLeaderboard.length > 0 && (
                  <div style={{ marginTop: '7px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '0.66rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>
                      {isHi
                        ? `📊 लाइव वॉक-फॉरवर्ड मॉडल लीडरबोर्ड (पिछले ${predictionData.algorithmInsight.trailingWalkRounds} निरंतर राउंड):`
                        : `📊 Trailing Walk-Forward Model Accuracy (Last ${predictionData.algorithmInsight.trailingWalkRounds} Contiguous Rounds):`}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {predictionData.algorithmInsight.modelLeaderboard.slice(0, 5).map(m => (
                        <span
                          key={m.model}
                          className="font-mono"
                          style={{
                            fontSize: '0.65rem',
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
          </div>

          {/* Quantitative Market Odds, Vig & Expected Value Analysis */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: (expectedValue > 0) ? '1px solid rgba(0, 245, 155, 0.4)' : '1px solid var(--border-subtle)',
            borderRadius: '16px',
            padding: '12px 16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Scale size={14} color="var(--neon-gold)" />
                {isHi ? 'ऑड्स, हाउस विग व एक्सपेक्टेड वैल्यू (EV):' : 'Market Odds, Vig & Expected Value (EV):'}
              </span>
              <span style={{
                background: (expectedValue > 0) ? 'rgba(0, 245, 155, 0.18)' : 'rgba(255, 183, 3, 0.18)',
                color: (expectedValue > 0) ? 'var(--neon-green)' : 'var(--neon-gold)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 800,
                border: `1px solid ${(expectedValue > 0) ? 'rgba(0, 245, 155, 0.4)' : 'rgba(255, 183, 3, 0.4)'}`
              }}>
                {(expectedValue > 0) 
                  ? (isHi ? '✅ पॉजिटिव एज (+EV EDGE)' : '✅ POSITIVE EV EDGE') 
                  : (isHi ? '⚠️ शून्य या ऋणात्मक एज' : '⚠️ NO VALUE EDGE')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.64rem', color: '#94a3b8' }}>{isHi ? 'पेआउट ऑड्स' : 'Payout Odds'}</div>
                <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f8fafc' }}>
                  {marketOdds?.decimalOdds ? `${marketOdds.decimalOdds.toFixed(2)}x` : '1.96x'}
                </div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.64rem', color: '#94a3b8' }}>{isHi ? 'हाउस विग' : 'House Vig'}</div>
                <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--neon-amber)' }}>
                  {marketOdds?.houseVigPercent ? `${marketOdds.houseVigPercent}%` : '2.04%'}
                </div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.64rem', color: '#94a3b8' }}>{isHi ? 'फेयर थ्रेशोल्ड' : 'Implied Prob'}</div>
                <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 800, color: '#cbd5e1' }}>
                  {marketOdds?.impliedProbPercent ? `${marketOdds.impliedProbPercent}%` : '51.02%'}
                </div>
              </div>
              <div style={{ background: (expectedValue > 0) ? 'rgba(0, 245, 155, 0.1)' : 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.64rem', color: (expectedValue > 0) ? 'var(--neon-green)' : '#94a3b8' }}>Expected Value</div>
                <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 900, color: (expectedValue > 0) ? 'var(--neon-green)' : (expectedValue < 0 ? 'var(--neon-red)' : '#cbd5e1') }}>
                  {expectedValue !== undefined ? `${expectedValue >= 0 ? '+' : ''}${expectedValue}%` : '+0.0%'}
                </div>
              </div>
            </div>
          </div>

          {/* Color Market Forecast (Red, Green, Violet with individual EV) */}
          {colorForecast && (
            <div style={{
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap'
            }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Sparkles size={13} color="var(--neon-cyan)" />
                {isHi ? 'कलर मार्केट लीन:' : 'Color Market Forecast:'}
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: colorForecast.bestColor === 'RED' ? 'rgba(255, 51, 102, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  border: colorForecast.bestColor === 'RED' ? '1px solid rgba(255, 51, 102, 0.6)' : '1px solid transparent',
                  padding: '3px 8px',
                  borderRadius: '6px'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--neon-red)' }} />
                  <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f8fafc' }}>
                    RED {colorForecast.red?.prob}%
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.64rem', color: (colorForecast.red?.ev || 0) >= 0 ? 'var(--neon-green)' : '#94a3b8' }}>
                    {(colorForecast.red?.ev || 0) >= 0 ? `+${colorForecast.red?.ev}%` : `${colorForecast.red?.ev}%`}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: colorForecast.bestColor === 'GREEN' ? 'rgba(0, 245, 155, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  border: colorForecast.bestColor === 'GREEN' ? '1px solid rgba(0, 245, 155, 0.6)' : '1px solid transparent',
                  padding: '3px 8px',
                  borderRadius: '6px'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--neon-green)' }} />
                  <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f8fafc' }}>
                    GREEN {colorForecast.green?.prob}%
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.64rem', color: (colorForecast.green?.ev || 0) >= 0 ? 'var(--neon-green)' : '#94a3b8' }}>
                    {(colorForecast.green?.ev || 0) >= 0 ? `+${colorForecast.green?.ev}%` : `${colorForecast.green?.ev}%`}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  padding: '3px 8px',
                  borderRadius: '6px'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#b5179e' }} />
                  <span className="font-mono" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f8fafc' }}>
                    VIOLET {colorForecast.violet?.prob}%
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.64rem', color: (colorForecast.violet?.ev || 0) >= 0 ? 'var(--neon-green)' : '#94a3b8' }}>
                    {(colorForecast.violet?.ev || 0) >= 0 ? `+${colorForecast.violet?.ev}%` : `${colorForecast.violet?.ev}%`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quantitative Models Grid with Live Learned Weights */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))',
            gap: '8px'
          }}>
            {/* 1. Bayesian Decayed Matrix */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#ffb703', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <Database size={11} /> {isHi ? 'बायेसियन 10x10' : 'Bayesian 10x10'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.bayesianTrans?.choice ? `${signals.bayesianTrans.choice}: ${signals.bayesianTrans.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.bayesianTrans.a : signals.bayesianTrans.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#ffb703' }}>wt: {signals?.bayesianTrans?.weight ?? 1.35}x</span>
            </div>

            {/* 2. Fast Rolling-16 Momentum */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--neon-green)', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <TrendingUp size={11} /> {isHi ? 'फास्ट रोलिंग-16' : 'Rolling-16 Trend'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.rollingTrend?.choice ? `${signals.rollingTrend.choice}: ${signals.rollingTrend.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.rollingTrend.a : signals.rollingTrend.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: 'var(--neon-green)' }}>wt: {signals?.rollingTrend?.weight ?? 1.05}x</span>
            </div>

            {/* 3. Dragon-Safe Poisson Hazard */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <Zap size={11} /> {isHi ? 'प्वासों हैज़र्ड' : 'Poisson Wait'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.poissonWait?.choice ? `${signals.poissonWait.choice}: ${signals.poissonWait.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.poissonWait.a : signals.poissonWait.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: 'var(--neon-cyan)' }}>wt: {signals?.poissonWait?.weight ?? 0.45}x</span>
            </div>

            {/* 4. EWMA Velocity */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <TrendingUp size={11} /> {isHi ? 'EWMA वेग' : 'EWMA Velocity'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.ewma?.choice ? `${signals.ewma.choice}: ${signals.ewma.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.ewma.a : signals.ewma.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#38bdf8' }}>wt: {signals?.ewma?.weight ?? 0.95}x</span>
            </div>

            {/* 5. Shrinkage Contiguous Markov */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Cpu size={11} /> {isHi ? 'निरंतर मार्कोव' : 'Markov Shrink'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.markov2?.choice ? `${signals.markov2.choice}: ${signals.markov2.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.markov2.a : signals.markov2.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: 'var(--neon-cyan)' }}>wt: {signals?.markov2?.weight ?? 0.90}x</span>
            </div>

            {/* 6. Cluster 30-Draw Reversion (Dragon-Shielded) */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Sparkles size={11} /> {isHi ? '30-ड्रा रिवर्शन' : 'Window30 Rev'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.clusterParity?.weight === 0 ? (isHi ? 'ड्रैगन शील्डेड' : 'Muted (Dragon)') : (signals?.clusterParity?.choice ? `${signals.clusterParity.choice}: ${signals.clusterParity.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.clusterParity.a : signals.clusterParity.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)'))}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#06d6a0' }}>wt: {signals?.clusterParity?.weight ?? 0.60}x</span>
            </div>

            {/* 7. Omission Reversion (Dragon-Shielded) */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <ShieldCheck size={11} /> {isHi ? 'ओमिशन Z' : 'Omission'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.omissionRev?.weight === 0 ? (isHi ? 'ड्रैगन शील्डेड' : 'Muted (Dragon)') : (signals?.omissionRev?.choice ? `${signals.omissionRev.choice}: ${signals.omissionRev.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.omissionRev.a : signals.omissionRev.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)'))}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#ff3366' }}>wt: {signals?.omissionRev?.weight ?? 0.35}x</span>
            </div>

            {/* 8. Multi-Segment Dragon Hazard */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#fb923c', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <Layers size={11} /> {isHi ? 'ड्रैगन हैज़र्ड' : 'Dragon Hazard'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.dragonTrend?.choice ? `${signals.dragonTrend.choice}: ${signals.dragonTrend.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.dragonTrend.a : signals.dragonTrend.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#fb923c' }}>wt: {signals?.dragonTrend?.weight ?? 0.80}x</span>
            </div>

            {/* 9. N-Gram & Decision Tree */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <BarChart3 size={11} /> {isHi ? 'एन-ग्राम / ट्री' : 'N-Gram / Tree'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.nGram?.choice ? `${signals.nGram.choice}: ${signals.nGram.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.nGram.a : signals.nGram.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#4facfe' }}>wt: {signals?.nGram?.weight ?? 0.20}x</span>
            </div>

            {/* 10. Online Logistic ML */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px' }}>
              <div style={{ fontSize: '0.65rem', color: '#e040fb', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                <Cpu size={11} /> {isHi ? 'L2 लॉजिस्टिक ML' : 'Logistic ML'}
              </div>
              <div className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {signals?.logisticML?.choice ? `${signals.logisticML.choice}: ${signals.logisticML.choice === (targetType === 'bigSmall' ? 'BIG' : 'ODD') ? signals.logisticML.a : signals.logisticML.b}%` : (isHi ? 'तटस्थ (50%)' : 'Neutral (50%)')}
              </div>
              <span style={{ fontSize: '0.62rem', color: '#e040fb' }}>wt: {signals?.logisticML?.weight ?? 0.10}x</span>
            </div>
          </div>

          {/* Quarter-Kelly Capital Sizing & Bankroll Guardrail */}
          <div style={{
            background: 'rgba(0, 245, 155, 0.06)',
            border: '1px solid rgba(0, 245, 155, 0.3)',
            borderRadius: '12px',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}>
            <div>
              <span style={{ fontSize: '0.74rem', color: 'var(--neon-green)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={13} color="var(--neon-green)" />
                {isHi ? '🛡️ फ्रैक्शनल केली पूंजी आकार (Risk Sizing):' : '🛡️ Fractional Kelly Risk Sizing:'}
              </span>
              <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {kellyPlan?.quarterKellyPercent && kellyPlan.quarterKellyPercent > 0
                  ? `₹${kellyPlan.quarterStake || 15} (${kellyPlan.quarterKellyPercent}% Bankroll) on ${prediction || (targetType === 'bigSmall' ? 'BIG' : 'ODD')}`
                  : (isHi ? '₹10 बेस स्टेक (गैर-गारंटीड / सीमित जोखिम)' : '₹10 Flat Unit (Risk Bounded, Not Guaranteed)')}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                {isHi ? 'अनुमानित EV / यूनिट:' : 'Est EV / Unit:'}
              </span>
              <div className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: (kellyPlan?.expectedProfitPerBet || 0) > 0 ? 'var(--neon-green)' : 'var(--neon-gold)' }}>
                {kellyPlan?.expectedProfitPerBet !== undefined
                  ? `${kellyPlan.expectedProfitPerBet >= 0 ? '+' : ''}₹${kellyPlan.expectedProfitPerBet}`
                  : 'EV-Linked'}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 📊 HONEST MULTI-OPTION COVERAGE SUMMARY (Top-8 Digits & 3-Step Sequence Disclosure) */}
      <div style={{
        marginTop: '22px',
        padding: '18px 20px',
        background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.06) 0%, rgba(0, 245, 155, 0.06) 100%)',
        border: '1px solid rgba(0, 242, 254, 0.35)',
        borderRadius: '16px',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} color="var(--neon-cyan)" />
            <h3 style={{ fontSize: '1.02rem', fontWeight: 900, color: 'var(--neon-cyan)', margin: 0 }}>
              {isHi ? '📊 सांख्यिकीय अंक कवरेज और जोखिम विश्लेषण (Statistical Coverage)' : '📊 Statistical Digit Coverage & Risk Disclosure'}
            </h3>
          </div>
          <span style={{
            background: 'rgba(255, 183, 3, 0.14)',
            color: 'var(--neon-gold)',
            border: '1px solid rgba(255, 183, 3, 0.35)',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '0.73rem',
            fontWeight: 800
          }}>
            {isHi ? '⚠️ कोई गारंटीड जीत नहीं • लाइव परिणाम ट्रैक किए जाते हैं' : '⚠️ No Guaranteed Wins • Real Results Tracked'}
          </span>
        </div>

        {/* 2 Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '14px'
        }}>
          {/* Card 1: Current Unit Sizing Plan */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(0, 245, 155, 0.3)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--neon-green)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Zap size={14} color="var(--neon-green)" />
                {isHi ? '1. 3-स्टेप स्टॉप-लॉस साइकल (Capped Risk)' : '1. 3-Step Capped Sequence (Stop-Loss)'}
              </span>
              <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 800, color: '#cbd5e1' }}>
                {isHi ? 'कैप: ₹120/साइकल' : 'Cap: ₹120/cycle'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
              {[
                { step: 1, label: 'Step 1: ₹10' },
                { step: 2, label: 'Step 2: ₹30' },
                { step: 3, label: 'Step 3: ₹80' }
              ].map(s => {
                const currentLevel = Math.min(3, Math.max(1, martingalePlan?.level || 1));
                const isActive = currentLevel === s.step;
                return (
                  <div key={s.step} style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '6px 4px',
                    borderRadius: '8px',
                    background: isActive ? 'linear-gradient(135deg, rgba(0, 245, 155, 0.25), rgba(0, 242, 254, 0.25))' : 'rgba(255, 255, 255, 0.04)',
                    border: isActive ? '2px solid var(--neon-green)' : '1px solid rgba(255, 255, 255, 0.08)'
                  }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: isActive ? 'var(--neon-green)' : '#94a3b8' }}>
                      {s.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', lineHeight: 1.45 }}>
              <div>
                <strong>{isHi ? 'अनुमान:' : 'Call:'}</strong>{' '}
                <span className="font-mono" style={{ color: 'var(--neon-green)', fontWeight: 800 }}>
                  {prediction}
                </span>
                {' | '}
                <strong>{isHi ? 'प्रस्तावित यूनिट:' : 'Step Unit:'}</strong>{' '}
                <span className="font-mono" style={{ color: 'var(--neon-gold)', fontWeight: 800 }}>
                  ₹{martingalePlan?.betAmount || 10}
                </span>
              </div>
              <div style={{ marginTop: '4px', color: '#94a3b8', fontSize: '0.7rem' }}>
                {isHi
                  ? 'लगातार 3 हार होने पर साइकल रीसेट करें। यह स्टॉप-लॉस केवल अधिकतम गिरावट को सीमित करता है, लाभ की गारंटी नहीं देता।'
                  : 'Hard reset after Step 3 loss to cap drawdown at ₹120. No staking progression alters house edge or guarantees profit.'}
              </div>
            </div>
          </div>

          {/* Card 2: Calibrated Top-8 Digit Probability Sum */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 183, 3, 0.3)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--neon-gold)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Crown size={14} color="var(--neon-gold)" />
                {isHi ? '2. टॉप-8 संभावित अंक (8-Digit Spectrum)' : '2. Top-8 Ranked Digits (Probability Sum)'}
              </span>
              <span className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 900, color: 'var(--neon-gold)' }}>
                {strategySummary?.digitBasket8?.coveragePercent ?? 80.0}% {isHi ? 'कवरेज' : 'Est. Coverage'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', margin: '8px 0 10px' }}>
              {(strategySummary?.digitBasket8?.digits || numberProbabilities.slice(0, 8).map(x => x.number)).map(d => (
                <div key={d} className={`ball-badge ${[1, 3, 7, 9, 5].includes(d) ? 'ball-green' : 'ball-red'}`} style={{
                  width: '28px',
                  height: '28px',
                  fontSize: '0.88rem'
                }}>
                  {d}
                </div>
              ))}
            </div>

            <div style={{ fontSize: '0.73rem', color: '#cbd5e1', lineHeight: 1.45 }}>
              {strategySummary?.digitBasket8?.disclaimer || (isHi
                ? 'यूनिफॉर्म 8/10 ड्रॉ पर बेसलाइन हिट दर ~80% होती है; ₹8 दांव पर 9x पेआउट से ₹1 शुद्ध लाभ और चुने न गए 2 अंकों पर ₹8 की हानि होती है।'
                : 'On uniform draws, 8 of 10 digits cover ~80% probability; betting ₹8 pays ₹9 on hit (+₹1) and loses ₹8 on the 2 uncovered digits.')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(PredictionHero);
