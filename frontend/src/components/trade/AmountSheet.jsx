import React, { useLayoutEffect, useState } from 'react';
import { ArrowsLeftRight } from '@phosphor-icons/react';

export default function AmountSheet({ open, onClose, amount, pct, amtMode, balance, onConfirm }) {
  const [val, setVal] = useState('1');
  const [mode, setMode] = useState('usd');

  useLayoutEffect(() => {
    if (open) { setMode(amtMode); setVal(String(amtMode === 'pct' ? pct : Math.max(1, Math.round(Number(amount) || 1)))); }
  }, [open]); // eslint-disable-line

  if (!open) return null;

  const switchMode = () => {
    const n = parseFloat(val) || 0;
    if (mode === 'usd') {
      setMode('pct');
      setVal(String(Math.max(1, Math.min(100, Math.round((n / (balance || 1)) * 100)))));
    } else {
      setMode('usd');
      setVal(String(Math.max(1, Math.round((n / 100) * (balance || 0)))));
    }
  };

  const confirm = () => {
    const n = parseInt(val, 10) || 1;
    onConfirm(mode, mode === 'pct' ? Math.min(100, Math.max(1, n)) : Math.max(1, n));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden" data-testid="amount-sheet">
      <div className="flex-1 bg-black/50" onClick={onClose} data-testid="amount-sheet-backdrop" />
      <div className="bg-gradient-to-b from-[#071410] to-[#040D09] border-t border-white/[0.09] pb-[calc(0.75rem+env(safe-area-inset-bottom))] tp-fade-up">
        {/* Value box + switch */}
        <div className="px-3 pt-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] uppercase tracking-[0.16em] text-white/40 font-semibold">Investments</span>
            <button onClick={switchMode} data-testid="amount-switch-mode"
                    className="flex items-center gap-1 text-[10.5px] font-bold text-[#14b877] uppercase tracking-wider">
              <ArrowsLeftRight size={12} weight="bold" /> Switch to {mode === 'usd' ? '%' : '$'}
            </button>
          </div>
          <div className="flex items-center rounded-xl border border-white/[0.1] bg-black/40 px-3.5 py-3" data-testid="amount-sheet-value">
            <input
              type="text" inputMode="numeric" autoFocus value={val}
              onChange={(e) => setVal(e.target.value.replace(/\D/g, '').slice(0, 7))}
              onKeyDown={(e) => { if (e.key === 'Enter') confirm(); }}
              data-testid="amount-sheet-input"
              className="flex-1 min-w-0 bg-transparent outline-none text-[18px] font-bold text-white tabular-nums"
            />
            <span className="text-[15px] font-bold text-white/45">{mode === 'usd' ? '$' : '%'}</span>
          </div>
          {mode === 'pct' && (
            <div className="mt-1 text-[11px] text-white/40 tabular-nums">
              ≈ ${(((parseFloat(val) || 0) / 100) * (balance || 0)).toFixed(2)} of ${Number(balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          )}
          <button onClick={confirm} data-testid="amount-sheet-confirm"
                  className="mt-2.5 w-full h-12 rounded-xl bg-gradient-to-b from-[#1ad48b] to-[#0fa066] text-[#03150d] text-[15px] font-bold shadow-[0_6px_24px_rgba(20,184,119,0.25)] active:scale-[0.98] transition-transform">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
