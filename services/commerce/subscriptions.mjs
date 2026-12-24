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
    await ref.create({plan,amount,cycles,planId:id,consentAt:Date.now(),verified:false,used:0});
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
  async function charged(signature,raw){
    verify(Buffer.from(env.RAZORPAY_TEST_WEBHOOK_SECRET),raw,signature);
    const {event,payload}=JSON.parse(raw);
    requireThat(event==='subscription.charged');
    const subId=payload.subscription.entity.id,payId=payload.payment.entity.id;
    const current=(await ref.get()).data();
    requireThat(current?.subscription===subId && /^pay_[a-zA-Z0-9]+$/.test(payId));
    const sub=await call('subscriptions/'+subId);
    const pay=await call('payments/'+payId);
    requireThat(pay.id===payId && pay.amount===current.amount && pay.currency==='USD' && pay.captured===true &&
      pay.status==='captured' && pay.amount_refunded===0 && sub.id===subId && sub.plan_id===current.planId &&
      sub.status==='active' && sub.quantity===1);
    const start=sub.current_start*1000,end=sub.current_end*1000;
    requireThat(Number.isSafeInteger(start) && Number.isSafeInteger(end) && start<=Date.now() && end>Date.now() &&
      pay.created_at*1000>=start && pay.created_at*1000<end);
    const receipt=db.collection('commerceTestRenewals').doc(hash(scope+payId));
    await db.runTransaction(async tx=>{
      if((await tx.get(receipt)).exists)return;
      const row=(await tx.get(ref)).data();
      requireThat(row.subscription===subId && !row.cancelled && (!row.end || row.end<=start));
      tx.create(receipt,{start,end,amount:pay.amount,subscription:subId});
      tx.update(ref,{verified:true,start,end,used:0});
    });
  }
  return {start,cancel,charged};
}
