import Template from '@/components/pages/inicio';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/', language);
  if (cms) return cms;

  return {title:t("Bustos Abogados | Propiedad intelectual con perspectiva internacional"),description:t("Asesoría en marcas, patentes, derechos de autor y litigios de propiedad intelectual en Colombia y Estados Unidos. Conozca a Bustos Abogados.")};
}
export default async function HomePage(){
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
