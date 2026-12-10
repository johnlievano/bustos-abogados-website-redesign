import { language as rootLanguage } from 'next/root-params';
import { notFound } from 'next/navigation';
import { isLanguage, translator } from './i18n';

export async function getTranslation() {
  const language = await rootLanguage();
  if (!isLanguage(language)) notFound();

  const copy = language === 'en' ? (await import('./en-content.json')).default : {};
  return { language, t: translator(language, copy) };
}
