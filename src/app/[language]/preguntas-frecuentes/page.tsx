import Template from '@/components/pages/preguntas-frecuentes';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/preguntas-frecuentes', language);
  if (cms) return cms;

  return {
  title: t("Preguntas frecuentes"),
  description: t("Respuestas sobre registro de marcas, patentes y derechos de autor en Colombia y otros mercados."),
};
}

export default async function FAQ() {
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/preguntas-frecuentes', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
