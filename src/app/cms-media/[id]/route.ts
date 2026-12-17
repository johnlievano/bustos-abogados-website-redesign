import { cmsEnabled, cmsFetch, cmsUnavailable } from '@/lib/cms';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const variant = new URL(request.url).searchParams.get('variant');
  if (!cmsEnabled() || !/^[a-f0-9-]{36}$/i.test(id) || (variant && !/^w[1-9]\d{0,3}$/.test(variant))) {
    return new Response(null, { status: 404 });
  }
  let upstream: Response;
  try {
    upstream = await cmsFetch('/api/v1/public/media/' + id + (variant ? '?variant=' + variant : ''));
  } catch {
    return cmsUnavailable();
  }
  if (!upstream.ok) return upstream.status === 404 ? new Response(null, { status: 404 }) : cmsUnavailable();
  const headers = new Headers({ 'X-Content-Type-Options': 'nosniff' });
  for (const key of ['content-type', 'content-disposition', 'cache-control']) {
    const value = upstream.headers.get(key);
    if (value) headers.set(key, value);
  }
  return new Response(upstream.body, { headers });
}
