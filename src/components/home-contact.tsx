// código nuevo edizon
import type { CSSProperties, ReactNode } from 'react';
import { cmsEnabled, cmsSettings } from '@/lib/cms';
import { getTranslation, translationFor } from '@/lib/i18n-server';
import type { Language } from '@/lib/i18n';
import type { ContactFormConfig } from '@/lib/cms-typography-and-elements';
import { Mail } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import ContactForm from '@/components/contact-form';
import { MaskTitle } from '@/components/mask-title';
import { SectionEyebrow } from '@/components/site';
import { contact } from '@/lib/content';

// código nuevo edizon
export async function HomeContact({
  showContactLinks = true,
  initialTopic,
  language,
  preview = false,
  blockId,
  blockStyle,
  customHeading,
  formConfig,
  sourcePath,
  elementsLayer,
}: {
  showContactLinks?: boolean;
  initialTopic?: string;
  language?: Language;
  preview?: boolean;
  blockId?: string;
  blockStyle?: CSSProperties;
  customHeading?: string;
  formConfig?: ContactFormConfig;
  sourcePath?: string;
  elementsLayer?: ReactNode;
}) {
  const resolvedLang = language ?? (await getTranslation()).language;
  const t = await translationFor(resolvedLang);
  const settings = await cmsSettings(resolvedLang);
  const notice = settings?.contactForm;
  const mergedConfig: ContactFormConfig | undefined =
    settings?.contactFormDefaults || formConfig
      ? { ...(settings?.contactFormDefaults ?? {}), ...(formConfig ?? {}) }
      : undefined;

  const formNode = (!cmsEnabled() || notice)
    ? <ContactForm initialTopic={initialTopic} cmsNotice={notice} formConfig={mergedConfig} pageOverrides={preview ? formConfig : undefined} sourcePath={sourcePath} />
    : null;

  return (
    <section
      className="home-contact"
      id="consulta"
      aria-labelledby="home-contact-title"
      data-cms-block-id={blockId}
      data-cms-block-type={blockId ? 'contact-form' : undefined}
      style={blockStyle}
    >
      <div className="container home-contact-grid">
        <header className="home-contact-header">
          <div className="home-contact-intro">
            <SectionEyebrow>{mergedConfig?.eyebrow || t("Hablemos de su proyecto")}</SectionEyebrow>
            {customHeading
              ? <h2 id="home-contact-title">{customHeading}</h2>
              : <MaskTitle id="home-contact-title" accent={t("una conversación.")}>{t("El primer paso es")}</MaskTitle>}
            <p>{mergedConfig?.intro || t("Cuéntenos qué necesita proteger o resolver. Le ayudaremos a identificar el siguiente paso.")}</p>
          </div>
          {showContactLinks && <div className="home-contact-links">
            <a href={`mailto:${contact.email}`}><Mail size={19} aria-hidden="true" />{contact.email}</a>
            {/* código nuevo edizon */}
            <a href={`https://wa.me/${contact.tel.slice(1)}?text=${encodeURIComponent(t('Hola, vi su página web y quisiera consultar con Bustos Abogados.'))}`} target="_blank" rel="noopener noreferrer"><BrandIcon name="WhatsApp" size={20} />{t("Escribir por WhatsApp")}</a>
          </div>}
        </header>
        {formNode && (preview ? <fieldset disabled style={{ display: 'contents' }}>{formNode}</fieldset> : formNode)}
      </div>
      {elementsLayer}
    </section>
  );
}
