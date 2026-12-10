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

export async function AutoriaArticleEnd({ article }: { article: BlogArticle }) {
  const { t } = await getTranslation();

  const group = (category: string) => {
    if (category.toLowerCase().startsWith('marcas')) return 'marcas';
    return category === 'IA y tecnología' ? 'tecnología' : 'empresarial';
  };
  const others = resourceArticles.filter(entry => entry.slug !== article.slug);
  const related = [
    ...others.filter(entry => group(entry.category) === group(article.category)),
    ...others.filter(entry => group(entry.category) !== group(article.category)),
  ].slice(0, 3);

  return (
    <>
      <section className="autoria-contact" aria-labelledby="autoria-contact-title">
        <div className="container autoria-contact-inner">
          <div>
            <MaskTitle id="autoria-contact-title">
              {group(article.category) === 'marcas' ? t("¿Tiene dudas sobre su marca en Colombia o Estados Unidos?") : t("¿Quiere revisar su caso con el equipo?")}
            </MaskTitle>
            <p>{t("Cuéntenos qué necesita resolver. El equipo puede ayudarle a identificar el siguiente paso.")}</p>
            <div className="autoria-contact-links">
              <a className="button button-burgundy" href={contact.whatsapp}>
                <BrandIcon name="WhatsApp" size={19} /> WhatsApp · {contact.phone}
              </a>
              <a className="text-link" href={`mailto:${contact.email}`}>
                <Mail size={18} aria-hidden="true" /> {contact.email}
              </a>
            </div>
            <FirmSocialLinks />
          </div>
          <Image src="/images/alcance-internacional.webp" alt="" width={400} height={400}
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
            <Image src={henryBustos.photo} alt="" width={96} height={96} />
            <div>
              <h2 id="autoria-profile-title">{t("Sobre Henry Bustos")}</h2>
              <p>{t(henryBustos.bio)}</p>
              <Link href={`/firma#${henryBustos.id}`} className="text-link">{t("Ver perfil de Henry Bustos")} <ArrowRight size={16} aria-hidden="true" /></Link>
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
