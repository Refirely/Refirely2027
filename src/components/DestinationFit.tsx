import React from 'react'
import {ArrowUpRight, ChevronDown, Compass, Globe2, HeartPulse, MapPin, ShieldCheck, Sun, Wallet, Wifi} from 'lucide-react'
import {asOf,fit,methods,rule,weights,type Lens} from '../data/destinationFit'

type Report=NonNullable<ReturnType<typeof fit>>
const palette=['bg-emerald-50 text-emerald-800','bg-rose-50 text-rose-800','bg-sky-50 text-sky-800','bg-indigo-50 text-indigo-800','bg-amber-50 text-amber-900','bg-violet-50 text-violet-800','bg-orange-50 text-orange-800']
const icons=[Wallet,HeartPulse,Wifi,ShieldCheck,MapPin,Globe2,Sun]

export function DestinationFit({report:r,lens}:{report:Report,lens:Lens}){
 const remote=lens==='nomad'
 return <section id="destination-fit" className="mt-6 overflow-hidden rounded-3xl border border-teal-100 bg-white text-left shadow-sm">
  <div className="bg-gradient-to-br from-teal-50 via-sky-50 to-indigo-100 p-5 sm:p-7">
   <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-teal-800"><span className="flex items-center gap-2 uppercase tracking-widest"><Compass size={17}/> Destination fit</span>Research · {asOf}</div>
   <h2 className="mt-3 text-2xl font-bold tracking-tight text-indigo-950">{remote?'Can I work here for a year?':'Could I retire here?'}</h2>
   <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
    <div className="flex gap-3">{(['retiree','nomad'] as const).map(k=><div key={k} className={'min-w-28 rounded-2xl border p-3 '+(k===lens?'border-teal-600 bg-teal-700 text-white shadow-sm':'border-white bg-white/80 text-indigo-950')}>
     <span className="block text-xs font-semibold">{k==='retiree'?'Retiree':'Digital nomad'}</span><strong className="text-3xl tabular-nums">{r[k].score??'—'}</strong> <span className="text-xs">/ 100</span></div>)}</div>
    <div><div className="mb-1 text-xs font-bold text-indigo-800">Route evidence · {r.routes[remote?1:0]}/100</div><p className="text-sm leading-relaxed text-slate-800">{remote?r.work:r.retire}</p></div>
   </div>
   <p className="mt-4 text-xs leading-relaxed text-slate-700"><b>Partial scores · {r[lens].covered}% coverage · limited confidence.</b> Price levels, healthcare, connectivity and route evidence count. The four local assessments below carry no points. Legal access comes first.</p>
  </div>
  <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">{r.metrics.map(([label,value,body],i)=>{
   const Icon=icons[i]
   return <div key={label} className={'rounded-2xl p-4 '+palette[i]+(i===6?' sm:col-span-2':'')}>
    <div className="flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-bold"><Icon size={17}/>{label}</h3>{value!=null&&<b className="text-sm">{value}/100</b>}</div>
    {value!=null&&<div className="my-3 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-current opacity-75" style={{width:value+'%'}}/></div>}
    <p className="mt-2 text-sm leading-relaxed text-slate-800">{body}</p>
   </div>
  })}</div>
  <details className="border-t border-slate-100 px-5 py-4"><summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-indigo-800">Calculation, confidence and sources <ChevronDown size={16}/></summary>
   <p className="my-3 text-sm leading-relaxed">{rule}</p>
   <p className="text-sm">Personal safety, climate, community and transport lack comparable local measures. Older physician data limit confidence. WDI figures adapted by ReFIREly under <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
   <div className="my-3 flex flex-wrap gap-2">{r.sources.map(([label,url])=><a className="rounded-lg bg-teal-50 p-2 text-xs font-medium text-teal-900 hover:underline" href={url} key={url}>{label} ↗</a>)}</div>
  </details>
  <a href="/methodology#fit-method" className="flex items-center gap-2 px-5 pb-5 text-sm font-bold text-teal-800 hover:underline">How the two scores work <ArrowUpRight size={16}/></a>
 </section>
}

export function FitMethod(){
 return <section id="fit-method" className="mb-8 scroll-mt-24 rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 text-slate-800 sm:p-7">
  <p className="text-xs font-bold uppercase tracking-widest text-teal-800">Destination fit · pilot 01</p>
  <h2 className="mt-2 text-2xl font-bold text-indigo-950">One destination, two decisions</h2>
  <p className="my-3 text-sm leading-relaxed">Indonesia, Vietnam and the Philippines · {asOf}. A retiree gives more weight to healthcare. A remote worker gives more to connectivity. The model assumes a one-year stay and does not determine eligibility for a particular passport.</p>
  <div className="overflow-hidden rounded-xl bg-white shadow-sm"><table className="w-full text-left text-xs sm:text-sm"><thead className="bg-indigo-950 text-white"><tr>{['Factor','Retiree','Nomad'].map(t=><th className="p-2" key={t}>{t}</th>)}</tr></thead><tbody>
  {weights.map(([name,a,b],i)=><tr key={name} className="border-b border-slate-100"><td className="p-2">{name}{[2,5,6,7].includes(i)?' *':''}</td>{[a,b].map((w,j)=><td key={j} className="p-2 font-semibold text-teal-800">{w}%</td>)}</tr>)}</tbody></table></div>
  <div className="my-4 space-y-2 text-sm leading-relaxed"><p><b>* Context only.</b> Both scores use 65 of 100 possible weight points. Confidence is limited because four factors remain qualitative and physician counts are from 2021.</p><p>{rule}</p>
  <p>For a retiree, multiply affordability by 25, healthcare by 20, residence evidence by 15 and connectivity by 5. Divide the sum by 65. Calculations use unrounded inputs. The cutoffs below are editorial assumptions.</p></div>
  {methods.map(([label,body])=><details className="border-t border-slate-200 py-3" key={label}><summary className="cursor-pointer font-semibold text-indigo-900">{label}</summary><p className="pt-2 text-sm leading-relaxed">{body}</p></details>)}
  <p className="mt-4 text-xs leading-relaxed">World Bank World Development Indicators · 2024 unless stated. Physicians 2021, out-of-pocket spending 2023. Adapted under <a href="https://creativecommons.org/licenses/by/4.0/" className="underline">CC BY 4.0</a>. Each pilot page links to the underlying series, immigration rules and local sources. Recalculate after a source or rule change. Other destination ratings follow the earlier editorial system.</p>
 </section>
}
