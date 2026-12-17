// código nuevo edizon
import type { CSSProperties } from 'react';
import { getTranslation, translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import { MaskTitle } from '@/components/mask-title';
import { ArrowUpRight } from 'lucide-react';
import { SectionEyebrow } from '@/components/site';

export const ntn24Interview = {
  id: 'x-TgI4plwl0',
  category: 'Entrevista en NTN24',
  title: 'Taylor Swift, marcas e inteligencia artificial',
  description: 'Henry Bustos analiza el uso del registro de marcas para proteger la voz y la identidad frente a los deepfakes.',
};

const videos = [
  ntn24Interview,
  {
    id: 'SkccwMNV8XY',
    category: 'Mensaje del fundador',
    title: 'Conozca a Bustos Abogados',
    description: 'Henry Bustos presenta el trabajo de la firma en marcas, patentes, derechos de autor y litigios.',
  },
];

// código nuevo edizon
export async function FirmVideos({
  language,
  blockId,
  blockStyle,
  customHeading,
}: {
  language?: Language;
  blockId?: string;
  blockStyle?: CSSProperties;
  customHeading?: string;
} = {}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;

  return (
    <section
      className="section firm-videos"
      id="videos"
      aria-labelledby="videos-title"
      data-cms-block-id={blockId}
      data-cms-block-type={blockId ? 'rich-text' : undefined}
      style={blockStyle}
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <SectionEyebrow>VIDEOS</SectionEyebrow>
            {customHeading ? <h2 id="videos-title">{customHeading}</h2> : <MaskTitle id="videos-title">{t("Entrevistas y presentación")}</MaskTitle>}
          </div>
          <a className="text-link" href="https://www.youtube.com/@Bustosip">
            {t("Canal de la firma")} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="firm-video-grid">
          {videos.map(({ id, category, title, description }) => (
            <article className="firm-video" key={id}>
              <iframe
                // Ruffle can add data-ruffle-polyfilled before React hydrates the iframe.
                suppressHydrationWarning
                src={`https://www.youtube-nocookie.com/embed/${id}`}
                title={t(title)}
                loading="lazy"
                allow="encrypted-media; picture-in-picture"
                allowFullScreen
              />
              <div className="firm-video-copy">
                <SectionEyebrow>{t(category)}</SectionEyebrow>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
                <a className="text-link" href={`https://www.youtube.com/watch?v=${id}`}>
                  {t("Ver en YouTube")} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
