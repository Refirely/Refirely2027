// Private Cloud Run Job and webhook helpers. No charge, capture or refund API.
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const minute=60000, day=1440*minute;
const validPayment=id=>/^pay_[a-zA-Z0-9]+$/.test(id);
const fieldFor=r=>r.state==='Ready'?'mail':r.state==='Refunded'?'refundMail':null;
const stale=(row,f,now)=>now-(row[f+'Started']||0)>=5*minute;
export function recoveryNeeded(row,now=Date.now()){
  if(row.state==='Under review')return true;
  const f=fieldFor(row);
  if(!f)return ['Pending','Failed'].includes(row.state)&&now-row.created>=5*minute&&now-row.created<7*day;
  if(row[f]==='sent')return false;
  if(['preparing','sending'].includes(row[f]))return stale(row,f,now);
  return row[f]!=='waiting'||(row[f+'After']??0)<=now;
}

// Before Gmail submission, preparation is safe to retry. After submission an
// interrupted connection cannot distinguish acceptance from loss. Never
// automatically replay those attempts, even if the final Firestore write fails.
export async function deliverOnce({db,ref,row,field,state,send,now=Date.now}){
  assert(fieldFor(row)===field&&field&&row.state===state&&validPayment(row.payment));
  const token=randomUUID();
  const claim=field+'Claim', attempts=field+'Attempts', after=field+'After', started=field+'Started';
  const unchanged=r=>r.state===state&&r.email===row.email&&r.payment===row.payment&&
    r.uid===row.uid&&r.editionId===row.editionId;
  const claimed=await db.runTransaction(async t=>{
    const r=(await t.get(ref)).data();
    if(!unchanged(r)||(r[field]??'waiting')!=='waiting'||(r[after]??0)>now())return false;
    t.update(ref,{[field]:'preparing',[claim]:token,[started]:now(),[attempts]:(r[attempts]??0)+1});
    return true;
  });
  if(!claimed)return false;
  const move=(expected,update)=>db.runTransaction(async t=>{
    const r=(await t.get(ref)).data();
    if(r[claim]!==token||r[field]!==expected)return false;
    const patch=update(r);
    if(!patch)return false;
    t.update(ref,patch);
    return true;
  });
  let submitted=false;
  try{
    const id=await send(async()=>{
      assert(!submitted&&await move('preparing',r=>unchanged(r)?{[field]:'sending',[started]:now()}:null));
      submitted=true;
    });
    assert(submitted&&typeof id==='string'&&id);
  }catch(err){
    await move(submitted?'sending':'preparing',r=>{
      const safe=(!submitted||err?.rejected===true)&&unchanged(r)&&r[attempts]<5;
      return {[field]:safe?'waiting':'review',[claim]:null,
        [after]:safe?now()+minute*[5,15,60,240][r[attempts]-1]:0};
    });
    throw new Error('Commerce mail attempt incomplete');
  }
  // A write failure here leaves "sending" for human review.
  assert(await move('sending',()=>({[field]:'sent',[claim]:null,[after]:0})));
  return true;
}

async function recoverOne({db,api,applyPayment,notify,now},doc){
  const {ref,id}=doc;
  assert(/^order_[a-zA-Z0-9]+$/.test(id));
  const row=doc.data(), field=fieldFor(row);
  if(field&&['preparing','sending'].includes(row[field])){
    if(!stale(row,field,now()))return 'skipped';
    return db.runTransaction(async tx=>{
      const r=(await tx.get(ref)).data();
      if(r.state!==row.state||r[field]!==row[field]||!stale(r,field,now()))return 'skipped';
      const review=r[field]==='sending'||r[field+'Attempts']>=5;
      tx.update(ref,{[field]:review?'review':'waiting',[field+'Claim']:null});
      return review?'review':'deferred';
    });
  }
  if(row.state==='Refunded'){
    if(row.refundMail==='sent')return 'skipped';
    // Historical refunds with no mail state may already have been communicated.
    if(!validPayment(row.payment)||!['waiting',undefined].includes(row.refundMail))return 'review';
    if(row.refundMail===undefined&& !row.refundNoticeDue)return 'review';
    if(row.refundMailAfter>now())return 'deferred';
    await notify(ref,'refund.processed');
    return 'checked';
  }
  if(['Ready','Under review'].includes(row.state)){
    if(!validPayment(row.payment))return 'review';
    const due=row.state==='Ready'&&row.mail==='waiting'&&!(row.mailAfter>now());
    if(!due&&now()-(row.recoveredAt||0)<day)return recoveryNeeded(row,now())?'review':'skipped';
    if(row.state==='Ready'&&!row.mail)return 'review';
    // The live applyPayment callback validates the provider amount, receipt,
    // currency, refund list and purchase lock before allowing any delivery.
    await applyPayment(ref,id,row.payment,'payment.refunded');
    await ref.update({recoveredAt:now()});
    const fresh=(await ref.get()).data();
    return fresh.state==='Under review'||fresh[field]==='review'?'review':'checked';
  }
  if(!['Pending','Failed'].includes(row.state)||row.payment)return 'review';
  const age=now()-row.created;
  if(!Number.isFinite(age))return 'review';
  if(age<2*minute||age>=7*day||now()-(row.checkedAt||0)<(age<day?5*minute:60*minute))return 'skipped';
  const {items}=await api('orders/'+id+'/payments');
  assert(Array.isArray(items));
  const matches=items.filter(p=>p.order_id===id&&validPayment(p.id)&&
    ((p.status==='captured'&&p.captured===true)||p.status==='refunded'));
  if(matches.length>1)return 'review';
  if(matches.length===1){
    const [p]=matches;
    await applyPayment(ref,id,p.id,p.status==='refunded'?'payment.refunded':'payment.captured');
  }else if(items.some(p=>p.order_id!==id||p.status!=='failed'||p.captured)){
    return 'review';
  }
  await ref.update({checkedAt:now()});
  return 'checked';
}

// One small page per execution. A durable cursor prevents an old broken order
// or a large prefix of settled records from monopolizing the scan.
export async function runRecovery({db,orders,api,applyPayment,notify,now=Date.now,log=console.log}){
  const lock=db.collection('commerceMaintenance').doc('recovery');
  const token=randomUUID(), start=now();
  const cursor=await db.runTransaction(async t=>{
    const old=(await t.get(lock)).data()??{};
    if(old.until>now())return null;
    t.set(lock,{until:now()+10*minute,token},{merge:true});
    return old.cursor||'';
  });
  if(cursor===null)return {busy:true};
  const counts={checked:0,skipped:0,deferred:0,review:0,errors:0};
  let next=cursor;
  try{
    let query=orders.orderBy('__name__');
    if(cursor)query=query.startAfter(cursor);
    const {docs}=await query.limit(50).get();
    let visited=0;
    for(const doc of docs){
      if(now()-start>=3*minute)break;
      try{
        counts[await recoverOne({db,api,applyPayment,notify,now},doc)]++;
      }catch{counts.errors++}
      visited++;
      next=doc.id;
    }
    if(visited===docs.length&&docs.length<50)next='';
  }finally{
    await db.runTransaction(async t=>{
      if((await t.get(lock)).data()?.token===token)
        t.update(lock,{cursor:next,until:0,token:null,lastRun:now(),counts});
    });
  }
  log(JSON.stringify({severity:counts.errors||counts.review?'ERROR':'INFO',
    message:'Commerce recovery summary',...counts}));
  if(counts.errors)throw new Error('Commerce recovery incomplete');
  return counts;
}
