/*
Por qué te di este código: convierte la vista previa incrustada en un lienzo interactivo estilo Canva donde cada texto, botón, imagen, icono o elemento agregado puede seleccionarse, editarse, moverse, redimensionarse, rotarse o eliminarse sin navegar fuera del editor.
Qué lógica usé: bloquea cualquier navegación o envío de formularios mientras editMode está activo, etiqueta las ranuras editables de textos (t0..tN), imágenes nativas (m0..mN) e iconos (i0..iN) y provee una caja unificada de selección con 8 tiradores de tamaño, rotación y menú contextual clic derecho.
Por qué este enfoque: permite editar absolutamente toda la página o artículo real de Bustos Abogados como si fuera Canva sin deformar el sitio público cuando no hay cambios guardados.
Qué hace paso a paso: aísla inicialmente la sección enfocada para impedir cambiar de sección con scroll, intercepta clics/doble clics/clic derecho, sincroniza transformaciones en vivo por postMessage y aplica al instante estilos de texto, reemplazos de foto y altura de sección.
*/
"use client";

import { blockCanvasActivation } from './preview-interaction';
import { useCallback, useEffect, useRef, useState } from "react";
// código nuevo edizon
import {
  applyEditableText,
  readEditableText,
  resolveVisibleIconNode,
  scanBlockEditableBoxes,
  scanBlockEditableIcons,
  scanBlockEditableImages,
  scanBlockEditableSlots,
  type EditableIconSlot,
} from "@/lib/cms-block-edits";
import { applyBoxOverrideToElement, applyIconBoxOverride, applyImageOverrideToSlot, applySlotStyleToElement, responsiveFontSizeCss } from "@/components/cms-block-edits-applier";
import {
  buildElementGradientAndBoxStyle,
  buildPolygonClipPath,
  buildTextEffectStyle,
  CMS_FONT_FAMILIES,
  type BlockElement,
  type CarouselConfig,
  type FontFamilyKey,
  type NativeBoxOverride,
  type NativeImageOverride,
  type TextSlotStyle,
} from "@/lib/cms-typography-and-elements";
import type { HeroCarouselLiveConfig } from "@/components/hero-services";
import type { CarouselLiveDetail } from "@/components/cms-universal-carousel-block";
import type { LiveElementsEventDetail } from "@/components/cms-section-elements-layer";

type BlockRect = { top: number; left: number; width: number; height: number };
type ResizeDir = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

type SelectedTarget =
  | { kind: "element"; blockId: string; id: string; elType: string; isFree: boolean; isImage: boolean; locked: boolean }
  | { kind: "carousel"; blockId: string; carouselTarget: "hero" | "section" }
  | { kind: "box"; blockId: string; boxKey: string; label: string }
  | { kind: "native-icon"; blockId: string; iconKey: string; label: string }
  | { kind: "native-image"; blockId: string; imgKey: string; label: string }
  | { kind: "slot"; blockId: string; slotKey: string; label: string; isButtonOrLink: boolean };

type ContextMenuState = {
  x: number;
  y: number;
  blockId: string;
  targetKind: "element" | "slot" | "native-image" | "native-icon" | "box" | "carousel" | "section";
  elementId?: string;
  slotKey?: string;
  imgKey?: string;
  iconKey?: string;
  boxKey?: string;
  isFree?: boolean;
  isImage?: boolean;
  hasSectionBgImage?: boolean;
};

type LivePatchPayload = {
  type: "cms:live-patch";
  blockId: string;
  heading?: string;
  eyebrow?: string;
  intro?: string;
  visible?: boolean;
  style?: Record<string, unknown> | null;
};

type LiveHeroCarouselPayload = { type: "cms:live-hero-carousel" } & HeroCarouselLiveConfig;
type LiveCarouselPayload = { type: "cms:live-carousel" } & CarouselLiveDetail;
type LiveElementStylePayload = { type: "cms:live-element-style"; blockId: string; element: BlockElement };
type LiveElementsPayload = { type: "cms:live-elements" } & LiveElementsEventDetail;
type PatchIconPayload = { type: "cms:patch-icon"; blockId: string; key: string; icon: string };
type SelectElementPayload = { type: "cms:select-element"; elementId: string | null };
type PreviewAnimPayload = { type: "cms:preview-anim"; blockId: string; elementId?: string; animation: string };
type PatchSlotPayload = { type: "cms:patch-slot"; blockId: string; key: string; value: string };
type PatchSlotStylePayload = { type: "cms:patch-slot-style"; blockId: string; key: string; style: TextSlotStyle | null };
type LiveImageOverridePayload = {
  type: "cms:live-image-override";
  blockId: string;
  key: string;
  override: NativeImageOverride | null;
  url?: string;
};
type LiveBoxOverridePayload = {
  type: "cms:live-box-override";
  blockId: string;
  key: string;
  override: NativeBoxOverride | null;
};
// código nuevo edizon
type SyncOverridesPayload = {
  type: "cms:sync-overrides";
  blockId: string;
  edits?: Record<string, string>;
  textStyles?: Record<string, TextSlotStyle>;
  imageOverrides?: Record<string, NativeImageOverride>;
  boxOverrides?: Record<string, NativeBoxOverride>;
  liveMedia?: Record<string, string>;
};
type FocusSectionPayload = { type: "cms:focus-section"; blockId: string | null };
type HighlightPayload = { type: "cms:highlight-block"; blockId?: string };
type ToggleEditPayload = { type: "cms:toggle-edit-mode"; enabled: boolean };

const SPACING_PX: Record<string, string> = {
  compact: "36px",
  normal: "72px",
  spacious: "112px",
};

const BLOCK_LABELS: Record<string, string> = {
  hero: "Encabezado principal",
  "rich-text": "Texto",
  image: "Imagen",
  cta: "Llamado a la acción",
  "brand-grid": "Marcas y menciones",
  areas: "Áreas de práctica",
  team: "Equipo",
  testimonials: "Testimonios",
  faq: "Preguntas frecuentes",
  videos: "Videos",
  articles: "Artículos",
  contact: "Contacto",
  "contact-form": "Formulario",
  carousel: "Carrusel",
  "cards-grid": "Tarjetas (Cards)",
  canvas: "Lienzo libre",
  features: "Características",
  steps: "Pasos",
  offices: "Oficinas",
  legal: "Nota legal",
};

// Qué hace: mide el rectángulo visible actual de una sección con data-cms-block-id.
// Para qué: dibujar el borde de sección y la barra de herramientas exactamente sobre el bloque activo.
// Pasos: busca todas las secciones, ubica el bloque por ID y lee getBoundingClientRect().
// Cómo cambiarla: ajusta aquí si la sección usa un contenedor interior distinto para su marco.
function measureBlock(blockId: string | undefined): { rect: BlockRect; type: string; isFirst: boolean } | null {
  if (!blockId) return null;
  const all = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"));
  const index = all.findIndex((node) => node.dataset.cmsBlockId === blockId);
  if (index < 0) return null;
  const el = all[index];
  const box = el.getBoundingClientRect();
  return {
    rect: { top: box.top, left: box.left, width: box.width, height: box.height },
    type: el.dataset.cmsBlockType ?? "section",
    isFirst: index === 0,
  };
}

