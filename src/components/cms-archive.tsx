import { cmsArticles, cmsPath, cmsTaxonomy } from '@/lib/cms';
import { CmsImage, cmsCardImageSizes } from '@/components/cms-image';
import { translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import { ArrowRight } from 'lucide-react';

import { archiveSearch, archiveSelection, type ArchiveQuery } from '@/lib/archive-query';

export async function CmsArchive({ language, title, query = {}, preview = false }: {
  language: Language; title?: string; query?: ArchiveQuery; preview?: boolean;
}) {
  const t = await translationFor(language);
  // código nuevo edizon
  const { page, category, q } = archiveSelection(query);
  const returnSearch = archiveSearch(page, category, q);
  const [articles, taxonomy] = await Promise.all([cmsArticles(language, page, category, q), cmsTaxonomy(language)]);
  const path = cmsPath('/recursos', language);
  const archivePath = '#archive-title';
  const categories = taxonomy?.items.filter(item => item.kind === 'CATEGORY') ?? [];
  const validCategory = categories.some(item => item.slug === category) ? category : '';
  const pageLink = (number: number) => path + '?' + new URLSearchParams({ page: String(number), ...(validCategory && { categoria: validCategory }), ...(q && { q }) }) + archivePath;
  return <section className="section autoria-catalogue" aria-labelledby="archive-title"><div className="container">
      <h2 id="archive-title">{title || t('Archivo AutorIA')}</h2>
      <form action={path + archivePath} className="autoria-archive-filter">
        <label>
          <span>{t('Buscar')}</span>
          <input type="search" name="q" defaultValue={q} maxLength={120} placeholder={t('Buscar por palabra clave')} disabled={preview} />
        </label>
        <label>
          <span>{t('Categoría')}</span>
          <select name="categoria" defaultValue={validCategory} disabled={preview}>
            <option value="">{t('Todas')}</option>
            {categories.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <button className="button button-burgundy" disabled={preview}>{t('Filtrar')}</button>
      </form>
      {articles?.items.length ? <div className="article-grid">{articles.items.map(item => {
        const image = item.metadata.featuredImage;
        const labels = item.metadata.taxonomies?.filter(term => term.kind === 'CATEGORY').map(term => term.name);
        return <a className="article-card" key={item.path} href={item.path + (preview ? '' : returnSearch)}>
          {image && <div className="article-art article-cover"><CmsImage item={{ ...image, alt: image.alt || item.metadata.title }} sizes={cmsCardImageSizes}
            style={{ display: 'block', width: '100%', height: '100%' }}/></div>}
          {!!labels?.length && <div className="article-meta">{labels.join(' · ')}</div>}
          <h3>{item.metadata.title}</h3><p>{item.metadata.seo.description}</p>
          <span className="article-read">{t('Leer artículo')} <ArrowRight size={17} aria-hidden="true"/></span>
        </a>;
      })}</div> : <div>
        <p>{t('No hay artículos para esta selección.')}</p>
        {!preview && (category || q || page !== '1') && <a href={path + archivePath}>
          {language === 'en' ? 'View all articles' : 'Ver todos los artículos'}
        </a>}
      </div>}
      {articles && (articles.page > 1 || articles.page * articles.pageSize < articles.total) && <nav aria-label={t('Páginas de resultados')}>
        {articles.page > 1 && <a href={pageLink(articles.items.length ? articles.page - 1 : 1)}>{t('Anterior')}</a>}
        {articles.page * articles.pageSize < articles.total && <a href={pageLink(articles.page + 1)}>{t('Siguiente')}</a>}
      </nav>}
    </div></section>;
}
