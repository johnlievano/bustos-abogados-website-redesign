/*
Por qué te di este código: aplica en el sitio web público y en la vista previa los textos personalizados, estilos de texto e iconos reemplazados guardados en cada bloque del CMS.
Qué lógica usé: recibe los mapas guardados por bloque, escucha además actualizaciones en vivo enviadas por el estudio para iconos y actualiza el DOM usando portales React seguros sin destruir eventos ni iconos originales.
Por qué este enfoque: permite editar cualquier texto o icono de las secciones originales de Bustos Abogados conservando intacto su diseño cuando no se ha modificado nada.
Qué hace paso a paso: localiza cada bloque por data-cms-block-id, aplica textos y estilos tipográficos a cada ranura t0..tN, y sustituye mediante createPortal los SVG de las ranuras i0..iN que tengan un icono personalizado.
*/
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { applyEditableText, resolveVisibleIconNode, scanBlockEditableBoxes, scanBlockEditableIcons, scanBlockEditableImages, scanBlockEditableSlots, type EditableIconSlot } from "@/lib/cms-block-edits";
// código nuevo edizon
import {
  buildTextEffectStyle,
  CMS_FONT_FAMILIES,
  renderCmsIcon,
  resolveAssetUrl,
  safeHref,
  type Asset,
  type NativeBoxOverride,
  type NativeImageOverride,
  type TextSlotStyle,
} from "@/lib/cms-typography-and-elements";

type IconPortalMount = {
  id: string;
  container: HTMLElement;
  iconName: string;
  size: number;
};

// código nuevo edizon
// Qué hace: calcula el modo de pantalla actual (escritorio, tablet o móvil) y un factor de escala proporcional.
// Para qué: adaptar automáticamente desplazamientos, tamaños y textos editados en Canva sin deformar ningún dispositivo.
// Pasos: lee window.innerWidth y clasifica en móvil (<=640), tablet (<=1023) o escritorio (>=1024).
// Cómo cambiarla: ajusta los cortes 640 y 1024 si el sitio adopta otros breakpoints CSS principales.
function getResponsiveViewportMetrics(): { mode: "desktop" | "tablet" | "mobile"; factor: number; width: number } {
  if (typeof window === "undefined") return { mode: "desktop", factor: 1, width: 1280 };
  const width = window.innerWidth || 1280;
  if (width <= 640) return { mode: "mobile", factor: Math.max(0.32, width / 1280), width };
  if (width < 1024) return { mode: "tablet", factor: Math.max(0.55, width / 1280), width };
  return { mode: "desktop", factor: 1, width };
}

// código nuevo edizon
// Qué hace: genera una regla CSS clamp() fluida para que cualquier tamaño de letra personalizado escale entre móvil y escritorio.
// Para qué: compartir una sola fórmula tipográfica responsive entre textos nativos, elementos Canva y vista previa en vivo.
// Pasos: fija un mínimo legible (mínimo 13px), proporción en vw respecto a 1280px y tope exacto elegido en escritorio.
// Cómo cambiarla: modifica 0.62 o 13 si deseas letras ligeramente más grandes o pequeñas en teléfonos.
export function responsiveFontSizeCss(px: number): string {
  const minPx = Math.max(13, Math.round(px * 0.62));
  const vw = (px / 12.8).toFixed(2);
  return `clamp(${minPx}px, ${vw}vw, ${px}px)`;
}

