import type { PointerEvent } from 'react';

/** Remember where the pointer entered, so the hover flood grows out from that spot. */
export function floodOrigin(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', e.clientX - r.left + 'px');
  el.style.setProperty('--my', e.clientY - r.top + 'px');
}
