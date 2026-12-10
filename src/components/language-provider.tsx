'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { languageCookie, localizedPath, stripLanguage, translator, type Language } from '@/lib/i18n';

const LanguageContext = createContext<Language>('es');

export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const language = useContext(LanguageContext);
  return { language, t: translator(language) };
}

export function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { language } = useTranslation();
  const translated = typeof href === 'string'
    ? localizedPath(href, language)
    : { ...href, pathname: href.pathname ? localizedPath(href.pathname, language) : href.pathname };
  return <Link href={translated} {...props} />;
}

export function LanguageSwitch() {
  const { language } = useTranslation();
  const target = language === 'es' ? 'en' : 'es';
  const href = localizedPath(stripLanguage(usePathname()), target);

  return (
    <a className="language-switch" href={href} hrefLang={target}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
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
    </a>
  );
}
