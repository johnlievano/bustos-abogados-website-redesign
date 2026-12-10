import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import type { Metadata } from 'next';
import { ArrowRight, Mail } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { HomeContact } from '@/components/home-contact';
import { MaskTitle } from '@/components/mask-title';
import { PageHero } from '@/components/site';
import { contact, faqs } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {
  title: t("Preguntas frecuentes"),
  description: t("Respuestas sobre registro de marcas, patentes y derechos de autor en Colombia y otros mercados."),
};
}

const resources = [
  { title: 'Patentes', href: '/areas-de-practica/patentes-y-secretos', image: '/images/faq-patentes.webp', action: 'Explorar patentes' },
  { title: 'Marcas', href: '/areas-de-practica/marcas', image: '/images/autoria/expandir-un-producto-o-servicio-a-estados-unidos.webp', action: 'Explorar marcas' },
  { title: 'Derechos de autor', href: '/areas-de-practica/derechos-de-autor', image: '/images/faq-derechos-de-autor.webp', action: 'Explorar derechos de autor' },
];

const otherQuestions = [
  {
    q: '¿Qué es una patente?',
    a: 'Es un derecho exclusivo que se concede sobre una invención que cumple los requisitos aplicables. Puede proteger un producto o un procedimiento durante un tiempo limitado y tiene alcance territorial. En Colombia, la solicitud se presenta ante la Superintendencia de Industria y Comercio.',
  },
  {
    q: '¿Qué son los derechos de autor?',
    a: 'Protegen la forma original en que se expresa una creación, como un libro, una fotografía, una película o un programa de software. En Colombia, la protección nace con la creación de la obra. Su inscripción ante la Dirección Nacional de Derecho de Autor puede servir como medio de prueba.',
  },
];

async function QuestionList({ items, numbered = false }: { items: typeof faqs; numbered?: boolean }) {
  const { t } = await getTranslation();
  return (
    <div className="faq-list">
      {items.map(({ q, a }, index) => (
        <details key={t(q)} className="faq-item">
          <summary>
            {numbered && <span className="faq-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
            <span>{t(q)}</span>
            <span className="faq-plus" aria-hidden="true">+</span>
          </summary>
          <p>{t(a)}</p>
        </details>
      ))}
    </div>
  );
}

export default async function FAQ() {
  const { t } = await getTranslation();

  return (
    <main>
      <PageHero
        eyebrow={t("PREGUNTAS FRECUENTES")}
        title={t("Buenas preguntas. Respuestas claras.")}
        description={t("Resuelva sus dudas sobre el registro de marcas, las patentes y la protección de obras.")}
      />
      <section className="simple-section autoria-catalogue faq-resources" aria-labelledby="faq-resources-title">
        <div className="container">
          <div className="autoria-catalogue-heading">
            <MaskTitle id="faq-resources-title">{t("Recursos digitales")}</MaskTitle>
            <Link href="/recursos" className="text-link">{t("Ver AutorIA Blog")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="article-grid">
            {resources.map(({ title, href, image, action }) => (
              <Link href={href} className="article-card" key={href}>
                <div className="article-art article-cover">
                  <Image src={image} alt="" fill sizes="(max-width: 620px) 94vw, (max-width: 850px) 46vw, (max-width: 1320px) 31vw, 400px" />
                  <ArrowRight size={19} aria-hidden="true" />
                </div>
                <h3>{t(title)}</h3>
                <span className="article-read">{t(action)} <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="simple-section faq-section" aria-labelledby="faq-title">
        <div className="container faq-layout">
          <div className="faq-side">
            <MaskTitle id="faq-title">{t("¿Qué es una marca registrada?")}</MaskTitle>
            <p>{t("Conozca qué puede registrar, cómo se realiza el trámite y qué protección obtiene.")}</p>
          </div>
          <QuestionList items={faqs} numbered />
        </div>
      </section>
      <section className="faq-other" aria-labelledby="faq-other-title">
        <div className="container">
          <MaskTitle id="faq-other-title">{t("Patentes y derechos de autor")}</MaskTitle>
          <QuestionList items={otherQuestions} />
        </div>
      </section>
      <section className="autoria-contact" aria-labelledby="faq-contact-title">
        <div className="container autoria-contact-inner">
          <div>
            <MaskTitle id="faq-contact-title">{t("¿Tiene dudas sobre una marca, una patente o una obra?")}</MaskTitle>
            <p>{t("Consulte con el equipo por WhatsApp o correo, o use el formulario que aparece a continuación.")}</p>
            <div className="autoria-contact-links">
              <a className="button button-burgundy" href={contact.whatsapp}>
                <BrandIcon name="WhatsApp" size={19} /> WhatsApp · {contact.phone}
              </a>
              <a className="text-link" href={`mailto:${contact.email}`}>
                <Mail size={18} aria-hidden="true" /> {contact.email}
              </a>
            </div>
          </div>
          <Image src="/images/alcance-internacional.webp" alt="" width={400} height={400}
            sizes="(max-width: 760px) 90vw, 400px" className="autoria-contact-map" />
        </div>
      </section>
      <HomeContact showContactLinks={false} />
    </main>
  );
}