// código nuevo edizon
// Qué hace: adapta desplazamiento (tx, ty) y dimensiones (widthPx, heightPx) según el tamaño de pantalla actual.
// Para qué: evitar duplicar cálculos responsive entre textos, imágenes, cajas/tarjetas e iconos nativos.
// Pasos: conserva valores exactos en escritorio, escala proporcionalmente en tablet y ajusta al 100% seguro en móvil.
// Cómo cambiarla: ajusta wScale, tope de desplazamiento tablet o umbral 280px según el ancho mínimo soportado.
function computeResponsiveGeometry(opts: {
  tx?: number;
  ty?: number;
  widthPx?: number;
  heightPx?: number;
  mobileHeightCap?: number;
}): { tx: number; ty: number; widthCss: string; heightCss: string; mode: "desktop" | "tablet" | "mobile" } {
  const { mode, factor, width } = getResponsiveViewportMetrics();
  const rawTx = opts.tx ?? 0;
  const rawTy = opts.ty ?? 0;

  if (mode === "desktop") {
    return {
      mode,
      tx: rawTx,
      ty: rawTy,
      widthCss: typeof opts.widthPx === "number" ? `${opts.widthPx}px` : "",
      heightCss: typeof opts.heightPx === "number" ? `${opts.heightPx}px` : "",
    };
  }

  if (mode === "tablet") {
    const maxShift = Math.round(width * 0.12);
    const wScale = Math.max(0.75, factor);
    return {
      mode,
      tx: Math.max(-maxShift, Math.min(maxShift, Math.round(rawTx * factor))),
      ty: Math.max(-maxShift, Math.min(maxShift, Math.round(rawTy * factor))),
      widthCss: typeof opts.widthPx === "number" ? `min(100%, ${Math.round(opts.widthPx * wScale)}px)` : "",
      heightCss: typeof opts.heightPx === "number"
        ? (opts.mobileHeightCap ? `${Math.round(opts.heightPx * wScale)}px` : "auto")
        : "",
    };
  }

  return {
    mode,
    tx: 0,
    ty: 0,
    widthCss: typeof opts.widthPx === "number" ? (opts.widthPx > 280 ? "100%" : `${opts.widthPx}px`) : "",
    heightCss: typeof opts.heightPx === "number"
      ? (opts.mobileHeightCap && (!opts.widthPx || opts.widthPx <= 280) ? `${Math.min(opts.heightPx, opts.mobileHeightCap)}px` : "auto")
      : "",
  };
}

