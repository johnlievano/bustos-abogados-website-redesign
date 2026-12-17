import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import '../../../globals.css';
import '../../../interior.css';
import '../../../editorial.css';

const montserrat = localFont({
  src: '../../../fonts/montserrat.woff2',
  weight: '400 800',
  variable: '--font-montserrat',
  display: 'swap',
});

export default async function PreviewLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <html lang={locale === "en" ? "en" : "es"}>
      <body id="inicio-pagina" className={montserrat.variable}>
        {children}
      </body>
    </html>
  );
}
