import React, {useEffect, useState} from 'react';
import { useApp } from '../context/AppContext';
import { applyRecovery, previewRecovery, type Recovery } from '../utils/legacyRecovery';

const labels = { originCity:'Home city', occupationOrBackground:'Occupation', aboutMe:'About me' };
export function LegacyRecovery() {
  const {firebaseUser, isFirebaseSyncing, isOwnerAdmin} = useApp();
  const [plan,setPlan] = useState<Recovery>();
  const [selected,setSelected] = useState<string[]>([]);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    setPlan(undefined);
    setSelected([]);
    setMessage('');
    if (firebaseUser?.emailVerified && !isFirebaseSyncing && !isOwnerAdmin) {
      previewRecovery(firebaseUser.uid).then(result => {
        if (active) setPlan(result);
      }).catch(() => { if (active) setMessage('Recovery preview unavailable. No changes made.'); });
    }
    return () => { active = false; };
  }, [firebaseUser, isFirebaseSyncing, isOwnerAdmin]);
  if (!plan || plan.uid !== firebaseUser?.uid || isOwnerAdmin) return null;
  const choices = [
    ...plan.fields.map(f => ({key:'field:'+f.key,label:labels[f.key]+' — '+f.value})),
    ...plan.entries.map(e => ({key:'journal:'+e.countryId,label:e.countryName+' journal — '+e.interestLevel})),
  ];
  return <section role="dialog" aria-label="Recover local profile" className="fixed inset-x-4 top-20 z-[9999] mx-auto max-h-[75vh] max-w-md overflow-auto rounded-xl bg-white p-6 text-sm text-slate-900 shadow-xl">
    <h2 className="text-lg font-bold">Recover local profile</h2>
    <p className="my-3">Choose information to copy from {plan.legacyId}. Existing details and journals stay unchanged. {plan.skipped} journal conflicts skipped. Your original stays on this device.</p>
    {choices.map(({key,label}) => <label key={key} className="block py-2">
      <input type="checkbox" disabled={busy} checked={selected.includes(key)}
        onChange={e => setSelected(e.target.checked ? [...selected,key] : selected.filter(k => k!==key))}/> {label}
    </label>)}
    <p role="status">{message}</p>
    <button disabled={busy || !selected.length} className="mt-4 rounded bg-teal-800 p-2 text-white disabled:opacity-50"
      onClick={async () => {
        setBusy(true);
        try { await applyRecovery(plan,selected); window.location.reload(); }
        catch { setMessage('Could not confirm recovery. Refresh to check your saved information.'); setBusy(false); }
      }}>Copy selected once</button>
    <button className="ml-4" disabled={busy} onClick={() => setPlan(undefined)}>Not now</button>
  </section>;
}
