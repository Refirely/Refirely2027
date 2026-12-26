import {ListChecks, RefreshCw} from 'lucide-react';
import {PanelHeading,panel,secondary,control} from './CommerceUi';
import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';

type Row={id:string;edition:string;order:string;date:string;total:string;delivery:string;recovery:boolean};
export function OrderDesk({user,origin}:{user:User;origin:string}){
  const [rows,setRows]=useState<Row[]>([]);
  const [filter,search]=useState('');
  const [message,status]=useState('Checking orders…');
  const [version,refresh]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setRows([]);status('Checking orders…');
    (async()=>{
      const response=await fetch(origin+'/api/operations/orders',{signal:controller.signal,
        headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error',credentials:'omit',cache:'no-store'});
      if(!response.ok)throw Error();
      const {records}=await response.json();
      if(!Array.isArray(records))throw Error();
      controller.signal.throwIfAborted();
      setRows(records);status('');
    })().catch(()=>{if(!controller.signal.aborted)status('Order service unavailable. Check your admin access and retry.');});
    return ()=>controller.abort();
  },[user,origin,version]);
  const visible=rows.filter(row=>[row.id,row.order,row.delivery,row.edition].join(' ').toLowerCase().includes(filter.trim().toLowerCase()));
  return <section aria-label="Order support" className={panel+' from-orange-50 to-rose-50 my-5 space-y-4'}>
    <PanelHeading icon={ListChecks} caption="Commerce">Order support</PanelHeading>
    <div className="flex flex-wrap gap-3 items-end">
      <label className="flex-1 min-w-0 basis-56 text-sm font-bold">Find an order
        <input className={control} type="search" placeholder="Reference, status or edition" value={filter} onChange={e=>search(e.target.value)}/>
      </label>
      <button className={secondary} type="button" onClick={()=>refresh(v=>v+1)}><RefreshCw size={16} aria-hidden/>Refresh orders</button>
    </div>
    <p role="status" className="text-sm font-medium text-slate-600">{message||visible.length+' of '+rows.length+' orders'}</p>
    <div className="grid gap-3 lg:grid-cols-2">
      {visible.map(row=><article key={row.id} className="rounded-xl bg-white shadow-xs p-4 border border-slate-200 min-w-0 space-y-2">
        <div className="flex flex-wrap justify-between items-center gap-2 font-extrabold text-sm">
          <h3 className="break-words">{row.edition}</h3>
          <span className="text-teal-800 tabular-nums">{row.total}</span>
        </div>
        <p className="text-xs text-slate-600">{row.date} · <span className="font-mono break-all select-all">{row.id}</span></p>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className={'px-2.5 py-1 rounded-full '+(row.order==='ready'?'bg-teal-50 text-teal-800':row.order==='failed'?'bg-rose-50 text-rose-800':'bg-slate-100 text-slate-700')}>Payment · {row.order}</span>
          <span className="bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-full">Delivery · {row.delivery}</span>
        </div>
        {row.recovery&&<p className="text-xs font-bold text-indigo-700">Verification queued</p>}
        {row.delivery==='review'&&<p className="text-xs font-semibold text-amber-900 bg-amber-50 px-3 py-2 rounded-lg">Check Sent mail before retrying.</p>}
        {row.order==='refunded'&&<p className="text-xs font-semibold text-slate-600">Download access revoked</p>}
      </article>)}
    </div>
  </section>;
}
