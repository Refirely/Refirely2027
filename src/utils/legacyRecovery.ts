import { doc, getDocFromServer, runTransaction } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { cleanAccounts, verifiedOwner } from './memberAuth';
import { INITIAL_COUNTRIES } from '../data/countries';
import { DEFAULT_ACCOUNTS } from '../data/userAccounts';

const prefix = 'refirely_app_state_v1';
const levels = ['Top Contender','Strong Interest','Moderate Interest','Casual Exploration','Ruled Out'];
const allowedFields = ['originCity','occupationOrBackground','aboutMe'] as const;
const demo = () => auth.app.options.projectId === 'demo-refirely';
const approval = (uid:string) => doc(db, 'legacyRecovery', uid);

function valid(uid:string, data:any) {
  const user = auth.currentUser;
  return demo() && user?.uid === uid && user.emailVerified && !!user.email && !verifiedOwner(user)
    && data?.email === user.email.toLowerCase() && data.status === 'approved'
    && data.expiresAt?.toMillis() > Date.now() && /^[a-zA-Z0-9_-]{1,128}$/.test(data.legacyId)
    && data.legacyId !== 'guest' && !DEFAULT_ACCOUNTS.some(a => a.id === data.legacyId);
}

// Recovery is deliberately confined to the emulator pending a separately approved rollout.
export async function previewRecovery(uid:string) {
  if (!demo() || !auth.currentUser?.emailVerified || auth.currentUser.uid !== uid) return;
  const candidates = cleanAccounts(localStorage.getItem(prefix + '_registered_accounts') || '[]')
    .filter(a => !a.firebaseUid && a.email?.trim().toLowerCase() === auth.currentUser?.email?.toLowerCase());
  if (candidates.length !== 1) return;
  const grant = (await getDocFromServer(approval(uid))).data();
  const legacy = candidates[0];
  if (!grant || !valid(uid, grant) || grant.legacyId !== legacy.id) return;
  const user = doc(db,'users',uid);
  const cloud = (await getDocFromServer(user)).data();
  if (!cloud || cloud.userId !== uid || cloud.activeAccountId === legacy.id) return;
  const fields = allowedFields.flatMap(key => {
    const value = legacy.profile?.[key];
    return typeof value === 'string' && value.trim() && value.length <= 300 && !cloud[key] ? [{key,value}] : [];
  });
  const local = JSON.parse(localStorage.getItem(prefix + '_journal_' + legacy.id) || '{}');
  const deleted = new Set(JSON.parse(localStorage.getItem(prefix + '_deleted_journal_ids_' + uid) || '[]'));
  const entries = INITIAL_COUNTRIES.flatMap(({id,name}) => {
    const entry = local[id] ?? legacy.journalEntries?.[id];
    if (!entry || entry.countryId !== id || deleted.has(id) || !levels.includes(entry.interestLevel)
        || (entry.userId && entry.userId !== legacy.id) || typeof entry.privateNotes !== 'string'
        || entry.privateNotes.length > 5000) return [];
    return [{countryId:id, countryName:name, interestLevel:String(entry.interestLevel), privateNotes:entry.privateNotes}];
  });
  const available = await Promise.all(entries.map(async entry =>
    !(await getDocFromServer(doc(user,'journalEntries',entry.countryId))).exists()));
  return {uid, legacyId:legacy.id, fields, entries:entries.filter((_,i)=>available[i]), skipped:entries.length-available.filter(Boolean).length};
}

export type Recovery = NonNullable<Awaited<ReturnType<typeof previewRecovery>>>;
export async function applyRecovery(plan:Recovery, selected:string[]) {
  const {uid,legacyId} = plan;
  const fresh = await previewRecovery(uid);
  if (!fresh || JSON.stringify(plan) !== JSON.stringify(fresh)) throw Error('Refresh the recovery preview');
  const fields = fresh.fields.filter(f => selected.includes('field:'+f.key));
  const entries = fresh.entries.filter(e => selected.includes('journal:'+e.countryId));
  if (!entries.length && !fields.length) throw Error('Select data to recover');
  await runTransaction(db, async tx => {
    const grant = (await tx.get(approval(uid))).data();
    if (!valid(uid,grant) || grant?.legacyId !== legacyId) throw Error('Approval changed');
    const root = doc(db,'users',uid);
    const profile = (await tx.get(root)).data();
    if (profile?.userId !== uid || fields.some(f => profile[f.key])) throw Error('Profile changed');
    const refs = entries.map(e => doc(root,'journalEntries',e.countryId));
    const docs = await Promise.all(refs.map(ref => tx.get(ref)));
    if (docs.some(d => d.exists()) || auth.currentUser?.uid !== uid) throw Error('Session or journal changed');
    if (fields.length) tx.update(root,Object.fromEntries(fields.map(f=>[f.key,f.value])));
    entries.forEach((entry,i) => tx.set(refs[i],{...entry,userId:uid,id:entry.countryId}));
    tx.update(approval(uid),{status:'completed'});
  });
}
