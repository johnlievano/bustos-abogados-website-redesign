import Template from '@/components/pages/areas-de-practica';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/areas-de-practica', language);
  if (cms) return cms;

  return {title:t("Áreas de práctica"),description:t("Explore la asesoría de Bustos Abogados en marcas, patentes, derechos de autor, litigios, derecho tributario y asuntos civiles y comerciales.")};
}
export default async function Areas(){
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/areas-de-practica', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
