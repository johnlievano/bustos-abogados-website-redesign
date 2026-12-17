'use client';

import { useEffect } from 'react';

const fields: Record<string,string> = {
  title:'.article-hero h1', intro:'.article-hero-inner > p, .article-hero-inner > .cms-hero-copy-col > p', eyebrow:'.article-hero .eyebrow',
  byline:'.article-hero-inner > span, .article-hero-inner > .cms-hero-copy-col > span', contactTitle:'#autoria-contact-title span span',
  contactText:'.autoria-contact-inner > div > p', phone:'.autoria-contact-links a:first-child span:last-child',
  email:'.autoria-contact-links a:last-child span', profileTitle:'#autoria-profile-title',
  profileText:'.autoria-profile p', profileLink:'.autoria-profile a',
};
for(const name of ['backLabel','sourceTitle','sourceText','asideTitle','asideLabel','asideText','asideButton'])
  fields[name]='[data-part-field="'+name+'"]';

export function ArticleCanvas({origin}:{origin?:string}) {
  useEffect(()=>{
    if(!origin || window.parent===window) return;
    const send=(key:string,value?:string)=>window.parent.postMessage({type:'cms:article',key,value},origin);
    const nodes=new Map<string,HTMLElement>();
    for(const [key,selector] of Object.entries(fields)){
      const element=document.querySelector<HTMLElement>(selector);
      if(!element) continue;
      let node=element.querySelector<HTMLElement>(':scope > [data-article-copy]') ?? element;
      if(node === element && element.querySelector('svg,.eyebrow-line')){
        node=document.createElement('span');
        node.dataset.articleCopy = '';
        for(const child of [...element.childNodes]) if(child.nodeType===3) node.append(child);
        element.append(node);
      }
      nodes.set(key,node);
      node.dataset.placeholder=key==='title'?'Título del artículo':key==='intro'?'Resumen del artículo':'Escribe aquí';
    }
    const slot=document.getElementById("article-writing-space");
    const main=document.querySelector("main");
    if(!slot || !main)return;
    const measure=()=>{
      const rect=slot.getBoundingClientRect();
      window.parent.postMessage({type:"cms:article-layout",left:rect.left,top:rect.top+window.scrollY,
        width:rect.width,fontSize:parseFloat(getComputedStyle(slot).fontSize),height:Math.ceil(main.getBoundingClientRect().bottom+window.scrollY)},origin);
    };
    const observer=new ResizeObserver(measure);
    [main,slot,...main.querySelectorAll("section")].forEach(el=>observer.observe(el));
    const resize=(e:MessageEvent)=>{
      if(e.origin!==origin || e.source!==window.parent || e.data?.type!=="cms:body-height")return;
      slot.style.height=Math.ceil(e.data.height)+"px";
      measure();
    }
    window.addEventListener('message',resize);
    const actions:Record<string,string>={cover:'.cms-article-cover-wrap',map:'.autoria-contact-map',profile:'.autoria-profile img'};
    function click(event:MouseEvent){
      const target=event.target;
      if(!(target instanceof Element))return;
      if(target.closest('a'))event.preventDefault();
      if(target.closest('[contenteditable],.article-grid,.article-source,button:not(.cms-article-cover-wrap)'))return;
      for(const [key,selector] of Object.entries(actions)) if(target.closest(selector)){send(key);return}

    }
    function input(event:Event){
      for(const [key,node] of nodes) if(event.target===node) send(key,node.innerText.trimEnd());
    }
    function update(event:MessageEvent){
      if(event.origin!==origin||event.source!==window.parent||event.data?.type!=='cms:article-values')return;
      const {values,images,write,coverImageId,imagePosition}=event.data;
      const cover=document.querySelector<HTMLElement>(actions.cover);
      if (cover) {
        cover.hidden = !coverImageId;
        const hero = cover.closest('.article-hero-inner');
        if (hero && !hero.querySelector('.cms-hero-copy-col') && coverImageId) {
          const copy = document.createElement('div');
          copy.className = 'cms-hero-copy-col';
          for (const child of [...hero.children]) if (child !== cover) copy.append(child);
          hero.prepend(copy);
        }
        hero?.classList.toggle('cms-hero-split-grid', Boolean(coverImageId));
      }
      for(const [key,node] of nodes){
        node.contentEditable=write?'plaintext-only':'false';
        if(document.activeElement!==node && typeof values[key]==='string' && node.textContent!==values[key])node.textContent=values[key];
      }
      for(const [key,src] of Object.entries(images)){
        const box=document.querySelector(actions[key]);
        if(!box || typeof src!=='string' || !src.startsWith('data:image/'))continue;
        const img=box instanceof HTMLImageElement?box:(box.querySelector('img')??new Image());
        img.removeAttribute('srcset');img.src=src;
        if(img!==box){img.style.width='100%';box.replaceChildren(img)}
      }
      const photo=cover?.querySelector('img');
      if(photo){
        photo.style.objectFit='cover';
        photo.style.height='clamp(220px,32vw,470px)';
        photo.style.objectPosition=imagePosition;
        photo.style.borderRadius='12px';
      }
    }
    window.addEventListener('message',update);
    document.addEventListener('click',click,true);
    document.addEventListener('input',input);
    for(const a of document.querySelectorAll('main a'))a.removeAttribute('href');
    send('ready');
    return ()=>{observer.disconnect();window.removeEventListener('message',resize);window.removeEventListener('message',update);document.removeEventListener('click',click,true);document.removeEventListener('input',input)};
  },[origin]);
  return <style>{`
    [data-placeholder]:empty:before{content:attr(data-placeholder);opacity:.6}
    [data-placeholder]:hover,[data-placeholder]:focus,.cms-article-cover-wrap:hover,.autoria-contact-map:hover,.autoria-profile img:hover{outline:2px dashed #ca9356;outline-offset:4px}
    html,body{overflow:hidden} .cms-article-cover-wrap,.autoria-contact-map,.autoria-profile img{cursor:pointer}
    .article-grid{pointer-events:none}
    .article-hero,.article-body{overflow-wrap:anywhere}
  `}</style>;
}