// código nuevo edizon
// Qué hace: aplica todas las propiedades visuales estilo Canva (movimiento, giro, tamaño, bordes, degradados, enlaces y visibilidad) sobre un nodo de texto o botón nativo.
// Para qué: compartir la misma lógica exacta entre el sitio público guardado y la edición en vivo desde la barra contextual.
// Pasos: arma dimensiones y desplazamientos responsive, aplica borde/fondo/tipografía/efectos y actualiza href cuando el nodo es enlace.
// Cómo cambiarla: agrega nuevas propiedades de TextSlotStyle si amplías controles tipográficos o de caja.
export function applySlotStyleToElement(el: HTMLElement, s?: TextSlotStyle | null) {
  if (!s) {
    el.style.color = "";
    el.style.backgroundColor = "";
    el.style.backgroundImage = "";
    el.style.fontSize = "";
    el.style.fontFamily = "";
    el.style.fontWeight = "";
    el.style.fontStyle = "";
    el.style.textTransform = "";
    el.style.letterSpacing = "";
    el.style.lineHeight = "";
    el.style.textDecoration = "";
    el.style.textAlign = "";
    el.style.opacity = "";
    el.style.textShadow = "";
    el.style.webkitTextStroke = "";
    el.style.transform = "";
    el.style.position = "";
    el.style.zIndex = "";
    el.style.width = "";
    el.style.maxWidth = "";
    el.style.boxSizing = "";
    el.style.height = "";
    el.style.borderRadius = "";
    el.style.border = "";
    el.style.padding = "";
    el.style.display = "";
    return;
  }

  const geo = computeResponsiveGeometry({
    tx: s.tx,
    ty: s.ty,
    widthPx: s.widthPx,
    heightPx: s.heightPx,
  });

  el.style.display = s.hidden ? "none" : "";
  el.style.color = s.color ?? "";
  if (s.bgGradientFrom && s.bgGradientTo) {
    el.style.backgroundImage = `linear-gradient(${s.bgGradientAngle ?? 135}deg, ${s.bgGradientFrom}, ${s.bgGradientTo})`;
    el.style.backgroundColor = "";
  } else {
    el.style.backgroundImage = "";
    el.style.backgroundColor = s.bgColor ?? "";
  }
  el.style.padding = typeof s.paddingPx === "number" ? `${s.paddingPx}px` : (s.bgColor || s.bgGradientFrom) ? "6px 12px" : "";
  el.style.borderRadius = typeof s.borderRadius === "number" ? `${s.borderRadius}px` : (s.bgColor || s.bgGradientFrom) ? "8px" : "";
  el.style.border = s.borderWidth && s.borderWidth > 0 ? `${s.borderWidth}px ${s.borderStyle ?? "solid"} ${s.borderColor || "#c99354"}` : "";
  el.style.fontSize = s.fontSize ? responsiveFontSizeCss(s.fontSize) : "";
  el.style.fontFamily = s.fontFamily && Object.hasOwn(CMS_FONT_FAMILIES, s.fontFamily) ? CMS_FONT_FAMILIES[s.fontFamily] : "";
  el.style.fontWeight = s.fontWeight ?? "";
  el.style.fontStyle = s.fontStyle ?? "";
  el.style.textTransform = s.textTransform ?? "";
  el.style.letterSpacing = typeof s.letterSpacing === "number" ? `${s.letterSpacing}px` : "";
  el.style.lineHeight = typeof s.lineHeight === "number" ? String(s.lineHeight) : "";
  el.style.textDecoration = s.textDecoration ?? "";
  el.style.textAlign = s.align ?? "";
  el.style.opacity = typeof s.opacity === "number" ? String(Math.min(1, Math.max(0, s.opacity / 100))) : "";
  el.style.width = geo.widthCss;
  el.style.maxWidth = geo.widthCss || geo.mode !== "desktop" ? "100%" : "";
  el.style.boxSizing = geo.widthCss ? "border-box" : "";
  el.style.height = geo.heightCss;

  const tx = geo.tx;
  const ty = geo.ty;
  const rot = geo.mode === "mobile" ? 0 : (s.rotation ?? 0);
  if (tx !== 0 || ty !== 0 || rot !== 0 || typeof s.zIndex === "number") {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
  } else {
    el.style.position = "";
  }
  // código nuevo edizon: asegura que elementos inline con transform o tamaño personalizado usen inline-block para verse movidos
  if (!s.hidden && (tx !== 0 || ty !== 0 || rot !== 0 || Boolean(geo.widthCss) || Boolean(geo.heightCss && geo.heightCss !== "auto"))) {
    if (getComputedStyle(el).display === "inline") {
      el.style.display = "inline-block";
    }
  }
  if (typeof s.zIndex === "number") {
    el.style.zIndex = String(s.zIndex);
  } else if (tx !== 0 || ty !== 0) {
    el.style.zIndex = "10";
  } else {
    el.style.zIndex = "";
  }
  el.style.transform = (tx !== 0 || ty !== 0 || rot !== 0)
    ? `translate(${tx}px, ${ty}px)${rot !== 0 ? ` rotate(${rot}deg)` : ""}`
    : "";

  const eff = buildTextEffectStyle(s.textEffect, s.textEffectColor);
  el.style.textShadow = typeof eff.textShadow === "string" ? eff.textShadow : "";
  el.style.webkitTextStroke = typeof eff.WebkitTextStroke === "string" ? eff.WebkitTextStroke : "";
  if (s.animation && s.animation !== "none") {
    el.classList.add(`cms-anim-${s.animation}`);
  }
  if (s.href && el.tagName.toLowerCase() === "a") {
    const cleanUrl = safeHref(s.href);
    if (cleanUrl) (el as HTMLAnchorElement).setAttribute("href", cleanUrl);
  }
  if (typeof s.openInNewTab === "boolean" && el.tagName.toLowerCase() === "a") {
    if (s.openInNewTab) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  }
}

