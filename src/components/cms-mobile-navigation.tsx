'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

export function CmsMobileNavigation({ label, navigationLabel, children }: {
  label: string; navigationLabel: string; children: ReactNode;
}) {
  const pathname = usePathname();
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (disclosure.current) disclosure.current.open = false;
  }, [pathname]);

  return <details ref={disclosure} className="cms-mobile-navigation" onKeyDown={event => {
    const disclosure = event.currentTarget;
    if (event.key !== 'Escape' || !disclosure.open) return;
    event.preventDefault();
    disclosure.open = false;
    disclosure.querySelector('summary')?.focus();
  }}>
    <summary aria-controls="cms-mobile-menu"><Menu size={20} aria-hidden="true"/> {label}</summary>
    <nav id="cms-mobile-menu" aria-label={navigationLabel}>{children}</nav>
  </details>;
}
