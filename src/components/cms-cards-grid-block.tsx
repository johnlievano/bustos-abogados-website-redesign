/*
Por qué te di este código: renderiza el bloque personalizable de Tarjetas (Cards) con distribución en cuadrícula, horizontal o destacada.
Qué lógica usé: aplica estilos configurables de columnas, espacio entre tarjetas, bordes, colores e imagen por tarjeta usando CmsImage y el catálogo de iconos Lucide.
Por qué este enfoque: permite al cliente armar grillas de servicios, beneficios o fichas informativas exactamente como las distribuya en el editor sin tocar código.
Qué hace paso a paso: recibe los ajustes de diseño y lista de tarjetas, arma las variables CSS de la cuadrícula y renderiza cada tarjeta con su imagen, icono, etiqueta, texto y botón.
*/

import type { CSSProperties } from 'react';
import type { Asset } from '@/lib/cms';
import { renderCmsIcon, safeHref, type CardItem } from '@/lib/cms-typography-and-elements';
import { CmsImage, cmsCardImageSizes } from '@/components/cms-image';
import { SectionEyebrow } from '@/components/site';
import { ArrowUpRight } from 'lucide-react';

export type CardsGridBlockProps = {
  blockId: string;
  anchor?: string;
  variant: string;
  sectionStyle?: CSSProperties;
  heading?: string;
  eyebrow?: string;
  intro?: string;
  columns?: number;
  shadow?: 'none' | 'soft' | 'strong';
  contentAlign?: 'left' | 'center' | 'right';
  imageLayout?: 'top' | 'left' | 'right' | 'background';
  cardBg?: string;
  cardText?: string;
  cardBorder?: string;
  cardRadius?: number;
  gapPx?: number;
  items: CardItem[];
  assets: Record<string, Asset>;
};

// Qué hace: renderiza una sección completa de tarjetas configurables con columnas e imágenes.
// Para qué: ofrecer un constructor de cards flexible en cualquier página del sitio web.
// Pasos: prepara los estilos de grilla (1 a 4 columnas o fila horizontal) y pinta cada tarjeta con sus botones.
// Cómo cambiarla: agrega nuevas variantes en data-variant y su correspondiente regla CSS en globals.css.
export function CmsCardsGridBlock({
  blockId,
  anchor,
  variant,
  sectionStyle,
  heading,
  eyebrow,
  intro,
  columns = 3,
  shadow,
  contentAlign = 'left',
  imageLayout = 'top',
  cardBg,
  cardText,
  cardBorder,
  cardRadius,
  gapPx = 24,
  items,
  assets,
}: CardsGridBlockProps) {
  const cols = Math.min(4, Math.max(1, columns));
  const gridStyle: CSSProperties & Record<string, string> = {
    '--cms-cards-cols': String(cols),
    gap: `${Math.min(48, Math.max(8, gapPx))}px`,
  };
  const cardShadow = shadow === 'none'
    ? 'none'
    : shadow === 'strong'
      ? '0 20px 44px rgba(24, 18, 14, 0.2)'
      : shadow === 'soft'
        ? '0 10px 26px rgba(24, 18, 14, 0.08)'
        : undefined;

  return (
    <section
      id={anchor}
      className="section cms-cards-section"
      data-variant={variant}
      data-cms-block-id={blockId}
      data-cms-block-type="cards-grid"
      style={sectionStyle}
    >
      <div className="container">
        {(eyebrow || heading || intro) && (
          <div className="section-heading">
            <div>
              {eyebrow && <SectionEyebrow>{eyebrow}</SectionEyebrow>}
              {heading && <h2>{heading}</h2>}
            </div>
            {intro && <p>{intro}</p>}
          </div>
        )}

        <div className={`cms-cards-grid cms-cards-${variant} cms-cards-media-${imageLayout}`} style={gridStyle}>
          {items.map((item, idx) => {
            const asset = assets[`block:${blockId}:items.${idx}.imageId`];
            const link = safeHref(item.buttonHref);
            return (
              <article
                key={idx}
                className="cms-custom-card"
                style={{
                  backgroundColor: item.cardBg || cardBg || undefined,
                  color: item.cardText || cardText || undefined,
                  borderColor: item.borderColor || cardBorder || undefined,
                  borderRadius: cardRadius !== undefined ? `${cardRadius}px` : undefined,
                  boxShadow: cardShadow,
                  textAlign: contentAlign,
                }}
              >
                {asset && (
                  <div
                    className="cms-custom-card-media"
                    style={{ height: `${item.imageHeightPx ?? 210}px` }}
                  >
                    <CmsImage
                      item={asset}
                      sizes={cmsCardImageSizes}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: item.imageFit === 'contain' ? 'contain' : 'cover',
                      }}
                    />
                  </div>
                )}
                <div className="cms-custom-card-body">
                  {(item.icon || item.badge) && (
                    <div className="cms-custom-card-top">
                      {item.icon && (
                        <span className="cms-custom-card-icon">
                          {renderCmsIcon(item.icon, 22)}
                        </span>
                      )}
                      {item.badge && <span className="cms-custom-card-badge">{item.badge}</span>}
                    </div>
                  )}
                  <h3>{item.title}</h3>
                  {item.subtitle && <p className="cms-custom-card-subtitle">{item.subtitle}</p>}
                  {item.text && <p className="cms-custom-card-text">{item.text}</p>}
                  {item.buttonLabel && link && (
                    <a
                      href={link}
                      className="button cms-custom-card-btn"
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                      style={{
                        backgroundColor: item.buttonBg || 'var(--cms-btn-bg, #690e13)',
                        color: item.buttonColor || 'var(--cms-btn-color, #ffffff)',
                        alignSelf: contentAlign === 'center' ? 'center' : contentAlign === 'right' ? 'flex-end' : 'flex-start',
                      }}
                    >
                      {item.buttonLabel} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
