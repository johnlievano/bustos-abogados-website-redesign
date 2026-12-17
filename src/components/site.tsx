"use client";
import { SiteAnchor } from './language-provider';
import { LanguageSwitch, useTranslation } from '@/components/language-provider';
import { stripLanguage } from '@/lib/i18n';

import { LocalizedLink as Link } from '@/components/language-provider';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X, Mail, Phone, MapPin, CircleHelp, ShieldCheck, Lightbulb, Copyright, Layers3, BriefcaseBusiness, Globe2, LayoutGrid } from 'lucide-react';
import { contact, practices, type Practice } from '@/lib/content';
import { MaskTitle } from '@/components/mask-title';
import { ArrowUp, Award, BookOpen, ClipboardList, Handshake, LockKeyhole, MessageSquareQuote, Users, Video, type LucideIcon } from 'lucide-react';
// código nuevo edizon
import type { CSSProperties } from 'react';
import type { Settings } from '@/lib/cms';
import { renderCmsIcon, resolveAssetUrl, safeHref } from '@/lib/cms-typography-and-elements';

export function PracticeIcon({ name, size=27 }: { name:string; size?:number }) {
 const props = { size, strokeWidth:1.55, 'aria-hidden':true as const };
 switch(name){ case 'all':return <LayoutGrid {...props}/>; case 'registered': return <span className="registered-icon" style={{ fontSize: size }} aria-hidden="true">®</span>; case 'spark':return <Lightbulb {...props}/>; case 'copyright':return <Copyright {...props}/>; case 'shield':return <ShieldCheck {...props}/>; case 'layers':return <Layers3 {...props}/>; default:return <BriefcaseBusiness {...props}/>; }
}

const nav: { label: string; url: string; links?: { label: string; url: string; icon?: string; Icon?: LucideIcon }[] }[] = [
  { label: 'Inicio', url: '/', links: [
    { label: 'Volver arriba', url: '/#inicio-pagina', Icon: ArrowUp },
    { label: 'Confían en nosotros', url: '/#client-logos-title', Icon: Handshake },
    { label: 'Nuestros servicios', url: '/#servicios', Icon: BriefcaseBusiness },
    { label: '¿Por qué elegir a Bustos Abogados?', url: '/#por-que-bustos', Icon: ShieldCheck },
    { label: 'Su consulta paso a paso', url: '/#proceso', Icon: ClipboardList },
    { label: 'Equipo', url: '/#equipo-inicio', Icon: Users },
    { label: 'Lo que dicen nuestros clientes', url: '/#testimonios', Icon: MessageSquareQuote },
    { label: 'Entrevistas y videos', url: '/#videos', Icon: Video },
    { label: 'Recursos para decidir', url: '/#recursos-inicio', Icon: BookOpen },
    { label: 'Se ha visto en', url: '/#press-title', Icon: Award },
    { label: 'Contacto', url: '/#consulta', Icon: Mail },
  ] },
  { label: 'Nosotros', url: '/firma' },
  { label: 'Áreas de práctica', url: '/areas-de-practica', links: [
    { label: 'Todas las áreas', url: '/areas-de-practica', icon: 'all' },
    ...practices.map(({ title, slug, icon }) => ({ label: title, url: `/areas-de-practica/${slug}`, icon })),
  ] },
  { label: 'Equipo', url: '/firma#equipo' },
  { label: 'Recursos', url: '/recursos', links: [
    { label: 'AutorIA Blog', url: '/recursos', Icon: BookOpen },
    { label: 'Entrevistas y videos', url: '/#videos', Icon: Video },
  ] },
  { label: 'Preguntas frecuentes', url: '/preguntas-frecuentes' },
];
// Keep the editor's initial menu aligned with the visible native links.
export function defaultMenuForEditor(t: (text: string) => string) {
  return nav.map(item => ({
    label: t(item.label),
    href: item.url,
    children: item.links?.filter(link => link.url !== '/#inicio-pagina').map(link => ({
      label: t(link.label),
      href: link.url,
      icon: link.icon ?? link.Icon?.displayName?.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
    })),
  }));
}

