// Handle activation before React/Next links, including clicks inside inline editors.
export function blockCanvasActivation(event: Event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || target.closest('[data-cms-bridge-ui="true"]')) return null;
  event.preventDefault();
  event.stopImmediatePropagation();
  return target;
}
