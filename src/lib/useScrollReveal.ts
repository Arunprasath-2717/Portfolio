import { useEffect, type RefObject } from 'react';

export function useScrollReveal(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const targets = root.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    root.classList.add('e-motion-ready');
    targets.forEach((target, index) => {
      target.style.setProperty('--e-reveal-delay', `${Math.min(index % 5, 4) * 45}ms`);
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      root.classList.remove('e-motion-ready');
      targets.forEach((target) => {
        target.classList.remove('is-revealed');
        target.style.removeProperty('--e-reveal-delay');
      });
    };
  }, [scope]);
}
