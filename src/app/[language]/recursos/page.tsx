import Template from '@/components/pages/recursos';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { CmsArchive } from '@/components/cms-archive';
import type { ArchiveQuery } from '@/lib/archive-query';
const description = 'Artículos y entrevistas sobre propiedad intelectual, inteligencia artificial y asuntos empresariales en Colombia y Estados Unidos.';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/recursos', language);
  if (cms) return cms;

  return { title: 'AutorIA Blog', description: t(description) };
}

export default async function Recursos({ searchParams }: { searchParams: Promise<ArchiveQuery> }) {
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/recursos', language);
  if (cms) {
    const query = await searchParams;
    if (Object.keys(query).length) return <CmsPage document={cms} renderArchive={title => <CmsArchive language={language} title={title} query={query}/>}/>;
    return <CmsPage document={cms}/>;
  }
  return <Template/>;
}
