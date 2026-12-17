import { resourceArticles } from '@/lib/autoria';
import { cmsArticles, cmsEnabled } from '@/lib/cms';
import type { Language } from '@/lib/i18n';

// Keep the original catalogue order and covers. New posts use the same ArticleCard.
export async function archiveArticlesFor(language: Language) {
  if (!cmsEnabled()) return resourceArticles;
  const latest = await cmsArticles(language, '1', '');
  const items = [...(latest?.items ?? [])];
  if (latest && latest.pageSize > 0) {
    for(let page=2; page<=Math.ceil(latest.total/latest.pageSize);page++){
      const next=await cmsArticles(language,String(page),"");
      if(!next?.items.length) break;
      items.push(...next.items);
    }
  }
  const known = new Set(resourceArticles.map(article => article.slug));
  const additions = items.flatMap(({ path, metadata, revision }) => {
    const slug = path.split('/').pop();
    if (!slug || known.has(slug)) return [];
    const hero = revision.blocks.find(block => block.type === 'hero');
    return [{ slug, title: metadata.title, category: metadata.taxonomies?.[0]?.name ?? 'AutorIA Blog',
      read: Math.max(1, Math.ceil(JSON.stringify(revision.blocks).split(/\s+/).length / 220)) + ' MIN',
      description: String(hero?.data.intro ?? metadata.seo.description),
      cover: metadata.featuredImage?.id ? '/cms-media/' + metadata.featuredImage.id : undefined }];
  });
  return [...additions, ...resourceArticles];
}
