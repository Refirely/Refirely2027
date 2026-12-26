import React,{useState} from 'react';
import {useApp} from '../context/AppContext';
import {INITIAL_DOSSIER_DOWNLOADS} from '../data/seedDossierDownloads';
import {Monitoring} from './CommerceInsights';
import {AdminDossierDownloadsModule} from './AdminDossierDownloadsModule';
import {net,paid,money} from './commerceReports';
import type {Row} from './OrderDesk';
const seeds=new Set(INITIAL_DOSSIER_DOWNLOADS.map(r=>r.id));
const day=(s:string)=>new Date(Date.parse(s)+19800000).toISOString().slice(0,10);
export function Engagement({rows,from,to}:{rows:Row[],from:string,to:string}){
 const {activity,activityStatus,countries}=useApp();
 const [tab,select]=useState('Demand');
 const [hide,toggle]=useState(true);
 const [since,set]=useState(()=>{try{return localStorage.getItem('rf-report-start')||''}catch{return ''}});
 const start=since>from?since:from;
 const include=(s:string,email?:string)=>Number.isFinite(Date.parse(s))&&day(s)>=start&&(!to||day(s)<=to)&&(!hide||!['ganesh.indireddy@gmail.com','ganesh.photolife@gmail.com'].includes(email?.toLowerCase()||''));
 const active=activity.filter(a=>include(a.downloadedAt,a.userEmail)&&!seeds.has(a.id));
 const free=active.filter(a=>a.exportFormat!=='Country visit');
 const orders=rows.filter(r=>include(r.date,r.email));
 const sales=orders.filter(paid);
 const ids=new Set([...active.map(a=>a.countryId),...sales.map(r=>r.countryId||'portugal')]);
 const results=[...ids].map(id=>{
  const events=active.filter(a=>a.countryId===id);
  const samples=events.filter(a=>['Preview request','Contents request'].includes(a.exportFormat));
  const leads=new Set(samples.map(a=>a.userEmail?.toLowerCase()).filter(Boolean));
  const sold=sales.filter(r=>(r.countryId||'portugal')===id);
  const converted=new Set(sold.filter(r=>net(r)>0&&r.email&&samples.some(a=>a.userEmail?.toLowerCase()===r.email?.toLowerCase()&&Date.parse(a.downloadedAt)<=Date.parse(r.date))).map(r=>r.email!.toLowerCase()));
  const revenue=new Map<string,number>();
  for(const r of sold)if(r.currency)revenue.set(r.currency,(revenue.get(r.currency)||0)+net(r));
  return {id,name:countries.find(c=>c.id===id)?.name||id,views:events.filter(a=>a.exportFormat==='Country visit').length,
   previews:samples.filter(a=>a.exportFormat==='Preview request').length,contents:samples.filter(a=>a.exportFormat==='Contents request').length,
   total:samples.length,orders:sold.length,leads:leads.size,buyers:converted.size,revenue:[...revenue].map(([c,v])=>money(v,c)).join(' · ')};
 }).sort((a,b)=>b.total-a.total||b.views-a.views||b.orders-a.orders);
 return <section className="space-y-4 min-w-0">
 <div className="rounded-3xl bg-linear-to-br from-teal-50 via-white to-violet-50 border border-indigo-100 p-5 space-y-4">
 <h3 className="text-xl font-extrabold text-indigo-950">Downloads & engagement</h3>
 <div className="flex flex-wrap gap-3 text-sm items-center">
 <label>Report from <input className="rounded-lg border border-indigo-200 bg-white p-2" type="date" value={since} onChange={e=>{set(e.target.value);try{localStorage.setItem('rf-report-start',e.target.value)}catch{}}}/></label>
 <label><input type="checkbox" checked={hide} onChange={()=>toggle(!hide)}/> Exclude two test emails</label>
 </div>
 <p className="text-xs text-slate-600">This browser’s start date narrows the selected IST period. Clear it to restore history. Anonymous visits cannot be excluded by email. Paid counts cover lifetime requests for orders placed in this period.</p>
 <div className="flex flex-wrap gap-2">{['Demand','Free activity','Paid access','Archive'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>select(t)} className={'rounded-xl px-4 py-2 text-sm font-bold '+(tab===t?'bg-indigo-700 text-white':'bg-white text-indigo-800 border border-indigo-100')}>{t}</button>)}</div>
 </div>
 {tab==='Paid access'?<Monitoring rows={orders} email={false}/>:activityStatus!=='ready'?<p role="status">{activityStatus==='error'?'Activity unavailable. Check admin permissions and reload.':'Loading activity…'}</p>:
 tab==='Free activity'?<AdminDossierDownloadsModule records={free}/>:tab==='Archive'?<>
 <p className="text-sm">All stored legacy records, including any preloaded entries. Independent of report filters. These records remain in place.</p>
 <AdminDossierDownloadsModule records={activity.filter(a=>!a.id.startsWith('evt-'))}/></>:
 <div className="space-y-4">
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[['Country visits',active.length-free.length],['Free actions',free.length],['Known members',new Set(free.map(a=>a.userEmail?.toLowerCase()).filter(Boolean)).size],['Paid PDF requests',sales.reduce((v,r)=>v+(r.downloads??0),0)]].map(([label,n])=><div key={label} className="rounded-2xl p-4 bg-linear-to-br from-sky-50 to-white border border-sky-100"><div className="text-xs font-bold text-slate-600">{label}</div><strong className="text-2xl text-indigo-950">{n}</strong></div>)}</div>
 <div className="overflow-auto rounded-2xl border border-slate-200 bg-white"><table className="text-sm w-full text-left whitespace-nowrap"><caption className="p-4 text-left font-bold">Country demand by sample requests</caption>
 <thead className="bg-teal-50"><tr>{['Destination','Visits','Previews','Contents','Paid orders','Conversion','Net revenue'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead>
 <tbody>{results.map(r=><tr key={r.id} className="border-t border-slate-100">{[r.name,r.views,r.previews,r.contents,r.orders,r.leads?Math.round(100*r.buyers/r.leads)+'% ('+r.buyers+'/'+r.leads+')':'—',r.revenue||'—'].map((x,i)=><td key={i} className="p-3">{x}</td>)}</tr>)}</tbody></table>
 {!results.length&&<p className="p-4">No activity in this period.</p>}</div>
 <p className="text-xs leading-relaxed text-slate-600">Conversion counts registered sample requesters who later bought that destination within the period, excluding fully refunded purchases. Guests are excluded. Visits and free actions are client reported. File requests do not prove a saved download. Missing historic paid counters are omitted. Net revenue deducts refunds before fees.</p>
 </div>}
 </section>
}
