import { createElement, useEffect, type ElementType, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { prefersReducedMotion } from './scroll';

/**
 * Kinetic text. The real string stays on the element (aria-label) and in the
 * prerendered HTML; the split copies are aria-hidden. Every variant is pure CSS
 * keyed off `[data-in]`, so nothing is hidden without JavaScript (see html.js in index.html).
 *
 *  set   — the name: characters rise through a mask while the width axis tightens.
 *  mark  — headings: words rise through a mask, then a bracket draws around the line.
 *  chars — project names: characters arrive in a fast stagger; width breathes on hover.
 *  words — short lines: words lift out of a blur.
 */
export type KineticVariant = 'set' | 'mark' | 'chars' | 'words';

type KineticProps = {
  as?: ElementType;
  text: string;
  variant: KineticVariant;
  /** optional explicit line breaks; otherwise the text flows */
  lines?: string[];
  delay?: number;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

export function Kinetic({ as = 'span', text, variant, lines, delay = 0, className, style, ...rest }: KineticProps) {
  const byChar = variant === 'set' || variant === 'chars';
  let i = 0;
  const word = (w: string, key: string) => (
    <span className="k-w" key={key}>
      {byChar
        ? [...w].map((c, j) => (
            <span className="k-c" key={j} style={{ ['--i' as string]: i++ }}>
              {c}
            </span>
          ))
        : (
            <span className="k-c" style={{ ['--i' as string]: i++ }}>
              {w}
            </span>
          )}
    </span>
  );
  const renderLine = (line: string, li: number) => (
    <span className="k-line" key={li}>
      {line.split(' ').flatMap((w, wi, arr) => [word(w, li + '-' + wi), wi < arr.length - 1 ? ' ' : null])}
    </span>
  );
  return createElement(
    as,
    {
      ...rest,
      className: ['k', className].filter(Boolean).join(' '),
      'data-k': variant,
      'aria-label': text,
      style: { ...style, ['--d' as string]: delay + 's' },
    },
    <span aria-hidden="true" className="k-body">
      {(lines ?? [text]).map(renderLine)}
    </span>,
  );
}

/** A block that enters once it is in view. Kinds: rise | fade | draw | clip. */
export function Reveal({
  as = 'div',
  kind = 'rise',
  delay = 0,
  className,
  style,
  children,
  ...rest
}: { as?: ElementType; kind?: 'rise' | 'fade' | 'draw' | 'clip' | 'tl' | 'cells'; delay?: number; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return createElement(as, { ...rest, className, 'data-reveal': kind, style: { ...style, ['--d' as string]: delay + 's' } }, children);
}

/** Watch a scope for [data-k] and [data-reveal] and set `data-in` on each once, as it enters. */
export function useReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-k],[data-reveal]')).filter((n) => !n.hasAttribute('data-in'));
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.setAttribute('data-in', ''));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-in', '');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Direction-aware entry for buttons and links: records which edge the pointer
 * crossed (data-from) so the fill or underline enters from that side.
 */
export function useEntryDirection(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const on = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.btn,.u-link,.row-link');
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget as Node))) return;
      const r = el.getBoundingClientRect();
      const dx = Math.min(e.clientX - r.left, r.right - e.clientX) / r.width;
      const dy = Math.min(e.clientY - r.top, r.bottom - e.clientY) / r.height;
      el.dataset.from = dx < dy ? (e.clientX - r.left < r.width / 2 ? 'left' : 'right') : e.clientY - r.top < r.height / 2 ? 'top' : 'bottom';
    };
    root.addEventListener('pointerover', on);
    root.addEventListener('pointerout', on);
    return () => {
      root.removeEventListener('pointerover', on);
      root.removeEventListener('pointerout', on);
    };
  }, [scope]);
}
