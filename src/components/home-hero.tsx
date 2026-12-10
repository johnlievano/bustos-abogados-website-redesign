import { getTranslation } from '@/lib/i18n-server';
﻿import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowRight, ArrowUpRight, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import { HeroServices } from '@/components/hero-services';
import { SectionEyebrow } from '@/components/site';

export async function HomeHero() {
  const { t } = await getTranslation();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <div className="hero-copy">
          <SectionEyebrow>{t("Firma de propiedad intelectual")}</SectionEyebrow>
          <h1 id="hero-title">
            <span className="hero-line"><span>{t("Sus ideas tienen valor.")}</span></span>{' '}
            <span className="hero-line"><em>{t("Nosotros ayudamos")}</em></span>{' '}
            <span className="hero-line"><span>{t("a protegerlo.")}</span></span>
          </h1>
          <HeroServices />
          <p className="hero-description">{t("Asesoría jurídica para empresas, creadores e innovadores en Colombia y Estados Unidos.")}</p>
          <div className="hero-actions">
            <Link href="/areas-de-practica" className="button button-gold">{t("Ver todas las áreas")} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link href="/contacto" className="hero-secondary">{t("Hablemos de su caso")} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <ul className="hero-principles" aria-label={t("Enfoque de la firma")}>
            <li><Target size={16} aria-hidden="true" />{t("Estrategia")}</li>
            <li><ShieldCheck size={16} aria-hidden="true" />{t("Protección")}</li>
            <li><TrendingUp size={16} aria-hidden="true" />{t("Crecimiento")}</li>
          </ul>
        </div>
        <div className="hero-photo">
          <picture>
            <source media="(max-width: 600px)" srcSet="/images/henry-portrait-750.webp 750w, /images/henry-portrait-960.webp 960w, /images/henry-portrait-1402.webp 1402w" sizes="100vw" />
            <Image src="/images/henry-portrait-1402.webp" alt={t("Henry Bustos, socio fundador de Bustos Abogados")} fill loading="eager" fetchPriority="high" unoptimized />
          </picture>
          <div className="hero-photo-shade" />
          <div className="hero-photo-caption"><span>{t("PERSONAS DETRÁS DE CADA ESTRATEGIA")}</span><strong>Henry Bustos</strong><small>{t("Socio fundador")}</small></div>
        </div>
      </div>
    </section>
  );
}
