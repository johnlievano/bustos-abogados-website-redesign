import { cmsEnabled, cmsSettings } from '@/lib/cms';
import { CmsAnalytics } from '@/components/cms-analytics';
import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { FloatingWhatsApp } from '@/components/floating-whatsapp';
import { EditorialMotion } from '@/components/editorial-motion';
import { Footer } from '@/components/site-footer';
import { Header } from '@/components/site';
import { LanguageProvider } from '@/components/language-provider';
// código nuevo edizon
import { SiteAnalyticsTracker } from '@/components/site-analytics-tracker';
import { SiteAnnouncementsRenderer } from '@/components/site-announcements-renderer';
import { getTranslation } from '@/lib/i18n-server';
import '../globals.css';
import '../interior.css';
import '../editorial.css';

const montserrat = localFont({
  src: '../fonts/montserrat.woff2',
  weight: '400 800',
  variable: '--font-montserrat',
  display: 'swap',
});

export function generateStaticParams() { return [{ language: 'es' }, { language: 'en' }]; }
export const dynamicParams = false;
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {
    metadataBase: new URL('https://bustosabogados.com'),
    title: { default: t('Bustos Abogados | Propiedad intelectual'), template: '%s | Bustos Abogados' },
    description: t('Asesoría jurídica en propiedad intelectual, marcas, patentes, derechos de autor y litigios.'),
    robots: { index: !cmsEnabled() || process.env.BUSTOS_CMS_ENV === 'production', follow: !cmsEnabled() || process.env.BUSTOS_CMS_ENV === 'production' },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { language, t } = await getTranslation();
  const settings = await cmsSettings(language);
  if (!settings && cmsEnabled() && process.env.BUSTOS_CMS_REQUIRED === '1') {
    throw new Error('Aún no se han publicado los ajustes de este idioma.');
  }
  const colors = settings?.brand?.colors;
  const theme = colors ? { '--cms-background': colors.background, '--cms-foreground': colors.foreground,
    '--cms-action': colors.action, '--cms-on-action': colors.onAction } as CSSProperties : undefined;
  const measurement = process.env.BUSTOS_GA4_MEASUREMENT_ID;
  const enabled = cmsEnabled() && process.env.BUSTOS_CMS_ENV === 'production'
    && measurement && /^G-[A-Z0-9]{6,20}$/.test(measurement);
  // código nuevo edizon
  const content = <>
    <span id="inicio-pagina" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: 1, height: 1, overflow: 'hidden' }} />
    <EditorialMotion />
    <a className="skip-link" href="#contenido">{t('Saltar al contenido principal')}</a>
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="top-bar" />
    <Header settings={settings} />
    <div id="contenido" tabIndex={-1}>{children}</div>
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="before-footer" />
    <Footer language={language} settings={settings} />
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="floating-bottom" />
    <SiteAnnouncementsRenderer announcements={settings?.announcements} media={settings?.media} slot="modal" />
    <FloatingWhatsApp />
  </>;
  return (
    <html lang={language}>
      <body className={montserrat.variable} style={theme}>
        <LanguageProvider language={language}>
          <SiteAnalyticsTracker locale={language} />
          {enabled ? <CmsAnalytics id={measurement} english={language === 'en'}>{content}</CmsAnalytics> : content}
        </LanguageProvider>
      </body>
    </html>
  );
}
