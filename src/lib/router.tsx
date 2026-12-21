import { flushSync } from 'react-dom';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { DURATION, EASE } from '../motion/config';
import { prefersReducedMotion, scrollToTarget, scrollToTop, scrollToY, startScroll, stopScroll } from '../motion/scroll';

type RouterCtx = { path: string; navigate: (to: string) => void };
const Ctx = createContext<RouterCtx>({ path: '/', navigate: () => {} });
export const useRouter = () => useContext(Ctx);

export function normalizePath(path: string) {
  const clean = path.replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
  return clean === '' || clean === '/index' ? '/' : clean;
}

const focusMain = () => document.getElementById('main')?.focus({ preventScroll: true });
const saveScroll = () => {
  try {
    history.replaceState({ ...(history.state ?? {}), y: window.scrollY }, '');
  } catch {
    /* state may be frozen in some embedded browsers */
  }
};

type Flight = { finish: () => void; cleanup: () => void };

const ms = (s: number) => s * 1000;
/** Run a Web Animation and resolve when it ends (or is cancelled). */
const play = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions, track: Animation[]) => {
  const a = el.animate(frames, { fill: 'forwards', ...o });
  track.push(a);
  return a.finished.catch(() => undefined);
};

/**
 * Shared-element flight: the clicked screenshot (and its title) lift off the
 * gallery, the page behind dissolves into obsidian, the destination mounts
 * underneath, and both elements land in their case-study positions.
 */
function flyToCase(slug: string, commit: () => void): Flight | null {
  const source = document.querySelector<HTMLElement>(`[data-flip="${slug}"]`);
  const sourceImg = source?.querySelector('img');
  const sourceTitle = document.querySelector<HTMLElement>(`[data-flip-title="${slug}"]`);
  if (!source || !sourceImg) return null;
  const r = source.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return null;

  const veil = document.createElement('div');
  veil.className = 'route-veil';
  const img = document.createElement('img');
  img.className = 'route-flight';
  img.src = sourceImg.currentSrc || sourceImg.src;
  img.alt = '';
  Object.assign(img.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  let title: HTMLElement | null = null;
  let tr: DOMRect | null = null;
  if (sourceTitle) {
    tr = sourceTitle.getBoundingClientRect();
    title = sourceTitle.cloneNode(true) as HTMLElement;
    title.removeAttribute('id');
    title.className = sourceTitle.className + ' route-flight-title';
    Object.assign(title.style, { left: tr.left + 'px', top: tr.top + 'px', width: tr.width + 'px', fontSize: getComputedStyle(sourceTitle).fontSize });
  }
  document.body.append(veil, img);
  if (title) document.body.append(title);
  document.documentElement.classList.add('route-flying');
  stopScroll();

  const cleanup = () => {
    veil.remove();
    img.remove();
    title?.remove();
    document.documentElement.classList.remove('route-flying');
    document.querySelectorAll('.flight-pending').forEach((n) => n.classList.remove('flight-pending'));
    startScroll();
  };

  const anims: Animation[] = [];
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    anims.forEach((a) => a.finish());
    if (!committed) commitNow();
    cleanup();
  };
  let committed = false;
  let dest: HTMLElement | null = null;
  let destTitle: HTMLElement | null = null;
  const commitNow = () => {
    committed = true;
    commit();
    dest = document.querySelector<HTMLElement>('[data-flip-target]');
    destTitle = document.querySelector<HTMLElement>('[data-flip-title-target]');
    dest?.classList.add('flight-pending');
    destTitle?.classList.add('flight-pending');
  };
  (async () => {
    await Promise.all([
      play(veil, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: EASE.cssUi }, anims),
      play(img, [{ transform: 'scale(1)' }, { transform: 'scale(1.015)' }], { duration: 380, easing: EASE.cssUi }, anims),
    ]);
    if (done) return;
    commitNow();
    const d = (dest as HTMLElement | null)?.getBoundingClientRect();
    const legs: Promise<unknown>[] = [];
    const o = { duration: ms(DURATION.route), easing: EASE.cssCine };
    if (d)
      legs.push(
        play(img, [{ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transform: 'scale(1.015)' }, { left: d.left + 'px', top: d.top + 'px', width: d.width + 'px', height: d.height + 'px', transform: 'scale(1)' }], o, anims),
      );
    else legs.push(play(img, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }, anims));
    const dt = (destTitle as HTMLElement | null)?.getBoundingClientRect();
    if (title && tr && dt) {
      const k = dt.width / tr.width;
      title.style.transformOrigin = '0 0';
      legs.push(play(title, [{ transform: 'none' }, { transform: `translate(${dt.left - tr.left}px, ${dt.top - tr.top}px) scale(${k})` }], o, anims));
    } else if (title) legs.push(play(title, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }, anims));
    legs.push(play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: ms(DURATION.route) * 0.55, easing: EASE.cssUi }, anims));
    await Promise.all(legs);
    if (done) return;
    (dest as HTMLElement | null)?.classList.remove('flight-pending');
    (destTitle as HTMLElement | null)?.classList.remove('flight-pending');
    await Promise.all([img, title].filter((n): n is HTMLElement => !!n).map((n) => play(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 }, anims)));
    if (!done) {
      done = true;
      cleanup();
    }
  })();
  return { finish, cleanup };
}

