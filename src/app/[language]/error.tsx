'use client';

import { CmsRouteError } from '@/components/cms-route-error';
import { useTranslation } from '@/components/language-provider';

export default function Error() {
  const { language } = useTranslation();
  return <CmsRouteError english={language === 'en'}/>;
}
