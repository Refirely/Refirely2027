import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {auth} from '../firebase';
import {useApp} from '../context/AppContext';
import {accountOrigin} from './AccountLibrary';
import {control,secondary} from './CommerceUi';

type Plan='monthly'|'annual';
type Rule={code:string,percent:number,start:string,end:string,country:string,currency:string,automatic:boolean,enabled:boolean};
type Config={monthly:boolean,annual:boolean,rules:Rule[],revision:number};
type Data={config:Config,people:{plan:Plan,email:string,joined:number}[]};
const action='rounded-xl bg-teal-700 text-white text-sm font-bold px-4 py-2.5 hover:bg-teal-800 disabled:opacity-50';
const panel='rounded-2xl border border-indigo-100 bg-linear-to-br from-white to-indigo-50 p-4 space-y-4';
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
async function request(user:User,admin:boolean,input?:object){
 try{return await once(user,admin,input)}
 catch(e){if(input||auth.currentUser?.uid!==user.uid)throw e;return once(user,admin)}
}
async function once(user:User,admin:boolean,input?:object){
 const res=await fetch(accountOrigin+(admin?'/api/operations/campaigns':'/api/waitlist'),{
  method:input?'POST':'GET',headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},
  body:input?JSON.stringify(input):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!res.ok||user.uid!==auth.currentUser?.uid)throw Error(res.status===409?'Settings changed. Refresh and try again.':'Unable to save or load these settings. Please retry.');
 return res.json();
}

