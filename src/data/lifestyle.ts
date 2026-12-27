import data from './life.json'
import {places,type Place} from './shortlist'
export const life=(id:string)=>Object.hasOwn(data,id)?data[id as Place]:undefined
export const ages=['All ages','25–34','35–44','45–54','55–64','65+']
export const labels=['Requires careful planning','Good with considerations','Very good','Excellent','Exceptional']
export const nights=['Quiet','Low-key','Moderate','Active','Very active']
export const profiles=['Single retiree','Solo expat','Nightlife','Custom match','Meeting people','Social groups','Community','Women per 100 men','Men per 100 women','Later life','Making friends','Night walking','Leisure','18+ entertainment']
export const factors=['Retirement','Meeting people','Social groups','Community','Safety','Nightlife','Affordability','Transport']
export const presets=[[50,20,10,10,10,0,0,0],[0,10,20,25,25,0,10,10],[0,0,0,0,0,100,0,0],[0,25,10,10,15,15,15,10]]
const band=(s:string)=>labels.indexOf(s)+1
export function socialValue(id:string){
 const a=life(id)
 return a?(band(a.dating)+nights.indexOf(a.night)+1)*10:undefined
}
export function shortlist(profile:number,age=0,weights=presets[3]){
 const list=places.map(p=>{
  const a=data[p.id],r=a.ratios[age]
  const values=[p.places[0]?5-4*(p.places[0]-1)/(places.filter(q=>q.places[0]).length-1):0,band(a.dating),band(p.factors[9]),band(p.factors[6]),band(p.factors[2]),nights.indexOf(a.night)+1,band(p.factors[0]),band(p.factors[8])]
  const w=profile===3?weights:presets[profile]
  const value=w?(w[0]&&!values[0]||!w.some(Boolean)?null:w.reduce((s,v,i)=>s+v*values[i],0)/w.reduce((s,v)=>s+v,0)):[values[1],values[2],values[3],r,10000/r,.5*values[1]+.25*values[2]+.25*values[7],.4*values[3]+.4*values[2]+.2*values[1],band(a.late),band(a.leisure),['Limited','Narrow','Moderate','Broad','Extensive'].indexOf(a.adult)+1][profile-4]
  return {p,a,value:value===null?null:Math.round(value*100)/100}
 }).sort((a,b)=>(b.value??-1)-(a.value??-1)||a.p.name.localeCompare(b.p.name))
 return list.map(({p,a,value})=>({p,a,rank:value===null?0:1+list.filter(x=>x.value!==null&&x.value>value).length}))
}
import type {Country} from '../types'
export const sexRatio=(c:Country)=>life(c.id)?.ratios[0]??(c.demographics.femalesPer100Males||0)
export const social=(c:Country)=>socialValue(c.id)??10*((c.demographics.datingRating||0)+(c.adultEntertainment.nightlifeScore||0))
