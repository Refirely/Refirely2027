import {money,portugal,type Release} from './CommercialCatalog';
import regions from '../data/portugalRegions.json';
const names=new Intl.DisplayNames(['en'],{type:'region'});
const countries=Object.keys(regions).map(code=>({code,label:names.of(code)||code})).sort((a,b)=>a.label.localeCompare(b.label,'en'));
import React,{useEffect,useState} from 'react';
import {auth} from '../firebase';
import {accountOrigin} from './AccountLibrary';
import {useApp} from '../context/AppContext';

export function PortugalOffer({product=portugal}:{product?:Release}){
 const legacy=product.countryId==='portugal';
 const title=product.name+' Master';
 const {loginWithGoogle}=useApp();
 const [buyer,setBuyer]=useState('');
 const [attempt,retry]=useState(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [order,setOrder]=useState('');
 const test=legacy&&typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('checkout')==='sandbox';
 const [billing,setBilling]=useState('');
 const currency=test?'INR':regions[billing as keyof typeof regions];
 const amount=currency?product.prices[currency as keyof typeof product.prices]:0;
 const display=currency?money(product.prices,currency as keyof typeof product.prices):'';
 const endpoint=test?'https://checkoutlab---commerce-test-api-2zkseqz5za-el.a.run.app/api/checkout-lab':accountOrigin+(legacy?'/api/portugal-offer':'/api/offers/'+product.countryId);
 useEffect(()=>{
   if(!accountOrigin||location.origin!=='https://refirely.com')return;
   let current=true;
   const stop=auth.onAuthStateChanged(async user=>{
     setBuyer('');setOrder(''); setBusy(false);setMessage('');
     try {
       if(user?.emailVerified){
         const r=await fetch(endpoint,{headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error',signal:AbortSignal.timeout(15000)});
         const offer=r.ok?await r.json():null;
         if(current&&auth.currentUser?.uid===user.uid)setBuyer(offer?.owned?'owned':offer?.available?user.uid:'unavailable');
        }else if(!test&&!user){
         const r=await fetch(accountOrigin+'/health',{cache:'no-store',signal:AbortSignal.timeout(10000)});
         const open=r.ok&&(await r.json()).checkout;
         if(current&&!auth.currentUser)setBuyer(open?'login':'unavailable');
       }else if(current)setBuyer('unavailable');
     }catch{if(current&&auth.currentUser===user)setBuyer('unavailable')}
   });
   return ()=>{current=false;stop()};
 },[endpoint,attempt]);
 if(buyer==='unavailable')return <div role="status" className="rounded-xl bg-white text-slate-900 p-4">Checkout unavailable. <button type="button" className="font-bold underline" onClick={()=>retry(n=>n+1)}>Try again</button> · <a href="/dashboard#library">My Library</a></div>;
 if(buyer==='owned')return <div className="rounded-2xl bg-white text-slate-900 p-5 space-y-3">
 <p className="font-bold text-teal-800">{title} · {product.pages} pages</p>
 <a className="inline-block rounded-xl bg-teal-800 text-white px-5 py-3 font-bold" href="/dashboard#library">Open My Library</a>
 <a className="inline-block px-3 underline" href="/dashboard#purchases">View purchase status</a></div>;
 if(!buyer)return <p role="status" className="text-sm rounded-xl bg-white text-slate-800 p-4">Checking {title} availability…</p>;
 async function checkout(){
   if(buyer==='login'){await loginWithGoogle();return}
   const user=auth.currentUser;
   if(!display||!user||user.uid!==buyer||busy)return;
   setBusy(true);
   try{
     const r=await fetch(endpoint,{method:'POST',body:test?JSON.stringify({start:true}):undefined,headers:{...(test?{}:{'X-Billing-Country':billing,...(legacy?{}:{'X-Product-Revision':String(product.revision)})}),Authorization:'Bearer '+await user.getIdToken()},redirect:'error'});
     if(!r.ok||auth.currentUser?.uid!==buyer)throw Error();
     const result=await r.json();
     if(window.location.origin!=='https://refirely.com'||result.amount!==amount||result.currency!==currency||
        !/^order_[A-Za-z0-9]+$/.test(result.id)||!(test?/^rzp_test_[A-Za-z0-9]+$/:/^rzp_live_[A-Za-z0-9]+$/).test(result.key))throw Error();
     const sdk=new URL(result.sdk);
     if(sdk.origin!=='https://checkout.razorpay.com'||sdk.pathname!=='/v1/checkout.js'||sdk.search||sdk.hash||sdk.username||sdk.password)throw Error();
     setOrder(result.id);
     const win=window as Window & {Razorpay?:new(options:Record<string,unknown>)=>{open():void;on(name:string,handler:()=>void):void}};
     if(!win.Razorpay)await new Promise<void>((resolve,reject)=>{
       const script=document.createElement('script');
       script.src=sdk.href;script.onload=()=>resolve();script.onerror=reject;
       document.head.append(script);
     });
     if(!win.Razorpay||auth.currentUser?.uid!==buyer)throw Error();
     let settled=false, reportedFailure=false;
     const finish=async(callback?:unknown)=>{
       if(settled)return;
       settled=true;
       setBusy(false);setMessage('Checking payment');
       for(let i=0;i<6;i++){
         if(auth.currentUser?.uid!==buyer)return;
         try{
           const response=await fetch(test?endpoint:accountOrigin+'/api/dossiers',{
             method:test?'POST':'GET',headers:{Authorization:'Bearer '+await user.getIdToken()},
             body:test?JSON.stringify({id:result.id,callback:i===0?callback:undefined}):undefined,
             redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)});
           if(!response.ok)throw Error();
           const data=await response.json();
           const status=test?data.status:data.orders.find((item:{id:string})=>item.id===result.id)?.status;
           if(auth.currentUser?.uid!==buyer)return;
           if(status==='Under review'){setMessage('Payment under review');return}
           if(status==='Ready'){setMessage('Payment confirmed');return}
           if(status==='Failed'){setMessage('Payment unsuccessful');return}
           if(status==='Refunded'){setMessage('Payment refunded');return}
         }catch{ /* Never infer payment from browser events. */ }
         await new Promise(resolve=>setTimeout(resolve,2000));
       }
       if(auth.currentUser?.uid===buyer)setMessage(reportedFailure?'Checkout reported failure · final status pending':'Payment unconfirmed · check before retrying');
     };
     const payment=new win.Razorpay({key:result.key,order_id:result.id,amount,currency,
       name:'ReFIREly',description:test?'TEST ONLY · Portugal Master':title+' PDF',
       ...(test?{prefill:{contact:'9000090000',email:'checkout@example.com'}}:{}),
       retry:{enabled:false},handler:finish,modal:{ondismiss:()=>finish()}});
     payment.on('payment.failed',()=>{reportedFailure=true;void finish()});
     payment.open();
   }catch{setMessage('Checkout unavailable');setBusy(false)}
 }
 const success=message==='Payment confirmed';
 const failed=message.startsWith('Checkout reported')||message==='Payment unsuccessful'||message==='Checkout unavailable';
 return <section className="rounded-2xl bg-white text-slate-900 p-5 space-y-3 shadow-lg">
 {test&&<p className="bg-amber-100 rounded-lg p-3 text-amber-950 font-semibold">Razorpay Test Mode · Simulated payments only. Never use a real UPI app or card.</p>}
 <p className="font-bold text-teal-800">{title} · {product.version}</p>
 <p>One-time purchase · {product.pages}-page PDF</p>
 {!test&&<p className="text-sm">{(['INR','EUR','USD'] as const).map(c=><span className="inline-block mr-3" key={c}>{{INR:'India',EUR:'Euro area',USD:'Other countries'}[c]} {product.regular[c]>product.prices[c]&&<s>{money(product.regular,c)}</s>} {money(product.prices,c)}</span>)}</p>}
 {!test&&buyer!=='login'&&<label className="block font-semibold">Billing country
 <select autoComplete="billing country" className="block mt-1 w-full p-2 border rounded-lg bg-white text-slate-900" disabled={busy||!!order} value={billing} onChange={e=>setBilling(e.target.value)}>
 <option value="">Select the country on your billing address</option>
 {countries.map(c=><option key={c.code} value={c.code}>{c.label}</option>)}</select></label>}
 {display&&<p className="text-lg font-bold">Total {display} {currency}</p>}
 {message?<div role="status" className={'rounded-xl border-l-4 p-4 space-y-2 '+(success?'border-emerald-600 bg-emerald-50':failed?'border-rose-600 bg-rose-50':'border-amber-500 bg-amber-50')}>
 <h2 className="text-xl font-bold">{test?'Test · ':''}{message}</h2>
 <p className="text-sm">{test?'No money is collected. This test does not create a purchase or send email.':success?'Your PDF is ready in My Library. Your access link will also arrive by email.':message==='Payment refunded'?'Download access has ended. Check the original payment method for the credit.':message==='Checking payment'?'Waiting for confirmation. Please leave this page open.':message==='Checkout unavailable'?'We could not open checkout. Refresh pricing and check your order history before trying again.':'Do not pay again if debited. Check My Purchases and your bank. Keep the UPI reference and contact support if the status differs.'}</p>
 {order&&<p className="break-all font-mono text-xs">Order {order}</p>}
 {!test&&<a className="inline-block underline font-semibold" href={'mailto:hola@refirely.com?subject='+encodeURIComponent(title+' '+order)}>Contact support</a>}
 {!test&&!success&&!['Checking payment','Payment refunded','Payment under review'].includes(message)&&<div className="space-y-2 text-sm">
 <p>Only continue if no payment was submitted or your bank confirms it failed. Close other payment windows first.</p>
 <button type="button" className="underline font-semibold" onClick={()=>window.location.reload()}>Refresh prices and choose billing country again</button>
 </div>}
 </div>:<>
 <p className="text-sm">Master edition without nationality supplements. Close any earlier checkout before switching billing country. Payment methods vary by country. {test?'Use Razorpay’s simulated bank.':'Download from My Library after payment. We’ll email your access link.'}</p>
 <button type="button" disabled={busy||(buyer!=='login'&&!display)} onClick={checkout} className="bg-teal-800 text-white font-bold px-5 py-3 rounded-xl">{buyer==='login'?'Sign in to buy '+title:busy?'Opening checkout…':test?'Start simulated payment':display?'Continue to Razorpay · '+display:'Choose a billing country'}</button></>}
 <a className="inline-block px-3 underline" href={success?'/dashboard#library':'/dashboard#purchases'}>{success?'Open My Library':'My Purchases'}</a>
 </section>;
}
