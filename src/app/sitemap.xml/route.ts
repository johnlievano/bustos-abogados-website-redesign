import { cmsEnabled, cmsFetch, cmsUnavailable } from '@/lib/cms';
import legacySitemap from '@/lib/legacy-sitemap';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (cmsEnabled()) {
    const headers = new Headers({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' });
    if (process.env.BUSTOS_CMS_ENV !== 'production') headers.set('X-Robots-Tag', 'noindex, nofollow');
    try {
      const response = await cmsFetch('/sitemap.xml');
      if (response.status === 200 && /^application\/xml(?:;|$)/i.test(response.headers.get('Content-Type') ?? '')) {
        return new Response(response.body, { headers });
      }
      await response.body?.cancel();
      return cmsUnavailable();
    } catch {
      return cmsUnavailable();
    }
  }
  const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const items = legacySitemap().map(item => '<url><loc>' + escape(item.url) + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    items.join('') + '</urlset>', { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
