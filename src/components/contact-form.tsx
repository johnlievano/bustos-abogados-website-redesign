"use client";
import { useTranslation } from '@/components/language-provider';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { LocalizedLink as Link } from '@/components/language-provider';
import { ArrowUpRight, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import { contact, practices } from '@/lib/content';
export function ContactFormWithTopic() {
 const params = useSearchParams();
 return <ContactForm key={params.get('tema')} initialTopic={params.get('tema') || ''}/>;
}
export default function ContactForm({ initialTopic = '' }: { initialTopic?: string }){
  const { t } = useTranslation();
const [status,setStatus]=useState<'idle'|'sending'|'success'|'error'>('idle');const [error,setError]=useState('');
 const [phonePrefix, setPhonePrefix] = useState('+57');
 async function submit(event: FormEvent<HTMLFormElement>) {
   event.preventDefault();
   setStatus('sending');
   setError('');
   const form = event.currentTarget;
   const fields = new FormData(form);
   const number = String(fields.get('phone') ?? '').trim();
   const prefix = String(fields.get('phonePrefix') ?? '');
   const phone = number && prefix && !number.startsWith('+') ? `${prefix} ${number}` : number;
   fields.delete('phonePrefix');
   fields.set('phone', phone);

   try {
     const response = await fetch('/api/contacto', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(Object.fromEntries(fields)),
     });
     const result = await response.json();
     if (!response.ok) throw new Error((result.error && t(result.error)) || 'No se pudo enviar el mensaje.');
     setStatus('success');
     setPhonePrefix('+57');
     form.reset();
   } catch (err) {
     setError(err instanceof Error ? err.message : t("No se pudo enviar el mensaje."));
     setStatus('error');
   }
 }
 if(status==='success')return <div className="form-success" role="status"><CheckCircle2 size={36}/><h2>{t("Mensaje recibido.")}</h2><p>{t("Su consulta se guardó correctamente. Si necesita agregar información, puede escribir a")} <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p><button type="button" onClick={()=>setStatus('idle')} className="text-link">{t("Enviar otra consulta")} <ArrowUpRight size={17}/></button></div>;
 return <form onSubmit={submit} className="contact-form"><div className="form-heading"><span>{t("FORMULARIO DE CONTACTO")}</span><h2>{t("Cuéntenos su caso.")}</h2><p>{t("Comparta solo la información necesaria para un primer contacto. No adjunte ni incluya documentos o datos confidenciales.")}</p></div><div className="form-row"><label><span className="form-label">{t("Nombre completo")} <span aria-hidden="true">*</span></span><input name="name" type="text" autoComplete="name" required minLength={2} maxLength={160} placeholder={t("Su nombre")}/></label><label><span className="form-label">{t("Correo electrónico")} <span aria-hidden="true">*</span></span><input name="email" type="email" autoComplete="email" required maxLength={255} placeholder="correo@ejemplo.com"/></label></div><div className="form-row"><fieldset className="contact-phone">
   <legend>{t("Teléfono")} <small>{t("(opcional)")}</small></legend>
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
     <input name="phone" type="tel" aria-label={t("Número de teléfono")} autoComplete="tel-national" maxLength={55} placeholder={t("Su número")} />
   </div>
 </fieldset><label><span className="form-label">{t("País relacionado")} <span aria-hidden="true">*</span></span><select name="country" required defaultValue=""><option value="" disabled>{t("Seleccione un país")}</option><option>Colombia</option><option>{t("Estados Unidos")}</option><option>{t("Otro / varios países")}</option></select></label></div><label><span className="form-label">{t("Tema de consulta")} <span aria-hidden="true">*</span></span><select name="topic" required defaultValue={initialTopic}><option value="" disabled>{t("Seleccione un tema")}</option>{practices.map(p=><option key={p.slug} value={p.title}>{t(p.title)}</option>)}<option>{t("Otro asunto")}</option></select></label><label><span className="form-label">{t("Describa brevemente su necesidad")} <span aria-hidden="true">*</span></span><textarea name="message" required minLength={10} maxLength={3000} rows={5} placeholder={t("¿En qué podemos ayudarle? Indique si hay alguna fecha importante.")}/></label><div className="hidden-field" aria-hidden="true"><label>{t("Sitio web")}<input name="website" tabIndex={-1} autoComplete="off"/></label></div><div className="form-privacy">{t("Los datos enviados se usan para gestionar esta consulta. La")} <Link href="/privacidad">{t("política de privacidad formal está pendiente de confirmación")}</Link> {t("antes de la publicación definitiva.")}</div>{status==='error'&&<p className="form-error" role="alert"><AlertCircle size={17}/>{error} {t("También puede escribir a")} <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>}<button className="button button-burgundy" type="submit" disabled={status==='sending'}>{status==='sending'?t("Enviando..."):t("Enviar consulta")} <ArrowUpRight size={18}/></button><p className="form-footnote">{t("* Campos obligatorios. El envío del formulario no establece por sí solo una relación abogado-cliente.")}</p></form>}
