import { useEffect, useRef } from 'react';

const TARGETS = 'a, button, [role="button"], summary, label, select, [tabindex]:not([tabindex="-1"])';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';
const PAD = 8;
const RING = 34;

/**
 * Site-wide ring-and-dot cursor (original implementation). The dot tracks the pointer exactly; the ring
 * eases after it and, over a link or button, morphs to wrap that element's box and corner radius.
 * Fine pointers only; skipped under reduced motion; text fields keep the native caret.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const R = ring.current!;
    const D = dot.current!;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    let px = -100, py = -100;
    const cur = { x: -100, y: -100, w: RING, h: RING, r: RING / 2 };
    let target: Element | null = null;
    let text = false;
    let down = false;
    let shown = false;
    let raf = 0;

    const tick = () => {
      let tx = px, ty = py, tw = RING, th = RING, tr = RING / 2;
      if (target && target.isConnected) {
        const b = target.getBoundingClientRect();
        const big = b.width > 520 || b.height > 220;
        if (big) {
          tw = th = 64;
          tr = 32;
        } else {
          const cs = getComputedStyle(target);
          tw = b.width + PAD * 2;
          th = b.height + PAD * 2;
          tr = Math.min(parseFloat(cs.borderTopLeftRadius) + PAD || 6, th / 2);
          // stay on the element, leaning a little toward the pointer
          tx = b.left + b.width / 2 + (px - (b.left + b.width / 2)) * 0.12;
          ty = b.top + b.height / 2 + (py - (b.top + b.height / 2)) * 0.12;
        }
      } else target = null;
      const k = target ? 0.28 : 0.2;
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      cur.w += (tw - cur.w) * 0.24;
      cur.h += (th - cur.h) * 0.24;
      cur.r += (tr - cur.r) * 0.24;
      const s = down ? 0.9 : 1;
      R.style.transform = `translate3d(${cur.x - cur.w / 2}px, ${cur.y - cur.h / 2}px, 0)`;
      R.style.scale = String(s);
      R.style.width = cur.w + 'px';
      R.style.height = cur.h + 'px';
      R.style.borderRadius = cur.r + 'px';
      D.style.transform = `translate3d(${px - 3}px, ${py - 3}px, 0)`;
      D.style.scale = String(target ? 0 : down ? 1.6 : 1);
      raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      if (!shown) {
        shown = true;
        cur.x = px;
        cur.y = py;
        root.dataset.cursor = 'on';
      }
    };
    const over = (e: PointerEvent) => {
      const el = e.target as Element;
      text = !!el.closest?.(TEXT);
      target = text ? null : el.closest?.(TARGETS) ?? null;
      root.dataset.cursor = text ? 'text' : target ? 'hover' : 'on';
    };
    const leave = () => {
      shown = false;
      root.dataset.cursor = 'off';
    };
    const press = () => (down = true);
    const release = () => (down = false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      delete root.dataset.cursor;
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
