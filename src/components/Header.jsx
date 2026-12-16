import React from 'react';
import { 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  PlusCircle, 
  RefreshCw,
  Globe,
  Sparkles
} from 'lucide-react';
import { GAME_MODES } from '../utils/api';

function Header({ 
  selectedGame, 
  onSelectGame, 
  isLive, 
  soundEnabled, 
  onToggleSound, 
  voiceEnabled, 
  onToggleVoice, 
  language, 
  onToggleLanguage, 
  onOpenManual,
  onRefresh,
  isRefreshing
}) {
  const isHi = language === 'hi';
  const winGoModes = Object.values(GAME_MODES).filter(g => g.id !== 'Aviator');

  return (
    <header className="glass-panel" style={{ padding: '14px 20px', marginBottom: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        
        {/* Left: Brand & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #38bdf8 0%, #10b981 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(56, 189, 248, 0.28)'
          }}>
            <Sparkles size={22} color="#061421" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 className="font-heading" style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.4px', color: '#f8fafc' }}>
                DAMAN <span style={{ color: 'var(--neon-cyan)' }}>WinGo</span> <span className="glow-text-green">AI</span>
              </h1>
              <span style={{
                background: isLive ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
                color: isLive ? 'var(--neon-green)' : 'var(--neon-gold)',
                border: `1px solid ${isLive ? 'rgba(52, 211, 153, 0.35)' : 'rgba(251, 191, 36, 0.35)'}`,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isLive ? 'var(--neon-green)' : 'var(--neon-gold)',
                  boxShadow: `0 0 8px ${isLive ? 'rgba(52, 211, 153, 0.65)' : 'rgba(251, 191, 36, 0.65)'}`
                }} />
                {isLive ? 'LIVE FEED' : 'SIMULATION'}
              </span>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
              {isHi ? 'BIG / SMALL एवं 0–9 संख्या प्रेडिक्शन (फुल-डेटा स्व-लर्निंग)' : 'BIG / SMALL & 0–9 Numbers Quantitative Predictor'}
            </p>
          </div>
        </div>

        {/* Middle: Game Selector Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(10, 15, 28, 0.72)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          gap: '4px'
        }}>
          {winGoModes.map((g) => {
            const isSelected = selectedGame === g.id;
            return (
              <button
                key={g.id}
                onClick={() => onSelectGame(g.id)}
                style={{
                  background: isSelected ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(59, 130, 246, 0.22))' : 'transparent',
                  color: isSelected ? '#7dd3fc' : '#94a3b8',
                  border: isSelected ? '1px solid rgba(56, 189, 248, 0.42)' : '1px solid transparent',
                  padding: '7px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  transition: 'all 0.2s ease',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                {g.name}
              </button>
            );
          })}
        </div>

        {/* Right: Quick Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Refresh button */}
          <button
            onClick={onRefresh}
            title={isHi ? 'ताज़ा करें' : 'Refresh Data'}
            className="btn-secondary"
            style={{ padding: '8px 12px', fontSize: '0.82rem' }}
          >
            <RefreshCw size={15} className={isRefreshing ? 'spin-slow' : ''} />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? (isHi ? 'ध्वनि बंद करें' : 'Mute Sound') : (isHi ? 'ध्वनि चालू करें' : 'Unmute Sound')}
            className="btn-secondary"
            style={{
              padding: '8px 12px',
              fontSize: '0.82rem',
              color: soundEnabled ? 'var(--neon-cyan)' : '#64748b'
            }}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Voice Speech Assistant Toggle */}
          <button
            onClick={onToggleVoice}
            title={voiceEnabled ? (isHi ? 'वॉइस असिस्टेंट बंद करें' : 'Mute Voice') : (isHi ? 'वॉइस असिस्टेंट चालू करें' : 'Enable Voice')}
            className="btn-secondary"
            style={{
              padding: '8px 12px',
              fontSize: '0.82rem',
              color: voiceEnabled ? 'var(--neon-green)' : '#64748b'
            }}
          >
            {voiceEnabled ? <Mic size={16} /> : <MicOff size={16} />}
          </button>

          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            title="Switch Language"
            className="btn-secondary"
            style={{ padding: '8px 12px', fontSize: '0.82rem', gap: '6px' }}
          >
            <Globe size={15} />
            <span style={{ fontWeight: 700 }}>{isHi ? 'English' : 'हिन्दी'}</span>
          </button>

          {/* Manual Entry Button */}
          <button
            onClick={onOpenManual}
            className="btn-secondary"
            style={{ padding: '8px 12px', fontSize: '0.82rem', gap: '6px' }}
          >
            <PlusCircle size={15} />
            <span>{isHi ? 'मैन्युअल' : 'Add'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default React.memo(Header);
