import { cache } from 'react';
import { language as rootLanguage } from 'next/root-params';
import { notFound } from 'next/navigation';
import { isLanguage, translator, type Language } from './i18n';

// React scopes this cache to the current server render, including private previews.
export const previewLocale = cache((): { value?: Language } => ({}));

export async function getTranslation() {
  const language = previewLocale().value ?? await rootLanguage();
  if (!language || !isLanguage(language)) notFound();

  return { language, t: await translationFor(language) };
}

export async function translationFor(language: Language) {
  const copy = language === 'en' ? (await import('./en-content.json')).default : {};
  return translator(language, copy);
}