// Qué hace: lee el desplazamiento (tx, ty) y ángulo actual de rotación en grados de un nodo DOM.
// Para qué: acumular arrastres y rotaciones consecutivos sin que el elemento salte de golpe al centro.
// Pasos: lee el transform calculado con DOMMatrix y extrae traslación y arco tangente.
// Cómo cambiarla: agrega soporte de escala si en algún momento se escala directamente el nodo.
function readCurrentTransform(node: HTMLElement | SVGSVGElement): { tx: number; ty: number; rotation: number } {
  const inline = node.style.transform || "";
  const tMatch = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(inline);
  const rMatch = /rotate\(([-\d.]+)deg\)/.exec(inline);
  if (tMatch || rMatch) {
    return {
      tx: tMatch ? parseFloat(tMatch[1]) || 0 : 0,
      ty: tMatch ? parseFloat(tMatch[2]) || 0 : 0,
      rotation: rMatch ? parseFloat(rMatch[1]) || 0 : 0,
    };
  }
  const computed = getComputedStyle(node).transform;
  if (!computed || computed === "none") return { tx: 0, ty: 0, rotation: 0 };
  try {
    const matrix = new DOMMatrixReadOnly(computed);
    const rot = Math.round((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI);
    return { tx: Math.round(matrix.e), ty: Math.round(matrix.f), rotation: rot };
  } catch {
    return { tx: 0, ty: 0, rotation: 0 };
  }
}

// código nuevo edizon
// Qué hace: identifica qué icono nativo o portal reemplazado tocó el cursor aunque esté dentro de una lista o botón.
// Para qué: permitir seleccionar, arrastrar, cambiar de tamaño/color o sustituir cualquier icono de la página por separado.
// Pasos: asegura primero el etiquetado de iconos de la sección y empareja el portal o SVG bajo el puntero.
// Cómo cambiarla: agrega otros contenedores especiales si montas iconos sin data-cms-icon-portal o SVG.
function findClickedIconSlot(section: HTMLElement, target: Element): EditableIconSlot | undefined {
  const icons = scanBlockEditableIcons(section);
  const portal = target.closest<HTMLElement>("[data-cms-icon-portal]");
  if (portal?.dataset.cmsIconPortal) {
    return icons.find((i) => i.key === portal.dataset.cmsIconPortal);
  }
  const svg = target.closest<SVGSVGElement>("svg");
  if (!svg) return undefined;
  return icons.find((i) => i.svg === svg || (svg.dataset.cmsIconSlot && i.key === svg.dataset.cmsIconSlot));
}

// Qué hace: busca en el DOM el nodo correspondiente al elemento, imagen nativa, icono o texto nativo seleccionado.
// Para qué: unificar el dibujo del recuadro de selección, el arrastre, los 8 tiradores y la rotación.
// Pasos: resuelve por data-cms-element-id, data-cms-icon-portal/svg, data-cms-img-slot o data-cms-slot-key dentro de la sección.
// Cómo cambiarla: agrega un nuevo caso en este switch si incorporas otra categoría de objeto manipulable.
function resolveTargetNode(target: SelectedTarget | null): HTMLElement | SVGSVGElement | null {
  if (!target) return null;
  if (target.kind === "element") {
    return Array.from(document.querySelectorAll<HTMLElement>("[data-cms-element-id]"))
      .find((n) => n.dataset.cmsElementId === target.id) ?? null;
  }
  const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
    .find((n) => n.dataset.cmsBlockId === target.blockId);
  if (!section) return null;
  if (target.kind === "carousel") {
    return section.querySelector<HTMLElement>("[data-cms-carousel-target='hero']") ?? section;
  }
  if (target.kind === "box") {
    return scanBlockEditableBoxes(section).find((b) => b.key === target.boxKey)?.el ?? null;
  }
  if (target.kind === "native-icon") {
    const ic = scanBlockEditableIcons(section).find((i) => i.key === target.iconKey);
    return ic ? resolveVisibleIconNode(ic) : null;
  }
  if (target.kind === "native-image") {
    return scanBlockEditableImages(section).find((m) => m.key === target.imgKey)?.container ?? null;
  }
  return scanBlockEditableSlots(section).find((s) => s.key === target.slotKey)?.el ?? null;
}

// Qué hace: aplica todas las ediciones sincronizadas de un bloque sobre textos, imágenes, paneles e iconos en el DOM.
// Para qué: reutilizar exactamente la misma rutina tanto al recibir cms:sync-overrides como al redimensionar la pantalla.
// Pasos: recorre ranuras editables de texto, imagen, caja e icono dentro de data-cms-block-id y actualiza o restaura estilos.
// Cómo cambiarla: añade aquí cualquier nuevo tipo de override por ranura si se amplía SyncOverridesPayload.
function applySyncedBlockOverrides(data: SyncOverridesPayload) {
  const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
    .find((n) => n.dataset.cmsBlockId === data.blockId);
  if (!section) return;
  const slots = scanBlockEditableSlots(section);
  for (const slot of slots) {
    if (slot.el.contentEditable !== "true") {
      const desiredText = typeof data.edits?.[slot.key] === "string" ? data.edits[slot.key] : slot.el.dataset.cmsOrigText;
      if (typeof desiredText === "string" && desiredText !== readEditableText(slot.el)) {
        applyEditableText(slot.el, desiredText);
      }
    }
    applySlotStyleToElement(slot.el, data.textStyles?.[slot.key] ?? null);
  }
  const imgSlots = scanBlockEditableImages(section);
  for (const imgSlot of imgSlots) {
    const ov = data.imageOverrides?.[imgSlot.key] ?? null;
    const url = ov?.imageId ? data.liveMedia?.[ov.imageId] : undefined;
    applyImageOverrideToSlot(imgSlot.container, imgSlot.img, ov, url);
  }
  const boxSlots = scanBlockEditableBoxes(section);
  for (const boxSlot of boxSlots) {
    applyBoxOverrideToElement(boxSlot.el, data.boxOverrides?.[boxSlot.key] ?? null);
  }
  const iconSlots = scanBlockEditableIcons(section);
  for (const icSlot of iconSlots) {
    applyIconBoxOverride(icSlot, data.boxOverrides?.[icSlot.key] ?? null);
  }
  const heroCarouselNode = section.querySelector<HTMLElement>("[data-cms-carousel-target='hero']");
  if (heroCarouselNode) {
    applyBoxOverrideToElement(heroCarouselNode, data.boxOverrides?.carousel ?? null);
  }
}

export function PreviewVisualEditBridge({ parentOrigin }: { parentOrigin?: string }) {
  const [editMode, setEditMode] = useState(true);
  const [selectedId, setSelectedId] = useState<string>();
  const [activeTarget, setActiveTarget] = useState<SelectedTarget | null>(null);
  const [targetRect, setTargetRect] = useState<BlockRect | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [selectedBox, setSelectedBox] = useState<ReturnType<typeof measureBlock>>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [resizingHeightPx, setResizingHeightPx] = useState<number | null>(null);

  const editModeRef = useRef(editMode);
  editModeRef.current = editMode;
  const activeTargetRef = useRef(activeTarget);
  activeTargetRef.current = activeTarget;
  // código nuevo edizon
  const lastSyncedOverridesRef = useRef<Record<string, SyncOverridesPayload>>({});

  const postToParent = useCallback((payload: Record<string, unknown>) => {
    if (!parentOrigin || window.parent === window) return;
    window.parent.postMessage(payload, parentOrigin);
  }, [parentOrigin]);

  const refreshBoxes = useCallback(() => {
    if (!editModeRef.current) {
      setSelectedBox(null);
      setTargetRect(null);
      return;
    }
    setSelectedBox(measureBlock(selectedId));
    const node = resolveTargetNode(activeTargetRef.current);
    if (node) {
      const box = node.getBoundingClientRect();
      setTargetRect({ top: box.top, left: box.left, width: box.width, height: box.height });
    } else {
      setTargetRect(null);
    }
  }, [selectedId]);

  useEffect(() => {
    refreshBoxes();
  }, [refreshBoxes, editMode, activeTarget]);

  const emitSectionInventory = useCallback((blockId?: string) => {
    if (!blockId) return;
    const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
      .find((node) => node.dataset.cmsBlockId === blockId);
    if (!section) return;
    const items = scanBlockEditableSlots(section).map(({ key, label, text, isButtonOrLink, href }) => ({
      key,
      label,
      text,
      isButtonOrLink,
      href,
    }));
    const icons = scanBlockEditableIcons(section).map(({ key, label }) => ({ key, label }));
    const images = scanBlockEditableImages(section).map(({ key, label }) => ({ key, label }));
    postToParent({ type: "cms:block-texts", blockId, items });
    postToParent({ type: "cms:block-icons", blockId, items: icons });
    postToParent({ type: "cms:block-images", blockId, items: images });
  }, [postToParent]);

  const restoredScroll = useRef<{ blockId: string; top: number } | null>(null);
  useEffect(() => {
    if (!window.name.startsWith("canva-studio-")) return;
    const key = "scroll:" + window.name;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (typeof saved?.blockId === "string" && Number.isFinite(saved.top)) {
        restoredScroll.current = saved;
      }
      sessionStorage.removeItem(key);
    } catch { /* Storage can be disabled in embedded previews. */ }
    function rememberScroll() {
      const blockId = document.querySelector<HTMLElement>('[data-cms-block-id][data-cms-focused="true"]')?.dataset.cmsBlockId;
      if (!blockId) return;
      try {
        sessionStorage.setItem(key, JSON.stringify({ blockId, top: window.scrollY }));
      } catch { /* The editor can still restore the section from its URL. */ }
    }
    window.addEventListener("pagehide", rememberScroll);
    return () => window.removeEventListener("pagehide", rememberScroll);
  }, []);

  useEffect(() => {
    document.body.classList.add("cms-section-isolated");
    const blocks = document.querySelectorAll<HTMLElement>("[data-cms-block-id]");
    const firstBlock = Array.from(blocks).find(
      (block) => block.dataset.cmsBlockId === restoredScroll.current?.blockId,
    ) ?? blocks[0];
    const firstId = firstBlock?.dataset.cmsBlockId;
    if (firstId) {
      document.querySelectorAll<HTMLElement>(`[data-cms-block-id="${firstId}"], [data-cms-elements-host="${firstId}"]`)
        .forEach((el) => el.setAttribute("data-cms-focused", "true"));
      setSelectedId(firstId);
      emitSectionInventory(firstId);
    }
    postToParent({ type: "cms:preview-ready" });
  }, [postToParent, emitSectionInventory]);

  // BLOQUEO TOTAL DE NAVEGACIÓN + SELECCIÓN UNIFICADA + EDICIÓN INLINE + ARRASTRE CANVA
  useEffect(() => {
    function stopNavEvent(event: Event) {
      if (editModeRef.current) blockCanvasActivation(event);
    }

    function selectFromTarget(originTarget: Element | null) {
      if (!originTarget || originTarget.closest("[data-cms-bridge-ui='true']")) return;
      setContextMenu(null);
      if (originTarget.closest("[contenteditable='true']")) return;

      // 1. Elemento Canva agregado (texto, forma, botón, marco, etc.)
      const elNode = originTarget.closest<HTMLElement>("[data-cms-element-id]");
      if (elNode?.dataset.cmsElementId) {
        const host = elNode.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]");
        const hostBlockId = host?.dataset.cmsElementsHost ?? host?.dataset.cmsBlockId;
        if (hostBlockId) {
          const elType = elNode.dataset.cmsElementType ?? "text";
          setSelectedId(hostBlockId);
          setActiveTarget({
            kind: "element",
            blockId: hostBlockId,
            id: elNode.dataset.cmsElementId,
            elType,
            isFree: elNode.dataset.cmsElementPlacement === "free",
            isImage: elType === "image" || elType === "frame",
            locked: elNode.dataset.cmsElementLocked === "true",
          });
          postToParent({ type: "cms:select-block", blockId: hostBlockId });
          postToParent({ type: "cms:select-element", blockId: hostBlockId, elementId: elNode.dataset.cmsElementId });
          emitSectionInventory(hostBlockId);
          return;
        }
      }

      const section = originTarget.closest<HTMLElement>("[data-cms-block-id]");
      const blockId = section?.dataset.cmsBlockId;
      if (!section || !blockId) {
        // código nuevo edizon: si hizo clic fuera de la sección (margen del lienzo), seleccionar el fondo de la sección activa
        const activeBlockId = selectedId ?? document.querySelector<HTMLElement>("[data-cms-focused='true']")?.dataset.cmsBlockId;
        if (activeBlockId) {
          setActiveTarget(null);
          postToParent({ type: "cms:select-slot", blockId: activeBlockId, slotKey: null });
        }
        return;
      }

      setSelectedId(blockId);
      postToParent({ type: "cms:select-block", blockId });
      emitSectionInventory(blockId);

      // 2. Carrusel interactivo del Hero (prioridad alta para editarlo completo al tocarlo)
      const heroCarousel = originTarget.closest<HTMLElement>("[data-cms-carousel-target='hero']");
      if (heroCarousel) {
        setActiveTarget({ kind: "carousel", blockId, carouselTarget: "hero" });
        postToParent({ type: "cms:select-carousel", blockId, target: "hero" });
        return;
      }

      // 3. Icono nativo SVG o su reemplazo Lucide (incluso dentro de listas, botones o tarjetas)
      const iconSlot = findClickedIconSlot(section, originTarget);
      if (iconSlot) {
        setActiveTarget({ kind: "native-icon", blockId, iconKey: iconSlot.key, label: iconSlot.label });
        postToParent({ type: "cms:select-icon", blockId, iconKey: iconSlot.key, label: iconSlot.label });
        return;
      }

      const slots = scanBlockEditableSlots(section);
      const matchedSlot = slots.find((slot) => slot.el === originTarget || slot.el.contains(originTarget));
      const imgSlots = scanBlockEditableImages(section);
      const matchedImg = imgSlots.find((m) => m.container === originTarget || m.container.contains(originTarget));
      const clickedImgDirectly = originTarget.tagName.toLowerCase() === "img" || Boolean(originTarget.closest("picture"));

      // 4. Si tocó directamente una foto (ej. logo de marca o retrato) priorizar imagen nativa
      if (clickedImgDirectly && matchedImg) {
        setActiveTarget({ kind: "native-image", blockId, imgKey: matchedImg.key, label: matchedImg.label });
        // código nuevo edizon
        postToParent({
          type: "cms:select-native-image",
          blockId,
          imgKey: matchedImg.key,
          label: matchedImg.label,
          src: matchedImg.img.currentSrc || matchedImg.img.getAttribute("src") || "",
        });
        return;
      }

      // 5. Texto, título, botón, enlace o ítem de lista nativo
      if (matchedSlot) {
        const childIconNode = matchedSlot.el.querySelector<HTMLElement | SVGSVGElement>("[data-cms-icon-portal], svg[data-cms-icon-slot]");
        const childIconKey = childIconNode?.dataset.cmsIconPortal ?? childIconNode?.dataset.cmsIconSlot;
        setActiveTarget({
          kind: "slot",
          blockId,
          slotKey: matchedSlot.key,
          label: matchedSlot.label,
          isButtonOrLink: matchedSlot.isButtonOrLink,
        });
        postToParent({
          type: "cms:select-slot",
          blockId,
          slotKey: matchedSlot.key,
          label: matchedSlot.label,
          text: matchedSlot.text,
          isButtonOrLink: matchedSlot.isButtonOrLink,
          href: matchedSlot.href,
          ...(childIconKey ? { childIconKey } : {}),
        });
        return;
      }

      // 6. Imagen nativa restante (incluye velos .hero-photo-shade sobre la foto del Hero)
      if (matchedImg) {
        setActiveTarget({ kind: "native-image", blockId, imgKey: matchedImg.key, label: matchedImg.label });
        // código nuevo edizon
        postToParent({
          type: "cms:select-native-image",
          blockId,
          imgKey: matchedImg.key,
          label: matchedImg.label,
          src: matchedImg.img.currentSrc || matchedImg.img.getAttribute("src") || "",
        });
        return;
      }

      // 7. Panel, tarjeta o caja nativa (ej. parte vinotinto .hero-copy, tarjeta de servicio o marca)
      const matchedBox = scanBlockEditableBoxes(section)
        .filter((b) => b.el === originTarget || b.el.contains(originTarget))
        .at(-1);
      if (matchedBox) {
        setActiveTarget({ kind: "box", blockId, boxKey: matchedBox.key, label: matchedBox.label });
        postToParent({ type: "cms:select-box", blockId, boxKey: matchedBox.key, label: matchedBox.label });
        return;
      }

      // 8. Fondo de la sección
      setActiveTarget(null);
      postToParent({ type: "cms:select-slot", blockId, slotKey: null });
    }

    function onWindowClick(event: MouseEvent) {
      if (!editModeRef.current) return;
      const originTarget = blockCanvasActivation(event);
      if (!originTarget || originTarget.closest('[contenteditable="true"]')) return;
      selectFromTarget(originTarget);
    }

    function onDoubleClick(event: MouseEvent) {
      if (!editModeRef.current) return;
      const originTarget = blockCanvasActivation(event);
      if (!originTarget || originTarget.closest('[contenteditable="true"]')) return;

      // Doble clic sobre elemento Canva texto/botón/etiqueta -> escribir directo en pantalla
      const elNode = originTarget.closest<HTMLElement>("[data-cms-element-id]");
      if (elNode?.dataset.cmsElementId) {
        const elType = elNode.dataset.cmsElementType ?? "";
        if (["text", "button", "badge"].includes(elType)) {
          const host = elNode.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]");
          const hostBlockId = host?.dataset.cmsElementsHost ?? host?.dataset.cmsBlockId;
          const editableTarget = elType === "button"
            ? elNode.querySelector<HTMLElement>("span") ?? elNode
            : elType === "badge"
              ? elNode.querySelector<HTMLElement>("span:last-child") ?? elNode
              : elNode;
          if (hostBlockId && editableTarget) {
            event.preventDefault();
            event.stopPropagation();
            const prevOutline = editableTarget.style.outline;
            editableTarget.contentEditable = "true";
            editableTarget.style.outline = "2px solid #c99354";
            editableTarget.focus();
            const onElInput = () => {
              postToParent({ type: "cms:element-text-edit", blockId: hostBlockId, elementId: elNode.dataset.cmsElementId, text: editableTarget.innerText });
              refreshBoxes();
            };
            const finishEl = () => {
              editableTarget.removeAttribute("contenteditable");
              editableTarget.style.outline = prevOutline;
              editableTarget.removeEventListener("input", onElInput);
              editableTarget.removeEventListener("keydown", onElKeyDown);
              editableTarget.removeEventListener("blur", finishEl);
              refreshBoxes();
            };
            const onElKeyDown = (kEv: KeyboardEvent) => {
              if (kEv.key === "Escape") { kEv.preventDefault(); editableTarget.blur(); }
            };
            editableTarget.addEventListener("input", onElInput);
            editableTarget.addEventListener("keydown", onElKeyDown);
            editableTarget.addEventListener("blur", finishEl);
            return;
          }
        }
      }

      // Doble clic sobre cualquier texto o botón nativo -> editar texto directamente en el sitio
      const section = originTarget.closest<HTMLElement>("[data-cms-block-id]");
      const blockId = section?.dataset.cmsBlockId;
      if (!section || !blockId) {
        // código nuevo edizon: si hizo clic fuera de la sección (margen del lienzo), seleccionar el fondo de la sección activa
        const activeBlockId = selectedId ?? document.querySelector<HTMLElement>("[data-cms-focused='true']")?.dataset.cmsBlockId;
        if (activeBlockId) {
          setActiveTarget(null);
          postToParent({ type: "cms:select-slot", blockId: activeBlockId, slotKey: null });
        }
        return;
      }

      // Doble clic sobre el carrusel del Hero o de sección -> abrir editor completo de carrusel
      const carouselNode = originTarget.closest<HTMLElement>("[data-cms-carousel-target]");
      if (carouselNode) {
        event.preventDefault();
        event.stopPropagation();
        const carouselTarget = carouselNode.dataset.cmsCarouselTarget === "hero" ? "hero" : "section";
        postToParent({ type: "cms:open-carousel-editor", blockId, target: carouselTarget });
        return;
      }

      // Doble clic sobre cualquier icono nativo -> abrir selector visual de iconos directamente
      const iconMatch = findClickedIconSlot(section, originTarget);
      if (iconMatch) {
        event.preventDefault();
        event.stopPropagation();
        setSelectedId(blockId);
        setActiveTarget({ kind: "native-icon", blockId, iconKey: iconMatch.key, label: iconMatch.label });
        postToParent({ type: "cms:open-icon-picker", blockId, iconKey: iconMatch.key, label: iconMatch.label });
        return;
      }

      const slots = scanBlockEditableSlots(section);
      const matched = slots.find((slot) => slot.el === originTarget || slot.el.contains(originTarget));
      if (!matched) {
        // Si hizo doble clic en una imagen nativa -> abrir Archivos para reemplazarla
        const imgMatch = scanBlockEditableImages(section).find((m) => m.container === originTarget || m.container.contains(originTarget));
        if (imgMatch) {
          event.preventDefault();
          event.stopPropagation();
          postToParent({ type: "cms:request-replace-native-image", blockId, imgKey: imgMatch.key });
        }
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setSelectedId(blockId);
      setActiveTarget({
        kind: "slot",
        blockId,
        slotKey: matched.key,
        label: matched.label,
        isButtonOrLink: matched.isButtonOrLink,
      });
      postToParent({
        type: "cms:select-slot",
        blockId,
        slotKey: matched.key,
        label: matched.label,
        text: matched.text,
        isButtonOrLink: matched.isButtonOrLink,
        href: matched.href,
      });

      const el = matched.el;
      const isBackgroundText = el.classList.contains("process-mark");
      const initialText = readEditableText(el);
      const prevOutline = el.style.outline;
      el.contentEditable = "true";
      el.style.outline = "2px solid #c99354";
      el.focus();

      const onInput = () => {
        postToParent({ type: "cms:inline-slot-edit", blockId, key: matched.key, value: readEditableText(el) });
        refreshBoxes();
      };
      const finish = () => {
        const value = readEditableText(el);
        if (isBackgroundText && value !== initialText) {
          postToParent({ type: "cms:commit-background-text", blockId, key: matched.key, value });
        }
        el.removeAttribute("contenteditable");
        el.style.outline = prevOutline;
        el.removeEventListener("input", onInput);
        el.removeEventListener("keydown", onKeyDown);
        el.removeEventListener("blur", finish);
        refreshBoxes();
      };
      const onKeyDown = (keyEvent: KeyboardEvent) => {
        if (keyEvent.key === "Escape" || (keyEvent.key === "Enter" && el.tagName !== "P")) {
          keyEvent.preventDefault();
          el.blur();
        }
      };
      el.addEventListener("input", onInput);
      el.addEventListener("keydown", onKeyDown);
      el.addEventListener("blur", finish);
    }

    // Arrastrar cualquier objeto seleccionado (elemento libre, texto nativo, botón o imagen nativa) cuando el mouse se mueve > 4px.
    function onPointerDown(downEvent: PointerEvent) {
      if (!editModeRef.current || downEvent.button !== 0) return;
      const target = downEvent.target instanceof Element ? downEvent.target : null;
      if (!target || target.closest("[data-cms-bridge-ui='true']") || target.closest("[contenteditable='true']")) return;

      // Detectar qué objeto está bajo el puntero
      const elNode = target.closest<HTMLElement>('[data-cms-element-id][data-cms-element-placement="free"]');
      const section = target.closest<HTMLElement>("[data-cms-block-id]");
      const blockId = elNode
        ? (elNode.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]")?.dataset.cmsElementsHost ?? section?.dataset.cmsBlockId)
        : section?.dataset.cmsBlockId;
      if (!blockId) return;

      let dragKind: "element" | "slot" | "native-image" | "native-icon" | "box" | "carousel" | null = null;
      let dragNode: HTMLElement | SVGSVGElement | null = null;
      let slotKey: string | undefined;
      let imgKey: string | undefined;
      let iconKey: string | undefined;
      let boxKey: string | undefined;
      let elementId: string | undefined;

      if (elNode && elNode.dataset.cmsElementLocked !== "true") {
        dragKind = "element";
        dragNode = elNode;
        elementId = elNode.dataset.cmsElementId;
      } else if (section) {
        const heroCarousel = target.closest<HTMLElement>("[data-cms-carousel-target='hero']");
        const clickedIcon = findClickedIconSlot(section, target);
        if (heroCarousel) {
          dragKind = "carousel";
          dragNode = heroCarousel;
          boxKey = "carousel";
        } else if (clickedIcon) {
          dragKind = "native-icon";
          dragNode = resolveVisibleIconNode(clickedIcon);
          iconKey = clickedIcon.key;
        } else {
          const matchedSlot = scanBlockEditableSlots(section).find((s) => s.el === target || s.el.contains(target));
          const matchedImg = scanBlockEditableImages(section).find((m) => m.container === target || m.container.contains(target));
          const clickedImgDirectly = target.tagName.toLowerCase() === "img" || Boolean(target.closest("picture"));
          if (clickedImgDirectly && matchedImg) {
            dragKind = "native-image";
            dragNode = matchedImg.container;
            imgKey = matchedImg.key;
          } else if (matchedSlot) {
            dragKind = "slot";
            dragNode = matchedSlot.el;
            slotKey = matchedSlot.key;
          } else if (matchedImg) {
            dragKind = "native-image";
            dragNode = matchedImg.container;
            imgKey = matchedImg.key;
          } else {
            const matchedBox = scanBlockEditableBoxes(section)
              .filter((b) => b.el === target || b.el.contains(target))
              .at(-1);
            if (matchedBox) {
              dragKind = "box";
              dragNode = matchedBox.el;
              boxKey = matchedBox.key;
            }
          }
        }
      }

      if (!dragKind || !dragNode) return;

      const host = dragNode.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]") ?? section!;
      const hostRect = host.getBoundingClientRect();
      const startX = downEvent.clientX;
      const startY = downEvent.clientY;
      const initialBox = dragNode.getBoundingClientRect();
      const initialLeftPct = parseFloat(dragNode.style.left || "8") || 8;
      const initialTopPct = parseFloat(dragNode.style.top || "12") || 12;
      const { tx: initTx, ty: initTy, rotation: initRot } = readCurrentTransform(dragNode);

      let startedDrag = false;
      let latestXPct = initialLeftPct;
      let latestYPct = initialTopPct;
      let latestTx = initTx;
      let latestTy = initTy;

      const onMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!startedDrag && Math.hypot(dx, dy) < 4) return;
        startedDrag = true;

        if (dragKind === "element") {
          const dxPct = (dx / Math.max(1, hostRect.width)) * 100;
          const dyPct = (dy / Math.max(1, hostRect.height)) * 100;
          let candX = Math.min(95, Math.max(0, Math.round((initialLeftPct + dxPct) * 10) / 10));
          let candY = Math.min(95, Math.max(0, Math.round((initialTopPct + dyPct) * 10) / 10));
          const cX = candX + ((initialBox.width / Math.max(1, hostRect.width)) * 50);
          const cY = candY + ((initialBox.height / Math.max(1, hostRect.height)) * 50);
          const snapX = Math.abs(cX - 50) < 2.2;
          const snapY = Math.abs(cY - 50) < 2.2;
          if (snapX) candX = Math.max(0, Math.round((50 - (initialBox.width / Math.max(1, hostRect.width)) * 50) * 10) / 10);
          if (snapY) candY = Math.max(0, Math.round((50 - (initialBox.height / Math.max(1, hostRect.height)) * 50) * 10) / 10);
          setSnapGuides({ x: snapX, y: snapY });
          latestXPct = candX;
          latestYPct = candY;
          dragNode.style.left = `${latestXPct}%`;
          dragNode.style.top = `${latestYPct}%`;
        } else {
          // código nuevo edizon: convierte enlaces o spans inline a inline-block para que respondan al arrastre estilo Canva
          if (getComputedStyle(dragNode).display === "inline") {
            dragNode.style.display = "inline-block";
          }
          // código nuevo edizon: eleva zIndex de textos, iconos y leyenda movidos para que salgan sin recortes sobre imágenes y paneles
          if (dragKind === "native-image" && (parseInt(dragNode.style.zIndex || "0", 10) < 6)) {
            dragNode.style.zIndex = "6";
          } else if (
            (dragKind === "slot" || dragKind === "native-icon" || (dragKind === "box" && dragNode.classList.contains("hero-photo-caption")))
            && (parseInt(dragNode.style.zIndex || "0", 10) < 10)
          ) {
            dragNode.style.zIndex = "10";
          }
          latestTx = Math.min(1600, Math.max(-1600, Math.round(initTx + dx)));
          latestTy = Math.min(1600, Math.max(-1600, Math.round(initTy + dy)));
          if (getComputedStyle(dragNode).position === "static") {
            dragNode.style.position = "relative";
          }
          dragNode.style.transform = `translate(${latestTx}px, ${latestTy}px)${initRot !== 0 ? ` rotate(${initRot}deg)` : ""}`;
        }
        requestAnimationFrame(refreshBoxes);
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        setSnapGuides({ x: false, y: false });
        if (!startedDrag) return;
        if (dragKind === "element" && elementId) {
          postToParent({ type: "cms:element-updated", blockId, elementId, xPct: latestXPct, yPct: latestYPct });
        } else if (dragKind === "slot" && slotKey) {
          const slotZ = parseInt(dragNode.style.zIndex || "0", 10);
          postToParent({ type: "cms:slot-updated", blockId, slotKey, tx: latestTx, ty: latestTy, ...(slotZ >= 10 ? { zIndex: slotZ } : {}) });
        } else if (dragKind === "native-image" && imgKey) {
          const curZ = parseInt(dragNode.style.zIndex || "0", 10);
          postToParent({ type: "cms:native-image-updated", blockId, imgKey, tx: latestTx, ty: latestTy, ...(curZ >= 6 ? { zIndex: curZ } : {}) });
        } else if (dragKind === "native-icon" && iconKey) {
          const iconZ = parseInt(dragNode.style.zIndex || "0", 10);
          postToParent({ type: "cms:box-updated", blockId, boxKey: iconKey, tx: latestTx, ty: latestTy, ...(iconZ >= 10 ? { zIndex: iconZ } : {}) });
        } else if ((dragKind === "box" || dragKind === "carousel") && boxKey) {
          const boxZ = parseInt(dragNode.style.zIndex || "0", 10);
          postToParent({ type: "cms:box-updated", blockId, boxKey, tx: latestTx, ty: latestTy, ...(boxZ >= 10 ? { zIndex: boxZ } : {}) });
        }
        refreshBoxes();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }

    function onContextMenu(event: MouseEvent) {
      if (!editModeRef.current) return;
      const originTarget = event.target instanceof Element ? event.target : null;
      if (!originTarget || originTarget.closest("[data-cms-bridge-ui='true']")) return;
      const elNode = originTarget.closest<HTMLElement>("[data-cms-element-id]");
      const section = originTarget.closest<HTMLElement>("[data-cms-block-id], [data-cms-elements-host]");
      const blockId = section?.dataset.cmsBlockId ?? section?.dataset.cmsElementsHost;
      if (!blockId) return;

      event.preventDefault();
      event.stopPropagation();
      const realSection = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
        .find((node) => node.dataset.cmsBlockId === blockId);
      const hasSectionBgImage = Boolean(
        realSection && (
          (realSection.style.backgroundImage && realSection.style.backgroundImage.includes("url("))
          || Boolean(realSection.querySelector(".hero-photo img, .cms-article-cover-wrap img"))
        ),
      );
      setSelectedId(blockId);
      postToParent({ type: "cms:select-block", blockId });

      const clampedX = Math.min(window.innerWidth - 235, Math.max(8, event.clientX));
      const clampedY = Math.min(window.innerHeight - 360, Math.max(8, event.clientY));

      if (elNode?.dataset.cmsElementId) {
        const elType = elNode.dataset.cmsElementType ?? "text";
        setContextMenu({
          x: clampedX, y: clampedY, blockId, targetKind: "element", elementId: elNode.dataset.cmsElementId,
          isFree: elNode.dataset.cmsElementPlacement === "free", isImage: elType === "image" || elType === "frame", hasSectionBgImage,
        });
        return;
      }
      const heroCarousel = originTarget.closest<HTMLElement>("[data-cms-carousel-target='hero']");
      if (heroCarousel) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "carousel", boxKey: "carousel", hasSectionBgImage });
        return;
      }
      const clickedIcon = realSection ? findClickedIconSlot(realSection, originTarget) : undefined;
      if (clickedIcon) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "native-icon", iconKey: clickedIcon.key, boxKey: clickedIcon.key, hasSectionBgImage });
        return;
      }
      const matchedSlot = realSection ? scanBlockEditableSlots(realSection).find((s) => s.el === originTarget || s.el.contains(originTarget)) : undefined;
      const matchedImg = realSection ? scanBlockEditableImages(realSection).find((m) => m.container === originTarget || m.container.contains(originTarget)) : undefined;
      const clickedImgDirectly = originTarget.tagName.toLowerCase() === "img" || Boolean(originTarget.closest("picture"));
      if (clickedImgDirectly && matchedImg) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "native-image", imgKey: matchedImg.key, hasSectionBgImage });
        return;
      }
      if (matchedSlot) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "slot", slotKey: matchedSlot.key, hasSectionBgImage });
        return;
      }
      if (matchedImg) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "native-image", imgKey: matchedImg.key, hasSectionBgImage });
        return;
      }
      const matchedBox = realSection ? scanBlockEditableBoxes(realSection).filter((b) => b.el === originTarget || b.el.contains(originTarget)).at(-1) : undefined;
      if (matchedBox) {
        setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "box", boxKey: matchedBox.key, hasSectionBgImage });
        return;
      }
      setContextMenu({ x: clampedX, y: clampedY, blockId, targetKind: "section", hasSectionBgImage });
    }

    function onMessage(event: MessageEvent) {
      if (!parentOrigin || event.origin !== parentOrigin) return;
      const data = event.data as
        | LivePatchPayload
        | PatchSlotPayload
        | PatchSlotStylePayload
        | LiveImageOverridePayload
        | LiveBoxOverridePayload
        | SyncOverridesPayload
        | FocusSectionPayload
        | HighlightPayload
        | ToggleEditPayload
        | LiveHeroCarouselPayload
        | LiveCarouselPayload
        | LiveElementStylePayload
        | LiveElementsPayload
        | PatchIconPayload
        | SelectElementPayload
        | PreviewAnimPayload
        | null;
      if (!data || typeof data !== "object") return;

      if (data.type === "cms:preview-anim" && data.blockId) {
        const targetNode = data.elementId
          ? Array.from(document.querySelectorAll<HTMLElement>("[data-cms-element-id]")).find((n) => n.dataset.cmsElementId === data.elementId)
          : Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        if (targetNode) {
          Array.from(targetNode.classList).filter((c) => c.startsWith("cms-anim-")).forEach((c) => targetNode.classList.remove(c));
          if (data.animation && data.animation !== "none") {
            void targetNode.offsetWidth;
            targetNode.classList.add(`cms-anim-${data.animation}`);
          }
        }
        return;
      }

      if (data.type === "cms:live-elements" && data.blockId) {
        window.dispatchEvent(new CustomEvent("cms-live-elements", { detail: data }));
        requestAnimationFrame(refreshBoxes);
        return;
      }

      if (data.type === "cms:patch-icon" && data.blockId && data.key) {
        window.dispatchEvent(new CustomEvent("cms-live-icon-override", { detail: data }));
        return;
      }

      if (data.type === "cms:live-hero-carousel") {
        window.dispatchEvent(new CustomEvent("cms-live-hero-carousel", { detail: data }));
        return;
      }

      if (data.type === "cms:live-carousel") {
        window.dispatchEvent(new CustomEvent("cms-live-carousel-update", { detail: data }));
        return;
      }

      if (data.type === "cms:select-element") {
        if (data.elementId) {
          const elNode = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-element-id]")).find((n) => n.dataset.cmsElementId === data.elementId);
          if (elNode) {
            const host = elNode.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]");
            const bId = host?.dataset.cmsElementsHost ?? host?.dataset.cmsBlockId ?? selectedId ?? "";
            const elType = elNode.dataset.cmsElementType ?? "text";
            setActiveTarget({ kind: "element", blockId: bId, id: data.elementId, elType, isFree: elNode.dataset.cmsElementPlacement === "free", isImage: elType === "image" || elType === "frame", locked: elNode.dataset.cmsElementLocked === "true" });
          }
        } else {
          setActiveTarget(null);
        }
        requestAnimationFrame(refreshBoxes);
        return;
      }

      if (data.type === "cms:live-element-style" && data.element?.id) {
        const node = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-element-id]")).find((el) => el.dataset.cmsElementId === data.element.id);
        if (node) {
          const el = data.element;
          const decor = buildElementGradientAndBoxStyle(el);
          if (el.placement === "free") {
            node.style.position = "absolute";
            node.style.left = `${el.xPct ?? 8}%`;
            node.style.top = `${el.yPct ?? 12}%`;
            node.style.setProperty("--cms-free-left", `${el.xPct ?? 8}%`);
            node.style.setProperty("--cms-free-top", `${el.yPct ?? 12}%`);
          }
          node.style.zIndex = String(el.zIndex ?? 12);
          node.style.width = el.widthPx ? `${el.widthPx}px` : el.widthPct ? `${el.widthPct}%` : "";
          node.style.maxWidth = "100%";
          node.style.boxSizing = "border-box";
          node.style.height = el.heightPx && el.type !== "carousel" && el.type !== "list" ? `${el.heightPx}px` : "";
          node.style.textAlign = el.align ?? "";
          node.style.opacity = decor.opacity !== undefined ? String(decor.opacity) : "";
          node.style.transform = decor.transform ?? "";
          node.style.borderRadius = decor.borderRadius !== undefined ? String(decor.borderRadius) : "";
          node.style.border = typeof decor.border === "string" ? decor.border : "";
          node.style.backgroundImage = decor.backgroundImage ?? "";
          node.style.boxShadow = decor.boxShadow ?? "";
          if (el.type === "shape") {
            node.style.clipPath = buildPolygonClipPath(el.shapeKind, el.sides) ?? "";
            if (!decor.backgroundImage && el.bgColor && el.shapeKind !== "ring") node.style.backgroundColor = el.bgColor;
          }
          if (el.type === "text" || el.type === "icon" || el.type === "badge") {
            node.style.color = el.color ?? "";
            node.style.backgroundColor = el.bgColor ?? "";
            if (el.fontSize) node.style.fontSize = responsiveFontSizeCss(el.fontSize);
            if (el.fontWeight) node.style.fontWeight = el.fontWeight;
            if (el.fontFamily && Object.hasOwn(CMS_FONT_FAMILIES, el.fontFamily)) node.style.fontFamily = CMS_FONT_FAMILIES[el.fontFamily];
            const eff = buildTextEffectStyle(el.textEffect, el.textEffectColor);
            node.style.textShadow = typeof eff.textShadow === "string" ? eff.textShadow : "";
            if (el.type === "text") node.textContent = el.text ?? "";
          }
          requestAnimationFrame(refreshBoxes);
        }
        return;
      }

      if (data.type === "cms:toggle-edit-mode") {
        // código nuevo edizon: al salir a vista previa limpia se eliminan selecciones y el aislamiento de sección
        const nextEnabled = data.enabled !== false;
        editModeRef.current = nextEnabled;
        setEditMode(nextEnabled);
        if (!nextEnabled) {
          setActiveTarget(null);
          setContextMenu(null);
          setSelectedBox(null);
          setTargetRect(null);
          document.body.classList.remove("cms-section-isolated");
        }
        return;
      }

      if (data.type === "cms:focus-section") {
        document.querySelectorAll<HTMLElement>("[data-cms-focused='true']").forEach((el) => el.removeAttribute("data-cms-focused"));
        if (data.blockId && editModeRef.current) {
          document.body.classList.add("cms-section-isolated");
          document.querySelectorAll<HTMLElement>(`[data-cms-block-id="${data.blockId}"], [data-cms-elements-host="${data.blockId}"]`)
            .forEach((el) => el.setAttribute("data-cms-focused", "true"));
          setSelectedId(data.blockId);
          emitSectionInventory(data.blockId);
          const saved = restoredScroll.current;
          restoredScroll.current = null;
          window.scrollTo({ top: saved?.blockId === data.blockId ? saved.top : 0, behavior: "instant" });
        } else {
          document.body.classList.remove("cms-section-isolated");
        }
        postToParent({ type: "cms:section-focused", blockId: data.blockId });
        requestAnimationFrame(refreshBoxes);
        return;
      }

      if (data.type === "cms:highlight-block") {
        setSelectedId(data.blockId);
        if (data.blockId) {
          const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
          if (target) window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 24), behavior: "smooth" });
          emitSectionInventory(data.blockId);
        }
        return;
      }

      if (data.type === "cms:patch-slot" && data.blockId && data.key) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        const slot = section ? scanBlockEditableSlots(section).find((item) => item.key === data.key) : undefined;
        if (slot) { applyEditableText(slot.el, data.value); refreshBoxes(); }
        return;
      }

      if (data.type === "cms:patch-slot-style" && data.blockId && data.key) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        const slot = section ? scanBlockEditableSlots(section).find((item) => item.key === data.key) : undefined;
        if (slot) { applySlotStyleToElement(slot.el, data.style); refreshBoxes(); }
        return;
      }

      if (data.type === "cms:live-image-override" && data.blockId && data.key) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        const imgSlot = section ? scanBlockEditableImages(section).find((m) => m.key === data.key) : undefined;
        if (imgSlot) {
          applyImageOverrideToSlot(imgSlot.container, imgSlot.img, data.override, data.url);
          refreshBoxes();
        }
        return;
      }

      if (data.type === "cms:live-box-override" && data.blockId && data.key) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        if (section) {
          if (/^i\d{1,2}$/.test(data.key)) {
            const icSlot = scanBlockEditableIcons(section).find((ic) => ic.key === data.key);
            if (icSlot) {
              applyIconBoxOverride(icSlot, data.override);
              refreshBoxes();
            }
            return;
          }
          const boxEl = data.key === "carousel"
            ? section.querySelector<HTMLElement>("[data-cms-carousel-target='hero']")
            : scanBlockEditableBoxes(section).find((b) => b.key === data.key)?.el;
          if (boxEl) {
            applyBoxOverrideToElement(boxEl, data.override);
            refreshBoxes();
          }
        }
        return;
      }

      // código nuevo edizon: sincroniza todo el estado actual de textos, imágenes y cajas (incluye llaves eliminadas tras Ctrl+Z / Ctrl+Y)
      if (data.type === "cms:sync-overrides" && data.blockId) {
        lastSyncedOverridesRef.current[data.blockId] = data;
        applySyncedBlockOverrides(data);
        requestAnimationFrame(refreshBoxes);
        return;
      }

      if (data.type === "cms:live-patch" && data.blockId) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((n) => n.dataset.cmsBlockId === data.blockId);
        if (!section) return;
        const heroCopy = section.dataset.cmsBlockType === "hero" ? section.querySelector<HTMLElement>(".hero-copy") : null;
        const st = data.style as Record<string, unknown> | null | undefined;
        if (st === null) {
          section.style.backgroundColor = "";
          section.style.backgroundImage = "";
          section.style.color = "";
          section.style.fontFamily = "";
          section.style.minHeight = "";
          if (heroCopy && heroCopy.dataset.cmsHasBoxBg !== "true") {
            heroCopy.style.removeProperty("background");
            heroCopy.style.removeProperty("background-image");
          }
        } else if (st) {
          section.style.backgroundColor = typeof st.background === "string" ? st.background : "";
          const hasSectionBgGradient = Boolean(st.bgGradientEnabled && typeof st.bgGradientFrom === "string" && typeof st.bgGradientTo === "string");
          if (hasSectionBgGradient) {
            const deg = typeof st.bgGradientAngle === "number" ? st.bgGradientAngle : 135;
            section.style.backgroundImage = `linear-gradient(${deg}deg, ${st.bgGradientFrom}, ${st.bgGradientTo})`;
          } else if (!section.style.backgroundImage?.includes("url(")) {
            section.style.backgroundImage = "";
          }
          if (heroCopy && heroCopy.dataset.cmsHasBoxBg !== "true") {
            if (st.background || hasSectionBgGradient) {
              heroCopy.style.setProperty("background", "transparent", "important");
              heroCopy.style.setProperty("background-image", "none", "important");
            } else {
              heroCopy.style.removeProperty("background");
              heroCopy.style.removeProperty("background-image");
            }
          }
          section.style.color = typeof st.textColor === "string" ? st.textColor : "";
          if (typeof st.fontFamily === "string" && Object.hasOwn(CMS_FONT_FAMILIES, st.fontFamily)) {
            section.style.fontFamily = CMS_FONT_FAMILIES[st.fontFamily as FontFamilyKey];
          }
          section.style.minHeight = typeof st.minHeightPx === "number" && st.minHeightPx > 0 ? `${st.minHeightPx}px` : "";
          section.style.paddingBlock = typeof st.spacing === "string" ? (SPACING_PX[st.spacing] ?? "") : "";
        }
        refreshBoxes();
      }
    }

    // código nuevo edizon: evita que el navegador inicie su arrastre fantasma sobre enlaces o fotos al mover elementos en Canva
    function onDragStart(event: DragEvent) {
      if (!editModeRef.current) return;
      const originTarget = event.target instanceof Element ? event.target : null;
      if (originTarget?.closest("[contenteditable='true'], [data-cms-bridge-ui='true']")) return;
      event.preventDefault();
    }

    // código nuevo edizon: reenvía Ctrl+Z/Y, Esc y Supr desde dentro del iframe hacia el historial del editor principal
    function onKeyDown(event: KeyboardEvent) {
      if (!editModeRef.current) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const isTyping = Boolean(
        target && (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest("[contenteditable='true']")
        ),
      );
      if (isTyping) return;
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (mod && key === "z" && !event.shiftKey) {
        event.preventDefault();
        postToParent({ type: "cms:shortcut", shortcut: "undo" });
        return;
      }
      if ((mod && key === "y") || (mod && event.shiftKey && key === "z")) {
        event.preventDefault();
        postToParent({ type: "cms:shortcut", shortcut: "redo" });
        return;
      }
      if (mod && key === "c") {
        postToParent({ type: "cms:shortcut", shortcut: "copy" });
        return;
      }
      if (mod && key === "v") {
        postToParent({ type: "cms:shortcut", shortcut: "paste" });
        return;
      }
      if (mod && key === "d") {
        event.preventDefault();
        postToParent({ type: "cms:shortcut", shortcut: "duplicate" });
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        postToParent({ type: "cms:shortcut", shortcut: "delete" });
        return;
      }
      if (event.key === "Escape") {
        setActiveTarget(null);
        setContextMenu(null);
        postToParent({ type: "cms:shortcut", shortcut: "escape" });
      }
    }

    // código nuevo edizon: recalcula overrides responsive en vivo al cambiar entre Escritorio, Tablet y Móvil
    function onBridgeResize() {
      for (const payload of Object.values(lastSyncedOverridesRef.current)) {
        applySyncedBlockOverrides(payload);
      }
      refreshBoxes();
    }

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("dragstart", onDragStart, true);
    window.addEventListener("click", onWindowClick, true);
    window.addEventListener("auxclick", stopNavEvent, true);
    window.addEventListener("submit", stopNavEvent, true);
    window.addEventListener("dblclick", onDoubleClick, true);
    window.addEventListener("contextmenu", onContextMenu, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("message", onMessage);
    window.addEventListener("scroll", refreshBoxes, { passive: true });
    window.addEventListener("resize", onBridgeResize);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("dragstart", onDragStart, true);
      window.removeEventListener("click", onWindowClick, true);
      window.removeEventListener("auxclick", stopNavEvent, true);
      window.removeEventListener("submit", stopNavEvent, true);
      window.removeEventListener("dblclick", onDoubleClick, true);
      window.removeEventListener("contextmenu", onContextMenu, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("scroll", refreshBoxes);
      window.removeEventListener("resize", onBridgeResize);
    };
  }, [parentOrigin, postToParent, refreshBoxes, emitSectionInventory, selectedId]);

  if (!editMode || !parentOrigin) return null;

  // Redimensionar cualquier objeto seleccionado (elemento libre, slot de texto o imagen nativa) con 8 tiradores.
  const startTargetResize = (dir: ResizeDir, downEvent: React.PointerEvent) => {
    const target = activeTargetRef.current;
    const node = resolveTargetNode(target);
    if (!target || !node) return;
    downEvent.preventDefault();
    downEvent.stopPropagation();

    const host = node.closest<HTMLElement>("[data-cms-elements-host], [data-cms-block-id]") ?? document.body;
    const hostRect = host.getBoundingClientRect();
    const elRect = node.getBoundingClientRect();
    const startX = downEvent.clientX;
    const startY = downEvent.clientY;
    const initLeftPct = parseFloat(node.style.left || "8") || 8;
    const initTopPct = parseFloat(node.style.top || "12") || 12;

    let nextWidthPx = Math.round(elRect.width);
    let nextHeightPx = Math.round(elRect.height);
    let nextXPct = initLeftPct;
    let nextYPct = initTopPct;
    let nextWidthPct = Math.round((elRect.width / Math.max(1, hostRect.width)) * 100);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const minW = target.kind === "native-icon" ? 12 : 36;
      const minH = target.kind === "native-icon" ? 12 : 24;
      let w = elRect.width;
      let h = elRect.height;

      if (dir.includes("e")) w = Math.max(minW, elRect.width + dx);
      if (dir.includes("w")) {
        w = Math.max(minW, elRect.width - dx);
        if (target.kind === "element" && target.isFree) {
          nextXPct = Math.min(95, Math.max(0, Math.round((initLeftPct + ((elRect.width - w) / Math.max(1, hostRect.width)) * 100) * 10) / 10));
          node.style.left = `${nextXPct}%`;
        }
      }
      if (dir.includes("s")) h = Math.max(minH, elRect.height + dy);
      if (dir.includes("n")) {
        h = Math.max(minH, elRect.height - dy);
        if (target.kind === "element" && target.isFree) {
          nextYPct = Math.min(95, Math.max(0, Math.round((initTopPct + ((elRect.height - h) / Math.max(1, hostRect.height)) * 100) * 10) / 10));
          node.style.top = `${nextYPct}%`;
        }
      }

      nextWidthPx = Math.min(1600, Math.max(target.kind === "native-icon" ? 10 : 32, Math.round(w)));
      nextHeightPx = Math.min(1400, Math.max(target.kind === "native-icon" ? 10 : 24, Math.round(h)));
      nextWidthPct = Math.min(100, Math.max(5, Math.round((w / Math.max(1, hostRect.width)) * 100)));

      if (target.kind === "element" && target.isFree) {
        if (dir.includes("e") || dir.includes("w")) node.style.width = `${nextWidthPct}%`;
        if (dir.includes("n") || dir.includes("s")) node.style.height = `${nextHeightPx}px`;
      } else {
        // código nuevo edizon: permite redimensionar etiquetas inline como enlaces, spans o iconos en el lienzo
        if (getComputedStyle(node).display === "inline") {
          node.style.display = target.kind === "native-icon" ? "inline-flex" : "inline-block";
        }
        if (dir.includes("e") || dir.includes("w")) node.style.width = `${nextWidthPx}px`;
        if (dir.includes("n") || dir.includes("s")) node.style.height = `${nextHeightPx}px`;
        if (target.kind === "native-icon") {
          const portalSvg = node.querySelector<SVGSVGElement>("svg");
          if (portalSvg) {
            portalSvg.style.width = "100%";
            portalSvg.style.height = "100%";
          }
        }
      }
      requestAnimationFrame(refreshBoxes);
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (target.kind === "element") {
        postToParent({ type: "cms:element-updated", blockId: target.blockId, elementId: target.id, xPct: nextXPct, yPct: nextYPct, widthPct: nextWidthPct, heightPx: nextHeightPx });
      } else if (target.kind === "slot") {
        postToParent({ type: "cms:slot-updated", blockId: target.blockId, slotKey: target.slotKey, widthPx: nextWidthPx, heightPx: nextHeightPx });
      } else if (target.kind === "native-image") {
        postToParent({ type: "cms:native-image-updated", blockId: target.blockId, imgKey: target.imgKey, widthPx: nextWidthPx, heightPx: nextHeightPx });
      } else if (target.kind === "native-icon") {
        postToParent({ type: "cms:box-updated", blockId: target.blockId, boxKey: target.iconKey, widthPx: nextWidthPx, heightPx: nextHeightPx });
      } else {
        postToParent({ type: "cms:box-updated", blockId: target.blockId, boxKey: target.kind === "carousel" ? "carousel" : target.boxKey, widthPx: nextWidthPx, heightPx: nextHeightPx });
      }
      refreshBoxes();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Rotar cualquier objeto seleccionado con la manija circular inferior.
  const startTargetRotate = (downEvent: React.PointerEvent) => {
    const target = activeTargetRef.current;
    const node = resolveTargetNode(target);
    if (!target || !node) return;
    downEvent.preventDefault();
    downEvent.stopPropagation();

    const box = node.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const { tx, ty } = readCurrentTransform(node);
    let latestDeg = 0;

    const onMove = (ev: PointerEvent) => {
      latestDeg = Math.round(((Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI) - 90);
      if (latestDeg > 180) latestDeg -= 360;
      if (latestDeg < -180) latestDeg += 360;
      node.style.transform = target.kind === "element"
        ? `rotate(${latestDeg}deg)`
        : `translate(${tx}px, ${ty}px) rotate(${latestDeg}deg)`;
      requestAnimationFrame(refreshBoxes);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (target.kind === "element") {
        postToParent({ type: "cms:element-updated", blockId: target.blockId, elementId: target.id, rotation: latestDeg });
      } else if (target.kind === "slot") {
        postToParent({ type: "cms:slot-updated", blockId: target.blockId, slotKey: target.slotKey, rotation: latestDeg });
      } else if (target.kind === "native-image") {
        postToParent({ type: "cms:native-image-updated", blockId: target.blockId, imgKey: target.imgKey, rotation: latestDeg });
      } else if (target.kind === "native-icon") {
        postToParent({ type: "cms:box-updated", blockId: target.blockId, boxKey: target.iconKey, rotation: latestDeg });
      } else {
        postToParent({ type: "cms:box-updated", blockId: target.blockId, boxKey: target.kind === "carousel" ? "carousel" : target.boxKey, rotation: latestDeg });
      }
      refreshBoxes();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startSectionHeightDrag = (blockId: string, downEvent: React.PointerEvent) => {
    const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]")).find((item) => item.dataset.cmsBlockId === blockId);
    if (!section) return;
    downEvent.preventDefault();
    downEvent.stopPropagation();
    const startY = downEvent.clientY;
    const startH = section.getBoundingClientRect().height;
    let latestH = Math.round(startH);
    setResizingHeightPx(latestH);

    const onMove = (ev: PointerEvent) => {
      latestH = Math.min(1600, Math.max(120, Math.round(startH + (ev.clientY - startY))));
      section.style.minHeight = `${latestH}px`;
      setResizingHeightPx(latestH);
      requestAnimationFrame(refreshBoxes);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setResizingHeightPx(null);
      postToParent({ type: "cms:section-resize-height", blockId, minHeightPx: latestH });
      refreshBoxes();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const resizeHandleStyle = (dir: ResizeDir): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: "absolute", background: "#ffffff", border: "2px solid #690e13",
      boxShadow: "0 2px 5px rgba(0,0,0,0.28)", pointerEvents: "auto",
    };
    if (dir === "n" || dir === "s") {
      return { ...base, left: "50%", transform: "translateX(-50%)", width: "22px", height: "8px", borderRadius: "999px", cursor: "ns-resize", ...(dir === "n" ? { top: "-5px" } : { bottom: "-5px" }) };
    }
    if (dir === "e" || dir === "w") {
      return { ...base, top: "50%", transform: "translateY(-50%)", width: "8px", height: "22px", borderRadius: "999px", cursor: "ew-resize", ...(dir === "e" ? { right: "-5px" } : { left: "-5px" }) };
    }
    return {
      ...base, width: "12px", height: "12px", borderRadius: "999px",
      cursor: dir === "nw" || dir === "se" ? "nwse-resize" : "nesw-resize",
      ...(dir.includes("n") ? { top: "-6px" } : { bottom: "-6px" }),
      ...(dir.includes("w") ? { left: "-6px" } : { right: "-6px" }),
    };
  };

  const sendContextAction = (action: string) => {
    if (!contextMenu) return;
    postToParent({
      type: "cms:context-action",
      action,
      blockId: contextMenu.blockId,
      elementId: contextMenu.elementId,
      slotKey: contextMenu.slotKey,
      imgKey: contextMenu.imgKey,
      iconKey: contextMenu.iconKey,
      boxKey: contextMenu.boxKey,
    });
    setContextMenu(null);
  };

  return (
    <>
      {selectedBox && selectedId && (
        <div
          data-cms-bridge-ui="true"
          style={{
            position: "fixed", top: `${selectedBox.rect.top}px`, left: `${selectedBox.rect.left}px`,
            width: `${selectedBox.rect.width}px`, height: `${selectedBox.rect.height}px`,
            pointerEvents: "none", zIndex: 9998, outline: "2px solid #690e13", outlineOffset: "-2px",
          }}
        >
          <button
            type="button"
            data-cms-bridge-ui="true"
            title="Clic para seleccionar el fondo de esta sección"
            onClick={() => {
              setActiveTarget(null);
              setContextMenu(null);
              postToParent({ type: "cms:select-slot", blockId: selectedId, slotKey: null });
            }}
            style={{
              position: "absolute", top: selectedBox.rect.top < 42 ? "8px" : "-34px", right: "10px",
              display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "999px",
              background: "#690e13", color: "#ffffff", fontSize: "12px", fontWeight: 600, border: 0, cursor: "pointer",
              fontFamily: "system-ui, -apple-system, sans-serif", boxShadow: "0 6px 18px rgba(0,0,0,0.22)", pointerEvents: "auto",
            }}
          >
            <span>Fondo · {BLOCK_LABELS[selectedBox.type] ?? selectedBox.type}</span>
          </button>

          <div
            data-cms-bridge-ui="true"
            style={{
              position: "absolute", top: "12px", left: "10px", display: "flex", flexDirection: "column", gap: "4px",
              padding: "4px", borderRadius: "12px", background: "rgba(32, 25, 21, 0.92)", color: "#ffffff",
              boxShadow: "0 6px 18px rgba(0,0,0,0.22)", pointerEvents: "auto",
            }}
          >
            {!selectedBox.isFirst && (
              <>
                <button type="button" title="Subir sección" onClick={() => postToParent({ type: "cms:block-action", action: "up", blockId: selectedId })} style={iconBtnStyle}>↑</button>
                <button type="button" title="Bajar sección" onClick={() => postToParent({ type: "cms:block-action", action: "down", blockId: selectedId })} style={iconBtnStyle}>↓</button>
                <button type="button" title="Ocultar o mostrar sección" onClick={() => postToParent({ type: "cms:block-action", action: "toggle-visibility", blockId: selectedId })} style={iconBtnStyle}>👁</button>
                <button type="button" title="Duplicar sección" onClick={() => postToParent({ type: "cms:block-action", action: "duplicate", blockId: selectedId })} style={iconBtnStyle}>⧉</button>
                <button type="button" title="Eliminar sección" onClick={() => postToParent({ type: "cms:block-action", action: "remove", blockId: selectedId })} style={{ ...iconBtnStyle, color: "#fecaca" }}>✕</button>
              </>
            )}
            <button type="button" title="Agregar sección debajo" onClick={() => postToParent({ type: "cms:block-action", action: "insert-after", blockId: selectedId })} style={{ ...iconBtnStyle, background: "#c99354", color: "#201915", fontWeight: 800 }}>+</button>
          </div>

          <div
            data-cms-bridge-ui="true"
            onPointerDown={(ev) => startSectionHeightDrag(selectedId, ev)}
            title="Arrastra arriba o abajo para cambiar la altura de la sección"
            style={{
              position: "absolute", bottom: "-7px", left: "50%", transform: "translateX(-50%)",
              width: "64px", height: "12px", borderRadius: "999px", background: "#ffffff", border: "2px solid #690e13",
              boxShadow: "0 2px 8px rgba(0,0,0,0.25)", cursor: "ns-resize", pointerEvents: "auto", display: "grid", placeItems: "center",
            }}
          >
            <span style={{ width: "24px", height: "2px", borderRadius: "999px", background: "#c99354" }} />
          </div>

          {resizingHeightPx !== null && (
            <span data-cms-bridge-ui="true" style={{ position: "absolute", bottom: "10px", left: "50%", transform: "translateX(-50%)", padding: "3px 10px", borderRadius: "999px", background: "#201915", color: "#ffffff", fontSize: "11px", fontWeight: 700 }}>
              Altura: {resizingHeightPx} px
            </span>
          )}
        </div>
      )}

      {activeTarget && targetRect && (
        <div
          data-cms-bridge-ui="true"
          style={{
            position: "fixed", top: `${targetRect.top}px`, left: `${targetRect.left}px`,
            width: `${targetRect.width}px`, height: `${targetRect.height}px`,
            pointerEvents: "none", zIndex: 9999, outline: "2px solid #c99354", outlineOffset: "2px",
          }}
        >
          <div
            data-cms-bridge-ui="true"
            style={{
              // código nuevo edizon
              position: "absolute",
              top: targetRect.top < 46 ? (targetRect.top + targetRect.height + 44 < (typeof window !== "undefined" ? window.innerHeight : 900) ? `${targetRect.height + 6}px` : "6px") : "-34px",
              left: "0",
              display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 7px",
              borderRadius: "999px", background: "#201915", color: "#ffffff", fontSize: "11px", fontWeight: 700,
              pointerEvents: "auto", boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            }}
          >
            {activeTarget.kind === "native-image" && (
              <button
                type="button"
                title="Reemplazar esta foto"
                onClick={() => postToParent({ type: "cms:request-replace-native-image", blockId: activeTarget.blockId, imgKey: activeTarget.imgKey })}
                style={{ border: 0, borderRadius: "999px", background: "#c99354", color: "#201915", padding: "2px 8px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
              >
                Reemplazar
              </button>
            )}
            {activeTarget.kind === "carousel" && (
              <button
                type="button"
                title="Abrir editor completo del carrusel"
                onClick={() => postToParent({ type: "cms:open-carousel-editor", blockId: activeTarget.blockId, target: activeTarget.carouselTarget })}
                style={{ border: 0, borderRadius: "999px", background: "#c99354", color: "#201915", padding: "2px 8px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
              >
                Editar carrusel
              </button>
            )}
            {activeTarget.kind === "native-icon" && (
              <button
                type="button"
                title="Elegir otro icono"
                onClick={() => postToParent({ type: "cms:open-icon-picker", blockId: activeTarget.blockId, iconKey: activeTarget.iconKey, label: activeTarget.label })}
                style={{ border: 0, borderRadius: "999px", background: "#c99354", color: "#201915", padding: "2px 8px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
              >
                Cambiar icono
              </button>
            )}
            <button
              type="button"
              title="Subir capa"
              onClick={() => {
                if (activeTarget.kind === "element") postToParent({ type: "cms:element-action", action: "z-up", blockId: activeTarget.blockId, elementId: activeTarget.id });
                else if (activeTarget.kind === "slot") postToParent({ type: "cms:context-action", action: "slot-z-up", blockId: activeTarget.blockId, slotKey: activeTarget.slotKey });
                else if (activeTarget.kind === "native-image") postToParent({ type: "cms:context-action", action: "img-z-up", blockId: activeTarget.blockId, imgKey: activeTarget.imgKey });
                else if (activeTarget.kind === "native-icon") postToParent({ type: "cms:context-action", action: "box-z-up", blockId: activeTarget.blockId, boxKey: activeTarget.iconKey });
                else postToParent({ type: "cms:context-action", action: "box-z-up", blockId: activeTarget.blockId, boxKey: activeTarget.kind === "carousel" ? "carousel" : activeTarget.boxKey });
              }}
              style={iconBtnStyle}
            >
              ↑
            </button>
            <button
              type="button"
              title="Bajar capa"
              onClick={() => {
                if (activeTarget.kind === "element") postToParent({ type: "cms:element-action", action: "z-down", blockId: activeTarget.blockId, elementId: activeTarget.id });
                else if (activeTarget.kind === "slot") postToParent({ type: "cms:context-action", action: "slot-z-down", blockId: activeTarget.blockId, slotKey: activeTarget.slotKey });
                else if (activeTarget.kind === "native-image") postToParent({ type: "cms:context-action", action: "img-z-down", blockId: activeTarget.blockId, imgKey: activeTarget.imgKey });
                else if (activeTarget.kind === "native-icon") postToParent({ type: "cms:context-action", action: "box-z-down", blockId: activeTarget.blockId, boxKey: activeTarget.iconKey });
                else postToParent({ type: "cms:context-action", action: "box-z-down", blockId: activeTarget.blockId, boxKey: activeTarget.kind === "carousel" ? "carousel" : activeTarget.boxKey });
              }}
              style={iconBtnStyle}
            >
              ↓
            </button>
            {activeTarget.kind === "element" && (
              <button type="button" title="Duplicar" onClick={() => postToParent({ type: "cms:element-action", action: "duplicate", blockId: activeTarget.blockId, elementId: activeTarget.id })} style={iconBtnStyle}>⧉</button>
            )}
            <button
              type="button"
              title="Quitar"
              onClick={() => {
                if (activeTarget.kind === "element") postToParent({ type: "cms:element-action", action: "remove", blockId: activeTarget.blockId, elementId: activeTarget.id });
                else if (activeTarget.kind === "slot") postToParent({ type: "cms:context-action", action: "slot-hide", blockId: activeTarget.blockId, slotKey: activeTarget.slotKey });
                else if (activeTarget.kind === "native-image") postToParent({ type: "cms:context-action", action: "img-hide", blockId: activeTarget.blockId, imgKey: activeTarget.imgKey });
                else if (activeTarget.kind === "native-icon") postToParent({ type: "cms:context-action", action: "box-hide", blockId: activeTarget.blockId, boxKey: activeTarget.iconKey });
                else postToParent({ type: "cms:context-action", action: "box-hide", blockId: activeTarget.blockId, boxKey: activeTarget.kind === "carousel" ? "carousel" : activeTarget.boxKey });
                setActiveTarget(null);
              }}
              style={{ ...iconBtnStyle, color: "#fecaca" }}
            >
              ✕
            </button>
          </div>

          {(["nw", "n", "ne", "e", "se", "s", "sw", "w"] as ResizeDir[]).map((dir) => (
            <span key={dir} data-cms-bridge-ui="true" onPointerDown={(ev) => startTargetResize(dir, ev)} style={resizeHandleStyle(dir)} />
          ))}

          <button
            type="button"
            data-cms-bridge-ui="true"
            onPointerDown={startTargetRotate}
            title="Arrastra para girar"
            style={{
              position: "absolute", bottom: "-32px", left: "50%", transform: "translateX(-50%)",
              width: "22px", height: "22px", borderRadius: "999px", border: "1.5px solid #690e13",
              background: "#ffffff", color: "#690e13", display: "grid", placeItems: "center", fontSize: "12px",
              fontWeight: 700, cursor: "grab", pointerEvents: "auto", boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
            }}
          >
            ↻
          </button>
        </div>
      )}

      {contextMenu && (
        <div
          data-cms-bridge-ui="true"
          style={{
            position: "fixed", left: `${contextMenu.x}px`, top: `${contextMenu.y}px`, width: "228px",
            borderRadius: "12px", background: "#ffffff", border: "1px solid #d9cbb8",
            boxShadow: "0 14px 36px rgba(32, 25, 21, 0.24)", padding: "6px", zIndex: 10000,
            pointerEvents: "auto", display: "grid", gap: "2px", fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: "12px", color: "#201915",
          }}
        >
          {contextMenu.targetKind === "element" && (
            <>
              <button type="button" onClick={() => sendContextAction("copy")} style={ctxMenuBtn}>Copiar elemento</button>
              <button type="button" onClick={() => sendContextAction("duplicate")} style={ctxMenuBtn}>Duplicar</button>
              <button type="button" onClick={() => sendContextAction("toggle-lock")} style={ctxMenuBtn}>Bloquear / Desbloquear</button>
              <button type="button" onClick={() => sendContextAction("link")} style={ctxMenuBtn}>Agregar o editar enlace</button>
              <div style={{ height: "1px", background: "#efe7dc", margin: "3px 0" }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px" }}>
                <button type="button" onClick={() => sendContextAction("z-front")} style={ctxMenuBtn}>Al frente</button>
                <button type="button" onClick={() => sendContextAction("z-back")} style={ctxMenuBtn}>Al fondo</button>
                <button type="button" onClick={() => sendContextAction("z-up")} style={ctxMenuBtn}>Subir capa</button>
                <button type="button" onClick={() => sendContextAction("z-down")} style={ctxMenuBtn}>Bajar capa</button>
              </div>
              {contextMenu.isImage && (
                <button type="button" onClick={() => sendContextAction("set-as-background")} style={ctxMenuBtn}>Usar como fondo de sección</button>
              )}
              <button type="button" onClick={() => sendContextAction("section-select")} style={ctxMenuBtn}>Seleccionar fondo de sección</button>
              <button type="button" onClick={() => sendContextAction("remove")} style={{ ...ctxMenuBtn, color: "#b91c1c" }}>Eliminar elemento</button>
            </>
          )}
          {contextMenu.targetKind === "slot" && (
            <>
              <button type="button" onClick={() => sendContextAction("slot-z-up")} style={ctxMenuBtn}>Subir capa (adelante)</button>
              <button type="button" onClick={() => sendContextAction("slot-z-down")} style={ctxMenuBtn}>Bajar capa (atrás)</button>
              <button type="button" onClick={() => sendContextAction("slot-reset-pos")} style={ctxMenuBtn}>Restablecer posición</button>
              <button type="button" onClick={() => sendContextAction("clear-slot-style")} style={ctxMenuBtn}>Restablecer estilo completo</button>
              <button type="button" onClick={() => sendContextAction("section-select")} style={ctxMenuBtn}>Seleccionar fondo de sección</button>
              <button type="button" onClick={() => sendContextAction("slot-hide")} style={{ ...ctxMenuBtn, color: "#b91c1c" }}>Ocultar / Quitar</button>
            </>
          )}
          {contextMenu.targetKind === "native-image" && (
            <>
              <button type="button" onClick={() => sendContextAction("img-replace")} style={{ ...ctxMenuBtn, color: "#690e13", fontWeight: 700 }}>Reemplazar foto</button>
              <button type="button" onClick={() => sendContextAction("detach-background")} style={ctxMenuBtn}>Separar como elemento libre</button>
              <button type="button" onClick={() => sendContextAction("img-z-up")} style={ctxMenuBtn}>Subir capa</button>
              <button type="button" onClick={() => sendContextAction("img-z-down")} style={ctxMenuBtn}>Detrás del texto</button>
              <button type="button" onClick={() => sendContextAction("img-reset")} style={ctxMenuBtn}>Restablecer foto y posición</button>
              <button type="button" onClick={() => sendContextAction("section-select")} style={ctxMenuBtn}>Seleccionar fondo de sección</button>
              <button type="button" onClick={() => sendContextAction("img-hide")} style={{ ...ctxMenuBtn, color: "#b91c1c" }}>Ocultar foto</button>
            </>
          )}
          {contextMenu.targetKind === "native-icon" && (
            <>
              <button type="button" onClick={() => sendContextAction("icon-change")} style={{ ...ctxMenuBtn, color: "#690e13", fontWeight: 700 }}>Cambiar por otro icono</button>
              <button type="button" onClick={() => sendContextAction("box-z-up")} style={ctxMenuBtn}>Subir capa</button>
              <button type="button" onClick={() => sendContextAction("box-z-down")} style={ctxMenuBtn}>Bajar capa</button>
              <button type="button" onClick={() => sendContextAction("icon-reset")} style={ctxMenuBtn}>Restablecer icono y posición</button>
              <button type="button" onClick={() => sendContextAction("section-select")} style={ctxMenuBtn}>Seleccionar fondo de sección</button>
              <button type="button" onClick={() => sendContextAction("box-hide")} style={{ ...ctxMenuBtn, color: "#b91c1c" }}>Ocultar icono</button>
            </>
          )}
          {(contextMenu.targetKind === "box" || contextMenu.targetKind === "carousel") && (
            <>
              {contextMenu.targetKind === "carousel" && (
                <button type="button" onClick={() => sendContextAction("carousel-edit")} style={{ ...ctxMenuBtn, color: "#690e13", fontWeight: 700 }}>Editar carrusel completo</button>
              )}
              <button type="button" onClick={() => sendContextAction("box-transparent")} style={ctxMenuBtn}>Quitar fondo (Transparente)</button>
              <button type="button" onClick={() => sendContextAction("box-front")} style={ctxMenuBtn}>Traer al frente</button>
              <button type="button" onClick={() => sendContextAction("box-back")} style={ctxMenuBtn}>Enviar al fondo</button>
              <button type="button" onClick={() => sendContextAction("box-reset")} style={ctxMenuBtn}>Restablecer caja</button>
              <button type="button" onClick={() => sendContextAction("section-select")} style={ctxMenuBtn}>Seleccionar fondo de sección</button>
              <button type="button" onClick={() => sendContextAction("box-hide")} style={{ ...ctxMenuBtn, color: "#b91c1c" }}>Ocultar</button>
            </>
          )}
          {contextMenu.targetKind === "section" && (
            <>
              <button type="button" onClick={() => sendContextAction("paste")} style={ctxMenuBtn}>Pegar elemento copiado</button>
              {contextMenu.hasSectionBgImage && (
                <button type="button" onClick={() => sendContextAction("detach-background")} style={{ ...ctxMenuBtn, color: "#690e13", fontWeight: 700 }}>Separar imagen del fondo</button>
              )}
              <button type="button" onClick={() => sendContextAction("section-duplicate")} style={ctxMenuBtn}>Duplicar sección</button>
              <button type="button" onClick={() => sendContextAction("section-insert-after")} style={ctxMenuBtn}>+ Agregar sección debajo</button>
            </>
          )}
        </div>
      )}

      {snapGuides.x && (
        <div data-cms-bridge-ui="true" style={{ position: "fixed", top: 0, bottom: 0, left: "50%", width: "1px", borderLeft: "1px dashed #c99354", pointerEvents: "none", zIndex: 9999 }} />
      )}
      {snapGuides.y && (
        <div data-cms-bridge-ui="true" style={{ position: "fixed", left: 0, right: 0, top: "50%", height: "1px", borderTop: "1px dashed #c99354", pointerEvents: "none", zIndex: 9999 }} />
      )}
      {/* código nuevo edizon */}
      {editMode && <style>{`
        .hero-photo-shade { pointer-events: none !important; }
        [data-cms-block-id] .process-mark {
          pointer-events: auto;
          user-select: text;
          cursor: text;
        }
        [data-cms-block-id] .process-mark[contenteditable="true"] {
          caret-color: #ffd16b;
        }
        [data-cms-block-id] .process-mark[contenteditable="true"]::selection {
          color: #470a10;
          background: #e9c89c;
        }
      `}</style>}
    </>
  );
}

const iconBtnStyle: React.CSSProperties = {
  border: 0, background: "rgba(255,255,255,0.14)", color: "#ffffff", borderRadius: "999px",
  width: "26px", height: "26px", display: "inline-grid", placeItems: "center", fontSize: "13px", cursor: "pointer",
};

const ctxMenuBtn: React.CSSProperties = {
  border: 0, background: "transparent", textAlign: "left", padding: "6px 8px", borderRadius: "7px",
  cursor: "pointer", color: "#201915", fontSize: "12px", fontWeight: 500,
};
