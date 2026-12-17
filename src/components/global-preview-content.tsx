'use client';

import { useContext, useEffect, useState, type ReactNode } from 'react';
import type { Settings } from '@/lib/cms';
import { EditingGlobalPart, useTranslation } from './language-provider';
import { Header, type HeaderPreview } from './site';
import { FooterView } from './footer-view';
import ContactForm from './contact-form';
import { SiteAnnouncementsRenderer } from './site-announcements-renderer';
import { GlobalPreviewVisualBridge } from './global-preview-visual-bridge';


import { PreviewSettings } from './preview-settings';

type Tab = 'header' | 'footer' | 'anuncios' | 'formulario' | 'blog';

export function GlobalPreviewContent({ settings, parentOrigin, initialTab, article, children }: {
  settings: Settings;
  parentOrigin?: string;
  initialTab: Tab;
  article: ReactNode; children: ReactNode;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Settings & HeaderPreview & { liveImages?: Record<string, string> }>(settings);
  const [tab, setTab] = useState(initialTab);
  const [isolated, setIsolated] = useState<Tab | null>(initialTab);
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (!parentOrigin || event.origin !== parentOrigin || event.source !== window.parent) return;
      const data = event.data;
      if (data?.type === 'cms:global-state') {
        setTab(data.activeTab);
        if (data.editMode === false) setIsolated(null);
        else if (['header', 'footer', 'anuncios', 'formulario', 'blog'].includes(data.activeTab)) setIsolated(data.activeTab);
      }
      if (data?.type === 'cms:live-global-settings') {
        const { headerConfig, liveLogoUrl, forceSubmenuIndex, forceMobileOpen, articleTemplate, footerConfig, announcements, contactFormDefaults, liveImages } = data;
        setDraft({ ...settings, headerConfig, liveLogoUrl, forceSubmenuIndex, forceMobileOpen, articleTemplate, footerConfig, announcements, contactFormDefaults, liveImages });
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [parentOrigin, settings]);

  const notices = (slot: NonNullable<Settings['announcements']>[number]['placement']) =>
    <SiteAnnouncementsRenderer slot={slot} preview currentPath="/" />;

  return <EditingGlobalPart.Provider value={isolated !== null}>
    <PreviewSettings.Provider value={draft}>
    {!isolated && notices('top-bar')}
    {(!isolated || isolated === 'header' || isolated === 'blog') && <Header settings={draft} liveHeader={draft} />}
    {tab === 'blog' ? article : !isolated && children}
    {isolated === 'formulario' && (
      <section className="home-contact" style={{ padding: '24px 12px' }}>
        <fieldset style={{ margin: 'auto', border: 0, maxWidth: 720, minWidth: 0 }}>
          <ContactForm cmsNotice={draft.contactForm} formConfig={draft.contactFormDefaults} />
        </fieldset>
      </section>
    )}
    {isolated === 'anuncios' && (
      <div className="global-notice-gallery">
        {!draft.announcements?.length && <p>Agrega un anuncio en el panel para ver su diseño aquí.</p>}
        {draft.announcements?.map(ann => (
          <section key={ann.id}>
            <p>{ann.enabled ? 'Activo' : 'Desactivado'} · {ann.scope === 'all' ? 'Todo el sitio' : ann.scope === 'home' ? 'Inicio' : ann.pages?.join(', ') || 'Sin páginas'}</p>
            <SiteAnnouncementsRenderer slot={ann.placement} sample={ann} preview />
          </section>
        ))}
      </div>
    )}
    {!isolated && notices('before-footer')}
    {(!isolated || isolated === 'footer' || isolated === 'blog') && <FooterView settings={draft} t={t} />}
    {!isolated && notices('floating-bottom')}
    {!isolated && notices('modal')}
    <GlobalPreviewVisualBridge parentOrigin={parentOrigin} initialTab={initialTab} />
    </PreviewSettings.Provider>
  </EditingGlobalPart.Provider>;
}

