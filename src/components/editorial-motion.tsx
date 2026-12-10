'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function EditorialMotion() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const content = document.querySelector('#contenido main');
    const transition = content?.animate?.([{ opacity: 0.78 }, { opacity: 1 }], {
      duration: 220,
      easing: 'ease-out',
    });
    return () => transition?.cancel();
  }, [pathname]);

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('editorial-entered');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -6% 0px' });

    const targets = document.querySelectorAll(
      '.mask-title, .editorial-home .services-section .practice-card'
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const track = document.querySelector<HTMLOListElement>('.process-grid');
    const nodes = Array.from(track?.querySelectorAll<HTMLElement>('.process-number') ?? []);
    if (!track || nodes.length < 2) return;

    const compact = window.matchMedia('(max-width: 700px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function update() {
      frame = 0;
      if (!track) return;

      const vertical = compact.matches;
      const bounds = track.getBoundingClientRect();
      const points = nodes.map(node => {
        const rect = node.getBoundingClientRect();
        return vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2;
      });
      const start = points[0];
      const length = points[points.length - 1] - start;
      const readingLine = window.innerHeight * (vertical ? .66 : .82);
      const elapsed = readingLine - (vertical ? start : bounds.top);
      const duration = vertical ? length : window.innerHeight * .5;
      const progress = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));
      track.style.setProperty('--process-offset', `${start - (vertical ? bounds.top : bounds.left)}px`);
      track.style.setProperty('--process-length', `${length}px`);
      track.style.setProperty('--process-progress', String(progress));
      nodes.forEach((node, index) => {
        node.toggleAttribute('data-reached', reducedMotion.matches || (elapsed >= 0 && points[index] - start <= length * progress + .5));
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedMotion.addEventListener('change', schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
