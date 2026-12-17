"use client";
import { useTranslation } from '@/components/language-provider';
import { PreviewSettings } from './preview-settings';
import { useContext, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUpRight, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import { contact, practices } from '@/lib/content';
// código nuevo edizon
import type { ContactFormConfig, ContactFormField } from '@/lib/cms-typography-and-elements';

type ContactFormProps = {
  initialTopic?: string;
  cmsNotice?: { path: string; noticeVersion: string };
  fallbackEmail?: string;
  topics?: { path: string; title: string }[];
  copy?: { heading?: string; notice?: string; submitLabel?: string; successHeading?: string };
  formConfig?: ContactFormConfig;
  pageOverrides?: ContactFormConfig;
  sourcePath?: string;
};

export function ContactFormWithTopic(props: Omit<ContactFormProps, 'initialTopic'> = {}) {
 const params = useSearchParams();
 return <ContactForm key={params.get('tema')} initialTopic={params.get('tema') || ''} {...props}/>;
}

// código nuevo edizon
function groupCustomFields(fields: ContactFormField[]) {
  const rows: ContactFormField[][] = [];
  let buffer: ContactFormField[] = [];
  for (const field of fields) {
    if (field.width === 'half' && field.type !== 'textarea') {
      buffer.push(field);
      if (buffer.length === 2) {
        rows.push(buffer);
        buffer = [];
      }
    } else {
      if (buffer.length) {
        rows.push(buffer);
        buffer = [];
      }
      rows.push([field]);
    }
  }
  if (buffer.length) rows.push(buffer);
  return rows;
}

export default function ContactForm({ initialTopic = '', cmsNotice, fallbackEmail = contact.email, copy, topics, formConfig: initialConfig, pageOverrides, sourcePath }: ContactFormProps) {
  const receipt = useRef<{ body: string; key: string } | null>(null);
  const sending = useRef(false);
  const { language, t } = useTranslation();
  const options = topics?.map(({ path, title }) => {
    const slug = path.split('/').at(-1);
    const historicalTitle = practices.find(practice => practice.slug === slug)?.title;
    return { key: path, label: title, submitted: title, aliases: [slug, title, historicalTitle, historicalTitle && t(historicalTitle)] };
  }) ?? practices.map(({ slug, title }) => {
    // código nuevo edizon
    const unified = slug === 'marcas'
      ? (language === 'en' ? 'Trademark Registration in Colombia' : 'Registro de Marcas en Colombia')
      : t(title);
    return { key: slug, label: unified, submitted: unified, aliases: [slug, title, t(title), unified] };
  });
  const otherTopic = t("Otro asunto");
  options.push({ key: 'other', label: otherTopic, submitted: otherTopic, aliases: [otherTopic] });
  const defaultTopic = options.find(option => option.key === initialTopic || option.aliases.includes(initialTopic))?.key ?? '';
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+57');
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState<string | null>(null);

  const draft = useContext(PreviewSettings);
  const formConfig = draft ? { ...draft.contactFormDefaults, ...pageOverrides } : initialConfig;
  const customFields = formConfig?.fields?.length ? formConfig.fields : null;
  const effectiveHeading = copy?.heading || formConfig?.heading || t("Cuéntenos su caso.");
  const effectiveEyebrow = formConfig?.eyebrow || t("FORMULARIO DE CONTACTO");
  const effectiveIntro = formConfig?.intro || t("Comparta solo la información necesaria para un primer contacto. No adjunte ni incluya documentos o datos confidenciales.");
  const effectiveNotice = copy?.notice || formConfig?.notice;
  const effectiveSubmitLabel = copy?.submitLabel || formConfig?.submitLabel || t("Enviar consulta");
  const effectiveSuccessHeading = copy?.successHeading || formConfig?.successHeading || t("Mensaje recibido.");
  const effectiveSuccessMessage = formConfig?.successMessage;
  const effectiveErrorMessage = formConfig?.errorMessage;
  const effectiveFootnote = formConfig?.footnote || t("* Campos obligatorios. El envío del formulario no establece por sí solo una relación abogado-cliente.");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);

    // código nuevo edizon
    const rawPhoneCheck = String(fields.get('phone') ?? '').trim();
    const phoneDigits = rawPhoneCheck.replace(/\D/g, '');
    if (rawPhoneCheck && phoneDigits.length < 7) {
      setError(t("Introduce un número de teléfono válido (mínimo 7 dígitos)."));
      setStatus('error');
      return;
    }

    sending.current = true;
    setStatus('sending');
    setError('');

    let payload: Record<string, unknown>;
    let summaryForWhatsapp = '';

    if (customFields) {
      const extraFields: Record<string, string> = {};
      let resolvedName = '';
      let resolvedEmail = '';
      let resolvedPhone = '';
      let resolvedCountry = '';
      let resolvedTopic = '';
      let resolvedMessage = '';

      for (const field of customFields) {
        const raw = field.type === 'checkbox'
          ? (fields.get(field.name) ? 'Sí' : 'No')
          : String(fields.get(field.name) ?? '').trim();
        if (!raw) continue;
        if (field.name === 'name' && !resolvedName) resolvedName = raw;
        else if (field.name === 'email' && !resolvedEmail) resolvedEmail = raw;
        else if (field.name === 'phone' && !resolvedPhone) resolvedPhone = raw;
        else if (field.name === 'country' && !resolvedCountry) resolvedCountry = raw;
        else if (field.name === 'topic' && !resolvedTopic) resolvedTopic = raw;
        else if (field.name === 'message' && !resolvedMessage) resolvedMessage = raw;
        else extraFields[field.label] = raw;

        if (!resolvedName && field.type === 'text') resolvedName = raw;
        if (!resolvedEmail && field.type === 'email') resolvedEmail = raw;
      }

      if (!resolvedMessage) {
        const compiled = Object.entries(extraFields).map(([k, v]) => `${k}: ${v}`).join(' | ');
        resolvedMessage = compiled.length >= 10 ? compiled : `Consulta enviada desde el formulario (${compiled || resolvedName || 'web'}).`;
      }
      summaryForWhatsapp = `${resolvedName} (${resolvedEmail}): ${resolvedMessage}`.slice(0, 400);
      payload = {
        name: resolvedName || 'Contacto web',
        email: resolvedEmail || 'sin-correo@bustos.local',
        phone: resolvedPhone,
        country: resolvedCountry,
        topic: resolvedTopic,
        message: resolvedMessage,
        website: String(fields.get('website') ?? ''),
        ...(Object.keys(extraFields).length ? { extraFields } : {}),
        ...(sourcePath ? { formSourcePath: sourcePath } : {}),
        ...(cmsNotice && { noticeVersion: cmsNotice.noticeVersion, locale: language }),
      };
    } else {
      const number = String(fields.get('phone') ?? '').trim();
      const prefix = String(fields.get('phonePrefix') ?? '');
      const phone = number && prefix && !number.startsWith('+') ? `${prefix} ${number}` : number;
      fields.delete('phonePrefix');
      fields.set('phone', phone);
      const topic = options.find(option => option.key === fields.get('topic'));
      if (topic) fields.set('topic', topic.submitted);
      summaryForWhatsapp = `${String(fields.get('name') ?? '')}: ${String(fields.get('message') ?? '')}`.slice(0, 400);
      payload = {
        ...Object.fromEntries(fields),
        ...(sourcePath ? { formSourcePath: sourcePath } : {}),
        ...(cmsNotice && { noticeVersion: cmsNotice.noticeVersion, locale: language }),
      };
    }

    const body = JSON.stringify(payload);
    try {
      if (!receipt.current || receipt.current.body !== body) receipt.current = { body, key: crypto.randomUUID() };
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': receipt.current.key },
        body,
      });
      const result = await response.json().catch(() => null);
      const confirmed = cmsNotice
        ? response.status === 201 && typeof result?.id === 'string' && result.id.length > 0
        : response.ok && result?.ok === true;
      if (!confirmed) {
        const errors: Record<number, string> = {
          409: 'No pudimos confirmar este envío. Revisa los datos antes de volver a intentar.',
          422: 'Revisa los campos del formulario y vuelve a intentar.',
          429: 'Espera unos minutos antes de enviar otra consulta.',
        };
        setError(effectiveErrorMessage || t(errors[response.status] ?? 'No pudimos confirmar el envío. Vuelve a intentar con los mismos datos.'));
        setStatus('error');
        return;
      }
      receipt.current = null;
      if (formConfig?.delivery?.whatsappEnabled && formConfig.delivery.whatsappNumber) {
        const digits = formConfig.delivery.whatsappNumber.replace(/\D/g, '');
        if (digits.length >= 7) {
          const introMsg = formConfig.delivery.whatsappIntro || 'Hola, acabo de enviar una consulta desde el sitio web:';
          setLastWhatsappUrl(`https://wa.me/${digits}?text=${encodeURIComponent(`${introMsg} ${summaryForWhatsapp}`)}`);
        }
      }
      setStatus('success');
      setPhonePrefix('+57');
      form.reset();
    } catch {
      setError(effectiveErrorMessage || t('No pudimos confirmar el envío. Vuelve a intentar con los mismos datos.'));
      setStatus('error');
    } finally {
      sending.current = false;
    }
  }

  const emailLink = fallbackEmail ? <a href={'mailto:' + fallbackEmail}>{fallbackEmail}</a> : null;
  if (status === 'success') return <div className="form-success" role="status">
    <CheckCircle2 size={36} aria-hidden="true"/>
    <h2 tabIndex={-1} ref={heading => { heading?.focus(); }}>{effectiveSuccessHeading}</h2>
    <p>{effectiveSuccessMessage
      ? effectiveSuccessMessage
      : emailLink
        ? <>{t("Su consulta se guardó correctamente. Si necesita agregar información, puede escribir a")} {emailLink}.</>
        : t("Su consulta se guardó correctamente.")}</p>
    {lastWhatsappUrl && (
      <a href={lastWhatsappUrl} target="_blank" rel="noopener noreferrer" className="button button-gold" style={{ marginBottom: '12px' }}>
        {t("Continuar por WhatsApp")} <ArrowUpRight size={17} aria-hidden="true"/>
      </a>
    )}
    <button type="button" onClick={() => setStatus('idle')} className="text-link">
      {t("Enviar otra consulta")} <ArrowUpRight size={17} aria-hidden="true"/>
    </button>
  </div>;

  return <form action="/api/contacto" method="post" onSubmit={submit} className="contact-form">
    <div className="form-heading">
      <span data-part-field="eyebrow">{effectiveEyebrow}</span>
      <h2 data-part-field="heading">{effectiveHeading}</h2>
      <p data-part-field="intro">{effectiveIntro}</p>
      {effectiveNotice && <p data-part-field="notice">{effectiveNotice}</p>}
    </div>

    {customFields ? (
      groupCustomFields(customFields).map((row, rIdx) => {
        const renderField = (field: ContactFormField) => {
          if (field.type === 'checkbox') {
            return (
              <label key={field.id} className="cms-form-checkbox">
                <input data-part-field={`custom-${field.id}`} name={field.name} type="checkbox" required={field.required} value="true" />
                <span><span data-part-field={`field-${field.id}`}>{field.label}</span> {field.required && <span aria-hidden="true">*</span>}</span>
              </label>
            );
          }
          if (field.type === 'textarea') {
            return (
              <label key={field.id}>
                <span className="form-label"><span data-part-field={`field-${field.id}`}>{field.label}</span> {field.required && <span aria-hidden="true">*</span>}</span>
                <textarea data-part-field={`custom-${field.id}`} name={field.name} required={field.required} rows={4} maxLength={3000} placeholder={field.placeholder || ''} />
              </label>
            );
          }
          if (field.type === 'select') {
            const selectOptions = field.options?.length ? field.options : options.map(o => o.label);
            return (
              <label key={field.id}>
                <span className="form-label"><span data-part-field={`field-${field.id}`}>{field.label}</span> {field.required && <span aria-hidden="true">*</span>}</span>
                <select data-part-field={`custom-${field.id}`} name={field.name} required={field.required} defaultValue="">
                  <option value="" disabled>{field.placeholder || t("Seleccione una opción")}</option>
                  {selectOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </label>
            );
          }
          return (
            <label key={field.id}>
              <span className="form-label"><span data-part-field={`field-${field.id}`}>{field.label}</span> {field.required && <span aria-hidden="true">*</span>}</span>
              <input
                data-part-field={`custom-${field.id}`} name={field.name}
                type={field.type}
                required={field.required}
                maxLength={254}
                placeholder={field.placeholder || ''}
              />
            </label>
          );
        };
        return row.length === 2 || row[0]?.width === 'half'
          ? <div key={rIdx} className="form-row">{row.map(renderField)}</div>
          : <div key={rIdx}>{renderField(row[0])}</div>;
      })
    ) : (
      <>
        {/* código nuevo edizon */}
        <div className="form-row"><label><span className="form-label"><span data-part-field="label-name">{formConfig?.nativeFields?.["label-name"] || t("Nombre completo")}</span> <span aria-hidden="true">*</span></span><input data-part-field="placeholder-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={120} placeholder={formConfig?.nativeFields?.["placeholder-name"] || (t("Su nombre"))}/></label><label><span className="form-label"><span data-part-field="label-email">{formConfig?.nativeFields?.["label-email"] || t("Correo electrónico")}</span> <span aria-hidden="true">*</span></span><input data-part-field="placeholder-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder={formConfig?.nativeFields?.["placeholder-email"] || 'correo@ejemplo.com'}/></label></div>
        <div className="form-row"><fieldset className="contact-phone">
          <legend><span data-part-field="label-phone">{formConfig?.nativeFields?.["label-phone"] || t("Teléfono")}</span> <small>{t("(opcional)")}</small></legend>
          <div className="contact-phone-controls">
            <div className="contact-phone-prefix">
              <span aria-hidden="true">{phonePrefix || '+'}<ChevronDown size={14} /></span>
              <select name="phonePrefix" aria-label={t("Prefijo del teléfono")} autoComplete="tel-country-code"
                value={phonePrefix} onChange={event => setPhonePrefix(event.target.value)}>
              <option value="+57">+57 · Colombia</option>
              <option value="+1">{t("+1 · Estados Unidos, Canadá y otros")}</option>
              <option value="+54">+54 · Argentina</option>
              <option value="+55">{t("+55 · Brasil")}</option>
              <option value="+56">+56 · Chile</option>
              <option value="+506">+506 · Costa Rica</option>
              <option value="+593">+593 · Ecuador</option>
              <option value="+34">{t("+34 · España")}</option>
              <option value="+502">+502 · Guatemala</option>
              <option value="+52">{t("+52 · México")}</option>
              <option value="+507">{t('+507 · Panamá')}</option>
              <option value="+51">{t('+51 · Perú')}</option>
              <option value="+598">+598 · Uruguay</option>
              <option value="+58">+58 · Venezuela</option>
              <option value="">{t("Otro (+)")}</option>
              </select>
            </div>
            {/* código nuevo edizon */}
            <input data-part-field="placeholder-phone" name="phone" type="tel" minLength={7} aria-label={t("Número de teléfono")} autoComplete="tel-national" maxLength={30} placeholder={formConfig?.nativeFields?.["placeholder-phone"] || (t("Su número"))} />
          </div>
        </fieldset><label><span className="form-label"><span data-part-field="label-country">{formConfig?.nativeFields?.["label-country"] || t("País relacionado")}</span> <span aria-hidden="true">*</span></span><select data-part-field="placeholder-country" name="country" required defaultValue=""><option value="" disabled>{formConfig?.nativeFields?.["placeholder-country"] || (t("Seleccione un país"))}</option><option>Colombia</option><option>{t("Estados Unidos")}</option><option>{t("Otro / varios países")}</option></select></label></div>
        <label><span className="form-label"><span data-part-field="label-topic">{formConfig?.nativeFields?.["label-topic"] || t("Tema de consulta")}</span> <span aria-hidden="true">*</span></span><select data-part-field="placeholder-topic" name="topic" required defaultValue={defaultTopic}>
          <option value="" disabled>{formConfig?.nativeFields?.["placeholder-topic"] || (t("Seleccione un tema"))}</option>
          {options.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
        </select></label>
        <label><span className="form-label"><span data-part-field="label-message">{formConfig?.nativeFields?.["label-message"] || t("Describa brevemente su necesidad")}</span> <span aria-hidden="true">*</span></span><textarea data-part-field="placeholder-message" name="message" required minLength={10} maxLength={3000} rows={5} placeholder={formConfig?.nativeFields?.["placeholder-message"] || (t("¿En qué podemos ayudarle? Indique si hay alguna fecha importante."))}/></label>
      </>
    )}

    {/* código nuevo edizon */}
    <div className="hidden-field" aria-hidden="true"><label>{t("Sitio web")}<input name="website" tabIndex={-1} aria-hidden="true" autoComplete="off"/></label></div>
    <div className="form-privacy">
      <span data-part-field="privacyText">{formConfig?.privacyText || t("Los datos enviados se usan para gestionar esta consulta. La")}</span>{' '}
      <Link href={formConfig?.privacyHref || "/privacidad"} data-part-field="privacyLabel">{formConfig?.privacyLabel || t("política de privacidad formal está pendiente de confirmación")}</Link>{' '}
      <span data-part-field="privacySuffix">{formConfig?.privacySuffix || t("antes de la publicación definitiva.")}</span>
    </div>
    {status === 'error' && <p className="form-error" role="alert"><AlertCircle size={17} aria-hidden="true"/>{error}
      {emailLink && <> {t("También puede escribir a")} {emailLink}.</>}</p>}
    <button
      data-part-field="submitLabel"
      className="button button-burgundy"
      type="submit"
      disabled={status === 'sending'}
      style={formConfig?.buttonBg || formConfig?.buttonText ? { backgroundColor: formConfig.buttonBg, color: formConfig.buttonText } : undefined}
    >
      {status === 'sending' ? t("Enviando...") : effectiveSubmitLabel}
      <ArrowUpRight size={18} aria-hidden="true"/>
    </button>
    <p className="form-footnote" data-part-field="footnote">{effectiveFootnote}</p>
  </form>;
}
