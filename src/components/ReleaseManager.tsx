import {BookOpenCheck,RefreshCw} from 'lucide-react';
import {PanelHeading,panel,primary,secondary,control as input} from './CommerceUi';
import React,{useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import type {Country} from '../types';
import {accountOrigin} from './AccountLibrary';
import {currencies,money,portugal,type Release} from './CommercialCatalog';

interface Draft extends Release {
 sha256:string; previewSha256:string; contentsSha256:string;
 editionMonth?:string; rightsApproved:boolean; reviewed:string;
}
type RecordState={preflight?:string;images?:number;revision:number;mediaMonth?:string|null;draft?:Draft|null;live:boolean};
type Action='save'|'publish'|'pause';
export function ReleaseManager({user,countries}:{user:User;countries:Country[]}){
 const [selected,setSelected]=useState('');
 const country=countries.find(c=>c.id===selected);
 if(!accountOrigin||!user.emailVerified)return null;
 return <section aria-label="Commercial publishing" className={panel+' from-fuchsia-50 to-indigo-50 my-5 space-y-4'}>
 <PanelHeading icon={BookOpenCheck} caption="Commerce">Master edition publishing</PanelHeading>
 <p className="text-sm text-slate-600">Manage one-time purchases and approved files here. Portugal remains on its existing release. The storefront editor separately controls catalogue presentation.</p>
 <label className="block text-sm font-semibold">Destination
 <select className={input} value={selected} onChange={e=>setSelected(e.target.value)}>
 <option value="">Choose a destination</option>
 {countries.filter(c=>c.id!=='portugal').sort((a,b)=>a.name.localeCompare(b.name)).map(c=><option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}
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
 const [fileStates,setFileStates]=useState<Record<string,string>>({});
 const path=accountOrigin+'/api/operations/catalog/'+encodeURIComponent(country.id);
 const request=async(signal?:AbortSignal,body?:object):Promise<RecordState>=>{
   const response=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await user.getIdToken(),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error',signal:signal??AbortSignal.timeout(60000)});
   if(!response.ok)throw Error(String(response.status));
   const data=await response.json();
   if(!Number.isInteger(data.revision)||typeof data.live!=='boolean'||(data.draft&&data.draft.countryId!==country.id))throw Error();
   return data;
 };
 useEffect(()=>{
   const controller=new AbortController();
   set(undefined);setFileStates({});note('Checking publication status…');
   request(controller.signal).then(r=>{if(!controller.signal.aborted){set(r);mark(false);note('')}})
     .catch(()=>{if(!controller.signal.aborted)note('Cannot load publication details. Check administrator access and retry.')});
   return ()=>controller.abort();
 },[attempt]);
 const d=record?.draft;
 const complete=d&&d.rightsApproved&&!!d.reviewed&&[d.sha256,d.previewSha256,d.contentsSha256].every(h=>/^[a-f0-9]{64}$/.test(h))&&new Set([d.sha256,d.previewSha256,d.contentsSha256]).size===3;
 const files=[['none','Master',d?.sha256],['preview','Preview',d?.previewSha256],['contents','Contents',d?.contentsSha256]] as const;
 const stage=async(file:File,role:string,label:string,expected?:string)=>{
   if(!record||!complete||busy||dirty||!expected)return;
   if(!file.size||file.size>24*1024*1024){note('Choose a non-empty PDF up to 24 MiB.');return}
   const fileState=(value:string)=>setFileStates(old=>({...old,[role]:value}));
   wait(true);fileState('Checking hash…');note('Checking '+label+'…');
   try{
     const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
     const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
     if(hash!==expected){fileState('Hash mismatch');note(label+' does not match this saved revision. No file sent.');return}
     fileState('Uploading and verifying…');note('Staging '+label+' privately…');
     const res=await fetch(path+'/files/'+role+'/'+record.revision,{
       method:'POST',body:file,headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/pdf'},
       credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(120000)});
     if(res.status===409){fileState('Revision changed');note('Revision changed. Reload before uploading.');return}
     if(!res.ok)throw Error(String(res.status));
     const result=await res.json();
     if(result.sha256!==expected||result.role!==role||result.revision!==record.revision||
       result.version!==d?.version||result.bytes!==file.size||result.pages!==(role==='none'?d?.pages:role==='preview'?6:1))throw Error('verification');
     fileState('Verified · '+result.pages+' page'+(result.pages===1?'':'s'));
     note(label+' verified in private storage. Sales status unchanged.');
   }catch(e){
     fileState('Not verified');
     const code=e instanceof Error?e.message:'';
     note(code==='503'?'Private upload is not enabled on the server.':code==='422'?'PDF structure, role, page count or hash verification failed.':code==='403'||code==='401'?'Administrator upload access was denied.':'Could not verify '+label+'. Check storage access and retry with the same file.');
   }
   finally{wait(false)}
 };
 const preflight=async()=>{
   if(!record||busy||dirty||!complete||!d?.editionMonth)return;
   wait(true);note('Checking the three private PDFs and generating sample images…');
   try{
     const result=await request(undefined,{revision:record.revision,action:'preflight'});
     if(result.preflight!=='passed'||result.revision!==record.revision||result.images!==14)throw Error();
     note('Private check passed. All three PDFs and 14 images were processed. Sales settings are unchanged.');
   }catch(e){
     const code=e instanceof Error?e.message:'';
     note(code==='409'?'The saved draft changed. Reload and check it again.':code==='422'?'Check the uploads, destination, edition, page count and editorial review.':'Private check did not complete. Check the files and retry.');
   }finally{wait(false)}
 };
 const submit=async(action:Action,form?:HTMLFormElement)=>{
   if(!record||busy)return;
   if(action!=='save'&&!window.confirm((action==='publish'?'Enable live sales for ':'Pause new sales for ')+country.name+' Master?'))return;
   wait(true);note('Checking release…');
   try{
     const data=new FormData(form);
     const values=(k:string)=>Object.fromEntries(currencies.map(c=>[c,Math.round(Number(data.get(k+c))*100)]));
     const draft=action==='save'?{countryId:country.id,name:country.name,version:data.get('version'),pages:Number(data.get('pages')),editionMonth:data.get('editionMonth'),reviewed:data.get('reviewed'),rightsApproved:data.has('rightsApproved'),prices:values('prices'),regular:values('regular'),sha256:data.get('sha256'),previewSha256:data.get('previewSha256'),contentsSha256:data.get('contentsSha256')}:undefined;
     if(draft&&currencies.some(c=>draft.prices[c]>draft.regular[c])){
       note('Checkout prices cannot exceed regular prices.');return;
     }
     const saved=await request(undefined,{revision:record.revision,action,draft});
     set(saved);setFileStates({});mark(false);note(action==='save'?'Draft saved. Public sales settings are unchanged.':action==='publish'?'Published. Verify the storefront and both sample files.':'New sales paused.');
   }catch(e){
     note(e instanceof Error&&e.message==='409'?'This release changed. Reload before editing again.':'Could not confirm the update. Check file access, prices, review and permissions. Reload to verify the current state.');
   }finally{wait(false)}
 };
 return <div className="space-y-4 text-sm">
 <div className="flex items-center flex-wrap gap-3">
 {record&&<strong className={'text-xs px-3 py-1 rounded-full '+(record.live?'bg-teal-100 text-teal-900':'bg-slate-100 text-slate-700')}>{record.live?'Live sales':'Sales off'} · Revision {record.revision}</strong>}
 <button type="button" className="inline-flex items-center gap-1.5 text-indigo-700 text-xs font-bold hover:underline" disabled={busy} onClick={()=>{if(!dirty||confirm('Discard unsaved changes?'))retry(n=>n+1)}}><RefreshCw size={14} aria-hidden/>Reload</button>
 <span role="status">{status}</span></div>
 {record?.live&&<form className="rounded-xl p-3 bg-teal-50 flex flex-wrap items-end gap-3" onSubmit={async e=>{
   e.preventDefault();
   if(busy||dirty)return;
   const editionMonth=new FormData(e.currentTarget).get('liveMonth');
   wait(true);note('Generating artwork from the published free preview…');
   try{
     const refreshed=await request(undefined,{action:'refreshMedia',revision:record.revision,editionMonth});
     if(refreshed.mediaMonth!==editionMonth)throw Error();
     set(refreshed);note('Live images refreshed. Sales and orders unchanged.');
   }catch{note('Refresh failed. Reload and check the live preview, cover art and revision.')}
   finally{wait(false)}
 }}>
 <label>Published edition month<input name="liveMonth" type="month" required defaultValue={record.mediaMonth??''} className={input}/></label>
 <button type="submit" className={secondary} disabled={busy||dirty}>Refresh live images</button>
 </form>}
 {record&&<fieldset disabled={busy||dirty||!complete} className="min-w-0 space-y-3 rounded-2xl border border-indigo-100 bg-white p-4">
 <legend className="px-2 font-bold text-indigo-900">Private PDF staging</legend>
 <p>Save the approved draft first. Select each matching PDF individually, up to 24 MiB each. Publishing remains a separate step.</p>
 <div className="grid gap-3 lg:grid-cols-3">{files.map(([role,label,hash])=>
 <label key={role} className="min-w-0 font-semibold">{label}
 <input type="file" accept=".pdf,application/pdf" className={input+' max-w-full text-xs'} onChange={e=>{
 const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void stage(file,role,label,hash);
 }}/><span className="block mt-1 text-xs font-medium text-slate-600" role="status">{fileStates[role]??'Not verified in this session'}</span>
 {fileStates[role]?.endsWith('…')&&<progress className="w-full mt-1" aria-label={label+' upload progress'}/>}</label>)}</div>
 </fieldset>}
 {record&&<form key={record.revision} onChange={()=>mark(true)} onSubmit={e=>{e.preventDefault();void submit('save',e.currentTarget)}}>
 <fieldset disabled={busy} className="space-y-4 min-w-0 [&_label]:text-xs [&_label]:font-bold [&_label]:text-slate-700">
 <h3 className="text-base font-extrabold border-t border-indigo-100 pt-4">Edition details</h3>
 <div className="grid gap-3 sm:grid-cols-3">
 <label>Version<input required name="version" pattern="v[0-9]{1,4}[.][0-9]{1,4}" className={input} defaultValue={d?.version??'v1.0'}/></label>
 <label>Master pages<input required type="number" min="11" max="1000" name="pages" className={input} defaultValue={d?.pages}/></label>
 <label>Edition month<input type="month" required name="editionMonth" className={input} defaultValue={d?.editionMonth}/></label>
 <label>Research reviewed<input type="date" max={new Date().toISOString().slice(0,10)} name="reviewed" className={input} defaultValue={d?.reviewed}/></label>
 </div>
 <h3 className="text-base font-extrabold border-t border-indigo-100 pt-4">Draft reference prices · Pricing &amp; offers controls checkout</h3>
 <p className="text-sm text-slate-600">All individual guides use the same India checkout price.</p>
 <div className="grid grid-cols-2 gap-3">
 {currencies.map(c=>(['regular','prices'] as const).map(k=><label key={k+c}>{k==='regular'?'Regular':'Checkout'} · {c}
 <input required className={input} type="number" min="1" max="100000" step="0.01" name={k+c} readOnly={k==='prices'&&c==='INR'} defaultValue={(k==='prices'&&c==='INR'?portugal.prices.INR:(d??portugal)[k][c])/100}/></label>))}
 </div>
 <h3 className="text-base font-extrabold border-t border-indigo-100 pt-4">File verification</h3>
 <p className="text-sm text-slate-600">Stage all three PDFs privately before publishing.
 <code className="block mt-2 rounded-xl bg-slate-900 text-teal-100 p-3 text-xs break-all">editions/{country.id}/&lt;version&gt;/&lt;variant&gt;/&lt;SHA-256&gt;.pdf</code></p>
 {(['sha256','previewSha256','contentsSha256'] as const).map((k,i)=><label className="block" key={k}>{['Master (none)','Preview (preview)','Contents (contents)'][i]} · SHA-256
 <input className={input+' font-mono text-xs'} name={k} pattern="[a-f0-9]{64}" defaultValue={d?.[k]}/></label>)}
 <label className="flex gap-2 items-center bg-white border border-slate-200 p-3 rounded-xl"><input className="size-4 shrink-0 accent-indigo-700" name="rightsApproved" type="checkbox" defaultChecked={d?.rightsApproved}/>I confirm commercial rights for this edition and both samples.</label>
 {d&&<p className="bg-indigo-50 text-indigo-900 font-bold p-3 rounded-xl break-words">Saved draft · {d.version} · {d.pages} pages · {currencies.map(c=>money({...d.prices,INR:portugal.prices.INR},c)).join(' / ')}</p>}
 {(!complete||dirty)&&<p className="text-slate-600">Save the research date, three distinct PDF hashes and commercial rights confirmation before publishing.</p>}
 <div className="flex gap-3 flex-wrap">
 <button type="submit" className={secondary}>Save draft</button>
 <button type="button" className={secondary} disabled={busy||dirty||!complete||!d?.editionMonth} onClick={preflight}>Check privately</button>
 <button type="button" className={primary} disabled={dirty||!complete||!d?.editionMonth} onClick={()=>submit('publish')}>Publish saved draft</button>
 {record.live&&<button type="button" disabled={dirty} className="min-h-11 border border-rose-200 bg-white rounded-xl font-bold px-4 text-rose-800 disabled:opacity-50" onClick={()=>submit('pause')}>Pause sales</button>}
 </div>
 </fieldset></form>}
 </div>
}
