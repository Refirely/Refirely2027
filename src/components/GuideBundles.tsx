import {checkoutLogin} from '../utils/growth'
import {PurchaseReceipt,type Receipt,PaymentIssue,monitorPurchase,type Issue} from './PurchaseReceipt'
import {CoverFan} from './GuideShelf'
import React,{useState,useEffect,useRef} from 'react'
import {CheckCircle2,LibraryBig,ArrowRight,FileCheck2} from 'lucide-react'
import {auth} from '../firebase'
import {useApp} from '../context/AppContext'
import {accountOrigin} from './AccountLibrary'
import {billingDefault,rememberBilling} from './billingDefault'
import {money,defaultIndiaRates,type Release} from './CommercialCatalog'
import {funnel} from '../utils/growth'
import regions from '../data/portugalRegions.json'
import {primary,control} from './CommerceUi'
const tiers=[3,5,10]
const foreign=[1999,2999,4999]
const names=new Intl.DisplayNames(['en'],{type:'region'})
const countries=Object.keys(regions).sort((a,b)=>names.of(a)!.localeCompare(names.of(b)!))
import {ReleaseArtwork} from './ReleaseArtwork'
const initialSelection=()=>typeof location==='undefined'?[]:(new URLSearchParams(location.search).get('bundle')||'').split(',').filter(Boolean)
type Props={indiaRates?:readonly number[],items:Map<string,Release>,paused:string[],ready:boolean,displayCurrency?:"INR"|"USD"|"EUR"}
export function GuideBundles({indiaRates=defaultIndiaRates,items,paused,ready,displayCurrency='INR'}:Props){
 const prices=foreign.map((value,i)=>({INR:indiaRates[i+1],USD:value,EUR:value}))
 const [seed]=useState(initialSelection)
 const {loginWithGoogle,openAuthModal}=useApp()
 const [expanded,expand]=useState(seed.length>0)
 const [uid,setUid]=useState('')
 const [owned,setOwned]=useState<string[]>([])
 const [verified,verify]=useState(false)
 const [billing,setBilling]=useState(()=>billingDefault('guest'))
 const [pick,choose]=useState<string[]>(Array.from(new Set(seed)).slice(0,10))
 const [busy,setBusy]=useState(false)
 const [note,say]=useState('')
 const [issue,setIssue]=useState<Issue|null>(null)
 const [receipt,done]=useState<Receipt|null>(null)
 const [checkingOrder,checkOrder]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null)

 useEffect(()=>{
  if(!checkingOrder)return
  const frame=requestAnimationFrame(()=>{
   heading.current?.focus({preventScroll:true})

   section.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[checkingOrder])
 const processing=useRef(false)
 const section=useRef<HTMLElement>(null)
 const opened=useRef(false)
 useEffect(()=>{
  if(ready&&seed.length&&!opened.current){opened.current=true;section.current?.scrollIntoView({block:'start'})}
 },[ready,seed])
 const list=[...items.values()].filter(x=>!paused.includes(x.countryId)).sort((a,b)=>a.name.localeCompare(b.name))
 const ids=pick.filter(k=>items.has(k)&&!paused.includes(k)&&!owned.includes(k))
 const currency=regions[billing as keyof typeof regions] as 'INR'|'USD'|'EUR'
 const index=tiers.indexOf(ids.length)
 const amount=prices[index]?.[currency]
 useEffect(()=>{
  if(!expanded||!accountOrigin)return
  let active=true
  const stop=auth.onAuthStateChanged(async user=>{
   const id=user?.uid||''
   setUid(id);setOwned([]);verify(false);setIssue(null);done(null);checkOrder(false);say('')
   if(!user)return
   if(!user.emailVerified){say('Verify your email before buying.');return}
   checkoutLogin('guide-bundle',true)
   setBilling(billingDefault(id))
   try{
    const res=await fetch(accountOrigin+'/api/dossiers',{headers:{Authorization:'Bearer '+await user.getIdToken()},cache:'no-store',redirect:'error'})
    const data=await res.json()
    if(!res.ok||data.ownerId!==id||!Array.isArray(data.orders))throw Error()
    if(active&&auth.currentUser?.uid===id){
     setOwned(data.orders.filter((x:{status:string})=>!['Pending','Failed'].includes(x.status)).map((x:{countryId:string})=>x.countryId))
     verify(true)
    }
   }catch{if(active)say('Unable to check My Library. Reload before paying.')}
  })
  return ()=>{active=false;stop()}
 },[expanded])
 async function pay(){
  if(!uid){checkoutLogin('guide-bundle');if(import.meta.env.VITE_INDIA_ACCESS==='true')openAuthModal('login');else await loginWithGoogle();return}
  const user=auth.currentUser
  if(processing.current||!verified||!user||user.uid!==uid||!amount||!accountOrigin)return
  processing.current=true;setBusy(true);say('Checking your selection…')
  const finish=()=>{processing.current=false;setBusy(false);checkOrder(false)}
  try{
   const headers={Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json','X-Billing-Country':billing}
   const request=async(extra:Record<string,string>)=>{
    const r=await fetch(accountOrigin+'/api/bundles',{method:'POST',headers:{...headers,...extra},body:JSON.stringify({ids}),redirect:'error',signal:AbortSignal.timeout(90000)})
    if(!r.ok)throw Error()
    const val=await r.json()
    if(auth.currentUser?.uid!==uid||val.amount!==amount||val.currency!==currency)throw Error()
    return val
   }
   const q=await request({'X-Quote':'1'})
   if(!/^bundle\/[a-f0-9]{64}$/.test(q.revision))throw Error()
   const order=await request({'X-Product-Revision':q.revision,'X-Expected-Amount':String(amount)})
   if(!/^rzp_live_[a-zA-Z0-9]+$/.test(order.key)||!/^order_[a-zA-Z0-9]+$/.test(order.id))throw Error()
   type Payment={open:()=>void,on?:(event:string,callback:()=>void)=>void}
   const win=window as Window&{Razorpay?:new(o:Record<string,unknown>)=>Payment}
   if(!win.Razorpay)await new Promise<void>((ok,fail)=>{
    const script=document.createElement('script')
    script.src='https://checkout.razorpay.com/v1/checkout.js'
    script.onload=()=>ok();script.onerror=fail;document.head.appendChild(script)
   })
   if(!win.Razorpay||auth.currentUser?.uid!==uid)throw Error()
   const sku=['three','five','ten'][index]+'-guide-bundle'
   let lastIssue=""
    const monitor=monitorPurchase({order:order.id,total:money(prices[index],currency),guides:ids.map(id=>({id,name:items.get(id)!.name,pages:items.get(id)!.pages}))},
    async()=>{
     const res=await fetch(accountOrigin+'/api/dossiers',{headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)})
     const data=await res.json()
     if(!res.ok||data.ownerId!==uid||!Array.isArray(data.orders))throw Error()
     return data.orders
    },()=>auth.currentUser?.uid===uid,next=>{setIssue(next);if(next && lastIssue!==next.state){lastIssue=next.state;funnel(next.state==='failed'?'checkout_failed':next.state==='closed'?'checkout_closed':'checkout_pending',sku)}},receipt=>{done(receipt);say('');funnel('purchase',sku,order)},finish)
   let started=false
   const confirm=(event:'dismiss'|'failure'|'success')=>{
    if(!started){started=true;checkOrder(true)}
    void monitor(event)
   }
   const checkout=new win.Razorpay({key:order.key,order_id:order.id,amount,currency,name:'ReFIREly',description:ids.length+' Master guides',retry:{enabled:false},handler:()=>confirm('success'),modal:{ondismiss:()=>confirm('dismiss')}})
   checkout.on?.('payment.failed',()=>confirm('failure'))
   checkout.open();funnel('begin_checkout',sku,order)
   say('Complete the payment in the secure window.')
  }catch{say('Checkout could not start. Check your selection and My Library, then refresh.');finish()}
 }
 if(issue)return <PaymentIssue issue={issue} back={()=>{setIssue(null);say('')}}/>
 if(receipt)return <PurchaseReceipt receipt={receipt}/>
 if(checkingOrder)return <section ref={section} className="scroll-mt-24 max-w-4xl mx-auto px-4 my-6">
  <div role="status" className="bg-gradient-to-br from-indigo-50 via-white to-teal-50 p-6 rounded-3xl border border-indigo-100">
   <h2 tabIndex={-1} ref={heading} className="font-bold text-xl text-indigo-900 outline-none">Checking your payment</h2>
   <p className="mt-2 text-slate-700">Please keep this page open while we check your order. You don’t need to pay again.</p>
  </div>
 </section>
 if(!expanded)return <section ref={section} className="bundle31"><CoverFan/><div><strong>Build your collection</strong><p>3 guides for {money(prices[0],displayCurrency)} · Save {money({INR:3*indiaRates[0]-prices[0].INR,USD:998,EUR:998},displayCurrency)}</p></div><button type="button" onClick={()=>{funnel('bundle_open','collection');expand(true)}}>Bundle →</button></section>
 return <section ref={section} className="scroll-mt-24 max-w-6xl mx-auto my-4">
  <div className="p-5 sm:p-8 rounded-[2rem] border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-amber-50 shadow-sm">
   <a href="/guides" className="text-indigo-700 font-bold text-sm">Browse planning guides and comparisons ↗</a>
   <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 my-3">Build your own collection</h2>
   <p className="mb-4">Choose 3, 5 or 10 Master guides. One payment, individual PDFs in My Library.</p>
   {!expanded?<button className={primary} onClick={()=>{funnel('bundle_open','collection');expand(true)}}>Explore bundles →</button>:!ready?<p role="status">Waiting for the current catalogue…</p>:<>
   <fieldset disabled={busy}>
    <label className="block text-sm font-bold">Billing country
     <select className={control+' block max-w-full mt-1'} value={billing} onChange={e=>{setBilling(e.target.value);if(uid)rememberBilling(uid,e.target.value)}}>
      {countries.map(k=><option key={k} value={k}>{String.fromCodePoint(...[...k].map(c=>127397+c.charCodeAt(0)))} {names.of(k)}</option>)}
     </select>
    </label>
    <div className="grid sm:grid-cols-3 gap-3 my-5">{tiers.map((n,i)=><div key={n} className={'rounded-2xl border p-4 '+(index===i?'bg-teal-100 border-teal-400':'bg-white border-slate-200')}>
     <strong>{n} guides · {money(prices[i],currency)}</strong><p className="text-teal-800 text-sm">Save {money({INR:n*indiaRates[0]-prices[i].INR,USD:n*999-prices[i].USD,EUR:n*999-prices[i].EUR},currency)}</p></div>)}</div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-96 overflow-auto p-1">
     {list.map(({countryId:k,name,media})=><label key={k} className={'flex items-center gap-3 rounded-xl p-3 border '+(ids.includes(k)?'bg-teal-50 border-teal-400':'bg-white border-slate-100')}>
     <input type="checkbox" checked={ids.includes(k)} disabled={owned.includes(k)||(!ids.includes(k)&&ids.length>=10)} onChange={()=>{if(!ids.includes(k))funnel('bundle_select',k);choose(ids.includes(k)?ids.filter(x=>x!==k):[...ids,k])}}/>
     <ReleaseArtwork className="rounded-lg object-cover w-14 h-12" release={{countryId:k,name,media}}/>{name}{owned.includes(k)?' · Unavailable':''}
     </label>)}
    </div>
    <p className="my-3 text-sm" aria-live="polite">{ids.length} selected · {ids.map(k=>items.get(k)?.name).join(', ')}</p>
    <button className={primary} onClick={pay} disabled={!accountOrigin||index<0||!!uid&&!verified}>{!uid?'Sign in to continue':index<0?'Select 3, 5 or 10 guides':'Pay '+money(prices[index],currency)}</button>
   </fieldset>
   <p role="status" className="mt-3 break-words">{note}{import.meta.env.VITE_INDIA_ACCESS==='true'&&uid&&auth.currentUser?.uid===uid&&!auth.currentUser.emailVerified&&<a className="ml-2 underline" href="/dashboard#profile">Verify delivery email in Profile</a>}</p>{uid&&<a className="font-bold text-indigo-700" href="/dashboard#library">Open My Library →</a>}
   </>}
  </div>
 </section>
}
