import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { archiveSearch, archiveSelection, type ArchiveQuery } from '@/lib/archive-query';
import { getTranslation } from '@/lib/i18n-server';
import { LocalizedLink as Link } from '@/components/language-provider';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionEyebrow } from '@/components/site';
import { AutoriaArticleEnd } from '@/components/autoria-end';
import { resourceArticles } from '@/lib/autoria';

type ArticleProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ArticleProps): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const { slug } = await params;
const cms=await managedMetadata('/recursos/'+slug,language);if(cms)return cms;

  const article = resourceArticles.find(entry => entry.slug === slug);
  return { title: t(article?.title ?? 'AutorIA Blog'), description: article ? t(article.description) : undefined };
}

export default async function ArticlePage({ params, searchParams }: ArticleProps & { searchParams: Promise<ArchiveQuery> }) {
  const { language, t } = await getTranslation();

  const { slug } = await params;
  const cms = await managedDocument('/recursos/' + slug, language);
  if (cms) {
    // código nuevo edizon
    const { page, category, q } = archiveSelection(await searchParams);
    return <CmsPage document={cms} archiveReturn={archiveSearch(page, category, q)}/>;
  }

  const article = resourceArticles.find(entry => entry.slug === slug);
  if (!article) notFound();

  const backHref = 'legacyPath' in article ? '/recursos#archive-title' : '/recursos';

  return (
    <main>
      <section className="article-hero">
        <div className="container article-hero-inner">
          <Link href={backHref} className="back-link">
            <ArrowLeft size={16} aria-hidden="true" /> AutorIA Blog
          </Link>
          <SectionEyebrow>{t(article.category)}</SectionEyebrow>
          <h1>{t(article.title)}</h1>
          <p>{t(article.description)}</p>
          <span>{article.read} {t("DE LECTURA · BUSTOS ABOGADOS")}</span>
        </div>
      </section>
      <section className="simple-section">
        <div className="container reading-layout">
          <article className="article-body">
            {article.body.map(paragraph => <p key={t(paragraph)}>{t(paragraph)}</p>)}
            <div className="article-source">
              <strong>{t("Sobre este recurso")}</strong>
              <p>{t("Esta publicación ofrece información general. Los requisitos pueden variar según la jurisdicción y el caso.")}</p>
            </div>
          </article>
          <aside className="reading-aside">
            <span>{t("¿TIENE UN CASO ESPECÍFICO?")}</span>
            <h3>{t("Hablemos de su situación.")}</h3>
            <p>{t("Una consulta permite revisar las circunstancias de su caso.")}</p>
            <Link href="/contacto" className="button button-burgundy">
              {t("Contactar al equipo")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
      <AutoriaArticleEnd article={article} />
    </main>
  );
}
