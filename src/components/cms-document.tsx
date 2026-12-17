// código nuevo edizon
import { Fragment, Suspense, type CSSProperties, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { cmsRelated, cmsAsset, cmsDocument, cmsEnabled, cmsMetadata, cmsPath, cmsSettings, type Asset, type Block, type BlockStyle, type CmsDocument } from '@/lib/cms';
import type { Language } from '@/lib/i18n';
import { resourceArticles } from '@/lib/autoria';
import { AutoriaArticleEnd } from './autoria-end';
import { ArticlePreviewCover, ArticleBackLabel, ArticleLayout } from './article-layout';
import { pageTemplate } from './pages/templates';
import { previewLocale, translationFor as serverTranslationFor } from '@/lib/i18n-server';
import { ContactFormWithTopic } from '@/components/contact-form';
// código nuevo edizon
import { FaqAccordionItem } from '@/components/faq-accordion-item';
import { InterviewPlayer } from '@/components/interview-player';
// código nuevo edizon
import { ArticleFloatingIndex, ArticleShareBar, type ArticleTocItem } from '@/components/article-floating-index';
import { HomeHero } from '@/components/home-hero';
import { FirmPerspective } from '@/components/firm-perspective';
import { TeamProfiles } from '@/components/team-profiles';
import { FirmVideos } from '@/components/firm-videos';
import { HomeContact } from '@/components/home-contact';
import { MaskTitle } from '@/components/mask-title';
import { ArrowLink, SectionEyebrow } from '@/components/site';
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { CmsImage as Image, cmsCardImageSizes } from '@/components/cms-image';
import { CmsBlockEditsApplier } from '@/components/cms-block-edits-applier';
import { AnalyticsPage } from '@/components/cms-analytics';
import { LocalizedLink } from '@/components/language-provider';
// código nuevo edizon
import {
  buildBlockInlineStyle,
  resolveAssetUrl,
  type CardItem,
  type CarouselConfig,
  type CarouselSlide,
  type ContactFormConfig,
  type FontFamilyKey,
  type HeroCarouselItem,
  type NativeBoxOverride,
  type NativeImageOverride,
  type TextSlotStyle,
} from '@/lib/cms-typography-and-elements';
import { CmsSectionElementsLayer } from '@/components/cms-section-elements-layer';
import { CmsUniversalCarouselBlock } from '@/components/cms-universal-carousel-block';
import { CmsCardsGridBlock } from '@/components/cms-cards-grid-block';
import { HeroServices } from '@/components/hero-services';
import { SiteAnnouncementsRenderer } from '@/components/site-announcements-renderer';

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const list = (value: unknown) => Array.isArray(value) ? value.map(record) : [];
const text = (value: unknown) => typeof value === 'string' ? value : '';
const href = (value: unknown) => {
  const path = text(value);
  return /^(?:\/(?!\/)|#|https:\/\/|mailto:|tel:)/i.test(path) && !/[\s\\]/.test(path) ? path : undefined;
};
function youtubeVideo(url: string | undefined) {
  if (!url?.startsWith('https://')) return;
  const parsed = URL.parse(url);
  if (!parsed || parsed.username || parsed.password || parsed.port) return;
  const [, route, segment] = parsed.pathname.split('/');
  let id: string | null | undefined;
  if (parsed.hostname === 'youtu.be') id = route;
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(parsed.hostname)) {
    id = route === 'watch' ? parsed.searchParams.get('v') : ['embed', 'shorts'].includes(route) ? segment : undefined;
  }
  if (id && /^[\w-]{11}$/.test(id)) return id;
}
function Links({ entries, light = false, hero = false }: { entries: unknown; light?: boolean; hero?: boolean }) {
  const valid = list(entries).flatMap(entry => {
    const url = href(entry.href);
    const label = text(entry.label);
    return url && label ? [{ url, label }] : [];
  });
  return <>{valid.map((entry, index) => {
    const cls = light
      ? 'button button-light'
      : hero && index > 0
        ? 'hero-secondary'
        : 'button button-gold';
    return <a key={index} className={cls} href={entry.url}>{entry.label} <ArrowUpRight size={17} aria-hidden="true"/></a>;
  })}</>;
}
// código nuevo edizon
function nodeLinks(value: unknown): string[] {
  const node = record(value);
  const here = list(node.marks)
    .filter((m) => m.type === 'link')
    .map((m) => href(record(m.attrs).href))
    .filter((u): u is string => Boolean(u));
  const nested = list(node.content).flatMap((child) => nodeLinks(child));
  return [...here, ...nested];
}

// código nuevo edizon
function nodePlainText(value: unknown): string {
  const node = record(value);
  const direct = text(node.text);
  const nested = list(node.content).map((child) => nodePlainText(child)).join(' ');
  return `${direct} ${nested}`.replace(/\s+/g, ' ').trim();
}

// código nuevo edizon
type RichOptions = {
  interviewVideo?: { id: string; title: string; poster?: string };
  stripLinks?: boolean;
  inRelatedCard?: boolean;
  tocCollector?: {
    items: ArticleTocItem[];
    usedIds: Set<string>;
  };
};

// Qué hace: valida y devuelve un valor CSS seguro de alineación de texto para párrafos y encabezados.
// Para qué: compartir la comprobación estricta entre heading y paragraph evitando tipos inseguros en TypeScript.
// Pasos: verifica que el valor sea uno de los cuatro permitidos (left, center, right, justify) y retorna undefined en otro caso.
// Cómo cambiarla: agrega valores aquí si decides soportar start/end más adelante.
function safeTextAlign(value: unknown): CSSProperties['textAlign'] | undefined {
  if (value === 'left' || value === 'center' || value === 'right' || value === 'justify') {
    return value;
  }
  return undefined;
}

// Qué hace: genera un identificador HTML limpio y único a partir del texto de un subtítulo para el índice flotante.
// Para qué: enlazar de forma segura los encabezados H2/H3 del artículo sin colisiones si dos secciones comparten título.
// Pasos: quita tildes, reemplaza caracteres no alfanuméricos por guiones y agrega sufijo numérico cuando el ID ya existe.
// Cómo cambiarla: modifica el prefijo si quieres diferenciarlo de otras anclas fijas de la página.
function allocateHeadingId(rawText: string, collector: { usedIds: Set<string> }): string {
  const base = rawText
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'seccion';
  let candidate = base;
  let counter = 2;
  while (collector.usedIds.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  collector.usedIds.add(candidate);
  return candidate;
}

// código nuevo edizon
function renderDocChildren(
  items: Record<string, unknown>[],
  assets: Record<string, Asset>,
  blockId: string,
  options?: RichOptions,
): ReactNode {
  const result: ReactNode[] = [];
  let idx = 0;
  while (idx < items.length) {
    const links = new Set(nodeLinks(items[idx]));
    if (links.size === 1) {
      const targetHref = [...links][0];
      let end = idx + 1;
      while (end < items.length) {
        const nextLinks = new Set(nodeLinks(items[end]));
        if (nextLinks.size === 1 && nextLinks.has(targetHref)) end++;
        else break;
      }
      const group = items.slice(idx, end);
      const headingCount = group.filter((n) => n.type === 'heading').length;
      if (group.length >= 2 && headingCount === 1) {
        result.push(
          <article key={`rel-${idx}`} className="cms-inline-related-card">
            {group.map((child, gIdx) => (
              <Fragment key={gIdx}>
                {rich(child, assets, blockId, { ...options, inRelatedCard: true, stripLinks: child.type !== 'heading' })}
              </Fragment>
            ))}
          </article>,
        );
        idx = end;
        continue;
      }
    }
    result.push(<Fragment key={idx}>{rich(items[idx], assets, blockId, options)}</Fragment>);
    idx++;
  }
  return result;
}

function rich(value: unknown, assets: Record<string, Asset>, blockId: string, options?: RichOptions): ReactNode {
  const node = record(value);
  const attrs = record(node.attrs);
  if (node.type === 'doc') {
    return renderDocChildren(list(node.content), assets, blockId, options);
  }
  if (node.type === 'paragraph' && options?.interviewVideo) {
    const plain = nodePlainText(node).toLowerCase();
    if (plain === 'reproducir entrevista' || plain === 'play interview') {
      return (
        <div className="cms-inline-interview-cta">
          <InterviewPlayer
            id={options.interviewVideo.id}
            title={options.interviewVideo.title}
            poster={options.interviewVideo.poster}
          />
        </div>
      );
    }
  }
  const children = list(node.content).map((item, index) => (
    <Fragment key={index}>{rich(item, assets, blockId, options)}</Fragment>
  ));
  switch (node.type) {
    case 'text': return list(node.marks).reduce<ReactNode>((output, mark) => {
      if (mark.type === 'bold') return <strong>{output}</strong>;
      if (mark.type === 'italic') return <em>{output}</em>;
      // código nuevo edizon
      if (mark.type === 'underline') return <u>{output}</u>;
      if (mark.type === 'strike') return <s>{output}</s>;
      if (mark.type === 'textColor') {
        const color = text(record(mark.attrs).color);
        return /^#[0-9a-fA-F]{6}$/.test(color) ? <span style={{ color }}>{output}</span> : output;
      }
      if (options?.stripLinks && mark.type === 'link') return output;
      const url = href(record(mark.attrs).href);
      return mark.type === 'link' && url ? <a href={url}>{output}</a> : output;
    }, text(node.text));
    case 'paragraph': {
      // código nuevo edizon
      const align = safeTextAlign(attrs.textAlign);
      return <p style={align ? { textAlign: align } : undefined}>{children}</p>;
    }
    case 'heading': {
      // código nuevo edizon
      const level = attrs.level === 4 ? 4 : attrs.level === 3 ? 3 : 2;
      const align = safeTextAlign(attrs.textAlign);
      const style: CSSProperties | undefined = align ? { textAlign: align } : undefined;
      let headingId: string | undefined;
      if (options?.tocCollector && !options.inRelatedCard && (level === 2 || level === 3)) {
        const headingText = nodePlainText(node);
        if (headingText) {
          headingId = allocateHeadingId(headingText, options.tocCollector);
          options.tocCollector.items.push({ id: headingId, label: headingText, level });
        }
      }
      if (level === 4) return <h4 style={style}>{children}</h4>;
      if (level === 3) return <h3 id={headingId} style={style}>{children}</h3>;
      return <h2 id={headingId} style={style}>{children}</h2>;
    }
    case 'callout': {
      // código nuevo edizon
      const tone = attrs.tone === 'burgundy' || attrs.tone === 'neutral' ? attrs.tone : 'gold';
      return <aside className={`cms-article-callout cms-callout-${tone}`}>{children}</aside>;
    }
    case 'hardBreak': return <br/>;
    case 'horizontalRule': return <hr className="cms-article-hr" />;
    case 'blockquote': return <blockquote>{children}</blockquote>;
    case 'bulletList': return <ul>{children}</ul>;
    case 'orderedList': return <ol start={typeof attrs.start === 'number' ? attrs.start : undefined}>{children}</ol>;
    case 'listItem': return <li>{children}</li>;
    case 'table': return <div style={{ overflowX: 'auto' }}><table><tbody>{children}</tbody></table></div>;
    case 'tableRow': return <tr>{children}</tr>;
    case 'tableCell': return <td>{children}</td>;
    case 'tableHeader': return <th scope="col">{children}</th>;
    case 'libraryImage': {
      // código nuevo edizon
      const asset = assets[`block:${blockId}:document.media.${text(attrs.usageId)}`];
      if (!asset) return null;
      const widthPct = typeof attrs.widthPct === 'number' && attrs.widthPct >= 20 && attrs.widthPct <= 100
        ? attrs.widthPct
        : undefined;
      const heightPx = typeof attrs.heightPx === 'number' && attrs.heightPx >= 120 && attrs.heightPx <= 900
        ? attrs.heightPx
        : undefined;
      const align = attrs.align === 'left' || attrs.align === 'center' || attrs.align === 'right' ||
        attrs.align === 'full' || attrs.align === 'float-left' || attrs.align === 'float-right'
        ? attrs.align
        : 'center';
      const fit = attrs.fit === 'cover' || attrs.fit === 'contain' ? attrs.fit : 'contain';
      const radius = typeof attrs.radius === 'number' && attrs.radius >= 0 && attrs.radius <= 32 ? attrs.radius : undefined;
      const caption = text(attrs.caption);
      const figureStyle: CSSProperties = {
        width: align === 'full' ? '100%' : widthPct ? `${widthPct}%` : undefined,
      };
      const imgStyle: CSSProperties = {
        width: '100%',
        height: heightPx ? `${heightPx}px` : 'auto',
        objectFit: fit,
        borderRadius: radius !== undefined ? `${radius}px` : undefined,
      };
      return (
        <figure className={`cms-article-figure cms-article-align-${align}`} style={figureStyle}>
          <Image item={{ ...asset, alt: caption || asset.alt }} style={imgStyle} />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      );
    }
    // código nuevo edizon
    case 'youtubeVideo': {
      const videoId = text(attrs.videoId);
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
      const videoTitle = text(attrs.title);
      return (
        <figure className="cms-article-video">
          <div className="cms-article-video-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
              title={videoTitle || 'Video de YouTube'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
          {videoTitle && <figcaption>{videoTitle}</figcaption>}
        </figure>
      );
    }
    default: return null;
  }
}

// código nuevo edizon
function blockInlineStyle(style?: BlockStyle, assets?: Record<string, Asset>, blockId?: string): CSSProperties | undefined {
  return buildBlockInlineStyle(style, assets, blockId);
}

// código nuevo edizon
async function ContentBlock({ block, document, preview }: { block: Block; document: CmsDocument; preview: boolean }) {
  const inner = await ContentBlockInner({ block, document, preview });
  if (!inner) return null;
  const animClass = block.style?.animation && block.style.animation !== 'none'
    ? `cms-anim-${block.style.animation}`
    : undefined;
  return (
    <CmsSectionElementsLayer blockId={block.id} elements={block.elements} assets={document.metadata.media ?? {}}>
      {animClass ? <div className={animClass}>{inner}</div> : inner}
    </CmsSectionElementsLayer>
  );
}

async function ContentBlockInner({ block, document, preview }: { block: Block; document: CmsDocument; preview: boolean }) {
  const { data, id, type } = block;
  const heading = text(data.heading);
  const related = document.metadata.related?.[id] ?? [];
  const assets = document.metadata.media ?? {};
  const image = assets[`block:${id}:imageId`];
  const sectionStyle = blockInlineStyle(block.style, assets, id);
  const blockAttrs = { 'data-cms-block-id': id, 'data-cms-block-type': type, style: sectionStyle };
  // código nuevo edizon
  const isHome = document.metadata.kind === 'PAGE' && (document.path === '/' || document.path === '/en');

  // código nuevo edizon
  if (type === 'hero') {
    const eyebrow = text(data.eyebrow);
    const intro = text(data.intro);
    const carouselItems = Array.isArray(data.carouselItems) ? (data.carouselItems as HeroCarouselItem[]) : undefined;
    const carouselEnabled = typeof data.carouselEnabled === 'boolean' ? data.carouselEnabled : true;
    const carouselSpeedMs = typeof data.carouselSpeedMs === 'number' ? data.carouselSpeedMs : undefined;
    const carouselColor = typeof data.carouselColor === 'string' ? data.carouselColor : undefined;
    const heroCarouselConfig = {
      styleMode: typeof data.carouselStyle === 'string'
        ? (data.carouselStyle as 'ticker' | 'ticker-pill' | 'cards' | 'images' | 'split' | 'marquee' | 'coverflow')
        : undefined,
      bgColor: typeof data.carouselBg === 'string' ? data.carouselBg : undefined,
      fontSize: typeof data.carouselFontSize === 'number' ? data.carouselFontSize : undefined,
      fontFamily: typeof data.carouselFontFamily === 'string' ? (data.carouselFontFamily as FontFamilyKey) : undefined,
      autoplay: typeof data.carouselAutoplay === 'boolean' ? data.carouselAutoplay : undefined,
      draggable: typeof data.carouselDraggable === 'boolean' ? data.carouselDraggable : undefined,
      pauseOnHover: typeof data.carouselPauseOnHover === 'boolean' ? data.carouselPauseOnHover : undefined,
      loop: typeof data.carouselLoop === 'boolean' ? data.carouselLoop : undefined,
      showArrows: typeof data.carouselShowArrows === 'boolean' ? data.carouselShowArrows : undefined,
      showDots: typeof data.carouselShowDots === 'boolean' ? data.carouselShowDots : undefined,
      showPause: typeof data.carouselShowPause === 'boolean' ? data.carouselShowPause : undefined,
      transition: typeof data.carouselTransition === 'string'
        ? (data.carouselTransition as 'vertical' | 'slide' | 'fade' | 'scale')
        : undefined,
      slidesPerView: typeof data.carouselSlidesPerView === 'number' ? data.carouselSlidesPerView : undefined,
    };
    const principles = Array.isArray(data.principles) ? (data.principles as { label: string; icon?: string }[]) : undefined;
    const photoCaption = data.photoCaption && typeof data.photoCaption === 'object'
      ? (data.photoCaption as { eyebrow?: string; title?: string; subtitle?: string })
      : undefined;
    const heroImageStyle: CSSProperties | undefined =
      data.imageFit || data.imagePosition || data.imageWidthPct || data.imageHeightPx
        ? {
            ...(data.imageFit ? { objectFit: data.imageFit as 'cover' | 'contain' } : {}),
            ...(typeof data.imagePosition === 'string' ? { objectPosition: data.imagePosition } : {}),
            ...(typeof data.imageWidthPct === 'number' ? { width: `${data.imageWidthPct}%` } : {}),
            ...(typeof data.imageHeightPx === 'number' ? { height: `${data.imageHeightPx}px` } : {}),
          }
        : undefined;

    if (isHome) {
      return (
        <HomeHero
          language={document.locale}
          anchor={block.anchor}
          blockId={id}
          blockStyle={sectionStyle}
          customHeading={heading || undefined}
          customEyebrow={eyebrow || undefined}
          customIntro={intro || undefined}
          customLinks={list(data.links).length ? <Links entries={data.links} hero/> : undefined}
          customImage={image}
          preview={preview}
          carouselEnabled={carouselEnabled}
          carouselItems={carouselItems}
          carouselSpeedMs={carouselSpeedMs}
          carouselColor={carouselColor}
          carouselConfig={heroCarouselConfig}
          assets={assets}
          principles={principles}
          photoCaption={photoCaption}
          imageStyle={heroImageStyle}
        />
      );
    }
    const rawLayout = data.imageLayout;
    const imageLayout: 'right' | 'left' | 'bottom' | 'top' | 'background' =
      rawLayout === 'right' || rawLayout === 'left' || rawLayout === 'bottom' || rawLayout === 'top' || rawLayout === 'background'
        ? rawLayout
        : (block.variant === 'split' || document.path === '/firma' || document.path === '/en/firma')
          ? 'right'
          : 'bottom';
    const isSplitHero = block.variant === 'split';
    if (isSplitHero && !rawLayout) {
      return <section id={block.anchor} className="hero" data-variant={block.variant} {...blockAttrs}>
        <div className="hero-content">
          {/* código nuevo edizon: deja ver el fondo de sección si tiene color/imagen personalizado */}
          <div className="hero-copy" style={sectionStyle?.backgroundColor || sectionStyle?.backgroundImage ? { background: 'transparent' } : undefined}>
            {eyebrow && <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true"/>{eyebrow}</p>}
            <h1>{heading}</h1>
            {carouselEnabled && (carouselItems?.length || heroCarouselConfig.styleMode) ? (
              <HeroServices blockId={id} items={carouselItems} speedMs={carouselSpeedMs} color={carouselColor} assets={assets} {...heroCarouselConfig} />
            ) : null}
            {intro && <p className="hero-description">{intro}</p>}
            <div className="hero-actions"><Links entries={data.links} hero/></div>
          </div>
          {image && <div className="hero-photo" style={heroImageStyle ? { width: heroImageStyle.width, height: heroImageStyle.height } : undefined}>
            <Image item={image} priority={!preview} style={{ width: '100%', height: '100%', objectFit: heroImageStyle?.objectFit ?? 'cover', objectPosition: heroImageStyle?.objectPosition ?? 'center' }}/>
            <div className="hero-photo-shade"/>
          </div>}
        </div>
      </section>;
    }
    if (document.metadata.kind === 'ARTICLE') {
      return <section id={block.anchor} className="article-hero" data-variant={block.variant} {...blockAttrs}>
        <div className="container article-hero-inner">
          {eyebrow && <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true"/>{eyebrow}</p>}
          <h1>{heading}</h1>
          {intro && <p>{intro}</p>}
          {image && <div style={{ marginTop: '28px' }}><Image item={image} priority={!preview}/></div>}
          <div className="hero-actions"><Links entries={data.links}/></div>
        </div>
      </section>;
    }

    const bgUrl = imageLayout === 'background' ? resolveAssetUrl(image) : undefined;
    const bgStyle: CSSProperties | undefined = bgUrl
      ? {
          ...(sectionStyle ?? {}),
          backgroundImage: `linear-gradient(rgba(18, 12, 10, 0.72), rgba(18, 12, 10, 0.72)), url("${bgUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: (typeof data.imagePosition === 'string' ? data.imagePosition : 'center'),
        }
      : sectionStyle;

    const copyBlock = (
      <div className="cms-hero-copy-col">
        {eyebrow && <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true"/>{eyebrow}</p>}
        <h1>{heading}</h1>
        {carouselEnabled && (carouselItems?.length || heroCarouselConfig.styleMode) ? (
          <HeroServices blockId={id} items={carouselItems} speedMs={carouselSpeedMs} color={carouselColor} assets={assets} {...heroCarouselConfig} />
        ) : null}
        {intro && <p>{intro}</p>}
        <div className="hero-actions"><Links entries={data.links}/></div>
      </div>
    );

    const mediaBlock = image && imageLayout !== 'background' ? (
      <div
        className="cms-hero-media-col"
        style={{
          width: typeof data.imageWidthPct === 'number' ? `${data.imageWidthPct}%` : undefined,
          maxWidth: '100%',
        }}
      >
        <Image
          item={image}
          priority={!preview}
          style={{
            width: '100%',
            height: typeof data.imageHeightPx === 'number' ? `${data.imageHeightPx}px` : 'auto',
            objectFit: (data.imageFit === 'contain' || data.imageFit === 'cover' ? data.imageFit : 'cover'),
            objectPosition: typeof data.imagePosition === 'string' ? data.imagePosition : 'center',
            borderRadius: '10px',
          }}
        />
      </div>
    ) : null;

    const isTwoCol = (imageLayout === 'right' || imageLayout === 'left') && Boolean(mediaBlock);

    return (
      <section
        id={block.anchor}
        className={`page-hero${bgUrl ? ' cms-hero-bg-section' : ''}`}
        data-variant={block.variant}
        data-cms-block-id={id}
        data-cms-block-type={type}
        style={bgStyle}
      >
        <div className={`container${isTwoCol ? ` cms-hero-split-grid${imageLayout === 'left' ? ' cms-hero-split-left' : ''}` : ''}`}>
          {imageLayout === 'top' && mediaBlock}
          {copyBlock}
          {(imageLayout === 'bottom' || isTwoCol) && mediaBlock}
        </div>
      </section>
    );
  }
  // código nuevo edizon
  if (type === 'carousel') {
    const slides = Array.isArray(data.slides) ? (data.slides as CarouselSlide[]) : [];
    const carouselConfig = data as CarouselConfig;
    return (
      <CmsUniversalCarouselBlock
        blockId={id}
        anchor={block.anchor}
        variant={block.variant}
        sectionStyle={sectionStyle}
        heading={heading || undefined}
        eyebrow={text(data.eyebrow) || undefined}
        intro={text(data.intro) || undefined}
        config={carouselConfig}
        slides={slides}
        assets={assets}
      />
    );
  }
  // código nuevo edizon
  if (type === 'canvas') {
    const canvasMinHeight = typeof data.minHeightPx === 'number' ? `${data.minHeightPx}px` : '280px';
    const canvasEyebrow = text(data.eyebrow);
    const canvasIntro = text(data.intro);
    return (
      <section
        id={block.anchor}
        className={`section cms-canvas-section cms-canvas-${block.variant}`}
        data-variant={block.variant}
        {...blockAttrs}
        style={{ minHeight: canvasMinHeight, ...(sectionStyle ?? {}) }}
      >
        <div className="container">
          {(canvasEyebrow || heading || canvasIntro) && (
            <div className="section-heading">
              <div>
                {canvasEyebrow && <SectionEyebrow>{canvasEyebrow}</SectionEyebrow>}
                {heading && <h2>{heading}</h2>}
              </div>
              {canvasIntro && <p>{canvasIntro}</p>}
            </div>
          )}
        </div>
      </section>
    );
  }
  if (type === 'cards-grid') {
    const items = Array.isArray(data.items) ? (data.items as CardItem[]) : [];
    return (
      <CmsCardsGridBlock
        blockId={id}
        anchor={block.anchor}
        variant={block.variant}
        sectionStyle={sectionStyle}
        heading={heading || undefined}
        eyebrow={text(data.eyebrow) || undefined}
        intro={text(data.intro) || undefined}
        columns={typeof data.columns === 'number' ? data.columns : 3}
        shadow={data.shadow === 'none' || data.shadow === 'soft' || data.shadow === 'strong' ? data.shadow : undefined}
        contentAlign={data.contentAlign === 'left' || data.contentAlign === 'center' || data.contentAlign === 'right' ? data.contentAlign : undefined}
        imageLayout={data.imageLayout === 'top' || data.imageLayout === 'left' || data.imageLayout === 'right' || data.imageLayout === 'background' ? data.imageLayout : undefined}
        cardBg={text(data.cardBg) || undefined}
        cardText={text(data.cardText) || undefined}
        cardBorder={text(data.cardBorder) || undefined}
        cardRadius={typeof data.cardRadius === 'number' ? data.cardRadius : undefined}
        gapPx={typeof data.gapPx === 'number' ? data.gapPx : 24}
        items={items}
        assets={assets}
      />
    );
  }
  if (type === 'brand-grid' && (block.variant === 'logos' || block.variant === 'press')) {
    const press = block.variant === 'press';
    const titleId = (block.anchor ?? id) + '-heading';
    return <section id={block.anchor} className={press ? 'press-mentions cms-brand-grid' : 'client-logos cms-brand-grid'}
      aria-labelledby={titleId} {...blockAttrs}><div className="container">
      <h2 id={titleId}>{heading}</h2>
      <ul className={press ? 'press-outlets' : undefined}>{list(data.items).map((item, index) => {
        const asset = assets[`block:${id}:items.${index}.imageId`];
        const label = text(item.name);
        const media = asset && cmsAsset(asset) ? <Image item={{ ...asset, alt: asset.alt || label }} sizes="160px"/> : label;
        const url = href(item.url);
        return <li key={index}>{url ? <a href={url}>{media}</a> : media}</li>;
      })}</ul>
    </div></section>;
  }
  if (type === 'testimonials') {
    const titleId = (block.anchor ?? id) + '-heading';
    const english = document.locale === 'en';
    return <section id={block.anchor} className="client-stories client-testimonials" aria-labelledby={titleId} {...blockAttrs}>
      <div className="container">
        <h2 id={titleId}>{heading}</h2>
        <div className="testimonials-grid">{list(data.items).map((item, index) => {
          const portrait = assets[`block:${id}:items.${index}.imageId`];
          const rating = typeof item.rating === 'number' && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5
            ? item.rating : undefined;
          return <article className="testimonial" key={index}>
            {portrait && <div className="testimonial-portrait"><Image item={portrait} sizes="80px"/>
              <small>{english ? 'Illustrative portrait' : 'Retrato ilustrativo'}</small></div>}
            {rating && <div className="testimonial-stars" role="img"
              aria-label={english ? `${rating} out of 5 stars` : `${rating} de 5 estrellas`}>
              {Array.from({ length: rating }, (_, star) => <Star key={star} size={16} fill="currentColor" aria-hidden="true"/>)}
            </div>}
            <p className="testimonial-story">{text(item.quote)}</p>
            <div className="testimonial-person"><div><strong>{text(item.author)}</strong>
              {text(item.role) && <span>{text(item.role)}</span>}</div></div>
          </article>;
        })}</div>
      </div>
    </section>;
  }
  let body: ReactNode;
  switch (type) {
    case 'rich-text':
      // código nuevo edizon
      if (isHome && block.anchor === 'seccion-importada-1') return null;
      if (isHome && block.anchor === 'nota-directorio') {
        const t = await serverTranslationFor(document.locale);
        return (
          <div className="services-section" {...blockAttrs} style={{ paddingBottom: '48px', ...(sectionStyle ?? {}) }}>
            <div className="container">
              <div className="section-end" style={{ marginTop: 0 }}>
                <ArrowLink href="/areas-de-practica">{heading || text(data.content) || t('Ver todas las áreas de práctica')}</ArrowLink>
              </div>
            </div>
          </div>
        );
      }
      if (isHome && block.anchor === 'seccion-importada-4') {
        return <FirmPerspective language={document.locale} blockId={id} blockStyle={sectionStyle} customHeading={heading || undefined} customIntro={text(data.content) || undefined}/>;
      }
      if (isHome && block.anchor === 'seccion-importada-5') {
        const t = await serverTranslationFor(document.locale);
        return (
          <section className="section process-section" aria-labelledby="process-title" {...blockAttrs} id="proceso">
            <div className="process-mark" aria-hidden="true">{t('CONSULTA')}</div>
            <div className="container">
              <div className="section-heading">
                <div>
                  <SectionEyebrow>{t('EMPEZAR ES SENCILLO')}</SectionEyebrow>
                  {heading
                    ? <h2 id="process-title">{heading}</h2>
                    : <MaskTitle id="process-title" accent={t('paso a paso.')}>{t('Su consulta,')}</MaskTitle>}
                </div>
                <p>{text(data.content) || text(data.intro) || t('No necesita tener todas las respuestas. Una primera conversación nos permite conocer el asunto y orientar los siguientes pasos.')}</p>
              </div>
              <ol className="process-grid">
                <li><span className="process-number" aria-hidden="true">01</span><h3>{t('Cuéntenos su necesidad')}</h3><p>{t('Describa brevemente qué desea proteger o qué situación necesita resolver.')}</p></li>
                <li><span className="process-number" aria-hidden="true">02</span><h3>{t('Comparta el contexto')}</h3><p>{t('Indique el país relacionado, el estado del asunto y cualquier fecha importante.')}</p></li>
                <li><span className="process-number" aria-hidden="true">03</span><h3>{t('Conversemos')}</h3><p>{t('Contacte al equipo para explorar qué tipo de acompañamiento podría necesitar.')}</p></li>
              </ol>
              <LocalizedLink href="/contacto" className="button button-gold">{t('Iniciar una conversación')} <ArrowUpRight size={18}/></LocalizedLink>
              <div className="process-strip" aria-hidden="true"><span>{t('Necesidad')}</span><span>{t('Contexto')}</span><span>{t('Conversación')}</span></div>
            </div>
          </section>
        );
      }
      if (isHome && block.anchor === 'seccion-importada-6') {
        const t = await serverTranslationFor(document.locale);
        return (
          <section className="team-section" {...blockAttrs} id="equipo-inicio">
            <div className="container">
              <div className="section-heading team-heading">
                <div>
                  <SectionEyebrow>{t('EL EQUIPO')}</SectionEyebrow>
                  {heading
                    ? <h2>{heading}</h2>
                    : <MaskTitle accent={t('detrás de la firma.')}>{t('Conozca a quienes están')}</MaskTitle>}
                </div>
                <ArrowLink href="/firma">{t('Más sobre nuestro equipo')}</ArrowLink>
              </div>
              <TeamProfiles language={document.locale}/>
            </div>
          </section>
        );
      }
      if (isHome && block.anchor === 'seccion-importada-7') return null;
      if (isHome && block.anchor === 'seccion-importada-8') {
        return <FirmVideos language={document.locale} blockId={id} blockStyle={sectionStyle} customHeading={heading || undefined}/>;
      }
      if (isHome && block.anchor === 'recursos-continuacion') {
        const t = await serverTranslationFor(document.locale);
        return (
          <section className="section resources-section" {...blockAttrs} style={{ paddingTop: 0, ...(sectionStyle ?? {}) }}>
            <div className="container">
              <div className="faq-teaser">
                <div>
                  <span className="faq-badge">?</span>
                  <div>
                    <h3>{heading || t('¿Tiene una pregunta frecuente?')}</h3>
                    <p>{text(data.content) || text(data.intro) || t('Reunimos respuestas claras a dudas comunes sobre marcas, derechos de autor y consultas iniciales.')}</p>
                  </div>
                </div>
                <ArrowLink href="/preguntas-frecuentes">{t('Consultar preguntas frecuentes')}</ArrowLink>
              </div>
            </div>
          </section>
        );
      }
      if (isHome && block.anchor === 'press-title-continuacion') return null;

      const docVideos = document.revision.blocks.find((b) => b.type === 'videos');
      const firstVidItem = docVideos ? list(docVideos.data.items)[0] : undefined;
      const ytId = firstVidItem ? youtubeVideo(href(firstVidItem.href)) : undefined;
      const vidPoster = docVideos && firstVidItem ? assets[`block:${docVideos.id}:items.0.posterId`] : undefined;
      const interviewVideo = ytId && firstVidItem
        ? { id: ytId, title: text(firstVidItem.label) || heading || 'Entrevista', poster: vidPoster ? cmsAsset(vidPoster) : undefined }
        : undefined;

      return <section id={block.anchor} className={block.variant === 'highlight' ? 'perspective-section' : 'section simple-section'} data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="article-body" style={{ maxWidth: '860px' }}>
            {heading && <h2>{heading}</h2>}
            {data.document ? rich(data.document, assets, id, { interviewVideo }) : <p style={{whiteSpace:'pre-line'}}>{text(data.content)}</p>}
            <div className="hero-actions"><Links entries={data.links}/></div>
          </div>
        </div>
      </section>;
    case 'legal': body = <p style={{whiteSpace:'pre-line'}}>{text(data.content)}</p>; break;
    // código nuevo edizon
    case 'image':
      body = image
        ? <figure><Image item={image}/>{text(data.caption) && <figcaption>{text(data.caption)}</figcaption>}</figure>
        : preview
          ? <div className="cms-element-placeholder" style={{ minHeight: '200px', display: 'grid', placeItems: 'center', borderRadius: '12px', border: '1px dashed rgba(32,25,21,0.28)', padding: '24px' }}>
              {text(data.caption) || 'Selecciona o sube una imagen para esta sección.'}
            </div>
          : null;
      break;
    case 'cta':
      if (block.variant === 'banner') {
        return <section id={block.anchor} className="contact-band" data-variant={block.variant} {...blockAttrs}>
          <div className="container contact-band-inner">
            <div>
              {heading && <h2>{heading}</h2>}
              {text(data.intro) && <p>{text(data.intro)}</p>}
            </div>
            <Links entries={[data.link]} light/>
          </div>
        </section>;
      }
      return <section id={block.anchor} className="section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="faq-teaser">
            <div>
              <span className="faq-badge" aria-hidden="true">?</span>
              <div>
                {heading && <h3>{heading}</h3>}
                {text(data.intro) && <p>{text(data.intro)}</p>}
              </div>
            </div>
            <Links entries={[data.link]}/>
          </div>
        </div>
      </section>;
    case 'contact': {
      const settings = block.variant === 'site' ? await cmsSettings(document.locale) : null;
      const links = [...(settings?.contact ?? []), ...(settings?.social ?? [])];
      const locations = settings?.locations ?? [];
      body = <div className="cms-contact-channels">
        {text(data.intro) && <p>{text(data.intro)}</p>}
        {!!links.length && <ul>{links.map((link, index) =>
          <li key={index}><a href={href(link.href)}>{link.label}</a></li>)}</ul>}
        {!!locations.length && <div id={block.anchor === 'canales' ? 'ubicaciones' : undefined}>
          <h3>{document.locale === 'en' ? 'Offices' : 'Ubicaciones'}</h3>
          {locations.map((location, index) => <address key={index}>
            {location.href ? <a href={href(location.href)}>{location.label}</a> : location.label}
            <div>{location.address}</div>
          </address>)}
        </div>}
        <Links entries={data.links}/>
      </div>;
      break;
    }
    case 'contact-form': {
      // código nuevo edizon
      const blockFormConfig = data as ContactFormConfig;
      if (isHome) {
        return (
          <HomeContact
            language={document.locale}
            preview={preview}
            blockId={id}
            blockStyle={sectionStyle}
            customHeading={heading || undefined}
            formConfig={blockFormConfig}
            sourcePath={document.path}
          />
        );
      }
      const settings = await cmsSettings(document.locale);
      if (!settings?.contactForm) return null;
      const email = settings.contact?.find(link => link.href.startsWith('mailto:'))?.href.slice(7) ?? '';
      const mergedFormConfig: ContactFormConfig | undefined =
        settings.contactFormDefaults || Object.keys(blockFormConfig).length
          ? { ...(settings.contactFormDefaults ?? {}), ...blockFormConfig }
          : undefined;
      const props = {
        cmsNotice: settings.contactForm,
        fallbackEmail: email,
        topics: document.metadata.related?.[id],
        copy: { heading, notice: text(data.notice), submitLabel: text(data.submitLabel), successHeading: text(data.successHeading) },
        formConfig: mergedFormConfig,
        sourcePath: document.path,
      };
      return <section id={block.anchor} className="home-contact" data-variant={block.variant} {...blockAttrs}><div className="container home-contact-grid">
        <Suspense fallback={<p role="status">{document.locale === 'en' ? 'Loading form…' : 'Cargando formulario…'}</p>}>
          {preview ? <fieldset disabled style={{ display: 'contents' }}>
            <ContactFormWithTopic {...props}/>
          </fieldset> : <ContactFormWithTopic {...props}/>}
        </Suspense>
      </div></section>;
    }
    case 'areas':
      return <section id={block.anchor} className="section services-section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="section-heading">
            <div>{heading && <h2>{heading}</h2>}</div>
            {text(data.intro) && <p>{text(data.intro)}</p>}
          </div>
          {related.length ? <div className="practices-grid">{related.map((item, idx) =>
            <a className="practice-card" key={item.id} href={href(item.path)}>
              <div className="practice-card-top">
                <span className="practice-icon" aria-hidden="true"><span className="registered-icon">§</span></span>
                <span className="card-num">{String(idx + 1).padStart(2, '0')}</span>
              </div>
              <div>
                <h3>{item.title}</h3>
                {item.summary && <p>{item.summary}</p>}
              </div>
              <span className="card-link">{document.locale === 'en' ? 'Explore practice area' : 'Explorar área'} <ArrowUpRight size={15} aria-hidden="true"/></span>
            </a>)}</div> : <p>{document.locale === 'en' ? 'No practice areas are published yet.' : 'Aún no hay áreas de práctica publicadas.'}</p>}
        </div>
      </section>;
    case 'articles':
      return <section id={block.anchor} className="section resources-section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="section-heading">
            <div>{heading && <h2>{heading}</h2>}</div>
          </div>
          {related.length ? <div className="article-grid">{related.map(item => <a key={item.id}
            className="article-card" href={href(item.path)}>
            {/* código nuevo edizon */}
            {item.featuredImage && <div className="article-art article-cover cms-featured-cover"><Image item={{ ...item.featuredImage, alt: item.featuredImage.alt || item.title }} sizes={cmsCardImageSizes}/></div>}
            <h3>{item.title}</h3>
            {item.summary && <p>{item.summary}</p>}
            <span className="article-read">{document.locale === 'en' ? 'Read article' : 'Leer artículo'} <ArrowUpRight size={15} aria-hidden="true"/></span>
          </a>)}</div> : <p>{document.locale === 'en' ? 'No articles are available.' : 'No hay artículos disponibles.'}</p>}
        </div>
      </section>;
    case 'team':
      return <section id={block.anchor} className="section team-section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="section-heading team-heading">
            <div>{heading && <h2>{heading}</h2>}</div>
          </div>
          <div className="profile-grid">{related.map(item => {
            const slug = item.path.split('/').at(-1);
            const anchor = block.anchor === 'equipo' && slug && /^[a-z][a-z0-9-]{0,79}$/.test(slug) ? slug : undefined;
            return <article key={item.id} id={anchor} className="profile-card">
              {item.portrait && <div className="profile-photo"><Image item={item.portrait} sizes={cmsCardImageSizes}/></div>}
              <div className="profile-copy">
                <h3><a href={href(item.path)}>{item.title} <ArrowUpRight size={16} aria-hidden="true"/></a></h3>
                {item.summary && <p>{item.summary}</p>}
              </div>
            </article>;
          })}</div>
        </div>
      </section>;
    case 'faq': body = <div className="faq-list">{[...list(data.items), ...related].map((item, index) =>
      block.variant === 'accordion'
        // código nuevo edizon
        ? <FaqAccordionItem key={index} index={index} question={text(item.question)} answer={text(item.answer)} />
        : <div key={index}><h3>{text(item.question)}</h3><p>{text(item.answer)}</p></div>)}</div>; break;
    case 'videos':
      // código nuevo edizon
      if (isHome && document.revision.blocks.some(b => b.anchor === 'seccion-importada-8')) return null;
      return <section id={block.anchor} className="section firm-videos" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="section-heading"><div>{heading && <h2>{heading}</h2>}</div></div>
          <div className={block.variant === 'grid' ? 'firm-video-grid' : undefined}>{list(data.items).map((item, index) => {
            const label = text(item.label);
            const url = href(item.href);
            const video = youtubeVideo(url);
            const poster = assets[`block:${id}:items.${index}.posterId`];
            const posterUrl = poster && cmsAsset(poster);
            return <article className="firm-video" key={index}>
              {preview ? <Image item={poster}/> : video && posterUrl ? <InterviewPlayer key={video} id={video} title={label} poster={posterUrl}/> :
                video ? <iframe src={`https://www.youtube-nocookie.com/embed/${video}`} title={label}
                  loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen/> : <Image item={poster}/>}
              <div className="firm-video-copy"><h3>{label}</h3>
                {url && <a className="text-link" href={url}>{document.locale === 'en' ? 'Watch video' : 'Ver video'}</a>}
              </div>
            </article>;
          })}</div>
        </div>
      </section>;
    case 'steps':
      return <section id={block.anchor} className="section process-section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          <div className="section-heading"><div>{heading && <h2>{heading}</h2>}</div></div>
          <ol className="process-grid">{list(data.items).map((item, index) =>
            <li key={index}>
              <span className="process-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{text(item.title ?? item.label ?? item.name)}</h3>
              <p>{text(item.text ?? item.description)}</p>
            </li>)}</ol>
        </div>
      </section>;
    case 'features':
      return <section id={block.anchor} className="perspective-section" data-variant={block.variant} {...blockAttrs}>
        <div className="container">
          {heading && <h2>{heading}</h2>}
          <div className="perspective-grid">
            <div className="perspective-copy">
              <div className="perspective-points">{list(data.items).map((item, index) =>
                <div key={index}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{text(item.title ?? item.label ?? item.name)}</strong>
                    <p>{text(item.text ?? item.description)}</p>
                  </div>
                </div>)}</div>
            </div>
            {image && <div className="reach-graphic"><Image item={image}/></div>}
          </div>
        </div>
      </section>;
    case 'brand-grid':
    case 'offices':
      body = <><Image item={image}/><ul className="practices-grid">{list(data.items).map((item, index) =>
        <li className="practice-card" key={index}>
          <Image item={assets[`block:${id}:items.${index}.imageId`] ?? assets[`block:${id}:items.${index}.posterId`]}/>
          <h3>{text(item.title ?? item.label ?? item.name ?? item.author)}</h3>
          {text(item.quote) && <blockquote>{text(item.quote)}</blockquote>}
          <p>{text(item.text ?? item.description ?? item.address ?? item.caption ?? item.role)}</p>
          {href(item.href ?? item.url ?? item.mapUrl) && <a className="card-link" href={href(item.href ?? item.url ?? item.mapUrl)}>{text(item.linkLabel ?? item.title ?? item.label ?? item.name) || (document.locale === 'en' ? 'Open link' : 'Abrir enlace')}</a>}
        </li>)}</ul></>; break;
    default: return null;
  }
  if (!heading && !body) return null;
  return <section id={block.anchor} className="section" data-variant={block.variant} {...blockAttrs}><div className="container">
    {heading && <h2>{heading}</h2>}{body}
  </div></section>;
}

function Breadcrumbs({ document }: { document: CmsDocument }) {
  const node = list(record(document.metadata.structuredData)['@graph']).find(item => item['@type'] === 'BreadcrumbList');
  if (!node) return null;
  const canonical = URL.parse(document.metadata.seo.canonical);
  const trail = list(node.itemListElement).flatMap(item => {
    const target = URL.parse(text(item.item));
    const name = text(item.name);
    return canonical && target && target.origin === canonical.origin && name && href(target.pathname)
      ? [{ path: target.pathname, name }] : [];
  });
  if (trail.length < 2 || trail.at(-1)?.path !== document.path) return null;
  return <nav className="container cms-breadcrumbs" aria-label={document.locale === 'en' ? 'Breadcrumb' : 'Ruta de navegación'}>
    {/* código nuevo edizon */}
    <ol>{trail.map(({ path, name }, index) => <li key={path}>
      {index === trail.length - 1
        ? <span aria-current="page">{name}</span>
        : <a href={path}>{index === 0 ? (document.locale === 'en' ? 'Home' : 'Inicio') : name}</a>}
    </li>)}</ol>
  </nav>;
}

// código nuevo edizon
export async function CmsPage({ articleEditor=false, document, children, renderArchive, archiveReturn = '', preview = false }: {
  articleEditor?:boolean; document: CmsDocument; archiveReturn?: string; preview?: boolean; children?: ReactNode; renderArchive?: (title?: string) => ReactNode;
}) {
  if (preview) previewLocale().value = document.locale;
  const editsByBlock = Object.fromEntries(
    document.revision.blocks
      .filter((block) => block.edits && Object.keys(block.edits).length > 0)
      .map((block) => [block.id, block.edits!]),
  );
  const textStylesByBlock: Record<string, Record<string, TextSlotStyle>> = Object.fromEntries(
    document.revision.blocks
      .filter((block) => block.textStyles && Object.keys(block.textStyles).length > 0)
      .map((block) => [block.id, block.textStyles!]),
  );
  // código nuevo edizon
  const iconOverridesByBlock: Record<string, Record<string, string>> = Object.fromEntries(
    document.revision.blocks
      .filter((block) => block.iconOverrides && Object.keys(block.iconOverrides).length > 0)
      .map((block) => [block.id, block.iconOverrides!]),
  );
  const imageOverridesByBlock: Record<string, Record<string, NativeImageOverride>> = Object.fromEntries(
    document.revision.blocks
      .filter((block) => block.imageOverrides && Object.keys(block.imageOverrides).length > 0)
      .map((block) => [block.id, block.imageOverrides!]),
  );
  // código nuevo edizon
  const boxOverridesByBlock: Record<string, Record<string, NativeBoxOverride>> = Object.fromEntries(
    document.revision.blocks
      .filter((block) => block.boxOverrides && Object.keys(block.boxOverrides).length > 0)
      .map((block) => [block.id, block.boxOverrides!]),
  );
  const hasBlockEdits =
    preview ||
    Object.keys(editsByBlock).length > 0 ||
    Object.keys(textStylesByBlock).length > 0 ||
    Object.keys(iconOverridesByBlock).length > 0 ||
    Object.keys(imageOverridesByBlock).length > 0 ||
    Object.keys(boxOverridesByBlock).length > 0;
  const siteSettings = await cmsSettings(document.locale);

  if (document.metadata.kind === 'ARTICLE') {
    const t = await serverTranslationFor(document.locale);
    const heroBlock = document.revision.blocks.find(block => block.type === 'hero');
    const bodyBlocks = document.revision.blocks.filter(block => block !== heroBlock);
    const heroHeading = heroBlock ? text(heroBlock.data.heading) : document.metadata.title;
    const heroEyebrow = heroBlock ? text(heroBlock.data.eyebrow) : '';
    const heroIntro = heroBlock ? text(heroBlock.data.intro) : '';
    const storedHeroImage = heroBlock ? document.metadata.media?.[`block:${heroBlock.id}:imageId`] : document.metadata.featuredImage;
    const categoryName = document.metadata.taxonomies?.find(item => item.kind === 'CATEGORY')?.name;
    const fields=(heroBlock?.data.articleFields??{}) as Record<string,string>;
    const template = {...siteSettings?.articleTemplate,...fields};
    const recommendations=await cmsRelated(document.locale,document.path,categoryName||heroEyebrow||resourceArticles.find(item=>item.slug===document.path.split('/').pop())?.category||'').catch(()=>null);
    const assetFor=(key:string)=>{const a=document.metadata.media?.[`block:${heroBlock?.id}:articleFields.${key}.imageId`];return a?cmsAsset(a):undefined};
    const original = resourceArticles.find(item => item.slug === document.path.split('/').pop());
    const imported = original && bodyBlocks.length > 1 && bodyBlocks.every(block => block.anchor?.startsWith('seccion-importada-') && !block.edits && !block.elements?.length);
    const heroImage = !articleEditor && imported && !heroBlock?.data.imageLayout && !heroBlock?.data.imagePosition ? undefined : storedHeroImage;
    const rawHeroLayout = articleEditor || fields.priority!==undefined ? 'right' : heroBlock?.data.imageLayout || template?.imageLayout;
    const heroLayout: 'right' | 'left' | 'bottom' | 'top' | 'background' =
      rawHeroLayout === 'right' || rawHeroLayout === 'left' || rawHeroLayout === 'bottom' || rawHeroLayout === 'top' || rawHeroLayout === 'background'
        ? rawHeroLayout
        : 'bottom';
    const heroBgUrl = heroLayout === 'background' ? resolveAssetUrl(heroImage) : undefined;
    const baseHeroStyle = heroBlock ? blockInlineStyle(heroBlock.style) : undefined;
    const heroPos = typeof heroBlock?.data.imagePosition === 'string' ? heroBlock.data.imagePosition : 'center';
    const heroAttrs = heroBlock
      ? {
          id: heroBlock.anchor,
          'data-cms-block-id': heroBlock.id,
          'data-cms-block-type': heroBlock.type,
          style: heroBgUrl
            ? {
                ...(baseHeroStyle ?? {}),
                backgroundImage: `linear-gradient(rgba(15, 29, 51, 0.76), rgba(15, 29, 51, 0.76)), url("${heroBgUrl}")`,
                backgroundSize: 'cover',
                backgroundPosition: heroPos,
              }
            : baseHeroStyle,
        }
      : {};

    const heroCoverNode = heroImage && heroLayout !== 'background' ? (() => {
      // código nuevo edizon
      const heroW = typeof heroBlock?.data.imageWidthPct === 'number' ? heroBlock.data.imageWidthPct : undefined;
      const heroH = typeof heroBlock?.data.imageHeightPx === 'number' ? heroBlock.data.imageHeightPx : undefined;
      const heroFit = heroBlock?.data.imageFit === 'contain' || heroBlock?.data.imageFit === 'cover'
        ? heroBlock.data.imageFit
        : 'cover';
      return (
        <div
          className="cms-article-cover-wrap"
          style={{
            marginTop: heroLayout === 'bottom' ? '28px' : undefined,
            marginBottom: heroLayout === 'top' ? '28px' : undefined,
            width: heroW ? `${heroW}%` : '100%',
            maxWidth: '100%',
          }}
        >
          <Image
            item={heroImage}
            priority={!preview}
            style={{
              width: '100%',
              height: heroH ? `${heroH}px` : heroBlock?.data.imagePosition ? 'clamp(220px, 32vw, 470px)' : 'auto',
              objectFit: heroFit,
              objectPosition: heroPos,
              borderRadius: '12px',
            }}
          />
        </div>
      );
    })() : null;

    const headerCopy = (
      <>
        <LocalizedLink href={'/recursos' + archiveReturn + (original && !('legacyPath' in original) ? '' : '#archive-title')} className="back-link">
          <ArrowLeft size={16} aria-hidden="true"/> <ArticleBackLabel label={template?.backLabel} />
        </LocalizedLink>
        <SectionEyebrow>{(imported && original ? t(original.category) : heroEyebrow) || (original ? t(original.category) : categoryName || 'AutorIA Blog')}</SectionEyebrow>
        <h1>{imported && original ? t(original.title) : heroHeading || document.metadata.title}</h1>
        {(articleEditor || heroIntro || original) && <p>{imported && original ? t(original.description) : heroIntro || (original && t(original.description))}</p>}
        <span>{fields.byline || (original ? <>{original.read} {t("DE LECTURA · BUSTOS ABOGADOS")}</> : 'BUSTOS ABOGADOS')}</span>
        {Array.isArray(heroBlock?.data.links) && heroBlock.data.links.length > 0 && <div className="hero-actions"><Links entries={heroBlock.data.links}/></div>}
      </>
    );

    const heroTextNode = preview && !articleEditor && imported && !heroImage
      ? <ArticlePreviewCover src="/images/registro-colombia.webp">{headerCopy}</ArticlePreviewCover> : headerCopy;
    const isArticleSplit = (heroLayout === 'right' || heroLayout === 'left') && (articleEditor || Boolean(heroCoverNode));
    const articleMedia = document.metadata.media ?? {};
    // código nuevo edizon
    const tocCollector = { items: [] as ArticleTocItem[], usedIds: new Set<string>() };
    const renderedArticleBody = bodyBlocks.map(block => {
      const blockAssets = articleMedia;
      const blockStyle = blockInlineStyle(block.style, blockAssets, block.id);
      const animCls = block.style?.animation && block.style.animation !== 'none' ? `cms-anim-${block.style.animation}` : '';
      const attrs = { 'data-cms-block-id': block.id, 'data-cms-block-type': block.type, style: blockStyle, className: animCls || undefined };
      if (block.type === 'rich-text') {
        const sectionHeading = text(block.data.heading);
        let sectionHeadingId: string | undefined;
        if (sectionHeading) {
          sectionHeadingId = allocateHeadingId(sectionHeading, tocCollector);
          tocCollector.items.push({ id: sectionHeadingId, label: sectionHeading, level: 2 });
        }
        return (
          <CmsSectionElementsLayer key={block.id} blockId={block.id} elements={block.elements} assets={blockAssets}>
            <div {...attrs}>
              {sectionHeading && <h2 id={sectionHeadingId}>{sectionHeading}</h2>}
              {block.data.document ? rich(block.data.document, blockAssets, block.id, { tocCollector }) : <p style={{ whiteSpace: 'pre-line' }}>{text(block.data.content)}</p>}
            </div>
          </CmsSectionElementsLayer>
        );
      }
      return <ContentBlock key={block.id} block={block} document={document} preview={preview}/>;
    });
    const heroSectionNode = (
      <section className={`article-hero${heroBgUrl ? ' cms-hero-bg-section' : ''}${heroBlock?.style?.animation && heroBlock.style.animation !== 'none' ? ` cms-anim-${heroBlock.style.animation}` : ''}`} {...heroAttrs}>
        <div className={`container article-hero-inner${isArticleSplit ? ` cms-hero-split-grid${heroLayout === 'left' ? ' cms-hero-split-left' : ''}` : ''}`}>
          {heroLayout === 'top' && heroCoverNode}
          {isArticleSplit ? <div className="cms-hero-copy-col">{heroTextNode}</div> : heroTextNode}
          {(heroLayout === 'bottom' || isArticleSplit) && (heroCoverNode || (articleEditor && <button className="cms-article-cover-wrap" style={{border:'1px dashed currentColor',minHeight:200,color:'white'}}>+ Imagen de portada</button>))}
        </div>
      </section>
    );

    return (
      <main data-cms-revision={document.revision.sequence}>
        {document.metadata.structuredData != null && <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(document.metadata.structuredData).replaceAll('<', '\\u003c') }}/>}
        {!preview && <AnalyticsPage path={document.path}/>}
        {heroBlock && (preview || heroBlock.elements?.length) ? (
          <CmsSectionElementsLayer blockId={heroBlock.id} elements={heroBlock.elements} assets={articleMedia}>
            {heroSectionNode}
          </CmsSectionElementsLayer>
        ) : heroSectionNode}
        <ArticleLayout template={template}
          related={<AutoriaArticleEnd relatedDocs={recommendations} fields={fields} map={assetFor("map")} profile={assetFor("profile")} article={original ?? { slug: document.path, category: categoryName ?? '' }} />}
          share={<ArticleShareBar title={heroHeading || document.metadata.title} locale={document.locale} />}
          index={<ArticleFloatingIndex items={tocCollector.items} locale={document.locale} />}>
          {articleEditor ? <div id="article-writing-space" /> : imported ? original.body.map(paragraph => <p key={paragraph}>{t(paragraph)}</p>) : renderedArticleBody}
        </ArticleLayout>
        {hasBlockEdits && (
          <CmsBlockEditsApplier
            editsByBlock={editsByBlock}
            textStylesByBlock={textStylesByBlock}
            iconOverridesByBlock={iconOverridesByBlock}
            imageOverridesByBlock={imageOverridesByBlock}
            boxOverridesByBlock={boxOverridesByBlock}
            mediaAssets={document.metadata.media ?? {}}
          />
        )}
        {children}
      </main>
    );
  }

  const archive = renderArchive && document.revision.blocks.find(block => block.type === 'articles' && block.variant === 'archive');
  const template = !archive && document.metadata.kind === 'PAGE' ? await pageTemplate(document) : undefined;
  const rows = template?.rows ?? document.revision.blocks.map(block => ({ block, section: null }));
  function renderSection(block: Block, section: ReactNode) {
    if (!section || (template?.path === '/' && block.type === 'hero')) {
      return <ContentBlock block={block} document={document} preview={preview}/>;
    }
    const style = blockInlineStyle(block.style, document.metadata.media, block.id);
    if (!preview && !block.elements?.length && !block.style && !hasBlockEdits) return section;
    return <CmsSectionElementsLayer blockId={block.id} elements={block.elements} assets={document.metadata.media ?? {}}>
      <div data-cms-block-id={block.id} data-cms-block-type={block.type} style={style}>{section}</div>
    </CmsSectionElementsLayer>;
  }
  return <main data-cms-revision={document.revision.sequence} className={template ? template.className : "editorial-home"}>
    {document.metadata.structuredData != null && <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(document.metadata.structuredData).replaceAll('<', '\\u003c') }}/>}
    {!preview && <AnalyticsPage path={document.path}/>}
    {!template && <Breadcrumbs document={document}/>}
    {rows.map(({block, section}, index) => <Fragment key={block.id}>{block === archive
      ? <div data-cms-block-id={block.id} data-cms-block-type={block.type} style={blockInlineStyle(block.style, document.metadata.media, block.id)}>{renderArchive?.(text(block.data.heading))}</div>
      : renderSection(block, section)}
      {index === 0 && (preview || siteSettings?.announcements?.length) ? (
        <SiteAnnouncementsRenderer
          announcements={siteSettings?.announcements}
          media={siteSettings?.media}
          slot="after-hero"
          preview={preview}
          currentPath={document.path}
        />
      ) : null}
    </Fragment>)}
    {hasBlockEdits && (
      <CmsBlockEditsApplier
        editsByBlock={editsByBlock}
        textStylesByBlock={textStylesByBlock}
        iconOverridesByBlock={iconOverridesByBlock}
        imageOverridesByBlock={imageOverridesByBlock}
        boxOverridesByBlock={boxOverridesByBlock}
        mediaAssets={document.metadata.media ?? {}}
      />
    )}
    {children}
  </main>;
}

export async function managedDocument(path: string, locale: Language) {
  const document = await cmsDocument(cmsPath(path, locale));
  if (!document && cmsEnabled() && process.env.BUSTOS_CMS_REQUIRED === '1') notFound();
  return document;
}

export async function managedMetadata(path: string, locale: Language) {
  const document = await managedDocument(path, locale);
  return document ? cmsMetadata(document) : null;
}
