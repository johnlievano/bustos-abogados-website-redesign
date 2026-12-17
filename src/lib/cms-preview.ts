import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { cmsEnabled, cmsFetch, type CmsDocument } from './cms';

export const previewId = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
export const previewToken = /^[\w-]{1,700}\.[\w-]{43}$/;
export const previewCookie = 'bustos-preview-grant';

export function previewOrigin(value: string | undefined) {
  const url = value && URL.parse(value);
  if (!url || url.origin !== value) return undefined;
  if (url.protocol === 'https:' || (url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname))) {
    return url.origin;
  }
}

// código nuevo edizon
// Qué hace: resuelve el origen de la landing para vistas previas usando 127.0.0.1:3431 por defecto en local.
// Para qué: evitar errores 404 en la vista previa si el usuario arranca la landing sin definir BUSTOS_CMS_PREVIEW_ORIGIN.
// Pasos: lee la variable de entorno o aplica el origen local cuando no es producción y lo valida con previewOrigin.
// Cómo cambiarla: define BUSTOS_CMS_PREVIEW_ORIGIN en el entorno o ajusta el puerto local por defecto.
export function resolvedPreviewOrigin() {
  return previewOrigin(process.env.BUSTOS_CMS_PREVIEW_ORIGIN ?? (
    process.env.BUSTOS_CMS_ENV !== 'production' ? 'http://127.0.0.1:3431' : undefined
  ));
}

// Qué hace: resuelve el origen del panel CMS autorizado para incrustar la vista previa en local.
// Para qué: permitir que el iframe de la vista previa cargue dentro de 127.0.0.1:3410 sin bloqueos CSP.
// Pasos: lee BUSTOS_CMS_PREVIEW_PARENT o usa 127.0.0.1:3410 en entornos no productivos.
// Cómo cambiarla: define BUSTOS_CMS_PREVIEW_PARENT en el entorno para otros dominios.
export function resolvedPreviewParent() {
  return previewOrigin(process.env.BUSTOS_CMS_PREVIEW_PARENT ?? (
    process.env.BUSTOS_CMS_ENV !== 'production' ? 'http://127.0.0.1:3410' : undefined
  ));
}

export function previewHeaders() {
  const parent = resolvedPreviewParent();
  return {
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    // código nuevo edizon
    'Content-Security-Policy': `frame-ancestors ${parent ?? "'none'"}; form-action 'none'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; object-src 'none'; base-uri 'none'`,
  };
}

export function previewFetch(path: string, token: string | undefined) {
  const origin = resolvedPreviewOrigin();
  if (!cmsEnabled() || !origin || !token || !previewToken.test(token)) return;
  return cmsFetch('/api/v1/preview/' + path, {
    headers: { Authorization: `Bearer ${token}`, 'X-Bustos-Preview-Origin': origin },
  });
}

export async function previewDocument(snapshot: string, token: string | undefined) {
  if (!previewId.test(snapshot)) return;
  const response = await previewFetch('document', token);
  if (!response?.ok) return;
  const document = await response.json() as CmsDocument;
  if (document.revision.id !== snapshot) return;
  const media = Object.fromEntries(Object.entries(document.metadata.media ?? {}).flatMap(([key, item]) =>
    item.id && previewId.test(item.id) ? [[key, { ...item, url: `/preview/${snapshot}/media/${item.id}` }]] : [],
  ));
  return { ...document, metadata: { ...document.metadata, media, structuredData: undefined } };
}

export async function previewSession() {
  return (await cookies()).get(previewCookie)?.value;
}

export const loadPreview = cache(async (snapshot: string) => previewDocument(snapshot, await previewSession()));
