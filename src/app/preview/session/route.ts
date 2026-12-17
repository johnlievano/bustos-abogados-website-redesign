import { NextResponse } from 'next/server';
// código nuevo edizon
import { previewCookie, previewDocument, previewHeaders, resolvedPreviewOrigin, resolvedPreviewParent } from '@/lib/cms-preview';

export async function POST(request: Request) {
  const headers = previewHeaders();
  const landing = resolvedPreviewOrigin();
  const parent = resolvedPreviewParent();
  // código nuevo edizon
  const denied = (reason: string) => {
    console.warn('[preview/session] denied:', reason);
    return new Response('Vista previa no disponible', { status: 404, headers });
  };

  const originHeader = request.headers.get('Origin');
  const isProduction = process.env.BUSTOS_CMS_ENV === 'production';
  const localAllowedOrigins = new Set([parent, 'http://127.0.0.1:3410', 'http://localhost:3410']);
  const originValid = isProduction
    ? Boolean(parent && originHeader === parent)
    : (!originHeader || originHeader === 'null' || localAllowedOrigins.has(originHeader));

  if (!parent || !landing || !originValid ||
      !request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return denied(`origin=${originHeader ?? 'missing'} parent=${parent ?? 'missing'} landing=${landing ?? 'missing'}`);
  }

  // Limita la lectura incluso cuando el cliente omite Content-Length.
  const reader = request.body?.getReader();
  if (!reader) return denied('missing-body');
  const decoder = new TextDecoder();
  let body = '';
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 1024) {
      await reader.cancel();
      return denied('body-too-large');
    }
    body += decoder.decode(value, { stream: true });
  }
  const form = new URLSearchParams(body + decoder.decode());
  const token = form.get('token') ?? '';
  const snapshot = form.get('snapshot') ?? '';
  // código nuevo edizon: permite abrir vista previa limpia sin puente visual cuando el editor clásico envía mode=readonly
  const readonly = form.get('mode') === 'readonly';
  if (!await previewDocument(snapshot, token)) return denied(`invalid-preview-doc snapshot=${snapshot}`);

  const path = '/preview/' + snapshot;
  const location = form.get('mode')==='article' ? path+'?mode=article' : readonly ? `${path}?mode=readonly` : path;
  const response = new NextResponse(null, { status: 303, headers: { ...headers, Location: location } });
  const secure = landing.startsWith('https:');
  response.cookies.set(previewCookie, token, {
    path, httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', partitioned: secure, maxAge: 300,
  });
  return response;
}
