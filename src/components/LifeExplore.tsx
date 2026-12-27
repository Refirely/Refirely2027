import React,{useState} from 'react'
import {life,ages,profiles,factors,presets,shortlist,nights,labels} from '../data/lifestyle'
import {places,type Place} from '../data/shortlist'
import './life.css'
const images=import.meta.glob<string>('../assets/dossier-covers/*.webp',{eager:true,query:'?url',import:'default'})
export function LifeDetails({id}:{id:Place}){
 const a=life(id)!,p=places.find(x=>x.id===id)!
 return <div className="lf-info"><b>Meeting people · {a.dating}</b><p>{a.meet}</p><b>Later life · 40+ / 50+ / 60+</b><p>{a.mature}</p><b>Evenings · {a.night}</b><p>{a.evening}. {p.guide[5]}</p><p>{p.guide[6]}</p>
 <b>Women per 100 men · 2024</b>{ages.map((s,i)=><div className="lf-bar" key={s}>{s}<i style={{width:a.ratios[i]/1.65+'%'}}/>{a.ratios[i].toFixed(1)}</div>)}<small>World Bank WDI · national population, including people in relationships.</small>
 <p>{p.route}</p><b>LGBTQ+ travel · country guidance</b><p>{a.lgbt}</p><a href={p.sources[2][1]} target="_blank" rel="noreferrer">Local safety and LGBTQ+ travel guidance ↗</a></div>
}
export function LifeMethod(){return <details className="lf-info"><summary>About lifestyle rankings and sources</summary>
 <p>These preferences leave the nine-factor model unchanged. Positions use all 15 countries even when filtered. Equal results share a place. Retirement uses the original order scaled across five levels. Other inputs use evenly spaced descriptive levels. A required but unconfirmed retirement route leaves the result unranked.</p>
 <p>Single retiree combines retirement 50%, meeting people 20%, groups, community and safety 10% each. Solo expat uses meeting people 10%, groups 20%, community and safety 25% each, affordability and transport 10% each. Check immigration eligibility separately. Custom weights are proportional.</p>
 <p>Later life blends meeting people (50%), group variety and transport (25% each). Making friends combines community and groups (40% each) with meeting people (20%). Night walking uses our solo female travel assessment. Leisure uses our travel guide. Both are editorial estimates. LGBTQ+ notes summarise available FCDO guidance without a numeric rating.</p><p>Meeting people measures what our guides document. Activities 25%, recurring activity ideas 20%, language activities 15%, international networks 15%, app mentions 10%, national safety 10% and meal costs 5%. More detailed guides can have an advantage. Evening and adult bands are editorial estimates. Local conditions and laws change. They do not establish legality.</p>
 <p><a href="https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS">World Bank WDI</a> · 2024 · CC BY 4.0. We combine five-year shares within each sex with the national female share. All ages includes children. Demographics never affect matching.</p><p>Community combines group activities, classes, outings, networks and regular meetups documented in our guides (60%) with international migrant share (40%). Social groups reflects the variety of exercise, culture, food, learning and community suggestions. For the underlying retirement and remote work profiles we use nine factors, 60% fixed benchmarks and 40% peer comparison. Derived from World Bank WDI and WHO data under CC BY 4.0, and NASA POWER meteorology. See <a href="/methodology">Sources and Methodology</a>.</p></details>}
