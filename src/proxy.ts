import { NextResponse, type NextRequest } from 'next/server';
import { isLanguage, languageCookie, localizedPath, type Language } from '@/lib/i18n';

function browserLanguage(header: string): Language {
  const supported = header.split(',').flatMap(entry => {
    const [tag, ...parameters] = entry.trim().toLowerCase().split(';');
    const language = tag.split('-')[0];
    const weight = parameters.find(parameter => parameter.trim().startsWith('q='));
    const quality = weight ? Number(weight.trim().slice(2)) : 1;
    return isLanguage(language) && quality > 0 && quality <= 1 ? [{ language, quality }] : [];
  });
  supported.sort((first, second) => second.quality - first.quality);
  return supported[0]?.language ?? 'es';
}

export function proxy(request: NextRequest) {
  const preference = request.cookies.get(languageCookie)?.value ?? '';
  const language = isLanguage(preference)
    ? preference
    : browserLanguage(request.headers.get('accept-language') ?? '');

  const url = request.nextUrl.clone();
  url.pathname = localizedPath(url.pathname, language);
  const response = language === 'en' ? NextResponse.redirect(url) : NextResponse.next();
  response.headers.append('Vary', 'Accept-Language, Cookie');
  if (language === 'en') response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: ['/', '/firma', '/contacto', '/preguntas-frecuentes', '/privacidad', '/areas-de-practica/:path*', '/recursos/:path*'],
};
