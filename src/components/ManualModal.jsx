import React, { useState } from 'react';
import { X, PlusCircle, Check } from 'lucide-react';
import { classifyNumber } from '../utils/engine';

export default function ManualModal({ isOpen, onClose, onAddResult, lastPeriod, language }) {
  const isHi = language === 'hi';
  const [selectedNum, setSelectedNum] = useState(0);
  const [customPeriod, setCustomPeriod] = useState('');

  if (!isOpen) return null;

  const defaultPeriod = lastPeriod 
    ? (BigInt(lastPeriod) + 1n).toString() 
    : `2026110110005${Date.now().toString().slice(-4)}`;

  const periodToUse = customPeriod || defaultPeriod;
  const classified = classifyNumber(selectedNum);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddResult({
      issueNumber: periodToUse,
      number: selectedNum.toString(),
      color: classified.isMixed ? `${classified.color},violet` : classified.color,
      premium: selectedNum.toString(),
      sum: 0
    });
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'var(--modal-overlay)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '16px'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '420px',
        width: '100%',
        padding: '22px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-strong)',
        boxShadow: 'var(--glass-shadow)',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: 'var(--bg-pill)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--win-bg)',
            border: '1px solid var(--win-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--win-text)'
          }}>
            <PlusCircle size={18} />
          </div>
          <div>
            <h3 className="font-heading" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {isHi ? 'मैन्युअल राउंड जोड़ें' : 'Add Manual Result'}
            </h3>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Period ID Input */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              {isHi ? 'पीरियड नंबर' : 'Period Number'}
            </label>
            <input
              type="text"
              value={periodToUse}
              onChange={(e) => setCustomPeriod(e.target.value)}
              className="font-mono"
              style={{
                width: '100%',
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-strong)',
                borderRadius: '8px',
                padding: '8px 12px',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontWeight: 600,
                outline: 'none'
              }}
            />
          </div>

          {/* Winning Number Selector */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
              {isHi ? 'संख्या चुनें (0 - 9)' : 'Select Number (0 - 9)'}
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '8px'
            }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                const c = classifyNumber(n);
                const isSelected = selectedNum === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSelectedNum(n)}
                    className={`ball-badge ${
                      c.isMixed 
                        ? (n === 0 ? 'ball-violet-red' : 'ball-violet-green')
                        : (c.color === 'green' ? 'ball-green' : 'ball-red')
                    }`}
                    style={{
                      width: '100%',
                      height: '44px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      border: isSelected ? '3px solid var(--text-primary)' : 'none',
                      transform: isSelected ? 'scale(1.05)' : 'none'
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Number Details */}
          <div style={{
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-around',
            fontSize: '0.82rem',
            color: 'var(--text-primary)'
          }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Size:</span>{' '}
              <strong style={{ color: classified.bigSmall === 'BIG' ? 'var(--neon-green)' : 'var(--neon-blue)' }}>{classified.bigSmall}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Color:</span>{' '}
              <strong style={{ color: classified.color === 'green' ? 'var(--neon-green)' : 'var(--neon-red)' }}>
                {classified.colorLabel}
              </strong>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
          >
            <Check size={16} />
            <span>{isHi ? 'जोड़ें' : 'Add & Calculate'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
