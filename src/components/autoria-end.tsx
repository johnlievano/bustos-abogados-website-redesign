import {cmsAsset,type CmsDocument} from '@/lib/cms';
import { SiteAnchor } from './language-provider';
import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowRight, Mail } from 'lucide-react';
import { ArticleCard } from '@/components/article-card';
import { BrandIcon } from '@/components/brand-icon';
import { MaskTitle } from '@/components/mask-title';
import { PracticeCard } from '@/components/site';
import { FirmSocialLinks } from '@/components/site-footer';
import { henryBustos } from '@/components/team-profiles';
import { resourceArticles } from '@/lib/autoria';
import { contact, practices } from '@/lib/content';

type BlogArticle = (typeof resourceArticles)[number];

export async function AutoriaArticleEnd({ article, relatedDocs, fields={},map,profile }: { relatedDocs?:CmsDocument[]|null; fields?:Record<string,string>; map?:string; profile?:string; article: Pick<BlogArticle, "slug" | "category"> }) {
  const { t } = await getTranslation();

  const group = (category: string) => {
    if (category.toLowerCase().startsWith('marcas')) return 'marcas';
    return category === 'IA y tecnología' ? 'tecnología' : 'empresarial';
  };
  const others = resourceArticles.filter(entry => entry.slug !== article.slug);
  const related = relatedDocs ? relatedDocs.map(doc=>{
    const slug=doc.path.split('/').pop()!;
    const hero=doc.revision.blocks.find(b=>b.type==='hero')?.data;
    const original=resourceArticles.find(a=>a.slug===slug);
    return {slug,title:doc.metadata.title,category:doc.metadata.taxonomies?.find(t=>t.kind==='CATEGORY')?.name||String(hero?.eyebrow||original?.category||'AutorIA Blog'),
      description:String(hero?.intro||original?.description||doc.metadata.seo.description),read:original?.read||Math.max(1,Math.ceil(JSON.stringify(doc.revision.blocks).split(/\s+/).length/220))+' min',
      cover:doc.metadata.featuredImage?cmsAsset(doc.metadata.featuredImage):undefined,legacyPath:original&&'legacyPath' in original?String(original.legacyPath):undefined};
  }) : [
    ...others.filter(entry => group(entry.category) === group(article.category)),
    ...others.filter(entry => group(entry.category) !== group(article.category)),
  ].slice(0, 3);

  return (
    <>
      <section className="autoria-contact" aria-labelledby="autoria-contact-title">
        <div className="container autoria-contact-inner">
          <div>
            <MaskTitle id="autoria-contact-title">
              {fields.contactTitle || (group(article.category) === 'marcas' ? t("¿Tiene dudas sobre su marca en Colombia o Estados Unidos?") : t("¿Quiere revisar su caso con el equipo?"))}
            </MaskTitle>
            <p>{fields.contactText || t("Cuéntenos qué necesita resolver. El equipo puede ayudarle a identificar el siguiente paso.")}</p>
            <div className="autoria-contact-links">
              <SiteAnchor className="button button-burgundy" href={fields.phone ? 'https://wa.me/'+fields.phone.replace(/\D/g,'') : contact.whatsapp}>
                <BrandIcon name="WhatsApp" size={19} /> WhatsApp · <span>{fields.phone || contact.phone}</span>
              </SiteAnchor>
              <SiteAnchor className="text-link" href={`mailto:${fields.email || contact.email}`}>
                <Mail size={18} aria-hidden="true" /> <span>{fields.email || contact.email}</span>
              </SiteAnchor>
            </div>
            <FirmSocialLinks />
          </div>
          <Image unoptimized={!!map} src={map||"/images/alcance-internacional.webp"} alt="" width={400} height={400}
            sizes="(max-width: 760px) 90vw, 400px" className="autoria-contact-map" />
        </div>
      </section>
      <section className="simple-section autoria-catalogue" aria-labelledby="autoria-related-title">
        <div className="container">
          <div className="autoria-catalogue-heading">
            <MaskTitle id="autoria-related-title">{t("También le podría interesar")}</MaskTitle>
          </div>
          <div className="article-grid">
            {related.map(entry => <ArticleCard key={entry.slug} article={entry} />)}
          </div>
          <aside className="autoria-profile" aria-labelledby="autoria-profile-title">
            <Image unoptimized={!!profile} src={profile||henryBustos.photo} alt="" width={96} height={96} />
            <div>
              <h2 id="autoria-profile-title">{fields.profileTitle || t("Sobre Henry Bustos")}</h2>
              <p>{fields.profileText || t(henryBustos.bio)}</p>
              <Link href={`/firma#${henryBustos.id}`} className="text-link">{fields.profileLink || t("Ver perfil de Henry Bustos")} <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export async function AutoriaServicesEnd() {
  const { t } = await getTranslation();

  const entertainment = practices.find(practice => practice.slug === 'derechos-de-autor');
  return (
    <section className="simple-section autoria-services" aria-labelledby="autoria-services-title">
      <div className="container">
        <div className="autoria-services-intro">
          <MaskTitle id="autoria-services-title">{t("Asesoría para proyectos creativos y tecnológicos")}</MaskTitle>
          <p>{t("Acompañamos proyectos musicales y audiovisuales en la revisión de contratos, licencias y derechos de imagen. También asesoramos sobre software, publicación de contenidos y usos de inteligencia artificial en producciones creativas.")}</p>
          <Link href={{ pathname: '/contacto', query: { tema: entertainment?.title } }} className="button button-burgundy">
            {t("Consultar sobre un proyecto")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="autoria-catalogue-heading">
          <MaskTitle as="h3">{t("Más servicios")}</MaskTitle>
        </div>
        <div className="practices-grid">
          {practices.map(practice => <PracticeCard key={practice.slug} practice={practice} />)}
        </div>
      </div>
    </section>
  );
}
