'use client';

import { useEffect } from 'react';

/* ─────────────────────────────────────────────────────────────
   useScrollLock — keep the page still behind a sheet, menu or pop-up.

   It does NOT set `overflow: hidden` on <body>. That old way made the
   page jump: on phones the address bar slid back in and shoved the
   page, and on computers the scrollbar vanished so the page slid
   sideways.

   Instead it swallows wheel and touch-drag gestures, except inside a
   box that can still scroll that way (the sheet's own list). Put
   `overscroll-contain` on those boxes so reaching their end never
   carries on into the page.
   ───────────────────────────────────────────────────────────── */

function canScroll(from: EventTarget | null, dy: number): boolean {
  let el = from instanceof Element ? from : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
      const atTop = el.scrollTop <= 0;
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      if ((dy < 0 && !atTop) || (dy > 0 && !atEnd) || dy === 0) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;

    let lastY = 0;
    const onWheel = (e: WheelEvent) => {
      if (!canScroll(e.target, e.deltaY)) e.preventDefault();
    };
    const onTouchStart = (e: TouchEvent) => {
      lastY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) return; // let pinch-zoom through
      const y = e.touches[0]?.clientY ?? 0;
      const dy = lastY - y; // finger up = scroll down
      lastY = y;
      if (!canScroll(e.target, dy)) e.preventDefault();
    };

    document.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      document.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, [active]);
}
