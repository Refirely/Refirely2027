import {getWorldCountryFlag} from '../data/userAccounts';
import {MapPin,CheckCircle2} from 'lucide-react';
import {control} from './CommerceUi';
import React from 'react';
import {doc,onSnapshot,setDoc} from 'firebase/firestore';
import {db} from '../firebase';
import {useApp} from '../context/AppContext';
import {emptyResidence,type Residence} from '../data/relocation';

let guest=emptyResidence;
export function useResidence(_uid:string,_destination:string){
 const {firebaseUser,isAuthenticated,userProfile}=useApp();
 const uid=isAuthenticated?firebaseUser?.uid:undefined;
 const [record,set]=React.useState({key:uid?'loading':'',value:uid?emptyResidence:guest,status:''});
 React.useEffect(()=>{
  if(!uid){set({key:'',value:guest,status:''});return}
  guest=emptyResidence;
  return onSnapshot(doc(db,'users',uid,'workspace','relocation'),{includeMetadataChanges:true},snap=>{
   const data=snap.data();
   const value={current:data?.current??'',tax:Array.isArray(data?.tax)?data.tax:[]};
   set({key:uid,value,status:snap.metadata.hasPendingWrites?'Saving…':snap.metadata.fromCache?'Offline copy':data?'Saved in your dashboard':'Optional · confirm only if applicable'});
  },()=>set({key:uid,value:emptyResidence,status:'Unable to load residence'}));
 },[uid,userProfile.residingCountry]);
 const ready=record.key===(uid||'')&&(!isAuthenticated||!!uid);
 const value=ready?record.value:emptyResidence;
 function change(next:Residence){
  if(!ready)return;
  if(!uid){guest=next;set({key:'',value:next,status:''});return}
  void setDoc(doc(db,'users',uid,'workspace','relocation'),{...next,id:'relocation',userId:uid,updatedAt:new Date().toISOString()})
   .catch(()=>set(old=>({...old,status:'Save failed. Check your connection.'})));
 }
 return [value,change,ready?record.status:'Loading…'] as const;
}
type Props={countries:{name:string}[];value:Residence;change:(v:Residence)=>void;status:string;destination?:string};
export function ResidenceFields({countries,value,change,status,destination}:Props){
 const {userProfile,isAuthenticated}=useApp();
 const suggestion=isAuthenticated&&status.startsWith("Optional")?userProfile.residingCountry:"";
 const options=[...new Set([...countries.map(c=>c.name),value.current,...value.tax].filter(Boolean))].sort();
 const disabled=/Loading|Unable|Saving/.test(status);
 return <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-teal-50 p-3 sm:p-4 text-xs text-slate-700 space-y-3">
 {destination&&<strong className="flex items-center gap-1.5 text-sm text-indigo-900"><MapPin size={15} aria-hidden/>Destination · {destination}</strong>}
 <dl className="space-y-2">
 {[[ 'Living in', value.current ],[ 'Tax residence',value.tax.join(', ') ]].map(([label,v])=><div key={label} className="flex flex-wrap gap-1 justify-between items-baseline">
 <dt className="font-semibold text-slate-600">{label}</dt>
 <dd className={v?'font-bold text-teal-900':'text-slate-500 italic'}>{v||'Unspecified'}</dd>
 </div>)}
 </dl>
 <details open={!destination}>
 <summary className="cursor-pointer font-bold text-indigo-800 border-t border-indigo-100 pt-3 pb-1">{destination?'Edit optional residence details':'Residence for personalised dossiers'}</summary>
 {status&&<p>Changes here also update your dashboard and future dossiers.</p>}
 <fieldset disabled={disabled} className="space-y-3 pt-3 min-w-0 [&_label]:font-semibold">
 {suggestion&&options.includes(suggestion)&&<button type="button" className="text-indigo-800 underline" onClick={()=>change({...value,current:suggestion})}>Use profile residence · {suggestion}</button>}
 <label className="block">Where do you live now?
 <select value={value.current} className={control} onChange={e=>change({...value,current:e.target.value})}>
 <option value="">Unspecified</option>{options.map(n=><option key={n} value={n}>{getWorldCountryFlag(n)} {n}</option>)}</select></label>
 <p>Choose where you are treated as a tax resident. Leave this blank if unsure. Citizenship alone does not determine it.</p>
 {[...value.tax,''].map((t,i)=><label key={i} className="block">{t?'Tax residence '+(i+1):value.tax.length?'Add another if applicable':'Tax residence (optional)'}
 <select className={control} value={t} onChange={e=>{const tax=value.tax.slice();tax[i]=e.target.value;change({...value,tax:tax.filter(Boolean)})}}>
 <option value="">{t?'Remove selection':'Unspecified'}</option>{options.filter(n=>n===t||!value.tax.includes(n)).map(n=><option key={n} value={n}>{getWorldCountryFlag(n)} {n}</option>)}</select></label>)}
 </fieldset></details>
 <p role="status" className={'flex gap-1 items-center font-medium '+(/Unable|failed/.test(status)?'text-rose-800':'text-teal-800')}>{status.startsWith('Saved')&&<CheckCircle2 size={14} aria-hidden/>}{status||'For this visit only'}</p>
 </section>
}
export function DashboardResidence(){
 const {countries,currentUserId}=useApp();
 const [value,change,status]=useResidence(currentUserId,'');
 return <ResidenceFields {...{countries,value,change,status}}/>;
}
