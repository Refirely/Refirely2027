import React,{useState} from 'react'
import {ArrowUpRight,ChevronDown,Globe2,HeartPulse,Laptop,Wallet,Compass} from 'lucide-react'
import {ordered,places,priorities,themes,type Place} from '../data/shortlist'
import './shortlist.css'
const icons=[Wallet,HeartPulse,Laptop,Compass]
const tags=['Living costs','Healthcare','Connectivity']
type Entry=typeof places[number]
const flag=(id:string)=>'/guide-art/'+id+'.png'
const images=import.meta.glob<string>('../assets/dossier-covers/*.webp',{eager:true,query:'?url',import:'default'})
const cover=(id:string)=>images['../assets/dossier-covers/'+id+'.webp']
export function FitMethod(){
 return <section id="fit-method" className="rf-method"><h3>How to read these rankings</h3>
 <p>Each position compares the same 15 destinations. We use national averages. A city, hospital or specific address may give you a different experience. Small differences in position carry little meaning.</p>
 <p>For each factor, we combine a practical benchmark (60%) and the share of the other destinations it outranks (40%). We use unrounded values and share positions on exact ties. Descriptions group each individual factor into the first five, middle five and final five. A category position combines factors, so it can differ from any single description.</p>
 <ul><li>Budget first · 65% affordability, 25% healthcare, 10% connectivity.</li><li>Healthcare first · 25% affordability, 65% healthcare, 10% connectivity.</li><li>Remote work · 40% affordability, 60% connectivity.</li><li>Balanced costs · 50% affordability, 40% healthcare, 10% connectivity.</li></ul>
 <p>Affordability uses the gap between household purchasing power conversion and the official exchange rate relative to US prices. Lower combined indicators may reflect fewer doctors, higher household spending shares or both. Healthcare gives equal importance to physician supply (capped at two per thousand people) and the share of spending households do not pay directly. Connectivity combines internet use (40%), electricity access (30%) and fixed lines (30%, capped at 30 per hundred people).</p>
 <p>Physician data are from 2020, direct health spending from 2023 and other series from 2024. We used common years across all destinations. Physician definitions vary. These indicators cannot establish quality of care, service reliability or legal eligibility. Local tips are editorial suggestions. We leave safety, relationships, climate, community, residence and mobility unranked because evidence is uneven.</p>
 <b>World Bank · World Development Indicators</b><p>{['PA.NUS.PRVT.PP','PA.NUS.FCRF','SH.MED.PHYS.ZS','SH.XPD.OOPC.CH.ZS','IT.NET.USER.ZS','EG.ELC.ACCS.ZS','IT.NET.BBND.P2'].map((k,i)=><React.Fragment key={k}><a href={'https://data.worldbank.org/indicator/'+k}>{['Purchasing power','Exchange rates','Doctors','Direct spending','Internet use','Electricity','Broadband'][i]}</a> · </React.Fragment>)}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Adapted by ReFIREly</p></section>
}
function Details({d}:{d:Entry}){
 return <div className="rf-detail"><p className="rf-summary">{d.ratings.join(" · ")}</p><div className="rf-ranks">{priorities.map(([label],j)=><div key={label}>{label}<strong>#{d.places[j]} <small>of 15</small></strong></div>)}</div>
 <div className="rf-notes">{themes.map((t,i)=><div key={t}><b>{t}</b><p>{d.guide[i+1]}</p></div>)}</div></div>
}
export function DestinationFit({id}:{id:Place}){
 const d=places.find(x=>x.id===id)!
 return <div className="rf-list rf-country"><span className="rf-eyebrow">Among 15 destinations</span><h3>{d.guide[0]}</h3><Details d={d}/><a href="/methodology#fit-method">How these rankings work ↗</a></div>
}
export function RankingBoard(){
 const [lens,setLens]=useState(0),[selection,pick]=useState<Place|null>(null)
 const list=ordered(lens)
 const open=(id:Place)=>pick(selection===id?null:id)
 return <section className="rf-list" id="destination-rankings">
 <header className="rf-top"><div className="rf-eyebrow"><Globe2 size={15}/> ReFIREly  /  15 destinations</div>
 <h2>Where would you thrive?</h2><p>Choose what matters most. Open a country to see the trade-offs behind its place.</p>
 <div className="rf-tabs">{priorities.map(([t],i)=>{const Icon=icons[i];return <button key={t} aria-pressed={lens===i} onClick={()=>{setLens(i);pick(null)}}><Icon size={17}/>{t}</button>})}</div></header>
 <div aria-live="polite" className="rf-intro"><h3>{priorities[lens][1]}</h3><p>{priorities[lens][2]}</p></div>
 <div className="rf-winners">{list.slice(0,3).map(d=><button className="rf-hero" key={d.id} aria-expanded={selection===d.id} onClick={()=>open(d.id)}>
 <span className="rf-photo"><img src={cover(d.id)} alt=""/><b>#{d.places[lens]}</b></span>
 <span className="rf-content"><strong><img src={flag(d.id)} alt=""/>{d.name}<ArrowUpRight size={18}/></strong>
 <em>{d.ratings[lens===2?2:lens===1?1:0]}</em><span>{d.guide[0]}</span>
 <small>{lens===2?d.guide[2]:lens===1?'Compare specialist access locally. National averages do not guarantee insurance coverage.':d.guide[1]}</small></span></button>)}</div>
 {list.slice(0,3).filter(d=>selection===d.id).map(d=><div key={d.id} className="rf-open"><h3>{d.name} · {d.guide[0]}</h3><Details d={d}/></div>)}
 <div className="rf-table"><div className="rf-line rf-head"><span>Rank</span><span>Destination</span>{tags.map(t=><span key={t}>{t}</span>)}</div>
 {list.slice(3).map(d=><div key={d.id}><button className="rf-line" onClick={()=>open(d.id)} aria-expanded={selection===d.id}><b>#{d.places[lens]}</b><strong><img src={flag(d.id)} alt=""/>{d.name}</strong>{d.ratings.map((t,i)=><span key={t}><small>{tags[i]} · </small>{t}</span>)}<ChevronDown size={16}/></button>{selection===d.id&&<Details d={d}/>}</div>)}</div>
 <details className="rf-about"><summary>Methodology, data years & sources</summary><FitMethod/></details>
 </section>
}
