import Template from '@/components/pages/privacidad';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/privacidad', language);
  if (cms) return cms;

  return {title:t("Privacidad — pendiente de confirmación"),description:t("Información sobre el estado pendiente de confirmación de la política de privacidad de Bustos Abogados."),robots:{index:false,follow:true}};
}
export default async function Privacidad(){
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/privacidad', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
