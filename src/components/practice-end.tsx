import { HomeContact } from '@/components/home-contact';
import { BrandIcon } from '@/components/brand-icon';
import { MaskTitle } from '@/components/mask-title';
import { PracticeCard } from '@/components/site';
import { Mail } from 'lucide-react';
import { contact, type Practice } from '@/lib/content';
import { getTranslation } from '@/lib/i18n-server';

export async function PracticeEnd({ practice, related }: { practice: Practice; related: Practice[] }) {
  const { language } = await getTranslation();
  const english = language === 'en';
  const title = practice.slug === 'marcas'
    ? english ? 'Need help registering a trademark in Colombia or the United States?' : '¿Necesita asesoría para registrar su marca en Colombia o Estados Unidos?'
    : english ? 'How can our team help?' : '¿Cómo puede ayudarle nuestro equipo?';

  return (
    <>
      <section className="practice-contact-band" aria-labelledby="practice-contact-title">
        <div className="container">
          <div>
            <MaskTitle id="practice-contact-title">{title}</MaskTitle>
            <p>{english ? 'Contact our specialist using the links below:' : 'Contacta a nuestro asesor experto en los enlaces:'}</p>
          </div>
          <div className="home-contact-links">
            <a href={contact.whatsapp}><BrandIcon name="WhatsApp" size={20} />WhatsApp · {contact.phone}</a>
            <a href={`mailto:${contact.email}`}><Mail size={19} aria-hidden="true" />{contact.email}</a>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="simple-section practice-related" aria-labelledby="practice-related-title">
          <div className="container">
            <MaskTitle id="practice-related-title">{english ? 'Related services' : 'Servicios relacionados'}</MaskTitle>
            <div className="practices-grid">
              {related.map(area => <PracticeCard key={area.slug} practice={area} />)}
            </div>
          </div>
        </section>
      )}
      <HomeContact showContactLinks={false} initialTopic={practice.title} />
    </>
  );
}
