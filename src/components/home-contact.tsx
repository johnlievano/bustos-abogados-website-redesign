import { getTranslation } from '@/lib/i18n-server';
import { Mail } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import ContactForm from '@/components/contact-form';
import { MaskTitle } from '@/components/mask-title';
import { SectionEyebrow } from '@/components/site';
import { contact } from '@/lib/content';

export async function HomeContact({ showContactLinks = true, initialTopic }: {
  showContactLinks?: boolean;
  initialTopic?: string;
}) {
  const { t } = await getTranslation();

  return (
    <section className="home-contact" id="consulta" aria-labelledby="home-contact-title">
      <div className="container home-contact-grid">
        <header className="home-contact-header">
          <div className="home-contact-intro">
            <SectionEyebrow>{t("Hablemos de su proyecto")}</SectionEyebrow>
            <MaskTitle id="home-contact-title" accent={t("una conversación.")}>{t("El primer paso es")}</MaskTitle>
            <p>{t("Cuéntenos qué necesita proteger o resolver. Le ayudaremos a identificar el siguiente paso.")}</p>
          </div>
          {showContactLinks && <div className="home-contact-links">
            <a href={`mailto:${contact.email}`}><Mail size={19} aria-hidden="true" />{contact.email}</a>
            <a href={contact.whatsapp}><BrandIcon name="WhatsApp" size={20} />{t("Escribir por WhatsApp")}</a>
          </div>}
        </header>
        <ContactForm initialTopic={initialTopic} />
      </div>
    </section>
  );
}