function veilSwap(commit: () => void): Flight {
  const veil = document.createElement('div');
  veil.className = 'route-veil';
  document.body.append(veil);
  const anims: Animation[] = [];
  let done = false,
    committed = false;
  const cleanup = () => veil.remove();
  const finish = () => {
    if (done) return;
    done = true;
    anims.forEach((a) => a.finish());
    if (!committed) commit();
    cleanup();
  };
  (async () => {
    await play(veil, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE.cssUi }, anims);
    if (done) return;
    committed = true;
    commit();
    await play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: EASE.cssUi }, anims);
    if (!done) {
      done = true;
      cleanup();
    }
  })();
  return { finish, cleanup };
}

export function RouterProvider({ children, initialPath = '/' }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState(() => normalizePath(initialPath));
  const flight = useRef<Flight | null>(null);

  const land = useCallback(() => {
    const f = flight.current;
    flight.current = null;
    f?.finish();
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (location.hash) window.setTimeout(() => scrollToTarget(location.hash, true), 60);
    const onPop = (e: PopStateEvent) => {
      land();
      const next = normalizePath(location.pathname);
      const y = typeof e.state?.y === 'number' ? e.state.y : 0;
      const apply = () => {
        flushSync(() => setPath(next));
        if (location.hash && !e.state?.y) scrollToTarget(location.hash, true);
        else scrollToY(y);
      };
      if (prefersReducedMotion()) apply();
      else flight.current = veilSwap(apply);
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) land();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onShow);
      land();
    };
  }, [land]);

  const navigate = useCallback(
    (to: string) => {
      const url = new URL(to, location.origin);
      const next = normalizePath(url.pathname);
      const dest = next + url.search + url.hash;
      // a second click while a flight is running lands it immediately
      if (flight.current) land();
      if (next === normalizePath(location.pathname)) {
        if (location.pathname + location.search + location.hash !== dest) history.pushState({}, '', dest);
        if (url.hash) scrollToTarget(url.hash);
        else scrollToTop();
        return;
      }
      saveScroll();
      const commit = () => {
        history.pushState({ y: 0 }, '', dest);
        flushSync(() => setPath(next));
        scrollToTop();
        if (url.hash) requestAnimationFrame(() => scrollToTarget(url.hash, true));
        focusMain();
      };
      const slug = next.match(/^\/work\/([a-z0-9-]+)$/)?.[1];
      if (prefersReducedMotion()) return commit();
      // every project visit plays its title slate behind a veil swap
      const seen = false;
      if (slug && seen) {
        const f = flyToCase(slug, commit);
        if (f) {
          flight.current = f;
          return;
        }
      }
      flight.current = veilSwap(commit);
    },
    [land],
  );

  return <Ctx.Provider value={{ path, navigate }}>{children}</Ctx.Provider>;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const external = /^(https?:|mailto:)/.test(to);
  if (external) {
    const ext = to.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a href={to} {...ext} {...rest} onClick={onClick}>
        {children}
      </a>
    );
  }
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || rest.target === '_blank' || rest.download) return;
    event.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} {...rest} onClick={handle}>
      {children}
    </a>
  );
}
