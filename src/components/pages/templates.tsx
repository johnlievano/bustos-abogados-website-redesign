import { Children, isValidElement, type ReactNode } from 'react';
import { stripLanguage } from '@/lib/i18n';
import { practices } from '@/lib/content';
import type { Block, CmsDocument } from '@/lib/cms';
import Home from './inicio';
import Firm from './firma';
import Contact from './contacto';
import Areas from './areas-de-practica';
import Practice from './areas-de-practica-detalle';
import Blog from './recursos';
import Privacy from './privacidad';
import FAQ from './preguntas-frecuentes';

// One authored section may span several fragments from the original HTML import.
// Bind by stable anchors so a reorder never assigns another section's content.
const templates = {
  '/': [Home, ['hero-title','client-logos-title','servicios','seccion-importada-4','seccion-importada-5','seccion-importada-6','testimonios','seccion-importada-8','recursos-destacados','press-title','consulta']],
  '/firma': [Firm, ['hero-title','seccion-importada-2','seccion-importada-3','equipo','seccion-importada-5']],
  '/contacto': [Contact, ['hero-title','canales']],
  '/areas-de-practica': [Areas, ['hero-title','servicios','consulta']],
  '/recursos': [Blog, ['hero-title','seccion-importada-2','archive-title','seccion-importada-4','seccion-importada-5']],
  '/privacidad': [Privacy, ['hero-title','seccion-importada-2']],
  '/preguntas-frecuentes': [FAQ, ['hero-title','seccion-importada-2','faq','seccion-importada-5','seccion-importada-6','consulta']],
} as const;

export async function pageTemplate(document: CmsDocument) {
  const path = stripLanguage(document.path);
  const entry = Object.hasOwn(templates, path) ? templates[path as keyof typeof templates] : undefined;
  const slug = path.split('/')[2];
  const practice = path.startsWith('/areas-de-practica/') && practices.some(item => item.slug === slug);
  if (!entry && !practice) return;
  const keys: readonly string[] = entry?.[1] ?? ['hero-title','seccion-importada-2','seccion-importada-3','seccion-importada-4','seccion-importada-5'];
  const anchors = new Set(document.revision.blocks.map(block => block.anchor));
  const imported = document.revision.blocks.some(block => block.anchor?.startsWith('seccion-importada-'));
  if (!imported && !keys.every(key => anchors.has(key))) return;
  const root = entry ? await entry[0]() : await Practice({params: Promise.resolve({slug})});
  const sections = Children.toArray(root.props.children).filter(isValidElement);
  const slots = new Map<string, ReactNode>(keys.map((key, i) => [key, sections[i]]));
  const used = new Set<string>();
  // Only the original unanchored import duplicates a native section.
  const duplicate = document.revision.blocks.find(row => !row.anchor && (
    (path === "/" && row.type === "videos" && ["Videos y entrevistas", "Videos and interviews"].includes(String(row.data.heading))) ||
    (path === "/contacto" && row.type === "contact-form" && ["Cuéntenos su caso", "Contact us"].includes(String(row.data.heading)))
  ));
  const rows = document.revision.blocks.flatMap((block: Block) => {
    const key = block.anchor || block.type;
    if (slots.has(key) && !used.has(key)) {
      used.add(key);
      return [{ block, section: slots.get(key) }];
    }
    if (block.anchor?.startsWith('seccion-importada-') || ['nota-directorio','recursos-continuacion','press-title-continuacion'].includes(key)
        || block.id === duplicate?.id || (practice && key === 'consulta')) return [];
    return [{ block, section: null }];
  });
  return { rows, className: root.props.className as string | undefined, path };
}
