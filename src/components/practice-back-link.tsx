'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LocalizedLink, useTranslation } from './language-provider';

function BackLink({ fromHome = false }: { fromHome?: boolean }) {
  const { t } = useTranslation();
  return (
    <LocalizedLink href={fromHome ? '/#servicios' : '/areas-de-practica'} className="back-link">
      <ArrowLeft size={16} aria-hidden="true" /> {t(fromHome ? 'Volver a nuestros servicios' : 'Todas las áreas')}
    </LocalizedLink>
  );
}

function ContextualBackLink() {
  return <BackLink fromHome={useSearchParams().get('desde') === 'inicio'} />;
}

export function PracticeBackLink() {
  return <Suspense fallback={<BackLink />}><ContextualBackLink /></Suspense>;
}
