import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';

const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const kinds = new Set(['content.published', 'content.archived', 'settings.published', 'redirect.updated']);
const maxBytes = 16 * 1024;
const maxClockSkew = 300;

function reply(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks, size);
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return;
    }
    chunks.push(value);
  }
}

function validEvent(value: unknown) {
  if (!value || typeof value !== 'object') return false;
  const event = value as Record<string, unknown>;
  return typeof event.id === 'string' && idPattern.test(event.id)
    && typeof event.kind === 'string' && kinds.has(event.kind)
    && typeof event.revisions === 'number' && Number.isSafeInteger(event.revisions) && event.revisions > 0
    && typeof event.createdAt === 'string' && Number.isFinite(Date.parse(event.createdAt))
    && Array.isArray(event.routes) && event.routes.every(path =>
      typeof path === 'string' && path.length <= 1024 && /^\/(?!\/)[^?#\\\s]*$/.test(path),
    );
}

export async function POST(request: Request) {
  const secret = process.env.BUSTOS_REVALIDATION_SECRET;
  if (!secret || secret.length < 32) return reply(503);
  const signature = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(request.headers.get('X-Bustos-Signature') ?? '');
  if (!signature || Math.abs(Math.floor(Date.now() / 1000) - Number(signature[1])) > maxClockSkew) return reply(401);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415);

  const body = await readBody(request);
  if (!body) return reply(413);
  const expected = createHmac('sha256', secret).update(signature[1] + '.').update(body).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature[2], 'hex'))) return reply(401);

  let event: unknown;
  try {
    event = JSON.parse(body.toString('utf8'));
  } catch {
    return reply(400);
  }
  if (!validEvent(event)) return reply(400);

  // Las páginas comparten ajustes, fichas relacionadas y tarjetas. Revalidar el
  // layout interno también cubre las URL públicas reescritas a /es.
  // Repetir la operación vuelve a leer el estado vigente de la API.
  revalidatePath('/[language]', 'layout');
  revalidatePath('/sitemap.xml');
  return reply(204);
}
