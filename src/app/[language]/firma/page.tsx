import Template from '@/components/pages/firma';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { language, t } = await getTranslation();
  const cms = await managedMetadata('/firma', language);
  if (cms) return cms;

  return {
  title: t("Nosotros | La firma y el equipo"),
  description: t("Conozca el equipo de Bustos Abogados y su experiencia en propiedad intelectual y derecho tributario, con alcance en Colombia y Estados Unidos."),
};
}

export default async function Firma() {
  const { language, t } = await getTranslation();
  const cms = await managedDocument('/firma', language);
  if (cms) return <CmsPage document={cms}/>;
  return <Template/>;
}