// código nuevo edizon
// Qué hace: aplica reemplazo de imagen, posición, tamaño, giro, encuadre, borde y visibilidad sobre un contenedor nativo [data-cms-img-slot].
// Para qué: que cualquier fotografía original de la landing o del blog pueda moverse, redimensionarse o cambiarse de foto como en Canva.
// Pasos: si existe una nueva URL desactiva <source> hermanos de <picture>, actualiza img.src y aplica estilos al contenedor e imagen.
// Cómo cambiarla: agrega filtros o máscaras visuales sobre img dentro de esta función.
export function applyImageOverrideToSlot(
  container: HTMLElement,
  img: HTMLImageElement,
  ov?: NativeImageOverride | null,
  overrideUrl?: string,
) {
  // código nuevo edizon: guarda la URL original antes de reemplazar para poder restaurarla con Ctrl+Z
  if (img.dataset.cmsOrigSrc === undefined) {
    img.dataset.cmsOrigSrc = img.currentSrc || img.getAttribute("src") || "";
  }
  if (!ov) {
    container.style.display = "";
    container.style.transform = "";
    container.style.position = "";
    container.style.width = "";
    container.style.maxWidth = "";
    container.style.boxSizing = "";
    container.style.height = "";
    container.style.zIndex = "";
    container.style.borderRadius = "";
    container.style.border = "";
    container.style.opacity = "";
    img.style.objectFit = "";
    img.style.objectPosition = "";
    img.style.transform = "";
    if (img.dataset.cmsOrigSrc && img.getAttribute("src") !== img.dataset.cmsOrigSrc) {
      img.src = img.dataset.cmsOrigSrc;
    }
    return;
  }

  container.style.display = ov.hidden ? "none" : "";
  if (overrideUrl) {
    const pic = img.closest("picture");
    if (pic) {
      pic.querySelectorAll("source").forEach((srcNode) => srcNode.removeAttribute("srcset"));
    }
    img.removeAttribute("srcset");
    img.src = overrideUrl;
  } else if (img.dataset.cmsOrigSrc && img.getAttribute("src") !== img.dataset.cmsOrigSrc) {
    img.src = img.dataset.cmsOrigSrc;
  }

  // código nuevo edizon: adapta posición y tamaño de la imagen al ancho de escritorio, tablet o móvil
  const geo = computeResponsiveGeometry({
    tx: ov.tx,
    ty: ov.ty,
    widthPx: ov.widthPx,
    heightPx: ov.heightPx,
    mobileHeightCap: 360,
  });
  const tx = geo.tx;
  const ty = geo.ty;
  const rot = geo.mode === "mobile" ? 0 : (ov.rotation ?? 0);
  if (tx !== 0 || ty !== 0 || rot !== 0 || typeof ov.zIndex === "number") {
    container.style.position = "relative";
  } else {
    container.style.position = "";
  }
  if (typeof ov.zIndex === "number") container.style.zIndex = String(ov.zIndex);
  else container.style.zIndex = "";
  container.style.transform = (tx !== 0 || ty !== 0 || rot !== 0)
    ? `translate(${tx}px, ${ty}px)${rot !== 0 ? ` rotate(${rot}deg)` : ""}`
    : "";
  container.style.width = geo.widthCss;
  container.style.maxWidth = "100%";
  container.style.boxSizing = "border-box";
  container.style.height = geo.heightCss;
  container.style.borderRadius = typeof ov.borderRadius === "number" ? `${ov.borderRadius}px` : "";
  container.style.overflow = typeof ov.borderRadius === "number" && ov.borderRadius > 0 ? "hidden" : "";
  container.style.border = ov.borderWidth && ov.borderWidth > 0 ? `${ov.borderWidth}px ${ov.borderStyle ?? "solid"} ${ov.borderColor || "#c99354"}` : "";
  container.style.opacity = typeof ov.opacity === "number" ? String(Math.min(1, Math.max(0, ov.opacity / 100))) : "";

  if (ov.objectFit) img.style.objectFit = ov.objectFit;
  if (ov.objectPosition) img.style.objectPosition = ov.objectPosition;
  if (typeof ov.imageZoom === "number" && ov.imageZoom > 100) {
    img.style.transform = `scale(${ov.imageZoom / 100})`;
  } else {
    img.style.transform = "";
  }
}

