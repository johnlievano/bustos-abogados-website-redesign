import { getTranslation } from '@/lib/i18n-server';
import { FirmPerspective } from '@/components/firm-perspective';
import { ClientTestimonials } from '@/components/client-testimonials';
import { ClientLogos } from '@/components/client-logos';
import { HomeContact } from '@/components/home-contact';
import { PressMentions } from '@/components/press-mentions';
import { MaskTitle } from '@/components/mask-title';
import { ArticleCard } from '@/components/article-card';
import { HomeHero } from '@/components/home-hero';
import { FirmVideos } from '@/components/firm-videos';
import { TeamProfiles } from '@/components/team-profiles';
import { LocalizedLink as Link } from '@/components/language-provider';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { articles } from '@/lib/content';
import { SectionEyebrow, PracticeCard, ArrowLink } from '@/components/site';

const homeServices = [
  { slug: 'marcas', icon: 'registered', title: 'Registro de marcas con abogados expertos', short: 'Le asesoramos para obtener derechos exclusivos sobre su marca.' },
  { slug: 'litigios', icon: 'shield', title: 'Asesoría y litigio estratégico', short: 'Asesoría y representación en marcas, patentes, derechos de autor y otras áreas del derecho.' },
  { slug: 'patentes-y-secretos', icon: 'spark', title: 'Asesoría en patentes', short: 'Le ayudamos a proteger invenciones, modelos de utilidad y diseños industriales.' },
  { slug: 'patentes-y-secretos', icon: 'lock', title: 'Secretos empresariales', short: 'Definimos con usted una estrategia para proteger la información confidencial de su empresa.' },
  { slug: 'derechos-de-autor', icon: 'copyright', title: 'Derechos de autor', short: 'Le asesoramos para proteger sus obras.' },
  { slug: 'civil-comercial', icon: 'briefcase', title: 'Más servicios', short: 'Derecho civil, comercial y administrativo, y contratación estatal en infraestructura y energía.' },
];

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {title:t("Bustos Abogados | Propiedad intelectual con perspectiva internacional"),description:t("Asesoría en marcas, patentes, derechos de autor y litigios de propiedad intelectual en Colombia y Estados Unidos. Conozca a Bustos Abogados.")};
}
export default async function HomePage(){
  const { t } = await getTranslation();
return <main className="editorial-home">
 <HomeHero/>
 <ClientLogos/>
 <section className="section services-section" id="servicios"><div className="container"><div className="section-heading"><div><MaskTitle>{t("Nuestros servicios")}</MaskTitle></div><p>{t("Cada activo tiene una historia y una necesidad distinta. Explore nuestras áreas de práctica para encontrar el acompañamiento que busca.")}</p></div><div className="practices-grid">{homeServices.map((service, index) => <PracticeCard key={service.title} practice={service} index={index} fromHome />)}</div><div className="section-end"><ArrowLink href="/areas-de-practica">{t("Ver todas las áreas de práctica")}</ArrowLink></div></div></section>
 <FirmPerspective/>
 <section className="section process-section" id="proceso" aria-labelledby="process-title"><div className="process-mark" aria-hidden="true">{t("CONSULTA")}</div><div className="container"><div className="section-heading"><div><SectionEyebrow>{t("EMPEZAR ES SENCILLO")}</SectionEyebrow><MaskTitle id="process-title" accent={t("paso a paso.")}>{t("Su consulta,")}</MaskTitle></div><p>{t("No necesita tener todas las respuestas. Una primera conversación nos permite conocer el asunto y orientar los siguientes pasos.")}</p></div><ol className="process-grid"><li><span className="process-number" aria-hidden="true">01</span><h3>{t("Cuéntenos su necesidad")}</h3><p>{t("Describa brevemente qué desea proteger o qué situación necesita resolver.")}</p></li><li><span className="process-number" aria-hidden="true">02</span><h3>{t("Comparta el contexto")}</h3><p>{t("Indique el país relacionado, el estado del asunto y cualquier fecha importante.")}</p></li><li><span className="process-number" aria-hidden="true">03</span><h3>{t("Conversemos")}</h3><p>{t("Contacte al equipo para explorar qué tipo de acompañamiento podría necesitar.")}</p></li></ol><Link href="/contacto" className="button button-gold">{t("Iniciar una conversación")} <ArrowUpRight size={18}/></Link><div className="process-strip" aria-hidden="true"><span>{t("Necesidad")}</span><span>{t("Contexto")}</span><span>{t("Conversación")}</span></div></div></section>
 <section className="team-section" id="equipo-inicio"><div className="container"><div className="section-heading team-heading"><div><SectionEyebrow>{t("EL EQUIPO")}</SectionEyebrow><MaskTitle accent={t("detrás de la firma.")}>{t("Conozca a quienes están")}</MaskTitle></div><ArrowLink href="/firma">{t("Más sobre nuestro equipo")}</ArrowLink></div><TeamProfiles/></div></section>
 <ClientTestimonials/>
 <FirmVideos/>
 <section className="section resources-section" id="recursos-inicio"><div className="container"><div className="section-heading"><div><SectionEyebrow>{t("IDEAS QUE ACLARAN")}</SectionEyebrow><MaskTitle accent={t("con más información.")}>{t("Recursos para decidir")}</MaskTitle></div><ArrowLink href="/recursos">{t("Ver todos los recursos")}</ArrowLink></div><div className="article-grid">{articles.map(article => <ArticleCard key={article.slug} article={article}/>)}</div><div className="faq-teaser"><div><span className="faq-badge">?</span><div><h3>{t("¿Tiene una pregunta frecuente?")}</h3><p>{t("Reunimos respuestas claras a dudas comunes sobre marcas, derechos de autor y consultas iniciales.")}</p></div></div><ArrowLink href="/preguntas-frecuentes">{t("Consultar preguntas frecuentes")}</ArrowLink></div></div></section>
 <PressMentions/>
 <HomeContact/>
 </main>}
