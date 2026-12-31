import {ReleaseArtwork} from './ReleaseArtwork'
import React from 'react'
import {ArrowUpRight,ArrowRight,BookOpen,Compass} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {money,useReleases,type Release} from './CommercialCatalog'
import {SaveEdition} from './ReadingList'
import type {Country} from '../types'
import type {DossierCurrency} from '../types/dossierCatalog'
import './shelf.css'
const art=import.meta.glob('../assets/dossier-covers/*.webp',{eager:true,import:'default'}) as Record<string,string>
const artwork=(id:string)=>art['../assets/dossier-covers/'+id+'.webp']
export const featured=['portugal','thailand','spain','colombia']
function GuideFlag({value}:{value:string}){
 const chars=Array.from((value||'').trim())
 if(chars.length!==2)return null
 const code=chars.map(c=>{
   const n=c.codePointAt(0)!
   return n>=0x1f1e6 && n<=0x1f1ff ? String.fromCharCode(n-0x1f1e6+97) : c
 }).join('').toLowerCase()
 if(!/^[a-z]{2}$/.test(code))return null
 return <img key={code} alt="" aria-hidden="true" src={'https://flagcdn.com/w80/'+code+'.png'}
   loading="lazy" decoding="async" referrerPolicy="no-referrer"
   style={{display:'inline-block',height:'0.88em',width:'auto',verticalAlign:'-0.06em',borderRadius:'0.106em',boxShadow:'0 0 0 1px #162c4814'}}
   onError={e=>{e.currentTarget.style.display='none'}}/>
}
export function GuideCard({country,release,currency,store=false}:{country:Country,release:Release,currency:DossierCurrency,store?:boolean}){
 const {countryId:id,pages,prices,regular,name}=release
 const sale=regular[currency]>prices[currency]
 return <article className="guide31">
  <a className="open31" href={'/dossier/'+encodeURIComponent(id)}>
   <div className="art31"><ReleaseArtwork release={release}/>
    <div><b>Master edition</b>{sale&&<b>On sale</b>}</div></div>
   <div className="info31"><h3><GuideFlag value={country.flag}/> {name}</h3>
    <small>{pages} pages · PDF</small>
    <div className="price31">{money(prices,currency)}{sale&&<s>{money(regular,currency)}</s>}<ArrowUpRight size={17} aria-hidden/></div>
   </div>
  </a>
  {store&&<div className="links31"><a href={'/dossier/'+id}>Free preview &amp; contents</a><div><a href={'/country/'+id}>Country</a><SaveEdition id={id} name={name} compact/></div></div>}
 </article>
}
export function CoverFan(){
 return <div className="fan31" aria-hidden>{['thailand','spain','portugal'].map(k=><img key={k} src={artwork(k)} alt=""/>)}</div>
}
export function StartHere({start}:{start:()=>void}){
 const {countries,dossierDisplayCurrency,dossierStoreSettings}=useApp()
 const {items,state,paused}=useReleases()
 const available=[...items.values()].filter(x=>!paused.includes(x.countryId))
 const show=dossierStoreSettings.storefrontEnabled
 const ready=state==='ready'&&available.length>0
 return <section className="start31">
  <div className="hero31">
   <div><div className="kicker31"><Compass size={16}/> Retirement &amp; remote work</div>
    <h1>Where could you <span>retire or work remotely?</span></h1>
    <p>Find destinations that fit your budget, then explore local costs, visas and daily life.</p>
    <div className="act31"><button type="button" onClick={start}>Take the quiz <ArrowRight size={17}/></button>
    {show&&<a href="/dossiers"><BookOpen size={17}/> Browse dossiers</a>}</div>
   </div>
   <CoverFan/>
  </div>
  {show&&<><div className="bar31"><h2>Country <span>dossiers</span></h2><a href="/dossiers">View all{ready?' '+available.length:''} <ArrowRight size={16}/></a></div>
  {ready&&<div className="shelf31 home31">{[...available].sort((a,b)=>rank(a.countryId)-rank(b.countryId)).slice(0,4).map(release=>{
   const country=countries.find(c=>c.id===release.countryId)
   return country?<GuideCard key={country.id} {...{country,release}} currency={dossierDisplayCurrency}/>:null
  })}</div>}</>}
  <div className="short31"><a href="/explore">Explore destinations →</a><a href="/compare">Compare countries →</a></div>
 </section>
}
export function rank(id:string){const i=featured.indexOf(id);return i<0?100:i}