// código nuevo edizon
// Qué hace: aplica estilos estilo Canva (fondo sólido/degradado/transparente, borde, tamaño, posición, giro, capa y ocultado) sobre paneles, tarjetas o el carrusel.
// Para qué: compartir la misma lógica entre el render público guardado y la vista previa en vivo al editar la parte vinotinto, tarjetas o carruseles.
// Pasos: si ov es nulo limpia propiedades inline; si existe, aplica !important en fondos para superar reglas CSS fijas como .hero-copy y actualiza transform/zIndex.
// Cómo cambiarla: añade nuevas propiedades de NativeBoxOverride aquí si se amplía el modelo en backend.
export function applyBoxOverrideToElement(el: HTMLElement, ov?: NativeBoxOverride | null) {
  if (!ov) {
    el.style.removeProperty("background");
    el.style.removeProperty("background-color");
    el.style.removeProperty("background-image");
    el.style.border = "";
    el.style.borderRadius = "";
    el.style.padding = "";
    el.style.opacity = "";
    el.style.width = "";
    el.style.maxWidth = "";
    el.style.boxSizing = "";
    el.style.height = "";
    el.style.transform = "";
    el.style.position = "";
    el.style.zIndex = "";
    el.style.display = "";
    delete el.dataset.cmsHasBoxBg;
    return;
  }

  const geo = computeResponsiveGeometry({
    tx: ov.tx,
    ty: ov.ty,
    widthPx: ov.widthPx,
    heightPx: ov.heightPx,
  });

  if (ov.hidden) {
    el.style.display = "none";
  } else {
    const rot = geo.mode === "mobile" ? 0 : (ov.rotation ?? 0);
    el.style.display = "";
    if ((geo.tx !== 0 || geo.ty !== 0 || rot !== 0 || Boolean(geo.widthCss) || Boolean(geo.heightCss && geo.heightCss !== "auto")) && getComputedStyle(el).display === "inline") {
      el.style.display = "inline-block";
    }
  }

  if (ov.transparentBg) {
    el.style.setProperty("background", "transparent", "important");
    el.style.setProperty("background-image", "none", "important");
    el.dataset.cmsHasBoxBg = "true";
  } else if (ov.bgGradientFrom && ov.bgGradientTo) {
    el.style.setProperty("background-image", `linear-gradient(${ov.bgGradientAngle ?? 135}deg, ${ov.bgGradientFrom}, ${ov.bgGradientTo})`, "important");
    el.style.removeProperty("background-color");
    el.dataset.cmsHasBoxBg = "true";
  } else if (ov.bgColor) {
    el.style.setProperty("background", ov.bgColor, "important");
    el.style.setProperty("background-image", "none", "important");
    el.dataset.cmsHasBoxBg = "true";
  } else {
    el.style.removeProperty("background");
    el.style.removeProperty("background-color");
    el.style.removeProperty("background-image");
    delete el.dataset.cmsHasBoxBg;
  }

  el.style.border = ov.borderWidth && ov.borderWidth > 0 && ov.borderStyle !== "none"
    ? `${ov.borderWidth}px ${ov.borderStyle ?? "solid"} ${ov.borderColor || "#c99354"}`
    : ov.borderStyle === "none" ? "0 none" : "";
  el.style.borderRadius = typeof ov.borderRadius === "number" ? `${ov.borderRadius}px` : "";
  el.style.padding = typeof ov.paddingPx === "number" ? `${ov.paddingPx}px` : "";
  el.style.opacity = typeof ov.opacity === "number" ? String(Math.min(1, Math.max(0, ov.opacity / 100))) : "";
  el.style.width = geo.widthCss;
  el.style.maxWidth = geo.widthCss || geo.mode !== "desktop" ? "100%" : "";
  el.style.boxSizing = geo.widthCss ? "border-box" : "";
  el.style.height = geo.heightCss;

  const tx = geo.tx;
  const ty = geo.ty;
  const rot = geo.mode === "mobile" ? 0 : (ov.rotation ?? 0);
  if (tx !== 0 || ty !== 0 || rot !== 0 || typeof ov.zIndex === "number") {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
  } else {
    el.style.position = "";
  }
  el.style.zIndex = typeof ov.zIndex === "number" ? String(ov.zIndex) : "";
  el.style.transform = (tx !== 0 || ty !== 0 || rot !== 0)
    ? `translate(${tx}px, ${ty}px)${rot !== 0 ? ` rotate(${rot}deg)` : ""}`
    : "";
}

