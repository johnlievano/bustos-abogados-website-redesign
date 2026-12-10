# Implementación y verificación

## Mapa del proyecto de referencia

Usa este mapa de responsabilidades para localizar sus equivalentes en el repositorio. Los nombres de archivo son ejemplos de una implementación en Next.js; adapta el código a la tecnología instalada.

| Responsabilidad | Ubicación en la implementación auditada |
| --- | --- |
| Shell, estilos y portada | src/app/layout.tsx monta Header, Footer, EditorialMotion y las acciones flotantes. src/app/page.tsx compone los bloques sin duplicar sus datos. |
| Estilos | src/app/globals.css define tokens, contenedor y shell. src/app/interior.css contiene páginas interiores. src/app/editorial.css contiene patrones de composición y movimiento. Para un proyecto nuevo organiza la cascada en capas claras y evita copiar selectores heredados. |
| Componentes compartidos | src/components/site.tsx contiene encabezado, hero interior, iconos y tarjetas de práctica. src/components/site-footer.tsx y brand-icon.tsx resuelven el pie y los iconos de marca. |
| Imagen, titulares y recorrido | src/components/home-hero.tsx, hero-services.tsx, mask-title.tsx y editorial-motion.tsx. |
| Evidencia y contenido | src/components/client-logos.tsx, team-profiles.tsx, client-testimonials.tsx, firm-perspective.tsx, firm-videos.tsx, press-mentions.tsx y article-card.tsx. src/lib/content.ts centraliza prácticas, artículos, experiencias y contacto. |
| Contacto, rutas y SEO | src/components/contact-form.tsx y home-contact.tsx reutilizan el formulario. src/app/api/contacto/route.ts valida y guarda. Las rutas de detalle consumen los mismos datos por slug. Revisa también sitemap.ts, robots.ts y las redirecciones. |

Next.js App Router y TypeScript son el stack de referencia. En Next.js, lee la documentación disponible para la versión instalada y limita el código cliente a los controles que lo necesitan. Si el proyecto usa otro stack, conserva esta separación de responsabilidades en su arquitectura.

## Interacciones que conviene trasladar

- **Menús y regreso al inicio.** Usa botones reales con aria-expanded y aria-controls en los desplegables. Cierra con Escape, al elegir un enlace o al pulsar fuera. Una vez cerrado, el panel sale del orden de foco. En móvil el submenú que forma parte del flujo debe animar su altura, para que las opciones siguientes se desplacen sin saltar. Usa una alternativa funcional si el navegador no interpola alturas automáticas. En la implementación auditada el logo e Inicio suben incluso desde la propia portada.
- **Movimiento breve.** Usa revelado de titulares con una máscara local y pequeños desplazamientos verticales, normalmente 450–650 ms. Abre los menús con opacidad y desplazamiento leve, normalmente 150–240 ms. Mantén el contenido visible de base. Separa la decoración del contenido y evita animar fotos, miniaturas y retratos.
- **Rotación opcional del hero.** Si sirve para mostrar servicios reales, rota solo una línea cada 4–5 s. Reserva la altura del texto más largo usando capas en la misma celda de una cuadrícula. Mantén el titular, los botones y la foto anclados. Añade pausa manual, detén el temporizador con la pestaña oculta y muestra un servicio fijo con movimiento reducido. Limpia temporizadores y escuchas al desmontar.
- **Progreso y guía de pasos.** En la implementación auditada la barra fina del encabezado usa el progreso del documento. La línea del proceso calcula el progreso local entre sus hitos. Usa scroll pasivo y requestAnimationFrame, acota el valor a 0–1 y aplica scaleX o scaleY desde el primer hito. La progresión retrocede al subir. El móvil usa guía vertical, con todos los pasos y acciones disponibles en el flujo normal. Respeta el estado final cuando el usuario reduce el movimiento.
- **Acciones flotantes.** Añádelas cuando el sitio tenga una razón real para usarlas. El patrón separa volver arriba a la izquierda y WhatsApp a la derecha, deja espacio para el área segura del dispositivo y las excluye del foco cuando están ocultas. Usa enlaces reales y nombres accesibles. Los estados de foco y hover deben ser equivalentes en intención. Elimina pulsos y desplazamientos decorativos con movimiento reducido.
- **Integración.** Usa los activos aprobados, tamaños reservados, fuentes adecuadas y alternativas para contenido externo. Mantén validación de servidor y mensajes de error en formularios. Un enlace de chat, un enlace de llamada y un formulario son acciones distintas. Verifica destinos oficiales y registra qué integraciones se probaron.

