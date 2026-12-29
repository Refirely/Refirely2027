import React,{useState,useEffect,useRef} from 'react'
import {accountOrigin} from './AccountLibrary'
import type {Release} from './CommercialCatalog'

import {guideCover,mediaURL} from './guideCover'
type Edition={country:string,version:string,key:string,month:string}
export function GuidePreview({release}:{release:Release}){
 const {countryId:id,name,version}=release
 const [edition,set]=useState<Edition>()
 const [page,select]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const base='/guide-media/'+encodeURIComponent(id)+'/'
 const sample=accountOrigin+'/api/samples/'+encodeURIComponent(id)+'/preview'
 useEffect(()=>{
   const c=new AbortController()
   set(undefined)
   if(release.media){
     set({...release.media,country:id,version})
     return ()=>c.abort()
   }
   fetch(base+'edition.json',{signal:c.signal,cache:'no-cache'}).then(r=>r.json()).then(d=>{
     if(!c.signal.aborted&&d.country===id&&d.version===version&&/^[a-f0-9]{20}$/.test(d.key)&&/^20\d\d-(0[1-9]|1[012])$/.test(d.month))set(d)
   }).catch(()=>{})
   return ()=>c.abort()
 },[base,id,version,release.revision,release.media?.key,release.media?.month])
 const current=edition?.country===id&&edition?.version===version?edition:undefined
 const month=current?.month??release.media?.month
 const label=month?new Date(month+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})+' edition · ':''
 const image=release.media?mediaURL(id,release.media.key):base+current?.key+'/'
 return <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 sm:p-7 space-y-4">
  <p className="text-sm font-bold text-teal-800">{label}{version}</p>
  <h2 className="text-2xl font-extrabold text-slate-900">Inside the {name} guide</h2>
  {current?<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">{[1,2,3,4,5,6].map(n=>
    <button key={n} type="button" aria-label={'Enlarge preview page '+n} onClick={()=>{select(n);dialog.current?.showModal()}}>
      <img className="rounded-xl shadow-sm w-full" alt={'Page '+n} loading="lazy" width="320" height="452" src={image+'thumb-'+n+'.webp'} onError={()=>set(undefined)}/>
    </button>)}</div>:guideCover(id,false)&&<a href={sample} target="_blank" rel="noopener noreferrer" className="block"><img src={guideCover(id,false)} loading="lazy" alt={'Preview '+name} className="w-full rounded-2xl object-cover max-h-72"/></a>}
  <a className="inline-block text-indigo-700 font-bold underline" href={sample} target="_blank" rel="noopener noreferrer">Open free PDF preview ↗</a>
  <dialog aria-label={name+' preview'} ref={dialog} className="m-auto rounded-2xl p-3 backdrop:bg-slate-950/75 max-w-[95vw]" onKeyDown={e=>{if(e.key==='ArrowLeft')select(Math.max(1,page-1));if(e.key==='ArrowRight')select(Math.min(6,page+1))}}>
    <div className="flex justify-between items-center gap-3 text-sm font-bold min-h-12"><button type="button" disabled={page===1} onClick={()=>select(page-1)}>Previous</button>{page} / 6<button type="button" disabled={page===6} onClick={()=>select(page+1)}>Next</button><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
    {current&&page>0&&<img className="max-h-[78dvh] object-contain max-w-full" alt={'Preview page '+page} src={image+page+'.webp'} onError={()=>{dialog.current?.close();set(undefined)}}/>}
  </dialog>
 </section>
}
