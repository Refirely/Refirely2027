import {BookMarked} from 'lucide-react';
import {PanelHeading,panel,primary,secondary} from './CommerceUi';
import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import type {Country} from '../types';
import {apply,fields,readValues,mergeResearch,researchOrigin,type Release,type Values} from '../utils/countryResearch';
import history from '../data/editionHistory.json';

type Row=Release & {baseVersion:string;archive?:unknown;country:Country;token:number;draft:Values|null;history:Release[]};
export function ResearchEditor({value,user,set,commit}:{value:Country;user?:User|null;set:(c:Country)=>void;commit:(c:Country)=>void}){
 const [original]=useState(value);
 const [row,load]=useState<Row>();
 const [msg,status]=useState('Loading shared research…');
 const [busy,working]=useState(false);
 const [conflict,block]=useState(false);
 const [confirm,ask]=useState('');
 const endpoint=researchOrigin+'/api/research/'+encodeURIComponent(value.id);
 async function run(action='',revision?:number,signal?:AbortSignal){
  working(true);status('Checking the latest revision…');
  try{
   if(!user?.emailVerified||!researchOrigin)throw Error('Shared editing requires the verified administrator on refirely.com.');
   const values=readValues(value);
   const current=row&&readValues(apply(row.country,row.values));
   const patch=Object.fromEntries(Object.entries(values).filter(([k,v])=>current?.[k]!==v));
   let archive;
   if(row&&(action==='publish'||action==='restore')){
    const snapshot=action==='publish'?row.draft:row.history.find(h=>h.revision===revision)?.values;
    if(!snapshot)throw Error('Reload the saved revision before publishing.');
    const {archiveEdition}=await import('../utils/archiveEdition');
    archive=await archiveEdition(apply(row.country,snapshot),row.baseVersion+'.'+(row.revision+1),new Date().toISOString().slice(0,10),status);
   }
   const response=await fetch(endpoint,{method:action?'POST':'GET',credentials:'omit',redirect:'error',cache:'no-store',signal,
    headers:{Authorization:'Bearer '+await user.getIdToken(),...(action?{'Content-Type':'application/json'}:{})},
    body:action?JSON.stringify({archive,action,revision,token:row?.token,sourceHash:row?.sourceHash,values:patch}):undefined});
   if(response.status===409){block(true);throw Error('Another edit was saved. Copy your changes before reopening this editor.')}
   if(!response.ok)throw Error('Shared research unavailable ('+response.status+'). No changes confirmed.');
   const data:Row=await response.json();if(signal?.aborted)return;
   if(data.sourceHash!==history[value.id as keyof typeof history]?.hash)throw Error('Research source changed. Reconcile the published source before editing.');
   const published=apply(data.country,data.values);
   load(data); set(apply(published,data.draft||{}));ask('');
   if(action==='publish'||action==='restore'){mergeResearch([data.country],{[value.id]:data});commit(published)}
   status(action==='draft'?'Draft saved privately.':action==='publish'||action==='restore'?'Website published. Master, preview and contents stored privately.':data.draft?'Shared draft loaded.':'Published research loaded.');
  }catch(e){if(!signal?.aborted)status((e as Error).message)}
  finally{if(!signal?.aborted)working(false)}
 }
 useEffect(()=>{const abort=new AbortController();void run('',undefined,abort.signal);return()=>abort.abort()},[user?.uid]);
 const published=row&&readValues(apply(row.country,row.values));
 const values=readValues(value),dirty=fields.filter(k=>values[k]!==published?.[k]);
 const saved=row?.draft&&fields.every(k=>values[k]===(row.draft?.[k]??published?.[k]));
 const disabled=busy||!row||conflict;

 return <section className={panel+' from-lime-50 to-emerald-50 space-y-3 [&_summary]:cursor-pointer [&_summary]:text-indigo-800 [&_summary]:font-bold [&_details]:rounded-xl [&_details]:p-3 [&_details]:bg-white [&_details]:border [&_details]:border-indigo-100 text-sm'}>
 <PanelHeading icon={BookMarked} caption={value.name}>Research publication {row?.version}</PanelHeading>
 <p role="status" className="text-slate-600">{msg}</p>
 {row&&<><details><summary>Compare with the record on this device</summary>
 {fields.filter(k=>readValues(original)[k]!==published?.[k]).map(k=><p key={k}>{k} · {readValues(original)[k]}</p>)}
 <button className="text-indigo-700 text-sm font-bold mt-3 underline" type="button" onClick={()=>set(original)}>Load local copy for comparison</button></details>
 {dirty.map(k=><p key={k} className="break-words rounded-lg bg-white border-l-4 border-teal-500 p-2"><b>{k}</b> · {published?.[k]} → {values[k]}</p>)}
 <div className="flex gap-2 flex-wrap">
 <button type="button" className={secondary} disabled={disabled||!dirty.length||!!saved} onClick={()=>run('draft')}>Save shared draft</button>
 <button type="button" className={primary} disabled={disabled||!saved} onClick={()=>ask('publish')}>Review publication</button>
 {row.draft&&<button type="button" className="text-rose-800 font-bold text-sm px-3 disabled:opacity-50" disabled={disabled} onClick={()=>ask('discard')}>Discard draft</button>}</div>
 <details><summary>Previous versions ({row.history.length})</summary>
 {row.history.map(h=><div key={h.revision} className="py-2"><button type="button" disabled={disabled||!!row.draft} onClick={()=>ask(String(h.revision))}>Restore {h.version} · {h.date}</button></div>)}</details>
 {confirm&&<div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-950"><p className="mb-3">{confirm==='discard'?'Discard the saved draft?':confirm==='publish'?'Generate and privately archive three PDFs, then publish this draft? Keep this window open.':'Restore this version as a new publication?'}</p>
 <button type="button" className={primary} disabled={disabled||(confirm==='publish'&&!saved)} onClick={()=>run(/^\d+$/.test(confirm)?'restore':confirm,Number(confirm))}>Confirm</button>
 <button type="button" className="p-2" onClick={()=>ask('')}>Cancel</button></div>}</>}
 </section>
}
