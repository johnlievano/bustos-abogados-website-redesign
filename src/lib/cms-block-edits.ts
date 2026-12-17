/*
Por qué te di este código: detecta y actualiza cada texto visible dentro de cualquier sección de la landing (títulos, bajadas, botones, listas, tarjetas, testimonios y pie de fotos) sin romper iconos ni estilos originales.
Qué lógica usé: recorre los elementos semánticos visibles dentro de un bloque con data-cms-block-id, descarta contenedores que envuelven otros elementos y asigna claves estables t0..tN en el mismo orden tanto en el sitio público como en la vista previa.
Por qué este enfoque: permite editar absolutamente todos los textos de todas las secciones de la página original conservando intactos su diseño, animaciones e iconos vectoriales.
Qué hace paso a paso: localiza nodos editables en el DOM, lee su texto limpio ignorando iconos decorativos, aplica reemplazos de texto directamente en el nodo correspondiente y genera etiquetas claras para el panel editor.
*/

export type EditableSlot = {
  key: string;
  label: string;
  text: string;
  isButtonOrLink: boolean;
  href?: string;
  el: HTMLElement;
};

const EDITABLE_SELECTOR = [
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "li",
  "a",
  "button",
  ".button",
  "figcaption",
  "blockquote",
  "label",
  ".eyebrow",
  ".card-link",
  ".article-read",
  ".hero-service-item",
  ".hero-services-eyebrow",
  ".experience-number",
  ".firm-directory-copy strong",
  ".firm-directory-copy > span",
  ".testimonial-person strong",
  ".testimonial-person span",
  ".hero-photo-caption span",
  ".hero-photo-caption strong",
  ".hero-photo-caption small",
  ".process-strip span",
  ".profile-copy > span",
].join(", ");

// código nuevo edizon
// Qué hace: extrae el texto visible limpio de un elemento ignorando iconos ocultos o líneas decorativas.
// Para qué: mostrar el valor exacto en los campos del panel lateral y comparar cambios sin espacios sobrantes ni perder el nodo al vaciarlo.
// Pasos: si solo hay hijos decorativos (svg/.eyebrow-line sin palabras), lee los nodos de texto directos (aunque estén vacíos); si no, normaliza textContent.
// Cómo cambiarla: ajusta la normalización de espacios si necesitas conservar saltos de línea explícitos.
export function readEditableText(el: HTMLElement): string {
  const allDirectText = Array.from(el.childNodes).filter(
    (node): node is Text => node.nodeType === Node.TEXT_NODE,
  );
  const directTextNodes = allDirectText.filter((node) => Boolean(node.textContent?.trim()));
  if (el.children.length > 0 && el.tagName !== "H1") {
    const childHasWords = Array.from(el.children).some((child) =>
      child.tagName.toLowerCase() !== "svg" && Boolean(child.textContent?.trim()),
    );
    if (!childHasWords) {
      if (directTextNodes.length >= 1) {
        return directTextNodes.map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
      }
      return allDirectText.map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
    }
  }
  return (el.textContent ?? "").replace(/\s+/g, " ").trim();
}

