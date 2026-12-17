"use client";
import { Children, useState, type ReactNode } from "react";
import { useTranslation } from "./language-provider";

function normalize(text:string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
}
export function ArchiveGrid({entries,children}:{entries:{category:string;text:string}[];children:ReactNode}) {
  const {t,language}=useTranslation();
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("");
  const matches=Children.toArray(children).filter((_,i)=>{
    const item=entries[i];
    return item && (!category || item.category===category) && normalize(item.text).includes(normalize(search.trim()));
  });
  return <>
    <form className="autoria-archive-filter" onSubmit={e=>e.preventDefault()}>
      <label>{t("Buscar")}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("Buscar por palabra clave")}/></label>
      <label>{t("Categoría")}<select value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">{t("Todas")}</option>
        {Array.from(new Set(entries.map(item=>item.category))).map(name=><option key={name}>{name}</option>)}
      </select></label>
      <button className="button button-burgundy" type="button" onClick={()=>{setSearch("");setCategory("")}}>{language==="en"?"Clear filters":"Limpiar filtros"}</button>
    </form>
    <div className="article-grid">{matches}</div>
    {!matches.length && <p role="status">{language==="en"?"No results":"Sin resultados"}</p>}
  </>;
}
