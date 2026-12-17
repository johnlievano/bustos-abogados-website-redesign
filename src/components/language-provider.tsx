'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { languageCookie, localizedPath, stripLanguage, translator, type Language } from '@/lib/i18n';

export const EditingGlobalPart = createContext(false);

// Keep the same styling and selection attributes without mounting a router link.
function CanvasAnchor(props: ComponentProps<'a'>) {
  const safe = Object.fromEntries(Object.entries(props).filter(([key]) =>
    key.startsWith('data-') || key.startsWith('aria-') ||
    ['id', 'className', 'style', 'children', 'title'].includes(key)
  ));
  return <a {...safe} role="button" data-editor-target="true" />;
}

export function SiteAnchor(props: ComponentProps<'a'>) {
  return useContext(EditingGlobalPart) ? <CanvasAnchor {...props} /> : <a {...props} />;
}

const LanguageContext = createContext<Language>('es');

const PreviewPath=createContext<string|undefined>(undefined);
export function LanguageProvider({ language, children, previewPath }: { previewPath?:string; language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}><PreviewPath.Provider value={previewPath}>{children}</PreviewPath.Provider></LanguageContext.Provider>;
}

export function useTranslation() {
  const language = useContext(LanguageContext);
  return { language, t: translator(language) };
}

export function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { language } = useTranslation();
  if (useContext(EditingGlobalPart)) return <CanvasAnchor {...props} />;
  const translated = typeof href === 'string'
    ? localizedPath(href, language)
    : { ...href, pathname: href.pathname ? localizedPath(href.pathname, language) : href.pathname };
  return <Link href={translated} {...props} />;
}

export function LanguageSwitch() {
  const { language } = useTranslation();
  const target = language === 'es' ? 'en' : 'es';
  const pathname=usePathname();
  const preview=useContext(PreviewPath);
  const href = localizedPath(stripLanguage(preview ?? pathname), target);

  return (
    <SiteAnchor className="language-switch" href={href} hrefLang={target}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if(preview && window.parent!==window){
          event.preventDefault();
          window.parent.postMessage({type:'cms:language',target,href},'*');
          return;
        }
        const secure = window.location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${languageCookie}=${target}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
        if (window.location.search || window.location.hash) {
          event.preventDefault();
          window.location.assign(href + window.location.search + window.location.hash);
        }
      }}>
      <span data-current={language === 'es'}>ES</span>
      <span>/</span>
      <span data-current={language === 'en'}>EN</span>
      <span className="sr-only">{language === 'es' ? ' Cambiar a inglés' : ' Switch to Spanish'}</span>
    </SiteAnchor>
  );
}
