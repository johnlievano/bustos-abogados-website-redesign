'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

type Consent = 'granted' | 'denied';
const preference = 'bustos-analytics';
const TrackPath = createContext<(path: string) => void>(() => {});
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean;
};

export function AnalyticsPage({ path }: { path: string }) {
  const track = useContext(TrackPath);
  useEffect(() => { track(path); }, [path, track]);
  return null;
}

export function CmsAnalytics({ id, english, children }: { id: string; english: boolean; children: ReactNode }) {
  const [consent, setConsent] = useState<Consent | 'pending' | null>('pending');
  const [settings, setSettings] = useState(false);
  const [path, setPath] = useState('');
  const pathname = usePathname();
  const loaded = useRef(false);
  const sent = useRef('');
  const disableKey = `ga-disable-${id}` as const;

  useEffect(() => {
    let stored;
    try { stored = localStorage.getItem(preference); } catch {}
    setConsent(stored === 'granted' || stored === 'denied' ? stored : null);
  }, []);

  useEffect(() => {
    if (consent !== 'granted' || !path || path !== pathname) return;
    const browser = window as unknown as AnalyticsWindow;
    const location = window.location.origin + path;
    browser[disableKey] = false;
    if (!loaded.current) {
      loaded.current = true;
      browser.dataLayer ??= [];
      browser.gtag = function () { browser.dataLayer?.push(arguments); };
      browser.gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      });
      browser.gtag('js', new Date());
      browser.gtag('config', id, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: location, page_referrer: window.location.origin, page_title: 'Bustos Abogados',
      });
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      document.head.append(script);
    }
    if (sent.current !== path) {
      browser.gtag?.('event', 'page_view', { send_to: id, page_location: location, page_referrer: window.location.origin, page_title: 'Bustos Abogados' });
      sent.current = path;
    }
  }, [consent, disableKey, id, path, pathname]);

  // Evita conservar como última visita una página anterior al volver desde un 404.
  useEffect(() => {
    if (path !== pathname) sent.current = '';
  }, [path, pathname]);

  function choose(choice: Consent) {
    const browser = window as unknown as AnalyticsWindow;
    browser[disableKey] = choice === 'denied';
    if (choice === 'denied') sent.current = '';
    browser.gtag?.('consent', 'update', { analytics_storage: choice });
    try { localStorage.setItem(preference, choice); } catch {}
    setConsent(choice);
    setSettings(false);
  }

  return <TrackPath.Provider value={setPath}>
    {children}
    <section className="container cms-analytics" aria-label={english ? 'Analytics preferences' : 'Preferencias de medición'}>
      {(consent === null || settings) ? <>
        <p>{english ? 'Allow usage measurement with Google Analytics?' : '¿Quieres permitir la medición de uso con Google Analytics?'}</p>
        <button type="button" onClick={() => choose('denied')}>{english ? 'Reject analytics' : 'Rechazar medición'}</button>
        <button type="button" onClick={() => choose('granted')}>{english ? 'Allow analytics' : 'Permitir medición'}</button>
      </> : consent !== 'pending' && <button type="button" onClick={() => setSettings(true)}>
        {english ? 'Analytics preferences' : 'Preferencias de medición'}
      </button>}
    </section>
  </TrackPath.Provider>;
}