export function Interest(){
 const {loginWithGoogle,isAuthenticated}=useApp();
 const [member,set]=useState<{uid:string,monthly:boolean,annual:boolean,plan:Plan|null}>();
 const [message,note]=useState(''),[busy,lock]=useState(false);
 const [attempt,retry]=useState(0);
 useEffect(()=>{
  let generation=0;
  const stop=auth.onAuthStateChanged(async user=>{
   const seq=++generation;
   set(undefined);note('');
   if(!isAuthenticated||!user?.emailVerified||!accountOrigin)return;
   try{
    const result=await request(user,false);
    if(seq===generation&&auth.currentUser?.uid===user.uid)set({...result,uid:user.uid});
   }catch{if(seq===generation&&auth.currentUser?.uid===user.uid)note('Could not load the waitlist.')}
  });
  return ()=>{generation++;stop()};
 },[attempt,isAuthenticated]);
 async function save(plan:Plan|null){
  const user=auth.currentUser;if(!user||member?.uid!==user.uid||busy)return;
  lock(true);note('');
  try{await request(user,false,{plan});set({...member,plan});note(plan?'Your preference is saved.':'You left the waitlist.')}
  catch{note('Please refresh your waitlist status and retry.')}finally{lock(false)}
 }
 return <section className={panel+' my-6'} aria-label="Membership waitlist">
  <h2 className="text-xl font-black text-indigo-950">Membership waitlist</h2>
  <p className="text-sm text-slate-700">Choose one plan to receive a launch update at your account email. No payment or automatic enrolment. Change your choice or leave here anytime.</p>
  <div className="flex flex-wrap gap-3">{isAuthenticated&&member&&member.uid===auth.currentUser?.uid?<>{(['monthly','annual'] as const).map(p=>
   <button key={p} className={member.plan===p?secondary:action} disabled={busy||!member[p]||member.plan===p} onClick={()=>save(p)}>
    {p==='annual'?'Annual':'Monthly'} · {member.plan===p?'Joined':!member[p]?'Paused':member.plan?'Switch plan':'Join waitlist'}</button>)}
   {member.plan&&<button className={secondary} disabled={busy} onClick={()=>save(null)}>Leave waitlist</button>}</>:
   <button className={action} onClick={()=>isAuthenticated&&auth.currentUser?.emailVerified?retry(n=>n+1):loginWithGoogle()}>{message?'Refresh waitlist':'Sign in to join'}</button>}</div>
  <p role="status" className="text-sm">{message}</p>
 </section>;
}
export function Campaigns({user,promos}:{user?:User|null,promos:boolean}){
 const [data,load]=useState<Data>(),[busy,lock]=useState(false),[msg,note]=useState('');
 const [filter,choose]=useState('all');
 const [search,find]=useState('');
 const [draft,edit]=useState<Rule>({code:'',country:'all',currency:'all',percent:10,start:today(),end:today(),enabled:false,automatic:false});
 async function refresh(next?:Config){
  if(!user||busy)return;
  lock(true);note('');
  try{
   if(next)await request(user,true,next);
   load(await request(user,true));if(next)note('Saved.');
  }catch(e){note((e as Error).message)}finally{lock(false)}
 }
 useEffect(()=>{load(undefined);void refresh()},[user]);
 const cfg=data?.config;
 const members=data?.people.filter(p=>(filter==='all'||filter===p.plan)&&p.email.toLowerCase().includes(search.toLowerCase()))??[];
 return <section className={panel}>
  <header className="flex items-center justify-between gap-3 flex-wrap"><h3 className="font-extrabold text-indigo-950">{promos?'Coupons & scheduled offers':'Membership waitlist'}</h3>
  <button className={secondary} disabled={busy||!user} onClick={()=>refresh()}>Refresh</button></header>
  <p role="status" className="text-sm font-semibold text-indigo-800">{busy?'Updating…':msg}</p>
  {data&&cfg&&(promos?<><p className="text-sm">Percent off the current checkout price. Dates include both days in India time. Only the best offer applies. Pausing stops new quotes. Existing payment windows retain their price.</p>
   <form className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 text-xs font-bold" onSubmit={e=>{
    e.preventDefault();
    if(cfg.rules.some(r=>r.code===draft.code))return note('Use a unique code.');
    if(draft.end<draft.start)return note('Check end date.');
    void refresh({...cfg,rules:[draft,...cfg.rules]});
   }}>
    <label>Type<select className={control} value={draft.automatic?'auto':'code'} onChange={e=>edit({...draft,automatic:e.target.value==='auto'})}><option value="code">Coupon</option><option value="auto">Automatic at checkout</option></select></label>
    <label>{draft.automatic?'Campaign ID':'Coupon code'}<input className={control} required pattern="[A-Z0-9_\-]{3,24}" placeholder="e.g. WELCOME10" value={draft.code} onChange={e=>edit({...draft,code:e.target.value.toUpperCase().trim()})}/></label>
    <label>Discount (%)<input className={control} type="number" required min={1} max={90} value={draft.percent||''} onChange={e=>edit({...draft,percent:Number(e.target.value)})}/></label>
    {(['country','currency'] as const).map(k=><label key={k}>{k==='country'?'Dossier':'Currency'}<select className={control} value={draft[k]} onChange={e=>edit({...draft,[k]:e.target.value})}>
    {(k==='country'?['all','portugal','spain','thailand']:['all','INR','USD','EUR']).map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</select></label>)}
    {(['start','end'] as const).map(k=><label key={k} className="capitalize">{k}<input required type="date" className={control} value={draft[k]} onChange={e=>edit({...draft,[k]:e.target.value})}/></label>)}
    <button className={action+' self-end'} disabled={busy||cfg.rules.length>=100}>Save paused offer</button>
   </form>
   {cfg.rules.map(r=><article key={r.code} className="bg-white rounded-xl p-4 flex flex-wrap gap-3 items-center text-sm">
    <div className="mr-auto"><strong>{r.code} · {r.percent}% off</strong> · {r.automatic?'Automatic':'Coupon'} · {r.country} / {r.currency}
    <p>{r.start} – {r.end} · {r.end<today()?'Expired':!r.enabled?'Paused':r.start>today()?'Scheduled':'Active'}</p></div>
    <button className={secondary} disabled={busy||r.end<today()} onClick={()=>refresh({...cfg,rules:cfg.rules.map(x=>x.code===r.code?{...x,enabled:!x.enabled}:x)})}>{r.enabled?'Pause':'Activate'}</button>
   </article>)}</>:<>
   <p className="text-sm">Recurring billing is off. Pausing new registrations preserves existing preferences.</p>
   <div className="grid sm:grid-cols-2 gap-3">{(['monthly','annual'] as const).map(p=><div key={p} className="rounded-xl bg-white p-4 space-y-3">
    <p className="font-bold capitalize">{p} · {data.people.filter(x=>x.plan===p).length} waiting</p>
    <button className={secondary} disabled={busy} onClick={()=>refresh({...cfg,[p]:!cfg[p]})}>{cfg[p]?'Pause':'Resume'} {p} sign-ups</button>
   </div>)}</div>
   <div className="grid sm:grid-cols-2 gap-2"><input className={control} type="search" aria-label="Find email" placeholder="Find email" value={search} onChange={e=>find(e.target.value)}/>
   <select className={control} aria-label="Filter plans" value={filter} onChange={e=>choose(e.target.value)}><option value="all">All plans</option><option value="monthly">Monthly</option><option value="annual">Annual</option></select></div>
   <div className="max-h-80 overflow-auto divide-y divide-indigo-100">{members.length?members.map((p,i)=><p key={i} className="py-2 text-sm break-all">{p.email} · {p.plan} · {new Date(p.joined).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</p>):'No matching sign-ups.'}</div>
  </>)}
 </section>;
}
