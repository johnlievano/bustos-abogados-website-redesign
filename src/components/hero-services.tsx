'use client';
import { useTranslation } from '@/components/language-provider';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { practices } from '@/lib/content';

const rotationDuration = 4500;

export function HeroServices() {
  const { t } = useTranslation();

  const [rotation, setRotation] = useState({ current: 0, previous: -1 });
  const [paused, setPaused] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);
  const progressAnimation = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    if (paused) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;

    function startProgress() {
      progressAnimation.current?.cancel();
      progressAnimation.current = progress.current?.animate?.(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: rotationDuration, fill: 'forwards' },
      );
    }

    function synchronize() {
      window.clearInterval(timer);
      if (reducedMotion.matches || document.hidden) {
        progressAnimation.current?.pause();
        return;
      }
      startProgress();
      timer = window.setInterval(() => {
        setRotation(({ current }) => ({
          previous: current,
          current: (current + 1) % practices.length,
        }));
        startProgress();
      }, rotationDuration);
    }

    synchronize();
    reducedMotion.addEventListener('change', synchronize);
    document.addEventListener('visibilitychange', synchronize);
    return () => {
      window.clearInterval(timer);
      progressAnimation.current?.pause();
      reducedMotion.removeEventListener('change', synchronize);
      document.removeEventListener('visibilitychange', synchronize);
    };
  }, [paused]);

  return (
    <div className="hero-services">
      <div className="hero-service-window" aria-live="off">
        {practices.map(({ slug, title }, index) => (
          <span key={slug} className="hero-service"
            data-current={index === rotation.current}
            data-entering={rotation.previous !== -1 && index === rotation.current}
            data-leaving={index === rotation.previous}
            aria-hidden={index !== rotation.current}>
            {t(title)}
          </span>
        ))}
      </div>
      <button type="button" className="hero-service-toggle" onClick={() => setPaused(value => !value)}
        aria-label={paused ? t("Reanudar rotación de servicios") : t("Pausar rotación de servicios")}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        <span className="hero-service-progress" aria-hidden="true"><span ref={progress} /></span>
      </button>
    </div>
  );
}
