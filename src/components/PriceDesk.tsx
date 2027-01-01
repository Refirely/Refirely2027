import React,{useState,useEffect} from 'react'
import {History,Globe2,CalendarDays,ArrowRight,Layers,BookOpen,Ticket,Eye} from 'lucide-react'
import './PriceDesk.css'
type Props={user:{getIdToken():Promise<string>},origin:string,destinations:{countryId:string,name:string}[],refresh:()=>void,promotions:()=>void}
const symbols:Record<string,string>={INR:'₹',USD:'$',EUR:'€'}
const local=(n:number)=>new Date(n+19800000).toISOString().slice(0,16)
const stamp=(s:string)=>s?Date.parse(s+':00+05:30'):0
export function PriceDesk({user,origin,destinations,refresh,promotions}:Props){
 const [data,set]=useState<any>(),[book,edit]=useState<any>(),[c,currency]=useState('INR'),[panel,open]=useState(''),[msg,note]=useState(''),[busy,lock]=useState(false)
 const [start,from]=useState(''),[end,to]=useState(''),[ids,pick]=useState<string[]>([]),[value,amount]=useState('')
 function draft(s:any){
  const w=s.window?.end>Date.now()?s.window:null
  edit(structuredClone(w?.book||s.base));from(w?local(w.start):'');to(w?local(w.end):'');open('');pick([]);amount('')
 }
 async function request(save=false){
  lock(true);note('')
  try{
   const res=await fetch(origin+'/api/operations/pricing',{method:save?'POST':'GET',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},body:save?JSON.stringify({revision:data.current.revision,book,start:stamp(start),end:stamp(end),confirm:true}):undefined})
   if(!res.ok)throw Error(String(res.status))
   const d=await res.json()
   const state=save?d:d.current
   const validBook=(book:any)=>book?.overrides && Object.keys(symbols).every(key=>{
    const row=book.rates?.[key]
    return Array.isArray(row)&&row.length===5&&row.every(Number.isSafeInteger)
   })
   if(!Number.isSafeInteger(state?.revision)||!validBook(state.base)||(state.window&&!validBook(state.window.book))||
      (!save&&(!Array.isArray(d.entries)||!d.entries.every((e:any)=>validBook(e?.base)&&(!e.window||validBook(e.window.book))))))throw Error('schema')
   if(save){set({current:d,entries:[d,...data.entries].slice(0,20)});draft(d);refresh();note('Price list saved.')}
   else{set(d);draft(d.current)}
  }catch(e){note(String(e).includes('409')?'Prices changed elsewhere. Reload before editing.':'Could not confirm prices. Reload to verify before retrying.')}
  finally{lock(false)}
 }
 useEffect(()=>{request()},[origin,user])
 if(!book)return <p role="status">{msg?'Editing unavailable. The pricing service has not confirmed the current price list.':'Checking prices…'}</p>
 const rates=book.rates[c],one=rates[1],fmt=(n:number,k=c)=>symbols[k]+(n/100).toLocaleString(k==='INR'?'en-IN':'en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
 const valid=Object.keys(symbols).every(k=>{
  const [r,a,b,d,e]=book.rates[k]
  return book.rates[k].every((n:number)=>Number.isSafeInteger(n)&&n>=100&&n<=10000000)&&r>=a&&a<b&&b<d&&d<e&&b<3*a&&3*d<5*b&&e<2*d&&Object.values(book.overrides).every((v:any)=>v[k]==null||v[k]<b&&v[k]<=r&&3*v[k]>b)
 })&&(!start&&!end||start!==''&&end!==''&&stamp(start)<stamp(end)&&stamp(end)>Date.now())&&!ids.length
 function field(i:number,name:string){return <label>{name}<span className="pd-input">{symbols[c]}<input aria-label={name||[3,5,10][i-2]+' guides'} type="number" step=".01" min="1" value={rates[i]?rates[i]/100:''} onChange={e=>{const b=structuredClone(book);b.rates[c][i]=Math.round(+e.target.value*100);edit(b)}}/></span></label>}
 function apply(clear:boolean){
  const b=structuredClone(book)
  for(const id of ids){
   if(clear){delete b.overrides[id]?.[c];if(!Object.keys(b.overrides[id]||{}).length)delete b.overrides[id]}
   else b.overrides[id]={...b.overrides[id],[c]:Math.round(+value*100)}
  }
  edit(b);pick([]);amount('')
 }
 const toggle=(s:string)=>open(s===panel?'':s)
 return <fieldset disabled={busy} className="pd">
 <header><div><small>COMMERCE MANAGEMENT</small><h2>Pricing &amp; offers</h2></div><button onClick={()=>toggle('history')}><History/> Price history</button></header>
 {msg&&<p role="status">{msg}</p>}
 {panel==='history'&&<article><h3>Restore a previous draft</h3>{!data.entries.length&&'History begins with the first saved change.'}{data.entries.map((s:any)=><button key={s.revision} onClick={()=>draft(s)}>Revision {s.revision} · {fmt(s.base.rates[c][1])} base {s.window?' · scheduled':''}</button>)}</article>}
 <header><nav>{Object.keys(symbols).map(k=><button key={k} aria-pressed={c===k} onClick={()=>{currency(k);amount('');open('')}}>{symbols[k]} {k}</button>)}</nav><span><Globe2/> All destinations by default</span></header>
 <div className="pd-grid"><article>
 <h3><BookOpen/>Individual dossier</h3>
 <div className="pd-two">{field(0,'Regular price')}{field(1,'Selling price')}</div>
 <h3><Layers/>Build your collection</h3>
 <div className="pd-row"><span>Bundle</span><span>Price</span><span>Per guide</span></div>
 {[3,5,10].map((n,i)=><div key={n} className="pd-row"><b>{n} guides</b>{field(i+2,'')}<strong>{fmt(Math.round(rates[i+2]/n))}</strong></div>)}
 </article><article className="pd-look"><small><Eye/> CUSTOMER PREVIEW</small><h2>Master edition</h2><p>One country · One-time purchase</p>
 <div className="pd-big">{fmt(one)} {rates[0]>one&&<s>{fmt(rates[0])}</s>}</div>
 <h3>Bundle and save</h3>
 {[3,5,10].map((n,i)=><div className="pd-line" key={n}><b>{n} guides</b><b>{fmt(rates[i+2])}</b><strong>Save {fmt(n*one-rates[i+2])}</strong></div>)}
 <p>Savings use the standard single price before country exceptions or coupons.</p></article></div>
 <footer><button onClick={()=>toggle('countries')}><Globe2/> Country exceptions ({Object.keys(book.overrides).length})</button><button onClick={()=>toggle('dates')}><CalendarDays/> {start?'Edit schedule':'Schedule offer'}</button><button onClick={promotions}><Ticket/> Coupons</button></footer>
 {panel==='countries'&&<article><h3>Set a single price for selected destinations · {c}</h3><div className="pd-options">{destinations.map(({countryId:id,name})=><label key={id}><input type="checkbox" checked={ids.includes(id)} onChange={()=>pick(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id])}/> {name} · {fmt(book.overrides[id]?.[c]??one)}</label>)}</div><input type="number" placeholder="New price" value={value} onChange={e=>amount(e.target.value)}/><button disabled={!ids.length||!+value} onClick={()=>apply(false)}>Apply to draft</button><button onClick={()=>apply(true)}>Use default</button></article>}
 {panel==='dates'&&<article><h3>Temporary price list · India time</h3><p>Replaces the existing schedule. Base prices return automatically at the end.</p><label>Starts <input type="datetime-local" value={start} onChange={e=>from(e.target.value)}/></label><label>Ends <input type="datetime-local" value={end} onChange={e=>to(e.target.value)}/></label><button onClick={()=>{from('');to('')}}>Clear schedule</button></article>}
 {!valid&&<p role="alert">Finish country selections, check offer dates and ensure larger bundles cost less per guide in every currency.</p>}
 {panel==='review'?<article><h3>Review all currencies</h3><p>Regular / Single / 3 / 5 / 10 guides</p>{Object.keys(symbols).map(k=><p key={k}>{k} · {book.rates[k].map((n:number)=>fmt(n,k)).join(' / ')}</p>)}
 {Object.entries(book.overrides).map(([id,v]:any)=><p key={id}>{id} · {Object.keys(v).map(k=>fmt(v[k],k)).join(' / ')}</p>)}
 <p>{start?start+' to '+end+' IST. Replaces any prior schedule.':'Effective immediately. Removes any existing schedule.'} Previous orders retain their price.</p>
 <button onClick={()=>open('')}>Back</button><button className="pd-action" disabled={!valid} onClick={()=>request(true)}>Confirm prices</button></article>:<header><p>{start?'Scheduled draft · IST':'Draft · Review before publishing'}</p><button className="pd-action" disabled={!valid} onClick={()=>open('review')}>Review prices <ArrowRight/></button></header>}
 </fieldset>
}
