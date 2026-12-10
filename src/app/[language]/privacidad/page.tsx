import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUpRight } from 'lucide-react';
import { PageHero, SectionEyebrow } from '@/components/site';
import { contact } from '@/lib/content';
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {title:t("Privacidad — pendiente de confirmación"),description:t("Información sobre el estado pendiente de confirmación de la política de privacidad de Bustos Abogados."),robots:{index:false,follow:true}};
}
export default async function Privacidad(){
  const { t } = await getTranslation();
return <main><PageHero eyebrow={t("INFORMACIÓN IMPORTANTE")} title={t("Política de privacidad pendiente.")} description={t("La firma debe confirmar y aprobar su política de tratamiento de datos personales antes de la publicación definitiva de esta nueva web.")}/><section className="simple-section"><div className="container privacy-copy"><SectionEyebrow>TRANSPARENCIA</SectionEyebrow><h2>{t("Qué falta por confirmar")}</h2><p>{t("Esta página no pretende sustituir una política de privacidad vigente. Antes de publicar el sitio, Bustos Abogados debe proporcionar o aprobar el texto legal aplicable, incluyendo responsable del tratamiento, finalidades, derechos de los titulares, plazos de conservación y canales para ejercer derechos.")}</p><p>{t("El formulario de esta versión guarda nombre, correo, teléfono opcional, tema, país relacionado y mensaje para gestionar la consulta. No incluya documentos ni datos confidenciales. Para consultas sobre sus datos, escriba a")} <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p><Link href="/contacto" className="text-link">{t("Volver a contacto")} <ArrowUpRight size={18}/></Link></div></section></main>}
