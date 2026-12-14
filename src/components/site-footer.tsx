import { getTranslation } from '@/lib/i18n-server';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { contact, offices, officialLinks, practices } from '@/lib/content';

const socialLinks = [
  ['Instagram', 'https://www.instagram.com/henryb.abogado/'],
  ['Facebook', 'https://www.facebook.com/bustosabogadospi/'],
  ['LinkedIn', 'https://co.linkedin.com/in/bustosabogados'],
  ['YouTube', 'https://www.youtube.com/@Bustosip'],
];

export async function FirmSocialLinks() {
  const { t } = await getTranslation();

  return (
    <div className="footer-socials" aria-label={t("Redes sociales")}>
      {socialLinks.map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><BrandIcon name={name} /></a>
      ))}
    </div>
  );
}

export async function Footer() {
  const { t } = await getTranslation();

  return (
    <footer id="pie-de-pagina" className="footer footer-editorial">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="footer-wordmark">Bustos <span>Abogados</span></Link>
            <p>{t("Asesoría jurídica para proteger marcas, invenciones y obras en Colombia y Estados Unidos.")}</p>
            <FirmSocialLinks />
          </div>
          <nav className="footer-col" aria-labelledby="footer-nav-title">
            <h3 id="footer-nav-title">Explore</h3>
            <Link href="/firma">{t("La firma y el equipo")}</Link>
            <Link href="/recursos">{t("Recursos")}</Link>
            <Link href="/#videos">Videos</Link>
            <Link href="/preguntas-frecuentes">{t("Preguntas frecuentes")}</Link>
            <Link href="/contacto">{t("Contacto")}</Link>
            <a href={officialLinks.payments}>{t("Portal de pagos")}</a>
            <a href={officialLinks.sitemap}>{t("Mapa del sitio")}</a>
          </nav>
          <nav className="footer-col" aria-labelledby="footer-practices-title">
            <h3 id="footer-practices-title">{t("Áreas de práctica")}</h3>
            {practices.map(({ slug, title }) => <Link key={slug} href={`/areas-de-practica/${slug}`}>{t(title)}</Link>)}
          </nav>
          <div className="footer-col footer-offices">
            <h3>{t("Contacto y ubicaciones")}</h3>
            <a href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" />{contact.email}</a>
            <a href={`tel:${contact.tel}`}><Phone size={16} aria-hidden="true" />{contact.phone}</a>
            <a href={`tel:${contact.usTel}`}><Phone size={16} aria-hidden="true" />{contact.usPhone}</a>
            <a href={contact.whatsapp}><BrandIcon name="WhatsApp" size={17} />{t("Contactar por WhatsApp")}</a>
            {offices.map(({ city, address, map }) => (
              <a href={map} key={city}>
                <MapPin size={17} aria-hidden="true" /><span><strong>{t(city)}</strong><br />{address}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-copyright">
            © {new Date().getFullYear()} Bustos Abogados
            <a className="footer-credit" href="https://aurea-web.com/" target="_blank" rel="noopener noreferrer" aria-label="By Áurea Web">
              By
              <svg role="img" aria-label="Áurea Web" viewBox="0 0 46 30" width="31" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <title>Áurea Web</title>
                <path d="M1 1h44v28H1zM28 1v28m0-10.5h17m-10.5 0V29M28 22.5h6.5" opacity=".7" />
                <path d="M1 29C1 14 13 1 28 1c9 0 17 8 17 17.5C45 24 40.5 29 34.5 29c-3.6 0-6.5-2.9-6.5-6.5a4 4 0 0 1 4-4c1.4 0 2.5 1.1 2.5 2.5 0 .8-.7 1.5-1.5 1.5" />
              </svg>
            </a>
          </span>
          <span>{t("Información general, no constituye asesoría jurídica para un caso particular.")}</span>
          <Link href="/privacidad">{t("Privacidad")}</Link>
          <a className="footer-back" href="#inicio-pagina">{t("Volver arriba")} <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
