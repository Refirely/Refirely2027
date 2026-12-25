import {INITIAL_COUNTRIES} from '../data/countries';
import type {Country} from '../types';
import history from '../data/editionHistory.json';
export const researchOrigin=typeof window!=='undefined'&&window.location.origin==='https://refirely.com'?'https://commerce-live-api-795180907285.asia-south1.run.app':'';
export const fields=['tagline','overview','visa.retirementVisaName','visa.minimumIncomeUSD','costOfLiving.monthlyBudgetSingleUSD','costOfLiving.monthlyBudgetCoupleUSD','lifestyle.healthcareScore','lifestyle.safetyScore','climate.annualSunnyDays'];
export type Values=Record<string,string|number>;
export type Release={values:Values;version:string;date:string;sourceHash:string;revision:number};
export const releases=new Map<string,Release>();
export function readValues(c:Country):Values{
 return Object.fromEntries(fields.map(k=>[k,k.split('.').reduce((a:any,b)=>a[b],c)]));
}
export function apply(c:Country,values:Values):Country{
 const copy:any={...c};
 for(const k of fields)if(Object.hasOwn(values,k)){
  const [a,b]=k.split('.');
  if(b)copy[a]={...copy[a],[b]:values[k]};else copy[a]=values[k];
 }
 return copy;
}
export function mergeResearch(countries:Country[],changes:Record<string,Release>){
 return countries.map(c=>{
  const item=changes[c.id];
  if(!item||item.sourceHash!==history[c.id as keyof typeof history]?.hash)return c;
  if((releases.get(c.id)?.revision??-1)>item.revision)return c;
  releases.set(c.id,item);
  const base=INITIAL_COUNTRIES.find(x=>x.id===c.id)??c;
  return apply(c,{...readValues(base),...item.values});
 });
}
