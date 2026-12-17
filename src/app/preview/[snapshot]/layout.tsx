import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { loadPreview } from '@/lib/cms-preview';
import { cmsSettings } from '@/lib/cms';
import type { CSSProperties } from 'react';
import '../../globals.css';
import '../../interior.css';
import '../../editorial.css';

const montserrat = localFont({ src: '../../fonts/montserrat.woff2', weight: '400 800',
  variable: '--font-montserrat', display: 'swap' });

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ snapshot: string }> }) {
  const { snapshot } = await params;
  const document = await loadPreview(snapshot);
  const settings = document && await cmsSettings(document.locale);
  const colors = settings?.brand?.colors;
  const style = colors ? { '--cms-background': colors.background, '--cms-foreground': colors.foreground,
    '--cms-action': colors.action, '--cms-on-action': colors.onAction } as CSSProperties : undefined;
  return <html lang={document?.locale ?? 'es'}><body id="inicio-pagina" className={montserrat.variable} style={style}>{children}</body></html>;
}
