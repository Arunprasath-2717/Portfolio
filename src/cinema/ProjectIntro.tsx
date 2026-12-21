import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FLAGSHIPS } from '../content';
import { prefersReducedMotion } from '../motion/scroll';
import { Odometer, paintRoll } from './Odometer';

const ROLL_MS = 1900;
const LEAVE_MS = 900;

/**
 * Title slate for a project: case number, the name set large, and an
 * odometer that rolls up to the year. Plays on the first visit to each
 * project per session (direct loads are gated in <head>, in-app visits here),
 * never under reduced motion. Later visits get the screenshot flight instead.
 */
export function ProjectIntro({ slug }: { slug: string }) {
  const f = FLAGSHIPS.find((p) => p.slug === slug);
  const n = FLAGSHIPS.findIndex((p) => p.slug === slug) + 1;
  const year = Number(f?.year ?? 0);
  const yearRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const armed = useRef(false); // survives StrictMode's mount/cleanup/mount in development

  useLayoutEffect(() => {
    const h = document.documentElement;
    const seen = false; // the slate plays on every visit
    // in-app visit: the head script only handles direct loads
    if (!h.classList.contains('pintro') && !seen && !prefersReducedMotion()) h.classList.add('pintro');
    if (h.classList.contains('pintro')) armed.current = true;
  }, [slug]);

  useEffect(() => {
    const h = document.documentElement;
    if (!armed.current) return;
    h.classList.add('pintro');
    let raf = 0;
    const timers: number[] = [];
    const t0 = performance.now() + 200;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ROLL_MS));
      paintRoll(yearRef.current?.querySelector<HTMLElement>('.odo') ?? null, year, p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        timers.push(window.setTimeout(() => setLeaving(true), 260));
        timers.push(
          window.setTimeout(() => {
            armed.current = false;
            h.classList.remove('pintro');
          }, 260 + LEAVE_MS),
        );
      }
    };
    raf = requestAnimationFrame(tick);
    const fail = window.setTimeout(() => h.classList.remove('pintro'), 4500);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      clearTimeout(fail);
      h.classList.remove('pintro');
    };
  }, [slug, year]);

  if (!f) return null;
  return (
    <div className="pintro-slate" data-leaving={leaving || undefined} aria-hidden="true" style={{ ['--roll' as string]: ROLL_MS + 'ms' }}>
      <img className="pintro-cover" src={`/project-covers/${f.slug}-1200.webp`} alt="" decoding="async" />
      <span className="pintro-corner pintro-corner--tl" />
      <span className="pintro-corner pintro-corner--br" />
      <span className="intro-meta intro-meta--tl">
        Case study {String(n).padStart(2, '0')} / {String(FLAGSHIPS.length).padStart(2, '0')}
      </span>
      <span className="intro-meta intro-meta--tr">{f.tagline}</span>
      <div className="pintro-name">
        {Array.from(f.name).map((ch, i) => (
          <span key={i} style={{ ['--i' as string]: i }}>
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ))}
      </div>
      <div className="pintro-year" ref={yearRef}>
        <Odometer value={0} digits={4} />
      </div>
      <ul className="pintro-stack">
        {f.stack.slice(0, 5).map((t, i) => (
          <li key={t} style={{ ['--i' as string]: i }}>
            {t}
          </li>
        ))}
      </ul>
      <div className="pintro-index">
        {FLAGSHIPS.map((p) => (
          <i key={p.slug} data-on={p.slug === f.slug || undefined} />
        ))}
      </div>
      <span className="pintro-progress">
        <i />
      </span>
    </div>
  );
}
