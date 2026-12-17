import React from 'react';
import {
  PlusCircle,
  RefreshCw,
  Globe,
  Sparkles,
  Moon,
  Sun
} from 'lucide-react';
import { GAME_MODES } from '../utils/api';

function Header({
  selectedGame,
  onSelectGame,
  isLive,
  theme = 'light',
  onToggleTheme,
  language,
  onToggleLanguage,
  onOpenManual,
  onRefresh,
  isRefreshing
}) {
  const isHi = language === 'hi';
  const isDark = theme === 'dark';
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
            <h1 className="font-heading" style={{ fontSize: '1.22rem', fontWeight: 800, letterSpacing: '-0.4px', color: 'var(--text-primary)' }}>
              DAMAN <span style={{ color: 'var(--neon-cyan)' }}>WinGo</span> <span style={{ color: 'var(--neon-green)' }}>AI</span>
            </h1>
            <span style={{
              background: isLive ? 'var(--win-bg)' : 'var(--warn-bg)',
              color: isLive ? 'var(--win-text)' : 'var(--warn-text)',
              border: `1px solid ${isLive ? 'var(--win-border)' : 'var(--warn-border)'}`,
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
                background: isLive ? 'var(--neon-green)' : 'var(--neon-gold)'
              }} />
              {isLive ? 'LIVE' : 'SIM'}
            </span>
          </div>
        </div>

        {/* Middle: Game Selector Tabs */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-pill)',
          padding: '4px',
          borderRadius: '10px',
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
                  background: isSelected ? 'var(--bg-card)' : 'transparent',
                  color: isSelected ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: isSelected ? '1px solid var(--border-strong)' : '1px solid transparent',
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

        {/* Right: Refresh, White/Night Toggle, Lang & Add */}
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
            onClick={onToggleTheme}
            title={isDark ? (isHi ? 'व्हाइट मोड' : 'White Mode') : (isHi ? 'नाइट मोड' : 'Night Mode')}
            className="btn-secondary"
            style={{
              padding: '7px 11px',
              fontSize: '0.8rem',
              gap: '5px',
              color: isDark ? '#fbbf24' : '#334155'
            }}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            <span style={{ fontWeight: 700 }}>
              {isDark ? (isHi ? 'व्हाइट' : 'Light') : (isHi ? 'नाइट' : 'Night')}
            </span>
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
