import type { CSSProperties } from 'react';
// código nuevo edizon
import { cmsAsset, type Asset } from '@/lib/cms-typography-and-elements';

export const cmsCardImageSizes = '(max-width: 720px) calc(100vw - 40px), (max-width: 1100px) 42vw, 360px';

export function CmsImage({ item, priority = false, sizes = '(max-width: 960px) calc(100vw - 40px), 960px', style }: {
  item?: Asset; priority?: boolean; sizes?: string; style?: CSSProperties;
}) {
  const src = item && cmsAsset(item);
  if (!src || !item) return null;
  const widths = src.startsWith('/cms-media/') ? item.widths?.filter(width =>
    Number.isInteger(width) && width > 0 && width < 10000) ?? [] : [];
  const srcSet = widths.map(width => `${src}?variant=w${width} ${width}w`).join(', ');
  return <img src={src} alt={item.alt ?? ''} width={item.width ?? undefined} height={item.height ?? undefined}
    {...(srcSet && { srcSet, sizes })} style={style} loading={priority ? 'eager' : 'lazy'}
    fetchPriority={priority ? 'high' : undefined} decoding="async"/>;
}
