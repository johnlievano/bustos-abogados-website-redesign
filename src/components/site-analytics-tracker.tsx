/*
Por qué te di este código: mide en la landing pública las páginas visitadas, el tiempo de permanencia, el desplazamiento, los clics y el recorrido entre secciones sin depender de cookies invasivas.
Qué lógica usé: genera un identificador temporal de sesión por pestaña, escucha cambios de ruta, scroll, salida de página y clics en enlaces o botones, y envía señales ligeras a /api/analitica.
Por qué este enfoque: funciona de forma anónima y directa desde el primer segundo, alimentando las gráficas del CMS tanto en pruebas locales como en producción.
Qué hace paso a paso: detecta dispositivo y fuente de referencia, registra cada vista de página, calcula segundos de permanencia y profundidad de lectura al salir y reporta clics relevantes.
*/
"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Qué hace: obtiene o crea un identificador de sesión anónimo en sessionStorage para la pestaña actual.
// Para qué: contar visitantes únicos y reconstruir recorridos entre páginas sin rastrear datos personales.
// Pasos: lee una clave fija en sessionStorage y si no existe genera un UUID aleatorio.
// Cómo cambiarla: usa localStorage si prefieres agrupar sesiones entre distintas pestañas.
function getSessionId(): string {
  try {
    const key = "bustos_sid";
    let id = window.sessionStorage.getItem(key);
    if (!id) {
      id = typeof crypto?.randomUUID === "function" ? crypto.randomUUID() : String(Date.now());
      window.sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

// Qué hace: clasifica el ancho actual de la pantalla en Móvil, Tablet o Escritorio.
// Para qué: mostrar en las gráficas desde qué tipo de dispositivo consultan los visitantes.
// Pasos: evalúa window.innerWidth con los puntos de corte estándar de 768px y 1024px.
// Cómo cambiarla: ajusta los umbrales numéricos si cambian los breakpoints del diseño.
function detectDevice(): "Móvil" | "Tablet" | "Escritorio" {
  if (typeof window === "undefined") return "Escritorio";
  if (window.innerWidth < 768) return "Móvil";
  if (window.innerWidth < 1024) return "Tablet";
  return "Escritorio";
}

// Qué hace: clasifica el origen de llegada del visitante según document.referrer.
// Para qué: graficar por qué canal entran más usuarios (Google, LinkedIn, Instagram, WhatsApp o Directo).
// Pasos: analiza el hostname del referrer y asigna una categoría legible.
// Cómo cambiarla: añade dominios o parámetros UTM si lanzas campañas específicas.
function detectSource(): string {
  if (typeof document === "undefined" || !document.referrer) return "Directo";
  try {
    const host = new URL(document.referrer).hostname.toLowerCase();
    if (host.includes("google.")) return "Google";
    if (host.includes("linkedin.")) return "LinkedIn";
    if (host.includes("instagram.")) return "Instagram";
    if (host.includes("whatsapp.") || host.includes("wa.me")) return "WhatsApp";
    if (host === window.location.hostname) return "Directo";
    return "Referido";
  } catch {
    return "Directo";
  }
}

// Qué hace: envía un evento JSON al endpoint /api/analitica usando sendBeacon o fetch keepalive.
// Para qué: asegurar que el dato llegue incluso cuando el usuario cambia de página o cierra la pestaña.
// Pasos: serializa el objeto como Blob JSON para sendBeacon y usa fetch como respaldo.
// Cómo cambiarla: cambia la URL si modificas la ruta de ingesta en la landing.
function sendEvent(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analitica", blob)) return;
    }
  } catch {
    // Fallback to fetch
  }
  fetch("/api/analitica", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => null);
}

export function SiteAnalyticsTracker({ locale }: { locale: "es" | "en" }) {
  const pathname = usePathname() || "/";
  const prevPathRef = useRef<string | undefined>(undefined);
  const startTimeRef = useRef<number>(0);
  const maxScrollRef = useRef<number>(0);

  useEffect(() => {
    const sessionId = getSessionId();
    const device = detectDevice();
    const source = detectSource();
    const prevPath = prevPathRef.current;

    startTimeRef.current = Date.now();
    maxScrollRef.current = 0;

    sendEvent({
      type: "pageview",
      sessionId,
      path: pathname,
      ...(prevPath && prevPath !== pathname ? { prevPath } : {}),
      source,
      device,
      locale,
    });

    prevPathRef.current = pathname;

    function updateScroll() {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      if (pct > maxScrollRef.current) maxScrollRef.current = pct;
    }

    function sendEngagement() {
      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      sendEvent({
        type: "engagement",
        sessionId,
        path: pathname,
        durationSec,
        scrollDepth: maxScrollRef.current,
        locale,
      });
    }

    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest("a, button") : null;
      if (!target) return;
      const rawLabel = (target.getAttribute("aria-label") || target.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
      const href = target instanceof HTMLAnchorElement ? target.getAttribute("href") ?? undefined : undefined;
      if (!rawLabel && !href) return;
      sendEvent({
        type: "click",
        sessionId,
        path: pathname,
        label: rawLabel || href,
        ...(href ? { href } : {}),
        device,
        locale,
      });
    }

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pagehide", sendEngagement);
    document.addEventListener("click", onClick, true);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pagehide", sendEngagement);
      document.removeEventListener("click", onClick, true);
      sendEngagement();
    };
  }, [pathname, locale]);

  return null;
}
