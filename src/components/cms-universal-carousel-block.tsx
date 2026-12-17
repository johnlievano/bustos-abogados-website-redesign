/*
Por qué te di este código: implementa el motor universal de carrusel para toda la landing (secciones independientes, Hero y carruseles incrustados en cualquier bloque estilo Canva).
Qué lógica usé: separa CmsCarouselEngine como componente reactivo reutilizable con soporte para 7 estilos visuales, deslizamiento real con mouse/dedo, transiciones (slide, fade, scale, vertical, marquee), autoplay pausable, indicadores configurables y actualización instantánea vía eventos del estudio.
Por qué este enfoque: permite colocar cualquier tipo de carrusel en cualquier lugar de cualquier página sin librerías pesadas y ver cada cambio al instante en el editor.
Qué hace paso a paso: escucha cambios en vivo del editor, adapta las columnas visibles según pantalla (escritorio o móvil), controla temporizador/arrastre/navegación y renderiza cada diapositiva según el estilo elegido.
*/
'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import type { Asset } from '@/lib/cms';
import {
  CMS_FONT_FAMILIES,
  renderCmsIcon,
  safeHref,
  type CarouselConfig,
  type CarouselSlide,
  type FontFamilyKey,
} from '@/lib/cms-typography-and-elements';
import { CmsImage } from '@/components/cms-image';
import { SectionEyebrow } from '@/components/site';

export type CarouselLiveDetail = {
  blockId: string;
  elementId?: string;
  variant?: string;
  heading?: string;
  eyebrow?: string;
  intro?: string;
  config?: CarouselConfig;
};

export type CarouselEngineProps = {
  blockId?: string;
  elementId?: string;
  styleMode?: string;
  slides: CarouselSlide[];
  config?: CarouselConfig;
  assets?: Record<string, Asset>;
  assetPrefix?: string;
  embedded?: boolean;
};

export type CarouselBlockProps = {
  blockId: string;
  anchor?: string;
  variant: string;
  sectionStyle?: CSSProperties;
  heading?: string;
  eyebrow?: string;
  intro?: string;
  config?: CarouselConfig;
  slides: CarouselSlide[];
  assets: Record<string, Asset>;
};

const SHADOW_MAP: Record<'none' | 'soft' | 'strong', string> = {
  none: 'none',
  soft: '0 10px 26px rgba(24, 18, 14, 0.08)',
  strong: '0 22px 48px rgba(24, 18, 14, 0.22)',
};

