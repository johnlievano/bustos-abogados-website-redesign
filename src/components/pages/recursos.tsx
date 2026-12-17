import { getTranslation } from '@/lib/i18n-server';
import { LocalizedLink as Link } from '@/components/language-provider';

import { ArrowRight } from 'lucide-react';
import { ArchiveGrid } from "../archive-grid";
import { ArticleCard } from '@/components/article-card';
import { AutoriaServicesEnd } from '@/components/autoria-end';
import { ntn24Interview } from '@/components/firm-videos';
import { InterviewPlayer } from '@/components/interview-player';
import { MaskTitle } from '@/components/mask-title';
import { ContactBand, SectionEyebrow } from '@/components/site';
import { archiveArticlesFor } from '../published-cards';

const description = 'Artículos y entrevistas sobre propiedad intelectual, inteligencia artificial y asuntos empresariales en Colombia y Estados Unidos.';



export default async function Recursos() {
  const { t, language } = await getTranslation();
  const resourceArticles = await archiveArticlesFor(language);

  return (
    <main className="autoria-page">
      <header className="autoria-masthead">
        <div className="container autoria-masthead-inner">
          <div>
            <SectionEyebrow>BUSTOS ABOGADOS</SectionEyebrow>
            <MaskTitle as="h1">AutorIA Blog</MaskTitle>
          </div>
          <p>{t(description)}</p>
        </div>
      </header>
      <section className="autoria-feature" aria-labelledby="autoria-feature-title">
        <div className="container autoria-feature-inner">
          <div className="autoria-feature-copy">
            <SectionEyebrow>{t(ntn24Interview.category)}</SectionEyebrow>
            <MaskTitle id="autoria-feature-title">{t(ntn24Interview.title)}</MaskTitle>
            <p>{t(ntn24Interview.description)}</p>
          </div>
          <InterviewPlayer id={ntn24Interview.id} title={t(ntn24Interview.title)} />
        </div>
      </section>
      <section className="simple-section autoria-catalogue" aria-labelledby="archive-title">
        <div className="container">
          <div className="autoria-catalogue-heading">
            <MaskTitle id="archive-title">{t("Archivo AutorIA")}</MaskTitle>
            <Link href="/areas-de-practica" className="text-link">{t("Explorar áreas de práctica")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ArchiveGrid entries={resourceArticles.map(a=>({category:t(a.category),text:[t(a.category),t(a.title),t(a.description)].join(" ")}))}>
            {resourceArticles.map(article => (
              <ArticleCard
                key={article.slug}
                article={article}
              />
            ))}
          </ArchiveGrid>
          <div className="resource-faq">
            <div>
              <h3>{t("¿Busca una respuesta breve?")}</h3>
              <p>{t("Consulte dudas comunes sobre marcas, protección territorial y cómo iniciar una conversación con la firma.")}</p>
            </div>
            <Link href="/preguntas-frecuentes" className="button button-burgundy">{t("Ver preguntas frecuentes")} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
      <AutoriaServicesEnd />
      <ContactBand />
    </main>
  );
}
