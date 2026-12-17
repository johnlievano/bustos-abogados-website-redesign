import Template from '@/components/pages/areas-de-practica-detalle';
import { CmsPage, managedDocument, managedMetadata } from '@/components/cms-document';
import { getTranslation } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { practices } from '@/lib/content';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {language,t}=await getTranslation();const {slug}=await params;
const cms=await managedMetadata('/areas-de-practica/'+slug,language);if(cms)return cms;
const p=practices.find(x=>x.slug===slug);return {title:p?.slug === "marcas" ? (language === "es" ? "Registro de Marcas en Colombia" : "Trademark Registration in Colombia") : t(p?.title ?? "Practice area"),description:p ? t(p.short) : undefined}}
export default async function PracticePage({params}:{params:Promise<{slug:string}>}){
  const { language, t } = await getTranslation();
const {slug}=await params;
const cms=await managedDocument('/areas-de-practica/'+slug,language);if(cms)return <CmsPage document={cms}/>;
  return <Template params={params}/>;
}
