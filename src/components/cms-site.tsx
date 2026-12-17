import { cmsAsset, type LinkEntry, type Settings } from '@/lib/cms';
import type { Language } from '@/lib/i18n';
import { localizedPath } from '@/lib/i18n';
import { LanguageSwitch } from '@/components/language-provider';
import { CmsMenuLink } from '@/components/cms-menu-link';
import { CmsMobileNavigation } from '@/components/cms-mobile-navigation';

function Menu({ links, language }: { links: LinkEntry[]; language?: Language }) {
  return <ul>{links.map((link, index) => <li key={index}>
    {language ? <CmsMenuLink href={link.href} label={link.label} english={language === 'en'}/>
      : <a href={link.href}>{link.label}</a>}
    {link.children?.length ? <Menu links={link.children} language={language}/> : null}
  </li>)}</ul>;
}

export function CmsHeader({ settings, language }: { settings: Settings; language: Language }) {
  const logo = settings.brand?.logo;
  const image = logo && cmsAsset(logo);
  const navigationLabel = language === 'en' ? 'Main navigation' : 'Navegación principal';
  return <header className="site-header cms-site-header"><div className="container cms-site-header-inner">
    <a className="logo-link" href={localizedPath('/', language)}>{logo && image ? <img src={image} alt={logo.alt || 'Bustos Abogados'}
      width={logo.width ?? undefined} height={logo.height ?? undefined}/> : 'Bustos Abogados'}</a>
    <nav className="cms-desktop-navigation" aria-label={navigationLabel}><Menu links={settings.navigation} language={language}/></nav>
    <LanguageSwitch/>
    <CmsMobileNavigation label={language === 'en' ? 'Menu' : 'Menú'} navigationLabel={navigationLabel}>
      <Menu links={settings.navigation} language={language}/>
    </CmsMobileNavigation>
  </div></header>;
}

export function CmsFooter({ settings }: { settings: Settings }) {
  return <footer className="site-footer"><div className="container">
    <Menu links={[...settings.legalLinks, ...(settings.contact ?? []), ...(settings.social ?? [])]}/>
    {settings.locations?.map((location, index) => <address key={index}>
      {location.href ? <a href={location.href}>{location.label}</a> : location.label} · {location.address}
    </address>)}
  </div></footer>;
}
