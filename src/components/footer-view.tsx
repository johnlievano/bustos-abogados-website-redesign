// código nuevo edizon
import { SiteAnchor } from './language-provider';
import type { CSSProperties } from 'react';
import type { translator } from '@/lib/i18n';
import type { Settings } from '@/lib/cms';
import { safeHref } from '@/lib/cms-typography-and-elements';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { contact, offices, officialLinks, practices } from '@/lib/content';

const defaultSocialLinks = [
  ['Instagram', 'https://www.instagram.com/henryb.abogado/'],
  ['Facebook', 'https://www.facebook.com/bustosabogadospi/'],
  ['LinkedIn', 'https://co.linkedin.com/in/bustosabogados'],
  ['YouTube', 'https://www.youtube.com/@Bustosip'],
];

type Translate = ReturnType<typeof translator>;

export function SocialLinksView({ t, items }: { t: Translate; items?: { label: string; href: string }[] }) {
  const list = items?.length
    ? items.map((s) => [s.label, safeHref(s.href) ?? '#'] as const)
    : defaultSocialLinks;

  return (
    <div className="footer-socials" aria-label={t("Redes sociales")}>
      {list.map(([name, url],idx) => (
        <SiteAnchor data-part-field={"social-"+idx} key={`${name}-${url}`} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><BrandIcon name={name} /></SiteAnchor>
      ))}
    </div>
  );
}

export function defaultFooterColumns(t: Translate): NonNullable<NonNullable<Settings['footerConfig']>['columns']> {
  return [
    { id: 'col-explore', title: 'Explore', links: [
      {label:t('La firma y el equipo'),href:'/firma'},
      {label:t('Recursos'),href:'/recursos'},
      {label:'Videos',href:'/#videos'},
      {label:t('Preguntas frecuentes'),href:'/preguntas-frecuentes'},
      {label:t('Contacto'),href:'/contacto'},
      {label:t('Portal de pagos'),href:officialLinks.payments},
      {label:t('Mapa del sitio'),href:officialLinks.sitemap},
    ]},
    { id: 'col-practices', title:t('Áreas de práctica'), links:practices.map(({slug,title})=>({label:t(title),href:`/areas-de-practica/${slug}`})) },
  ];
}

