import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { isLanguage } from '@/lib/i18n';

type Props = { params: Promise<{ language: string; path: string[] }> };
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { language, path } = await params;
  if (!isLanguage(language)) notFound();
  return await managedMetadata('/' + path.join('/'), language) ?? {};
}

export default async function CmsRoute({ params }: Props) {
  const { language, path } = await params;
  if (!isLanguage(language)) notFound();
  const document = await managedDocument('/' + path.join('/'), language);
  if (!document) notFound();
  return <CmsPage document={document}/>;
}
