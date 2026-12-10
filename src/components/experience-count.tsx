'use client';

import { useEffect, useRef, useState } from 'react';

export function ExperienceCount() {
  const element = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(10);

  useEffect(() => {
    if (!element.current || !window.IntersectionObserver) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let current = 1;
      setValue(current);
      timer = window.setInterval(() => {
        current = motion.matches ? 10 : current + 1;
        setValue(current);
        if (current === 10) window.clearInterval(timer);
      }, 240);
    }, { threshold: 0.45 });

    observer.observe(element.current);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return <span aria-hidden="true" ref={element} className="firm-count">{value}</span>;
}
