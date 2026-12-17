import type { NextConfig } from 'next';
import { archiveArticles } from './src/lib/autoria';
import { practices } from './src/lib/content';
const nextConfig: NextConfig = {
 // código nuevo edizon
 poweredByHeader: false,
 skipTrailingSlashRedirect: process.env.BUSTOS_CMS_REQUIRED === '1',
 experimental: { useTypeScriptCli: false },
 async rewrites() {
  return {
   beforeFiles: [
    { source: '/', destination: '/es' },
    { source: '/:section(firma|areas-de-practica|recursos|contacto|preguntas-frecuentes|privacidad)', destination: '/es/:section' },
    { source: '/:section(firma|areas-de-practica|recursos)/:slug', destination: '/es/:section/:slug' },
   ],
   afterFiles: [],
   fallback: [{ source: '/:path+', destination: '/es/:path+' }],
  };
 },
 async redirects(){if (process.env.BUSTOS_CMS_REQUIRED === '1') return [];return [
  {source:'/contact-us/',destination:'/contacto',permanent:true},
  {source:'/contactactanos-propiedad-intelectual-colombia/',destination:'/contacto',permanent:true},
  {source:'/equipo-abogados-altamente-calificado/',destination:'/firma',permanent:true},
  {source:'/ba-abogados/acerca-de-nosotros-primer-nivel-latinoamerica/',destination:'/firma',permanent:true},
  {source:'/areas-de-practica-2',destination:'/areas-de-practica',permanent:true},
  {source:'/propiedad-intelectual-colombia-latinoamerica',destination:'/areas-de-practica',permanent:true},
  ...practices.map(({ source, slug }) => ({ source: new URL(source).pathname.replace(/\/$/, ''), destination: `/areas-de-practica/${slug}`, permanent: true })),
  {source:'/vlog-propiedad-intelectual-colombia-usa/',destination:'/recursos',permanent:true},
  {source:'/preguntas-frecuentes-marcas-patentes/',destination:'/preguntas-frecuentes',permanent:true},
  {source:'/category/blog-de-ia-ti-y-pi',destination:'/recursos',permanent:true},
  {source:'/2026/05/07/como-registrar-una-marca-en-colombia',destination:'/recursos/registrar-marca-colombia',permanent:true},
  {source:'/2026/08/22/registrar-mi-empresa-en-camara-de-comercio-protege-mi-marca',destination:'/recursos/marca-y-camara-de-comercio',permanent:true},
  {source:'/2026/06/16/2026-06-16-como-registrar-marca-estados-unidos',destination:'/recursos/marca-estados-unidos',permanent:true},
  ...archiveArticles.map(({ legacyPath, slug }) => ({ source: legacyPath, destination: `/recursos/${slug}`, permanent: true })),
 ];}
};
export default nextConfig;
