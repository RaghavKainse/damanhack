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
      background: 'rgba(15, 23, 42, 0.42)',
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
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#475569',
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
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#059669'
          }}>
            <PlusCircle size={18} />
          </div>
          <div>
            <h3 className="font-heading" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
              {isHi ? 'मैन्युअल राउंड जोड़ें' : 'Add Manual Result'}
            </h3>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Period ID Input */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.74rem', color: '#475569', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              {isHi ? 'पीरियड नंबर' : 'Period Number'}
            </label>
            <input
              type="text"
              value={periodToUse}
              onChange={(e) => setCustomPeriod(e.target.value)}
              className="font-mono"
              style={{
                width: '100%',
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '8px 12px',
                color: '#0f172a',
                fontSize: '0.9rem',
                fontWeight: 600,
                outline: 'none'
              }}
            />
          </div>

          {/* Winning Number Selector */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.74rem', color: '#475569', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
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
                      border: isSelected ? '3px solid #0f172a' : 'none',
                      transform: isSelected ? 'scale(1.05)' : 'none',
                      boxShadow: isSelected ? '0 4px 12px rgba(15, 23, 42, 0.28)' : 'none'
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
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-around',
            fontSize: '0.82rem',
            color: '#0f172a'
          }}>
            <div>
              <span style={{ color: '#64748b' }}>Size:</span>{' '}
              <strong style={{ color: classified.bigSmall === 'BIG' ? '#059669' : '#2563eb' }}>{classified.bigSmall}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b' }}>Color:</span>{' '}
              <strong style={{ color: classified.color === 'green' ? '#059669' : '#dc2626' }}>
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
