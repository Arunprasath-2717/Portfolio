import { useEffect, useRef, useState } from 'react';

const CHAPTERS = [
  { id: 'top', label: 'Index' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected work' },
  { id: 'archive', label: 'More work' },
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Experience' },
  { id: 'activity', label: 'Activity' },
  { id: 'contact', label: 'Contact' },
] as const;

/** Fixed slate in the corner: chapter number and title roll as you read. */
export function ChapterRail() {
  const [i, setI] = useState(0);
  const tc = useRef<HTMLSpanElement>(null);
  // a running timecode, HH:MM:SS:FF at 24 frames, counted from when the page opened
  useEffect(() => {
    const t0 = performance.now();
    let last = -1;
    const pad = (n: number) => String(n).padStart(2, '0');
    const id = window.setInterval(() => {
      const f = Math.floor(((performance.now() - t0) / 1000) * 24);
      if (f === last || !tc.current) return;
      last = f;
      const s = Math.floor(f / 24);
      tc.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`;
    }, 1000 / 24);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setI(CHAPTERS.findIndex((c) => c.id === e.target.id));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    // lazy sections: look again after they have had time to mount
    const scan = () =>
      CHAPTERS.forEach((c) => {
        const el = document.getElementById(c.id);
        if (el && !seen.has(el)) {
          seen.add(el);
          io.observe(el);
        }
      });
    scan();
    const timers = [600, 1500, 3500].map((ms) => window.setTimeout(scan, ms));
    return () => {
      timers.forEach(clearTimeout);
      io.disconnect();
    };
  }, []);
  return (
    <div className="chapter-rail" aria-hidden="true">
      <span className="rail-rec" />
      <span className="rail-tc" ref={tc}>
        00:00:00:00
      </span>
      <span className="rail-num">
        <span className="rail-roll" style={{ transform: `translateY(${-i * 100}%)` }}>
          {CHAPTERS.map((_, n) => (
            <b key={n}>{String(n).padStart(2, '0')}</b>
          ))}
        </span>
      </span>
      <span className="rail-line" />
      <span className="rail-label">
        <span className="rail-roll" style={{ transform: `translateY(${-i * 100}%)` }}>
          {CHAPTERS.map((c) => (
            <b key={c.id}>{c.label}</b>
          ))}
        </span>
      </span>
    </div>
  );
}
