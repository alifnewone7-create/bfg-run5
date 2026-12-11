import React, { useState } from 'react';
import { CaretDown, CaretRight, ArrowUp, ArrowDown } from '@phosphor-icons/react';
import { otcName } from '../../lib/otcName';
import { AssetIcon } from './AssetIcon';

const pad = (n, w = 2) => String(n).padStart(w, '0');
export const hms = (sec) => {
  const s = Math.max(0, Math.round(sec || 0));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};
const fmtTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
};
const ms = (iso) => (iso ? new Date(iso).getTime() : NaN);

// Payout returned if the trade closed right now / when it closed.
export const tradeResult = (t, price, pct) => {
  const amount = Number(t.amount) || 0;
  if (t.status === 'won') return { value: amount + (Number(t.profit) || 0), tone: 'win' };
  if (t.status === 'lost') return { value: 0, tone: 'loss' };
  if (t.status === 'tie' || t.status === 'refunded') return { value: amount, tone: 'tie' };
  if (!price) return { value: amount, tone: 'tie' };
  if (!t.entry_price || price === t.entry_price) return { value: amount, tone: 'tie' };
  const winning = (price > t.entry_price) === (t.direction === 'higher');
  return winning ? { value: amount * (1 + (Number(pct) || 0) / 100), tone: 'win' } : { value: 0, tone: 'loss' };
};
const TONE = { win: 'text-[#14b877]', loss: 'text-[#f43f5e]', tie: 'text-white/70' };

function Spark({ points, entry, up }) {
  if (!points || points.length < 2) return null;
  const W = 260; const H = 70;
  const vals = points.concat([entry]);
  const lo = Math.min(...vals); const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const y = (v) => H - 4 - ((v - lo) / span) * (H - 8);
  const line = points.map((v, i) => `${(i / (points.length - 1)) * W},${y(v)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[70px]" preserveAspectRatio="none" data-testid="trade-sparkline">
      <line x1="0" x2={W} y1={y(entry)} y2={y(entry)} stroke={up ? '#14b877' : '#f43f5e'} strokeWidth="1.5" />
      <polyline points={line} fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

const Field = ({ label, children, testId }) => (
  <div data-testid={testId}>
    <div className="text-[11px] text-white/40">{label}</div>
    <div className="text-[12.5px] text-white/90 tabular-nums break-all">{children}</div>
  </div>
);

export default function TradeRow({ t, ins, price, now, ticks }) {
  const [open, setOpen] = useState(false);
  const running = !t.status || t.status === 'open';
  const up = t.direction === 'higher';
  const pct = t.payout_pct ?? ins?.payout;
  const dur = t.duration || Math.round((ms(t.expiry_time) - ms(t.entry_time)) / 1000);
  const timer = running ? hms((ms(t.expiry_time) - now) / 1000) : hms(dur);
  const res = tradeResult(t, running ? price : null, pct);
  const sid = t.id;
  return (
    <div className="rounded-xl hover:bg-white/[0.03] transition-colors" data-testid={`trade-row-${sid}`}>
      <button type="button" onClick={() => setOpen(!open)} data-testid={`trade-row-toggle-${sid}`}
              className="w-full text-left px-2 py-2 flex flex-col gap-1">
        <span className="flex items-center gap-2">
          {open ? <CaretDown size={12} className="text-white/50" /> : <CaretRight size={12} className="text-white/50" />}
          <AssetIcon icon={ins?.icon} size={18} />
          <span className="flex-1 min-w-0 text-[13px] font-semibold text-white truncate">{otcName(t.name || ins?.name || t.symbol)}</span>
          <span className={`text-[12px] tabular-nums ${running ? 'text-amber-300 font-bold' : 'text-white/70'}`} data-testid={`trade-row-timer-${sid}`}>{timer}</span>
        </span>
        <span className="flex items-center gap-2 pl-[26px]">
          <span className={`h-4 w-4 rounded-full flex items-center justify-center ${up ? 'bg-[#14b877]/20 text-[#14b877]' : 'bg-[#f43f5e]/20 text-[#f43f5e]'}`}>
            {up ? <ArrowUp size={10} weight="bold" /> : <ArrowDown size={10} weight="bold" />}
          </span>
          <span className="flex-1 text-[12.5px] text-white/85 tabular-nums">{Number(t.amount)} $</span>
          <span className={`text-[12.5px] font-bold tabular-nums ${TONE[res.tone]}`} data-testid={`trade-row-result-${sid}`}>{res.value.toFixed(2)} $</span>
        </span>
      </button>
      {open && (
        <div className="px-3 pb-3 pt-1 flex flex-col gap-2 tp-fade-up" data-testid={`trade-row-details-${sid}`}>
          <Spark points={ticks} entry={Number(t.entry_price)} up={up} />
          <Field label="ID:" testId={`trade-detail-id-${sid}`}>{t._optimistic ? '…' : t.id}</Field>
          <Field label="Trade Pair:" testId={`trade-detail-pair-${sid}`}>
            {otcName(t.name || ins?.name || t.symbol)}{pct !== undefined && pct !== null && <span className="text-white/40"> · {Number(pct)}%</span>}
          </Field>
          <Field label="Open Price:" testId={`trade-detail-open-price-${sid}`}>{t.entry_price}</Field>
          {!running && <Field label="Close Price:" testId={`trade-detail-close-price-${sid}`}>{t.exit_price ?? '—'}</Field>}
          <Field label="Open time:" testId={`trade-detail-open-time-${sid}`}>{fmtTime(t.entry_time)}</Field>
          <Field label="Close Time:" testId={`trade-detail-close-time-${sid}`}>{fmtTime(running ? t.expiry_time : (t.closed_at || t.expiry_time))}</Field>
          <Field label="Duration:" testId={`trade-detail-duration-${sid}`}>{hms(dur)}</Field>
        </div>
      )}
    </div>
  );
}