const budgets=[0,1200,1500,1800,2000,2500,3000]
const climates=['Any climate',...new Set(places.map(p=>life(p.id)!.climate))]
const filters=[['Monthly USD','Any budget',...budgets.slice(1)],['Climate',...climates],['Meeting people','Any level',...labels],['Nightlife','Any scene',...nights],['Population age',...ages],['Population balance','Any balance','More women','More men'],['Route on file','Any route','Retirement','Remote work']]
const clean=filters.map(()=>0)
export function LifeExplore({allowed}:{allowed?:string[]}){
 const [profile,set]=useState(0),[values,V]=useState(clean),[adult,T]=useState(false),[weights,W]=useState(presets[3])
 const [cap,k,min,night,age,balance,route]=values
 const rows=shortlist(profile,age,weights).filter(({a,p})=>(!allowed||allowed.includes(p.id))&&(!cap||a.budget<=budgets[cap])&&(!k||a.climate===climates[k])&&labels.indexOf(a.dating)+1>=min&&nights.indexOf(a.night)+1>=night&&(!balance||(a.ratios[age]-100)*(balance===1?1:-1)>0)&&(!route||p.places[route-1]))
 function reset(){set(0);V(clean);T(false);W(presets[3])}
 return <section className="lf"><header><small>EXPLORE  /  LIFESTYLE COLLECTION</small><h2>Find your kind of place</h2><p>Picture your week, from the first coffee to the last train home.</p>
 <nav>{profiles.slice(0,adult?14:13).map((t,i)=><button key={t} aria-pressed={profile===i} onClick={()=>set(i)}>{t}</button>)}</nav></header>
 {profile===3&&<div className="lf-grid">{factors.map((t,i)=><label key={t}>{t} · {weights[i]}<input type="range" min="0" max="50" step="5" value={weights[i]} onChange={e=>W(weights.map((v,j)=>j===i?+e.target.value:v))}/></label>)}</div>}
 <div className="lf-grid">{filters.map(([t,...opts],j)=><label key={t}>{t}<select value={values[j]} onChange={e=>V(values.map((v,i)=>i===j?+e.target.value:v))}>{opts.map((x,i)=><option value={i} key={x}>{x}</option>)}</select></label>)}
 <button onClick={reset}>Reset preferences</button></div>
 <label><input type="checkbox" checked={adult} onChange={e=>{T(e.target.checked);if(profile===13)set(0)}}/> I’m 18+ and want adult entertainment guidance</label>
 <LifeMethod/>
 <h3 aria-live="polite">{profiles[profile]} · {rows.length} destinations</h3><p>Private review · provisional editorial ratings. Positions stay fixed when filtering. Population ratios describe residents, not dating availability.</p>
 {!rows.length&&<p>No matches. Try relaxing a filter or resetting preferences.</p>}
 {profile===3&&!weights.some(Boolean)&&<p>Give at least one preference a weight to rank your matches.</p>}
 <div className="lf-cards">{rows.map(({a,p,rank})=><article key={p.id}>
 <div className="lf-photo"><img src={images['../assets/dossier-covers/'+p.id+'.webp']} alt=""/><b>{rank?'#'+rank:'Unranked'}</b></div>
 <div className="lf-copy"><h4><img width="25" alt="" src={'/guide-art/'+p.id+'.png'}/>{p.name}</h4><small>{p.city} · USD {a.budget.toLocaleString('en-US')} / month</small>
 <p><strong>{profile===13?a.adult:profile===11?'Night walking · '+a.late:profile===12?'Leisure · '+a.leisure:profile===2?a.night:profile===5?p.factors[9]:profile===6?p.factors[6]:profile===7||profile===8?profiles[profile]:'Meeting people · '+a.dating}</strong></p>
 <p>{rank?profile===0||profile===9?a.mature:profile===11?p.guide[5]:profile===12?p.guide[4]:profile===10?p.guide[3]:profile===2?a.evening:profile===6?p.guide[3]:profile===5?p.guide[4]:a.meet:profile===3&&!weights.some(Boolean)?'No weights selected':p.route}</p>
 <p>{profile===8?(10000/a.ratios[age]).toFixed(1)+' men per 100 women':a.ratios[age].toFixed(1)+' women per 100 men'} · {ages[age]}</p>
 {adult&&<p>18+ coverage · {a.adult}. Confirm local laws and licensing. Consent is essential.</p>}
 <details><summary>Local life &amp; evidence</summary><LifeDetails id={p.id}/></details></div></article>)}</div></section>
}