## Criterios de aceptación

1. Ejecuta las validaciones del proyecto. En la implementación auditada son npm run typecheck, npm run lint y npm run build. Revisa también enlaces internos y activos de las rutas editadas.
2. Abre páginas reales en navegador a 360, 768 y 1440 px. Incluye portada y al menos una interior. Revisa jerarquía, contraste, salto entre bloques, proporción de imágenes, área táctil y ausencia de scroll horizontal. Ajusta a otros anchos si un bloque cambia cerca de un punto de ruptura.
3. Repite los flujos que tocaste con teclado, foco visible y movimiento reducido. Abre y cierra desplegables, prueba los enlaces de inicio desde mitad de página y observa qué pasa al volver a una sección.
4. Verifica la estabilidad del hero antes y después de rotar. Si hay un proceso animado, confirma que progresa al bajar y retrocede al subir. Pasa el cursor sobre las fotos y verifica que su encuadre se mantiene. Asegúrate de que el contenido sea visible incluso si falla la animación.
5. Prueba validación de formularios y comunica si el envío fue simulado o llegó a un entorno autorizado. Revisa que WhatsApp y los enlaces de contacto apunten a la marca correcta. Quedan separadas la carga de un reproductor externo y la reproducción comprobada.

## Estados y tiempos observables

| Interacción | Activación, transición y salida |
| --- | --- |
| Hero inicial | Contenido y foto quedan posicionados desde la carga. Revela líneas con máscara y desplazamiento de unos 620 ms; los CTA se mantienen operables. Para otra marca cambia el ritmo, conserva el espacio reservado. |
| Lista rotativa opcional | Mantén el encabezado principal fijo. Cadencia de 4,5 s, entrada y salida de ~480 ms. La celda se dimensiona por la frase más larga, incluso cuando ocupa dos líneas. Estado de pausa perceptible y accesible. Sin salto en CTA o alto del hero. |
| Titulares al entrar | Observador de intersección agrega una clase una vez. Máscara local de ~720 ms y escalonamiento cercano a 80 ms. Si no hay JavaScript o el movimiento está reducido, el título aparece completo. |
| Menú de escritorio | Apertura o cierre de ~150 ms con opacidad y desplazamiento de 5 px. El panel toma su posición bajo el control sin modificar la banda del encabezado. |
| Menú de móvil | Panel en ~180–200 ms con fundido y leve desplazamiento; alternancia menú/X en ~140–180 ms. Submenús expanden altura y espaciado en ~240 ms. Los enlaces cerrados no reciben foco. Si no hay interpolación de altura, muestra y cierra funcionalmente. |
| Línea de pasos | Actualiza durante el scroll con valor entre 0 y 1, horizontal en escritorio y vertical en móvil. Ilumina hitos según su posición real. Sube y baja en ambos sentidos y recalcula con cambios de tamaño. |
| Volver arriba y asistencia | Revela después de que el visitante haya empezado a bajar; ~260 px es una referencia. Desliza y funde brevemente. WhatsApp u otro canal puede llevar un pulso tenue y una leve elevación en hover o foco. Ocultos, ambos salen de la navegación con teclado. |
| Tarjetas e imágenes | Mantén la imagen estática. Cambia borde, tono o flecha según el estado interactivo. En una lista no desplaza títulos ni cambia el ancho de tarjetas al recibir foco. |

Adapta la dirección, intensidad y necesidad de cada efecto a la marca y al tipo de dispositivo. El movimiento no es un requisito para que una página se sienta editorial.