import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import type {Country} from '../types';
import {accountOrigin} from './AccountLibrary';
import {currencies,money,portugal,type Release} from './CommercialCatalog';

interface Draft extends Release {
 sha256:string; previewSha256:string; contentsSha256:string;
 rightsApproved:boolean; reviewed:string;
}
type RecordState={revision:number;draft?:Draft|null;live:boolean};
type Action='save'|'publish'|'pause';
const input='block w-full rounded-lg border border-slate-300 px-3 py-2 mt-1 text-slate-900 bg-white';
const button='rounded-lg px-4 py-2 text-sm font-bold bg-indigo-700 text-white disabled:opacity-50';

export function ReleaseManager({user,countries}:{user:User;countries:Country[]}){
 const [selected,setSelected]=useState('');
 const country=countries.find(c=>c.id===selected);
 if(!accountOrigin||!user.emailVerified)return null;
 return <section aria-label="Commercial publishing" className="p-5 sm:p-7 rounded-2xl border border-indigo-200 bg-white my-5 text-slate-900 space-y-4">
 <h2 className="font-bold text-xl">Master edition publishing</h2>
 <p className="text-sm text-slate-600">Manage one-time purchases and approved files here. Portugal remains on its existing release. The storefront editor separately controls catalogue presentation.</p>
 <label className="block text-sm font-semibold">Destination
 <select className={input} value={selected} onChange={e=>setSelected(e.target.value)}>
 <option value="">Choose a destination</option>
 {countries.filter(c=>c.id!=='portugal').sort((a,b)=>a.name.localeCompare(b.name)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
 </select></label>
 {country&&<Editor key={user.uid+':'+selected} user={user} country={country}/>}
 </section>
}

function Editor({country,user}:{country:Country;user:User}){
 const [record,set]=useState<RecordState>();
 const [status,note]=useState('Checking publication status…');
 const [busy,wait]=useState(false);
 const [attempt,retry]=useState(0);
 const [dirty,mark]=useState(false);
 const path=accountOrigin+'/api/operations/catalog/'+encodeURIComponent(country.id);
 const request=async(signal?:AbortSignal,body?:object):Promise<RecordState>=>{
   const response=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await user.getIdToken(),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error',signal:signal??AbortSignal.timeout(30000)});
   if(!response.ok)throw Error(String(response.status));
   const data=await response.json();
   if(!Number.isInteger(data.revision)||typeof data.live!=='boolean'||(data.draft&&data.draft.countryId!==country.id))throw Error();
   return data;
 };
 useEffect(()=>{
   const controller=new AbortController();
   set(undefined);note('Checking publication status…');
   request(controller.signal).then(r=>{if(!controller.signal.aborted){set(r);mark(false);note('')}})
     .catch(()=>{if(!controller.signal.aborted)note('Cannot load publication details. Check administrator access and retry.')});
   return ()=>controller.abort();
 },[attempt]);
 const d=record?.draft;
 const complete=d&&d.rightsApproved&&!!d.reviewed&&[d.sha256,d.previewSha256,d.contentsSha256].every(h=>/^[a-f0-9]{64}$/.test(h))&&new Set([d.sha256,d.previewSha256,d.contentsSha256]).size===3;
 const submit=async(action:Action,form?:HTMLFormElement)=>{
   if(!record||busy)return;
   if(action!=='save'&&!window.confirm((action==='publish'?'Enable live sales for ':'Pause new sales for ')+country.name+' Master?'))return;
   wait(true);note('Checking release…');
   try{
     const data=new FormData(form);
     const values=(k:string)=>Object.fromEntries(currencies.map(c=>[c,Math.round(Number(data.get(k+c))*100)]));
     const draft=action==='save'?{countryId:country.id,name:country.name,version:data.get('version'),pages:Number(data.get('pages')),reviewed:data.get('reviewed'),rightsApproved:data.has('rightsApproved'),prices:values('prices'),regular:values('regular'),sha256:data.get('sha256'),previewSha256:data.get('previewSha256'),contentsSha256:data.get('contentsSha256')}:undefined;
     if(draft&&currencies.some(c=>draft.prices[c]>draft.regular[c])){
       note('Checkout prices cannot exceed regular prices.');return;
     }
     const saved=await request(undefined,{revision:record.revision,action,draft});
     set(saved);mark(false);note(action==='save'?'Draft saved. Public sales settings are unchanged.':action==='publish'?'Published. Verify the storefront and both sample files.':'New sales paused.');
   }catch(e){
     note(e instanceof Error&&e.message==='409'?'This release changed. Reload before editing again.':'Could not confirm the update. Check file access, prices, review and permissions. Reload to verify the current state.');
   }finally{wait(false)}
 };
 return <div className="space-y-4 text-sm">
 <div className="flex items-center flex-wrap gap-3">
 {record&&<strong className="bg-indigo-50 text-indigo-800 px-3 py-1 rounded-full">{record.live?'Live sales':'Sales off'} · Revision {record.revision}</strong>}
 <button type="button" className="underline" disabled={busy} onClick={()=>{if(!dirty||confirm('Discard unsaved changes?'))retry(n=>n+1)}}>Reload</button>
 <span role="status">{status}</span></div>
 {record&&<form key={record.revision} onChange={()=>mark(true)} onSubmit={e=>{e.preventDefault();void submit('save',e.currentTarget)}}>
 <fieldset disabled={busy} className="space-y-4">
 <div className="grid gap-3 sm:grid-cols-3">
 <label>Version<input required name="version" pattern="v[0-9]{1,4}[.][0-9]{1,4}" className={input} defaultValue={d?.version??'v1.0'}/></label>
 <label>Master pages<input required type="number" min="11" max="1000" name="pages" className={input} defaultValue={d?.pages}/></label>
 <label>Research reviewed<input type="date" max={new Date().toISOString().slice(0,10)} name="reviewed" className={input} defaultValue={d?.reviewed}/></label>
 </div>
 <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
 {(['regular','prices'] as const).map(k=>currencies.map(c=><label key={k+c}>{k==='regular'?'Regular':'Checkout'} · {c}
 <input required className={input} type="number" min="1" max="100000" step="0.01" name={k+c} defaultValue={(d??portugal)[k][c]/100}/></label>))}
 </div>
 <p className="break-all text-slate-600">Stage private PDFs in editions/{country.id}/&lt;version&gt;/&lt;variant&gt;/&lt;SHA-256&gt;.pdf before publishing.</p>
 {(['sha256','previewSha256','contentsSha256'] as const).map((k,i)=><label className="block" key={k}>{['Master (none)','Preview (preview)','Contents (contents)'][i]} · SHA-256
 <input className={input+' font-mono text-xs'} name={k} pattern="[a-f0-9]{64}" defaultValue={d?.[k]}/></label>)}
 <label className="flex gap-2"><input name="rightsApproved" type="checkbox" defaultChecked={d?.rightsApproved}/>I confirm commercial rights for this edition and both samples.</label>
 {d&&<p className="bg-slate-50 p-3 rounded-xl break-words">Saved draft · {d.version} · {d.pages} pages · {currencies.map(c=>money(d.prices,c)).join(' / ')}</p>}
 {(!complete||dirty)&&<p className="text-slate-600">Save the research date, three distinct PDF hashes and commercial rights confirmation before publishing.</p>}
 <div className="flex gap-3 flex-wrap">
 <button type="submit" className={button}>Save draft</button>
 <button type="button" className={button+' bg-teal-800'} disabled={dirty||!complete} onClick={()=>submit('publish')}>Publish saved draft</button>
 {record.live&&<button type="button" disabled={dirty} className="underline text-rose-800 disabled:opacity-50" onClick={()=>submit('pause')}>Pause sales</button>}
 </div>
 </fieldset></form>}
 </div>
}
