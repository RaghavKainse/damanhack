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
    <header className="glass-panel" style={{ padding: '12px 18px', marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Left: Brand & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.2)'
          }}>
            <Sparkles size={19} color="#ffffff" />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 className="font-heading" style={{ fontSize: '1.22rem', fontWeight: 800, letterSpacing: '-0.4px', color: '#0f172a' }}>
              DAMAN <span style={{ color: '#0284c7' }}>WinGo</span> <span style={{ color: '#059669' }}>AI</span>
            </h1>
            <span style={{
              background: isLive ? '#ecfdf5' : '#fffbeb',
              color: isLive ? '#047857' : '#b45309',
              border: `1px solid ${isLive ? '#a7f3d0' : '#fde68a'}`,
              padding: '2px 8px',
              borderRadius: '6px',
              fontSize: '0.68rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: isLive ? '#059669' : '#d97706'
              }} />
              {isLive ? 'LIVE' : 'SIM'}
            </span>
          </div>
        </div>

        {/* Middle: Game Selector Tabs */}
        <div style={{
          display: 'flex',
          background: '#f1f5f9',
          padding: '4px',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          gap: '4px'
        }}>
          {winGoModes.map((g) => {
            const isSelected = selectedGame === g.id;
            return (
              <button
                key={g.id}
                onClick={() => onSelectGame(g.id)}
                style={{
                  background: isSelected ? '#ffffff' : 'transparent',
                  color: isSelected ? '#0f172a' : '#64748b',
                  border: isSelected ? '1px solid #cbd5e1' : '1px solid transparent',
                  boxShadow: isSelected ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                  padding: '6px 12px',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  transition: 'all 0.18s ease',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                {g.name}
              </button>
            );
          })}
        </div>

        {/* Right: Quick Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            onClick={onRefresh}
            title={isHi ? 'ताज़ा करें' : 'Refresh Data'}
            className="btn-secondary"
            style={{ padding: '7px 10px', fontSize: '0.8rem' }}
          >
            <RefreshCw size={15} className={isRefreshing ? 'spin-slow' : ''} />
          </button>

          <button
            onClick={onToggleSound}
            title={soundEnabled ? (isHi ? 'ध्वनि बंद करें' : 'Mute Sound') : (isHi ? 'ध्वनि चालू करें' : 'Unmute Sound')}
            className="btn-secondary"
            style={{
              padding: '7px 10px',
              fontSize: '0.8rem',
              color: soundEnabled ? '#0284c7' : '#94a3b8'
            }}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            onClick={onToggleVoice}
            title={voiceEnabled ? (isHi ? 'वॉइस असिस्टेंट बंद करें' : 'Mute Voice') : (isHi ? 'वॉइस असिस्टेंट चालू करें' : 'Enable Voice')}
            className="btn-secondary"
            style={{
              padding: '7px 10px',
              fontSize: '0.8rem',
              color: voiceEnabled ? '#059669' : '#94a3b8'
            }}
          >
            {voiceEnabled ? <Mic size={15} /> : <MicOff size={15} />}
          </button>

          <button
            onClick={onToggleLanguage}
            title="Switch Language"
            className="btn-secondary"
            style={{ padding: '7px 11px', fontSize: '0.8rem', gap: '5px' }}
          >
            <Globe size={14} />
            <span style={{ fontWeight: 700 }}>{isHi ? 'EN' : 'हिन्दी'}</span>
          </button>

          <button
            onClick={onOpenManual}
            className="btn-secondary"
            style={{ padding: '7px 11px', fontSize: '0.8rem', gap: '5px' }}
          >
            <PlusCircle size={14} />
            <span>{isHi ? 'जोड़ें' : 'Add'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default React.memo(Header);
