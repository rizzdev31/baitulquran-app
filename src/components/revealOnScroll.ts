'use client';

let observer: IntersectionObserver | undefined;
let landingObserver: IntersectionObserver | undefined;

export function revealLandingOnScroll(element: HTMLElement | null) {
  if (!element || !('IntersectionObserver' in window)) return;

  landingObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('landing-enter');
      } else {
        entry.target.classList.remove('landing-enter');
      }
    }
  }, { rootMargin: '0px 0px -40px 0px' });

  element.classList.add('landing-reveal');
  landingObserver.observe(element);
  return () => {
    landingObserver?.unobserve(element);
    element.classList.remove('landing-reveal', 'landing-enter');
  };
}

export function revealOnScroll(element: HTMLElement | null) {
  if (!element || !('IntersectionObserver' in window)) return;

  observer ??= new IntersectionObserver((entries, currentObserver) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      currentObserver.unobserve(entry.target);
      if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        entry.target.classList.add('scroll-enter');
      }
    }
  });

  observer.observe(element);
  return () => observer?.unobserve(element);
}