// código nuevo edizon
// Qué hace: aplica color, tamaño, fondo/borde, posición, rotación y capa sobre un icono nativo o su portal reemplazado.
// Para qué: que cualquier icono original de la página pueda editarse y moverse libremente igual que un elemento Canva.
// Pasos: ubica el nodo visible (portal o SVG), aplica estilos CSS y escala al 100% el SVG interno si se redimensiona el contenedor.
// Cómo cambiarla: añade nuevas propiedades visuales sobre target en este helper.
export function applyIconBoxOverride(slot: EditableIconSlot, ov?: NativeBoxOverride | null) {
  const mount = slot.svg.parentElement?.querySelector<HTMLElement>(`[data-cms-icon-portal="${slot.key}"]`) ?? null;
  const target = resolveVisibleIconNode(slot);
  const innerSvg = mount?.querySelector<SVGSVGElement>("svg") ?? null;

  if (!ov) {
    target.style.color = "";
    target.style.width = "";
    target.style.height = "";
    target.style.removeProperty("background");
    target.style.removeProperty("background-color");
    target.style.removeProperty("background-image");
    target.style.border = "";
    target.style.borderRadius = "";
    target.style.padding = "";
    target.style.opacity = "";
    target.style.transform = "";
    target.style.position = "";
    target.style.zIndex = "";
    target.style.display = mount ? "inline-flex" : "";
    if (innerSvg) {
      innerSvg.style.width = "";
      innerSvg.style.height = "";
    }
    return;
  }

  target.style.display = ov.hidden ? "none" : (mount ? "inline-flex" : "inline-block");
  target.style.color = ov.color ?? "";
  if (ov.bgGradientFrom && ov.bgGradientTo) {
    target.style.setProperty("background-image", `linear-gradient(${ov.bgGradientAngle ?? 135}deg, ${ov.bgGradientFrom}, ${ov.bgGradientTo})`, "important");
    target.style.removeProperty("background-color");
  } else if (ov.bgColor) {
    target.style.setProperty("background", ov.bgColor, "important");
    target.style.removeProperty("background-image");
  } else {
    target.style.removeProperty("background");
    target.style.removeProperty("background-color");
    target.style.removeProperty("background-image");
  }
  target.style.border = ov.borderWidth && ov.borderWidth > 0 && ov.borderStyle !== "none"
    ? `${ov.borderWidth}px ${ov.borderStyle ?? "solid"} ${ov.borderColor || "#c99354"}`
    : "";
  target.style.borderRadius = typeof ov.borderRadius === "number" ? `${ov.borderRadius}px` : "";
  target.style.padding = typeof ov.paddingPx === "number" ? `${ov.paddingPx}px` : "";
  target.style.opacity = typeof ov.opacity === "number" ? String(Math.min(1, Math.max(0, ov.opacity / 100))) : "";
  const geo = computeResponsiveGeometry({
    tx: ov.tx,
    ty: ov.ty,
    widthPx: ov.widthPx,
    heightPx: ov.heightPx,
    mobileHeightCap: 120,
  });

  target.style.width = geo.widthCss;
  target.style.maxWidth = "100%";
  target.style.height = geo.heightCss;
  if (innerSvg) {
    innerSvg.style.width = geo.widthCss ? "100%" : "";
    innerSvg.style.height = geo.heightCss ? "100%" : "";
  }

  const tx = geo.tx;
  const ty = geo.ty;
  const rot = geo.mode === "mobile" ? 0 : (ov.rotation ?? 0);
  if (tx !== 0 || ty !== 0 || rot !== 0 || typeof ov.zIndex === "number") {
    if (getComputedStyle(target).position === "static") target.style.position = "relative";
  } else {
    target.style.position = "";
  }
  target.style.zIndex = typeof ov.zIndex === "number" ? String(ov.zIndex) : (tx !== 0 || ty !== 0 ? "10" : "");
  target.style.transform = (tx !== 0 || ty !== 0 || rot !== 0)
    ? `translate(${tx}px, ${ty}px)${rot !== 0 ? ` rotate(${rot}deg)` : ""}`
    : "";
}

