import {CollectionOffer} from './CollectionOffer'
import React,{useEffect,useState} from 'react'
import {ArrowRight,NotebookPen,Globe2,Sparkles} from 'lucide-react'
import {auth} from '../firebase'
import {useApp} from '../context/AppContext'
import type {Country} from '../types'
import {places} from '../data/shortlist'
import {matchesContinentFilter} from '../utils/continents'
import {CountryThumbnail} from './CountryThumbnail'
import {accountOrigin,accountEnabled} from './AccountLibrary'
import {loadDossiers} from './dossierClient'
import {money,type Release} from './CommercialCatalog'

export function RelatedDossiers({country,items,paused,ready,eligible}:{eligible?:boolean,country:Country,items:Map<string,Release>,paused:string[],ready:boolean}){
 const {countries,currentPersona,selectedRegion,selectedClimate,dossierDisplayCurrency,currentUserId}=useApp()
 const [library,setLibrary]=useState<{id:string,ids:Set<string>}>()
 useEffect(()=>{
   if(!accountEnabled)return
   let request:AbortController|undefined
   const off=auth.onAuthStateChanged(user=>{
     request?.abort()
     setLibrary(undefined)
     if(!user?.emailVerified)return
     request=new AbortController()
     const {signal}=request
     loadDossiers(signal,user,accountOrigin).then(data=>{
       if(!signal.aborted)setLibrary({id:user.uid,ids:new Set(data.orders.filter(o=>['Ready','Processing'].includes(o.status)).map(o=>o.countryId))})
     }).catch(()=>{}) // A library outage must not break the purchase page.
   })
   return ()=>{request?.abort();off()}
 },[currentUserId])
 const nomad=currentPersona==='nomad'
 const owned=library?.id===auth.currentUser?.uid?library?.ids:undefined
 const picks=ready?countries.flatMap(c=>{
   const product=items.get(c.id)
   if(!product||c.id===country.id||paused.includes(c.id)||owned?.has(c.id))return []
   const rank=places.find(p=>p.id===c.id)?.places[nomad?1:0]
   const a=c.costOfLiving.monthlyBudgetSingleUSD,b=country.costOfLiving.monthlyBudgetSingleUSD
   const costFit=a>0&&b>0?Math.min(a,b)/Math.max(a,b):0
   const nearby=c.region===country.region,climate=c.climate.category===country.climate.category
   const regionMatch=selectedRegion!=='All'&&matchesContinentFilter(c,selectedRegion)
   const climateMatch=selectedClimate!=='All'&&c.climate.category===selectedClimate
   const score=35*(rank?1-(rank-1)/places.length:0)+25*costFit+10*Number(nearby)+10*Number(climate)+5*Number(regionMatch)+5*Number(climateMatch)
   const reason=climateMatch?'Matches your climate preference':regionMatch?'In your selected region':nearby&&climate?'Similar climate in the same region':costFit>=.87?'Similar monthly spending plan':climate?'Similar climate':nearby?'Another option in this region':nomad?'Compare remote work options':'Compare retirement options'
   return [{c,product,score,reason}]
 }).sort((a,b)=>b.score-a.score||a.c.name.localeCompare(b.c.name)).slice(0,4):[]
 return <section id="chapters" className="space-y-8 scroll-mt-24">
   {eligible&&ready&&items.has(country.id)&&!owned?.has(country.id)&&!paused.includes(country.id)&&<CollectionOffer product={items.get(country.id)!}/>}
   <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-violet-50 via-white to-teal-50 p-5 sm:p-7">
     <div className="flex flex-wrap items-center gap-3">
       <Sparkles className="text-violet-600" aria-hidden/>
       <h2 className="font-extrabold text-xl text-slate-900">Personalise your dossier</h2>
       <span className="rounded-full bg-violet-100 px-3 py-1 font-bold text-xs text-violet-800">Coming soon</span>
     </div>
     <p className="mt-2 text-sm text-slate-600">Your purchase includes the complete Master PDF. These optional additions are still in development.</p>
     <div className="mt-4 grid gap-3 sm:grid-cols-2">
       {[[Globe2,'Customised for You','Guidance based on your nationality and residence, including consular contacts.'],[NotebookPen,'Personal Readiness & Journal','Add your own relocation priorities and private planning notes.']].map(([Icon,title,detail])=>
         <div key={String(title)} className="flex gap-3 rounded-2xl bg-white p-4 border border-indigo-100">
           <Icon className="shrink-0 text-teal-700" aria-hidden/><div><h3 className="font-bold text-slate-800">{String(title)}</h3><p className="text-sm text-slate-600 mt-1">{String(detail)}</p></div>
         </div>)}
     </div>
   </div>
   {picks.length>0&&<div>
     <h2 className="font-extrabold text-2xl tracking-tight text-slate-900 mb-4">You may also like these destinations</h2>
     <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-4">
       {picks.map(({c,product,reason})=><a key={c.id} href={'/dossier/'+c.id} className="group rounded-2xl border border-teal-100 bg-white shadow-sm overflow-hidden flex flex-col motion-safe:transition-transform motion-safe:hover:-translate-y-1 hover:shadow-md">
         <CountryThumbnail country={c} className="aspect-[16/10]" hideLandmarkLabel/>
         <div className="p-3 sm:p-4 flex flex-col grow gap-2">
           <h3 className="font-extrabold text-slate-900">{c.name}</h3>
           <p className="text-xs text-slate-600 grow">{reason}</p>
           <span className="text-teal-800 font-bold text-sm flex items-center justify-between">{money(product.prices,dossierDisplayCurrency)} <ArrowRight size={16}/></span>
         </div>
       </a>)}
     </div>
   </div>}
 </section>
}
