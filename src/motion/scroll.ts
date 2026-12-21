// Native scrolling only: no smooth-scroll library, no scroll hijacking.

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const navOffset = () => {
  const nav = document.querySelector<HTMLElement>('.site-nav');
  return nav ? nav.getBoundingClientRect().height + 12 : 16;
};

export const scrollToTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
export const scrollToY = (y: number) => window.scrollTo({ top: y, left: 0, behavior: 'instant' });

export function scrollToTarget(target: string | HTMLElement, immediate = false) {
  let el: HTMLElement | null = null;
  try {
    el = typeof target === 'string' ? document.getElementById(decodeURIComponent(target.replace(/^#/, ''))) : target;
  } catch {
    return;
  }
  if (!el) return;
  const y = Math.max(0, window.scrollY + el.getBoundingClientRect().top - (el.id === 'main' ? 0 : navOffset()));
  window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? 'instant' : 'smooth' });
}

export const stopScroll = () => document.documentElement.classList.add('scroll-locked');
export const startScroll = () => document.documentElement.classList.remove('scroll-locked');
