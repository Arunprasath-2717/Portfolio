import { useEffect, useRef } from 'react';
import { FLAGSHIPS, PROFILE } from '../content';
import { Odometer, paintOdometer } from './Odometer';

const MIN_MS = 1500; // the count never finishes faster than this
const MAX_MS = 3200; // ...and never waits longer than this, whatever is still loading
const HOLD_MS = 280;
const LEAVE_MS = 950;

const TASKS = [
  { id: 'type', label: 'Typefaces' },
  { id: 'covers', label: 'Project screenshots' },
] as const;

const settle = (p: Promise<unknown>) => p.then(() => undefined, () => undefined);

/** Real readiness, not a fake timer: each task resolves when the thing it names is actually loaded. */
function startTasks(onDone: (i: number) => void) {
  const fonts = Promise.race([
    Promise.all([document.fonts.load('800 1em "Bricolage Grotesque Variable"'), document.fonts.load('400 1em "Geist Variable"')]).then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, MAX_MS)),
  ]);
  const covers = Promise.all(
    FLAGSHIPS.map((f) => {
      const img = new Image();
      img.src = `/project-covers/${f.slug}-1200.webp`;
      return img.decode();
    }).map(settle),
  );
  [fonts, covers].forEach((p, i) => void settle(p).then(() => onDone(i)));
}

/**
 * Opening slate. An odometer counts 0 to 100, but the number is honest: it can
 * only reach 100 once the typefaces, and the project screenshots
 * have really loaded (with a floor and a ceiling so it always feels intentional).
 * Home only, once per session; html.intro is set in <head> before first paint,
 * and reduced motion never sets it. Painting goes through refs, not React state.
 */
export function Intro() {
  const slate = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = document.documentElement;
    const el = slate.current;
    if (!el || !h.classList.contains('intro')) return;
    let raf = 0;
    let done = 0;
    let v = 0;
    const timers: number[] = [];
    const t0 = performance.now();
    startTasks((i) => {
      done++;
      el.querySelector(`[data-task="${TASKS[i].id}"]`)?.setAttribute('data-done', '');
    });
    const tick = (now: number) => {
      const t = now - t0;
      const p = Math.min(1, Math.max(0, (t - 200) / (MIN_MS - 200)));
      const timeV = (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2) * 100;
      const ready = t >= MAX_MS || done === TASKS.length;
      // never parks on a number: while things load it keeps creeping toward 96, then finishes once ready
      const readyV = ready ? 100 : Math.min(96, 45 + (done / TASKS.length) * 30 + t / 60);
      const target = Math.min(timeV, readyV);
      v += (target - v) * 0.22;
      if (target >= 100 && v > 99.97) v = 100;
      paintOdometer(count.current?.querySelector<HTMLElement>('.odo') ?? null, v);
      bar.current?.style.setProperty('--p', String(v / 100));
      if (v < 100) raf = requestAnimationFrame(tick);
      else {
        timers.push(window.setTimeout(() => (el.dataset.leaving = ''), HOLD_MS));
        timers.push(window.setTimeout(() => h.classList.remove('intro'), HOLD_MS + LEAVE_MS));
      }
    };
    raf = requestAnimationFrame(tick);
    const fail = window.setTimeout(() => h.classList.remove('intro'), 5200);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      clearTimeout(fail);
    };
  }, []);
  return (
    <div className="intro-slate" ref={slate} aria-hidden="true">
      <span className="intro-meta intro-meta--tl">{PROFILE.name}</span>
      <span className="intro-meta intro-meta--tr">Portfolio, 2026</span>
      <ul className="intro-checks">
        {TASKS.map((t) => (
          <li key={t.id} data-task={t.id}>
            <i />
            {t.label}
          </li>
        ))}
      </ul>
      <div className="intro-count" ref={count}>
        <Odometer value={0} digits={3} mechanical />
        <span className="intro-pct">%</span>
      </div>
      <span className="intro-bar" ref={bar}>
        <i />
      </span>
    </div>
  );
}
