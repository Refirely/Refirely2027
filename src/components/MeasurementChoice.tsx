import {updateConsent} from '../utils/measurement'
import React,{useEffect,useState} from 'react'
export function MeasurementChoice({inline=false}={}){
 const [show,set]=useState(false)
 useEffect(()=>{try{set(!localStorage.getItem('refirely.measurement.v1')||(localStorage.getItem('refirely.measurement.v1')==='all'&&!localStorage.getItem('rf.meta.v1')))}catch{}},[])
 function choose(value:string){
   set(false)
   try{
    localStorage.setItem('refirely.measurement.v1',value)
    localStorage.setItem('rf.meta.v1',value==='all'?'yes':'no')
    if(window.gtag){updateConsent(value);window.location.reload()}
    else if(value!=='no')window.dispatchEvent(new Event('rf-measurement'))
   }catch{/* Denied by default */}
 }
 return <><button onClick={()=>set(true)}>Analytics preferences</button>
 {show&&<aside aria-label="Analytics preferences" className={(inline?"relative mt-2 ":"fixed bottom-4 left-4 right-4 sm:right-auto ")+"max-w-md bg-white border border-indigo-100 rounded-3xl shadow-xl z-[100] p-5 text-sm text-slate-700"}>
 <strong>Help us improve ReFIREly</strong>
 <p className="my-3">Allow optional Google Analytics cookies to measure visits, guide interest and purchases? Analytics + ads also allows Google Ads and Meta Pixel to measure purchases using cookies, order value and currency. You can change this in the footer. <a className="underline" href="/cookie-policy">Cookie policy</a></p>
 <div className="flex gap-3 flex-wrap">{['no','yes','all'].map(x=><button key={x} className="rounded-xl bg-indigo-50 text-indigo-800 px-4 py-3 font-bold" onClick={()=>choose(x)}>{x==='yes'?'Analytics only':x==='all'?'Analytics + ads':'Decline'}</button>)}</div></aside>}</>
}
