import React from 'react';

const QUICK = [5, 10, 25, 50];

export default function QuickAmounts({ value, onPick, testPrefix }) {
  return (
    <div className="grid grid-cols-4 gap-1.5" data-testid={`${testPrefix}-quick`}>
      {QUICK.map((q) => {
        const active = Number(value) === q;
        return (
          <button key={q} type="button" onClick={() => onPick(q)} data-testid={`${testPrefix}-quick-${q}`}
                  className={`h-8 rounded-lg border text-[12px] font-bold tabular-nums transition-colors active:scale-[0.96] ${active ? 'border-[#14b877]/60 bg-[#14b877]/15 text-[#14b877]' : 'border-white/[0.08] bg-white/[0.03] text-white/70 hover:bg-white/[0.07] hover:text-white'}`}>
            ${q}
          </button>
        );
      })}
    </div>
  );
}
