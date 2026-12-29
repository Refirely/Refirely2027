import {orderCsv,saveCsv,stamp} from './commerceReports';
import {Download, RefreshCw, Search} from 'lucide-react';
import {secondary,control} from './CommerceUi';
import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';

export type Row={
  email?:string; payment?:string; countryId?:string; downloads?:number|null; lastDownload?:string|null;
  refundDelivery?:string; attempts?:number; refundAttempts?:number;
  id:string;edition:string;order:string;date:string;total:string;delivery:string;recovery:boolean;access?:string;currency?:string;amount?:number;refundAmount?:number};
export type Summary={orders:number;customers:number;counts:Record<string,number>;currencies:Record<string,{gross:number;refunds:number;net:number;captured:number}>};
type Report={records:Row[];summary?:Summary};
type Access={user?:User|null;origin:string};
export const paymentName=(key:string)=>key==='ready'?'Paid':key[0]?.toUpperCase()+key.slice(1);

export async function fetchOrders(user:User,origin:string,range:string,signal:AbortSignal):Promise<Report>{
  for(const renew of [false,true]){
    const token=await user.getIdToken(renew)
    if(signal.aborted)throw Error('cancelled')
    const response=await fetch(origin+'/api/operations/orders'+range,{signal,
      headers:{Authorization:'Bearer '+token},redirect:'error',credentials:'omit',cache:'no-store'})
    if(response.status===401&&!renew)continue
    if(!response.ok)throw Error(String(response.status))
    const report=await response.json()
    if(!Array.isArray(report?.records))throw Error('format')
    return report
  }
  throw Error('401')
}
export function useOrders({user,origin}:Access,range:string){
  const [result,set]=useState<{range:string;uid:string;origin:string;report?:Report;error?:string;reauth?:boolean}>()
  const [version,retry]=useState(0)
  useEffect(()=>{
    set(undefined)
    if(!user)return
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort('timeout'),25000)
    let active=true
    const key={uid:user.uid,range,origin}
    fetchOrders(user,origin,range,controller.signal).then(report=>{
      if(active)set({...key,report})
    }).catch(e=>{
      if(!active)return
      const status=e instanceof Error?e.message:''
      const reauth=status==='401'||status==='403'||['auth/user-token-expired','auth/invalid-user-token','auth/user-disabled'].includes(e?.code)
      const error=status==='403'?'This Google account does not have order access. Choose the authorised administrator account.':
        reauth?'Sign in again to verify your administrator session.':
        status==='400'?'The selected date range could not be processed. Choose another range.':
        controller.signal.aborted?'The order request timed out. Refresh orders to retry.':
        'Orders could not be loaded. Check your connection and retry.'
      set({...key,reauth,error})
    }).finally(()=>clearTimeout(timer))
    return ()=>{active=false;clearTimeout(timer);controller.abort()}
  },[user,origin,version,range])
  const current=user&&result?.uid===user.uid&&result?.origin===origin&&result?.range===range?result:undefined
  return {report:current?.report,reauth:current?.reauth,message:!user?'Sign in with the verified administrator account to view orders.':current?.error||(current?.report?'':'Loading orders…'),refresh:()=>retry(x=>x+1)}
}

// The private pilot also uses this standalone list without sales reporting.
export function OrderDesk(props:Access){
  const {report,message,refresh}=useOrders(props,'');
  return <section className="space-y-4">
    <button className={secondary} onClick={refresh}><RefreshCw size={16}/>Refresh orders</button>
    {message?<p role="status">{message}</p>:report&&<OrderList rows={report.records}/>}
  </section>;
}

const paymentStyle:Record<string,string>={
  ready:'bg-teal-50 text-teal-800',failed:'bg-rose-50 text-rose-800',
  refunded:'bg-purple-50 text-purple-800','partially refunded':'bg-orange-50 text-orange-900',
};
const pageSize=20;

