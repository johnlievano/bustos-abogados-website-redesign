import type { Language } from '@/lib/i18n';
import type { Settings } from '@/lib/cms';
import { getTranslation, translationFor } from '@/lib/i18n-server';
import { FooterView, SocialLinksView } from './footer-view';

export async function FirmSocialLinks({
  language,
  items,
}: {
  language?: Language;
  items?: { label: string; href: string }[];
} = {}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;
  return <SocialLinksView t={t} items={items} />;
}

export async function Footer({
  language,
  settings,
}: {
  language?: Language;
  settings?: Settings | null;
} = {}) {
  const t = language ? await translationFor(language) : (await getTranslation()).t;
  return <FooterView settings={settings} t={t} />;
}
