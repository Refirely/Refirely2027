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
  return <section aria-label="Order support" style={{overflowWrap:'anywhere',marginBlock:16}}>
    <h2 className="font-bold text-xl">Order support</h2>
    <label>Find an order <input className="border rounded-lg p-2 max-w-full" type="search"
      placeholder="Reference or status" value={filter} onChange={e=>search(e.target.value)}/></label>
    <button className="p-3 underline" onClick={()=>refresh(v=>v+1)}>Refresh orders</button>
    <p role="status">{message||visible.length+' of '+rows.length+' orders'}</p>
    {visible.map(row=><article key={row.id} style={{background:'white',border:'1px solid #cbd5e1',padding:16,borderRadius:14,marginTop:12}}>
      <strong>{row.edition} · {row.total}</strong>
      <p>{row.date} · {row.id}</p>
      <p>Payment <b>{row.order}</b> · Delivery <b>{row.delivery}</b></p>
      {row.recovery&&<p>Verification queued</p>}
      {row.delivery==='review'&&<p>Check Sent mail before retrying.</p>}
      {row.order==='refunded'&&<p>Download access revoked</p>}
    </article>)}
  </section>;
}
