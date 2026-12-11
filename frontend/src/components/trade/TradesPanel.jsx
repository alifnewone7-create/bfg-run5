import React, { useEffect, useRef, useState } from 'react';
import { CaretUp, CaretDown, Briefcase, Receipt, Tray } from '@phosphor-icons/react';
import TradeRow from './TradeRow';
import SwipeSheet from './SwipeSheet';

export default function TradesPanel({ openTrades, history, instMap, quotes = {}, variant }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const listRef = useRef(null);
  // Price path per trade (recorded while it runs) for the mini chart in the details.
  const ticksRef = useRef({});
  openTrades.forEach((t) => {
    const px = quotes[t.symbol];
    if (!px) return;
    const arr = ticksRef.current[t.id] || (ticksRef.current[t.id] = [Number(t.entry_price) || px]);
    if (arr[arr.length - 1] !== px) { arr.push(px); if (arr.length > 300) arr.shift(); }
  });

  useEffect(() => {
    // Closed mobile sheet shows no rows — no need to re-render every 500ms.
    if (!open && (variant !== 'desktop' || !openTrades.length)) return;
    const i = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(i);
  }, [open, openTrades.length, variant]);

  const emptyState = (msg) => (
    <div className="flex flex-col items-center justify-center py-8 px-6 text-center" data-testid="trades-empty-state">
      <div className="h-16 w-16 rounded-full bg-white/[0.06] border border-white/[0.07] flex items-center justify-center mb-3.5">
        <Tray size={28} weight="duotone" className="text-white/50" />
      </div>
      <p className="text-[13px] leading-relaxed text-white/45 max-w-[240px]">{msg}</p>
    </div>
  );

  const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const tms = (t) => new Date(t.entry_time || t.created_at || t.expiry_time || 0).getTime() || 0;
  const all = [...openTrades, ...history.filter((h) => !openTrades.some((o) => o.id === h.id))].sort((a, b) => tms(b) - tms(a));
  const groups = [];
  all.forEach((t) => {
    const d = new Date(t.entry_time || t.created_at || t.expiry_time || Date.now());
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    let g = groups.find((x) => x.key === key);
    if (!g) { g = { key, label: `${d.getDate()} ${MONTHS[d.getMonth()]}`, items: [] }; groups.push(g); }
    g.items.push(t);
  });

  const tradeRows = (
    <>
      {all.length === 0 && emptyState('You don\u2019t have any trades yet. You can open a trade using the form above.')}
      {groups.map((g) => (
        <div key={g.key} data-testid={`trades-group-${g.key}`}>
          <div className="flex items-center justify-center gap-2 py-2 text-[11px] font-bold tracking-[0.12em] text-white/45" data-testid={`trades-date-${g.key}`}>
            {g.label}
            <span className="min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full bg-white/10 text-white/60 text-[10px] tabular-nums">{g.items.length}</span>
          </div>
          {g.items.map((t) => {
            const isOpen = openTrades.some((o) => o.id === t.id);
            return (
              <div key={t.id} className="border-b border-white/[0.08]" data-testid={`${isOpen ? 'open' : 'closed'}-trade-${t.id}`}>
                <TradeRow t={t} ins={instMap[t.symbol]} price={isOpen ? quotes[t.symbol] : undefined} now={now} ticks={ticksRef.current[t.id]} />
              </div>
            );
          })}
        </div>
      ))}
    </>
  );

  const tradesHeader = (prefix) => (
    <div className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#14b877]/12 text-white" data-testid={`${prefix}-trades-tab`}>
      <Receipt size={18} weight="duotone" className="text-[#14b877]" />
      <span className="text-[12px] font-bold tracking-tight">Trades</span>
      <span className={`min-w-[19px] h-[19px] px-1 inline-flex items-center justify-center rounded-full text-[10.5px] font-bold tabular-nums ${openTrades.length ? 'bg-[#14b877] text-[#03150d]' : 'bg-white/10 text-white/60'}`} data-testid={`${prefix}-trades-open-count`}>
        {openTrades.length}
      </span>
    </div>
  );

  // Desktop — sits inside the right trade panel, under the DOWN button.
  if (variant === 'desktop') {
    return (
      <div className="flex flex-col flex-1 min-h-0 mt-1 border-t border-white/[0.07] pt-3" data-testid="desktop-trades">
        <div className="shrink-0 flex items-center gap-1 rounded-xl bg-white/[0.03] border border-white/[0.06] p-1">{tradesHeader('desktop')}</div>
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none overscroll-contain pt-2" data-testid="desktop-trades-list">{tradeRows}</div>
      </div>
    );
  }

  return (
    <>
      {/* Tablet (no right panel) — floating pill bottom-left */}
      <div className="hidden md:block lg:hidden absolute bottom-3 left-3 z-20" data-testid="trades-panel">
        {open && (
          <div className="mb-2 w-[300px] sm:w-[350px] max-h-[46vh] overflow-y-auto rounded-2xl border border-white/[0.09] bg-[#050f0a]/92 shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-2 tp-fade-up">
            {tradeRows}
          </div>
        )}
        <button onClick={() => setOpen(!open)} data-testid="open-trades-toggle"
                className="flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#050f0a]/85 px-4 py-2.5 text-[13px] font-semibold text-white hover:border-[#14b877]/30 hover:bg-white/[0.04] transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
          Trades
          <span className={`min-w-[20px] h-5 px-1 inline-flex items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${openTrades.length ? 'bg-[#14b877] text-[#03150d]' : 'bg-white/10 text-white/60'}`} data-testid="open-trades-count">
            {openTrades.length}
          </span>
          {open ? <CaretDown size={13} /> : <CaretUp size={13} />}
        </button>
      </div>

      {/* Mobile — briefcase button under the chart tool rail */}
      <button onClick={() => setOpen(true)} data-testid="mobile-trades-button"
              className="md:hidden absolute top-[56px] left-2 z-[40] h-10 w-10 rounded-xl bg-[#0f1f18] border border-white/[0.12] flex items-center justify-center text-white/80 active:bg-[#173026] transition-colors shadow-[0_6px_20px_rgba(0,0,0,0.3)]">
        <Briefcase size={18} weight="duotone" />
        <span className={`absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-0.5 inline-flex items-center justify-center rounded-full text-[10px] font-bold tabular-nums border border-[#040D09] ${openTrades.length ? 'bg-[#14b877] text-[#03150d]' : 'bg-white/15 text-white/70'}`} data-testid="mobile-trades-count">
          {openTrades.length}
        </span>
      </button>

      {/* Mobile — bottom sheet */}
      {open && (
        <SwipeSheet onClose={() => setOpen(false)} testId="mobile-trades-sheet" scrollRef={listRef}
                    sheetClassName="h-[40vh] flex flex-col !px-2 !pb-[env(safe-area-inset-bottom)]">
          <div className="flex items-center gap-1.5 pb-1.5 border-b border-white/[0.07]" data-sheet-handle data-testid="mobile-trades-drag-handle">{tradesHeader('mobile')}</div>
          <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain py-2" data-testid="mobile-trades-list">
            {tradeRows}
          </div>
        </SwipeSheet>
      )}
    </>
  );
}
