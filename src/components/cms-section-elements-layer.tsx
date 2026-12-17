/*
Por qué te di este código: renderiza los elementos adicionales (carruseles, listas personalizables, imágenes, textos, botones, tarjetas, formas, iconos, insignias, videos, separadores y espacios) dentro de cualquier sección del sitio y los actualiza al instante en vista previa.
Qué lógica usé: mantiene el arreglo de elementos en estado reactivo sincronizado con eventos en vivo del editor (cms-live-elements), resuelve tanto imágenes guardadas como imágenes recién elegidas (liveMedia) y clasifica los elementos en flujo o posición libre estilo Canva.
Por qué este enfoque: resuelve que cualquier elemento o lista creado en el editor se vea de inmediato en la vista previa sin esperar a guardar ni recargar la página, manteniendo intacto el sitio cuando no hay elementos añadidos.
Qué hace paso a paso: recibe elementos e imágenes iniciales desde el servidor, escucha cambios en vivo desde el puente del editor, renderiza las zonas superior/lateral/inferior/libre y pinta cada tipo de elemento incluido el constructor completo de listas.
*/
'use client';

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { Asset } from '@/lib/cms';
import {
  buildElementGradientAndBoxStyle,
  buildFrameClipStyle,
  buildPolygonClipPath,
  buildTextEffectStyle,
  CMS_FONT_FAMILIES,
  renderCmsIcon,
  safeHref,
  type BlockElement,
} from '@/lib/cms-typography-and-elements';
import { CmsImage } from '@/components/cms-image';
import { CmsCarouselEngine } from '@/components/cms-universal-carousel-block';
// código nuevo edizon
import { responsiveFontSizeCss } from '@/components/cms-block-edits-applier';

export type LiveElementsEventDetail = {
  blockId: string;
  elements: BlockElement[];
  liveMedia?: Record<string, string>;
};

