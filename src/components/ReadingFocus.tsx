import React from 'react';
import {focusLabel,type Focus} from '../utils/readingPaths';
export function ReadingFocus({focus,setFocus,budget}:{focus:Focus,setFocus:(f:Focus)=>void,budget:boolean}){
 return <fieldset className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-violet-50 p-4 space-y-3">
   <legend className="px-2 font-bold text-slate-800">Choose your reading focus</legend>
   <div className="flex flex-wrap gap-2">{(['both','retiree','nomad'] as const).map(k=>
     <button key={k} type="button" aria-pressed={focus===k} onClick={()=>setFocus(k)}
       className={'rounded-xl px-3 py-2 text-sm font-semibold transition-colors '+(focus===k?'bg-teal-800 text-white':'bg-white border border-indigo-100 text-indigo-900 hover:bg-indigo-50')}>
       {focusLabel[k]}</button>)}</div>
   <p className="text-sm text-slate-700">{focus==='both'?'Compare both lifestyles.':focus==='nomad'?'Explore remote work without the annual retirement and FIRE worksheets.':'Focus on retirement without the remote-work worksheet.'} Shared country chapters stay available. Passport and residence are separate choices.</p>
   {!budget&&<p className="text-sm text-amber-900">Select living costs to include the detailed budget worksheets.</p>}
   <p className="text-xs text-slate-600">Your PDF includes its own contents page. Free previews and the separate index describe the complete Master.</p>
 </fieldset>
}
