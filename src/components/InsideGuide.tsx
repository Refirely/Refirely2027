import React,{useState,useRef} from 'react'
import {ArrowRight,BookOpen,ChevronLeft,ChevronRight,Maximize2,ShieldCheck,X} from 'lucide-react'
import type {Release} from './CommercialCatalog'
import {funnel} from '../utils/growth'
import {mediaURL} from './guideCover'
import index from '../data/sampleIndex.json'
import './inside.css'
const montenegroPages=import.meta.glob('../assets/montenegro-sample/*.webp',{eager:true,import:'default'}) as Record<string,string>
export function InsideGuide({guide,offer,download}:{guide:Release,offer:string,download:()=>void}){
 const [page,select]=useState(3),dialog=useRef<HTMLDialogElement>(null)
 const id=guide.countryId
 const legacy=index[id as keyof typeof index]
 const media=guide.media
 const sample=media?{pages:guide.pages,version:guide.version,edition:new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(media.month+'-01T00:00:00Z')),worksheets:legacy?.version===guide.version&&legacy?.pages===guide.pages&&legacy.worksheets}:legacy
 const [failed,fail]=useState(false)
 React.useEffect(()=>{fail(false);select(3)},[id,media?.key])
 React.useEffect(()=>{
  if(window.location.hash!=='#inside-guide')return
  const timer=setTimeout(()=>document.getElementById('inside-guide')?.scrollIntoView({block:'start'}),250)
  return ()=>clearTimeout(timer)
 },[id])
 if(!sample||guide.pages!==sample.pages||guide.version!==sample.version)return null
 const src=!media && id==='montenegro'
  ? montenegroPages['../assets/montenegro-sample/'+page+'.webp']
  : (media?mediaURL(id,media.key):'/sample-pages/'+id+'/')+page+'.webp'
 const alt=guide.name+' Master, public preview page '+page+' of 6'
 function step(n:number){select((page-1+n+6)%6+1);funnel('sample_open',id)}
 const controls=<div className="controls32"><button aria-label="Previous page" onClick={()=>step(-1)}><ChevronLeft/></button><span aria-live="polite">Page {page} of 6</span><button aria-label="Next page" onClick={()=>step(1)}><ChevronRight/></button></div>
 return <section id="inside-guide" className="inside32" aria-label="Inside the guide">
  <div className="copy32">
   <small><BookOpen size={16}/> {sample.edition} edition · {guide.version}</small>
   <h2>Inside the <span>{guide.name} guide</span></h2>
   <p>Read the opening pages for free. The full guide brings retirement and remote work research together in one PDF.</p>
   <table><thead><tr><th>What you get</th><th>Free sample</th><th>Master</th></tr></thead>
   <tbody><tr><th>PDF length</th><td>6 pages</td><td>{guide.pages} pages</td></tr>
   <tr><th>Contents index</th><td>Included</td><td>Included</td></tr>
   <tr><th>Chapters</th><td>Extract</td><td>All</td></tr>
   {sample.worksheets&&<tr><th>Fillable worksheets</th><td>—</td><td>5</td></tr>}
   <tr><th>My Library</th><td>No login</td><td>Saved PDF</td></tr></tbody></table>
  </div>
  <div className="sample32">
   {!failed?<><button className="sheet32" aria-label="Enlarge sample page" onClick={()=>{dialog.current?.showModal();funnel('sample_zoom',id)}}><img src={src} alt={alt} loading="lazy" onError={()=>fail(true)}/><Maximize2 size={20}/></button>{controls}</>:<p>Use the free PDF link to read the sample.</p>}
   <button className="free32" onClick={download}>Download free preview ↓</button>
  </div>
  <div className="trust32">
   <b><ShieldCheck size={19}/> One-time payment via Razorpay</b>
   <p>After confirmation, open My Library to download your PDF. We’ll also email you the access link.</p>
   <a className="buy32" href={'#'+offer}>View price and checkout <ArrowRight size={17}/></a>
   <div><a href="/methodology">Sources &amp; methodology</a><a href="/refund-policy">Refunds</a><a href="mailto:hola@refirely.com">Email support</a></div>
  </div>
  <dialog ref={dialog} aria-label="Enlarged sample" onKeyDown={e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}}>
   <header>{controls}<button aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button></header>
   <img src={src} alt={alt} loading="lazy"/>
  </dialog>
 </section>
}
