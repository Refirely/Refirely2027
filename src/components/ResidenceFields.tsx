import React from 'react';
import {emptyResidence,type Residence} from '../data/relocation';
let currentKey='',saved=emptyResidence;
export function useResidence(uid:string,destination:string){
 const key=uid+'|'+destination;
 const [record,set]=React.useState({key,value:key===currentKey?saved:emptyResidence});
 React.useEffect(()=>{if(currentKey!==key){currentKey=key;saved=emptyResidence;set({key,value:saved})}},[key]);
 return [record.key===key?record.value:emptyResidence,(value:Residence)=>{currentKey=key;saved=value;set({key,value})}] as const;
}
export function ResidenceFields({countries,value,change}:{countries:{name:string}[];value:Residence;change:(v:Residence)=>void}){
 const options=Array.from(new Set(countries.map(c=>c.name))).sort().map(name=><option key={name}>{name}</option>);
 return <div className="grid gap-2 text-xs text-slate-700 rounded-xl bg-slate-50 p-3">
 <label>Current residence<select className="block w-full p-2" value={value.current} onChange={e=>change({...value,current:e.target.value})}><option value="">Not specified</option>{options}</select></label>
 <label>Tax residence (optional)<select className="block w-full p-2" value="" onChange={e=>{const v=e.target.value;if(v&&!value.tax.includes(v))change({...value,tax:[...value.tax,v]})}}><option value="">{value.tax.length?'Add jurisdiction':'Unknown or not specified'}</option>{options}</select></label>
 {value.tax.map(t=><button className="text-left text-indigo-800" type="button" key={t} onClick={()=>change({...value,tax:value.tax.filter(v=>v!==t)})}>{t} × Remove</button>)}
 <p>These choices apply to this visit and your personalised PDF. Treaty and visa coverage varies by destination.</p>
 </div>
}
