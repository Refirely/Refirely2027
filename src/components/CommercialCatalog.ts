import {useEffect,useState} from 'react';
import {accountOrigin} from './AccountLibrary';
import type {DossierCurrency,ResolvedDossierProduct} from '../types/dossierCatalog';

export type Prices = Record<DossierCurrency,number>;
export interface Release {
 media?:{key:string;month:string};revision?:number; countryId:string; name:string; version:string; pages:number; prices:Prices; regular:Prices;
}
export const defaultIndiaRates:readonly number[]=[99900,199900,299900,499900]
export const portugal:Release={countryId:'portugal',name:'Portugal',version:'v1.0',pages:109,
 prices:{INR:defaultIndiaRates[0],USD:999,EUR:999},regular:{INR:249900,USD:3499,EUR:3499}};
export const currencies:DossierCurrency[]=['INR','EUR','USD'];
export function money(prices:Prices,c:DossierCurrency){
 const n=prices[c];
 return {INR:'₹',USD:'US$',EUR:'€'}[c]+(n/100).toFixed(n%100?2:0);
}

export function useReleases(){
 const [state,set]=useState<'loading'|'error'|'ready'>(accountOrigin?'loading':'ready');
 const [indiaRates,setIndiaRates]=useState(defaultIndiaRates);
 const [retry,reload]=useState(0);
 const [items,put]=useState<Map<string,Release>>(()=>new Map([['portugal',portugal]]));
 const [paused,pause]=useState<string[]>([]);
 useEffect(()=>{
   if(!accountOrigin)return;
   let active=true;
   set('loading');
   const controller=new AbortController();
   async function load(){
     const r=await fetch(accountOrigin+'/api/catalog',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])});
     if(!r.ok)throw Error();
     const {products,paused=[],indiaRates:rates}=await r.json();
     if(!Array.isArray(rates)||rates.length!==4||!rates.every((n,i)=>Number.isSafeInteger(n)&&n>0&&(!i||n>rates[i-1]&&n<[1,3,5,10][i]*rates[0])))throw Error();
     if(!Array.isArray(products)||!Array.isArray(paused)||!paused.every(id=>typeof id==='string'))throw Error();
     const releases=new Map([['portugal',{...portugal,prices:{...portugal.prices,INR:rates[0]}}]]);
     for(const p of products){
       if(p.countryId==='portugal')continue;
       if(!Number.isSafeInteger(p.revision)||!/^[a-z0-9-]+$/.test(p.countryId)||!p.name||!p.version||!Number.isSafeInteger(p.pages)||p.pages<1||
         !currencies.every(k=>Number.isSafeInteger(p.prices[k])&&p.prices[k]>0&&Number.isSafeInteger(p.regular[k])&&p.regular[k]>=p.prices[k]))throw Error();
       if(p.media&&(!/^[0-9a-f]{20}$/.test(p.media.key)||!/^20\d{2}-(0[1-9]|1[012])$/.test(p.media.month)))delete p.media;
       releases.set(p.countryId,p);
     }
     if(active){setIndiaRates(rates);put(releases);pause(paused);set('ready')}
   }
   let timer:ReturnType<typeof setTimeout>;
   load().catch(()=>{
     if(active)timer=setTimeout(()=>load().catch(()=>{if(active)set('error')}),800);
   });
   return ()=>{active=false;clearTimeout(timer);controller.abort()};
 },[retry]);
 return {items,paused,state,indiaRates,refresh:()=>reload(x=>x+1)};
}
export function mergeRelease(p:ResolvedDossierProduct,item?:Release):ResolvedDossierProduct{
 if(!item)return p;
 const prices={...p.prices};
 for(const c of currencies)prices[c]={effective:item.prices[c]/100,base:item.regular[c]/100,isFree:false,hasPromoDiscount:item.regular[c]>item.prices[c]};
 return {...p,prices,isCheckoutReady:true,accessMode:'paid_premium',tierId:'master',isVisibleOnStorefront:true,editionLabel:'Master',featured:true,sortOrder:-1};
}
