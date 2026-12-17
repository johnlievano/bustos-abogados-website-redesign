import { cmsEnabled, cmsFetch } from '@/lib/cms';
import { isIP } from 'node:net';
import { NextResponse } from 'next/server';
import { inquiries } from '@/db/schema';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'La solicitud debe contener JSON válido.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'La solicitud debe contener los campos del formulario.' }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;
  if (cmsEnabled()) {
    const token = process.env.BUSTOS_CMS_CONTACT_TOKEN;
    const source = process.env.BUSTOS_CMS_CONTACT_SOURCE;
    const idempotency = request.headers.get('Idempotency-Key');
    const publicOrigin = process.env.BUSTOS_CMS_CONTACT_PUBLIC_ORIGIN ?? source;
    if (!publicOrigin || request.headers.get('origin') !== publicOrigin) {
      return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
    }
    const client = process.env.VERCEL === '1'
      ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
      : process.env.BUSTOS_CMS_ENV === 'local' ? '127.0.0.1' : undefined;
    if (!token || !source || !client || !isIP(client)) {
      return NextResponse.json({ error: 'El formulario no está disponible en este momento.' }, { status: 503 });
    }
    if (!idempotency || !/^[a-zA-Z0-9_-]{1,128}$/.test(idempotency) || (fields.locale !== 'es' && fields.locale !== 'en')) {
      return NextResponse.json({ error: 'Revise los datos del formulario.' }, { status: 422 });
    }
    const { locale, ...submission } = fields;
    try {
      const result = await cmsFetch('/api/v1/public/submissions?locale=' + locale, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotency,
          'X-Bustos-Contact-Proxy': token, 'X-Bustos-Contact-Source': source, 'X-Bustos-Contact-Client-IP': client },
        body: JSON.stringify(submission),
      });
      const data = await result.json();
      if (result.status === 201) {
        if (typeof data?.id !== 'string' || !data.id) {
          return NextResponse.json({ error: 'El CMS no devolvió un recibo.' }, { status: 502 });
        }
        return NextResponse.json({ id: data.id }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } });
      }
      const status = result.status >= 400 && result.status < 600 ? result.status : 502;
      const error = status < 500 && typeof data?.message === 'string'
        ? data.message : 'No se pudo guardar su consulta.';
      return NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'private, no-store' } });
    } catch {
      return NextResponse.json({ error: 'El formulario no está disponible en este momento.' }, { status: 503 });
    }
  }
  if (fields.website) return NextResponse.json({ ok: true });

  const { name, email, phone = '', topic, country, message } = fields;
  if (typeof name !== 'string' || typeof email !== 'string' || typeof phone !== 'string' || typeof topic !== 'string' || typeof country !== 'string' || typeof message !== 'string') {
    return NextResponse.json({ error: 'Revise los campos del formulario.' }, { status: 400 });
  }

  const data = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    topic: topic.trim(),
    country: country.trim(),
    message: message.trim(),
  };
  if (data.name.length < 2 || data.name.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 255 ||
      data.phone.length > 60 || !data.topic || data.topic.length > 160 || !data.country || data.country.length > 100 ||
      data.message.length < 10 || data.message.length > 3000) {
    return NextResponse.json({ error: 'Revise los campos. El mensaje debe tener entre 10 y 3.000 caracteres.' }, { status: 400 });
  }

  try {
    const { db } = await import('@/db');
    await db.insert(inquiries).values({ ...data, phone: data.phone || null });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact form error', error);
    return NextResponse.json({ error: 'No pudimos guardar su mensaje en este momento. Por favor escríbanos por correo.' }, { status: 500 });
  }
}
