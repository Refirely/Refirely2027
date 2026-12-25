import {hash} from './orders.mjs';
import {requireThat} from './processor.mjs';

// Private, versioned Standard editions. Only a trusted service may issue term records.
export function library(db,scope,catalog,read){
  const records=new Map(catalog.map(r=>[r.id,r]));
  requireThat(records.size===209 && catalog.length===209);
  for(const row of catalog)requireThat(/^[a-z0-9-]+$/.test(row.id) && /^[a-f0-9]{64}$/.test(row.sha256)
    && Number.isInteger(row.pages) && row.pages>0);
  const member=uid=>db.collection('commerceTestMemberships').doc(hash(JSON.stringify([scope,uid])));
  const active=m=>m?.verified===true && m.start<=Date.now() && Date.now()<m.end && ['annual','monthly'].includes(m.plan);
  async function file(r){
    const data=await read('private/standard/'+r.id+'/'+r.sha256+'.pdf');
    requireThat(hash(data)===r.sha256 && data.subarray(0,5).toString()==='%PDF-');
    return data;
  }
  async function redeem(uid,id){
    const item=records.get(id),account=member(uid);
    requireThat(item);
    const record=account.collection('editions').doc(item.sha256);
    const initial=(await account.get()).data();
    requireThat(active(initial) && initial.plan==='annual');
    await file(item);
    return db.runTransaction(async tx=>{
      const [term,saved]=await Promise.all([tx.get(account),tx.get(record)]);
      if(saved.exists){
        requireThat(!(await tx.get(account.collection('refunds').doc(String(saved.data().termEnd)))).exists);
        return saved.id;
      }
      const m=term.data();
      requireThat(active(m) && m.plan==='annual' && m.end===initial.end && Number.isInteger(m.used) && m.used>=0 && m.used<3);
      tx.update(account,{used:m.used+1});
      tx.create(record,{countryId:id,digest:item.sha256,pages:item.pages,claimed:Date.now(),termEnd:m.end});
      return record.id;
    });
  }
  async function download(uid,id){
    requireThat(/^[a-f0-9]{64}$/.test(id));
    const ref=member(uid).collection('editions').doc(id);
    const item=(await ref.get()).data();
    requireThat(item?.digest===id && !item.status && records.has(item.countryId));
    const refund=member(uid).collection('refunds').doc(String(item.termEnd));
    requireThat(!(await refund.get()).exists);
    const bytes=await file({id:item.countryId,sha256:id});
    const current=(await ref.get()).data();
    requireThat(current?.digest===id && !current.status && !(await refund.get()).exists);
    return bytes;
  }
  async function list(uid){
    const account=member(uid);
    const [term,items,refunds]=await Promise.all([account.get(),account.collection('editions').get(),account.collection('refunds').get()]);
    const blocked=new Map(refunds.docs.map(d=>[d.id,d.data().status]));
    const m=term.data();
    return {end:m?.end,cancelled:m?.cancelled,plan:active(m)?m.plan:null,credits:active(m)&&m.plan==='annual'?3-m.used:0,
      orders:items.docs.map(d=>{
        const row=d.data();
        return {id:d.id,countryId:row.countryId,edition:'Standard',pages:row.pages,status:blocked.get(String(row.termEnd))||row.status||'Ready',
          total:'1 credit',date:new Date(row.claimed).toISOString().slice(0,10)};
      })};
  }
  async function comparison(uid,ids){
    requireThat(Array.isArray(ids) && ids.length>=2 && ids.length<=4 &&
      new Set(ids).size===ids.length && ids.every(id=>records.has(id)));
    const subscription=active((await member(uid).get()).data());
    requireThat(subscription || ids.length===2);
    return {subscription,destinations:ids.map(id=>({id}))};
  }
  async function activeUntil(uid){
    const term=(await member(uid).get()).data();
    return active(term)?term.end:0;
  }
  return {list,redeem,download,comparison,activeUntil};
}
