/*
Por qué te di este código: renderiza la vista previa privada del borrador de Partes Globales (Header, Footer, Anuncios y Formulario) dentro del iframe del CMS.
Qué lógica usé: recibe un token firmado por el backend en la URL, obtiene los ajustes globales en estado borrador desde NestJS con la cabecera del origen de vista previa y pinta la Home real con esa configuración.
Por qué este enfoque: aísla el borrador global bajo /preview/ manteniendo las cabeceras de seguridad frame-ancestors y evitando exponer cambios sin publicar en las rutas públicas.
Qué hace paso a paso: valida el idioma y token firmado, carga la configuración borrador y el documento Home, y renderiza Header, CmsPage, Footer y anuncios en modo vista previa.
*/
import { notFound } from 'next/navigation';
import Home from '@/components/pages/inicio';
import { ResourceArticle } from '@/components/resource-article';
import { previewLocale } from '@/lib/i18n-server';
import type { CSSProperties } from 'react';
import { cmsDocument, cmsPath, cmsFetch, type Settings } from '@/lib/cms';
import { previewToken, resolvedPreviewOrigin, resolvedPreviewParent } from '@/lib/cms-preview';
import { CmsPage, managedDocument } from '@/components/cms-document';
import { LanguageProvider } from '@/components/language-provider';
import { GlobalPreviewContent } from '@/components/global-preview-content';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vista previa partes globales', robots: { index: false, follow: false } };

// Qué hace: consulta el borrador guardado de Partes Globales usando el token HMAC emitido por el CMS.
// Para qué: que la vista previa derecha de /partes-globales muestre cambios de Header, Footer, Anuncios y Formulario antes de publicar.
// Pasos: verifica el formato del token y el origen permitido, consulta GET /api/v1/public/settings/:locale/draft y retorna Settings o null.
// Cómo cambiarla: agrega más campos si el estudio de Partes Globales incorpora nuevas áreas configurables.
async function fetchDraftGlobalSettings(locale: 'es' | 'en', token: string): Promise<Settings | null> {
  const origin = resolvedPreviewOrigin();
  if (!origin || !previewToken.test(token)) return null;
  const response = await cmsFetch(`/api/v1/public/settings/${locale}/draft`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Bustos-Preview-Origin': origin,
    },
  });
  if (!response.ok) return null;
  return (await response.json()) as Settings;
}

// Qué hace: renderiza la página de vista previa del borrador de partes globales en escritorio o móvil.
// Para qué: comprobar en vivo colores, menús, barra superior, footer y anuncios antes de publicarlos.
// Pasos: resuelve idioma, token y documento base, aplica paleta CSS del borrador y compone Header, Home, Footer y anuncios.
// Cómo cambiarla: cambia la ruta base si quieres previsualizar otra página interna con el header/footer borrador.
export default async function GlobalPartsDraftPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string; tab?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: 'es' | 'en' = rawLocale === 'en' ? 'en' : 'es';
  const { token, tab } = await searchParams;
  if (!token) notFound();
  const initialTab = tab === 'blog' || tab === 'footer' || tab === 'anuncios' || tab === 'formulario' ? tab : 'header';
  const parentOrigin = resolvedPreviewParent();

  const [settings, document, article] = await Promise.all([
    fetchDraftGlobalSettings(locale, token),
    managedDocument('/', locale),
    cmsDocument(cmsPath('/recursos/registrar-marca-colombia',locale)),
  ]);
  if (!settings) notFound();
  previewLocale().value = locale;

  const colors = settings.brand?.colors;
  const theme = colors
    ? ({
        '--cms-background': colors.background,
        '--cms-foreground': colors.foreground,
        '--cms-action': colors.action,
        '--cms-on-action': colors.onAction,
      } as CSSProperties)
    : undefined;

  return (
    <div style={theme}>
      <LanguageProvider language={locale} previewPath="/">
        <GlobalPreviewContent article={article ? <CmsPage document={article} preview /> : <ResourceArticle slug="registrar-marca-colombia" language={locale} />} settings={settings} parentOrigin={parentOrigin} initialTab={initialTab}>
          {document ? <CmsPage document={document} preview /> : <Home />}
        </GlobalPreviewContent>
      </LanguageProvider>
    </div>
  );
}
