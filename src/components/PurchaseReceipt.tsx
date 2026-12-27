import React,{useEffect,useRef} from 'react'
import {CheckCircle2,LibraryBig,ArrowRight,FileCheck2} from 'lucide-react'
const art=import.meta.glob('../assets/dossier-covers/*.webp',{eager:true,import:'default'}) as Record<string,string>
export type Receipt={order:string,total:string,guides:{id:string,name:string,pages:number}[]}
export function PurchaseReceipt({receipt}:{receipt:Receipt}){
 const single=receipt.guides.length===1
 const titleId=single?'individual-receipt-title':'bundle-receipt-title'
 const heading=useRef<HTMLHeadingElement>(null)
 const section=useRef<HTMLElement>(null)
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>{
   heading.current?.focus({preventScroll:true})
   section.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[])
 return <section ref={section} aria-labelledby={titleId} className="scroll-mt-24 max-w-4xl mx-auto px-4 my-6">
  <div className="bg-gradient-to-br from-teal-50 via-white to-amber-50 border border-teal-200 rounded-[2rem] shadow-sm p-4 sm:p-5 text-left text-slate-900">
   <div className="flex items-center gap-2 text-teal-800 font-bold uppercase tracking-widest text-xs">
    <CheckCircle2 aria-hidden="true" className="w-7 h-7 text-teal-600"/> Payment confirmed
   </div>
   <h2 ref={heading} tabIndex={-1} id={titleId} className="mt-3 text-3xl font-extrabold tracking-tight leading-tight outline-none">Thank you for your order!</h2>
   <p role="status" className="mt-2 text-slate-700">{single?'Your Master guide is ready. Download the PDF in My Library.':`Your ${receipt.guides.length} Master guides are ready. Download each PDF separately in My Library.`}</p>
   <div className="flex flex-wrap items-center justify-between gap-3 my-5">
    <a href="/dashboard#library" className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-sky-700 px-5 py-3 text-white font-bold shadow-sm hover:shadow-md transition-shadow focus-visible:outline-2 focus-visible:outline-indigo-700"><LibraryBig aria-hidden="true" size={20}/>Open My Library<ArrowRight aria-hidden="true" size={18}/></a>
    <span className="text-sm text-slate-600">Total paid <strong className="text-xl text-slate-900 ml-1">{receipt.total}</strong></span>
   </div>
   <ul className={single?'grid gap-2':'grid sm:grid-cols-2 lg:grid-cols-3 gap-2'} aria-label="Purchased guides">
    {receipt.guides.map(g=><li key={g.id} className="flex items-center gap-3 bg-white rounded-2xl border border-indigo-100 p-2.5">
     <img className="rounded-xl object-cover w-16 h-14" width="64" height="56" alt="" src={art['../assets/dossier-covers/'+g.id+'.webp']}/>
     <div><strong className="leading-tight">{g.name}</strong><div className="flex items-center gap-1 text-xs text-teal-800 mt-1"><FileCheck2 aria-hidden="true" size={15}/>PDF · {g.pages} pages</div></div>
    </li>)}
   </ul>
   <div className="mt-5 pt-4 border-t border-slate-200 text-sm text-slate-600 flex flex-wrap gap-3 justify-between">
    <span>Order ID <span className="break-all font-mono text-slate-800 select-all">{receipt.order}</span></span>
    <a className="font-bold text-indigo-700 underline underline-offset-4" href="/dashboard#purchases">View order history</a>
   </div>
  </div>
   {single&&<a className="inline-block mt-3 text-sm underline text-indigo-700" href={'mailto:hola@refirely.com?subject='+encodeURIComponent(receipt.guides[0].name+' Master '+receipt.order)}>Contact support</a>}
 </section>
}

