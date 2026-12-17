/*
Por qué te di este código: convierte el Header o Footer incrustado en la vista previa global en un lienzo interactivo tipo Canva donde cada botón, enlace, logotipo, barra superior o desplegable puede seleccionarse y editarse sin navegar ni activar acciones reales del sitio mientras editas.
Qué lógica usé: escucha mensajes postMessage desde el estudio de Partes Globales, aísla visualmente solo el componente global activo durante la edición, bloquea todo clic/submit en modo edición y dibuja un recuadro de selección sobre la pieza tocada, desactivando el bloqueo por completo al pasar a Vista previa.
Por qué este enfoque: permite probar el sitio real en Vista previa con todos sus desplegables y enlaces funcionando, y editar cada pieza directamente en modo Canva cuando estás editando.
Qué hace paso a paso: aplica la clase de aislamiento en body, sincroniza cambios en vivo hacia Header mediante CustomEvent, intercepta clics/doble clics en edición y notifica al estudio padre qué parte global fue seleccionada.
*/
'use client';

import { blockCanvasActivation } from './preview-interaction';
import { defaultFooterColumns } from './footer-view';
import { defaultMenuForEditor } from './site';
import { useTranslation } from './language-provider';
import { translator } from '@/lib/i18n';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

type GlobalTab = 'header' | 'footer' | 'anuncios' | 'formulario' | 'blog';

export type GlobalSelectionTarget =
  | { kind: 'topbar'; label: string }
  | { kind: 'logo'; label: string }
  | { kind: 'header-bg'; label: string }
  | { kind: 'cta'; label: string }
  | { kind: 'mobile-menu'; label: string }
  | { kind: 'nav-item'; index: number; label: string }
  | { kind: 'nav-child'; parentIndex: number; childIndex: number; label: string }
  | { kind: 'footer'; label: string };

type BoxRect = { top: number; left: number; width: number; height: number };

// Qué hace: resuelve el nodo DOM correspondiente a la pieza global seleccionada para dibujar su recuadro Canva.
// Para qué: mantener sincronizada la selección visual incluso cuando el usuario cambia opciones desde la barra superior.
// Pasos: busca los atributos data-cms-header-zone o footer según el tipo de destino y devuelve el HTMLElement.
// Cómo cambiarla: agrega nuevos selectores si incorporas más zonas globales editables en el futuro.
function visibleNode(selector: string) {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(node => node.getClientRects().length) ?? null;
}

function resolveGlobalTargetNode(target: GlobalSelectionTarget | null): HTMLElement | null {
  if (!target) return null;
  if (target.kind === 'topbar') return document.querySelector<HTMLElement>('.topbar');
  if (target.kind === 'logo') return document.querySelector<HTMLElement>('.logo-link');
  if (target.kind === 'header-bg') return document.querySelector<HTMLElement>('.site-header');
  if (target.kind === 'cta') return visibleNode('[data-cms-header-zone="cta"]');
  if (target.kind === 'mobile-menu') return document.querySelector<HTMLElement>('.mobile-toggle');
  if (target.kind === 'nav-item') {
    return visibleNode(`[data-cms-header-zone="nav-item"][data-cms-nav-index="${target.index}"]`);
  }
  if (target.kind === 'nav-child') {
    return visibleNode(`[data-cms-header-zone="nav-child"][data-cms-nav-parent-index="${target.parentIndex}"][data-cms-nav-child-index="${target.childIndex}"]`);
  }
  if (target.kind === 'footer') return document.querySelector<HTMLElement>('footer.footer');
  return null;
}

