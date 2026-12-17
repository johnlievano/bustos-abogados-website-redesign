'use client';
import { useTranslation } from '@/components/language-provider';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { practices } from '@/lib/content';
// código nuevo edizon
import { LocalizedLink as Link } from '@/components/language-provider';
import type { Asset } from '@/lib/cms';
import {
  CMS_FONT_FAMILIES,
  safeHref,
  type CarouselSlide,
  type FontFamilyKey,
  type HeroCarouselItem,
} from '@/lib/cms-typography-and-elements';
import { CmsCarouselEngine } from '@/components/cms-universal-carousel-block';

const DEFAULT_ROTATION_DURATION = 4500;

export type HeroCarouselLiveConfig = {
  blockId?: string;
  carouselEnabled?: boolean;
  styleMode?: 'ticker' | 'ticker-pill' | 'cards' | 'images' | 'split' | 'marquee' | 'coverflow';
  items?: HeroCarouselItem[];
  speedMs?: number;
  color?: string;
  bgColor?: string;
  fontSize?: number;
  fontFamily?: FontFamilyKey;
  autoplay?: boolean;
  draggable?: boolean;
  pauseOnHover?: boolean;
  loop?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  showPause?: boolean;
  transition?: 'vertical' | 'slide' | 'fade' | 'scale';
  slidesPerView?: number;
};

