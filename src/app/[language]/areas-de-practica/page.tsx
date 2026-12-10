import { getTranslation } from '@/lib/i18n-server';
import { HomeContact } from '@/components/home-contact';
import type { Metadata } from 'next';
import { practices } from '@/lib/content';
import { PageHero, PracticeCard, SectionEyebrow } from '@/components/site';
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {title:t("Áreas de práctica"),description:t("Explore la asesoría de Bustos Abogados en marcas, patentes, derechos de autor, litigios, derecho tributario y asuntos civiles y comerciales.")};
}
export default async function Areas(){
  const { t } = await getTranslation();
return <main><PageHero eyebrow={t("NUESTROS SERVICIOS")} title={t("Cada idea merece una estrategia propia.")} description={t("Encuentre el área relacionada con su necesidad. Si no sabe por dónde empezar, cuéntenos brevemente su situación.")}/><section className="simple-section"><div className="container"><div className="area-intro"><SectionEyebrow>{t("EXPLORAR POR NECESIDAD")}</SectionEyebrow><p className="lead">{t("Protección, gestión y defensa de activos intangibles, con prácticas complementarias para las decisiones que los rodean.")}</p></div><div className="practices-grid">{practices.map((p,i)=><PracticeCard key={p.slug} practice={p} index={i}/>)}</div><p className="area-disclaimer">{t("La información de estas páginas es general y no sustituye una evaluación jurídica de su caso.")}</p></div></section><HomeContact /></main>}
