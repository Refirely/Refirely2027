import {hash} from './orders.mjs';
import {requireThat,verify} from './processor.mjs';

// A signed event alone never issues a term. Only reconcile previously linked test subscriptions.
export function subscriptions({db,env,scope,transport=fetch}){
  const key=env.RAZORPAY_TEST_KEY_ID,secret=env.RAZORPAY_TEST_KEY_SECRET;
  requireThat(/^rzp_test_[a-zA-Z0-9]+$/.test(key) && secret && env.TEST_UID);
  const ref=db.collection('commerceTestMemberships').doc(hash(JSON.stringify([scope,env.TEST_UID])));
  const plans={monthly:[env.MONTHLY_TEST_PLAN,1499,'monthly'],annual:[env.ANNUAL_TEST_PLAN,9900,'yearly']};
  async function call(path,body){
    const result=await transport('https://api.razorpay.com/v1/'+path,{
      method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'},
      body:body?JSON.stringify(body):undefined});
    requireThat(result.ok);
    return result.json();
  }
  async function start({plan,consent}){
    requireThat(env.SUBSCRIPTIONS_TEST_ENABLED==='yes' && Object.hasOwn(plans,plan) && consent===plan);
    const [id,amount,period]=plans[plan];
    const cycles=Number(env[plan.toUpperCase()+'_TEST_CYCLES']);
    requireThat(/^plan_[A-Za-z0-9]+$/.test(id) && Number.isSafeInteger(cycles) && cycles>0);
    const info=await call('plans/'+id);
    requireThat(info.id===id && info.interval===1 && info.period===period && info.item.currency==='USD' && info.item.amount===amount);
    // Reserve before contacting the processor. Uncertain creation needs operator reconciliation.
    const prior=(await ref.get()).data();
    if(prior){
      requireThat(prior.subscription && (!prior.end || prior.end<=Date.now()));
      const previous=await call('subscriptions/'+prior.subscription);
      requireThat(previous.id===prior.subscription && ['completed','expired','cancelled'].includes(previous.status));
    }
    await db.runTransaction(async tx=>{
      const snap=await tx.get(ref);
      requireThat(prior ? snap.data()?.subscription===prior.subscription && snap.data()?.end===prior.end : !snap.exists);
      if(prior)tx.create(ref.collection('history').doc(prior.subscription),snap.data());
      tx.set(ref,{plan,amount,cycles,planId:id,consentAt:Date.now(),verified:false,used:0});
    });
    const sub=await call('subscriptions',{plan_id:id,total_count:cycles,quantity:1,customer_notify:0});
    requireThat(sub.plan_id===id && /^sub_[a-zA-Z0-9]+$/.test(sub.id));
    await ref.update({subscription:sub.id});
    return {key,subscription_id:sub.id};
  }
  async function cancel({end}){
    const current=(await ref.get()).data();
    requireThat(current?.verified && current.end===end && current.end>Date.now() && !current.cancelled);
    const sub=await call('subscriptions/'+current.subscription+'/cancel',{cancel_at_cycle_end:1});
    requireThat(sub.id===current.subscription && (sub.has_scheduled_changes || sub.status==='cancelled'));
    await db.runTransaction(async tx=>{
      const row=(await tx.get(ref)).data();
      requireThat(row.end===end && row.subscription===sub.id);
      tx.update(ref,{cancelled:true});
    });
  }
  async function refund(payId){
    requireThat(/^pay_[a-zA-Z0-9]+$/.test(payId));
    const receipt=db.collection('commerceTestRenewals').doc(hash(scope+payId));
    const original=(await receipt.get()).data();
    if(!original)return;
    requireThat(original.uid===env.TEST_UID || (!original.uid && (await ref.get()).data()?.subscription===original.subscription));
    const pay=await call('payments/'+payId);
    requireThat(pay.id===payId && pay.currency==='USD' && pay.amount===original.amount &&
      Number.isSafeInteger(pay.amount_refunded) && pay.amount_refunded>0 && pay.amount_refunded<=pay.amount);
    // A concurrent refund or renewal must not overwrite a newer decision.
    for(let attempt=0;attempt<4;attempt++){
      const [payment,term]=await db.getAll(receipt,ref);
      const row=payment.data(),member=term.data();
      if((row.refunded||0)>=pay.amount_refunded)return;
      const status=pay.amount_refunded===pay.amount?'Refunded':'Under review';
      const batch=db.batch();
      batch.update(receipt,{refunded:pay.amount_refunded,status},{lastUpdateTime:payment.updateTime});
      if(member?.subscription===row.subscription && member.end===row.end)
        batch.update(ref,{verified:false,status},{lastUpdateTime:term.updateTime});
      batch.set(ref.collection('refunds').doc(String(row.end)),{status});
      try{await batch.commit();return;}
      catch(e){if(![9,10].includes(e.code)||attempt===3)throw e;}
    }
  }
  async function charged(signature,raw){
    verify(Buffer.from(env.RAZORPAY_TEST_WEBHOOK_SECRET),raw,signature);
    const {event,payload}=JSON.parse(raw);
    if(event==='refund.processed')return refund(payload.refund.entity.payment_id);
    if(event==='payment.refunded')return refund(payload.payment.entity.id);
    requireThat(event==='subscription.charged');
    const subId=payload.subscription.entity.id,payId=payload.payment.entity.id;
    const current=(await ref.get()).data();
    requireThat(current?.subscription===subId && /^pay_[a-zA-Z0-9]+$/.test(payId));
    const receipt=db.collection('commerceTestRenewals').doc(hash(scope+payId));
    if((await receipt.get()).exists)return;
    const sub=await call('subscriptions/'+subId);
    const pay=await call('payments/'+payId);
    requireThat(/^inv_[a-zA-Z0-9]+$/.test(pay.invoice_id));
    const invoice=await call('invoices/'+pay.invoice_id);
    requireThat(invoice.id===pay.invoice_id && invoice.subscription_id===subId &&
      invoice.payment_id===payId && invoice.status==='paid');
    requireThat(pay.id===payId && pay.amount===current.amount && pay.currency==='USD' && pay.captured===true &&
      pay.status==='captured' && pay.amount_refunded===0 && sub.id===subId && sub.plan_id===current.planId &&
      sub.status==='active' && sub.quantity===1);
    const start=sub.current_start*1000,end=sub.current_end*1000;
    requireThat(Number.isSafeInteger(start) && Number.isSafeInteger(end) && start<=Date.now() && end>Date.now() &&
      pay.created_at*1000>=start && pay.created_at*1000<end);
    await db.runTransaction(async tx=>{
      if((await tx.get(receipt)).exists)return;
      const row=(await tx.get(ref)).data();
      requireThat(row.subscription===subId && !row.cancelled && (!row.end || row.end<=start));
      tx.create(receipt,{uid:env.TEST_UID,start,end,amount:pay.amount,subscription:subId});
      tx.update(ref,{verified:true,start,end,used:0,status:'Active'});
    });
  }
  return {start,cancel,charged};
}
