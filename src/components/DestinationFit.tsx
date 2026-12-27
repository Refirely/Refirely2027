import routeReview from '../data/routeReview.json'
import {LifeMethod,LifeDetails} from "./LifeExplore"
import React,{useState} from 'react'
import {ArrowUpRight,ChevronDown,Globe2,HeartPulse,Laptop,Wallet,Compass} from 'lucide-react'
import {ordered,places,priorities,themes,type Place} from '../data/shortlist'
import './shortlist.css'
const icons=[Wallet,HeartPulse,Laptop,Compass]
type Entry=typeof places[number]
const flag=(id:string)=>'/guide-art/'+id+'.png'
const images=import.meta.glob<string>('../assets/dossier-covers/*.webp',{eager:true,query:'?url',import:'default'})
const cover=(id:string)=>images['../assets/dossier-covers/'+id+'.webp']
const count=(i:number)=>places.filter(x=>x.places[i]).length
export function FitMethod(){
 return <section className="rf-method"><h3>How the comparison works</h3><LifeMethod/>
 <p>Compare 15 destinations. Each profile uses nine factors and one of the two residence routes. A missing route leaves that profile unranked. It does not imply ineligibility. Rankings can change when the comparison set changes.</p>
 <div className="rf-notes">{priorities.slice(2).map(([title,,desc],i)=><div key={title}><b>{title}</b><p>{desc}</p><small>Retiree {[20,20,15,15,0,5,10,5,5,5][i]}% · Nomad {[20,10,15,0,15,20,8,4,4,4][i]}%</small></div>)}</div>
 <p>For each factor, 60% comes from a fixed benchmark and 40% from the share of other rated destinations it outranks, counting peers tied with it halfway. Ties share a position. Only the fixed benchmark determines the description, from Exceptional through Excellent, Very good, Good with considerations and Requires careful planning.</p>
 <details><summary>Benchmarks and evidence limits</summary>
 <p>Prices favour lower household price levels between one fifth and parity with the US. Health uses 65% service coverage and 35% the share of spending paid indirectly. Safety uses 65% intentional homicide and 35% road mortality, with each contribution halving at 10 and 20 deaths per 100,000 respectively. These are editorial reference points. Consult local guidance for current risks.</p>
 <p>Residence routes distinguish ordinary qualifying income, additional conditions such as occupation or stay limits, and substantial tied capital. Country sources include secondary explainers. Confirm eligibility with the issuing authority. Digital access uses internet use (40%), electricity (30%) and subscriptions up to 30 per 100 people (30%).</p>
 <p>Community combines recurring activity ideas in our city guides (60%) and migrant share up to 10% (40%). Social variety counts suggestions involving exercise, culture, food, learning and community. These editorial measures favour more detailed guides.</p>
 <p>Environment balances months averaging 12–27 °C in the example city with national PM2.5 from 5 to 30 µg/m³. Transport distinguishes flexible local rides, scheduled buses and urban rail or tram service. It is a city example. These are editorial preferences, with limited evidence on pedestrian access.</p></details>
 <p>WHO service coverage and road mortality (2023), intentional homicide (2021) · NASA Langley Research Center POWER climatology 2.10.2 (2001–25, accessed 27 Dec 2026), funded by the NASA Earth Science Division · World Bank WDI (2024 except spending and air quality, 2023). Adapted by ReFIREly.</p>
 {['UHC_INDEX_REPORTED','VIOLENCE_HOMICIDERATE','RS_198'].map(k=><a key={k} href={'https://ghoapi.azureedge.net/api/'+k}>{k} · </a>)}
 {['PA.NUS.PRVT.PP','PA.NUS.FCRF','SH.XPD.OOPC.CH.ZS','IT.NET.USER.ZS','EG.ELC.ACCS.ZS','IT.NET.BBND.P2','SM.POP.TOTL.ZS','EN.ATM.PM25.MC.M3'].map(k=><a key={k} href={'https://data.worldbank.org/indicator/'+k}>{k} · </a>)}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></section>
}
function Details({d}:{d:Entry}){
 return <div className="rf-detail"><p className="rf-summary">{d.route}</p><div className="rf-ranks">{priorities.map(([label],j)=><div key={label}>{label}<strong>{d.places[j]?'#'+d.places[j]+' of '+count(j):'Unranked'}</strong>{j>=2&&<small>{d.factors[j-2]}</small>}</div>)}</div>
 <h4>Local example · {d.city}</h4>
 <div className="rf-notes">{themes.map((t,i)=><div key={t}><b>{t}</b><p>{d.guide[i+1]}</p></div>)}</div>
 <details><summary>Country sources</summary>{d.sources.map(([t,url])=><p key={t}><a href={url}>{t}</a></p>)}</details></div>
}
export function DestinationFit({id}:{id:Place}){
 const d=places.find(x=>x.id===id)!
 return <div className="rf-list rf-country"><span className="rf-eyebrow">Among 15 destinations</span><h3>{d.guide[0]}</h3><Details d={d}/><aside className="my-4 rounded-2xl bg-teal-50 p-5 text-slate-800"><strong>Before you apply · 27 Dec 2026</strong><p className="my-2">{routeReview[id].note}</p><a href={routeReview[id].url} target="_blank" rel="noopener noreferrer">Read the application source ↗</a></aside><LifeDetails id={id}/><a href="/methodology#fit-method">How these rankings work ↗</a></div>
}
export function RankingBoard(){
 const [lens,setLens]=useState(0),[selection,pick]=useState<Place|null>(null)
 const list=ordered(lens)
 const columns=lens<2?[lens+3,0,lens?5:1]:[lens-2,...[0,1,5].filter(i=>i!==lens-2).slice(0,2)]
 const tags=columns.map(i=>priorities[i+2][0])
 const open=(id:Place)=>pick(selection===id?null:id)
 return <section className="rf-list" id="destination-rankings">
 <header className="rf-top"><div className="rf-eyebrow"><Globe2 size={15}/> ReFIREly  /  15 destinations</div>
 <h2>Where would you thrive?</h2><p>Choose what matters most. Open a country to see the trade-offs behind its place.</p>
 <div className="rf-tabs">{priorities.map(([t],i)=>{const Icon=icons[i%4];return <button key={t} aria-pressed={lens===i} onClick={()=>{setLens(i);pick(null)}}><Icon size={17}/>{t}</button>})}</div></header>
 <div aria-live="polite" className="rf-intro"><h3>{priorities[lens][1]}</h3><p>{priorities[lens][2]} {count(lens)} ranked. {count(lens)<15&&"A dash means the route is unconfirmed."}</p></div>
 <div className="rf-winners">{list.slice(0,3).map(d=><button className="rf-hero" key={d.id} aria-expanded={selection===d.id} onClick={()=>open(d.id)}>
 <span className="rf-photo"><img src={cover(d.id)} alt=""/><b>{d.places[lens]?"#"+d.places[lens]:"—"}</b></span>
 <span className="rf-content"><strong><img src={flag(d.id)} alt=""/>{d.name}<ArrowUpRight size={18}/></strong>
 <em>{lens<2?d.guide[0]:d.factors[lens-2]}</em><span>{lens<2?"Residence and work":d.city}</span>
 <small>{lens<2?d.route:priorities[lens][2]}</small></span></button>)}</div>
 {list.slice(0,3).filter(d=>selection===d.id).map(d=><div key={d.id} className="rf-open"><h3>{d.name} · {d.guide[0]}</h3><Details d={d}/></div>)}
 <div className="rf-table"><div className="rf-line rf-head"><span>Rank</span><span>Destination</span>{tags.map(t=><span key={t}>{t}</span>)}</div>
 {list.slice(3).map(d=><div key={d.id}><button className="rf-line" onClick={()=>open(d.id)} aria-expanded={selection===d.id}><b>{d.places[lens]?"#"+d.places[lens]:"—"}</b><strong><img src={flag(d.id)} alt=""/>{d.name}</strong>{columns.map(j=>d.factors[j]).map((t,i)=><span key={i}><small>{tags[i]} · </small>{t}</span>)}<ChevronDown size={16}/></button>{selection===d.id&&<Details d={d}/>}</div>)}</div>
 <details className="rf-about"><summary>Methodology, data years & sources</summary><FitMethod/></details>
 </section>
}