// código nuevo edizon
// Qué hace: escribe un nuevo texto dentro de un elemento sin borrar sus iconos, marcas decorativas ni nodos vacíos.
// Para qué: actualizar enlaces con flechas, principios con icono o antetítulos al vaciar y volver a escribir sin desplazar otros campos.
// Pasos: reutiliza el nodo de texto directo existente (o crea uno nuevo si hace falta) cuando los hijos son decorativos, o asigna textContent directamente.
// Cómo cambiarla: agrega reglas específicas si algún componente futuro combina múltiples nodos de texto.
export function applyEditableText(el: HTMLElement, value: string): void {
  const allDirectText = Array.from(el.childNodes).filter(
    (node): node is Text => node.nodeType === Node.TEXT_NODE,
  );
  const targetTextNode =
    allDirectText.find((node) => Boolean(node.textContent?.trim())) ?? allDirectText[0];

  if (el.children.length > 0 && el.tagName !== "H1") {
    const childHasWords = Array.from(el.children).some((child) =>
      child.tagName.toLowerCase() !== "svg" && Boolean(child.textContent?.trim()),
    );
    if (!childHasWords) {
      if (targetTextNode) {
        const prev = targetTextNode.textContent ?? "";
        const leadSpace = value && /^\s/.test(prev) ? " " : "";
        const trailSpace = value && /\s$/.test(prev) ? " " : "";
        targetTextNode.textContent = `${leadSpace}${value}${trailSpace}`;
        return;
      }
      const created = el.ownerDocument.createTextNode(value);
      el.insertBefore(created, el.firstChild);
      return;
    }
  }
  el.textContent = value;
}

// Qué hace: asigna una etiqueta descriptiva en español a cada elemento editable detectado.
// Para qué: que quien edita sepa exactamente si está cambiando un título, párrafo, enlace o pie de foto.
// Pasos: inspecciona la clase CSS o etiqueta HTML del elemento y devuelve el nombre correspondiente.
// Cómo cambiarla: añade casos nuevos si incorporas nuevas secciones o clases en la landing.
function labelForElement(el: HTMLElement): string {
  if (el.classList.contains("process-mark")) return "Texto de fondo";
  if (el.classList.contains("eyebrow")) return "Antetítulo";
  const tag = el.tagName.toLowerCase();
  if (tag === "h1") return "Título principal";
  if (tag === "h2") return "Título";
  if (tag === "h3" || tag === "h4") return "Subtítulo";
  if (tag === "a" || el.classList.contains("card-link") || el.classList.contains("article-read")) return "Botón / Enlace";
  if (tag === "figcaption") return "Pie de foto";
  if (tag === "li") return "Elemento de lista";
  if (tag === "p") return "Párrafo / Descripción";
  if (el.closest(".hero-photo-caption")) return "Leyenda de foto";
  if (el.closest(".testimonial-person")) return "Dato de cliente";
  if (el.closest(".firm-directory-copy")) return "Sello / Directorio";
  return "Texto";
}

// código nuevo edizon
// Qué hace: determina si una etiqueta corresponde a un botón o enlace interactivo dentro de la landing.
// Para qué: mostrar el editor de enlace en la barra superior cuando el usuario selecciona cualquier botón o link.
// Pasos: inspecciona etiqueta HTML y clases CSS características de botones.
// Cómo cambiarla: agrega nuevas clases de botón si se crean variantes adicionales.
function isLinkOrButtonNode(el: HTMLElement): boolean {
  const tag = el.tagName.toLowerCase();
  return tag === "a" || tag === "button" || el.classList.contains("button") || el.classList.contains("hero-secondary") || el.classList.contains("card-link");
}

