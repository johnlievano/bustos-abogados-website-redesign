import Template from '@/components/pages/contacto';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/contacto', language);
  if (cms) return cms;

  return {title:t("Contacto"),description:t("Contacte a Bustos Abogados para conversar sobre marcas, propiedad intelectual y otros asuntos jurídicos. Correo, teléfono y formulario de consulta.")};
}
export default async function Contacto(){
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/contacto', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
