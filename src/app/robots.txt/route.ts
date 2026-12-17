import { cmsEnabled, cmsFetch, cmsUnavailable } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };
  const environment = process.env.BUSTOS_CMS_ENV;
  if ((environment || cmsEnabled()) && environment !== 'production') {
    return new Response('User-agent: *\nDisallow: /\n', { headers });
  }
  if (cmsEnabled()) {
    try {
      const upstream = await cmsFetch('/robots.txt');
      if (upstream.status === 200 && /^text\/plain(?:;|$)/i.test(upstream.headers.get('Content-Type') ?? '')) {
        return new Response(upstream.body, { headers });
      }
      await upstream.body?.cancel();
      return cmsUnavailable(null, headers);
    } catch {
      return cmsUnavailable(null, headers);
    }
  }
  return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /privacidad\n\nSitemap: https://bustosabogados.com/sitemap.xml\n', { headers });
}
