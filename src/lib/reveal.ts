import { useEffect, type RefObject } from 'react';
import { gsap, prefersReducedMotion } from './smooth';

// Content is visible by default; motion only animates FROM an offset after it approaches the viewport.
export function useReveals(scope: RefObject<HTMLElement | null>, hero = false) {
  useEffect(() => {
    const root = scope.current;
    if (!root || prefersReducedMotion()) return;

    const context = gsap.context(() => {}, root);
    const animateReveal = (el: HTMLElement) => {
      context.add(() => gsap.from(el, {
        x: el.classList.contains('strip') ? -60 : 0,
        rotate: el.classList.contains('strip') ? -0.6 : 0,
        y: el.classList.contains('strip') ? 0 : 28,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'transform',
      }));
    };

    if (hero) {
      context.add(() => {
        const lines = root.querySelectorAll('[data-hero-line] > span');
        const tl = gsap.timeline({ delay: 0.1 });
        if (lines.length) tl.from(lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08 });
        const fades = root.querySelectorAll('[data-hero-fade]');
        if (fades.length) tl.from(fades, {
          autoAlpha: 0,
          y: 16,
          filter: 'blur(6px)',
          duration: 0.9,
          ease: 'expo.out',
          stagger: 0.09,
          clearProps: 'filter',
        }, lines.length ? '-=0.8' : 0.35);
      });
    }

    const revealItems = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
      .filter((el) => !el.closest('.hero'));
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer?.unobserve(entry.target);
          animateReveal(entry.target as HTMLElement);
        }
      }, { rootMargin: '0px 0px -8% 0px' });
      revealItems.forEach((el) => observer?.observe(el));
    } else {
      revealItems.forEach(animateReveal);
    }

    const rail = root.querySelector<HTMLElement>('[data-rail]');
    const fill = rail?.querySelector<HTMLElement>('.rail-fill');
    if (rail && fill) {
      context.add(() => gsap.fromTo(fill, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: rail, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 },
      }));
    }

    return () => {
      observer?.disconnect();
      context.revert();
    };
  }, [scope, hero]);
}
