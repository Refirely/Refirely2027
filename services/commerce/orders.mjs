import {createHash,randomUUID} from 'node:crypto';
import {requireThat,verify} from './processor.mjs';
export const hash=value=>createHash('sha256').update(value).digest('hex');
const yearAfter=now=>{
  const date=new Date(now),day=date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth()+13,0);
  date.setUTCDate(Math.min(day,date.getUTCDate()));
  return date.getTime();
};
export function commerce({db,gateway,edition,read,hook}){
  requireThat(edition.countryId==='portugal' && edition.amount===99900 && edition.currency==='INR' &&
    /^[a-f0-9]{64}$/.test(edition.digest) && Buffer.byteLength(hook)>=16);
  const doc=(kind,id)=>db.collection('commerceTest'+kind).doc(id);
  const orders=db.collection('commerceTestOrders');
  const refFor=uid=>orders.doc(hash(JSON.stringify([gateway.scope,uid,edition.digest])));
  async function bytes(){
    const file=await read();
    requireThat(file.subarray(0,5).toString()==='%PDF-' && hash(file)===edition.digest);
    return file;
  }
  async function start(uid){
    const ref=refFor(uid);
    await bytes();
    const fresh=await db.runTransaction(async tx=>{
      const prior=await tx.get(ref);
      if(prior.exists)return false;
      const row={id:randomUUID(),uid,...edition,state:'pending',scope:gateway.scope,created:Date.now(),due:Date.now()+60000};
      tx.create(ref,row);
      return row;
    });
    if(fresh){
      const provider=await gateway.create(fresh);
      await ref.update({provider});
    }
    const row=(await ref.get()).data();
    requireThat(row.provider && ['pending','failed'].includes(row.state));
    return {id:row.id,orderId:row.provider,key:gateway.id,amount:row.amount,currency:row.currency};
  }
  async function reconcile(ref,callback){
    let order=(await ref.get()).data();
    requireThat(order && order.scope===gateway.scope && order.digest===edition.digest);
    if(!order.provider){
      const provider=await gateway.locate(order);
      await ref.update({provider});
      order={...order,provider};
    }
    const result=await gateway.inspect(order,callback);
    let available=false;
    if(result.state==='paid'){
      try{await bytes();available=true;}catch{/* Keep paid orders recoverable. */}
    }
    return db.runTransaction(async tx=>{
      const row=(await tx.get(ref)).data();
      requireThat(row.id===order.id && row.provider===order.provider);
      if(row.state==='refunded')return row.state;
      requireThat(!row.payment || row.payment===result.payment);
      requireThat((result.refunded||0)>=(row.refunded||0));
      const mail=doc('Mail',ref.id),grant=doc('Grants',ref.id);
      const now=Date.now();
      const patch={state:result.state,refunded:result.refunded||0,checked:now,due:now+60000};
      if(result.payment){
        const payment=doc('Payments',hash(gateway.scope+result.payment));
        const previous=await tx.get(payment);
        requireThat(!previous.exists || previous.data().ref===ref.id);
        tx.set(payment,{ref:ref.id});
        patch.payment=result.payment;
      }
      if(result.state==='paid' && (available||row.delivered)){
        patch.state='delivered';
        patch.due=now+86400000;
        if(!row.delivered){
          patch.delivered=now;
          tx.create(grant,{uid:row.uid,edition:row.digest,onlineUntil:yearAfter(now),active:true});
          tx.create(mail,{uid:row.uid,order:row.id,status:'queued',created:now});
        }
      }else if(['partial','refunded'].includes(result.state)){
        if(row.delivered){
          tx.update(grant,{active:false});
          tx.update(mail,{status:'blocked'});
        }
        patch.due=result.state==='refunded'?Number.MAX_SAFE_INTEGER:now+86400000;
      }else if(now-row.created>86400000)patch.due=now+86400000;
      tx.update(ref,patch);
      return patch.state;
    });
  }
  async function confirm(uid,id,callback){
    const ref=refFor(uid),row=(await ref.get()).data();
    requireThat(row && row.id===id && row.uid===uid && callback);
    return reconcile(ref,callback);
  }
  async function notify(event,signature,raw){
    verify(Buffer.from(hook),raw,signature);
    requireThat(typeof event==='string' && /^[\w-]{1,128}$/.test(event));
    const {payload}=JSON.parse(raw);
    const provider=payload?.payment?.entity?.order_id || payload?.order?.entity?.id;
    const payment=payload?.refund?.entity?.payment_id;
    if(!provider && !payment)return;
    const found=await orders.where(provider?'provider':'payment','==',provider||payment).limit(2).get();
    const item=found.docs.find(d=>d.data().scope===gateway.scope);
    if(!item)return;
    await db.runTransaction(async tx=>{
      const receipt=doc('Events',hash(gateway.scope+event)),prior=await tx.get(receipt);
      if(prior.exists)return requireThat(prior.data().digest===hash(raw));
      tx.create(receipt,{digest:hash(raw),received:Date.now()});
      tx.update(item.ref,{due:0});
    });
    await reconcile(item.ref);
    return item.data().uid;
  }
  async function recover(uid){
    if(uid){
      const ref=refFor(uid),row=(await ref.get()).data();
      if(row && row.due<=Date.now())await reconcile(ref);
      return;
    }
    const jobs=await orders.where('due','<=',Date.now()).limit(20).get();
    for(const job of jobs.docs){
      if(job.data().scope!==gateway.scope)continue;
      try{await reconcile(job.ref);}catch{await job.ref.update({due:Date.now()+900000});}
    }
  }
  async function list(uid){
    const row=(await refFor(uid).get()).data();
    return {ownerId:uid,orders:row?[{id:row.id,countryId:row.countryId,edition:row.label,pages:row.pages,
      date:new Date(row.created).toISOString().slice(0,10),total:'₹999.00',
      status:({paid:'Processing',delivered:'Ready',partial:'Under review',refunded:'Refunded',failed:'Failed'})[row.state]||'Pending'}]:[]};
  }
  async function download(uid,id){
    const ref=refFor(uid);
    const allowed=async()=>{
      const [order,grant]=await db.getAll(ref,doc('Grants',ref.id));
      requireThat(order.data()?.uid===uid && order.data().id===id && order.data().state==='delivered' &&
        grant.data()?.active && grant.data().uid===uid && grant.data().edition===edition.digest);
    };
    await allowed();
    const file=await bytes();
    // A refund can precede its webhook. Fail closed on pending or unverifiable payments.
    requireThat(await reconcile(ref)==='delivered');
    await allowed();
    return file;
  }
  async function onlineUntil(uid,id){
    if(id!==edition.countryId)return 0;
    const ref=refFor(uid);
    const [order,grant]=await db.getAll(ref,doc('Grants',ref.id));
    const access=grant.data();
    return order.data()?.state==='delivered' && order.data().uid===uid && access?.active===true &&
      access.uid===uid && access.edition===edition.digest ? access.onlineUntil : 0;
  }
  return {checkEdition:async()=>{await bytes()},start,confirm,notify,recover,list,download,onlineUntil};
}
