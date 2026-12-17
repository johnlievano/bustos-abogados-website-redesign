import { ResourceArticle } from '@/components/resource-article';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { archiveSearch, archiveSelection, type ArchiveQuery } from '@/lib/archive-query';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';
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
  const { language } = await getTranslation();

  const { slug } = await params;
  const cms = await managedDocument('/recursos/' + slug, language);
  if (cms) {
    // código nuevo edizon
    const { page, category, q } = archiveSelection(await searchParams);
    return <CmsPage document={cms} archiveReturn={archiveSearch(page, category, q)}/>;
  }

  return <ResourceArticle slug={slug} language={language} />;
}