// código nuevo edizon
// Qué hace: escanea una sección de la landing y devuelve la lista con claves estables t0..tN de todos los textos y botones editables.
// Para qué: poder seleccionar, mover, redimensionar, rotar y cambiar enlaces/estilos de cualquier texto o botón nativo sin que salten las claves.
// Pasos: reutiliza los nodos ya etiquetados con data-cms-slot-key o detecta nodos hoja editables excluyendo controles del editor.
// Cómo cambiarla: modifica EDITABLE_SELECTOR o los selectores excluidos para incluir u omitir controles internos.
export function scanBlockEditableSlots(section: HTMLElement): EditableSlot[] {
  const locked = Array.from(section.querySelectorAll<HTMLElement>("[data-cms-slot-key]"))
    .filter((el) => !el.closest('[data-cms-bridge-ui="true"]'))
    .sort((a, b) => Number((a.dataset.cmsSlotKey ?? "t0").slice(1)) - Number((b.dataset.cmsSlotKey ?? "t0").slice(1)));

  if (locked.length > 0) {
    return locked.slice(0, 80).map((el, index) => {
      const currentText = readEditableText(el);
      if (el.dataset.cmsOrigText === undefined) el.dataset.cmsOrigText = currentText;
      return {
        key: el.dataset.cmsSlotKey || `t${index}`,
        label: labelForElement(el),
        text: currentText,
        isButtonOrLink: isLinkOrButtonNode(el),
        href: el.getAttribute("href") ?? undefined,
        el,
      };
    });
  }

  const raw = Array.from(section.querySelectorAll<HTMLElement>(EDITABLE_SELECTOR)).filter((el) => {
    if (el.closest('[data-cms-bridge-ui="true"], .cms-element-item, .hero-service-nav, .cms-carousel-arrow, .cms-carousel-dot, form')) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    if (!readEditableText(el)) return false;
    return true;
  });

  const leaves = raw.filter((el) => !raw.some((other) => other !== el && el.contains(other)));

  // Append the background text to preserve the keys of existing saved edits.
  const background = section.querySelector<HTMLElement>(".process-mark");
  if (background) leaves.push(background);

  return leaves.slice(0, 80).map((el, index) => {
    const key = `t${index}`;
    const currentText = readEditableText(el);
    el.dataset.cmsSlotKey = key;
    if (el.dataset.cmsOrigText === undefined) el.dataset.cmsOrigText = currentText;
    return {
      key,
      label: labelForElement(el),
      text: currentText,
      isButtonOrLink: isLinkOrButtonNode(el),
      href: el.getAttribute("href") ?? undefined,
      el,
    };
  });
}

// código nuevo edizon
export type EditableImageSlot = {
  key: string;
  label: string;
  container: HTMLElement;
  img: HTMLImageElement;
};

// código nuevo edizon
// Qué hace: detecta todas las fotografías e imágenes nativas dentro de una sección para permitir tocarlas, moverlas y reemplazarlas.
// Para qué: resolver que fotos con velos encima (como .hero-photo-shade en la portada) o portadas de artículos sean 100% editables como en Canva.
// Pasos: busca nodos marcados o imágenes visibles fuera de capas Canva, ubica su contenedor visual y fija data-cms-img-slot="m0..mN".
// Cómo cambiarla: agrega nuevos selectores contenedores si sumas secciones con envoltorios propios de imagen.
export function scanBlockEditableImages(section: HTMLElement): EditableImageSlot[] {
  const locked = Array.from(section.querySelectorAll<HTMLElement>("[data-cms-img-slot]"))
    .filter((el) => !el.closest('[data-cms-bridge-ui="true"], .cms-element-item'))
    .sort((a, b) => Number((a.dataset.cmsImgSlot ?? "m0").slice(1)) - Number((b.dataset.cmsImgSlot ?? "m0").slice(1)));

  if (locked.length > 0) {
    return locked.flatMap((container, idx) => {
      const img = container.querySelector<HTMLImageElement>("img");
      if (!img) return [];
      return [{ key: container.dataset.cmsImgSlot || `m${idx}`, label: `Imagen ${idx + 1}`, container, img }];
    });
  }

  const seenContainers = new Set<HTMLElement>();
  const imgs = Array.from(section.querySelectorAll<HTMLImageElement>("img")).filter((img) => {
    if (img.closest('[data-cms-bridge-ui="true"], .cms-element-item')) return false;
    return true;
  });

  const results: EditableImageSlot[] = [];
  imgs.forEach((img) => {
    // código nuevo edizon: incluye contenedores separados de foto (.reach-graphic-media), equipo, artículo y hero dividido
    const container =
      img.closest<HTMLElement>(".hero-photo, .reach-graphic-media, .cms-article-cover-wrap, .cms-article-figure, .profile-photo, .video-thumb, .card-media, .firm-card-media, .team-image, .article-art, .cms-hero-media-col")
      ?? (img.parentElement?.tagName.toLowerCase() === "picture" ? img.parentElement.parentElement : img.parentElement)
      ?? img;
    if (!container || seenContainers.has(container)) return;
    seenContainers.add(container);
    const key = `m${results.length}`;
    container.dataset.cmsImgSlot = key;
    results.push({ key, label: `Imagen ${results.length + 1}`, container, img });
  });
  return results.slice(0, 30);
}

