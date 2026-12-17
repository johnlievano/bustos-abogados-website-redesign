'use client';

import { useContext, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ArticleTemplate } from '@/lib/cms';
import { LocalizedLink as Link, useTranslation } from './language-provider';
import { PreviewSettings } from './preview-settings';

export function ArticleLayout({ template, children, related, share, index }: {
  template?: ArticleTemplate;
  children: ReactNode;
  related?: ReactNode;
  share?: ReactNode;
  index?: ReactNode;
}) {
  const { t } = useTranslation();
  const config = useContext(PreviewSettings)?.articleTemplate ?? template ?? {};
  return <>
    <section className="simple-section">
      <div className="container reading-layout" style={config.showAside === false ? { gridTemplateColumns: '1fr' } : undefined}>
        <article className="article-body">
          {children}
          {config.showShare && share}
          {config.showSource !== false && <div className="article-source">
            <strong data-part-field="sourceTitle">{config.sourceTitle || t("Sobre este recurso")}</strong>
            <p data-part-field="sourceText">{config.sourceText || t("Esta publicación ofrece información general. Los requisitos pueden variar según la jurisdicción y el caso.")}</p>
          </div>}
        </article>
        {config.showAside !== false && <aside className="reading-aside">
          <span data-part-field="asideLabel">{config.asideLabel || t("¿TIENE UN CASO ESPECÍFICO?")}</span>
          <h3 data-part-field="asideTitle">{config.asideTitle || t("Hablemos de su situación.")}</h3>
          <p data-part-field="asideText">{config.asideText || t("Una consulta permite revisar las circunstancias de su caso.")}</p>
          <Link href="/contacto" className="button button-burgundy" data-part-field="asideButton">
            {config.asideButton || t("Contactar al equipo")} <ArrowRight size={16} aria-hidden="true"/>
          </Link>
        </aside>}
      </div>
    </section>
    {config.showRelated !== false && related}
    {config.showIndex && index}
  </>;
}

export function ArticleBackLabel({label}:{label?:string}) {
  const live = useContext(PreviewSettings);
  return <span data-part-field="backLabel">{(live ? live.articleTemplate?.backLabel : label) || "AutorIA Blog"}</span>;
}

// Keep the original article header until a cover placement is explicitly chosen.
export function ArticlePreviewCover({children,src}:{children:ReactNode;src:string}) {
  const layout = useContext(PreviewSettings)?.articleTemplate?.imageLayout;
  if(!layout) return children;
  const split = layout==="left" || layout==="right";
  const cover=<div className="cms-article-cover-wrap"><img src={src} alt="" style={{width:"100%",height:"clamp(220px,32vw,470px)",objectFit:"cover",borderRadius:12}}/></div>;
  return <div style={layout==="background"?{backgroundImage:"linear-gradient(#0f1d33c2,#0f1d33c2),url("+src+")",backgroundSize:"cover"}:undefined}
    className={split ? "cms-hero-split-grid"+(layout==="left"?" cms-hero-split-left":"") : undefined}>
    {layout==="top" && cover}
    {split?<div className="cms-hero-copy-col">{children}</div>:children}
    {(split || layout==="bottom") && cover}
  </div>;
}
