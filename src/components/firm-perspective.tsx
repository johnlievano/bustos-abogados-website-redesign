// código nuevo edizon
import type { CSSProperties } from 'react';
import { getTranslation, translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import Image, { getImageProps } from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUpRight, Check, Globe2, GraduationCap, ShieldCheck } from 'lucide-react';
import { MaskTitle } from '@/components/mask-title';

const reasons = [
  { Icon: Globe2, title: 'Colombia y Estados Unidos', detail: 'Asesoría en ambos mercados y colaboración con firmas aliadas cuando un proyecto requiere apoyo en otras jurisdicciones.' },
  { Icon: GraduationCap, title: 'Formación jurídica y contable', detail: 'El equipo reúne experiencia en gestión de intangibles y derecho tributario. Henry Bustos cuenta con un LL.M. de Fordham School of Law.' },
  { Icon: ShieldCheck, title: 'Protección durante todo el ciclo', detail: 'La firma acompaña desde la identificación de los activos hasta su registro, mantenimiento y defensa en caso de controversia.' },
];

const services = [
  'Búsqueda de antecedentes marcarios',
  'Registro y vigilancia ante la SIC y la USPTO',
  'Respuesta a requerimientos y oposiciones',
  'Mantenimiento y renovaciones',
  'Representación de marcas y cancelaciones por falta de uso',
  'Asesoría en derechos de autor y software',
];

// código nuevo edizon
export async function FirmPerspective({
  language,
  blockId,
  blockStyle,
  customHeading,
  customIntro,
}: {
  language?: Language;
  blockId?: string;
  blockStyle?: CSSProperties;
  customHeading?: string;
  customIntro?: string;
} = {}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;
  const mapAlt = t("Mapa ilustrado con una conexión entre Florida y Colombia");
  const { props: tabletMap } = getImageProps({
    src: '/images/alcance-internacional-tablet.webp',
    alt: mapAlt,
    width: 1000,
    height: 1500,
    sizes: '42vw',
  });

  return (
    <section
      className="perspective-section firm-perspective"
      id="por-que-bustos"
      aria-labelledby="firm-perspective-title"
      data-cms-block-id={blockId}
      data-cms-block-type={blockId ? 'rich-text' : undefined}
      style={blockStyle}
    >
      <div className="container">
        <header className="firm-perspective-heading">
          {customHeading
            ? <h2 id="firm-perspective-title">{customHeading}</h2>
            : <MaskTitle id="firm-perspective-title">{t("¿Por qué elegir a Bustos Abogados?")}</MaskTitle>}
          <p>{customIntro || t("Asesoría en propiedad intelectual con experiencia local y alcance internacional.")}</p>
        </header>
        <div className="perspective-grid">
          <div className="perspective-copy">
            <ul className="firm-reasons">
              {reasons.map(({ Icon, title, detail }) => (
                <li key={t(title)}><Icon size={21} aria-hidden="true" /><div><h3>{t(title)}</h3><p>{t(detail)}</p></div></li>
              ))}
            </ul>
            <a className="firm-directory" href="https://legalrank.com.co/b/bustos-abogados-propiedad-intelectual/">
              <Image src="/images/legalrank-bronce.webp" alt={t("Sello LegalRank 2026 de Bustos Abogados, categoría Bronce")} width={478} height={514} />
              <span className="firm-directory-copy">
                <strong>{t("LegalRank · Categoría Bronce")}</strong>
                <span>{t("Ver perfil de la firma")} <ArrowUpRight size={15} aria-hidden="true" /></span>
              </span>
            </a>
          </div>
          <figure className="reach-graphic">
            {/* código nuevo edizon: separa la imagen del mapa respecto a figcaption para poder mover el texto libremente */}
            <div className="reach-graphic-media">
              <picture>
                <source media="(768px <= width <= 1024px)" srcSet={tabletMap.srcSet} sizes={tabletMap.sizes} />
                <Image src="/images/alcance-internacional.webp" alt={mapAlt} fill sizes="(width < 768px) 94vw, (max-width: 1320px) 44vw, 555px" />
              </picture>
            </div>
            <figcaption>Bogotá, Colombia <span aria-hidden="true">·</span> {t("Fort Lauderdale, Estados Unidos")}</figcaption>
          </figure>
        </div>
        <div className="portfolio-services">
          <div>
            <h3>{t("Gestión de marcas y otros activos")}</h3>
            <Link href="/contacto" className="text-link">{t("Hablemos de su portafolio")} <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <ul>
            {services.map(service => <li key={t(service)}><Check size={16} aria-hidden="true" />{t(service)}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
