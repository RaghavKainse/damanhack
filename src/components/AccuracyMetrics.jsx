import React from 'react';
import { Award, Flame, Target, CheckCircle2, ShieldCheck, Sparkles, TrendingUp, HelpCircle, AlertTriangle, Scale } from 'lucide-react';

function AccuracyMetrics({ performance, liveAudits = [], language }) {
  const isHi = language === 'hi';
  const {
    winRate = null,
    totalWins = 0,
    totalLosses = 0,
    skippedRounds = 0,
    totalBets = 0,
    exactNumberHits = 0,
    exactNumberHitRate = 0,
    goldenBasketHitRate = 0,
    brierScore = 0.2500,
    confusionMatrix = null,
    significance = null
  } = performance || {};

  const liveDecided = (liveAudits || []).filter(a => a && a.isWin !== null && a.isWin !== undefined);
  const liveWins = liveDecided.filter(a => a.isWin === true).length;
  const liveExactHits = liveDecided.filter(a => a.exactHit || (a.predictedNumber !== null && a.predictedNumber !== undefined && Number(a.predictedNumber) === Number(a.actualNumber))).length;
  const liveWinRate = liveDecided.length > 0 ? Math.round((liveWins / liveDecided.length) * 1000) / 10 : null;

  const hasData = totalBets > 0 && winRate !== null;
  const validInference = hasData && significance?.sampleSize === totalBets
    && [significance.pValue, significance.ciLower, significance.ciUpper].every(Number.isFinite);
  const pValue = validInference ? significance.pValue : null;
  const baselineDelta = hasData ? (winRate - 50.0).toFixed(1) : '0.0';
  const isPositiveDelta = parseFloat(baselineDelta) > 0;
  const ciLower = validInference ? significance.ciLower : null;
  const ciUpper = validInference ? significance.ciUpper : null;
  const evaluated = totalBets + skippedRounds;

  return (
    <div style={{ marginBottom: '20px' }}>
      
      {/* Honest Scientific Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '14px',
        marginBottom: '14px'
      }}>
        {/* 1. Out-of-Sample Win Rate vs 50% Baseline */}
        <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: hasData && isPositiveDelta ? 'rgba(0, 245, 155, 0.15)' : 'rgba(255, 183, 3, 0.15)',
            border: `1px solid ${hasData && isPositiveDelta ? 'rgba(0, 245, 155, 0.4)' : 'rgba(255, 183, 3, 0.4)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: hasData && isPositiveDelta ? 'var(--neon-green)' : 'var(--neon-gold)'
          }}>
            <Target size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              {isHi ? 'ऐतिहासिक रीप्ले सटीकता' : 'Historical Replay Accuracy'}
            </span>
            <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 900, lineHeight: 1.1, color: hasData ? (isPositiveDelta ? 'var(--neon-green)' : '#cbd5e1') : '#94a3b8' }}>
              {hasData ? `${winRate}%` : '--%'}
            </div>
            <span style={{ fontSize: '0.7rem', color: hasData ? (isPositiveDelta ? 'var(--neon-green)' : '#94a3b8') : '#64748b' }}>
              {hasData 
                ? `${isPositiveDelta ? '+' : ''}${baselineDelta} pp vs 50% (N = ${totalBets})`
                : (isHi ? 'पुष्ट ड्रॉ का इंतज़ार (N = 0)' : 'Awaiting Draws (N = 0)')}
            </span>
          </div>
        </div>

        {/* 2. Statistical Significance & 95% Confidence Interval */}
        <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: isPositiveDelta ? 'rgba(0, 245, 155, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            border: `1px solid ${isPositiveDelta ? 'rgba(0, 245, 155, 0.4)' : 'var(--border-subtle)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isPositiveDelta ? 'var(--neon-green)' : '#94a3b8'
          }}>
            <Scale size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              {isHi ? 'द्विपक्षीय p-मान (p-Value)' : 'Two-Tailed p-Value'}
            </span>
            <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 900, lineHeight: 1.1, color: isPositiveDelta ? 'var(--neon-green)' : '#cbd5e1' }}>
              {validInference ? `p = ${pValue.toFixed(4)}` : '—'}
            </div>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
              {validInference
                ? `Nominal 95% CI: [${ciLower}%, ${ciUpper}%]`
                : (isHi ? 'अशक्त परिकल्पना H0: p = 0.50' : 'Null H0: p = 0.50')}
            </span>
          </div>
        </div>

        {/* 3. Brier Score & Probability Calibration */}
        <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'rgba(0, 242, 254, 0.15)',
            border: '1px solid rgba(0, 242, 254, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--neon-cyan)'
          }}>
            <Award size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              {isHi ? 'ब्रायर स्कोर (Brier Score)' : 'Brier Calibration'}
            </span>
            <div className="font-mono glow-text-cyan" style={{ fontSize: '1.5rem', fontWeight: 900, lineHeight: 1.1 }}>
              {hasData && Number.isFinite(brierScore) ? brierScore.toFixed(4) : '—'}
            </div>
            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
              {isHi ? '0.2500 = रैंडम सिक्का उछाल (कमतर बेहतर)' : '0.2500 = Neutral Coin Toss'}
            </span>
          </div>
        </div>

        {/* 4. Every-Round Coverage & Exact Digit Accuracy */}
        <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: skippedRounds === 0 ? 'rgba(0, 245, 155, 0.15)' : 'rgba(251, 133, 0, 0.15)',
            border: `1px solid ${skippedRounds === 0 ? 'rgba(0, 245, 155, 0.4)' : 'rgba(251, 133, 0, 0.4)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: skippedRounds === 0 ? 'var(--neon-green)' : 'var(--neon-amber)'
          }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              {skippedRounds === 0
                ? (isHi ? 'राउंड कवरेज और सटीक अंक हिट' : 'Coverage & Digit Hit Rate')
                : (isHi ? 'अस्पष्ट सिग्नल (छोड़े गए राउंड)' : 'No Clear Signal (Abstain)')}
            </span>
            <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 900, lineHeight: 1.1, color: skippedRounds === 0 ? 'var(--neon-green)' : 'var(--neon-amber)' }}>
              {evaluated === 0 ? '—' : skippedRounds === 0 ? (
                <>100% <span style={{ fontSize: '0.78rem', color: 'var(--neon-gold)' }}>({exactNumberHitRate}% #{exactNumberHits})</span></>
              ) : (
                <>{skippedRounds} <span style={{ fontSize: '0.85rem' }}>ROUNDS</span></>
              )}
            </div>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
              {evaluated === 0 ? (isHi ? 'कोई मूल्यांकित राउंड नहीं' : 'No evaluated rounds') : skippedRounds === 0
                ? (isHi ? `Top-3 बास्केट हिट: ${goldenBasketHitRate}% • लाइव: ${liveWinRate !== null ? `${liveWinRate}% (${liveWins}/${liveDecided.length}, #${liveExactHits})` : 'Waiting'}` : `Top-3 Hit: ${goldenBasketHitRate}% • Live Audited: ${liveWinRate !== null ? `${liveWinRate}% (${liveWins}/${liveDecided.length})` : 'Pending'}`)
                : (isHi ? 'अपर्याप्त साक्ष्य पर दांव से परहेज' : 'Abstained when signal is noise')}
            </span>
          </div>
        </div>
      </div>

      {/* Honest Statistical Baseline Disclosure Banner */}
      <div style={{
        background: isPositiveDelta
          ? 'rgba(0, 245, 155, 0.08)' 
          : 'rgba(255, 183, 3, 0.08)',
        border: `1px solid ${isPositiveDelta ? 'rgba(0, 245, 155, 0.3)' : 'rgba(255, 183, 3, 0.3)'}`,
        borderRadius: '10px',
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        fontSize: '0.78rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isPositiveDelta ? (
            <Sparkles size={16} color="var(--neon-green)" />
          ) : (
            <AlertTriangle size={16} color="var(--neon-gold)" />
          )}
          <span style={{ color: '#e2e8f0' }}>
            <strong>{isHi ? 'सांख्यिकीय ईमानदारी रिपोर्ट:' : 'Statistical Integrity Report:'}</strong>{' '}
            {isHi
              ? 'यह ऐतिहासिक रीप्ले है, स्वतंत्र होल्डआउट नहीं। इन आँकड़ों से भविष्य की सटीकता साबित नहीं होती।'
              : 'This is a historical replay, not an independent holdout. These numbers do not establish future accuracy.'}
            {confusionMatrix?.total > 0 && (
              <span className="font-mono" style={{ marginLeft: '8px', color: 'var(--neon-cyan)', fontSize: '0.72rem' }}>
                [P: {confusionMatrix.precision}% • R: {confusionMatrix.recall}% • F1: {confusionMatrix.f1Score}% | TP:{confusionMatrix.tp} FP:{confusionMatrix.fp} TN:{confusionMatrix.tn} FN:{confusionMatrix.fn}]
              </span>
            )}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className="font-mono" style={{
            background: 'rgba(0, 0, 0, 0.4)',
            padding: '2px 8px',
            borderRadius: '6px',
            color: isPositiveDelta ? 'var(--neon-green)' : 'var(--neon-gold)',
            fontWeight: 800
          }}>
            HISTORICAL ONLY
          </span>
        </div>
      </div>

    </div>
  );
}

export default React.memo(AccuracyMetrics);
