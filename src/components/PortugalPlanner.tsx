import React, {useState} from 'react';
import {ArrowRight, Calculator} from 'lucide-react';
import {SaveEdition} from './ReadingList';

const euro = new Intl.NumberFormat('en-IE',{style:'currency', currency:'EUR', maximumFractionDigits:2});
export function PortugalPlanner({open}:{open:()=>void}){
  React.useEffect(()=>{
    if(location.hash!=='#portugal-planner')return;
    const frame=requestAnimationFrame(()=>document.getElementById('portugal-planner')?.scrollIntoView({block:'start',behavior:'instant'}));
    return ()=>cancelAnimationFrame(frame);
  },[]);
  const [values,setValues]=useState(['900','650','1300']);
  const valid=values.every(v=>/^\d{1,7}(\.\d{1,2})?$/.test(v));
  const [rent,other,income]=values.map(v=>Math.round(Number(v)*100));
  const gap=rent+other-income;
  return <section id="portugal-planner" aria-label="Portugal budget planner" className="scroll-mt-28 grid lg:grid-cols-5 overflow-hidden rounded-3xl border border-teal-900/15 bg-white shadow-sm">
    <div className="lg:col-span-2 relative overflow-hidden bg-teal-950 text-white p-6 sm:p-8">
      <svg aria-hidden="true" className="absolute bottom-0 inset-x-0 w-full" viewBox="0 0 420 104" fill="none">
        <circle cx="321" cy="67" r="45" fill="#fbbf6c"/>
        <path d="M0 90L125 54L235 82L420 56V104H0Z" fill="#17837c"/>
        {[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${i*40-10} ${i*10+17})`}>
          <path fill={i%2?'#ffdea4':'#fffbeb'} d="M0 15H40V90H0Z"/><path fill="#db6743" d="M-2 15L10 1H31L43 15Z"/>
          {[0,1,2].map(y=><path key={y} transform={`translate(0 ${y*22})`} fill="#175665" d="M7 21H14V34H7ZM25 21H32V34H25Z"/>)}
        </g>)}
      </svg>
      <div className="relative pb-24">
        <p className="text-xs tracking-widest uppercase font-bold text-teal-200">Country spotlight</p>
        <h2 className="text-4xl font-black mt-3">Portugal</h2>
        <p className="my-4 text-sm leading-relaxed text-teal-50">Would your pension cover a year in Portugal? Try a local rent quote and your monthly income, then explore residency and healthcare.</p>
        <button onClick={open} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 bg-white text-teal-950 text-sm font-bold hover:bg-amber-100">Preview Portugal <ArrowRight size={16}/></button>
      </div>
    </div>
    <div className="lg:col-span-3 p-5 sm:p-8 min-w-0">
      <h3 className="flex gap-2 items-center text-lg font-bold"><Calculator size={20}/>Monthly budget in euros</h3>
      <p className="text-sm text-slate-600 mt-1">Example inputs only. Your figures stay on this page.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5">
        {['Rent','Other expenses','Net income'].map((label,i)=><label key={label} className="text-sm font-semibold last:col-span-2 sm:last:col-span-1">{label}
          <input inputMode="decimal" value={values[i]} maxLength={10} onChange={e=>setValues(values.map((v,j)=>i===j?e.target.value.replace(',','.'):v))}
            className="block w-full min-w-0 mt-1 p-3 text-base tabular-nums bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600"/>
        </label>)}
      </div>
      <div role="status" className="rounded-2xl bg-teal-50 text-teal-950 p-4 grid sm:grid-cols-2 gap-3 text-sm">
        {valid?<><div>Monthly expenses<strong className="block text-xl">{euro.format((rent+other)/100)}</strong></div>
        <div>{gap>0?'Annual shortfall':gap<0?'Annual surplus':'Annual balance'}<strong className="block text-xl">{euro.format(Math.abs(gap)*12/100)}</strong></div></>:'Use a non-negative amount with up to two decimal places in each field.'}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 items-center justify-between pb-10 sm:pb-0">
        <button className="text-xs font-semibold text-slate-600 underline p-2" onClick={()=>setValues(['900','650','1300'])}>Reset example</button>
        <SaveEdition id="portugal" name="Portugal"/>
      </div>
    </div>
  </section>
}
