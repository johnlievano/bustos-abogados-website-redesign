import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { MaskTitle } from '@/components/mask-title';

const clients = [
  ['metro', 'Metro de Bogotá', 'https://concejodebogota.gov.co/cbogota/site/edic/base/port/inicio.php'],
  ['modlily', 'Modlily'],
  ['hawk', 'Hawk Express', 'https://www.hawkxinc.com/'],
  ['rotita', 'Rotita', 'https://www.rotita.com/'],
  ['bbva', 'BBVA Seguros', 'https://www.bbvaseguros.com.co/'],
  ['rosewe', 'Rosewe', 'https://www.rosewe.com/'],
];

export async function ClientLogos() {
  const { t } = await getTranslation();

  return (
    <section className="client-logos" aria-labelledby="client-logos-title">
      <div className="container">
        <MaskTitle id="client-logos-title">{t("Confían en nosotros")}</MaskTitle>
        <ul>
          {clients.map(([key, name, url]) => {
            const logo = <Image src={`/images/cliente-${key}.webp`} alt={name} width={240} height={120} sizes="160px" />;
            return <li key={key}>{url ? <a href={url}>{logo}</a> : logo}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}
