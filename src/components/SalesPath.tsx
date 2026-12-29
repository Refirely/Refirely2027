import React,{useState} from 'react'
import {parseCsv} from './commerceReports'
import './sales63.css'

const stages=[['plan_view','Planning page'],['sample_zoom','Sample enlarged'],['guide_click','Guide link'],['view_item','Dossier viewed'],['checkout_sign_in','Sign-in started'],['checkout_return','Signed in'],['begin_checkout','Checkout opened'],['purchase','Purchase recorded'],['library_download','Library download']]
const dims=['Country ID','Session source','Session campaign','Device category','Country','Product type','New / returning']
type Item={name:string,count:number,fields:string[]}
const example=stages.map(([name],i)=>({name,count:[240,121,86,80,36,30,18,4,3][i],fields:['thailand','google','Thailand Search','mobile','India','single','new']}))
export function readEvents(text:string){
 const data=parseCsv(text), key=(x:string)=>x.toLowerCase().replace(/[^a-z0-9]/g,'')
 const start=data.findIndex(r=>r.map(key).includes('eventname'))
 if(start<0)throw Error('Include Event name and Event count in the export.')
 const h=data[start].map(key), event=h.indexOf('eventname'), count=h.indexOf('eventcount')
 if(count<0)throw Error('Use Event count, not total users.')
 const items:Item[]=[]
 for(const r of data.slice(start+1)){
  if(!stages.some(s=>s[0]===r[event]))continue
  const n=r[count]||''
  if(!/^([0-9]+|[0-9]{1,3}(,[0-9]{3})+)$/.test(n)||!Number.isSafeInteger(Number(n.replaceAll(',',''))))throw Error('Invalid event count. Check your CSV.')
  items.push({name:r[event],count:Number(n.replaceAll(',','')),fields:dims.map(k=>r[h.indexOf(key(k))]||'')})
 }
 if(!items.length)throw Error('No matching journey events found.')
 return items
}
export function SalesPath({demo=false}:{demo?:boolean}){
 const [rows,set]=useState<Item[]>(demo?example:[]),[filters,pick]=useState<string[]>([]),[message,note]=useState('')
 const selected=rows.filter(r=>filters.every((f,i)=>!f||f===r.fields[i]))
 const counts=stages.map(([k])=>selected.filter(r=>r.name===k).reduce((v,r)=>v+r.count,0))
 const max=Math.max(1,...counts),options=dims.map((_,i)=>[...new Set(rows.map(r=>r.fields[i]).filter(Boolean))].sort())
 return <section className="path63">
 <div className="cap63">{demo?'Illustrative data · Not live sales':'Commerce · Consented GA4 events'}</div>
 <h2>From first visit to download</h2>
 <p>Event counts for the imported period. Visitors can repeat or skip steps. Use the order report below to verify revenue and refunds.</p>
 <div className="filters63"><label className="load63">Import GA4 CSV<input type="file" accept=".csv" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return
 try{if(f.size>3000000)throw Error('Choose a CSV smaller than 3 MB.');const result=readEvents(await f.text());set(result);pick([]);note('Loaded '+f.name+' · '+result.length+' rows')}
 catch(err){set([]);pick([]);note((err as Error).message)}
 }}/></label>
 {dims.map((d,i)=>options[i].length>0&&<label key={d}>{d}<select value={filters[i]||''} onChange={e=>{const next=filters.slice();next[i]=e.target.value;pick(next)}}><option value="">All</option>{options[i].map(o=><option key={o}>{o}</option>)}</select></label>)}</div>
 <div role="status">{message}</div>
 {rows.length>0?<>{stages.map(([k,label],i)=><div className="step63" key={k}><span>{label}</span><div><i style={{width:counts[i]*100/max+'%'}}/></div><strong>{counts[i].toLocaleString()}</strong></div>)}
 <button onClick={()=>{pick([]);set([]);note('')}}>Clear import</button></>:<p>No events imported yet. Missing data does not mean zero sales.</p>}
 <details><summary>How to prepare your report</summary>Export one GA4 exploration as CSV with Event name and Event count. Optional columns are {dims.join(', ')}. Register country_id and product_type as event dimensions first. Use the same dates as Orders and exclude test traffic in GA4. Include one table without subtotals. Filter options come from the file. Missing event rows show 0. Files stay in this browser tab.</details>
 </section>
}
