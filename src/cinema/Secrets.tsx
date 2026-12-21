import { useEffect, useState } from 'react';
import { FLAGSHIPS, PROFILE } from '../content';

/*
 * Hidden scenes. None of them are announced on the page:
 *  - the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) rolls the end credits
 *  - clicking the AP mark five times quickly claps a clapperboard
 *  - typing "lime" anywhere (outside a text field) burns a light leak across the frame
 * The browser console carries a hint for anyone who looks.
 */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

type Scene = null | 'credits' | 'clap' | 'leak';

export function Secrets() {
  const [scene, setScene] = useState<Scene>(null);
  const [take, setTake] = useState(0);

  useEffect(() => {
    let keys: string[] = [];
    let typed = '';
    let clicks: number[] = [];
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setScene(null);
      if (typing(e.target)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      keys = [...keys, k].slice(-KONAMI.length);
      if (keys.join() === KONAMI.join()) {
        keys = [];
        setScene('credits');
        return;
      }
      if (k.length === 1) {
        typed = (typed + k).slice(-4);
        if (typed === 'lime') {
          typed = '';
          setScene('leak');
        }
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.nav-mark')) return;
      const now = performance.now();
      clicks = [...clicks.filter((t) => now - t < 1800), now];
      if (clicks.length >= 5) {
        clicks = [];
        setTake((t) => t + 1);
        setScene('clap');
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick, true);
    // eslint-disable-next-line no-console
    console.log('%c🎬 Director’s notes: there are three hidden scenes on this site. Try ↑↑↓↓←→←→BA.', 'font: 600 13px monospace; color: #ccff00; background: #08090a; padding: 6px 10px;');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!scene) return;
    const ms = scene === 'credits' ? 16000 : scene === 'clap' ? 2200 : 2600;
    const t = window.setTimeout(() => setScene(null), ms);
    return () => clearTimeout(t);
  }, [scene, take]);

  if (scene === 'leak') return <div className="secret-leak" aria-hidden="true" />;
  if (scene === 'clap')
    return (
      <div className="secret-clap" aria-hidden="true" key={take}>
        <div className="clap">
          <div className="clap-stick" />
          <div className="clap-board">
            <div className="clap-stripes" />
            <dl>
              <div>
                <dt>Production</dt>
                <dd>{PROFILE.name}</dd>
              </div>
              <div>
                <dt>Scene</dt>
                <dd>01</dd>
              </div>
              <div>
                <dt>Take</dt>
                <dd>{String(take).padStart(2, '0')}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    );
  if (scene === 'credits')
    return (
      <div className="secret-credits" role="dialog" aria-label="End credits" onClick={() => setScene(null)}>
        <div className="credits-roll">
          <p className="credits-k">A portfolio by</p>
          <p className="credits-name">{PROFILE.name}</p>
          {FLAGSHIPS.map((f) => (
            <div key={f.slug} className="credits-block">
              <p className="credits-k">{f.tagline}</p>
              <p className="credits-title">{f.name}</p>
              <p className="credits-stack">{f.stack.join(' · ')}</p>
            </div>
          ))}
          <div className="credits-block">
            <p className="credits-k">Filmed in</p>
            <p className="credits-title">{PROFILE.base}</p>
          </div>
          <p className="credits-end">Thanks for watching.</p>
          <p className="credits-k">Press Esc or click to return</p>
        </div>
      </div>
    );
  return null;
}
