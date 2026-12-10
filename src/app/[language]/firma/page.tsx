import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MaskTitle } from '@/components/mask-title';
import { ContactBand, SectionEyebrow } from '@/components/site';
import { TeamProfiles } from '@/components/team-profiles';
import { ExperienceCount } from '@/components/experience-count';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {
  title: t("Nosotros | La firma y el equipo"),
  description: t("Conozca el equipo de Bustos Abogados y su experiencia en propiedad intelectual y derecho tributario, con alcance en Colombia y Estados Unidos."),
};
}

const memberships = ['INTA', 'AIPPI', 'ACPI', 'NYIPLA', 'NYSBA'];

export default async function Firma() {
  const { t } = await getTranslation();

  return (
    <main className="firm-page">
      <header className="page-hero firm-masthead">
        <div className="container firm-masthead-grid">
          <div>
            <SectionEyebrow>{t("CONOZCA LA FIRMA")}</SectionEyebrow>
            <MaskTitle as="h1">{t("Propiedad intelectual e impuestos")}</MaskTitle>
            <p>{t("Asesoría jurídica y contable con alcance en Colombia y Estados Unidos.")}</p>
            <Link className="text-link" href="#equipo">{t("Conozca al equipo")} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="firm-masthead-image">
            <Image src="/images/firma-presentacion.webp" alt="" fill sizes="(max-width: 760px) 94vw, (max-width: 1320px) 50vw, 660px" />
          </div>
        </div>
      </header>

      <section className="simple-section firm-overview" aria-labelledby="firm-approach-title">
        <div className="container firm-overview-grid">
          <div className="firm-overview-copy">
            <SectionEyebrow>{t("NUESTRO ENFOQUE")}</SectionEyebrow>
            <MaskTitle id="firm-approach-title" accent={t("Pensar en perspectiva.")}>{t("Escuchar primero.")}</MaskTitle>
            <p>{t("Partimos de entender su proyecto y diseñamos una estrategia jurídica para la etapa en la que se encuentra. Nuestro equipo reúne experiencia jurídica, contable y técnica en marcas, patentes, derechos de autor y asuntos tributarios.")}</p>
            <p>{t("Desde Colombia acompañamos a empresas que se expanden a Estados Unidos y a firmas extranjeras que necesitan gestionar portafolios de propiedad intelectual en la región. Asesoramos a clientes nacionales e internacionales en la protección, el seguimiento y la defensa de sus activos.")}</p>
            <Link href="/areas-de-practica" className="text-link">{t("Explorar las áreas de práctica")} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <aside className="firm-experience" aria-label={t("Trayectoria de la firma")}>
            <div>
              <strong>
                <span className="sr-only">{t("Más de 10 años")}</span>
                <span aria-hidden="true">{t("Más de")} <ExperienceCount /> {t("años")}</span>
              </strong>
              <p>{t("Acompañando a clientes en propiedad intelectual y asuntos empresariales.")}</p>
            </div>
            <a className="firm-recognition" href="https://legalrank.com.co/b/bustos-abogados-propiedad-intelectual/">
              <Image src="/images/legalrank-bronce.webp" alt="" width={72} height={78} />
              <p><strong>LegalRank 2026</strong><br />{t("Categoría Bronce")}</p>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </aside>
        </div>
      </section>

      <section className="firm-memberships" aria-labelledby="firm-memberships-title">
        <div className="container firm-memberships-grid">
          <div>
            <MaskTitle id="firm-memberships-title">{t("Membresías")}</MaskTitle>
            <p>{t("Asociaciones profesionales en las que participan integrantes del equipo.")}</p>
            <ul aria-label={t("Asociaciones profesionales")}>
              {memberships.map(name => <li key={name}>{name}</li>)}
            </ul>
          </div>
          <div className="firm-membership-marks" aria-hidden="true">
            <Image src="/images/firma-membresias.webp" alt="" width={680} height={170} />
            <Image src="/images/firma-nysba.webp" alt="" width={260} height={260} />
          </div>
        </div>
      </section>

      <section className="firm-team" id="equipo" aria-labelledby="firm-team-title">
        <div className="container">
          <MaskTitle id="firm-team-title">{t("Conozca al equipo")}</MaskTitle>
          <TeamProfiles showBios />
        </div>
      </section>
      <ContactBand />
    </main>
  );
}
