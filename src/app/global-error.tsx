'use client';

import { usePathname } from 'next/navigation';
import { CmsRouteError } from '@/components/cms-route-error';
import './globals.css';

export default function GlobalError() {
  const english = /^\/en(?:\/|$)/.test(usePathname() ?? '');
  return <html lang={english ? 'en' : 'es'}><body><CmsRouteError english={english}/></body></html>;
}
