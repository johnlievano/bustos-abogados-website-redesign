'use client';

import { LocalizedLink, useTranslation } from '@/components/language-provider';

export default function NotFound() {
  const { language } = useTranslation();
  const english = language === 'en';
  return <main className="section" aria-labelledby="missing-title">
    <div className="container">
      <h1 id="missing-title">{english ? 'Page not found' : 'Página no encontrada'}</h1>
      <p>{english ? 'Check the address or return to the home page.' : 'Revisa la dirección o vuelve al inicio.'}</p>
      <LocalizedLink href="/" className="button button-gold">{english ? 'Go to home page' : 'Ir al inicio'}</LocalizedLink>
    </div>
  </main>;
}
