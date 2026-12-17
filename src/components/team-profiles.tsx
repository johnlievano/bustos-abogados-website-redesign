// código nuevo edizon
import { getTranslation, translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { contact } from '@/lib/content';

type TeamMember = {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  summary?: string;
  tel: string;
  linkedin: string;
  social?: [string, string][];
};

export const henryBustos: TeamMember = {
  id: 'henry-bustos',
  name: 'Henry Bustos',
  role: 'Fundador',
  photo: '/images/henry.jpg',
  bio: 'Abogado de la Pontificia Universidad Javeriana. LL.M. en Propiedad Intelectual de Fordham School of Law. Especialista en Derecho Tributario de la Universidad del Rosario y en Contratación Estatal de la Universidad Externado de Colombia. Su práctica incluye propiedad intelectual, litigios y asesoría a organizaciones del sector público y privado.',
  summary: 'Abogado y LL.M. en Propiedad Intelectual. Asesora a empresas y organizaciones en la gestión de portafolios, tributación y litigios.',
  tel: contact.usTel,
  linkedin: 'https://www.linkedin.com/in/bustosabogados/',
  social: [
    ['Facebook', 'https://www.facebook.com/bustosabogadospi/'],
    ['Instagram', 'https://www.instagram.com/henryb.abogado/'],
    ['YouTube', 'https://www.youtube.com/@Bustosip'],
  ],
};

const team: TeamMember[] = [
  {
    id: 'tatiana-beltran',
    name: 'Tatiana Beltrán',
    role: 'Cofundadora',
    photo: '/images/tatiana.jpg',
    bio: 'Contadora con especialización en Derecho Tributario en la Universidad del Rosario y experiencia en consultoría y gestión de activos intangibles para empresas medianas y grandes.',
    tel: contact.tel,
    linkedin: 'https://www.linkedin.com/in/tatiana-beltr%C3%A1n-romero-86ba32aa/',
  },
  henryBustos,
  {
    id: 'luis-montes',
    name: 'Luis J. Montes',
    role: 'Ingeniero de software',
    photo: '/images/montes.jpg',
    bio: 'Ingeniero de software con experiencia en patentes y derechos de autor. Apoya a los clientes en la identificación y gestión de sus portafolios de activos intangibles.',
    tel: contact.tel,
    linkedin: 'https://www.linkedin.com/in/luisjavm3/',
  },
];

export async function TeamProfiles({
  showBios = false,
  language,
}: {
  showBios?: boolean;
  language?: Language;
}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;

  return (
    <div className="profile-grid">
      {team.map(({ id, name, role, photo, bio, summary, tel, linkedin, social }) => (
        <article className="profile-card" id={showBios ? id : undefined} key={id}>
          <div className="profile-photo">
            <Image src={photo} alt={name} fill sizes="(max-width: 440px) 92vw, (max-width: 700px) 400px, (max-width: 1300px) 31vw, 400px" />
          </div>
          <div className="profile-copy">
            <span>{t(role)}</span>
            <h3>
              {showBios ? name : (
                <Link href={`/firma#${id}`}>{name} <ArrowUpRight size={17} aria-hidden="true" /></Link>
              )}
            </h3>
            <p>{t(showBios ? bio : summary ?? bio)}</p>
            <div className="profile-actions" aria-label={t("Contacto de ${name}").replace("${name}", String(name))}>
              <a href={`mailto:${contact.email}`} aria-label={t("Correo de la firma")}><Mail size={17} aria-hidden="true" /></a>
              <a href={`tel:${tel}`} aria-label={tel === contact.usTel ? t("Teléfono de Estados Unidos") : t("Teléfono de Colombia")}><Phone size={17} aria-hidden="true" /></a>
              <a href={linkedin} aria-label={t("LinkedIn de ${name}").replace("${name}", String(name))}><BrandIcon name="LinkedIn" size={19} /></a>
              {social?.map(([platform, url]) => (
                <a key={platform} href={url} aria-label={t("${platform} de ${name}").replace("${platform}", String(platform)).replace("${name}", String(name))}><BrandIcon name={platform} size={19} /></a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