// código nuevo edizon
export function HeroServices({
  blockId,
  items,
  speedMs,
  color,
  bgColor,
  fontSize,
  fontFamily,
  styleMode = 'ticker',
  autoplay = true,
  draggable = true,
  pauseOnHover = true,
  loop = true,
  showArrows = false,
  showDots = false,
  showPause = true,
  transition = 'vertical',
  slidesPerView = 1,
  assets = {},
}: HeroCarouselLiveConfig & { assets?: Record<string, Asset> } = {}) {
  const { t } = useTranslation();
  const [live, setLive] = useState<HeroCarouselLiveConfig | null>(null);

  useEffect(() => {
    function onLiveHeroCarousel(event: Event) {
      const detail = (event as CustomEvent<HeroCarouselLiveConfig>).detail;
      if (!detail) return;
      if (blockId && detail.blockId && detail.blockId !== blockId) return;
      setLive(detail);
    }
    window.addEventListener('cms-live-hero-carousel', onLiveHeroCarousel);
    return () => window.removeEventListener('cms-live-hero-carousel', onLiveHeroCarousel);
  }, [blockId]);

  const effectiveEnabled = live?.carouselEnabled ?? true;
  const effectiveStyle = live?.styleMode ?? styleMode;
  const effectiveItems = live?.items !== undefined ? live.items : items;
  const effectiveSpeed = live?.speedMs ?? speedMs;
  const effectiveColor = live?.color ?? color;
  const effectiveBg = live?.bgColor ?? bgColor;
  const effectiveFontSize = live?.fontSize ?? fontSize;
  const effectiveFontFamily = live?.fontFamily ?? fontFamily;
  const effectiveAutoplay = live?.autoplay ?? autoplay;
  const effectiveDraggable = live?.draggable ?? draggable;
  const effectivePauseOnHover = live?.pauseOnHover ?? pauseOnHover;
  const effectiveLoop = live?.loop ?? loop;
  const effectiveArrows = live?.showArrows ?? showArrows;
  const effectiveDots = live?.showDots ?? showDots;
  const effectiveShowPause = live?.showPause ?? showPause;
  const effectiveTransition = live?.transition ?? transition;
  const effectivePerView = live?.slidesPerView ?? slidesPerView;

  const entries = effectiveItems?.length
    ? effectiveItems.map((entry, idx) => ({
        key: `${idx}-${entry.label}`,
        label: entry.label,
        href: safeHref(entry.href),
        subtitle: entry.subtitle,
        text: entry.text,
        badge: entry.badge,
        icon: entry.icon,
        buttonLabel: entry.buttonLabel,
      }))
    : practices.map(({ slug, title }) => ({
        key: slug,
        label: t(title),
        href: undefined as string | undefined,
        subtitle: undefined as string | undefined,
        text: undefined as string | undefined,
        badge: undefined as string | undefined,
        icon: undefined as string | undefined,
        buttonLabel: undefined as string | undefined,
      }));

  const rotationDuration = typeof effectiveSpeed === 'number' && effectiveSpeed >= 1000 && effectiveSpeed <= 20000
    ? effectiveSpeed
    : DEFAULT_ROTATION_DURATION;
  const totalEntries = entries.length;

  const [rotation, setRotation] = useState({ current: 0, previous: -1 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragStart = useRef<number | null>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const progressAnimation = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    if (effectiveStyle !== 'ticker' && effectiveStyle !== 'ticker-pill') return;
    if (!effectiveAutoplay || paused || (effectivePauseOnHover && hovered) || totalEntries <= 1) {
      progressAnimation.current?.pause();
      return;
    }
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
          current: effectiveLoop ? (current + 1) % totalEntries : Math.min(totalEntries - 1, current + 1),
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
  }, [effectiveStyle, effectiveAutoplay, paused, effectivePauseOnHover, hovered, rotationDuration, totalEntries, effectiveLoop]);

  if (!effectiveEnabled) return null;

  // Modos ricos en el Hero (tarjetas, imágenes, split, cinta continua marquee, escaparate coverflow)
  if (effectiveStyle !== 'ticker' && effectiveStyle !== 'ticker-pill') {
    const richSlides: CarouselSlide[] = entries.map((entry) => ({
      title: entry.label,
      subtitle: entry.subtitle,
      text: entry.text,
      badge: entry.badge,
      icon: entry.icon,
      buttonLabel: entry.buttonLabel || (entry.href ? 'Explorar' : undefined),
      buttonHref: entry.href,
      cardBg: effectiveBg || 'rgba(255, 255, 255, 0.08)',
      cardText: effectiveColor || '#ffffff',
    }));
    const engineMode = effectiveStyle;
    const engineTransition = engineMode === 'marquee'
      ? 'marquee'
      : effectiveTransition === 'vertical'
        ? 'slide'
        : effectiveTransition;
    return (
      <div className="hero-rich-carousel" data-cms-carousel-target="hero" style={{ marginBlock: '14px' }}>
        <CmsCarouselEngine
          blockId={blockId}
          elementId="__hero_carousel__"
          styleMode={engineMode}
          slides={richSlides}
          assets={assets}
          assetPrefix="carouselItems"
          embedded
          config={{
            style: engineMode as 'cards' | 'images' | 'split' | 'marquee' | 'coverflow',
            slidesPerView: effectivePerView,
            autoplay: effectiveAutoplay,
            draggable: effectiveDraggable,
            pauseOnHover: effectivePauseOnHover,
            loop: effectiveLoop,
            showArrows: effectiveArrows,
            showDots: effectiveDots,
            showPause: effectiveShowPause,
            transition: engineTransition,
            intervalMs: rotationDuration,
            heightPx: effectiveStyle === 'images' ? 240 : 180,
            titleSizePx: effectiveFontSize,
            fontFamily: effectiveFontFamily,
          }}
        />
      </div>
    );
  }

  const activeCurrent = rotation.current % Math.max(1, totalEntries);
  const goPrev = () =>
    setRotation(({ current }) => ({
      previous: current,
      current: current <= 0 ? (effectiveLoop ? totalEntries - 1 : 0) : current - 1,
    }));
  const goNext = () =>
    setRotation(({ current }) => ({
      previous: current,
      current: current >= totalEntries - 1 ? (effectiveLoop ? 0 : current) : current + 1,
    }));

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!effectiveDraggable || totalEntries <= 1) return;
    if ((e.target as Element)?.closest('a, button')) return;
    dragStart.current = e.clientX;
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (dx <= -32) goNext();
    else if (dx >= 32) goPrev();
  };

  const fontStack = effectiveFontFamily && Object.hasOwn(CMS_FONT_FAMILIES, effectiveFontFamily)
    ? CMS_FONT_FAMILIES[effectiveFontFamily]
    : undefined;
  const wrapperStyle: CSSProperties = {
    ...(effectiveColor ? { color: effectiveColor } : {}),
    ...(effectiveBg ? { backgroundColor: effectiveBg } : {}),
    ...(effectiveFontSize ? { fontSize: `${effectiveFontSize}px` } : {}),
    ...(fontStack ? { fontFamily: fontStack } : {}),
  };

  return (
    <div
      className={`hero-services${effectiveStyle === 'ticker-pill' ? ' is-pill-style' : ''}`}
      data-cms-carousel-target="hero"
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        dragStart.current = null;
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div className="hero-service-window" aria-live="off">
        {entries.map((entry, index) => (
          <span
            key={entry.key}
            className="hero-service"
            data-current={index === activeCurrent}
            data-entering={rotation.previous !== -1 && index === activeCurrent}
            data-leaving={index === rotation.previous}
            aria-hidden={index !== activeCurrent}
          >
            {entry.href ? (
              <Link href={entry.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                {entry.label}
              </Link>
            ) : (
              entry.label
            )}
          </span>
        ))}
      </div>
      {totalEntries > 1 && effectiveArrows && (
        <div className="hero-service-arrows">
          <button type="button" className="hero-service-nav" aria-label={t('Anterior')} onClick={goPrev}>
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <button type="button" className="hero-service-nav" aria-label={t('Siguiente')} onClick={goNext}>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
      {totalEntries > 1 && effectiveShowPause && (
        <button
          type="button"
          className="hero-service-toggle"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? t("Reanudar rotación de servicios") : t("Pausar rotación de servicios")}
        >
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          <span className="hero-service-progress" aria-hidden="true"><span ref={progress} /></span>
        </button>
      )}
    </div>
  );
}