// Qué hace: sincroniza aislamiento visual, bloqueo de acciones en edición, selección Canva y edición en vivo del componente global.
// Para qué: editar Header y Footer como componentes aislados estilo Canva y probar su funcionamiento real en Vista previa.
// Pasos: administra clases de aislamiento, intercepta eventos en fase de captura solo en editMode y emite selecciones al padre.
// Cómo cambiarla: añade aquí soporte de aislamiento o selección directa para nuevas partes globales.
export function GlobalPreviewVisualBridge({
  parentOrigin,
  initialTab = 'header',
}: {
  parentOrigin?: string;
  initialTab?: GlobalTab;
}) {
  const [editMode, setEditMode] = useState(true);
  const [activeTab, setActiveTab] = useState<GlobalTab>(initialTab);
  const [selected, setSelected] = useState<GlobalSelectionTarget | null>(null);
  const [rect, setRect] = useState<BoxRect | null>(null);

  const editModeRef = useRef(editMode);
  const selectedRef = useRef(selected);
  useLayoutEffect(() => {
    editModeRef.current = editMode;
    selectedRef.current = selected;
  }, [editMode, selected]);

  const postToParent = useCallback((payload: Record<string, unknown>) => {
    if (!parentOrigin || window.parent === window) return;
    window.parent.postMessage(payload, parentOrigin);
  }, [parentOrigin]);

  const refreshBox = useCallback(() => {
    if (!editModeRef.current) {
      setRect(null);
      return;
    }
    const node = resolveGlobalTargetNode(selectedRef.current);
    if (!node?.getClientRects().length) {
      setRect(null);
      return;
    }
    const b = node.getBoundingClientRect();
    setRect({ top: b.top, left: b.left, width: b.width, height: b.height });
  }, []);

  useEffect(() => {
    document.body.toggleAttribute('data-global-editing', editMode);
    document.body.classList.remove('cms-global-isolated-header', 'cms-global-isolated-footer');
    if (editMode) {
      if (activeTab === 'header') document.body.classList.add('cms-global-isolated-header');
      else if (activeTab === 'footer') document.body.classList.add('cms-global-isolated-footer');
    }
    const id = requestAnimationFrame(refreshBox);
    return () => cancelAnimationFrame(id);
  }, [editMode, activeTab, selected, refreshBox]);

  const { language } = useTranslation();
  useEffect(() => {
    postToParent({ type: 'cms:global-preview-ready', columns: defaultFooterColumns(translator(language)), menu: defaultMenuForEditor(translator(language)) });
  }, [postToParent, language]);

  useLayoutEffect(() => {
    // Opening the toolbar can resize the iframe between two pointer presses.
    let pendingSelection: number | undefined;
    function selectHeader(target: GlobalSelectionTarget) {
      setSelected(target);
      window.clearTimeout(pendingSelection);
      pendingSelection = window.setTimeout(() => {
        if (editModeRef.current) postToParent({type:"cms:global-select", target});
      }, 300);
    }
    function stopNavEvent(event: Event) {
      if (editModeRef.current) blockCanvasActivation(event);
    }

    function onPointerDown(event: PointerEvent) {
      if (!editModeRef.current) return;
      const originTarget = event.target instanceof Element ? event.target : null;
      if (!originTarget || originTarget.closest('[data-cms-bridge-ui="true"]')) return;
      if (originTarget.closest('[contenteditable="true"]')) return;

      window.clearTimeout(pendingSelection);
      const field = originTarget.closest<HTMLElement>('[data-part-field]');
      if (field) {
        event.preventDefault();
        postToParent({ type: 'cms:part-field', field: field.dataset.partField, notice: field.closest<HTMLElement>('[data-notice-id]')?.dataset.noticeId });
        return;
      }
      const childEl = originTarget.closest<HTMLElement>('[data-cms-header-zone="nav-child"]');
      if (childEl) {
        event.preventDefault();
        event.stopPropagation();
        const pIdx = Number(childEl.dataset.cmsNavParentIndex ?? 0);
        const cIdx = Number(childEl.dataset.cmsNavChildIndex ?? 0);
        const next: GlobalSelectionTarget = {
          kind: 'nav-child',
          parentIndex: pIdx,
          childIndex: cIdx,
          label: `Sub-enlace · ${childEl.textContent?.trim() || 'Elemento'}`,
        };
        selectHeader(next);
        return;
      }

      const navEl = originTarget.closest<HTMLElement>('[data-cms-header-zone="nav-item"]');
      if (navEl) {
        event.preventDefault();
        event.stopPropagation();
        const idx = Number(navEl.dataset.cmsNavIndex ?? 0);
        const next: GlobalSelectionTarget = {
          kind: 'nav-item',
          index: idx,
          label: `Botón menú · ${navEl.textContent?.trim() || `#${idx + 1}`}`,
        };
        selectHeader(next);
        return;
      }

      const zoneEl = originTarget.closest<HTMLElement>('[data-cms-header-zone]');
      const zone = zoneEl?.dataset.cmsHeaderZone;
      if (zone === 'cta') {
        event.preventDefault();
        event.stopPropagation();
        const next: GlobalSelectionTarget = { kind: 'cta', label: 'Botón principal (CTA)' };
        selectHeader(next);
        return;
      }
      if (zone === 'logo') {
        event.preventDefault();
        event.stopPropagation();
        const next: GlobalSelectionTarget = { kind: 'logo', label: 'Logotipo' };
        selectHeader(next);
        return;
      }
      if (zone === 'topbar') {
        event.preventDefault();
        event.stopPropagation();
        const next: GlobalSelectionTarget = { kind: 'topbar', label: 'Barra superior' };
        selectHeader(next);
        return;
      }
      if (zone === 'mobile-toggle') {
        event.preventDefault();
        event.stopPropagation();
        const next: GlobalSelectionTarget = { kind: 'mobile-menu', label: 'Menú móvil' };
        setSelected(next);
        postToParent({ type: 'cms:global-select', target: next });
        return;
      }
      if (zone === 'header-bg' || originTarget.closest('.site-header')) {
        const next: GlobalSelectionTarget = { kind: 'header-bg', label: 'Encabezado (fondo y colores)' };
        setSelected(next);
        postToParent({ type: 'cms:global-select', target: next });
        return;
      }
      if (originTarget.closest('footer.footer')) {
        const next: GlobalSelectionTarget = { kind: 'footer', label: 'Pie de página (Footer)' };
        setSelected(next);
        postToParent({ type: 'cms:global-select', target: next });
      }
    }

    function onDoubleClick(event: MouseEvent) {
      if (!editModeRef.current) return;
      const originTarget = blockCanvasActivation(event);
      if (!originTarget || originTarget.closest('[contenteditable="true"]')) return;

      const childEl = originTarget.closest<HTMLElement>('[data-cms-header-zone="nav-child"] a');
      const navEl = originTarget.closest<HTMLElement>('[data-cms-header-zone="nav-item"]');
      const ctaEl = originTarget.closest<HTMLElement>('[data-cms-header-zone="cta"]');
      const part = originTarget.closest<HTMLElement>('[data-part-field]');
      if(part?.dataset.partField?.startsWith("social-")) return;
      if (originTarget.closest('[data-cms-header-zone="logo"]')) {
        postToParent({type:"cms:pick-logo"});
        return;
      }
      const top = originTarget.closest<HTMLElement>("[data-top-field]");
      const editable = top ?? part ?? childEl ?? navEl ?? ctaEl;
      if (!editable) return;

      const box = editable.getBoundingClientRect();
      const input = document.createElement('input');
      input.dataset.cmsBridgeUi = 'true';
      input.setAttribute('aria-label', 'Texto del enlace');
      input.value = editable instanceof HTMLInputElement || editable instanceof HTMLTextAreaElement ? editable.placeholder :
        editable instanceof HTMLSelectElement ? editable.options[0]?.text || "" : editable.innerText.trim();
      const width = Math.min(window.innerWidth - 16, Math.max(180, box.width));
      Object.assign(input.style, {
        position: 'fixed', zIndex: '2147483647', width: width + 'px',
        left: Math.min(box.left, window.innerWidth - width - 8) + 'px',
        top: Math.max(0, box.top) + 'px', padding: '8px', background: 'white',
        color: '#201915', border: '2px solid #c99354', borderRadius: '6px',
      });
      document.body.append(input);
      input.focus();
      input.select();
      const commit = () => {
        const value = input.value.replace(/\s+/g, ' ').trim();
        input.remove();
        if (!value || value === editable.innerText.trim()) return;
        if (top) {
          postToParent({type:"cms:top-text",key:top.dataset.topField,value});
        } else if (part) {
          postToParent({ type: 'cms:part-field', field: part.dataset.partField, notice: part.closest<HTMLElement>('[data-notice-id]')?.dataset.noticeId, value });
        } else if (childEl) {
          const li = childEl.closest<HTMLElement>('[data-cms-header-zone="nav-child"]');
          postToParent({
            type: 'cms:global-inline-text',
            kind: 'nav-child',
            parentIndex: Number(li?.dataset.cmsNavParentIndex ?? 0),
            childIndex: Number(li?.dataset.cmsNavChildIndex ?? 0),
            value,
          });
        } else if (navEl) {
          postToParent({
            type: 'cms:global-inline-text',
            kind: 'nav-item',
            index: Number(navEl.dataset.cmsNavIndex ?? 0),
            value,
          });
        } else if (ctaEl) {
          postToParent({ type: 'cms:global-inline-text', kind: 'cta', value });
        }
        requestAnimationFrame(refreshBox);
      };
      input.addEventListener('blur', commit, { once: true });
      input.addEventListener('keydown', event => {
        if (event.isComposing) return;
        if (event.key === 'Enter') input.blur();
        if (event.key === 'Escape') {
          input.removeEventListener('blur', commit);
          input.remove();
        }
      });
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!editModeRef.current) return;
      const t = event.target instanceof HTMLElement ? event.target : null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (mod && key === 'z' && !event.shiftKey) {
        event.preventDefault();
        postToParent({ type: 'cms:global-shortcut', shortcut: 'undo' });
      } else if ((mod && key === 'y') || (mod && event.shiftKey && key === 'z')) {
        event.preventDefault();
        postToParent({ type: 'cms:global-shortcut', shortcut: 'redo' });
      } else if (event.key === 'Escape') {
        setSelected(null);
        postToParent({ type: 'cms:global-select', target: null });
      }
    }

    function onMessage(event: MessageEvent) {
      if (!parentOrigin || event.source !== window.parent || event.origin !== parentOrigin) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'cms:global-state') {
        editModeRef.current = data.editMode !== false;
        setEditMode(editModeRef.current);
        if (typeof data.activeTab === 'string') {
          setActiveTab(data.activeTab as GlobalTab);
        }
        if ('selected' in data) {
          setSelected((data.selected as GlobalSelectionTarget | null) ?? null);
        }
        requestAnimationFrame(refreshBox);
        return;
      }

      if (data.type === 'cms:live-global-settings') {
        requestAnimationFrame(refreshBox);
      }
    }

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', stopNavEvent, true);
    window.addEventListener('auxclick', stopNavEvent, true);
    window.addEventListener('contextmenu', stopNavEvent, true);
    window.addEventListener('submit', stopNavEvent, true);
    window.addEventListener('dragstart', stopNavEvent, true);
    window.addEventListener('dblclick', onDoubleClick, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('message', onMessage);
    window.addEventListener('resize', refreshBox);
    window.addEventListener('scroll', refreshBox, { passive: true });

    return () => {
      window.clearTimeout(pendingSelection);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', stopNavEvent, true);
      window.removeEventListener('auxclick', stopNavEvent, true);
      window.removeEventListener('contextmenu', stopNavEvent, true);
      window.removeEventListener('submit', stopNavEvent, true);
      window.removeEventListener('dragstart', stopNavEvent, true);
      window.removeEventListener('dblclick', onDoubleClick, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('message', onMessage);
      window.removeEventListener('resize', refreshBox);
      window.removeEventListener('scroll', refreshBox);
    };
  }, [parentOrigin, postToParent, refreshBox]);

  if (!editMode || !parentOrigin || !rect) return null;

  return (
    <div
      data-cms-bridge-ui="true"
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        pointerEvents: 'none',
        zIndex: 9999,
        border: '2px solid #c99354',
        boxShadow: '0 0 0 1px rgba(105, 14, 19, 0.55)',
        borderRadius: '6px',
      }}
    >
      {selected && (
        <span
          style={{
            position: 'absolute',
            top: rect.top > 28 ? '-24px' : '4px',
            left: '0px',
            background: '#201915',
            color: '#fbf8f3',
            fontSize: '11px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '999px',
            whiteSpace: 'nowrap',
            border: '1px solid rgba(201, 147, 84, 0.6)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          }}
        >
          {selected.label}
        </span>
      )}
    </div>
  );
}
