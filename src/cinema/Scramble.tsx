import { useEffect, useRef, type ElementType } from 'react';
import { prefersReducedMotion } from '../motion/scroll';

const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789/+-';

/**
 * Label that decodes into place when it enters the viewport, and again on
 * hover of its closest link. Screen readers get the real text via aria-label.
 */
export function Scramble({ text, as: Tag = 'span', className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const dur = 520 + text.length * 14;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const fixed = Math.floor(p * text.length);
        let out = text.slice(0, fixed);
        for (let i = fixed; i < text.length; i++) out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        run();
        io.disconnect();
      }
    });
    io.observe(el);
    const host = el.closest('a,button');
    host?.addEventListener('pointerenter', run);
    return () => {
      io.disconnect();
      host?.removeEventListener('pointerenter', run);
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text]);
  return (
    <Tag className={['scramble', className].filter(Boolean).join(' ')} aria-label={text}>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
