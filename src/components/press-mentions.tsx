import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { MaskTitle } from '@/components/mask-title';
import { localizedPath } from '@/lib/i18n';

const outlets = [
  { key: 'ntn24', label: 'Entrevista en NTN24', href: '/#videos' },
  { key: 'asuntos-legales', label: 'Asuntos Legales', href: 'https://www.asuntoslegales.com.co/' },
  { key: 'legis', label: 'Legis', href: 'https://www.legis.com.co/' },
  { key: 'revista-impuestos', label: 'Revista Impuestos, edición 255', href: 'https://www.legis.com.co/revista-de-orientacion-tributaria-impuestos-255-libro-digital/p' },
];

export async function PressMentions() {
  const { language, t } = await getTranslation();

  return (
    <section className="press-mentions" aria-labelledby="press-title">
      <div className="container">
        <MaskTitle id="press-title">{t("Se ha visto en")}</MaskTitle>
        <ul className="press-outlets">
          {outlets.map(({ key, label, href }) => (
            <li key={key}>
              <a href={localizedPath(href, language)} aria-label={t(label)}>
                <Image src={`/images/medio-${key}.webp`} alt="" fill sizes="150px" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
