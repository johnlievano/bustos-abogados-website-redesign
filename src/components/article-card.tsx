import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { articles } from '@/lib/content';

const covers: Record<string, string> = {
  'registrar-marca-colombia': '/images/registro-colombia.webp',
  'marca-y-camara-de-comercio': '/images/empresa-y-marca.webp',
  'marca-estados-unidos': '/images/registro-estados-unidos.webp',
};

type ArticlePreview = Pick<(typeof articles)[number], 'slug' | 'category' | 'read' | 'title' | 'description'> & { legacyPath?: string; cover?: string };

export async function ArticleCard({ article }: { article: ArticlePreview }) {
  const { t } = await getTranslation();

  const { slug, category, read, title, description } = article;
  const image = article.cover ?? (article.legacyPath ? `/images/autoria/${slug}.webp` : covers[slug]);
  return (
    <Link href={`/recursos/${slug}`} className="article-card">
      <div className={slug === 'codigo-fuente' ? 'article-art article-cover article-cover-symbol' : 'article-art article-cover'}>
        {image && <Image unoptimized={Boolean(article.cover)} src={image} alt="" fill sizes="(max-width: 700px) 94vw, (max-width: 850px) 46vw, (max-width: 1320px) 31vw, 400px" />}
        <ArrowUpRight size={19} aria-hidden="true" />
      </div>
      <div className="article-meta">{t(category)} <span>·</span> {read} {t("DE LECTURA")}</div>
      <h3>{t(title)}</h3>
      <p>{t(description)}</p>
      <span className="article-read">{t("Leer artículo")} <ArrowRight size={17} aria-hidden="true" /></span>
    </Link>
  );
}
