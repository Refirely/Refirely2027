import React from 'react';
import {auth} from '../firebase';
import {useApp} from '../context/AppContext';

type Summary={order:string; delivery:string; membership:string; recovery:boolean};
export function PilotOperations(){
  const {firebaseUser:user}=useApp();
  const origin=import.meta.env.VITE_TEST_COMMERCE_ORIGIN as string;
  const [summary,show]=React.useState<Summary>();
  const [busy,setBusy]=React.useState(false);
  const [failed,error]=React.useState(false);
  if(!user?.emailVerified || !/^https:\/\/[a-z0-9-]+(\.asia-south1)?\.run\.app$/.test(origin) ||
     location.origin!=='https://refirely.com' || sessionStorage.getItem('refirely-private-test')!=='yes')return null;
  async function refresh(recover=false){
    if(!user || busy || user!==auth.currentUser)return;
    setBusy(true);
    error(false);
    try{
      const res=await fetch(origin+'/api/operations',{
        method:recover?'POST':'GET',body:recover?'recover':undefined,
        credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),
        headers:{Authorization:'Bearer '+await user.getIdToken()}
      });
      if(!res.ok)throw Error();
      const data=await res.json();
      if(auth.currentUser===user)show(data);
    }catch{show(undefined);error(true);}
    finally{setBusy(false);}
  }
  return <section className="space-y-3 rounded-2xl bg-teal-50 p-5 text-sm text-teal-950">
    <h3 className="font-bold">Portugal pilot · Test only</h3>
    <button disabled={busy} className="underline" onClick={()=>refresh()}>{busy?'Checking…':'Refresh pilot status'}</button>
    {failed && <p role="alert">Status unavailable. Check your test administrator access.</p>}
    {summary && <div aria-live="polite">
      <p>Order · {summary.order} / Email · {summary.delivery} / Membership · {summary.membership}</p>
      {summary.recovery?<p>Payment check queued for the recovery worker.</p>:
        ['pending','authorized','paid'].includes(summary.order) &&
        <button className="mt-2 font-bold underline" disabled={busy} onClick={()=>refresh(true)}>Queue payment check</button>}
      {summary.delivery==='review' && <p>Check sent mail before retrying delivery.</p>}
    </div>}
  </section>;
}
