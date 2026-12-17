/*
Por qué te di este código: muestra los anuncios globales configurados en el CMS en la ubicación y páginas elegidas por el cliente.
Qué lógica usé: filtra los anuncios activos según el slot actual (barra superior, después del hero, antes del footer, flotante o ventana emergente), la ruta de la página y el estado de cierre en sesión.
Por qué este enfoque: mantiene la lógica de visibilidad y cierre en el cliente usando sessionStorage en vivo y mostrando siempre el anuncio en modo vista previa.
Qué hace paso a paso: lee la ruta activa sin prefijo de idioma, filtra anuncios coincidentes, resuelve su imagen desde el mapa de medios globales y renderiza el banner o modal correspondiente.
*/
'use client';

import { SiteAnchor } from './language-provider';
import { PreviewSettings } from './preview-settings';
import { useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X, ArrowUpRight } from 'lucide-react';
import type { Asset } from '@/lib/cms';
import { resolveAssetUrl, safeHref, type SiteAnnouncement } from '@/lib/cms-typography-and-elements';
import { stripLanguage } from '@/lib/i18n';

// Qué hace: comprueba si un anuncio debe mostrarse en la ruta actual de la página.
// Para qué: respetar el alcance elegido en el CMS (todas las páginas, solo inicio o páginas seleccionadas).
// Pasos: normaliza la ruta actual y la compara contra scope ("all", "home" o lista pages).
// Cómo cambiarla: añade nuevas reglas de segmentación (por ejemplo por idioma o categoría) aquí mismo.
function matchesPath(ann: SiteAnnouncement, normalizedPath: string): boolean {
  if (!ann.enabled) return false;
  if (ann.scope === 'all') return true;
  if (ann.scope === 'home') return normalizedPath === '/';
  if (ann.scope === 'selected') {
    const allowed = ann.pages ?? [];
    return allowed.some((p) => {
      const clean = stripLanguage(p);
      return clean === normalizedPath;
    });
  }
  return false;
}

// Qué hace: renderiza los anuncios activos que corresponden a una zona específica de la página.
// Para qué: permitir colocar avisos promocionales o informativos con imagen y enlace donde quiera el cliente.
// Pasos: filtra anuncios por slot y ruta, excluye los cerrados por el visitante y dibuja barra, banner, flotante o modal.
// Cómo cambiarla: agrega estilos por tamaño o ubicación en globals.css bajo .cms-announcement-*.
export function SiteAnnouncementsRenderer({
  announcements: initialAnnouncements,
  media: initialMedia,
  slot,
  preview = false,
  currentPath,
  sample,
}: {
  announcements?: SiteAnnouncement[];
  media?: Record<string, Asset>;
  slot: SiteAnnouncement['placement'];
  preview?: boolean;
  sample?: SiteAnnouncement;
  currentPath?: string;
}) {
  const draft = useContext(PreviewSettings);
  const announcements = draft ? draft.announcements : initialAnnouncements;
  const media = draft ? draft.media : initialMedia;
  const routerPath = usePathname();
  const normalizedPath = stripLanguage(currentPath ?? routerPath ?? '/');
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    if (preview) return;
    try {
      const saved = window.sessionStorage.getItem('bustos_dismissed_announcements');
      if (!saved) return;
      const ids = JSON.parse(saved);
      if (!Array.isArray(ids)) return;
      const frame = requestAnimationFrame(() => setDismissed(prev => [...new Set([...prev, ...ids])]));
      return () => cancelAnimationFrame(frame);
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }, [preview]);

  function dismiss(id: string) {
    setDismissed((prev) => {
      const next = [...prev, id];
      if (!preview) {
        try {
          window.sessionStorage.setItem('bustos_dismissed_announcements', JSON.stringify(next));
        } catch {
          // Ignorar
        }
      }
      return next;
    });
  }

  const list = sample ? [sample] : (announcements ?? []).filter(
    (ann) => ann.placement === slot && matchesPath(ann, normalizedPath) && !dismissed.includes(ann.id),
  );
  if (!list.length) return null;

  return (
    <div className={`cms-announcements-slot cms-announcements-${slot}`} role="region" aria-label="Anuncios">
      {list.map((ann) => {
        const assetKey = Object.keys(media ?? {}).find(
          (key) => ann.imageId && media?.[key]?.id === ann.imageId,
        );
        const imgAsset = assetKey && media ? media[assetKey] : undefined;
        const imgUrl = (ann.imageId && draft?.liveImages?.[ann.imageId]) || resolveAssetUrl(imgAsset) || (ann.imageId ? `/cms-media/${ann.imageId}` : undefined);
        const ctaUrl = safeHref(ann.ctaHref);
        const isBackground = ann.imagePosition === 'background' && imgUrl;

        return (
          <div
            data-notice-id={ann.id}
            key={ann.id}
            className={`cms-announcement-card cms-announcement-size-${ann.size ?? 'normal'} ${
              ann.imagePosition === 'top' ? 'cms-announcement-img-top' : ''
            }`}
            style={{
              backgroundColor: ann.bgColor || (slot === 'top-bar' ? '#690e13' : '#241a15'),
              color: ann.textColor || '#ffffff',
              ...(isBackground
                ? {
                    backgroundImage: `linear-gradient(rgba(22,17,14,0.68), rgba(22,17,14,0.68)), url("${imgUrl}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : {}),
            }}
          >
            <div className={slot === 'floating-bottom' || slot === 'modal' ? 'cms-announcement-inner' : 'container cms-announcement-inner'}>
              {imgUrl && ann.imagePosition !== 'background' && (
                <div className="cms-announcement-thumb">
                  <img src={imgUrl} alt={ann.imageAlt || ann.title} />
                </div>
              )}
              <div className="cms-announcement-copy">
                <strong data-part-field="title">{ann.title}</strong>
                {ann.message && <p data-part-field="message">{ann.message}</p>}
              </div>
              <div className="cms-announcement-actions">
                {ann.ctaLabel && ctaUrl && (
                  <SiteAnchor
                    href={ctaUrl}
                    target={ann.openInNewTab ? '_blank' : undefined}
                    rel={ann.openInNewTab ? 'noopener noreferrer' : undefined}
                    className="cms-announcement-cta"
                    style={{
                      backgroundColor: ann.buttonBg || '#c99354',
                      color: ann.buttonColor || '#1e130b',
                    }}
                  >
                    <span data-part-field="ctaLabel">{ann.ctaLabel}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </SiteAnchor>
                )}
                {ann.dismissible !== false && (
                  <button
                    type="button"
                    className="cms-announcement-close"
                    aria-label={`Cerrar anuncio: ${ann.title}`}
                    onClick={() => dismiss(ann.id)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
