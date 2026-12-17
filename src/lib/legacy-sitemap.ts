import type { MetadataRoute } from 'next';
import { practices } from '@/lib/content';
import { resourceArticles } from '@/lib/autoria';
export default function sitemap():MetadataRoute.Sitemap{const base='https://bustosabogados.com';return ['','/firma','/areas-de-practica','/recursos','/preguntas-frecuentes','/contacto',...practices.map(p=>`/areas-de-practica/${p.slug}`),...resourceArticles.map(a=>`/recursos/${a.slug}`)].map(path=>({url:base+path,lastModified:new Date(),changeFrequency:'monthly' as const,priority:path===''?1:.7}))}
