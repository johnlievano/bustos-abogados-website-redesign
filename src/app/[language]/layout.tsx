import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { FloatingWhatsApp } from '@/components/floating-whatsapp';
import { EditorialMotion } from '@/components/editorial-motion';
import { Footer } from '@/components/site-footer';
import { Header } from '@/components/site';
import { LanguageProvider } from '@/components/language-provider';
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslation();
  return {
    metadataBase: new URL('https://bustosabogados.com'),
    title: { default: t('Bustos Abogados | Propiedad intelectual'), template: '%s | Bustos Abogados' },
    description: t('Asesoría jurídica en propiedad intelectual, marcas, patentes, derechos de autor y litigios.'),
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { language, t } = await getTranslation();
  return (
    <html lang={language}>
      <body id="inicio-pagina" className={montserrat.variable}>
        <LanguageProvider language={language}>
          <EditorialMotion />
          <a className="skip-link" href="#contenido">{t('Saltar al contenido')}</a>
          <Header />
          <div id="contenido">{children}</div>
          <Footer />
          <FloatingWhatsApp />
        </LanguageProvider>
      </body>
    </html>
  );
}
