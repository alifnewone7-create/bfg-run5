import React, { useEffect, useRef } from 'react';

// Mobile bottom sheet that closes when dragged down. Drag updates the DOM directly (no re-render) to stay smooth on low-end phones.
export default function SwipeSheet({ onClose, testId, children, sheetClassName = 'max-h-[68vh] overflow-y-auto', scrollRef }) {
  const start = useRef(null);
  const dy = useRef(0);
  const raf = useRef(0);
  const sheetRef = useRef(null);
  const backRef = useRef(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const paint = () => {
    raf.current = 0;
    const s = sheetRef.current; const b = backRef.current;
    if (s) s.style.transform = `translate3d(0,${dy.current}px,0)`;
    if (b) b.style.opacity = String(Math.max(0.2, 1 - dy.current / 300));
  };
  const onStart = (e) => {
    const fromHandle = e.target.closest('[data-sheet-handle]');
    const scroller = scrollRef?.current || sheetRef.current;
    if (!fromHandle && (scroller?.scrollTop || 0) > 0) return;
    clearTimeout(timer.current);
    const s = sheetRef.current;
    const cur = s ? new DOMMatrixReadOnly(getComputedStyle(s).transform === 'none' ? undefined : getComputedStyle(s).transform).m42 : 0;
    dy.current = Math.max(0, cur || 0);
    start.current = e.touches[0].clientY - dy.current;
    if (s) { s.style.animation = 'none'; s.style.transition = 'none'; }
    if (backRef.current) backRef.current.style.transition = 'none';
    paint();
  };
  const onMove = (e) => {
    if (start.current === null) return;
    dy.current = Math.max(0, e.touches[0].clientY - start.current);
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  };
  const onEnd = () => {
    if (start.current === null) return;
    start.current = null;
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; }
    const s = sheetRef.current;
    if (s) s.style.transition = 'transform 180ms ease-out';
    if (backRef.current) backRef.current.style.transition = 'opacity 180ms ease-out';
    if (dy.current > 80) {
      dy.current = window.innerHeight;
      paint();
      timer.current = setTimeout(onClose, 170);
    } else {
      dy.current = 0;
      paint();
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] md:hidden" data-testid={testId} data-chart-overlay="1">
      <div ref={backRef} className="absolute inset-0 -top-[100vh] bg-black/45" onClick={onClose} data-testid={`${testId}-backdrop`} />
      <div ref={sheetRef} onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd} onTouchCancel={onEnd}
           className={`relative rounded-t-2xl bg-[#050f0a] border-t border-white/[0.1] px-3 pt-3 pb-6 shadow-[0_-14px_40px_rgba(0,0,0,0.6)] tp-fade-up ${sheetClassName}`}
           style={{ willChange: 'transform', overscrollBehavior: 'contain' }}>
        <div data-sheet-handle className="-mx-3 -mt-3 pt-3 pb-2 touch-none" data-testid={`${testId}-handle`}>
          <div className="mx-auto h-1 w-9 rounded-full bg-white/20" />
        </div>
        {children}
      </div>
    </div>
  );
}
