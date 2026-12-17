"use client";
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
export function Header(){
  const { t } = useTranslation();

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
   return nav.map(({ label, url, links }, index) => {
     if (!links || (url === '/' && pathname !== '/')) return (
       <Link key={url} href={url} className={isActive(url) ? 'active' : undefined}
         aria-current={pathname === url ? 'page' : undefined} onClick={closeNavigation}>
         {t(label)}{mobile && url !== '/' && <ArrowRight size={16} aria-hidden="true" />}
       </Link>
     );
     const id = `${mobile ? 'mobile' : 'desktop'}-submenu-${index}`;
     const expanded = submenu === id;
     return (
       <div className={url === '/' ? 'nav-disclosure home-nav-disclosure' : 'nav-disclosure'} key={url} onBlur={(event) => {
         if (expanded && !event.currentTarget.contains(event.relatedTarget)) setSubmenu('');
       }}>
         <button type="button" className={isActive(url) ? 'active' : undefined}
           aria-expanded={expanded} aria-controls={id}
           onClick={() => setSubmenu(expanded ? '' : id)}>
           {t(label)}<ChevronDown size={15} aria-hidden="true" />
         </button>
         <ul className={url === '/' ? 'nav-submenu home-nav-submenu' : 'nav-submenu'} id={id} hidden={!expanded} inert={!expanded}>
           {links.filter(link => link.url !== '/#inicio-pagina' || showHomeTopLink).map((link) => (
             <li key={link.url}>
               <Link href={link.url} onClick={closeNavigation}
                 onNavigate={link.url === '/#inicio-pagina' ? scrollHome : undefined}
                 aria-current={pathname === link.url ? 'page' : undefined}>
                 {link.Icon && <span className="nav-practice-icon"><link.Icon size={16} strokeWidth={1.55} aria-hidden="true" /></span>}
                 {link.icon && <span className="nav-practice-icon"><PracticeIcon name={link.icon} size={16} /></span>}
                 {t(link.label)}
               </Link>
             </li>
           ))}
         </ul>
       </div>
     );
   });
 }

 return <>
  <div className="topbar"><div className="container topbar-inner">
    <Link href="/contacto#ubicaciones" className="topbar-location"><MapPin size={14} aria-hidden="true" /> Bogotá <span aria-hidden="true">·</span> Fort Lauderdale</Link>
    <div><a href={`tel:${contact.tel}`}><Phone size={12} aria-hidden="true" /> {contact.phone}</a><LanguageSwitch /><a className="topbar-email" href={`mailto:${contact.email}`}><Mail size={12} aria-hidden="true" /> {contact.email}</a></div>
  </div></div>
  <header className="site-header" ref={headerRef} onKeyDown={(event) => {
    if (event.key !== 'Escape') return;
    if (submenu) {
      event.currentTarget.querySelector<HTMLButtonElement>(`button[aria-controls="${submenu}"]`)?.focus();
      setSubmenu('');
    } else if (open) {
      setOpen(false);
      event.currentTarget.querySelector<HTMLButtonElement>('.mobile-toggle')?.focus();
    }
  }}><div className="container header-inner">
    <Link href="/#inicio-pagina" className="logo-link" aria-label={t("Bustos Abogados, ir al inicio")} onClick={closeNavigation} onNavigate={scrollHome}><Image src="/images/logo.png" alt="Bustos Abogados Intellectual Property" width={1020} height={337} sizes="(max-width: 700px) 190px, (768px <= width < 1024px) 194px, 230px" loading="eager" /></Link>
    <nav className="desktop-nav" aria-label={t("Navegación principal")}>{navigationItems()}</nav>
    <Link href="/contacto" className="header-cta" onClick={closeNavigation}>{t("Hablemos")} <ArrowUpRight size={16} aria-hidden="true" /></Link>
    <button className="mobile-toggle" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open?t("Cerrar menú"):t("Abrir menú")} onClick={()=>{setSubmenu('');setOpen(value => !value);}}><Menu size={24} aria-hidden="true" /><X size={24} aria-hidden="true" /></button>
  </div>
  <nav id="mobile-navigation" className={`mobile-nav ${open?'is-open':''}`} inert={!open} aria-label={t("Navegación móvil")}>{navigationItems(true)}<Link href="/contacto" aria-current={pathname === "/contacto" ? "page" : undefined} onClick={closeNavigation}>{t("Contacto")} <ArrowUpRight size={17} aria-hidden="true" /></Link></nav>
  <div className="reading-progress" aria-hidden="true"><span ref={progressRef}/></div>
  </header>
 </>;
}
export function SectionEyebrow({children}: {children:React.ReactNode}){return <div className="eyebrow"><span className="eyebrow-line"/>{children}</div>}
export function PracticeCard({practice, index, fromHome = false}: {practice: Pick<Practice, 'slug' | 'icon' | 'title' | 'short'> & Partial<Pick<Practice, 'number'>>; index?:number; fromHome?:boolean}){
  const { t } = useTranslation();
return <Link href={`/areas-de-practica/${practice.slug}${fromHome ? "?desde=inicio" : ""}`} className="practice-card"><div className="practice-card-top"><div className="practice-icon">{practice.icon === 'lock' ? <LockKeyhole size={27} strokeWidth={1.55} aria-hidden="true" /> : <PracticeIcon name={practice.icon}/>}</div><span className="card-num">{index!==undefined?String(index+1).padStart(2,'0'):practice.number} / 06</span></div><div><h3>{t(practice.title)}</h3><p>{t(practice.short)}</p></div><span className="card-link">{t("Explorar área")} <ArrowUpRight size={18}/></span></Link>}
export function ContactBand(){
  const { t } = useTranslation();
return <section className="contact-band"><div className="container contact-band-inner"><div><SectionEyebrow>{t("HABLEMOS DE SU PROYECTO")}</SectionEyebrow><h2>{t("El primer paso es")}<br/><em>{t("una conversación.")}</em></h2><p>{t("Cuéntenos qué necesita proteger o resolver. Le ayudaremos a identificar el siguiente paso.")}</p></div><Link href="/contacto" className="button button-light">{t("Iniciar una consulta")} <ArrowUpRight size={19}/></Link></div></section>}
export function PageHero({eyebrow,title,description}: {eyebrow:string; title:string; description:string}){return <section className="page-hero"><div className="container"><SectionEyebrow>{eyebrow}</SectionEyebrow><MaskTitle as="h1">{title}</MaskTitle><p>{description}</p></div></section>}
export function ArrowLink({href,children}: {href:string; children:React.ReactNode}){return <Link href={href} className="text-link">{children}<ArrowUpRight size={18}/></Link>}
export { ArrowRight, ArrowUpRight, Mail, Phone, CircleHelp, Globe2 };