// Qué hace: renderiza una diapositiva individual adaptándola al estilo visual elegido.
// Para qué: mantener un único punto de renderizado para tarjetas, imágenes a sangre, split, testimonios o coverflow.
// Pasos: resuelve su imagen y estilos de botón/tarjeta y construye el layout según variant e imageLayout.
// Cómo cambiarla: agrega un nuevo layout visual de tarjeta si incorporas más estilos en el contrato.
function CarouselSlideCard({
  slide,
  asset,
  mode,
  imageLayout,
  contentAlign,
  heightPx,
  borderRadius,
  shadowCss,
  overlayOpacity,
  titleSizePx,
  textSizePx,
  fontStack,
}: {
  slide: CarouselSlide;
  asset?: Asset;
  mode: string;
  imageLayout: 'top' | 'left' | 'right' | 'background';
  contentAlign: 'left' | 'center' | 'right';
  heightPx: number;
  borderRadius: number;
  shadowCss: string;
  overlayOpacity: number;
  titleSizePx?: number;
  textSizePx?: number;
  fontStack?: string;
}) {
  const link = safeHref(slide.buttonHref);
  const effectiveLayout = mode === 'split' ? 'left' : mode === 'images' ? 'background' : imageLayout;
  const isBg = effectiveLayout === 'background' && Boolean(asset);
  const isHorizontal = effectiveLayout === 'left' || effectiveLayout === 'right';
  const overlayHex = slide.overlayColor || '#16110e';
  const btnVariant = slide.buttonVariant ?? 'solid';

  const cardStyle: CSSProperties = {
    backgroundColor: slide.cardBg || undefined,
    color: slide.cardText || (isBg ? '#ffffff' : undefined),
    borderColor: slide.borderColor || undefined,
    borderRadius: `${borderRadius}px`,
    boxShadow: shadowCss,
    textAlign: contentAlign,
    fontFamily: fontStack,
  };

  const buttonStyle: CSSProperties =
    btnVariant === 'outline'
      ? {
          backgroundColor: 'transparent',
          color: slide.buttonBg || 'var(--cms-btn-bg, #690e13)',
          border: `1.5px solid ${slide.buttonBg || 'var(--cms-btn-bg, #690e13)'}`,
        }
      : btnVariant === 'ghost'
        ? {
            backgroundColor: 'rgba(201, 147, 84, 0.14)',
            color: slide.buttonColor || slide.buttonBg || '#690e13',
          }
        : {
            backgroundColor: slide.buttonBg || 'var(--cms-btn-bg, #690e13)',
            color: slide.buttonColor || 'var(--cms-btn-color, #ffffff)',
          };

  const mediaNode = asset ? (
    <div
      className={mode === 'testimonials' ? 'cms-carousel-avatar' : 'cms-carousel-media'}
      style={
        mode === 'testimonials'
          ? undefined
          : isBg
            ? undefined
            : { height: `${heightPx}px` }
      }
    >
      <CmsImage
        item={asset}
        style={{
          width: '100%',
          height: '100%',
          objectFit: slide.imageFit === 'contain' ? 'contain' : 'cover',
          objectPosition: slide.imagePosition || 'center',
        }}
      />
    </div>
  ) : null;

  const alignItems = contentAlign === 'center' ? 'center' : contentAlign === 'right' ? 'flex-end' : 'flex-start';

  const bodyNode = (slide.icon || slide.badge || slide.rating || slide.title || slide.subtitle || slide.text || (slide.buttonLabel && link)) ? (
    <div className="cms-carousel-body" style={{ alignItems }}>
      {(slide.icon || slide.badge) && (
        <div className="cms-carousel-meta-row">
          {slide.icon && (
            <span className="cms-carousel-icon" style={{ color: slide.accentColor || 'var(--cms-block-accent, #c99354)' }}>
              {renderCmsIcon(slide.icon, 20)}
            </span>
          )}
          {slide.badge && (
            <span
              className="cms-carousel-badge"
              style={slide.accentColor ? { color: slide.accentColor, borderColor: slide.accentColor } : undefined}
            >
              {slide.badge}
            </span>
          )}
        </div>
      )}

      {typeof slide.rating === 'number' && slide.rating >= 1 && (
        <div className="cms-carousel-stars" aria-label={`${slide.rating} de 5 estrellas`}>
          {Array.from({ length: Math.min(5, slide.rating) }, (_, sIdx) => (
            <Star key={sIdx} size={16} fill="currentColor" aria-hidden="true" />
          ))}
        </div>
      )}

      {slide.title && (
        <h3 style={titleSizePx ? { fontSize: `${titleSizePx}px` } : undefined}>
          {slide.title}
        </h3>
      )}
      {slide.subtitle && <p className="cms-carousel-subtitle">{slide.subtitle}</p>}
      {slide.text && (
        <p className="cms-carousel-text" style={textSizePx ? { fontSize: `${textSizePx}px` } : undefined}>
          {slide.text}
        </p>
      )}
      {slide.buttonLabel && link && (
        <a
          href={link}
          className="button cms-carousel-btn"
          style={{ ...buttonStyle, alignSelf: alignItems }}
          target={slide.openInNewTab ? '_blank' : undefined}
          rel={slide.openInNewTab ? 'noopener noreferrer' : undefined}
        >
          {slide.buttonLabel}
        </a>
      )}
    </div>
  ) : null;

  if (isBg && asset) {
    return (
      <article
        className="cms-carousel-slide cms-carousel-slide-overlay"
        style={{ ...cardStyle, minHeight: `${heightPx}px` }}
      >
        <div className="cms-carousel-bg-layer">
          <CmsImage
            item={asset}
            style={{
              width: '100%',
              height: '100%',
              objectFit: slide.imageFit === 'contain' ? 'contain' : 'cover',
              objectPosition: slide.imagePosition || 'center',
            }}
          />
          <div
            className="cms-carousel-bg-scrim"
            style={{ backgroundColor: overlayHex, opacity: Math.min(0.9, Math.max(0, overlayOpacity / 100)) }}
          />
        </div>
        <div className="cms-carousel-overlay-content">{bodyNode}</div>
      </article>
    );
  }

  return (
    <article
      className={`cms-carousel-slide${isHorizontal ? ` cms-carousel-slide-split cms-carousel-split-${effectiveLayout}` : ''}${
        mode === 'testimonials' ? ' cms-carousel-slide-testimonial' : ''
      }`}
      style={cardStyle}
    >
      {mediaNode}
      {bodyNode}
    </article>
  );
}

