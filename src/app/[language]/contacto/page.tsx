import { getTranslation } from '@/lib/i18n-server';
import { MaskTitle } from '@/components/mask-title';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { ContactFormWithTopic } from '@/components/contact-form';
import { PageHero, SectionEyebrow } from '@/components/site';
import { contact, offices } from '@/lib/content';
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {title:t("Contacto"),description:t("Contacte a Bustos Abogados para conversar sobre marcas, propiedad intelectual y otros asuntos jurídicos. Correo, teléfono y formulario de consulta.")};
}
export default async function Contacto(){
  const { t } = await getTranslation();
return <main><PageHero eyebrow={t("ESTAMOS PARA ESCUCHARLE")} title={t("Empecemos por una conversación.")} description={t("Cuéntenos lo esencial de su necesidad. Puede escribirnos, llamarnos o utilizar el formulario de contacto.")}/><section className="simple-section contact-page-section"><div className="container contact-layout"><div className="contact-details"><SectionEyebrow>{t("CONTACTO DIRECTO")}</SectionEyebrow><MaskTitle accent={t("contactarnos.")}>{t("Elija cómo desea")}</MaskTitle><p>{t("Si tiene un plazo próximo, menciónelo al contactar. Evite enviar información confidencial en su primer mensaje.")}</p><a className="contact-method" href={`mailto:${contact.email}`}><span className="method-icon"><Mail size={22}/></span><span><small>{t("ESCRÍBANOS")}</small><strong>{contact.email}</strong></span><ArrowUpRight size={18}/></a><a className="contact-method" href={`tel:${contact.tel}`}><span className="method-icon"><Phone size={22}/></span><span><small>COLOMBIA</small><strong>{contact.phone}</strong></span><ArrowUpRight size={18}/></a><a className="contact-method" href={`tel:${contact.usTel}`}><span className="method-icon"><Phone size={22}/></span><span><small>{t("ESTADOS UNIDOS")}</small><strong>{contact.usPhone}</strong></span><ArrowUpRight size={18}/></a><a className="contact-method" href={contact.whatsapp} target="_blank" rel="noopener noreferrer"><span className="method-icon"><BrandIcon name="WhatsApp" size={22} /></span><span><small>WHATSAPP</small><strong>{t("Escribir al equipo")}</strong></span><ArrowUpRight size={18}/></a><div className="contact-locations" id="ubicaciones"><MapPin size={18} aria-hidden="true"/><div>{offices.map(({ city, address, map }) => <a href={map} key={city}><strong>{t(city)}</strong><br/>{address} <ArrowUpRight size={14} aria-hidden="true"/></a>)}</div></div></div><div><Suspense fallback={<div className="contact-form">{t("Cargando formulario...")}</div>}><ContactFormWithTopic/></Suspense></div></div></section></main>}
