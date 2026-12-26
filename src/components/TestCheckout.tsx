import React,{useState,useEffect} from 'react';
import {useApp} from '../context/AppContext';
import {auth} from '../firebase';
import {CommerceContext} from './CommerceContext';
import {loadDossiers} from './dossierClient';
import type {DossierAccountData} from './DossierAccount';

type Result={razorpay_payment_id:string;razorpay_order_id:string;razorpay_signature:string};
type Checkout=new(options:Record<string,unknown>)=>{open:()=>void};
async function razorpay(){
  const win=window as Window & {Razorpay?:Checkout};
  if(!win.Razorpay)await new Promise<void>((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://checkout.razorpay.com/v1/checkout.js';
    script.onload=()=>resolve();script.onerror=reject;
    document.head.appendChild(script);
  });
  if(!win.Razorpay)throw Error();
  return win.Razorpay;
}

export function TestCheckout({children}:React.PropsWithChildren){
  const {firebaseUser:user,currentView,setCurrentView,countries}=useApp();
  const origin=import.meta.env.VITE_TEST_COMMERCE_ORIGIN as string;
  const [data,load]=useState<DossierAccountData>();
  const [consent,setConsent]=useState('');
  const [country,choose]=useState('');
  const [message,show]=useState('');
  const [busy,setBusy]=useState(false);
  const [version,refresh]=useState(0);
  const enabled=user?.emailVerified && sessionStorage.getItem('refirely-private-test')==='yes' && /^https:\/\/[a-z0-9-]+(\.asia-south1)?\.run\.app$/.test(origin)
    && (location.origin==='https://refirely.com'||location.origin===origin) && (currentView==='dashboard'||currentView==='dossiers'||currentView==='compare'||currentView==='country-detail');
  useEffect(()=>{
    load(undefined);
    if(!enabled||!user)return;
    const controller=new AbortController();
    loadDossiers(controller.signal,user,origin).then(value=>{
      if(!controller.signal.aborted && auth.currentUser===user){
        load(value);
        if(!value.orders.some(order=>order.status==='Ready' && order.countryId==='portugal')){
          show(previous=>previous==='Your test dossier is ready.'?'':previous);
        }
      }
    }).catch(()=>{/* Ordinary visitors retain the standard page. */});
    return ()=>controller.abort();
  },[user,enabled,version]);
  useEffect(()=>{show('');choose('');setConsent('');},[user]);
  if(!enabled||!user||data?.ownerId!==user.uid)return <>{children}</>;
  async function buy(){
    if(busy||!user)return;
    setBusy(true);show('');
    try{
      const post=async(path:string,body?:Result)=>{
        if(auth.currentUser!==user)throw Error();
        const r=await fetch(origin+'/api/dossiers/'+path,{method:'POST',redirect:'error',credentials:'omit',
          headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},
          body:body?JSON.stringify(body):undefined});
        if(!r.ok||auth.currentUser!==user)throw Error();
        return r.json();
      };
      const order=await post('orders');
      if(!/^rzp_test_[a-zA-Z0-9]+$/.test(order.key)||order.amount!==99900||order.currency!=='INR'||
          !/^order_[a-zA-Z0-9]+$/.test(order.orderId)||! /^[a-f0-9-]{36}$/.test(order.id))throw Error();
      const Widget=await razorpay();
      if(auth.currentUser!==user)throw Error();
      const callback=await new Promise<Result>((resolve,reject)=>new Widget({
        key:order.key,amount:order.amount,currency:order.currency,order_id:order.orderId,
        name:'ReFIREly',description:'Portugal dossier · Test only',theme:{color:'#4338ca'},
        handler:resolve,modal:{ondismiss:()=>reject(Error())}
      }).open());
      if(callback.razorpay_order_id!==order.orderId)throw Error();
      const {status}=await post(order.id+'/verify',callback);
      if(auth.currentUser!==user)return;
      show(status==='delivered'?'Your test dossier is ready.':'Check My Purchases before retrying.');
      localStorage.setItem('refirely_user_dashboard_tab','purchases');
      setCurrentView('dashboard');
    }catch{if(auth.currentUser===user)show('Checkout unconfirmed. Check My Purchases before retrying.');}
    finally{setBusy(false);refresh(x=>x+1);}
  }
  async function redeem(){
    if(!user||!country||busy||auth.currentUser!==user)return;
    setBusy(true);
    try{
      const response=await fetch(origin+'/api/dossiers/redeem/'+encodeURIComponent(country),{
        method:'POST',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+await user.getIdToken()}});
      if(!response.ok)throw Error();
      if(user===auth.currentUser)show('Standard dossier saved in My Library.');
    }catch{if(user===auth.currentUser)show('Check My Library and your credit balance before retrying.');}
    finally{setBusy(false);refresh(x=>x+1);}
  }
  async function membership(plan:string){
    if(!user||!data||user!==auth.currentUser||busy||consent!==plan)return;
    const cancel=plan==='cancel';
    setBusy(true);
    try{
      const Widget=cancel?null:await razorpay();
      const response=await fetch(origin+'/api/membership'+(cancel?'/cancel':''),{
        method:'POST',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},
        body:JSON.stringify(cancel?{end:data.end}:{plan,consent})});
      if(!response.ok||user!==auth.currentUser)throw Error();
      if(Widget){
        const {key,subscription_id}=await response.json();
        if(!/^rzp_test_[A-Za-z0-9]+$/.test(key)||!/^sub_[A-Za-z0-9]+$/.test(subscription_id))throw Error();
        await new Promise<void>((resolve,reject)=>new Widget({key,subscription_id,name:'ReFIREly Test',
          handler:()=>resolve(),modal:{ondismiss:()=>reject(Error())}}).open());
      }
      if(user===auth.currentUser)show(cancel?'Renewal stopped.':'Waiting for verified payment. Refresh your account shortly.');
    }catch{if(user===auth.currentUser)show('Check subscription status before retrying.');}
    finally{setConsent('');setBusy(false);refresh(x=>x+1);}
  }
  const purchase=data.orders.find(o=>o.countryId==='portugal' && o.edition!=='Standard');
  const banner=<div className="p-4 text-center bg-teal-50 text-indigo-950 text-sm font-bold">
    <p>Private Razorpay test · No real payment</p>
    {data.plan && <p>{data.plan} · {data.cancelled?'Access ends':'Next renewal'} {new Date(data.end!).toLocaleDateString()}</p>}
    {data.plans && (!data.cancelled || !data.plan) && <div className="p-3">
      <select aria-label="Test renewal consent" value={consent} onChange={e=>setConsent(e.target.value)} className="p-2 max-w-full">
        <option value="">Choose a test action</option>
        {data.plan?<option value="cancel">Stop renewal at term end</option>:<>
          <option value="monthly">I agree to monthly renewal at $14.99</option>
          <option value="annual">I agree to annual renewal at $99</option>
        </>}
      </select>
      <button className="p-3 underline" disabled={!consent||busy} onClick={()=>membership(consent)}>Confirm test action</button>
    </div>}
    {data.plan==='annual' && <div className="p-3">
      <p>{data.credits} Standard dossier credits left</p>
      <select className="rounded-xl p-2 max-w-full" aria-label="Standard edition" onChange={e=>choose(e.target.value)} value={country}>
        <option value="">Choose a country</option>
        {countries.filter(c=>!data.orders.some(o=>o.countryId===c.id && o.edition==='Standard')).map(c=><option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}
      </select>
      <button className="rounded-xl bg-indigo-700 p-3 text-white" disabled={busy||!country||!data.credits} onClick={redeem}>Use one credit</button>
    </div>}
    <p role="status">{message}</p>
    {currentView==='dossiers' && (!purchase||['Failed','Pending'].includes(purchase.status)) &&
      <button className="mt-2 bg-indigo-700 text-white px-4 py-3 rounded-xl" disabled={busy} onClick={buy}>Test Portugal checkout · ₹999</button>}
    <button className="p-3 underline" disabled={busy} onClick={()=>refresh(x=>x+1)}>Refresh purchases</button>
  </div>;
  const comparison=data.plans ? async (ids:string[],signal:AbortSignal)=>{
    const response=await fetch(origin+'/api/comparison',{method:'POST',signal,credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},
      body:JSON.stringify({ids})});
    if(!response.ok||auth.currentUser!==user)throw Error();
    return response.json();
  } : undefined;
  const research=data.research ? async(id:string,topic:string,signal:AbortSignal)=>{
    const response=await fetch(origin+'/api/research/'+encodeURIComponent(id)+'/'+encodeURIComponent(topic),{
      headers:{Authorization:'Bearer '+await user.getIdToken()},cache:'no-store',credentials:'omit',redirect:'error',signal});
    if(!response.ok || user!==auth.currentUser)throw Error();
    return response.json();
  }:undefined;
  return <CommerceContext.Provider value={{data,comparison,research,dashboard:banner,storefront:banner}}>{children}</CommerceContext.Provider>;
}
