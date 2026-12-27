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
