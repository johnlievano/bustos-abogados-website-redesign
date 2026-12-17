import 'server-only';
import { cache } from 'react';
import type { Metadata } from 'next';
import type { Language } from './i18n';
import { localizedPath } from './i18n';

export type LinkEntry = { label: string; href: string; children?: LinkEntry[] };
export type Location = { label: string; address: string; href?: string };
export type ContactNotice = { path: string; noticeVersion: string };
// código nuevo edizon
import {
  cmsAsset as resolveCmsAsset,
  type Asset,
  type BlockElement,
  type BlockStyle,
  type ContactFormConfig,
  type FooterConfig,
  type HeaderConfig,
  type NativeBoxOverride,
  type NativeImageOverride,
  type SiteAnnouncement,
  type TextSlotStyle,
} from './cms-typography-and-elements';
export type { Asset, BlockStyle, BlockElement, TextSlotStyle, NativeImageOverride, NativeBoxOverride };
export type ArticleTemplate = {
  imageLayout?: "top" | "bottom" | "left" | "right" | "background";
  sourceTitle?: string;
  sourceText?: string;
  asideTitle?: string;
  asideLabel?: string;
  asideText?: string;
  asideButton?: string;
  backLabel?: string;
  showAside?: boolean;
  showSource?: boolean;
  showIndex?: boolean;
  showShare?: boolean;
  showRelated?: boolean;
};

export type Settings = {
  revision: number;
  navigation: LinkEntry[];
  legalLinks: LinkEntry[];
  contact?: LinkEntry[];
  social?: LinkEntry[];
  locations?: Location[];
  contactForm?: ContactNotice;
  headerConfig?: HeaderConfig;
  articleTemplate?: ArticleTemplate;
  footerConfig?: FooterConfig;
  announcements?: SiteAnnouncement[];
  contactFormDefaults?: ContactFormConfig;
  media?: Record<string, Asset>;
  brand?: { logo: (Asset & { originalLogo?: boolean }) | null; colors: { background: string; foreground: string; action: string; onAction: string } };
};
export type Block = {
  id: string;
  type: string;
  variant: string;
  anchor?: string;
  sectionName?: string;
  notes?: string;
  locked?: boolean;
  style?: BlockStyle;
  edits?: Record<string, string>;
  elements?: BlockElement[];
  textStyles?: Record<string, TextSlotStyle>;
  // código nuevo edizon
  iconOverrides?: Record<string, string>;
  imageOverrides?: Record<string, NativeImageOverride>;
  boxOverrides?: Record<string, NativeBoxOverride>;
  data: Record<string, unknown>;
};
export type Related = { id: string; path: string; title: string; summary?: string; portrait?: Asset; featuredImage?: Asset; question?: string; answer?: string };
export type CmsDocument = {
  path: string; locale: Language; revision: { id: string; sequence: number; blocks: Block[] };
  metadata: { title: string; kind: string; originalPublishedAt?: string; publishedAt?: string;
    featuredImage?: Asset; taxonomies?: { name: string; slug: string; kind: string }[];
    authors?: { id: string; name: string; path?: string }[];
    media?: Record<string, Asset>; related?: Record<string, Related[]>;
    seo: { title: string; description: string; canonical: string; indexable: boolean;
      openGraph: { title: string; description: string; image?: Asset } };
    structuredData?: unknown };
};

export function cmsEnabled() {
  return Boolean(process.env.BUSTOS_CMS_API_ORIGIN);
}

export function cmsPath(path: string, language: Language) {
  return localizedPath(path, language);
}

export function cmsOrigin() {
  const url = new URL(process.env.BUSTOS_CMS_API_ORIGIN ?? '');
  const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname === 'api';
  if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
    url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Origen del CMS inválido');
  }
  return url.origin;
}

export function cmsFetch(path: string, init: RequestInit = {}) {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Ruta del CMS inválida');
  const headers = new Headers(init.headers);
  const stagingToken = process.env.BUSTOS_CMS_STAGING_TOKEN;
  if (stagingToken && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${stagingToken}`);
  return fetch(cmsOrigin() + path, { ...init, headers, redirect: 'manual', cache: 'no-store',
    signal: init.signal ?? AbortSignal.timeout(10000) });
}

export function cmsUnavailable(body: BodyInit | null = null, inputHeaders?: HeadersInit) {
  const headers = new Headers(inputHeaders);
  headers.set('Cache-Control', 'no-store');
  headers.set('Retry-After', '30');
  return new Response(body, { status: 503, headers });
}

async function read<T>(path: string): Promise<T | null> {
  if (!cmsEnabled()) return null;
  const response = await cmsFetch(path);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`El CMS no pudo cargar el contenido (${response.status})`);
  return response.json() as Promise<T>;
}

export const cmsDocument = cache((path: string) =>
  read<CmsDocument>('/api/v1/public/document?' + new URLSearchParams({ path })));
export const cmsRelated = cache(async (locale:Language,path:string,category:string)=>{
  const result=await read<{paths:string[]}>('/api/v1/public/articles/related?'+new URLSearchParams({locale,path,category}));
  if(!result) return null;
  const articles=await Promise.all(result.paths.slice(0,3).map(p=>cmsDocument(p)));
  return articles.filter((d):d is CmsDocument=>Boolean(d));
});
export const cmsSettings = cache((locale: Language) => read<Settings>('/api/v1/public/settings/' + locale));
// código nuevo edizon
export const cmsArticles = cache((language: Language, page: string, category: string, q = '') =>
  read<{ items: CmsDocument[]; page: number; pageSize: number; total: number }>('/api/v1/public/articles?' +
    new URLSearchParams({ locale: language, page, ...(category && { category }), ...(q && { q }) })));
export const cmsTaxonomy = cache((language: Language) =>
  read<{ items: { id: string; name: string; slug: string; kind: string }[] }>('/api/v1/public/taxonomy?' +
    new URLSearchParams({ locale: language })));

export function cmsAsset(asset: Asset) {
  return resolveCmsAsset(asset);
}

export function cmsMetadata(document: CmsDocument): Metadata {
  const seo = document.metadata.seo;
  const socialImage = seo.openGraph.image ?? document.metadata.featuredImage;
  const image = socialImage && cmsAsset(socialImage);
  const index = seo.indexable && process.env.BUSTOS_CMS_ENV === 'production';
  return { title: { absolute: seo.title }, description: seo.description,
    alternates: { canonical: seo.canonical }, robots: { index, follow: index },
    openGraph: {
      type: document.metadata.kind === 'ARTICLE' ? 'article' : 'website',
      url: seo.canonical, title: seo.openGraph.title, description: seo.openGraph.description,
      ...(image && { images: [{ url: image, alt: socialImage?.alt ?? '' }] }),
    } };
}
