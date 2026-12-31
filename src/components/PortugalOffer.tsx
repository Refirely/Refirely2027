import {checkoutLogin} from '../utils/growth'
import {PurchaseReceipt,type Receipt,PaymentIssue,monitorPurchase,type Issue} from './PurchaseReceipt'
import {funnel} from '../utils/growth'
import {billingDefault,rememberBilling} from './billingDefault';
import {ThailandRates} from './ThailandRates';
import {BookOpen,CheckCircle2,Clock3,TriangleAlert,LoaderCircle,ShieldCheck,ArrowRight,LibraryBig} from 'lucide-react';
import {PanelHeading,panel,primary,secondary,control} from './CommerceUi';
import {money,portugal,type Release} from './CommercialCatalog';
import regions from '../data/portugalRegions.json';
const names=new Intl.DisplayNames(['en'],{type:'region'});
const countries=Object.keys(regions).map(code=>({code,label:names.of(code)||code})).sort((a,b)=>a.label.localeCompare(b.label,'en'));
import React,{useEffect,useState} from 'react';
import {auth} from '../firebase';
import {accountOrigin} from './AccountLibrary';
import {useApp} from '../context/AppContext';

export function PortugalOffer({product=portugal,onEligible}:{product?:Release,onEligible?:(id:string)=>void}){
 const legacy=product.countryId==='portugal';
 const title=product.name+' Master';
 const {loginWithGoogle,openAuthModal}=useApp();
 const [buyer,setBuyer]=useState('');
 const [attempt,retry]=useState(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [issue,setIssue]=useState<Issue|null>(null)
 const [receipt,setReceipt]=useState<Receipt|null>(null);
 const [order,setOrder]=useState('');
 const test=legacy&&typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('checkout')==='sandbox';
 const [billing,setBilling]=useState('');
 const currency=test?'INR':regions[billing as keyof typeof regions];
 const [input,typeCode]=useState('');
 const [code,apply]=useState('');
 const [retryPrice,refreshPrice]=useState(0);
 const [priceInfo,priceResult]=useState<{key:string,amount:number,percent?:number,error?:string}>();
 const quoteKey=JSON.stringify([buyer,product.countryId,product.revision,billing,code,retryPrice]);
 const ready=priceInfo?.key===quoteKey?priceInfo:undefined;
 const amount=test?product.prices.INR:ready?.amount??0;
 const display=currency&&amount?money({...product.prices,[currency]:amount},currency as keyof typeof product.prices):'';
 const endpoint=test?'https://checkoutlab---commerce-test-api-2zkseqz5za-el.a.run.app/api/checkout-lab':accountOrigin+(legacy?'/api/portugal-offer':'/api/offers/'+product.countryId);
 useEffect(()=>{
   const user=auth.currentUser;
   if(test||!billing||!user||user.uid!==buyer)return;
   const controller=new AbortController();
   (async()=>{
    const token=await user.getIdToken();
    const r=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'X-Quote':'1','X-Coupon':code,'X-Billing-Country':billing,'X-Product-Revision':String(product.revision)},redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});
    if(!r.ok)throw Error(r.status===422?'This coupon is invalid, expired or unavailable for this purchase.':'Unable to confirm the price. Refresh and try again.');
    const data=await r.json();
    if(data.currency!==currency||!Number.isSafeInteger(data.amount)||data.amount<100)throw Error('Could not verify price.');
    if(!controller.signal.aborted)priceResult({key:quoteKey,amount:data.amount,percent:data.discount?.percent});
   })().catch(e=>{if(!controller.signal.aborted)priceResult({key:quoteKey,amount:0,error:e.message})});
   return ()=>controller.abort();
 },[quoteKey,endpoint,test]);
 useEffect(()=>{
   if(!accountOrigin||location.origin!=='https://refirely.com')return;
   let current=true;
   const stop=auth.onAuthStateChanged(async user=>{
     setBilling(user?.emailVerified&&!test?billingDefault(user.uid):'');setIssue(null);setReceipt(null);setBuyer('');setOrder(''); setBusy(false);setMessage('');
     try {
       if(user?.emailVerified){
         if(!test&&current)checkoutLogin(product.countryId,true);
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
 useEffect(()=>{
   onEligible?.(!test&&!busy&&!issue&&!receipt&&!message&&buyer&&!['owned','unavailable'].includes(buyer)?product.countryId:'')
   return ()=>onEligible?.('')
 },[product.countryId,buyer,busy,test,message,receipt,issue,onEligible])
 if(issue&&issue.receipt.guides[0].id===product.countryId)return <PaymentIssue issue={issue} back={()=>{setIssue(null);setMessage('');setOrder('');refreshPrice(n=>n+1)}}/>
 if(receipt&&receipt.guides[0].id===product.countryId)return <PurchaseReceipt receipt={receipt}/>;
 if(import.meta.env.VITE_INDIA_ACCESS==='true'&&auth.currentUser?.phoneNumber&&!auth.currentUser.emailVerified)return <p>Verify your delivery email in <a className="underline" href="/dashboard#profile">Dashboard → Profile</a> before checkout.</p>;
 if(buyer==='unavailable')return <div role="status" className={panel+' from-teal-50 to-amber-50 flex flex-wrap items-center gap-3 text-sm'}>
   <TriangleAlert className="text-amber-700" size={18} aria-hidden/>Checkout unavailable.
   <button type="button" className={secondary} onClick={()=>retry(n=>n+1)}>Try again</button>
   <a className="text-indigo-700 font-bold hover:underline" href="/dashboard#library">My Library</a>
 </div>;
 if(buyer==='owned')return <div className={panel+' from-teal-50 to-amber-50 space-y-4'}>
   <PanelHeading icon={LibraryBig} caption="Purchase history">{title} · {product.pages} pages</PanelHeading>
   <div className="flex flex-wrap gap-2">
     <a className={primary} href="/dashboard#library">Open My Library <ArrowRight size={16} aria-hidden/></a>
     <a className={secondary} href="/dashboard#purchases">View purchase status</a>
   </div>
 </div>;
 if(!buyer)return <p role="status" className={panel+' from-teal-50 to-amber-50 flex gap-2 items-center text-sm'}><LoaderCircle size={18} aria-hidden className="motion-safe:animate-spin text-indigo-700"/>Checking {title} availability…</p>;
 async function checkout(){
   if(buyer==='login'){if(!test)checkoutLogin(product.countryId);if(import.meta.env.VITE_INDIA_ACCESS==='true')openAuthModal('login');else await loginWithGoogle();return}
   const user=auth.currentUser;
   if(!display||!user||user.uid!==buyer||busy)return;
   setBusy(true);
   try{
     const r=await fetch(endpoint,{method:'POST',body:test?JSON.stringify({start:true}):undefined,headers:{...(test?{}:{'X-Expected-Amount':String(amount),'X-Coupon':code,'X-Billing-Country':billing,...(legacy?{}:{'X-Product-Revision':String(product.revision)})}),Authorization:'Bearer '+await user.getIdToken()},redirect:'error'});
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
     let lastIssue=""
    const monitor=monitorPurchase({order:result.id,total:display,guides:[{id:product.countryId,name:product.name,pages:product.pages}]},
    async()=>{
     const res=await fetch(accountOrigin+'/api/dossiers',{headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)})
     const data=await res.json()
     if(!res.ok||data.ownerId!==buyer||!Array.isArray(data.orders))throw Error()
     return data.orders
    },()=>auth.currentUser?.uid===buyer,next=>{setIssue(next);if(next && lastIssue!==next.state){lastIssue=next.state;funnel(next.state==='failed'?'checkout_failed':next.state==='closed'?'checkout_closed':'checkout_pending',product.countryId)}},receipt=>{setReceipt(receipt);funnel('purchase',product.countryId,result)},()=>setBusy(false),()=>setMessage('Payment refunded'))
     let settled=false, reportedFailure=false;
     const finish=async(callback?:unknown,event:'success'|'failure'|'dismiss'='success')=>{
       if(!test){
         if(!settled){settled=true;setMessage('Checking payment')}
         return monitor(event)
       }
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
           const row=!test&&data.ownerId===buyer?data.orders.find((item:{id:string,countryId:string})=>item.id===result.id&&item.countryId===product.countryId):undefined;
           const status=test?data.status:row?.status;
           if(auth.currentUser?.uid!==buyer)return;
           if(status==='Under review'){setMessage('Payment under review');return}
           if(status==='Ready'){if(!test){
             setReceipt({order:result.id,total:display,guides:[{id:product.countryId,name:product.name,pages:row.pages||product.pages}]});
             funnel('purchase',product.countryId,result);
           }setMessage('Payment confirmed');return}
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
       retry:{enabled:false},handler:finish,modal:{ondismiss:()=>finish(undefined,'dismiss')}});
     payment.on('payment.failed',()=>{reportedFailure=true;void finish(undefined,'failure')});
     payment.open();
     if(!test)funnel('begin_checkout',product.countryId,result);
   }catch{setMessage('Checkout unavailable');setBusy(false)}
 }
 const success=message==='Payment confirmed';
 const failed=message.startsWith('Checkout reported')||message==='Payment unsuccessful'||message==='Checkout unavailable';
 const StatusIcon=success?CheckCircle2:failed?TriangleAlert:Clock3;
 return <section className={'relative rounded-2xl border border-indigo-200 bg-gradient-to-br from-amber-50 via-orange-50/75 to-rose-50/70 p-3 sm:p-4 @container space-y-3 overflow-hidden text-left text-slate-900'}>
 <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 via-indigo-500 to-amber-400" aria-hidden/>
 {test&&<p className="bg-amber-100 rounded-lg p-3 text-amber-950 font-semibold">Razorpay Test Mode · Simulated payments only. Never use a real UPI app or card.</p>}
 <PanelHeading icon={BookOpen} caption={'One-time purchase · '+product.pages+'-page PDF'}>
   {title} <span className="align-middle text-xs font-semibold rounded-md bg-amber-100 text-orange-900 px-2 py-1">{product.version}</span>
 </PanelHeading>
 {!test&&<div className="grid gap-2 @min-[23rem]:grid-cols-3">
 {(['INR','EUR','USD'] as const).map(c=><div key={c} className={'rounded-xl border px-2 py-2 text-left flex flex-wrap items-center justify-between gap-x-2 @min-[23rem]:block transition-colors '+(currency===c?'bg-teal-50 border-teal-500 ring-1 ring-teal-500':'bg-white border-slate-200')}>
   <div className="text-xs font-bold text-slate-600">{{INR:'India',EUR:'Euro area',USD:'Other countries'}[c]}</div>
   <div className="flex flex-wrap items-baseline gap-x-1 tabular-nums">
     {product.regular[c]>product.prices[c]&&<s className="text-[11px] text-slate-500">{money(product.regular,c)}</s>}
     <span className="font-extrabold text-sm text-teal-800">{money(product.prices,c)}</span>
   </div>
 </div>)}</div>}
 {!test&&buyer!=='login'&&<label className="block text-sm font-bold text-slate-800">Billing country
 <select autoComplete="billing country" className={control} disabled={busy||!!order} value={billing} onChange={e=>{rememberBilling(buyer,e.target.value);setBilling(e.target.value);apply('');typeCode('');refreshPrice(n=>n+1)}}>
 <option value="" disabled>Select your billing country</option>
 {countries.map(c=><option key={c.code} value={c.code}>{String.fromCodePoint(...Array.from(c.code, ch=>127397+ch.charCodeAt(0)))} {c.label}</option>)}</select><span className="block mt-1 text-xs font-normal text-slate-600">Check that this matches your billing address. Change it to update the price.</span></label>}
 {!test&&billing&&buyer!=='login'&&!order&&<div className="space-y-2 text-sm">
   <details><summary className="cursor-pointer font-bold text-indigo-800">Have a coupon?</summary>
   <div className="flex flex-wrap gap-2 pt-2">
    <input className="bg-white border border-indigo-200 rounded-xl p-2 min-w-0 flex-1 uppercase" placeholder="Coupon code" aria-label="Coupon code" disabled={busy} maxLength={24} value={input} onChange={e=>typeCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g,''))}/>
    <button type="button" className={secondary} disabled={busy||input.length<3} onClick={()=>{apply(input);refreshPrice(n=>n+1)}}>Apply</button>
   </div></details>
   {code&&<button type="button" className="font-bold text-indigo-700 underline" disabled={busy} onClick={()=>{apply('');typeCode('')}}>Remove {code}</button>}
   <p role="status" className={ready?.error?'text-rose-800':'text-teal-800'}>{!ready?'Checking price…':ready.error||(ready.percent?'Best discount applied · '+ready.percent+'% off':'')}</p>
   {ready?.error&&<button type="button" className={secondary} onClick={()=>refreshPrice(n=>n+1)}>Retry price</button>}
 </div>}
 <ThailandRates countryId={product.countryId}/>
 {display&&<p aria-live="polite" className="flex flex-wrap gap-2 justify-between text-base font-bold border-t border-slate-200 pt-3">Total <span className="text-teal-800 tabular-nums">{display} {currency}</span></p>}
 {message?<div role="status" className={'rounded-xl border-l-4 p-4 space-y-2 '+(success?'border-emerald-600 bg-emerald-50':failed?'border-rose-600 bg-rose-50':'border-amber-500 bg-amber-50')}>
 <h3 className="text-base font-extrabold flex gap-2 items-center"><StatusIcon size={18} aria-hidden className="shrink-0"/>{test?'Test · ':''}{message}</h3>
 <p className="text-sm">{test?'No money is collected. This test does not create a purchase or send email.':success?'Your PDF is ready in My Library. Your access link will also arrive by email.':message==='Payment refunded'?'Download access has ended. Check the original payment method for the credit.':message==='Checking payment'?'Waiting for confirmation. Please leave this page open.':message==='Checkout unavailable'?'We could not open checkout. Refresh pricing and check your order history before trying again.':'Do not pay again if debited. Check My Purchases and your bank. Keep the UPI reference and contact support if the status differs.'}</p>
 {order&&<p className="break-all font-mono text-xs bg-white/80 p-2 rounded-lg">Order {order}</p>}
 {!test&&<a className="inline-block text-sm hover:underline text-indigo-700 font-bold" href={'mailto:hola@refirely.com?subject='+encodeURIComponent(title+' '+order)}>Contact support</a>}
 {!test&&!success&&!['Checking payment','Payment refunded','Payment under review'].includes(message)&&<div className="space-y-2 text-sm">
 <p>Only continue if no payment was submitted or your bank confirms it failed. Close other payment windows first.</p>
 <button type="button" className="underline font-semibold" onClick={()=>window.location.reload()}>Refresh prices and choose billing country again</button>
 </div>}
 </div>:<>
 <p className="text-xs leading-relaxed text-slate-600">Master edition without nationality supplements. Payment methods vary by country. {test?'Use Razorpay’s simulated bank.':'Download from My Library after payment. We’ll email your access link.'}</p>
 {!test&&buyer!=='login'&&<p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">Close any earlier checkout before switching billing country.</p>}
 {!test&&<div className="rounded-xl bg-white/80 p-3 text-xs text-slate-700 leading-relaxed">
 <strong className="text-teal-800">One payment via Razorpay</strong> · No subscription<br/>
 {buyer==='login'?'Sign in with the email you’ll use for My Library. You can check the price before paying.':'After payment confirmation, open My Library for your PDF.'}
 <div className="flex flex-wrap gap-3 mt-1 font-semibold text-indigo-800"><a target="_blank" rel="noopener" href="/refund-policy">Refund policy ↗</a><a target="_blank" rel="noopener" href="/methodology">Sources ↗</a><a href="mailto:hola@refirely.com">Get help</a></div></div>}
 <button type="button" disabled={busy||(buyer!=='login'&&!display)} onClick={checkout} className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 via-indigo-700 to-fuchsia-700 text-white text-sm font-bold px-3 py-2 shadow-sm motion-safe:transition hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer">{busy?<LoaderCircle aria-hidden size={16} className="motion-safe:animate-spin"/>:<ShieldCheck aria-hidden size={16} className="shrink-0"/>}{buyer==='login'?'Sign in to buy '+title:busy?'Opening checkout…':test?'Start simulated payment':display?'Proceed to Pay · '+display:billing?'Check price above':'Choose a billing country'}</button></>}
 <a className={success?primary:"flex w-fit mx-auto gap-1 items-center text-sm text-indigo-800 font-bold hover:underline"} href={success?'/dashboard#library':'/dashboard#purchases'}>{success?'Open My Library':'My Purchases'} <ArrowRight size={15} aria-hidden/></a>
 </section>;
}
