import { getTranslation } from '@/lib/i18n-server';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { MaskTitle } from '@/components/mask-title';
import { clientStories } from '@/lib/content';

export async function ClientTestimonials() {
  const { t } = await getTranslation();

  return (
    <section className="client-stories client-testimonials" id="testimonios" aria-labelledby="client-stories-title">
      <div className="container">
        <MaskTitle id="client-stories-title">{t("Lo que dicen nuestros clientes")}</MaskTitle>
        <div className="testimonials-grid">
          {clientStories.map(({ initials, name, role, story }) => (
            <article className="testimonial" key={name}>
              <div className="testimonial-portrait">
                <Image src={`/images/testimonio-${initials.toLowerCase()}.webp`} alt="" width={112} height={112} />
                <small>{t("Retrato ilustrativo")}</small>
              </div>
              <div className="testimonial-stars" role="img" aria-label="5 de 5 estrellas">
                {[1, 2, 3, 4, 5].map(star => <Star key={star} size={16} fill="currentColor" aria-hidden="true" />)}
              </div>
              <p className="testimonial-story">{t(story)}</p>
              <div className="testimonial-person">
                <div><strong>{name}</strong><span>{t(role)}</span></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