export type HeaderPreview = {
  liveLogoUrl?: string | null;
  forceSubmenuIndex?: number | null;
  forceMobileOpen?: boolean;
};

export function Header({ settings, liveHeader }: { settings?: Settings | null; liveHeader?: HeaderPreview } = {}) {
  const { t } = useTranslation();
  const hc = settings?.headerConfig;
  const customNavItems = hc?.items?.length
    ? hc.items.map((item) => ({
        label: item.label,
        url: safeHref(item.href) ?? '/',
        icon: item.icon,
        openInNewTab: item.openInNewTab,
        custom: true,
        links: item.children?.map((sub) => ({
          label: sub.label,
          url: safeHref(sub.href) ?? '/',
          icon: sub.icon,
          openInNewTab: sub.openInNewTab,
        })),
      }))
    : null;

 const [open, setOpen] = useState(false);
 const [submenu, setSubmenu] = useState('');
 const [showHomeTopLink, setShowHomeTopLink] = useState(false);
 const headerRef = useRef<HTMLElement>(null);
 const pathname = stripLanguage(usePathname());
 const progressRef = useRef<HTMLSpanElement>(null);
 const isActive = (url: string) => pathname === url || pathname.startsWith(url + '/');

 useEffect(() => {
   const bar = progressRef.current;
   const page = document.scrollingElement;
   if (!bar || !page) return;

   let frame = 0;
   const update = () => {
     frame = 0;
     const distance = page.scrollHeight - page.clientHeight;
     const progress = distance > 0 ? Math.min(1, Math.max(0, page.scrollTop / distance)) : 0;
     bar.style.transform = `scaleX(${progress})`;
     setShowHomeTopLink(pathname === '/' && page.scrollTop > 80);
   };
   const scheduleUpdate = () => {
     if (!frame) frame = requestAnimationFrame(update);
   };

   const observer = new ResizeObserver(scheduleUpdate);
   observer.observe(document.body);
   window.addEventListener('scroll', scheduleUpdate, { passive: true });
   window.addEventListener('resize', scheduleUpdate);
   scheduleUpdate();

   return () => {
     observer.disconnect();
     window.removeEventListener('scroll', scheduleUpdate);
     window.removeEventListener('resize', scheduleUpdate);
     cancelAnimationFrame(frame);
   };
 }, [pathname]);

 useEffect(() => {
   function closeOutside(event: PointerEvent) {
     if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
       setSubmenu('');
       setOpen(false);
     }
   }
   document.addEventListener('pointerdown', closeOutside);
   return () => document.removeEventListener('pointerdown', closeOutside);
 }, []);

 function closeNavigation() {
   setSubmenu('');
   setOpen(false);
 }

 function scrollHome(event: { preventDefault: () => void }) {
   if (pathname !== '/') return;
   event.preventDefault();
   window.scrollTo({ top: 0 });
 }

 function navigationItems(mobile = false) {
   type NavRenderItem = {
     label: string;
     url: string;
     icon?: string;
     openInNewTab?: boolean;
     custom?: boolean;
     links?: { label: string; url: string; icon?: string; Icon?: LucideIcon; openInNewTab?: boolean }[];
   };
   const itemsSource: NavRenderItem[] = customNavItems ?? nav;
   return itemsSource.map(({ label, url, icon, openInNewTab, custom, links }, index) => {
     if (!links?.length || (!custom && url === '/' && pathname !== '/')) {
       const linkBody = (
         <>
           {icon && <span className="nav-practice-icon">{renderCmsIcon(icon, 16)}</span>}
           {custom ? label : t(label)}
           {mobile && url !== '/' && <ArrowRight size={16} aria-hidden="true" />}
         </>
       );
       if (openInNewTab || /^https?:\/\//i.test(url)) {
         return (
           <SiteAnchor
             key={`${url}-${index}`}
             href={url}
             target={openInNewTab ? '_blank' : undefined}
             rel={openInNewTab ? 'noopener noreferrer' : undefined}
             data-cms-header-zone="nav-item"
             data-cms-nav-index={index}
             onClick={closeNavigation}
           >
             {linkBody}
           </SiteAnchor>
         );
       }
       return (
         <Link key={`${url}-${index}`} href={url} className={isActive(url) ? 'active' : undefined}
           data-cms-header-zone="nav-item"
           data-cms-nav-index={index}
           aria-current={pathname === url ? 'page' : undefined} onClick={closeNavigation}>
           {linkBody}
         </Link>
       );
     }
     const id = `${mobile ? 'mobile' : 'desktop'}-submenu-${index}`;
     const forcedOpen = liveHeader?.forceSubmenuIndex === index;
     const expanded = forcedOpen || submenu === id;
     return (
       <div className={url === '/' && !custom ? 'nav-disclosure home-nav-disclosure' : 'nav-disclosure'} key={`${url}-${index}`} data-cms-nav-index={index} onBlur={(event) => {
         if (expanded && !forcedOpen && !event.currentTarget.contains(event.relatedTarget)) setSubmenu('');
       }}>
         <button type="button" className={isActive(url) ? 'active' : undefined}
           aria-expanded={expanded} aria-controls={id}
           data-cms-header-zone="nav-item"
           data-cms-nav-index={index}
           onClick={() => setSubmenu(expanded ? '' : id)}>
           {icon && <span className="nav-practice-icon">{renderCmsIcon(icon, 16)}</span>}
           {custom ? label : t(label)}<ChevronDown size={15} aria-hidden="true" />
         </button>
         <ul className={url === '/' && !custom ? 'nav-submenu home-nav-submenu' : 'nav-submenu'} id={id} hidden={!expanded} inert={!expanded}>
           {links.filter(link => custom || link.url !== '/#inicio-pagina' || showHomeTopLink).map((link, subIdx) => (
             <li key={`${link.url}-${subIdx}`} data-cms-header-zone="nav-child" data-cms-nav-parent-index={index} data-cms-nav-child-index={subIdx}>
               {link.openInNewTab || /^https?:\/\//i.test(link.url) ? (
                 <SiteAnchor
                   href={link.url}
                   target={link.openInNewTab ? '_blank' : undefined}
                   rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                   onClick={closeNavigation}
                 >
                   {link.icon && <span className="nav-practice-icon">{renderCmsIcon(link.icon, 16) ?? <PracticeIcon name={link.icon} size={16} />}</span>}
                   {custom ? link.label : t(link.label)}
                 </SiteAnchor>
               ) : (
                 <Link href={link.url} onClick={closeNavigation}
                   onNavigate={!custom && link.url === '/#inicio-pagina' ? scrollHome : undefined}
                   aria-current={pathname === link.url ? 'page' : undefined}>
                   {link.Icon && <span className="nav-practice-icon"><link.Icon size={16} strokeWidth={1.55} aria-hidden="true" /></span>}
                   {link.icon && <span className="nav-practice-icon">{renderCmsIcon(link.icon, 16) ?? <PracticeIcon name={link.icon} size={16} />}</span>}
                   {custom ? link.label : t(link.label)}
                 </Link>
               )}
             </li>
           ))}
         </ul>
       </div>
     );
   });
 }

 const showTopbar = hc?.showTopbar !== false;
 const topbarPhone = hc?.topbarPhone || contact.phone;
 const topbarTel = hc?.topbarPhone ? `tel:${hc.topbarPhone.replace(/[^\d+]/g, '')}` : `tel:${contact.tel}`;
 const topbarEmail = hc?.topbarEmail || contact.email;
 const topbarLocationHref = safeHref(hc?.topbarLocationHref) ?? '/contacto#ubicaciones';
 const customLogoUrl = liveHeader?.liveLogoUrl !== undefined
   ? (liveHeader.liveLogoUrl || undefined)
   : hc?.logoId === null || settings?.brand?.logo?.originalLogo ? undefined : resolveAssetUrl(settings?.brand?.logo);
 const mobileStyle = hc?.mobile?.style ?? 'dropdown';
 const mobileMenuOpen = Boolean(liveHeader?.forceMobileOpen) || open;
 const headerInlineStyle: CSSProperties & Record<string, string> = {};
 if (hc?.headerBg) headerInlineStyle.backgroundColor = hc.headerBg;
 if (hc?.headerText) headerInlineStyle.color = hc.headerText;
 if (hc?.accentColor) headerInlineStyle['--cms-header-accent'] = hc.accentColor;

 return <>
  {showTopbar && (
    <div
      data-cms-header-zone="topbar"
      className={`topbar${hc?.mobile?.showTopbar === false ? ' cms-topbar-hide-mobile' : ''}`}
      style={hc?.topbarBg || hc?.topbarText ? { backgroundColor: hc.topbarBg, color: hc.topbarText } : undefined}
    >
      <div className="container topbar-inner">
        <Link href={topbarLocationHref} className="topbar-location" data-top-field="topbarLocationText" data-cms-header-zone="topbar">
          <MapPin size={14} aria-hidden="true" /> {hc?.topbarLocationText || (<>Bogotá <span aria-hidden="true">·</span> Fort Lauderdale</>)}
        </Link>
        <div>
          <SiteAnchor href={topbarTel} data-top-field="topbarPhone" data-cms-header-zone="topbar"><Phone size={12} aria-hidden="true" /> {topbarPhone}</SiteAnchor>
          {hc?.showLanguageSwitch !== false && <span data-cms-header-zone="topbar"><LanguageSwitch /></span>}
          <SiteAnchor className="topbar-email" data-top-field="topbarEmail" href={`mailto:${topbarEmail}`} data-cms-header-zone="topbar"><Mail size={12} aria-hidden="true" /> {topbarEmail}</SiteAnchor>
        </div>
      </div>
    </div>
  )}
  <header className="site-header" data-custom-text={hc?.headerText || undefined} data-custom-accent={hc?.accentColor || undefined} data-cms-header-zone="header-bg" ref={headerRef} style={Object.keys(headerInlineStyle).length ? headerInlineStyle : undefined} onKeyDown={(event) => {
    if (event.key !== 'Escape') return;
    if (submenu) {
      event.currentTarget.querySelector<HTMLButtonElement>(`button[aria-controls="${submenu}"]`)?.focus();
      setSubmenu('');
    } else if (open) {
      setOpen(false);
      event.currentTarget.querySelector<HTMLButtonElement>('.mobile-toggle')?.focus();
    }
  }}><div className="container header-inner">
    <Link href="/#inicio-pagina" className="logo-link" style={hc?.logoHeightPx ? {width:"auto",flex:"0 1 auto",maxWidth:"45%",height:hc.logoHeightPx} : undefined} data-cms-header-zone="logo" aria-label={t("Bustos Abogados, ir al inicio")} onClick={closeNavigation} onNavigate={scrollHome}>
      {customLogoUrl ? (
        <img
          src={customLogoUrl}
          alt={hc?.logoAlt || settings?.brand?.logo?.alt || 'Bustos Abogados'}
          style={{
            height: hc?.logoHeightPx ? `${hc.logoHeightPx}px` : 'auto',
            width: hc?.logoHeightPx ? 'auto' : '100%',
            objectFit: 'contain',
          }}
        />
      ) : (
        <Image
          src="/images/logo.png"
          alt={hc?.logoAlt || settings?.brand?.logo?.alt || 'Bustos Abogados Intellectual Property'}
          width={1020}
          height={337}
          sizes="(max-width: 700px) 190px, (768px <= width < 1024px) 194px, 230px"
          loading="eager"
          style={hc?.logoHeightPx ? { height: `${hc.logoHeightPx}px`, objectFit: 'contain', width: 'auto' } : undefined}
        />
      )}
    </Link>
    <nav className="desktop-nav" aria-label={t("Navegación principal")}>{navigationItems()}</nav>
    {hc?.ctaVisible !== false && (
      <Link
        href={safeHref(hc?.ctaHref) ?? '/contacto'}
        className="header-cta"
        data-cms-header-zone="cta"
        onClick={closeNavigation}
        style={hc?.ctaBg || hc?.ctaColor ? { backgroundColor: hc.ctaBg, color: hc.ctaColor, borderColor: hc.ctaBg } : undefined}
      >
        {hc?.ctaLabel || t("Hablemos")} <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    )}
    <button
      className="mobile-toggle"
      type="button"
      data-cms-header-zone="mobile-toggle"
      aria-expanded={mobileMenuOpen}
      aria-controls="mobile-navigation"
      aria-label={mobileMenuOpen ? t("Cerrar menú") : (hc?.mobile?.menuLabel || t("Abrir menú"))}
      onClick={() => { setSubmenu(''); setOpen(value => !value); }}
    >
      <Menu size={24} aria-hidden="true" /><X size={24} aria-hidden="true" />
    </button>
  </div>
  <nav
    id="mobile-navigation"
    className={`mobile-nav ${mobileStyle !== 'dropdown' ? `cms-mobile-${mobileStyle}` : ''} ${mobileMenuOpen ? 'is-open' : ''}`}
    style={hc?.mobile?.bgColor || hc?.mobile?.textColor ? { backgroundColor: hc.mobile.bgColor, color: hc.mobile.textColor } : undefined}
    inert={!mobileMenuOpen}
    aria-label={t("Navegación móvil")}
  >
    {navigationItems(true)}
    {hc?.mobile?.ctaVisible !== false && (
      <Link
        data-cms-header-zone="cta"
        href={safeHref(hc?.mobile?.ctaHref) ?? safeHref(hc?.ctaHref) ?? '/contacto'}
        aria-current={pathname === '/contacto' ? 'page' : undefined}
        onClick={closeNavigation}
      >
        {hc?.mobile?.ctaLabel || hc?.ctaLabel || t("Contacto")} <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    )}
  </nav>
  <div className="reading-progress" aria-hidden="true"><span ref={progressRef}/></div>
  </header>
 </>;
}
export function SectionEyebrow({children}: {children:React.ReactNode}){return <div className="eyebrow"><span className="eyebrow-line"/>{children}</div>}
export function PracticeCard({practice, index}: {practice: Pick<Practice, 'slug' | 'icon' | 'title' | 'short'> & Partial<Pick<Practice, 'number'>>; index?:number}){
  const { t } = useTranslation();
return <Link href={`/areas-de-practica/${practice.slug}`} className="practice-card"><div className="practice-card-top"><div className="practice-icon">{practice.icon === 'lock' ? <LockKeyhole size={27} strokeWidth={1.55} aria-hidden="true" /> : <PracticeIcon name={practice.icon}/>}</div><span className="card-num">{index!==undefined?String(index+1).padStart(2,'0'):practice.number} / 06</span></div><div><h3>{t(practice.title)}</h3><p>{t(practice.short)}</p></div><span className="card-link">{t("Explorar área")} <ArrowUpRight size={18}/></span></Link>}
export function ContactBand(){
  const { t } = useTranslation();
return <section className="contact-band"><div className="container contact-band-inner"><div><SectionEyebrow>{t("HABLEMOS DE SU PROYECTO")}</SectionEyebrow><h2>{t("El primer paso es")}<br/><em>{t("una conversación.")}</em></h2><p>{t("Cuéntenos qué necesita proteger o resolver. Le ayudaremos a identificar el siguiente paso.")}</p></div><Link href="/contacto" className="button button-light">{t("Iniciar una consulta")} <ArrowUpRight size={19}/></Link></div></section>}
export function PageHero({eyebrow,title,description}: {eyebrow:string; title:string; description:string}){return <section className="page-hero"><div className="container"><SectionEyebrow>{eyebrow}</SectionEyebrow><MaskTitle as="h1">{title}</MaskTitle><p>{description}</p></div></section>}
export function ArrowLink({href,children}: {href:string; children:React.ReactNode}){return <Link href={href} className="text-link">{children}<ArrowUpRight size={18}/></Link>}
export { ArrowRight, ArrowUpRight, Mail, Phone, CircleHelp, Globe2 };