export function FooterView({ t, settings }: { t: Translate; settings?: Settings | null }) {
  const fc = settings?.footerConfig;


  const footerStyle: CSSProperties & Record<string, string> = {};
  if (fc?.bgColor) footerStyle.backgroundColor = fc.bgColor;
  if (fc?.textColor) footerStyle.color = fc.textColor;
  if (fc?.accentColor) footerStyle['--cms-footer-accent'] = fc.accentColor;

  const socialsList = fc?.socials?.length ? fc.socials : settings?.social;
  const contactItems = fc?.contacts ?? settings?.contact;
  const locationsList = fc?.offices ?? settings?.locations;

  return (
    <footer id="pie-de-pagina" className="footer footer-editorial" data-custom-text={fc?.textColor || undefined} data-custom-accent={fc?.accentColor || undefined} style={Object.keys(footerStyle).length ? footerStyle : undefined}>
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="footer-wordmark">
              <b data-part-field="brandTitle" style={{fontWeight:"inherit"}}>{fc?.brandTitle || 'Bustos'}</b> <span data-part-field="brandAccent">{fc?.brandAccent || 'Abogados'}</span>
            </Link>
            <p data-part-field="brandDescription">{fc?.brandDescription || t("Asesoría jurídica para proteger marcas, invenciones y obras en Colombia y Estados Unidos.")}</p>
            {fc?.showSocials !== false && <SocialLinksView t={t} items={socialsList} />}
          </div>

          {(fc?.columns?.length ? fc.columns : defaultFooterColumns(t)).map((col, colIdx) => (
            <nav key={col.id} className="footer-col" aria-label={col.title}>
              <h3 data-part-field={`column-${colIdx}`}>{col.title}</h3>
              {col.links.map((item, idx) => {
                const url = safeHref(item.href) ?? '/';
                const field = `column-${colIdx}-${idx}`;
                return item.openInNewTab || !url.startsWith('/') ? (
                  <SiteAnchor data-part-field={field} key={idx} href={url}
                    target={item.openInNewTab ? '_blank' : undefined}
                    rel={item.openInNewTab ? 'noopener noreferrer' : undefined}>{item.label}</SiteAnchor>
                ) : <Link data-part-field={field} key={idx} href={url}>{item.label}</Link>;
              })}
            </nav>
          ))}

          {fc?.showContactColumn !== false && (
            <div className="footer-col footer-offices">
              <h3 data-part-field="contactTitle">{fc?.contactTitle || t("Contacto y ubicaciones")}</h3>
              {contactItems?.length ? (
                contactItems.map((entry, idx) => (
                  <SiteAnchor data-part-field={"contacts-"+idx+"-label"} key={idx} href={safeHref(entry.href) ?? '#'}>
                    {entry.href.startsWith('mailto:') ? <Mail size={16} aria-hidden="true" /> : entry.href.startsWith('tel:') ? <Phone size={16} aria-hidden="true" /> : <BrandIcon name="WhatsApp" size={17} />}
                    {entry.label === 'WhatsApp' ? t('Contactar por WhatsApp') : entry.label}
                  </SiteAnchor>
                ))
              ) : (
                <>
                  <SiteAnchor href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" />{contact.email}</SiteAnchor>
                  <SiteAnchor href={`tel:${contact.tel}`}><Phone size={16} aria-hidden="true" />{contact.phone}</SiteAnchor>
                  <SiteAnchor href={`tel:${contact.usTel}`}><Phone size={16} aria-hidden="true" />{contact.usPhone}</SiteAnchor>
                  {/* código nuevo edizon */}
                  <SiteAnchor href={`https://wa.me/${contact.tel.slice(1)}?text=${encodeURIComponent(t('Hola, vi su página web y quisiera consultar con Bustos Abogados.'))}`} target="_blank" rel="noopener noreferrer"><BrandIcon name="WhatsApp" size={17} />{t("Contactar por WhatsApp")}</SiteAnchor>
                </>
              )}
              {fc?.showOffices !== false && (
                locationsList?.length ? (
                  locationsList.map((loc, idx) => (
                    <SiteAnchor href={safeHref(loc.href) ?? '#'} key={idx}>
                      <MapPin size={17} aria-hidden="true" />
                      <span><strong data-part-field={"offices-"+idx+"-label"}>{loc.label === "Fort Lauderdale, U.S." ? t("Fort Lauderdale, EE. UU.") : loc.label}</strong><br /><span data-part-field={"offices-"+idx+"-address"}>{loc.address}</span></span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </SiteAnchor>
                  ))
                ) : (
                  offices.map(({ city, address, map }) => (
                    <SiteAnchor href={map} key={city}>
                      <MapPin size={17} aria-hidden="true" /><span><strong>{t(city)}</strong><br />{address}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </SiteAnchor>
                  ))
                )
              )}
            </div>
          )}
        </div>
        <div className="footer-bottom">
          <span className="footer-copyright">
            {`© ${new Date().getFullYear()} Bustos Abogados`}
            <SiteAnchor className="footer-credit" href="https://aurea-web.com/" target="_blank" rel="noopener noreferrer" aria-label="By Áurea Web">
              By
              <svg role="img" aria-label="Áurea Web" viewBox="0 0 46 30" width="31" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <title>Áurea Web</title>
                <path d="M1 1h44v28H1zM28 1v28m0-10.5h17m-10.5 0V29M28 22.5h6.5" opacity=".7" />
                <path d="M1 29C1 14 13 1 28 1c9 0 17 8 17 17.5C45 24 40.5 29 34.5 29c-3.6 0-6.5-2.9-6.5-6.5a4 4 0 0 1 4-4c1.4 0 2.5 1.1 2.5 2.5 0 .8-.7 1.5-1.5 1.5" />
              </svg>
            </SiteAnchor>
          </span>
          <span data-part-field="disclaimer">{fc?.disclaimer || t("Información general, no constituye asesoría jurídica para un caso particular.")}</span>
          <Link data-part-field="privacyLabel" href={safeHref(fc?.privacyHref) ?? '/privacidad'}>{fc?.privacyLabel || t("Privacidad")}</Link>
          {fc?.showBackToTop !== false && (
            <SiteAnchor className="footer-back" data-part-field="backToTopLabel" href="#inicio-pagina">{fc?.backToTopLabel || t("Volver arriba")} <ArrowUp size={15} aria-hidden="true" /></SiteAnchor>
          )}
        </div>
      </div>
    </footer>
  );
}