import {CircleX,CirclePause,Clock3} from 'lucide-react'
type Situation='failed'|'closed'|'pending'
export type Issue={receipt:Receipt,state:Situation,recheck:()=>Promise<void>}
type Row={id:string,countryId:string,status:string,pages?:number}
export function monitorPurchase(receipt:Receipt,load:()=>Promise<Row[]>,active:()=>boolean,show:(issue:Issue|null)=>void,ready:(receipt:Receipt)=>void,finish:()=>void,refund?:()=>void){
 let started=false,complete=false,closed=false,attempted=false
 async function check(rounds:number){
  let state:Situation='pending'
  for(let i=0;i<rounds&&active();i++){
   state='pending'
   try{
    const rows=await load()
    if(!active()||complete)return
    const matches=receipt.guides.map(g=>rows.find(x=>x.countryId===g.id&&x.id===(receipt.guides.length===1?receipt.order:receipt.order+'~'+g.id)))
    if(matches.every(x=>x?.status==='Ready')){
     complete=true
     show(null);finish()
     ready({...receipt,guides:receipt.guides.map((g,i)=>({...g,pages:matches[i]?.pages||g.pages}))})
     return
    }
    if(refund&&matches.every(x=>x?.status==='Refunded')){complete=true;show(null);finish();refund();return}
    if(matches.every(x=>x?.status==='Failed')){state='failed';break}
    if(closed&&!attempted&&matches.every(x=>x?.status==='Pending'))state='closed'
   }catch{}
   if(i+1<rounds)await new Promise(resolve=>setTimeout(resolve,2000))
  }
  if(active()&&!complete){show({receipt,state,recheck:()=>check(1)});finish()}
 }
 return (event:'dismiss'|'failure'|'success')=>{
  if(event==='dismiss')closed=true
  else attempted=true
  if(started)return
  started=true
  return check(6)
 }
}
export function PaymentIssue({issue,back}:{issue:Issue,back:()=>void}){
 const {receipt,state}=issue
 const single=receipt.guides.length===1
 const pending=state==='pending',failed=state==='failed'
 const [busy,setBusy]=React.useState(false)
 const [message,say]=React.useState('')
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true});heading.current?.closest('section')?.scrollIntoView({block:'start'})},[state])
 const Icon=pending?Clock3:failed?CircleX:CirclePause
 const tone=pending?'bg-amber-50 text-amber-900':failed?'bg-rose-50 text-rose-900':'bg-indigo-50 text-indigo-900'
 return <section data-result={state} className="max-w-4xl mx-auto scroll-mt-24 my-5 text-left">
 <div className={'rounded-[2rem] shadow-sm p-5 bg-gradient-to-br via-white to-amber-50 border text-slate-900 '+(pending?'from-amber-50 border-amber-200':failed?'from-rose-50 border-rose-200':'from-indigo-50 border-indigo-200')}>
 <div className={'inline-flex items-center gap-2 uppercase tracking-widest text-xs font-bold rounded-xl '+tone}><Icon aria-hidden size={26}/>{pending?'Payment pending':failed?'Payment failed':'Checkout cancelled'}</div>
 <h2 ref={heading} tabIndex={-1} className="text-3xl font-extrabold leading-tight tracking-tight mt-3 outline-none">{pending?'Waiting for confirmation':failed?'Payment didn’t go through':'You closed checkout'}</h2>
 <p className="mt-2 text-slate-700">{pending?'We haven’t received a final payment result yet. Once confirmed, your purchase will appear in My Library.':failed?'We couldn’t complete this purchase. You can review your selection and choose another payment method.':'The payment window closed. We haven’t confirmed a payment yet.'}</p>
 <div className="flex flex-wrap justify-between items-center gap-2 mt-5 mb-3 text-sm"><b>{single?'Master edition':receipt.guides.length+'-guide bundle'}</b><span>Order total <strong className="text-xl">{receipt.total}</strong></span></div>
   <ul className={single?'grid gap-2':'grid sm:grid-cols-2 lg:grid-cols-3 gap-2'} aria-label="Selected guides">
    {receipt.guides.map(g=><li key={g.id} className="flex items-center gap-3 bg-white rounded-2xl border border-indigo-100 p-2.5">
     <img className="rounded-xl object-cover w-16 h-14" width="64" height="56" alt="" src={art['../assets/dossier-covers/'+g.id+'.webp']}/>
     <div><strong className="leading-tight">{g.name}</strong><div className="flex items-center gap-1 text-xs text-teal-800 mt-1"><FileCheck2 aria-hidden="true" size={15}/>PDF · {g.pages} pages</div></div>
    </li>)}
   </ul>

 <p className={'my-4 text-sm p-4 rounded-2xl '+tone}>{pending?'Please don’t pay again. If you see a debit, keep your payment reference for support.':'If you submitted a payment or see a debit, don’t pay again. Check your order history and contact support if needed.'}</p>
 <div className="flex flex-wrap gap-3">
 <button type="button" className="w-full sm:w-auto rounded-2xl px-5 py-3 text-white font-bold bg-gradient-to-r from-indigo-700 to-sky-700" disabled={busy} onClick={async()=>{
 if(!pending){back();return}
 setBusy(true);say('')
 try{await issue.recheck();say('Status checked. If still pending, please wait before checking again.')}finally{setBusy(false)}
 }}>{busy?'Checking…':pending?'Check order status':failed?'Review checkout →':'Return to checkout →'}</button>
 <a className="text-center w-full sm:w-auto rounded-2xl border border-indigo-100 bg-white text-indigo-700 font-bold px-4 py-3" href={pending?'/dashboard#library':'/dashboard#purchases'}>{pending?'Open My Library':'View order history'}</a></div>
 <p className="text-sm" role="status">{message}</p>
 <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600 flex flex-wrap gap-3 justify-between"><span>Order ID <code className="break-all">{receipt.order}</code></span><a className="text-indigo-700 font-bold underline" href={'mailto:hola@refirely.com?subject='+encodeURIComponent('Payment enquiry '+receipt.order)}>Contact support</a></div>
 </div></section>
}
