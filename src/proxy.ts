import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { isLanguage, languageCookie, localizedPath, type Language } from '@/lib/i18n';

import { previewHeaders } from '@/lib/cms-preview';

import { cmsEnabled, cmsFetch, cmsUnavailable } from '@/lib/cms';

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

function protectIndex<T extends Response>(response: T): T {
  const environment = process.env.BUSTOS_CMS_ENV;
  if (environment === 'staging') response.headers.set('Cache-Control', 'private, no-store');
  if ((environment || cmsEnabled()) && environment !== 'production') {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

function stagingChallenge(request: NextRequest) {
  if (process.env.BUSTOS_CMS_ENV !== 'staging' ||
      ['/api/health', '/api/revalidar'].includes(request.nextUrl.pathname)) return;
  const password = process.env.BUSTOS_CMS_STAGING_ACCESS_PASSWORD;
  const authorization = request.headers.get('Authorization');
  if (password && password.length >= 32 && authorization) {
    const expected = 'Basic ' + Buffer.from('bustos:' + password).toString('base64');
    const digest = (value: string) => createHash('sha256').update(value).digest();
    if (timingSafeEqual(digest(authorization), digest(expected))) return;
  }
  return protectIndex(new NextResponse(null, {
    status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Bustos staging", charset="UTF-8"' },
  }));
}

function unavailable(language: Language) {
  const title = language === 'en' ? 'Site temporarily unavailable' : 'Sitio temporalmente no disponible';
  const message = language === 'en' ? 'Please try again in a moment.' : 'Vuelve a intentarlo en unos instantes.';
  const retry = language === 'en' ? 'Reload page' : 'Volver a cargar';
  return protectIndex(cmsUnavailable(`<!doctype html><html lang="${language}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body><main><h1>${title}</h1><p>${message}</p><a href="">${retry}</a></main></body></html>`,
  { 'Content-Type': 'text/html; charset=utf-8' }));
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const challenge = stagingChallenge(request);
  if (challenge) return challenge;
  if (/^\/(?:api|cms-media|images|sitemap\.xml)(?:\/|$)/.test(path)) {
    return protectIndex(NextResponse.next());
  }
  if (path === '/preview' || path.startsWith('/preview/')) {
    const response = NextResponse.next();
    for (const [key, value] of Object.entries(previewHeaders())) response.headers.set(key, value);
    return response;
  }
  const usesCms = cmsEnabled();
  const knownSection = /^\/(?:firma|contacto|preguntas-frecuentes|privacidad|areas-de-practica|recursos)(?:\/|$)/.test(path);
  const preference = request.cookies.get(languageCookie)?.value ?? '';
  const language = isLanguage(preference) ? preference : browserLanguage(request.headers.get('accept-language') ?? '');
  if (usesCms && path !== '/en/' && path !== '/es/') {
    const home = path === '/' || path === '/es' || path === '/en';
    const pageLanguage = path === '/en' || path.startsWith('/en/') ? 'en' : path === '/' || knownSection ? language : 'es';
    try {
      const endpoint = home ? '/health/ready' : '/api/v1/public/redirect?' + new URLSearchParams({ path });
      const upstream = await cmsFetch(endpoint, { signal: AbortSignal.timeout(3000) });
      const location = upstream.headers.get('Location');
      if ((home && !upstream.ok) || upstream.status >= 500 || [401, 403, 429].includes(upstream.status)) {
        return unavailable(pageLanguage);
      }
      if (upstream.status === 301 && location && /^\/(?!\/)/.test(location) &&
          !/[\r\n\\]/.test(location) && location !== path) {
        const target = new URL(location, request.url);
        if (!target.search) target.search = request.nextUrl.search;
        return protectIndex(NextResponse.redirect(target, 301));
      }
    } catch {
      return unavailable(pageLanguage);
    }
  }
  if (path !== '/' && path.endsWith('/')) {
    const target = new URL(request.url);
    target.pathname = path.slice(0, -1);
    return protectIndex(NextResponse.redirect(target, 308));
  }
  if (!knownSection && path !== '/') {
    const customPage = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(path) &&
      path.length <= 200 && !/^\/(?:es|en|api|cms-media|preview|robots|sitemap)(?:\/|$)/.test(path);
    if (usesCms && customPage) {
      const internal = request.nextUrl.clone();
      internal.pathname = '/es' + path;
      return protectIndex(NextResponse.rewrite(internal));
    }
    return protectIndex(NextResponse.next());
  }
  const url = request.nextUrl.clone();
  url.pathname = localizedPath(url.pathname, language);
  const response = language === 'en' ? NextResponse.redirect(url) : NextResponse.next();
  response.headers.append('Vary', 'Accept-Language, Cookie');
  if (language === 'en') response.headers.set('Cache-Control', 'private, no-store');
  return protectIndex(response);
}

export const config = {
  matcher: ['/api/:path*', '/cms-media/:path*', '/images/:path*', '/sitemap.xml', '/((?!api(?:/|$)|_next(?:/|$)|cms-media(?:/|$)|images(?:/|$)|\\.well-known(?:/|$)|(?:robots\\.txt|sitemap\\.xml|favicon\\.ico|icon\\.png)(?:/|$)).*)'],
};
