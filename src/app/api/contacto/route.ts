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
