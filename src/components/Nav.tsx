import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { NAV, PROFILE } from '../content';
import { Link, useRouter } from '../lib/router';
import { SPRING } from '../motion/config';
import { startScroll, stopScroll } from '../motion/scroll';
import { Mark } from './Mark';

/** Which home section is in view, for the active link (home only). */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled) return setActive('');
    const ids = NAV.map((n) => n.href.split('#')[1]);
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export function SiteNav() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const active = useActiveSection(path === '/');

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    stopScroll();
    const el = menu.current;
    requestAnimationFrame(() => el?.querySelector<HTMLElement>('a')?.focus());
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
      if (e.key === 'Tab' && el) {
        const items = [button.current, ...Array.from(el.querySelectorAll<HTMLElement>('a'))].filter((n): n is HTMLElement => !!n);
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      startScroll();
    };
  }, [open]);

  const items = [...NAV.map((n) => ({ ...n, download: false })), { label: 'Résumé', href: PROFILE.resume, download: true }];

  return (
    <header className="site-nav" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="dock">
        <Link to="/" className="nav-mark" aria-label={PROFILE.name + ', home'}>
          <Mark />
        </Link>
        <nav aria-label="Primary" className="nav-links">
          {NAV.map((n) => {
            const id = n.href.split('#')[1];
            const on = active === id;
            return (
              <Link key={n.href} to={n.href} className="nav-link" aria-current={on ? 'location' : undefined}>
                {on && <motion.i className="nav-pill" layoutId="nav-pill" transition={reduce ? { duration: 0 } : SPRING} aria-hidden="true" />}
                <span className="nav-clip">
                  <span className="nav-roll" data-text={n.label}>
                    {n.label}
                  </span>
                </span>
              </Link>
            );
          })}
          <a href={PROFILE.resume} className="nav-link nav-resume" download>
            <span className="nav-clip">
              <span className="nav-roll" data-text="Résumé ↓">
                Résumé ↓
              </span>
            </span>
          </a>
        </nav>
        <button
          ref={button}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
          <i aria-hidden="true" />
          <i aria-hidden="true" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            id="site-menu"
            className="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduce ? 0.15 : 0.55, ease: [0.7, 0, 0.2, 1] }}
          >
            <nav aria-label="Mobile">
              {items.map((n, i) => (
                <motion.div
                  key={n.href}
                  className="menu-item"
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: 0 }}
                  exit={reduce ? undefined : { y: '-110%' }}
                  transition={{ duration: 0.6, delay: reduce ? 0 : 0.18 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                >
                  {n.download ? (
                    <a href={n.href} download>
                      {n.label} <span aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    <Link to={n.href} onClick={() => setOpen(false)}>
                      {n.label}
                    </Link>
                  )}
                </motion.div>
              ))}
            </nav>
            <p className="menu-foot">
              <a href={`mailto:${PROFILE.email}`} className="u-link">
                {PROFILE.email}
              </a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
