import React,{useState,useEffect} from 'react';
import type {User} from 'firebase/auth';
import {loadDossiers} from './dossierClient';
import {DossierAccount,type DossierAccountData} from './DossierAccount';

// Same-origin access only, off on GitHub Pages until a production API is routed.
export const accountEnabled=import.meta.env.VITE_ACCOUNT_API==='same-origin';
export function AccountLibrary({user,...props}:React.ComponentProps<typeof DossierAccount>&{user:User|null|undefined}){
  const [record,set]=useState<DossierAccountData>();
  const [attempt,retry]=useState(0);
  const [error,fail]=useState(false);
  const active=accountEnabled && props.prelaunch && user?.emailVerified;
  useEffect(()=>{
    if(!active||!user)return;
    const c=new AbortController();
    set(undefined);fail(false);
    loadDossiers(c.signal,user).then(value=>{if(!c.signal.aborted)set(value)}).catch(()=>{if(!c.signal.aborted)fail(true)});
    return ()=>c.abort();
  },[user,active,attempt]);
  if(!active)return <DossierAccount {...props}/>;
  return <>
    <button className="underline p-3" onClick={()=>retry(n=>n+1)}>Refresh purchases</button>
    {error?<p role="alert">We couldn’t check your purchases. Refresh before trying to pay again.</p>:
      record?.ownerId===user?.uid?<DossierAccount {...props} prelaunch={false} data={record}/>:<p role="status">Checking purchases…</p>}
  </>;
}
