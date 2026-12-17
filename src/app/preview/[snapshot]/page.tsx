import { ArticleCanvas } from '@/components/article-canvas';
import { notFound } from 'next/navigation';
// código nuevo edizon
import { cmsSettings } from '@/lib/cms';
import { loadPreview, resolvedPreviewParent } from '@/lib/cms-preview';
import { CmsArchive } from '@/components/cms-archive';
import { CmsPage } from '@/components/cms-document';
import { Header } from '@/components/site';
import { Footer } from '@/components/site-footer';
import { LanguageProvider } from '@/components/language-provider';
import { PreviewVisualEditBridge } from '@/components/preview-visual-edit-bridge';
import { SiteAnnouncementsRenderer } from '@/components/site-announcements-renderer';

export const metadata = { title: 'Vista previa privada', robots: { index: false, follow: false } };

// código nuevo edizon
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ snapshot: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { snapshot } = await params;
  const readonly = (await searchParams)?.mode === 'readonly';
  const document = await loadPreview(snapshot);
  if (!document) notFound();
  const parentOrigin = resolvedPreviewParent();
  const settings = await cmsSettings(document.locale);
  if ((await searchParams).mode==='article' && document.metadata.kind==='ARTICLE') {
    return <LanguageProvider language={document.locale}>
      <CmsPage document={document} preview articleEditor />
      <ArticleCanvas origin={parentOrigin}/>
    </LanguageProvider>
  }
  return <LanguageProvider language={document.locale} previewPath={document.path}>
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="top-bar" preview currentPath={document.path} />
    <Header settings={settings} />
    <CmsPage document={document} preview renderArchive={title =>
      <CmsArchive language={document.locale} title={title} preview/>}/>
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="before-footer" preview currentPath={document.path} />
    <Footer language={document.locale} settings={settings} />
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="floating-bottom" preview currentPath={document.path} />
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="modal" preview currentPath={document.path} />
    {!readonly && <PreviewVisualEditBridge parentOrigin={parentOrigin}/>}
  </LanguageProvider>;
}
