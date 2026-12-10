import englishUI from './en-ui.json';

export type Language = 'es' | 'en';
export const languageCookie = 'bustos-language';

export function isLanguage(value: string): value is Language {
  return value === 'es' || value === 'en';
}

export function stripLanguage(path: string) {
  return path.replace(/^\/(es|en)(?=\/|$)/, '') || '/';
}

export function localizedPath(path: string, language: Language) {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (language === 'es') return path;
  return path === '/' ? '/en' : `/en${path.replace(/^\/(?=[?#])/, '')}`;
}

export function translator(language: Language, additionalCopy: Record<string, string> = {}) {
  if (language === 'es') return (text: string) => text;
  const messages: Record<string, string> = englishUI;
  return (text: string) => additionalCopy[text] ?? messages[text] ?? text;
}
