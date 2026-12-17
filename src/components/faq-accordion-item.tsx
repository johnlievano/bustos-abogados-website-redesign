/*
Por qué te di este código: reemplaza el acordeón básico de preguntas frecuentes por un botón interactivo con estado aria-expanded sincronizado para lectores de pantalla y teclado.
Qué lógica usé: mantiene exactamente las mismas clases CSS de faq-item y alterna un estado booleano abierto o cerrado mostrando u ocultando la respuesta vinculada por ID.
Por qué este enfoque: mejora la accesibilidad frente a summary nativo cuando herramientas de auditoría o asistencia exigen aria-expanded explícito sin alterar el diseño visual.
Qué hace paso a paso: recibe índice, pregunta y respuesta, genera un identificador accesible único para el panel de respuesta y alterna visibilidad al hacer clic.
*/
'use client';

import { useId, useState } from 'react';

// Qué hace: renderiza una pregunta frecuente desplegable con atributo aria-expanded sincronizado.
// Para qué: permitir abrir y cerrar respuestas desde mouse o teclado cumpliendo estándares de accesibilidad.
// Pasos: genera un id de región controlada, controla el estado open y alterna la respuesta visible.
// Cómo cambiarla: agrega animación o abre la primera pregunta cambiando el valor inicial de useState(false).
export function FaqAccordionItem({
  index,
  question,
  answer,
}: {
  index?: number;
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="faq-item" data-open={open ? 'true' : 'false'}>
      <button
        type="button"
        className="faq-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
      >
        {typeof index === 'number' && (
          <span className="faq-index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        <span>{question}</span>
        <span className="faq-plus" aria-hidden="true">+</span>
      </button>
      <p id={panelId} hidden={!open}>
        {answer}
      </p>
    </div>
  );
}