// código nuevo edizon
export type EditableIconSlot = {
  key: string;
  label: string;
  size: number;
  svg: SVGSVGElement;
};

// código nuevo edizon
// Qué hace: detecta los iconos vectoriales visibles dentro de una sección para permitir cambiarlos desde el CMS.
// Para qué: que cualquier icono nativo (pilares, flechas de botones, iconos de tarjetas o listas) se pueda reemplazar visualmente.
// Pasos: reutiliza los SVG ya etiquetados con data-cms-icon-slot o escanea los SVG reales ignorando los controles de edición.
// Cómo cambiarla: ajusta los selectores excluidos si agregas gráficos SVG complejos que no deban tratarse como iconos.
export function scanBlockEditableIcons(section: HTMLElement): EditableIconSlot[] {
  const locked = Array.from(section.querySelectorAll<SVGSVGElement>("svg[data-cms-icon-slot]"))
    .filter((svg) => !svg.closest('[data-cms-bridge-ui="true"], .cms-icon-slot-portal'))
    .sort((a, b) => Number((a.dataset.cmsIconSlot ?? "i0").slice(1)) - Number((b.dataset.cmsIconSlot ?? "i0").slice(1)));

  const list = locked.length > 0
    ? locked
    : Array.from(section.querySelectorAll<SVGSVGElement>("svg")).filter((svg) => {
        if (svg.closest('[data-cms-bridge-ui="true"], .hero-services, .cms-element-item, .cms-icon-slot-portal, form')) {
          return false;
        }
        const rect = svg.getBoundingClientRect();
        if (rect.width > 96 || rect.height > 96) return false;
        return true;
      });

  return list.slice(0, 50).map((svg, index) => {
    const key = svg.dataset.cmsIconSlot || `i${index}`;
    svg.dataset.cmsIconSlot = key;
    const host = svg.closest("li, a, button, article, .practice-card-top, .hero-principles li, .cms-custom-card-top");
    const nearbyText = (host?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 32);
    const widthAttr = Number(svg.getAttribute("width")) || Math.round(svg.getBoundingClientRect().width) || 18;
    const label = nearbyText ? `Icono · ${nearbyText}` : `Icono #${index + 1}`;
    return {
      key,
      label,
      size: Math.min(48, Math.max(12, widthAttr)),
      svg,
    };
  });
}

// código nuevo edizon
// Qué hace: devuelve el nodo visible actual de un icono nativo (el portal reemplazado si existe o el SVG original).
// Para qué: manipular con un recuadro único tanto iconos originales como iconos ya cambiados por otro Lucide.
// Pasos: busca un hijo [data-cms-icon-portal] con la misma clave en el padre del SVG y devuelve ese elemento o el SVG base.
// Cómo cambiarla: ajusta el atributo de búsqueda si cambia el montaje de portales en CmsBlockEditsApplier.
export function resolveVisibleIconNode(slot: EditableIconSlot): HTMLElement | SVGSVGElement {
  return slot.svg.parentElement?.querySelector<HTMLElement>(`[data-cms-icon-portal="${slot.key}"]`) ?? slot.svg;
}

// código nuevo edizon
export type EditableBoxSlot = {
  key: string;
  label: string;
  el: HTMLElement;
};