export function OrderList({rows,initial='',email=false}:{rows:Row[];initial?:string;email?:boolean}){
  const [term,search]=useState('');
  const [status,choose]=useState(initial);
  const [currency,select]=useState('');
  const [delivery,mail]=useState('');
  const [oldest,sort]=useState(false);
  const [page,go]=useState(0);
  const visible=rows.filter(row=>
    (!status||row.order===status)&&(!currency||row.currency===currency)&&(!delivery||row.delivery===delivery)&&
    [row.id,row.order,paymentName(row.order),row.delivery,row.edition,row.access,row.email,row.payment,row.refundDelivery].join(' ').toLowerCase().includes(term.trim().toLowerCase()));
  if(oldest)visible.reverse();
  const last=Math.max(0,Math.ceil(visible.length/pageSize)-1);
  const index=Math.min(page,last);
  const filters=[
    {name:'Payment',value:status,set:choose,options:rows.map(r=>r.order)},
    {name:'Delivery',value:delivery,set:mail,options:rows.map(r=>r.delivery)},
    {name:'Currency',value:currency,set:select,options:rows.map(r=>r.currency)}
  ];
  return <section aria-label="Order support" className="space-y-4">
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold text-slate-600" onChange={()=>go(0)}>
      <label className="col-span-2 sm:col-span-4">Find an order
        <span className="relative block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16}/>
        <input className={control} style={{paddingLeft:'2.5rem'}} type="search" placeholder="Reference, email, status or edition" value={term} onChange={e=>search(e.target.value)}/></span>
      </label>
      {filters.map(f=><label key={f.name}>{f.name}
        <select className={control} value={f.value} onChange={e=>f.set(e.target.value)}>
          <option value="">All</option>
          {[...new Set([...f.options,f.value].filter((value): value is string => !!value))].sort().map(v=><option key={v} value={v}>{f.name==='Payment'?paymentName(v):v}</option>)}
        </select>
      </label>)}
      <label>Order date<select className={control} value={oldest?'asc':'desc'} onChange={e=>sort(e.target.value==='asc')}>
        <option value="desc">Newest first</option><option value="asc">Oldest first</option>
      </select></label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
      <p role="status">{visible.length} of {rows.length} orders</p>
      {visible.length>0&&visible[0].amount!=null&&<button className="flex gap-1 items-center text-indigo-700 hover:underline" onClick={()=>saveCsv('orders',orderCsv(visible))}><Download size={14}/>Export filtered CSV</button>}
      <button className="text-indigo-700 hover:underline" onClick={()=>{choose('');mail('');select('');search('');sort(false);go(0)}}>Reset filters</button>
    </div>
    {!visible.length&&<p className="rounded-xl p-6 text-center text-sm bg-slate-50">No orders match this view.</p>}
    <div className="divide-y divide-slate-100">
      {visible.slice(index*pageSize,(index+1)*pageSize).map(row=><article key={row.id} className="grid sm:grid-cols-[1fr_auto] items-center py-4 gap-3 text-xs">
        <div className="min-w-0">
          <h4 className="font-extrabold text-sm">{row.edition}</h4>
          {row.email&&<p className="font-semibold text-slate-700 break-all mt-1">{row.email}</p>}
          <p className="text-slate-600 mt-1">{row.date} · <span className="font-mono break-all select-all">{row.id}</span></p>
          {row.payment&&<p className="font-mono break-all select-all text-slate-600">{row.payment}</p>}
        </div>
        <span className="font-bold text-base sm:text-right tabular-nums">{row.total}
          {!!row.refundAmount&&row.currency&&<small className="block text-xs text-rose-700">Refunded {new Intl.NumberFormat('en-IN',{style:'currency',currency:row.currency}).format(row.refundAmount/100)}</small>}
        </span>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 font-semibold">
          <span className={'px-2.5 py-1 rounded-full '+(paymentStyle[row.order]||'bg-amber-50 text-amber-900')}>{paymentName(row.order)}</span>
          <span className={'rounded-full px-2.5 py-1 '+(email?'order-first ':'')+(['failed','review'].includes(row.delivery)?'bg-rose-50 text-rose-800':'bg-indigo-50 text-indigo-800')}>Email · {row.delivery||'Unknown'}</span>
          {row.access&&<span className="text-slate-600">Access · {row.access}</span>}
          {row.recovery&&<span className="text-indigo-700">Verification queued</span>}
          {row.delivery==='review'&&<span className="text-amber-900">Check Sent mail before retrying.</span>}
          {!row.access&&row.order==='refunded'&&<span>Download access revoked</span>}
        </div>
      {email&&<div className="sm:col-span-2 text-slate-600">
          Purchase attempts · {row.attempts??'Unknown'}
          {!!row.refundDelivery&&<span> · Refund email · {row.refundDelivery} · Attempts · {row.refundAttempts??'Unknown'}</span>}
        </div>}
        {row.downloads!==undefined&&<div className="sm:col-span-2 text-slate-600">
          Downloads recorded · {row.downloads??'Unknown'}{row.lastDownload?' · Last served '+stamp(row.lastDownload)+' IST':''}
        </div>}
      </article>)}
    </div>
    {last>0&&<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <button className={secondary} disabled={!index} onClick={()=>go(index-1)}>Previous</button>
      {index+1} / {last+1}
      <button className={secondary} disabled={index===last} onClick={()=>go(index+1)}>Next</button>
    </div>}
  </section>;
}
