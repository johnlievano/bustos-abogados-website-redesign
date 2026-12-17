// código nuevo edizon
import type { CSSProperties, ReactNode } from 'react';
import { getTranslation, translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import type { Asset } from '@/lib/cms';
import { CmsImage } from '@/components/cms-image';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowRight, ArrowUpRight, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import { HeroServices, type HeroCarouselLiveConfig } from '@/components/hero-services';
import { SectionEyebrow } from '@/components/site';
import { renderCmsIcon, type HeroCarouselItem } from '@/lib/cms-typography-and-elements';

export type HomeHeroProps = {
  language?: Language;
  anchor?: string;
  blockId?: string;
  blockStyle?: CSSProperties;
  customHeading?: string;
  customEyebrow?: string;
  customIntro?: string;
  customLinks?: ReactNode;
  customImage?: Asset;
  preview?: boolean;
  carouselEnabled?: boolean;
  carouselItems?: HeroCarouselItem[];
  carouselSpeedMs?: number;
  carouselColor?: string;
  carouselConfig?: HeroCarouselLiveConfig;
  assets?: Record<string, Asset>;
  principles?: { label: string; icon?: string }[];
  photoCaption?: { eyebrow?: string; title?: string; subtitle?: string };
  imageStyle?: CSSProperties;
  elementsLayer?: ReactNode;
};

export async function HomeHero({
  language,
  anchor,
  blockId,
  blockStyle,
  customHeading,
  customEyebrow,
  customIntro,
  customLinks,
  customImage,
  preview,
  carouselEnabled = true,
  carouselItems,
  carouselSpeedMs,
  carouselColor,
  carouselConfig,
  assets,
  principles,
  photoCaption,
  imageStyle,
  elementsLayer,
}: HomeHeroProps = {}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;
  const defaultFullTitle = `${t("Sus ideas tienen valor.")} ${t("Nosotros ayudamos")} ${t("a protegerlo.")}`;
  const hasCustomHeading = Boolean(
    customHeading && customHeading.trim() && customHeading.trim() !== defaultFullTitle.trim(),
  );
  const showPhotoCaption = Boolean(photoCaption && (photoCaption.eyebrow || photoCaption.title || photoCaption.subtitle));

  return (
    <section
      id={anchor}
      className="hero"
      aria-labelledby="hero-title"
      data-cms-block-id={blockId}
      data-cms-block-type={blockId ? 'hero' : undefined}
      style={blockStyle}
    >
      <div className="hero-content">
        {/* código nuevo edizon: libera el fondo del panel izquierdo si la sección completa tiene un color o imagen personalizada */}
        <div
          className="hero-copy"
          style={blockStyle?.backgroundColor || blockStyle?.backgroundImage ? { background: 'transparent' } : undefined}
        >
          <SectionEyebrow>{customEyebrow || t("Firma de propiedad intelectual")}</SectionEyebrow>
          <h1 id="hero-title">
            {hasCustomHeading ? (
              customHeading
            ) : (
              <>
                <span className="hero-line"><span>{t("Sus ideas tienen valor.")}</span></span>{' '}
                <span className="hero-line"><em>{t("Nosotros ayudamos")}</em></span>{' '}
                <span className="hero-line"><span>{t("a protegerlo.")}</span></span>
              </>
            )}
          </h1>
          {carouselEnabled !== false && (
            <HeroServices
              blockId={blockId}
              items={carouselItems}
              speedMs={carouselSpeedMs}
              color={carouselColor}
              assets={assets}
              {...carouselConfig}
            />
          )}
          <p className="hero-description">{customIntro || t("Protegemos marcas, ideas y obras en Colombia y EE. UU.")}</p>
          <div className="hero-actions">
            {customLinks ?? (
              <>
                <Link href="/areas-de-practica" className="button button-gold">{t("Ver todas las áreas")} <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link href="/contacto" className="hero-secondary">{t("Hablemos de su caso")} <ArrowRight size={18} aria-hidden="true" /></Link>
              </>
            )}
          </div>
          <ul className="hero-principles" aria-label={t("Enfoque de la firma")}>
            {principles?.length ? (
              principles.map((item, idx) => (
                <li key={idx}>
                  {renderCmsIcon(item.icon || 'shield', 16)}
                  {item.label}
                </li>
              ))
            ) : (
              <>
                <li><Target size={16} aria-hidden="true" />{t("Estrategia")}</li>
                <li><ShieldCheck size={16} aria-hidden="true" />{t("Protección")}</li>
                <li><TrendingUp size={16} aria-hidden="true" />{t("Crecimiento")}</li>
              </>
            )}
          </ul>
        </div>
        {/* código nuevo edizon: desacopla el cuadro de la foto (.hero-photo) y los textos superpuestos (.hero-photo-caption) para sacarlos libremente de la imagen */}
        <div className="hero-photo-col">
          <div
            className="hero-photo"
            style={imageStyle ? { width: imageStyle.width, height: imageStyle.height } : undefined}
          >
            {customImage ? (
              <>
                <CmsImage
                  item={customImage}
                  priority={!preview}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: imageStyle?.objectFit ?? 'cover',
                    objectPosition: imageStyle?.objectPosition ?? 'center',
                  }}
                />
                <div className="hero-photo-shade" />
              </>
            ) : (
              <>
                <picture>
                  <source media="(max-width: 600px)" srcSet="/images/henry-portrait-750.webp 750w, /images/henry-portrait-960.webp 960w, /images/henry-portrait-1402.webp 1402w" sizes="100vw" />
                  <Image
                    src="/images/henry-portrait-1402.webp"
                    alt={t("Henry Bustos, socio fundador de Bustos Abogados")}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    unoptimized
                    style={imageStyle ? { objectFit: imageStyle.objectFit, objectPosition: imageStyle.objectPosition } : undefined}
                  />
                </picture>
                <div className="hero-photo-shade" />
              </>
            )}
          </div>
          {customImage ? (
            showPhotoCaption && (
              <div className="hero-photo-caption">
                {photoCaption?.eyebrow && <span>{photoCaption.eyebrow}</span>}
                {photoCaption?.title && <strong>{photoCaption.title}</strong>}
                {photoCaption?.subtitle && <small>{photoCaption.subtitle}</small>}
              </div>
            )
          ) : (
            <div className="hero-photo-caption">
              <span>{photoCaption?.eyebrow || t("PERSONAS DETRÁS DE CADA ESTRATEGIA")}</span>
              <strong>{photoCaption?.title || 'Henry Bustos'}</strong>
              <small>{photoCaption?.subtitle || t("Socio fundador")}</small>
            </div>
          )}
        </div>
      </div>
      {elementsLayer}
    </section>
  );
}