// Qué hace: aplica textos editados, estilos individuales, imágenes reemplazadas, paneles/tarjetas e iconos personalizados sobre el DOM de cada sección.
// Para qué: mantener sincronizados tanto el sitio público guardado como la vista previa en vivo en cualquier sección Bustos o artículo.
// Pasos: recorre cada bloque por data-cms-block-id y aplica edits, textStyles, imageOverrides, boxOverrides y portales de iconos.
// Cómo cambiarla: agrega soporte de nuevos overrides por ranura aquí sin modificar las plantillas base.
export function CmsBlockEditsApplier({
  editsByBlock,
  textStylesByBlock = {},
  iconOverridesByBlock = {},
  imageOverridesByBlock = {},
  boxOverridesByBlock = {},
  mediaAssets = {},
}: {
  editsByBlock: Record<string, Record<string, string>>;
  textStylesByBlock?: Record<string, Record<string, TextSlotStyle>>;
  iconOverridesByBlock?: Record<string, Record<string, string>>;
  imageOverridesByBlock?: Record<string, Record<string, NativeImageOverride>>;
  boxOverridesByBlock?: Record<string, Record<string, NativeBoxOverride>>;
  mediaAssets?: Record<string, Asset>;
}) {
  const [liveIcons, setLiveIcons] = useState<Record<string, Record<string, string>>>({});
  const [portals, setPortals] = useState<IconPortalMount[]>([]);
  // código nuevo edizon: recalcula estilos y desplazamientos responsive cuando cambia el tamaño del navegador o dispositivo
  const [viewportTick, setViewportTick] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setViewportTick((t) => t + 1));
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    function onLiveIcon(event: Event) {
      const detail = (event as CustomEvent<{ blockId?: string; key?: string; icon?: string }>).detail;
      if (!detail?.blockId || !detail?.key) return;
      setLiveIcons((prev) => {
        const blockIcons = { ...(prev[detail.blockId!] ?? {}) };
        if (detail.icon) blockIcons[detail.key!] = detail.icon;
        else delete blockIcons[detail.key!];
        return { ...prev, [detail.blockId!]: blockIcons };
      });
    }
    window.addEventListener("cms-live-icon-override", onLiveIcon);
    return () => window.removeEventListener("cms-live-icon-override", onLiveIcon);
  }, []);

  useEffect(() => {
    const blockIds = new Set([
      ...Object.keys(editsByBlock),
      ...Object.keys(textStylesByBlock),
      ...Object.keys(imageOverridesByBlock),
      ...Object.keys(boxOverridesByBlock),
    ]);
    for (const blockId of blockIds) {
      const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
        .find((node) => node.dataset.cmsBlockId === blockId);
      if (!section) continue;
      const slots = scanBlockEditableSlots(section);
      const edits = editsByBlock[blockId] ?? {};
      const styles = textStylesByBlock[blockId] ?? {};
      for (const slot of slots) {
        const nextValue = edits[slot.key];
        if (typeof nextValue === "string" && nextValue.trim()) {
          applyEditableText(slot.el, nextValue);
        }
        if (styles[slot.key]) {
          applySlotStyleToElement(slot.el, styles[slot.key]);
        }
      }

      const imgSlots = scanBlockEditableImages(section);
      const imgOverrides = imageOverridesByBlock[blockId] ?? {};
      for (const imgSlot of imgSlots) {
        const ov = imgOverrides[imgSlot.key];
        if (ov) {
          const asset = mediaAssets[`block:${blockId}:imageOverrides.${imgSlot.key}.imageId`];
          applyImageOverrideToSlot(imgSlot.container, imgSlot.img, ov, resolveAssetUrl(asset));
        }
      }

      // código nuevo edizon: aplica transformaciones y colores personalizados a cajas nativas (ej. .hero-copy) y al carrusel del Hero
      const boxSlots = scanBlockEditableBoxes(section);
      const boxOverrides = boxOverridesByBlock[blockId] ?? {};
      for (const boxSlot of boxSlots) {
        const ov = boxOverrides[boxSlot.key];
        if (ov) applyBoxOverrideToElement(boxSlot.el, ov);
      }
      if (boxOverrides.carousel) {
        const heroCarouselNode = section.querySelector<HTMLElement>("[data-cms-carousel-target='hero']");
        if (heroCarouselNode) applyBoxOverrideToElement(heroCarouselNode, boxOverrides.carousel);
      }
      // código nuevo edizon: aplica estilos/posición guardados en boxOverrides sobre iconos i0..i49
      const iconSlots = scanBlockEditableIcons(section);
      for (const icSlot of iconSlots) {
        const ov = boxOverrides[icSlot.key];
        if (ov) applyIconBoxOverride(icSlot, ov);
      }
    }
  }, [editsByBlock, textStylesByBlock, imageOverridesByBlock, boxOverridesByBlock, mediaAssets, viewportTick]);

  useEffect(() => {
    const mergedByBlock: Record<string, Record<string, string>> = {};
    for (const bId of new Set([...Object.keys(iconOverridesByBlock), ...Object.keys(liveIcons)])) {
      mergedByBlock[bId] = { ...(iconOverridesByBlock[bId] ?? {}), ...(liveIcons[bId] ?? {}) };
    }

    const nextPortals: IconPortalMount[] = [];
    for (const [blockId, overrides] of Object.entries(mergedByBlock)) {
      const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
        .find((node) => node.dataset.cmsBlockId === blockId);
      if (!section) continue;
      const iconSlots = scanBlockEditableIcons(section);
      for (const slot of iconSlots) {
        const iconName = overrides[slot.key];
        const portalId = `${blockId}:${slot.key}`;
        let mount = slot.svg.parentElement?.querySelector<HTMLElement>(`[data-cms-icon-portal="${slot.key}"]`) ?? null;

        if (iconName) {
          slot.svg.style.display = "none";
          if (!mount && slot.svg.parentElement) {
            mount = document.createElement("span");
            mount.dataset.cmsIconPortal = slot.key;
            mount.className = "cms-icon-slot-portal";
            mount.style.display = "inline-flex";
            mount.style.alignItems = "center";
            mount.style.justifyContent = "center";
            slot.svg.insertAdjacentElement("afterend", mount);
          }
          if (mount) {
            nextPortals.push({ id: portalId, container: mount, iconName, size: slot.size });
          }
        } else {
          slot.svg.style.display = "";
          if (mount) mount.remove();
        }
      }
    }
    setPortals(nextPortals);
  }, [iconOverridesByBlock, liveIcons]);

  // código nuevo edizon: reaplica estilos/tamaño a portales recién montados tras cambiar de icono
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      for (const [blockId, boxOverrides] of Object.entries(boxOverridesByBlock)) {
        const section = Array.from(document.querySelectorAll<HTMLElement>("[data-cms-block-id]"))
          .find((node) => node.dataset.cmsBlockId === blockId);
        if (!section) continue;
        const iconSlots = scanBlockEditableIcons(section);
        for (const icSlot of iconSlots) {
          const ov = boxOverrides[icSlot.key];
          if (ov) applyIconBoxOverride(icSlot, ov);
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, [portals, boxOverridesByBlock, viewportTick]);

  return (
    <>
      {portals.map((entry) =>
        createPortal(renderCmsIcon(entry.iconName, entry.size), entry.container, entry.id),
      )}
    </>
  );
}
