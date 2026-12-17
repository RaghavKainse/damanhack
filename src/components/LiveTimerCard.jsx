import React from 'react';
import { Clock, ShieldAlert, Zap, History } from 'lucide-react';
import { classifyNumber } from '../utils/engine';

function LiveTimerCard({ 
  currentPeriod, 
  nextPeriod, 
  remainingSeconds, 
  totalDuration = 30, 
  lastResult, 
  language 
}) {
  const isHi = language === 'hi';
  const isLocked = remainingSeconds <= 5;
  const isResetting = remainingSeconds >= totalDuration - 1;
  const progressPercent = (remainingSeconds / totalDuration) * 100;
  
  // SVG circular properties
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  let strokeColor = 'var(--neon-cyan)';
  if (remainingSeconds <= 5) {
    strokeColor = 'var(--neon-red)';
  } else if (remainingSeconds <= 10) {
    strokeColor = 'var(--neon-gold)';
  }

  const lastClassified = lastResult ? classifyNumber(lastResult.number) : null;

  return (
    <div className="glass-panel" style={{ padding: '14px 20px', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Left: Period & Phase Status */}
        <div style={{ flex: '1 1 230px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{
              background: 'var(--bg-pill)',
              border: '1px solid var(--border-subtle)',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '0.7rem',
              fontWeight: 800,
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)'
            }}>
              {isHi ? 'पीरियड' : 'PERIOD'}
            </span>
            <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)' }}>
              {currentPeriod || '---'}
            </span>
          </div>

          <div style={{ marginTop: '10px' }}>
            {isLocked ? (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--loss-bg)',
                border: '1px solid var(--loss-border)',
                color: 'var(--loss-text)',
                padding: '5px 12px',
                borderRadius: '8px',
                fontWeight: 800,
                fontSize: '0.78rem'
              }} className="pulse-badge">
                <ShieldAlert size={15} />
                <span>{isHi ? 'बेट लॉक' : 'LOCKED'}</span>
              </div>
            ) : (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--win-bg)',
                border: '1px solid var(--win-border)',
                color: 'var(--win-text)',
                padding: '5px 12px',
                borderRadius: '8px',
                fontWeight: 800,
                fontSize: '0.78rem'
              }}>
                <Zap size={15} />
                <span>{isHi ? 'बेटिंग ओपन' : 'BETTING OPEN'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Circular Countdown Timer */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '120px'
        }}>
          <div style={{ position: 'relative', width: '98px', height: '98px' }}>
            <svg width="98" height="98" viewBox="0 0 130 130" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="65"
                cy="65"
                r={radius}
                stroke="var(--track-bg)"
                strokeWidth="9"
                fill="none"
              />
              <circle
                cx="65"
                cy="65"
                r={radius}
                stroke={strokeColor}
                strokeWidth="9"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{
                  transition: isResetting ? 'none' : 'stroke-dashoffset 0.95s linear, stroke 0.2s ease'
                }}
              />
            </svg>

            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <span className="font-mono" style={{
                fontSize: '1.45rem',
                fontWeight: 900,
                color: strokeColor,
                lineHeight: 1,
                display: 'block'
              }}>
                {String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:{String(remainingSeconds % 60).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Single Compact Last Draw Result */}
        {lastClassified && (
          <div style={{
            flex: '0 1 220px',
            background: 'var(--bg-inset)',
            borderRadius: '12px',
            padding: '10px 14px',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <History size={12} /> {isHi ? 'पिछला रिजल्ट' : 'Last Result'}
              </span>
              <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                #{lastResult?.issueNumber?.slice(-4)}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className={`ball-badge ${
                lastClassified.isMixed 
                  ? (lastClassified.number === 0 ? 'ball-violet-red' : 'ball-violet-green')
                  : (lastClassified.color === 'green' ? 'ball-green' : 'ball-red')
              }`} style={{ width: '34px', height: '34px', fontSize: '0.96rem' }}>
                {lastClassified.number}
              </div>

              <span style={{
                background: lastClassified.bigSmall === 'BIG' ? 'var(--win-bg)' : 'var(--info-bg)',
                color: lastClassified.bigSmall === 'BIG' ? 'var(--win-text)' : 'var(--info-text)',
                border: `1px solid ${lastClassified.bigSmall === 'BIG' ? 'var(--win-border)' : 'var(--info-border)'}`,
                fontSize: '0.76rem',
                fontWeight: 800,
                padding: '3px 10px',
                borderRadius: '9999px'
              }}>
                {lastClassified.bigSmall}
              </span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default React.memo(LiveTimerCard);
