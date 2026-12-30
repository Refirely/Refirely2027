import React from 'react'
import {keys,topicPath,topics,type Topic} from '../topics'
import type {Country} from '../types'
import {getCountryNomadProfile} from '../data/countryNomadProfiles'
import {getCountryHealthcareProfile} from '../data/countryHealthcare'
import notes from '../data/routeReview.json'
import ranks from '../data/destinationRanks.json'
import insights from '../data/shortlistNotes.json'

export function TopicLinks({id,active,go}:{id:string,active?:Topic,go?:(k:Topic)=>void}){
 return <nav aria-label="Country topics" className="flex flex-wrap gap-2 my-4">
 {keys.map(k=><a key={k} href={topicPath(id,k)} aria-current={active===k?'page':undefined}
 onClick={ev=>{if(go&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&!ev.shiftKey){ev.preventDefault();go(k)}}}
 className={'rounded-xl px-3 py-2.5 text-sm font-bold '+(active===k?'bg-indigo-700 text-white':'bg-indigo-50 text-indigo-800 hover:bg-indigo-100')}>{topics[k].label}</a>)}
 </nav>
}
export function CountryTopic({country:c,topic:k}:{country:Country,topic:Topic}){
 const b=c.costOfLiving,n=getCountryNomadProfile(c),h=getCountryHealthcareProfile(c)
 const note=notes[c.id as keyof typeof notes],rank=ranks[c.id as keyof typeof ranks],report=insights[c.id as keyof typeof insights]
 const usd=(v:number)=>'$'+v.toLocaleString('en-US')
 const city=c.topCities.slice(0,3).map(x=>x.name).join(', ')
 const [title,body,details]={
 'cost-of-living':['What changes your monthly budget?',`In ${c.name}, a single person’s estimated monthly budget is ${usd(b.monthlyBudgetSingleUSD)}. For a couple, the estimate is ${usd(b.monthlyBudgetCoupleUSD)}. Use these as starting points and compare actual leases before deciding.`,`A one-bedroom home averages an estimated ${usd(b.rent1BedCenterUSD)} in the centre and ${usd(b.rent1BedOutsideUSD)} outside it. Allow about ${usd(b.utilitiesMonthlyUSD)} for monthly utilities. Check which bills the rent includes so you avoid counting them twice.`],
 retirement:['Where would you feel at home?',c.overview,`Compare ${city} during a trial stay. Look at the trip from each neighbourhood to groceries and medical care. The national estimate for a couple is ${usd(b.monthlyBudgetCoupleUSD*12)} a year before personal adjustments. ${c.cons[0]||''}`],
 visas:['Which route fits your plans?',note?.note||rank?.route||c.visa.retirementVisaName,`${c.visa.retirementVisaName} — ${c.visa.keyRequirements.join(' • ')}. For remote work, check the conditions of ${n.remoteWorkVisaName}. ${n.remoteWorkVisaStay}. Confirm the rules for your passport and place of application before booking.`],
 healthcare:['Where would you get routine care?',report?.care||c.lifestyle.healthcareSummary,`Public system: ${h.routineCare.publicSystemName}. Ask whether your residency status qualifies you for coverage. For private GP appointments, the guide gives this wait estimate — ${h.routineCare.gpWaitTimePrivate}. Confirm direct billing with your insurer and save the emergency number ${h.emergencyServices.emergencyNumberPrimary}.`],
 'digital-nomad':['What would six months of remote work cost?',`For a furnished stay, start with ${usd(n.furnishedShortTermRentUSD)} a month for housing and ${usd(n.coworkingMonthlyUSD)} for coworking. The combined living budget is ${usd(n.monthlyNomadBurnUSD)} a month, or ${usd(n.sixMonthRunwayUSD)} over six months.`,`Compare ${n.topNomadCities.join(', ')}. ${report?.digital||n.remoteWorkVisaDetails} Test a video call from the property during your normal working hours before committing to a longer lease.`]
 }[k]
 const refs=(rank?.sources||[]).filter(([label])=>k==='healthcare'?/health/i.test(label):k==='digital-nomad'?/work/i.test(label):/residence/i.test(label)&&k==='visas')
 return <section data-country-topic={k} className="break-words rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 sm:p-7 text-slate-700 mb-6">
 <h2 className="text-xl font-extrabold text-indigo-950 mb-3">{title}</h2>
 <div className="grid gap-3 sm:grid-cols-2 leading-relaxed"><p>{body.replace(/\.{2,}/g,".")}</p><p>{details.replace(/\.{2,}/g,".")}</p></div>
 <div className="flex flex-wrap gap-3 mt-3 text-sm font-semibold text-teal-800">
 {c.lastVerified&&<span>Country data · {c.lastVerified}</span>}
 {refs.map(([label,url])=><a key={url} target="_blank" rel="noopener noreferrer" className="underline" href={url}>{label} ↗</a>)}
 <a href="/methodology" className="underline">Sources and methodology</a></div></section>
}
