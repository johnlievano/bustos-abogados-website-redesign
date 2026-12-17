import { LocalizedLink as Link } from '@/components/language-provider';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionEyebrow } from '@/components/site';
import { AutoriaArticleEnd } from '@/components/autoria-end';
import { resourceArticles } from '@/lib/autoria';
import type { Language } from '@/lib/i18n';
import { translationFor } from '@/lib/i18n-server';

export async function ResourceArticle({ slug, language }: { slug: string; language: Language }) {
  const t = await translationFor(language);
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
