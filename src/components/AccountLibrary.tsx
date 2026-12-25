import {RefreshCw} from 'lucide-react';
import {secondary} from './CommerceUi';
import React,{useState,useEffect} from 'react';
import type {User} from 'firebase/auth';
import {loadDossiers} from './dossierClient';
import {DossierAccount,type DossierAccountData} from './DossierAccount';

// Never derive the destination of a Firebase bearer token from a query or storage.
export const accountOrigin=typeof window!=='undefined' && window.location.origin==='https://refirely.com'
  ? 'https://commerce-live-api-795180907285.asia-south1.run.app' : '';
export const accountEnabled=!!accountOrigin || import.meta.env.VITE_ACCOUNT_API==='same-origin';
export function AccountLibrary({user,...props}:React.ComponentProps<typeof DossierAccount>&{user:User|null|undefined}){
  const [record,set]=useState<DossierAccountData>();
  const [attempt,retry]=useState(0);
  const [error,fail]=useState(false);
  const active=accountEnabled && props.prelaunch && user?.emailVerified;
  useEffect(()=>{
    if(!active||!user)return;
    const c=new AbortController();
    set(undefined);fail(false);
    loadDossiers(c.signal,user,accountOrigin).then(value=>{if(!c.signal.aborted)set(value)}).catch(()=>{if(!c.signal.aborted)fail(true)});
    return ()=>c.abort();
  },[user,active,attempt]);
  if(!active)return <DossierAccount {...props}/>;
  return <>
    <div className="flex justify-end mb-3"><button type="button" className={secondary} onClick={()=>retry(n=>n+1)}><RefreshCw aria-hidden size={15}/>Refresh purchases</button></div>
    {error?<p role="alert" className="text-sm rounded-xl border border-amber-200 bg-amber-50 text-amber-950 p-4">We couldn’t check your purchases. Refresh before trying to pay again.</p>:
      record?.ownerId===user?.uid?<DossierAccount {...props} prelaunch={false} data={record}/>:<p role="status" className="text-sm text-slate-600 p-3">Checking purchases…</p>}
  </>;
}