// Qué hace: ejecuta la lógica interactiva completa del carrusel (auto-rotación, arrastre, flechas, indicadores, marquee y ticker).
// Para qué: funcionar de manera uniforme tanto en secciones Carrusel, en el Hero o en carruseles incrustados en elementos.
// Pasos: sincroniza overrides en vivo, detecta ancho móvil, gestiona arrastre de puntero y dibuja el modo de transición activo.
// Cómo cambiarla: agrega nuevos modos en el switch de renderizado si incorporas efectos 3D u otros indicadores.
export function CmsCarouselEngine({
  blockId,
  elementId,
  styleMode,
  slides,
  config,
  assets = {},
  assetPrefix = 'slides',
  embedded = false,
}: CarouselEngineProps) {
  const [liveOverride, setLiveOverride] = useState<{ variant?: string; config?: CarouselConfig } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);

  const dragStartX = useRef<number | null>(null);
  const dragging = useRef(false);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const progressAnim = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!blockId) return;
    function onLiveUpdate(event: Event) {
      const detail = (event as CustomEvent<CarouselLiveDetail>).detail;
      if (!detail || detail.blockId !== blockId) return;
      if ((detail.elementId ?? undefined) !== (elementId ?? undefined)) return;
      setLiveOverride({ variant: detail.variant, config: detail.config });
    }
    window.addEventListener('cms-live-carousel-update', onLiveUpdate);
    return () => window.removeEventListener('cms-live-carousel-update', onLiveUpdate);
  }, [blockId, elementId]);

  const effectiveConfig = useMemo<CarouselConfig>(
    () => ({ ...(config ?? {}), ...(liveOverride?.config ?? {}) }),
    [config, liveOverride],
  );
  const mode = liveOverride?.variant || effectiveConfig.style || styleMode || 'cards';
  const rawSlides = effectiveConfig.slides?.length ? effectiveConfig.slides : slides;
  const safeSlides = rawSlides.length ? rawSlides : [{ title: 'Diapositiva 1', text: 'Edita este carrusel desde el estudio.' }];
  const total = safeSlides.length;

  const transition = mode === 'marquee'
    ? 'marquee'
    : mode === 'text-ticker' && !effectiveConfig.transition
      ? 'vertical'
      : effectiveConfig.transition ?? 'slide';

  const desktopPerView = transition === 'fade' || transition === 'vertical' || mode === 'text-ticker' || mode === 'split'
    ? 1
    : Math.min(5, Math.max(1, effectiveConfig.slidesPerView ?? 1));
  const perView = Math.min(
    total,
    isMobile ? Math.min(2, Math.max(1, effectiveConfig.mobileSlidesPerView ?? 1)) : desktopPerView,
  );
  const maxStart = Math.max(0, total - perView);
  const clampedIndex = Math.min(index, maxStart);

  const autoplay = effectiveConfig.autoplay !== false;
  const draggable = effectiveConfig.draggable !== false;
  const pauseOnHover = effectiveConfig.pauseOnHover !== false;
  const loop = effectiveConfig.loop !== false;
  const showArrows = effectiveConfig.showArrows !== false;
  const arrowsPosition = effectiveConfig.arrowsPosition ?? 'sides';
  const showDots = effectiveConfig.showDots !== false;
  const dotsStyle = effectiveConfig.dotsStyle ?? 'dots';
  const showPause = Boolean(effectiveConfig.showPause);
  const direction = effectiveConfig.direction ?? 'ltr';
  const intervalMs = Math.min(20000, Math.max(1000, effectiveConfig.intervalMs ?? 4500));
  const heightPx = effectiveConfig.heightPx ?? (mode === 'images' ? 400 : 280);
  const gapPx = effectiveConfig.gapPx ?? 20;
  const borderRadius = effectiveConfig.borderRadius ?? 14;
  const shadowCss = SHADOW_MAP[effectiveConfig.shadow ?? 'soft'];
  const overlayOpacity = effectiveConfig.overlayOpacity ?? 45;
  const imageLayout = effectiveConfig.imageLayout ?? 'top';
  const contentAlign = effectiveConfig.contentAlign ?? 'left';
  const fontStack = effectiveConfig.fontFamily && Object.hasOwn(CMS_FONT_FAMILIES, effectiveConfig.fontFamily)
    ? CMS_FONT_FAMILIES[effectiveConfig.fontFamily as FontFamilyKey]
    : undefined;

  const goPrev = () => {
    setIndex((prev) => {
      if (prev <= 0) return loop ? maxStart : 0;
      return prev - 1;
    });
  };
  const goNext = () => {
    setIndex((prev) => {
      if (prev >= maxStart) return loop ? 0 : maxStart;
      return prev + 1;
    });
  };

  useEffect(() => {
    if (transition === 'marquee' || !autoplay || paused || (pauseOnHover && hovered) || maxStart === 0) {
      progressAnim.current?.pause();
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const restartBar = () => {
      progressAnim.current?.cancel();
      progressAnim.current = progressRef.current?.animate?.(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: intervalMs, fill: 'forwards' },
      );
    };
    restartBar();
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev >= maxStart ? (loop ? 0 : maxStart) : prev + 1));
      restartBar();
    }, intervalMs);
    return () => {
      window.clearInterval(timer);
      progressAnim.current?.pause();
    };
  }, [transition, autoplay, paused, pauseOnHover, hovered, maxStart, intervalMs, loop]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggable || maxStart === 0 || transition === 'marquee') return;
    const targetEl = event.target instanceof Element ? event.target : null;
    if (targetEl?.closest('a, button, input, select')) return;
    dragStartX.current = event.clientX;
    dragging.current = true;
    setDragOffsetPx(0);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current || dragStartX.current === null) return;
    setDragOffsetPx(event.clientX - dragStartX.current);
  };

  const handlePointerEnd = () => {
    if (!dragging.current) return;
    const delta = dragOffsetPx;
    dragging.current = false;
    dragStartX.current = null;
    setDragOffsetPx(0);
    if (delta <= -45) goNext();
    else if (delta >= 45) goPrev();
  };

  const resolveSlideAsset = (slideIdx: number) => {
    if (!blockId) return undefined;
    return assets[`block:${blockId}:${assetPrefix}.${slideIdx}.imageId`];
  };

  const arrowCustomStyle: CSSProperties | undefined =
    effectiveConfig.arrowBg || effectiveConfig.arrowColor
      ? {
          backgroundColor: effectiveConfig.arrowBg || undefined,
          color: effectiveConfig.arrowColor || undefined,
        }
      : undefined;

  const controlsPair = maxStart > 0 && showArrows ? (
    <div className={`cms-carousel-arrows cms-carousel-arrows-${arrowsPosition}`}>
      <button type="button" className="cms-carousel-arrow" style={arrowCustomStyle} aria-label="Anterior" onClick={goPrev}>
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <button type="button" className="cms-carousel-arrow" style={arrowCustomStyle} aria-label="Siguiente" onClick={goNext}>
        <ChevronRight size={19} aria-hidden="true" />
      </button>
    </div>
  ) : null;

  // Modo especial 1: Cinta rotativa de texto (text-ticker, replicable en cualquier parte de la página)
  if (mode === 'text-ticker') {
    const activeSlide = safeSlides[clampedIndex] ?? safeSlides[0];
    const tickerLink = safeHref(activeSlide.buttonHref);
    return (
      <div
        className={`cms-carousel-ticker${embedded ? ' cms-carousel-embedded' : ''}`}
        style={{
          fontFamily: fontStack,
          textAlign: contentAlign,
          backgroundColor: activeSlide.cardBg || undefined,
          color: activeSlide.cardText || undefined,
          borderRadius: `${borderRadius}px`,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="cms-carousel-ticker-stage">
          {activeSlide.badge && <span className="cms-carousel-badge">{activeSlide.badge}</span>}
          <div
            key={clampedIndex}
            className="cms-carousel-ticker-item"
            style={{ fontSize: effectiveConfig.titleSizePx ? `${effectiveConfig.titleSizePx}px` : undefined }}
          >
            {tickerLink ? <a href={tickerLink}>{activeSlide.title || activeSlide.text}</a> : (activeSlide.title || activeSlide.text)}
          </div>
          {activeSlide.subtitle && <p className="cms-carousel-subtitle">{activeSlide.subtitle}</p>}
        </div>
        <div className="cms-carousel-ticker-bar">
          {showArrows && total > 1 && controlsPair}
          {(showPause || total > 1) && (
            <button
              type="button"
              className="hero-service-toggle cms-carousel-pause-btn"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}
            >
              {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              <span className="hero-service-progress" aria-hidden="true"><span ref={progressRef} /></span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Modo especial 2: Cinta continua infinita (marquee)
  if (transition === 'marquee') {
    const durationSec = Math.max(8, Math.round((intervalMs / 1000) * Math.max(2, total) * 0.9));
    return (
      <div
        className={`cms-carousel-marquee-wrap${pauseOnHover ? ' is-pausable' : ''}${paused ? ' is-paused' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={`cms-carousel-marquee-track${direction === 'rtl' ? ' is-rtl' : ''}`}
          style={{
            gap: `${gapPx}px`,
            animationDuration: `${durationSec}s`,
          }}
        >
          {[0, 1].map((dup) =>
            safeSlides.map((slide, sIdx) => (
              <div
                key={`${dup}-${sIdx}`}
                className="cms-carousel-marquee-item"
                style={{ width: `calc((100% / ${perView}) - ${gapPx}px)`, minWidth: '240px' }}
              >
                <CarouselSlideCard
                  slide={slide}
                  asset={resolveSlideAsset(sIdx)}
                  mode={mode}
                  imageLayout={imageLayout}
                  contentAlign={contentAlign}
                  heightPx={heightPx}
                  borderRadius={borderRadius}
                  shadowCss={shadowCss}
                  overlayOpacity={overlayOpacity}
                  titleSizePx={effectiveConfig.titleSizePx}
                  textSizePx={effectiveConfig.textSizePx}
                  fontStack={fontStack}
                />
              </div>
            )),
          )}
        </div>
        {showPause && (
          <div className="cms-carousel-footer-tools">
            <button
              type="button"
              className="cms-carousel-pause-chip"
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{paused ? 'Reanudar' : 'Pausar'}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // Modo deslizamiento / fade / scale / coverflow real
  const slideWidthPct = 100 / perView;
  const translatePct = clampedIndex * slideWidthPct;

  return (
    <div
      className={`cms-carousel-shell cms-carousel-mode-${mode}${draggable && maxStart > 0 ? ' is-draggable' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        handlePointerEnd();
      }}
    >
      {arrowsPosition === 'top-right' && controlsPair && (
        <div className="cms-carousel-top-controls">{controlsPair}</div>
      )}

      <div
        className="cms-carousel-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        {transition === 'fade' || transition === 'scale' || transition === 'vertical' ? (
          <div className="cms-carousel-stage-single">
            {safeSlides.map((slide, sIdx) => {
              const active = sIdx === clampedIndex;
              return (
                <div
                  key={sIdx}
                  className={`cms-carousel-effect-slot cms-effect-${transition}${active ? ' is-active' : ''}`}
                  aria-hidden={!active}
                >
                  <CarouselSlideCard
                    slide={slide}
                    asset={resolveSlideAsset(sIdx)}
                    mode={mode}
                    imageLayout={imageLayout}
                    contentAlign={contentAlign}
                    heightPx={heightPx}
                    borderRadius={borderRadius}
                    shadowCss={shadowCss}
                    overlayOpacity={overlayOpacity}
                    titleSizePx={effectiveConfig.titleSizePx}
                    textSizePx={effectiveConfig.textSizePx}
                    fontStack={fontStack}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="cms-carousel-sliding-track"
            style={{
              transform: `translate3d(calc(-${translatePct}% + ${dragOffsetPx}px), 0, 0)`,
              transition: dragOffsetPx !== 0 ? 'none' : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {safeSlides.map((slide, sIdx) => {
              const isCoverflowFocused = mode === 'coverflow' && sIdx === clampedIndex;
              return (
                <div
                  key={sIdx}
                  className={`cms-carousel-slide-slot${
                    mode === 'coverflow'
                      ? isCoverflowFocused
                        ? ' is-coverflow-center'
                        : ' is-coverflow-side'
                      : ''
                  }`}
                  style={{
                    flex: `0 0 ${slideWidthPct}%`,
                    paddingInline: `${Math.round(gapPx / 2)}px`,
                  }}
                >
                  <CarouselSlideCard
                    slide={slide}
                    asset={resolveSlideAsset(sIdx)}
                    mode={mode}
                    imageLayout={imageLayout}
                    contentAlign={contentAlign}
                    heightPx={heightPx}
                    borderRadius={borderRadius}
                    shadowCss={shadowCss}
                    overlayOpacity={overlayOpacity}
                    titleSizePx={effectiveConfig.titleSizePx}
                    textSizePx={effectiveConfig.textSizePx}
                    fontStack={fontStack}
                  />
                </div>
              );
            })}
          </div>
        )}

        {arrowsPosition === 'sides' && controlsPair}
      </div>

      <div className="cms-carousel-footer-bar">
        {arrowsPosition === 'bottom' && controlsPair}

        {maxStart > 0 && showDots && dotsStyle === 'numbers' && (
          <div className="cms-carousel-numbers">
            <strong>{String(clampedIndex + 1).padStart(2, '0')}</strong>
            <span>/ {String(maxStart + 1).padStart(2, '0')}</span>
          </div>
        )}

        {maxStart > 0 && showDots && dotsStyle === 'progress' && (
          <div className="cms-carousel-progress-rail" aria-hidden="true">
            <span
              style={{
                width: `${((clampedIndex + 1) / (maxStart + 1)) * 100}%`,
                backgroundColor: effectiveConfig.dotActiveColor || '#690e13',
              }}
            />
          </div>
        )}

        {maxStart > 0 && showDots && (dotsStyle === 'dots' || dotsStyle === 'bars') && (
          <div className={`cms-carousel-dots${dotsStyle === 'bars' ? ' is-bars' : ''}`} role="tablist" aria-label="Seleccionar diapositiva">
            {Array.from({ length: maxStart + 1 }, (_, dotIdx) => {
              const active = clampedIndex === dotIdx;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Ir a posición ${dotIdx + 1}`}
                  className={active ? 'is-active' : undefined}
                  style={{
                    backgroundColor: active
                      ? effectiveConfig.dotActiveColor || undefined
                      : effectiveConfig.dotColor || undefined,
                  }}
                  onClick={() => setIndex(dotIdx)}
                />
              );
            })}
          </div>
        )}

        {showPause && maxStart > 0 && (
          <button
            type="button"
            className="cms-carousel-pause-chip"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            <span className="hero-service-progress" aria-hidden="true"><span ref={progressRef} /></span>
          </button>
        )}
      </div>
    </div>
  );
}

// Qué hace: renderiza una sección completa de Carrusel universal con su encabezado y el motor interactivo.
// Para qué: insertar carruseles editables por completo en cualquier página desde el constructor por secciones.
// Pasos: escucha cambios en vivo del título/bajada/antetítulo si llegan del estudio y delega el render al CmsCarouselEngine.
// Cómo cambiarla: ajusta las clases .section-heading si deseas centrar encabezados en algún variant específico.
export function CmsUniversalCarouselBlock({
  blockId,
  anchor,
  variant,
  sectionStyle,
  heading,
  eyebrow,
  intro,
  config,
  slides,
  assets,
}: CarouselBlockProps) {
  const [liveHeader, setLiveHeader] = useState<{ heading?: string; eyebrow?: string; intro?: string; variant?: string }>({});

  useEffect(() => {
    function onLive(event: Event) {
      const detail = (event as CustomEvent<CarouselLiveDetail>).detail;
      if (!detail || detail.blockId !== blockId || detail.elementId) return;
      setLiveHeader({
        heading: detail.heading,
        eyebrow: detail.eyebrow,
        intro: detail.intro,
        variant: detail.variant,
      });
    }
    window.addEventListener('cms-live-carousel-update', onLive);
    return () => window.removeEventListener('cms-live-carousel-update', onLive);
  }, [blockId]);

  const effectiveEyebrow = liveHeader.eyebrow ?? eyebrow;
  const effectiveHeading = liveHeader.heading ?? heading;
  const effectiveIntro = liveHeader.intro ?? intro;
  const effectiveVariant = liveHeader.variant ?? variant;

  return (
    <section
      id={anchor}
      className="section cms-carousel-section"
      data-variant={effectiveVariant}
      data-cms-block-id={blockId}
      data-cms-block-type="carousel"
      data-cms-carousel-target="section"
      style={sectionStyle}
    >
      <div className="container">
        {(effectiveEyebrow || effectiveHeading || effectiveIntro) && (
          <div className="section-heading">
            <div>
              {effectiveEyebrow && <SectionEyebrow>{effectiveEyebrow}</SectionEyebrow>}
              {effectiveHeading && <h2>{effectiveHeading}</h2>}
            </div>
            {effectiveIntro && <p>{effectiveIntro}</p>}
          </div>
        )}

        <CmsCarouselEngine
          blockId={blockId}
          styleMode={effectiveVariant}
          slides={slides}
          config={config}
          assets={assets}
          assetPrefix="slides"
        />
      </div>
    </section>
  );
}
