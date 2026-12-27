import React,{useRef} from 'react'
import {DossierBookShowcase,type DossierBookShowcaseProps} from './DossierBookShowcase'
import {useReleases,money} from './CommercialCatalog'
import {accountOrigin} from './AccountLibrary'
import {CountryThumbnail} from './CountryThumbnail'
import {funnel} from '../utils/growth'

export function CountryGuideOffer(props:DossierBookShowcaseProps){
 const {country,onOpenEdition}=props
 const {state,items,paused}=useReleases()
 const guide=items.get(country.id)
 const modal=useRef<HTMLDialogElement>(null)
 const [sample,show]=React.useState(false)
 if(state!=='ready'||!guide||paused.includes(country.id))return <DossierBookShowcase {...props}/>
 const url=country.id==='portugal'?'/dossiers/portugal/v1.0/preview.pdf':accountOrigin+'/api/samples/'+country.id+'/preview'
 return <section className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-teal-50 border border-teal-100 overflow-hidden">
   <div className="grid sm:grid-cols-[35%_1fr]">
    <CountryThumbnail country={country} hideLandmarkLabel className="w-full min-h-40 h-full"/>
    <div className="p-5 space-y-3 text-slate-700">
     <span className="uppercase text-xs tracking-widest font-bold text-teal-700">Master edition · {guide.pages} pages</span>
     <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Take your {country.name} plan with you</h2>
     <p>Keep residency guidance, healthcare research and planning worksheets together in one downloadable PDF.</p>
     <b>{money(guide.prices,'INR')} · {money(guide.prices,'USD')} · {money(guide.prices,'EUR')}</b>
     <p className="text-xs">Final currency depends on billing country.</p>
     <div className="flex flex-wrap gap-2">
      <button className="rounded-2xl py-3 px-4 text-white font-bold bg-gradient-to-r from-indigo-600 to-sky-700" onClick={onOpenEdition}>Get the guide →</button>
      <button className="rounded-2xl py-3 px-4 text-indigo-800 font-bold border border-indigo-200" onClick={()=>{show(true);modal.current?.showModal();funnel('preview_request',country.id)}}>Free preview</button>
     </div>
    </div>
   </div>
   <dialog ref={modal} aria-label={country.name+' free preview'} onClose={()=>show(false)} className="m-auto rounded-2xl p-4 w-[92vw] max-w-3xl backdrop:bg-slate-900/40">
    <div className="flex justify-between p-3"><a className="text-indigo-700 underline" href={url} target="_blank" rel="noopener">Open sample PDF ↗</a><button onClick={()=>modal.current?.close()}>Close</button></div>
    {sample&&<object aria-label="Preview PDF" className="w-full h-[65vh]" data={url} type="application/pdf">Use the link above to view the PDF.</object>}
   </dialog>
   <div className="fixed bottom-0 left-0 right-24 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] bg-white z-40 sm:hidden">
    <button className="w-full rounded-2xl p-3 bg-indigo-700 text-white font-bold" onClick={onOpenEdition}>View Master guide →</button>
   </div>
 </section>
}
