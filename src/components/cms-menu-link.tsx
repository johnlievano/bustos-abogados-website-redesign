'use client';

import Link, { useLinkStatus } from 'next/link';

function NavigationStatus({ english }: { english: boolean }) {
  const { pending } = useLinkStatus();
  return <span role="status" className="cms-menu-status">
    {pending && (english ? 'Loading…' : 'Cargando…')}
  </span>;
}

export function CmsMenuLink({ href, label, english }: { href: string; label: string; english: boolean }) {
  if (!/^\/(?!\/)[^#\\]*$/.test(href)) return <a href={href}>{label}</a>;
  return <Link href={href} prefetch={false}>{label}<NavigationStatus english={english}/></Link>;
}