// Qué hace: extrae el identificador seguro de un video de YouTube si se ingresa una URL válida.
// Para qué: incrustar reproductores de YouTube sin riesgos cuando el usuario añade un elemento Video.
// Pasos: parsea la URL HTTPS y comprueba formatos watch, embed, shorts o youtu.be.
// Cómo cambiarla: agrega otro proveedor confiable si más adelante se soporta Vimeo u otro servicio.
function extractYoutubeId(raw?: string): string | undefined {
  if (!raw?.startsWith('https://')) return undefined;
  const parsed = URL.parse(raw);
  if (!parsed || parsed.username || parsed.password || parsed.port) return undefined;
  const [, route, segment] = parsed.pathname.split('/');
  let id: string | null | undefined;
  if (parsed.hostname === 'youtu.be') id = route;
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(parsed.hostname)) {
    id = route === 'watch' ? parsed.searchParams.get('v') : ['embed', 'shorts'].includes(route) ? segment : undefined;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

// Qué hace: resuelve un Asset guardado o una URL temporal en base64 para vista previa instantánea.
// Para qué: mostrar de inmediato imágenes nuevas en elementos o carruseles antes de guardar en la base de datos.
// Pasos: busca primero en assets del servidor; si no existe y hay imageId en liveMedia, construye un Asset temporal.
// Cómo cambiarla: agrega parámetros de tamaño por defecto si incorporas proporciones fijas nuevas.
function resolveLiveAsset(
  assets: Record<string, Asset>,
  liveMedia: Record<string, string>,
  key: string,
  imageId?: string,
  alt?: string,
  fallbackUrl?: string,
): Asset | undefined {
  const stored = assets[key];
  if (stored) return stored;
  if (imageId && liveMedia[imageId]) {
    return { id: imageId, url: liveMedia[imageId], alt: alt ?? '' };
  }
  // código nuevo edizon
  if (fallbackUrl && (/^\/(?!\/)/.test(fallbackUrl) || /^https?:\/\//i.test(fallbackUrl))) {
    return { id: key, url: fallbackUrl, alt: alt ?? '' };
  }
  return undefined;
}

// Qué hace: convierte un elemento individual del CMS en su nodo visual estilo Canva.
// Para qué: renderizar de forma uniforme los 12 tipos de elementos (incluidas listas flexibles) en flujo o posición libre.
// Pasos: arma los estilos compartidos de caja/tipografía/animación y devuelve el marcado según el tipo.
// Cómo cambiarla: añade un nuevo bloque condicional si incorporas otro tipo de elemento en el esquema.
function ElementNode({
  el,
  index,
  blockId,
  assets,
  liveMedia,
}: {
  el: BlockElement;
  index: number;
  blockId: string;
  assets: Record<string, Asset>;
  liveMedia: Record<string, string>;
}) {
  const isFree = el.placement === 'free';
  const boxDecor = buildElementGradientAndBoxStyle(el);
  const defaultWidth = el.type === 'carousel' || el.type === 'divider' || el.type === 'list' ? 100 : undefined;

  const boxStyle = {
    ...(isFree
      ? {
          position: 'absolute',
          left: `${el.xPct ?? 8}%`,
          top: `${el.yPct ?? 12}%`,
          zIndex: el.zIndex ?? 12,
          '--cms-free-left': `${el.xPct ?? 8}%`,
          '--cms-free-top': `${el.yPct ?? 12}%`,
        }
      : { position: 'relative', zIndex: el.zIndex ?? 2 }),
    ...(el.widthPct ? { width: `${el.widthPct}%` } : defaultWidth ? { width: `${defaultWidth}%` } : {}),
    ...(el.widthPx ? { width: `${el.widthPx}px` } : {}),
    maxWidth: '100%',
    boxSizing: 'border-box',
    ...(el.heightPx && el.type !== 'carousel' && el.type !== 'list' ? { height: `${el.heightPx}px` } : {}),
    ...(el.align ? { textAlign: el.align } : {}),
    ...boxDecor,
  } as CSSProperties;

  const animClass = el.animation && el.animation !== 'none' ? ` cms-anim-${el.animation}` : '';
  const commonAttrs = {
    'data-cms-element-id': el.id,
    'data-cms-element-type': el.type,
    'data-cms-element-placement': el.placement,
    'data-cms-element-locked': el.locked ? 'true' : undefined,
    className: `cms-element-item cms-element-${el.type}${isFree ? ' cms-element-free' : ''}${animClass}`,
    style: boxStyle,
  };

  if (el.type === 'carousel') {
    const slides = el.carousel?.slides ?? [{ title: 'Nueva diapositiva', text: 'Edita las diapositivas en Elementos.' }];
    const mergedAssets: Record<string, Asset> = { ...assets };
    slides.forEach((slide, sIdx) => {
      const k = `block:${blockId}:elements.${index}.carousel.slides.${sIdx}.imageId`;
      if (!mergedAssets[k] && slide.imageId && liveMedia[slide.imageId]) {
        mergedAssets[k] = { id: slide.imageId, url: liveMedia[slide.imageId], alt: slide.title ?? '' };
      }
    });
    return (
      <div {...commonAttrs}>
        <CmsCarouselEngine
          blockId={blockId}
          elementId={el.id}
          styleMode={el.carousel?.style ?? 'cards'}
          slides={slides}
          config={el.carousel}
          assets={mergedAssets}
          assetPrefix={`elements.${index}.carousel.slides`}
          embedded
        />
      </div>
    );
  }

  if (el.type === 'list') {
    const cfg = el.listConfig ?? {};
    const listStyle = cfg.style ?? 'icons';
    const layout = cfg.layout ?? 'vertical';
    const items = cfg.items?.length ? cfg.items : [{ text: 'Primer elemento de lista' }];
    const iconSize = cfg.iconSize ?? 18;
    const iconShape = cfg.iconShape ?? 'rounded';
    const fontStack = cfg.fontFamily && Object.hasOwn(CMS_FONT_FAMILIES, cfg.fontFamily)
      ? CMS_FONT_FAMILIES[cfg.fontFamily]
      : undefined;

    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          fontFamily: fontStack,
          color: cfg.textColor || el.color || 'inherit',
        }}
      >
        <ul
          className={`cms-list-element cms-list-style-${listStyle} cms-list-layout-${layout}${
            cfg.dividers ? ' cms-list-dividers' : ''
          }`}
          style={{
            gap: `${cfg.gapPx ?? 12}px`,
            fontSize: cfg.fontSize ? responsiveFontSizeCss(cfg.fontSize) : undefined,
            textAlign: cfg.align,
          }}
        >
          {items.map((item, itemIdx) => {
            const linkHref = safeHref(item.href);
            const resolvedIcon = listStyle === 'checks'
              ? 'circle-check'
              : item.icon || (listStyle === 'icons' || listStyle === 'timeline' ? 'check' : undefined);

            const markerNode = listStyle === 'numbered' ? (
              <span
                className={`cms-list-marker cms-list-shape-${iconShape}`}
                style={{
                  backgroundColor: cfg.iconBg || 'rgba(201, 147, 84, 0.16)',
                  color: item.iconColor || cfg.iconColor || '#690e13',
                }}
              >
                {String(itemIdx + 1).padStart(2, '0')}
              </span>
            ) : listStyle === 'bullets' ? (
              <span
                className="cms-list-dot"
                style={{ backgroundColor: item.iconColor || cfg.iconColor || '#c99354' }}
                aria-hidden="true"
              />
            ) : resolvedIcon ? (
              <span
                className={`cms-list-marker cms-list-shape-${iconShape}`}
                style={{
                  backgroundColor: iconShape !== 'none' ? (cfg.iconBg || 'rgba(201, 147, 84, 0.16)') : undefined,
                  color: item.iconColor || cfg.iconColor || '#690e13',
                }}
              >
                {renderCmsIcon(resolvedIcon, iconSize)}
              </span>
            ) : null;

            const itemStyle: CSSProperties = {
              backgroundColor: cfg.itemBg || undefined,
              borderColor: cfg.itemBorderColor || undefined,
              borderRadius: cfg.itemRadius !== undefined ? `${cfg.itemRadius}px` : undefined,
              color: item.textColor || undefined,
            };

            const inner = (
              <>
                {markerNode}
                <div className="cms-list-item-copy">
                  <div className="cms-list-item-head">
                    <strong>{item.text}</strong>
                    {item.badge && <span className="cms-list-item-badge">{item.badge}</span>}
                  </div>
                  {item.description && <p className="cms-list-item-desc">{item.description}</p>}
                </div>
              </>
            );

            return (
              <li key={item.id ?? itemIdx} className="cms-list-item" style={itemStyle}>
                {linkHref ? (
                  <a href={linkHref} className="cms-list-item-link">
                    {inner}
                  </a>
                ) : (
                  <div className="cms-list-item-row">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (el.type === 'image') {
    const asset = resolveLiveAsset(
      assets,
      liveMedia,
      `block:${blockId}:elements.${index}.imageId`,
      el.imageId,
      el.alt,
      el.imageUrl,
    );
    if (!asset) {
      return (
        <div {...commonAttrs}>
          <div className="cms-element-placeholder">Imagen pendiente — elige una en Archivos</div>
        </div>
      );
    }
    const zoomScale = typeof el.imageZoom === 'number' && el.imageZoom > 100 ? el.imageZoom / 100 : 1;
    const imgStyle: CSSProperties = {
      width: '100%',
      height: el.heightPx ? '100%' : 'auto',
      objectFit: el.imageFit ?? 'cover',
      objectPosition: el.imagePosition || 'center',
      transform: zoomScale > 1 ? `scale(${zoomScale})` : undefined,
      borderRadius: el.borderRadius !== undefined ? `${el.borderRadius}px` : undefined,
      display: 'block',
    };
    const imgEl = <CmsImage item={{ ...asset, alt: el.alt || asset.alt || '' }} style={imgStyle} />;
    const url = safeHref(el.href);
    return (
      <div {...commonAttrs} style={{ ...boxStyle, overflow: 'hidden' }}>
        {url ? (
          <a href={url} target={el.openInNewTab ? '_blank' : undefined} rel={el.openInNewTab ? 'noopener noreferrer' : undefined}>
            {imgEl}
          </a>
        ) : imgEl}
      </div>
    );
  }

  if (el.type === 'frame') {
    const asset = resolveLiveAsset(
      assets,
      liveMedia,
      `block:${blockId}:elements.${index}.imageId`,
      el.imageId,
      el.alt,
      el.imageUrl,
    );
    const frameDecor = buildFrameClipStyle(el.frameKind);
    const zoomScale = typeof el.imageZoom === 'number' && el.imageZoom > 100 ? el.imageZoom / 100 : 1;
    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          ...frameDecor,
          width: el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : '240px',
          height: el.heightPx ? `${el.heightPx}px` : '240px',
          backgroundColor: asset ? (frameDecor.backgroundColor || 'transparent') : '#efe7dc',
        }}
      >
        {asset ? (
          <CmsImage
            item={{ ...asset, alt: el.alt || asset.alt || '' }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: el.imageFit ?? 'cover',
              objectPosition: el.imagePosition || 'center',
              transform: zoomScale > 1 ? `scale(${zoomScale})` : undefined,
              display: 'block',
            }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#690e13', fontSize: '12px', fontWeight: 600, padding: '12px', textAlign: 'center' }}>
            Marco de foto — clic en Reemplazar
          </div>
        )}
      </div>
    );
  }

  if (el.type === 'button') {
    const url = safeHref(el.href) ?? '#';
    const variant = el.buttonVariant ?? 'solid';
    const bg = el.bgColor || 'var(--cms-btn-bg, #690e13)';
    const fg = el.color || 'var(--cms-btn-color, #ffffff)';
    const btnStyle: CSSProperties = {
      backgroundColor: variant === 'solid' ? bg : variant === 'glass' ? 'rgba(255,255,255,0.16)' : 'transparent',
      backgroundImage: boxDecor.backgroundImage,
      color: variant === 'outline' || variant === 'ghost' ? (el.color || bg) : fg,
      border: variant === 'outline'
        ? `1.5px solid ${el.borderColor || bg}`
        : variant === 'glass'
          ? '1px solid rgba(255,255,255,0.35)'
          : el.borderColor
            ? `1px solid ${el.borderColor}`
            : undefined,
      backdropFilter: variant === 'glass' ? 'blur(10px)' : undefined,
      fontSize: el.fontSize ? responsiveFontSizeCss(el.fontSize) : undefined,
      fontFamily: el.fontFamily ? CMS_FONT_FAMILIES[el.fontFamily] : undefined,
      fontWeight: el.fontWeight || '600',
      fontStyle: el.fontStyle,
      textTransform: el.textTransform,
      letterSpacing: el.letterSpacing !== undefined ? `${el.letterSpacing}px` : undefined,
      borderRadius: el.borderRadius !== undefined ? `${el.borderRadius}px` : '999px',
    };
    const iconNode = el.icon ? renderCmsIcon(el.icon, Math.min(22, (el.fontSize ?? 15) + 2)) : null;
    return (
      <div {...commonAttrs} style={{ ...boxStyle, backgroundImage: undefined, border: undefined }}>
        <a
          href={url}
          className="cms-element-button"
          style={btnStyle}
          target={el.openInNewTab ? '_blank' : undefined}
          rel={el.openInNewTab ? 'noopener noreferrer' : undefined}
        >
          {el.iconPosition !== 'right' && iconNode}
          <span>{el.text || 'Botón'}</span>
          {el.iconPosition === 'right' && iconNode}
        </a>
      </div>
    );
  }

  if (el.type === 'badge') {
    const iconNode = el.icon ? renderCmsIcon(el.icon, Math.max(14, (el.fontSize ?? 13) + 1)) : null;
    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: el.bgColor || 'rgba(201, 147, 84, 0.2)',
          color: el.color || '#690e13',
          padding: `${el.paddingPx ?? 6}px ${Math.max(12, (el.paddingPx ?? 6) * 2)}px`,
          borderRadius: el.borderRadius !== undefined ? `${el.borderRadius}px` : '999px',
          fontSize: el.fontSize ? responsiveFontSizeCss(el.fontSize) : '12px',
          fontFamily: el.fontFamily ? CMS_FONT_FAMILIES[el.fontFamily] : undefined,
          fontWeight: el.fontWeight || '700',
          textTransform: el.textTransform || 'uppercase',
          letterSpacing: el.letterSpacing !== undefined ? `${el.letterSpacing}px` : '0.06em',
        }}
      >
        {iconNode}
        <span>{el.text || el.badge || 'Etiqueta'}</span>
      </div>
    );
  }

  if (el.type === 'card') {
    const asset = resolveLiveAsset(
      assets,
      liveMedia,
      `block:${blockId}:elements.${index}.imageId`,
      el.imageId,
      el.alt,
    );
    const btnHref = safeHref(el.buttonHref);
    return (
      <article
        {...commonAttrs}
        className={`${commonAttrs.className} cms-element-card-box`}
        style={{
          ...boxStyle,
          backgroundColor: el.bgColor || '#ffffff',
          color: el.color || '#201915',
          borderRadius: el.borderRadius !== undefined ? `${el.borderRadius}px` : '14px',
          padding: el.paddingPx !== undefined ? `${el.paddingPx}px` : '22px',
          fontFamily: el.fontFamily ? CMS_FONT_FAMILIES[el.fontFamily] : undefined,
        }}
      >
        {asset && (
          <div style={{ marginBottom: '14px', overflow: 'hidden', borderRadius: '10px', height: el.heightPx ? `${Math.round(el.heightPx * 0.55)}px` : '180px' }}>
            <CmsImage item={{ ...asset, alt: el.alt || asset.alt || '' }} style={{ width: '100%', height: '100%', objectFit: el.imageFit ?? 'cover' }} />
          </div>
        )}
        <div style={{ display: 'grid', gap: '8px' }}>
          {(el.icon || el.badge) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {el.icon && <span style={{ color: '#c99354' }}>{renderCmsIcon(el.icon, 22)}</span>}
              {el.badge && <span className="cms-carousel-badge">{el.badge}</span>}
            </div>
          )}
          {el.title && <h3 style={{ margin: 0, fontSize: el.fontSize ? `${el.fontSize}px` : '20px' }}>{el.title}</h3>}
          {el.subtitle && <p style={{ margin: 0, fontSize: '13px', opacity: 0.75, fontWeight: 600 }}>{el.subtitle}</p>}
          {el.text && <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{el.text}</p>}
          {el.buttonLabel && btnHref && (
            <a
              href={btnHref}
              className="button"
              target={el.openInNewTab ? '_blank' : undefined}
              rel={el.openInNewTab ? 'noopener noreferrer' : undefined}
              style={{
                marginTop: '6px',
                alignSelf: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
                backgroundColor: el.buttonBg || '#690e13',
                color: el.buttonColor || '#ffffff',
              }}
            >
              {el.buttonLabel}
            </a>
          )}
        </div>
      </article>
    );
  }

  if (el.type === 'shape') {
    const kind = el.shapeKind ?? 'rect';
    const clipPath = buildPolygonClipPath(kind, el.sides);
    const radius = kind === 'circle' ? '50%' : kind === 'pill' ? '999px' : kind === 'blob' ? '44% 56% 62% 38% / 48% 42% 58% 52%' : `${el.borderRadius ?? 16}px`;
    const isRing = kind === 'ring';
    const isLine = kind === 'line';
    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          width: el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : isLine ? '260px' : '180px',
          height: isLine ? `${el.dividerThickness ?? el.heightPx ?? 4}px` : (el.heightPx ? `${el.heightPx}px` : '180px'),
          borderRadius: isLine ? '999px' : radius,
          ...(clipPath ? { clipPath, borderRadius: 0 } : {}),
          backgroundColor: isRing ? 'transparent' : (el.bgColor || '#c99354'),
          backgroundImage: isRing ? undefined : boxDecor.backgroundImage,
          border: isRing ? `${el.borderWidth ?? 4}px ${el.borderStyle ?? 'solid'} ${el.borderColor || el.bgColor || '#c99354'}` : boxStyle.border,
        }}
        aria-hidden="true"
      />
    );
  }

  if (el.type === 'table') {
    const tbl = el.tableConfig ?? {
      headers: ['Servicio', 'Alcance', 'Tiempo estimado'],
      rows: [
        ['Registro de marca', 'Nacional + seguimiento', '4 a 6 meses'],
        ['Oposición y defensa', 'Estudio jurídico', '2 a 4 semanas'],
      ],
    };
    const headerBg = tbl.headerBg || '#201915';
    const headerColor = tbl.headerColor || '#ffffff';
    const stripeBg = tbl.stripeBg || '#fbf8f3';
    return (
      <div
        {...commonAttrs}
        className={`${commonAttrs.className} cms-element-table-wrap`}
        style={{
          ...boxStyle,
          width: el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : '100%',
          borderRadius: `${tbl.borderRadius ?? el.borderRadius ?? 12}px`,
          border: `1px solid ${tbl.borderColor || 'rgba(32,25,21,0.16)'}`,
        }}
      >
        <table className="cms-element-table">
          <thead>
            <tr>
              {tbl.headers.map((h, hIdx) => (
                <th key={hIdx} style={{ backgroundColor: headerBg, color: headerColor }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tbl.rows.map((row, rIdx) => (
              <tr key={rIdx} style={{ backgroundColor: rIdx % 2 === 1 ? stripeBg : '#ffffff', color: el.color || '#201915' }}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx} style={{ borderColor: tbl.borderColor || 'rgba(32,25,21,0.12)' }}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (el.type === 'chart') {
    const cfg = el.chartConfig ?? {
      chartType: 'bar' as const,
      title: 'Indicadores clave',
      showValues: true,
      items: [
        { label: 'Marcas', value: 84, color: '#690e13' },
        { label: 'Patentes', value: 52, color: '#c99354' },
        { label: 'Litigios', value: 68, color: '#201915' },
      ],
    };
    const items = cfg.items?.length ? cfg.items : [{ label: 'Dato', value: 50, color: '#690e13' }];
    const maxVal = Math.max(1, ...items.map((item) => Math.abs(item.value)));
    const palette = ['#690e13', '#c99354', '#201915', '#8c5e34', '#4d3a2c'];
    const total = Math.max(1, items.reduce((acc, item) => acc + Math.max(0, item.value), 0));

    return (
      <div
        {...commonAttrs}
        className={`${commonAttrs.className} cms-element-chart-card`}
        style={{
          ...boxStyle,
          backgroundColor: el.bgColor || '#ffffff',
          color: el.color || '#201915',
          width: el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : '100%',
        }}
      >
        {cfg.title && <h4 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 700 }}>{cfg.title}</h4>}
        {cfg.chartType === 'kpi' && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(4, items.length)}, minmax(0, 1fr))`, gap: '12px' }}>
            {items.map((item, idx) => (
              <div key={idx} style={{ padding: '12px', borderRadius: '10px', background: '#fbf8f3', border: '1px solid rgba(32,25,21,0.1)' }}>
                <div style={{ fontSize: '26px', fontWeight: 800, color: item.color || palette[idx % palette.length] }}>{item.value}</div>
                <div style={{ fontSize: '12px', opacity: 0.78 }}>{item.label}</div>
              </div>
            ))}
          </div>
        )}
        {cfg.chartType === 'horizontal-bar' && (
          <div style={{ display: 'grid', gap: '10px' }}>
            {items.map((item, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  <span>{item.label}</span>
                  {cfg.showValues !== false && <span>{item.value}</span>}
                </div>
                <div style={{ height: '10px', borderRadius: '999px', background: '#efe7dc', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, (Math.max(0, item.value) / maxVal) * 100)}%`, height: '100%', backgroundColor: item.color || palette[idx % palette.length], borderRadius: '999px' }} />
                </div>
              </div>
            ))}
          </div>
        )}
        {cfg.chartType === 'bar' && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', height: '160px', paddingTop: '16px' }}>
            {items.map((item, idx) => {
              const hPct = Math.max(8, Math.round((Math.max(0, item.value) / maxVal) * 100));
              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: '6px' }}>
                  {cfg.showValues !== false && <span style={{ fontSize: '11px', fontWeight: 700 }}>{item.value}</span>}
                  <div style={{ width: '100%', maxWidth: '46px', height: `${hPct}%`, borderRadius: '8px 8px 2px 2px', backgroundColor: item.color || palette[idx % palette.length] }} />
                  <span style={{ fontSize: '11px', textAlign: 'center', opacity: 0.8 }}>{item.label}</span>
                </div>
              );
            })}
          </div>
        )}
        {cfg.chartType === 'line' && (
          <svg viewBox="0 0 320 130" style={{ width: '100%', height: '150px' }} aria-label={cfg.title || 'Gráfica de líneas'}>
            <polyline
              fill="none"
              stroke={cfg.accentColor || '#690e13'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={items.map((item, idx) => {
                const x = items.length === 1 ? 160 : 24 + (idx * 272) / (items.length - 1);
                const y = 104 - (Math.max(0, item.value) / maxVal) * 80;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              }).join(' ')}
            />
            {items.map((item, idx) => {
              const x = items.length === 1 ? 160 : 24 + (idx * 272) / (items.length - 1);
              const y = 104 - (Math.max(0, item.value) / maxVal) * 80;
              return (
                <g key={idx}>
                  <circle cx={x} cy={y} r="4.5" fill={item.color || '#c99354'} stroke="#ffffff" strokeWidth="1.5" />
                  <text x={x} y="122" fontSize="10" textAnchor="middle" fill="currentColor">{item.label}</text>
                </g>
              );
            })}
          </svg>
        )}
        {cfg.chartType === 'donut' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '18px' }}>
            <svg viewBox="0 0 120 120" style={{ width: '124px', height: '124px' }}>
              {items.reduce<{ offset: number; nodes: ReactNode[] }>((acc, item, idx) => {
                const ratio = Math.max(0, item.value) / total;
                const circ = 2 * Math.PI * 42;
                const dash = ratio * circ;
                acc.nodes.push(
                  <circle
                    key={idx}
                    cx="60"
                    cy="60"
                    r="42"
                    fill="transparent"
                    stroke={item.color || palette[idx % palette.length]}
                    strokeWidth="18"
                    strokeDasharray={`${dash.toFixed(2)} ${(circ - dash).toFixed(2)}`}
                    strokeDashoffset={(-acc.offset).toFixed(2)}
                    transform="rotate(-90 60 60)"
                  />,
                );
                acc.offset += dash;
                return acc;
              }, { offset: 0, nodes: [] }).nodes}
            </svg>
            <div style={{ display: 'grid', gap: '6px', fontSize: '12px' }}>
              {items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: item.color || palette[idx % palette.length] }} />
                  <strong>{item.label}:</strong> <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (el.type === 'form') {
    const fCfg = el.formConfig ?? {
      title: 'Solicitar asesoría',
      submitLabel: 'Enviar consulta',
      buttonBg: '#690e13',
      buttonColor: '#ffffff',
      fields: [
        { id: 'name', label: 'Nombre completo', type: 'text' as const, placeholder: 'Tu nombre', required: true },
        { id: 'email', label: 'Correo electrónico', type: 'email' as const, placeholder: 'correo@empresa.com', required: true },
        { id: 'message', label: 'Cuéntanos tu caso', type: 'textarea' as const, placeholder: 'Resumen breve...', required: true },
      ],
    };
    return (
      <div
        {...commonAttrs}
        className={`${commonAttrs.className} cms-element-form-card`}
        style={{
          ...boxStyle,
          backgroundColor: el.bgColor || '#ffffff',
          color: el.color || '#201915',
          width: el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : '100%',
        }}
      >
        {fCfg.title && <h4 style={{ margin: '0 0 14px', fontSize: '18px', fontWeight: 700 }}>{fCfg.title}</h4>}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (fCfg.whatsappNumber) {
              const digits = fCfg.whatsappNumber.replace(/\D/g, '');
              if (digits) window.open(`https://wa.me/${digits}?text=${encodeURIComponent(`Consulta desde ${fCfg.title || 'sitio web'}`)}`, '_blank', 'noopener');
            }
          }}
          style={{ display: 'grid', gap: '12px' }}
        >
          {fCfg.fields.map((field) => (
            <label key={field.id} style={{ display: 'grid', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
              <span>{field.label}{field.required ? ' *' : ''}</span>
              {field.type === 'textarea' ? (
                <textarea rows={3} placeholder={field.placeholder} required={field.required} />
              ) : field.type === 'select' ? (
                <select required={field.required}>
                  {(field.options ?? ['Opción 1', 'Opción 2']).map((opt, idx) => (
                    <option key={idx} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input type={field.type} placeholder={field.placeholder} required={field.required} />
              )}
            </label>
          ))}
          <button
            type="submit"
            className="cms-element-button"
            style={{
              backgroundColor: fCfg.buttonBg || '#690e13',
              color: fCfg.buttonColor || '#ffffff',
              borderRadius: '999px',
              cursor: 'pointer',
            }}
          >
            {fCfg.submitLabel || 'Enviar consulta'}
          </button>
        </form>
      </div>
    );
  }

  if (el.type === 'divider') {
    return (
      <div {...commonAttrs} style={{ ...boxStyle, paddingBlock: '8px' }}>
        <hr
          style={{
            margin: 0,
            border: 0,
            height: `${el.dividerThickness ?? 2}px`,
            backgroundColor: el.bgColor || el.color || '#c99354',
            opacity: typeof el.opacity === 'number' ? el.opacity / 100 : 0.75,
            borderRadius: '999px',
          }}
        />
      </div>
    );
  }

  if (el.type === 'spacer') {
    return <div {...commonAttrs} style={{ ...boxStyle, height: `${el.heightPx ?? 48}px`, width: '100%' }} aria-hidden="true" />;
  }

  if (el.type === 'video') {
    const ytId = extractYoutubeId(el.videoUrl);
    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          overflow: 'hidden',
          borderRadius: `${el.borderRadius ?? 12}px`,
          height: el.heightPx ? `${el.heightPx}px` : '320px',
          backgroundColor: '#16110e',
        }}
      >
        {ytId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}`}
            title={el.alt || 'Video incrustado'}
            loading="lazy"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
            style={{ width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <div className="cms-element-placeholder" style={{ height: '100%' }}>
            Agrega un enlace válido de YouTube en el inspector
          </div>
        )}
      </div>
    );
  }

  if (el.type === 'icon') {
    const iconSize = el.fontSize ?? 32;
    return (
      <div
        {...commonAttrs}
        style={{
          ...boxStyle,
          color: el.color || 'var(--cms-block-accent, #c99354)',
          backgroundColor: el.bgColor || 'transparent',
          padding: el.bgColor ? `${el.paddingPx ?? 12}px` : undefined,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        {renderCmsIcon(el.icon || 'shield', iconSize)}
        {el.text && (
          <span style={{ fontSize: `${Math.max(14, Math.round(iconSize * 0.55))}px`, fontWeight: el.fontWeight || '600' }}>
            {el.text}
          </span>
        )}
      </div>
    );
  }

  const effectStyle = buildTextEffectStyle(el.textEffect, el.textEffectColor);
  return (
    <div
      {...commonAttrs}
      style={{
        ...boxStyle,
        color: el.color || 'inherit',
        backgroundColor: el.bgColor || undefined,
        padding: el.paddingPx !== undefined ? `${el.paddingPx}px` : el.bgColor ? '14px 18px' : undefined,
        fontSize: el.fontSize ? responsiveFontSizeCss(el.fontSize) : undefined,
        fontFamily: el.fontFamily ? CMS_FONT_FAMILIES[el.fontFamily] : undefined,
        fontWeight: el.fontWeight || undefined,
        fontStyle: el.fontStyle,
        textTransform: el.textTransform,
        letterSpacing: el.letterSpacing !== undefined ? `${el.letterSpacing}px` : undefined,
        lineHeight: el.lineHeight,
        textDecoration: el.textDecoration,
        ...effectStyle,
        whiteSpace: 'pre-line',
      }}
    >
      {el.text || ''}
    </div>
  );
}

// Qué hace: envuelve una sección de la landing e inyecta los elementos configurados y actualizados en vivo.
// Para qué: que cualquier elemento o lista agregado desde el CMS aparezca al instante en vista previa y en el sitio publicado.
// Pasos: mantiene liveElements sincronizados con cms-live-elements, separa por placement y renderiza dentro del contenedor de la sección.
// Cómo cambiarla: ajusta las clases CSS cms-elements-split si quieres cambiar proporciones de columnas laterales.
export function CmsSectionElementsLayer({
  blockId,
  elements,
  assets,
  children,
}: {
  blockId: string;
  elements?: BlockElement[];
  assets: Record<string, Asset>;
  children: ReactNode;
}) {
  const [liveElements, setLiveElements] = useState<BlockElement[] | null>(null);
  const [liveMedia, setLiveMedia] = useState<Record<string, string>>({});

  useEffect(() => {
    setLiveElements(null);
  }, [elements]);

  useEffect(() => {
    function onLiveElements(event: Event) {
      const detail = (event as CustomEvent<LiveElementsEventDetail>).detail;
      if (!detail || detail.blockId !== blockId) return;
      setLiveElements(Array.isArray(detail.elements) ? detail.elements : []);
      if (detail.liveMedia) {
        setLiveMedia((prev) => ({ ...prev, ...detail.liveMedia }));
      }
    }
    window.addEventListener('cms-live-elements', onLiveElements);
    return () => window.removeEventListener('cms-live-elements', onLiveElements);
  }, [blockId]);

  const activeElements = useMemo(() => liveElements ?? elements ?? [], [liveElements, elements]);

  const indexed = activeElements.map((el, index) => ({ el, index }));
  const top = indexed.filter(({ el }) => el.placement === 'flow-top');
  const left = indexed.filter(({ el }) => el.placement === 'flow-left');
  const right = indexed.filter(({ el }) => el.placement === 'flow-right');
  const bottom = indexed.filter(({ el }) => el.placement === 'flow-bottom');
  const free = indexed.filter(({ el }) => el.placement === 'free');

  return (
    <div className="cms-section-with-elements" data-cms-elements-host={blockId} style={{ position: 'relative' }}>
      {top.length > 0 && (
        <div className="container cms-elements-flow cms-elements-top">
          {top.map(({ el, index }) => (
            <ElementNode key={el.id} el={el} index={index} blockId={blockId} assets={assets} liveMedia={liveMedia} />
          ))}
        </div>
      )}

      {left.length > 0 || right.length > 0 ? (
        <div className="cms-elements-split">
          {left.length > 0 && (
            <div className="cms-elements-side">
              {left.map(({ el, index }) => (
                <ElementNode key={el.id} el={el} index={index} blockId={blockId} assets={assets} liveMedia={liveMedia} />
              ))}
            </div>
          )}
          <div className="cms-elements-main">{children}</div>
          {right.length > 0 && (
            <div className="cms-elements-side">
              {right.map(({ el, index }) => (
                <ElementNode key={el.id} el={el} index={index} blockId={blockId} assets={assets} liveMedia={liveMedia} />
              ))}
            </div>
          )}
        </div>
      ) : (
        children
      )}

      {bottom.length > 0 && (
        <div className="container cms-elements-flow cms-elements-bottom">
          {bottom.map(({ el, index }) => (
            <ElementNode key={el.id} el={el} index={index} blockId={blockId} assets={assets} liveMedia={liveMedia} />
          ))}
        </div>
      )}

      {free.map(({ el, index }) => (
        <ElementNode key={el.id} el={el} index={index} blockId={blockId} assets={assets} liveMedia={liveMedia} />
      ))}
    </div>
  );
}
