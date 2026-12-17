/*
Por qué te di este código: recibe eventos anónimos de navegación e interacción desde el navegador en la landing y los reenvía al backend del CMS.
Qué lógica usé: valida que la petición sea JSON válido y la envía a /api/v1/public/analytics/event usando cmsFetch si el CMS está habilitado.
Por qué este enfoque: evita exponer el puerto de la API NestJS al visitante y no bloquea la carga ni la navegación aunque el CMS esté ocupado.
Qué hace paso a paso: lee el cuerpo de la solicitud, verifica si el CMS está activo, envía el evento sin esperar respuesta pesada y responde 204.
*/
import { cmsEnabled, cmsFetch } from '@/lib/cms';

export async function POST(request: Request) {
  if (!cmsEnabled()) return new Response(null, { status: 204 });
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return new Response(null, { status: 400 });
    await cmsFetch('/api/v1/public/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null);
  } catch {
    // Analytics ingestion must never break user experience
  }
  return new Response(null, { status: 204 });
}
