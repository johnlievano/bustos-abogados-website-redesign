/*
Por qué te di este código: añade en los artículos publicados un índice flotante siempre presente pero oculto por defecto junto a una barra sutil de progreso y botones discretos para compartir.
Qué lógica usé: mantiene el índice contraído en un botón compacto en la esquina inferior izquierda (por encima de Volver arriba) para no estorbar la lectura ni chocar con WhatsApp, desplegando las secciones H2/H3 solo al pulsarlo y cerrándolo al elegir sección o pulsar Escape.
Por qué este enfoque: resuelve la molestia de los índices grandes fijos dentro del artículo manteniendo la estética editorial de Bustos Abogados y mejorando la navegación en textos extensos.
Qué hace paso a paso: escucha el desplazamiento para calcular el porcentaje leído y la sección activa, gestiona el panel desplegable del índice con teclado y clic exterior, y permite copiar enlace o compartir en WhatsApp y LinkedIn.
*/
'use client';

import { SiteAnchor } from './language-provider';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ListTree, Share2, X } from 'lucide-react';

export type ArticleTocItem = {
  id: string;
  label: string;
  level: 2 | 3;
};

// Qué hace: muestra una barra sutil de avance y un botón compacto oculto por defecto para abrir el índice de un artículo.
// Para qué: navegar secciones largas en cualquier momento sin que un recuadro grande tape o corte el contenido principal.
// Pasos: mide el avance de scroll y sección activa, abre el menú al clic del usuario y cierra con Escape, clic fuera o al navegar.
// Cómo cambiarla: modifica items.length < 2 si deseas mostrar el botón incluso en artículos con un solo subtítulo.
export function ArticleFloatingIndex({
  items,
  locale,
}: {
  items: ArticleTocItem[];
  locale: 'es' | 'en';
}) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function updateScroll() {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100)));
      setProgress(pct);

      let current = items[0]?.id ?? '';
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 165) {
          current = item.id;
        }
      }
      if (current) setActiveId(current);
    }

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, [items]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    function onPointerDown(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  if (items.length < 2) return null;

  const isEn = locale === 'en';

  return (
    <>
      <div className="cms-reading-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div ref={wrapRef} className="cms-floating-toc-wrap">
        {open && (
          <nav
            id="cms-article-toc-panel"
            className="cms-floating-toc-panel"
            aria-label={isEn ? 'Article contents' : 'Índice del artículo'}
          >
            <div className="cms-floating-toc-head">
              <strong>{isEn ? 'Contents' : 'Índice'}</strong>
              <button
                type="button"
                aria-label={isEn ? 'Close contents' : 'Cerrar índice'}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <ul className="cms-floating-toc-list">
              {items.map((item) => (
                <li key={item.id} data-level={item.level} data-active={activeId === item.id || undefined}>
                  <SiteAnchor
                    href={`#${item.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      const target = document.getElementById(item.id);
                      if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                      setActiveId(item.id);
                      setOpen(false);
                    }}
                  >
                    {item.label}
                  </SiteAnchor>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <button
          ref={triggerRef}
          type="button"
          className="cms-floating-toc-trigger"
          aria-expanded={open}
          aria-controls="cms-article-toc-panel"
          onClick={() => setOpen((v) => !v)}
        >
          <ListTree size={17} aria-hidden="true" />
          <span>{isEn ? 'Index' : 'Índice'}</span>
          <small>{progress}%</small>
        </button>
      </div>
    </>
  );
}

// Qué hace: muestra una barra discreta al final del artículo para copiar el enlace o compartirlo rápidamente.
// Para qué: ofrecer acciones sociales limpias sin llenar los laterales de botones flotantes intrusivos.
// Pasos: obtiene la URL actual en el navegador, permite copiarla con confirmación visual y abre enlaces de WhatsApp o LinkedIn.
// Cómo cambiarla: agrega otro canal editorial manteniendo el estilo sobrio de botones secundarios.
export function ArticleShareBar({
  title,
  locale,
}: {
  title: string;
  locale: 'es' | 'en';
}) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const isEn = locale === 'en';

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  async function copyLink() {
    const url = shareUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${title} — ${shareUrl}`);

  return (
    <div className="cms-article-share" aria-label={isEn ? 'Share article' : 'Compartir artículo'}>
      <span className="cms-article-share-label">
        <Share2 size={15} aria-hidden="true" />
        <span>{isEn ? 'Share this article' : 'Compartir este artículo'}</span>
      </span>
      <div className="cms-article-share-actions">
        <button type="button" onClick={() => void copyLink()} className="cms-share-btn">
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? (isEn ? 'Link copied' : 'Enlace copiado') : (isEn ? 'Copy link' : 'Copiar enlace')}</span>
        </button>
        {shareUrl && (
          <>
            <SiteAnchor
              href={`https://wa.me/?text=${encodedText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-share-btn"
            >
              WhatsApp
            </SiteAnchor>
            <SiteAnchor
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-share-btn"
            >
              LinkedIn
            </SiteAnchor>
          </>
        )}
      </div>
    </div>
  );
}