const EDITABLE_BOX_SELECTOR = [
  ".hero-copy",
  ".hero-photo-caption",
  ".client-logos li",
  ".press-outlets li",
  ".practice-card",
  ".process-grid > li",
  ".testimonial",
  ".profile-card",
  ".article-card",
  ".firm-reasons > li",
  ".firm-directory",
  ".portfolio-services",
  ".reach-graphic",
  ".faq-teaser",
  ".faq-item",
  ".firm-video-card",
  ".video-card",
  ".contact-band-inner",
  ".home-contact-card",
].join(", ");

// código nuevo edizon
// Qué hace: asigna un nombre legible en español a cada panel, tarjeta o casilla nativa detectada en la sección.
// Para qué: que al seleccionar el panel vinotinto o cualquier tarjeta se muestre claramente qué objeto está editando.
// Pasos: evalúa la clase CSS del contenedor y devuelve su etiqueta descriptiva con índice.
// Cómo cambiarla: agrega nuevas condiciones si añades otros tipos de tarjetas en la landing.
function labelForBox(el: HTMLElement, index: number): string {
  if (el.classList.contains("hero-copy")) return "Panel izquierdo (vinotinto)";
  if (el.classList.contains("hero-photo-caption")) return "Leyenda de foto (grupo)";
  if (el.closest(".client-logos") || el.closest(".press-outlets")) return `Logo / Marca #${index + 1}`;
  if (el.classList.contains("practice-card")) return `Tarjeta de servicio #${index + 1}`;
  if (el.closest(".process-grid")) return `Paso #${index + 1}`;
  if (el.classList.contains("testimonial")) return `Testimonio #${index + 1}`;
  if (el.classList.contains("profile-card")) return `Tarjeta de equipo #${index + 1}`;
  if (el.classList.contains("article-card")) return `Tarjeta de artículo #${index + 1}`;
  if (el.closest(".firm-reasons")) return `Motivo #${index + 1}`;
  if (el.classList.contains("firm-directory")) return "Sello LegalRank";
  if (el.classList.contains("portfolio-services")) return "Caja de portafolio";
  if (el.classList.contains("reach-graphic")) return "Mapa / Alcance";
  if (el.classList.contains("faq-teaser") || el.classList.contains("faq-item")) return `Pregunta frecuente #${index + 1}`;
  if (el.classList.contains("firm-video-card") || el.classList.contains("video-card")) return `Tarjeta de video #${index + 1}`;
  return `Caja #${index + 1}`;
}

// código nuevo edizon
// Qué hace: detecta todos los paneles, tarjetas y contenedores visuales manipulables de una sección (b0..b39).
// Para qué: hacer que paneles como el cuadro vinotinto del Hero o tarjetas de logos/servicios puedan moverse, pintarse, transparentarse o cambiar de capa.
// Pasos: reutiliza los nodos marcados con data-cms-box-slot o consulta EDITABLE_BOX_SELECTOR excluyendo controles del editor.
// Cómo cambiarla: amplía EDITABLE_BOX_SELECTOR si agregas nuevos contenedores de tarjetas en futuras secciones.
export function scanBlockEditableBoxes(section: HTMLElement): EditableBoxSlot[] {
  const locked = Array.from(section.querySelectorAll<HTMLElement>("[data-cms-box-slot]"))
    .filter((el) => !el.closest('[data-cms-bridge-ui="true"], .cms-element-item'))
    .sort((a, b) => Number((a.dataset.cmsBoxSlot ?? "b0").slice(1)) - Number((b.dataset.cmsBoxSlot ?? "b0").slice(1)));

  const list = locked.length > 0
    ? locked
    : Array.from(section.querySelectorAll<HTMLElement>(EDITABLE_BOX_SELECTOR)).filter(
        (el) => !el.closest('[data-cms-bridge-ui="true"], .cms-element-item'),
      );

  return list.slice(0, 40).map((el, index) => {
    const key = el.dataset.cmsBoxSlot || `b${index}`;
    el.dataset.cmsBoxSlot = key;
    return { key, label: labelForBox(el, index), el };
  });
}
