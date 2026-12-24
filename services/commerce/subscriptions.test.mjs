import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {hash} from './orders.mjs';
import {subscriptions} from './subscriptions.mjs';
test('test plan consent, verified annual term, duplicate notification, cancellation',async t=>{
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8488';
  const app=initializeApp({projectId:'demo-refirely'}),db=getFirestore(app);
  t.after(async()=>{await db.terminate();await deleteApp(app);});
  const scope=randomUUID(),uid=randomUUID(),hook=randomUUID();
  const env={RAZORPAY_TEST_KEY_ID:'rzp_test_Fake',RAZORPAY_TEST_KEY_SECRET:randomUUID(),RAZORPAY_TEST_WEBHOOK_SECRET:hook,
    TEST_UID:uid,ANNUAL_TEST_PLAN:'plan_demo',ANNUAL_TEST_CYCLES:'2',SUBSCRIPTIONS_TEST_ENABLED:'yes'};
  const start=Math.floor(Date.now()/1000)-10;
  const sub={id:'sub_A',plan_id:'plan_demo',current_start:start,current_end:start+31536000,quantity:1,status:'active'};
  const transport=async url=>{
    if(url.endsWith('/plans/plan_demo'))return Response.json({id:'plan_demo',interval:1,period:'yearly',item:{amount:9900,currency:'USD'}});
    if(url.endsWith('/payments/pay_A'))return Response.json({id:'pay_A',amount:9900,currency:'USD',captured:true,status:'captured',amount_refunded:0,created_at:start+5});
    return Response.json({...sub,has_scheduled_changes:url.endsWith('cancel')});
  };
  const api=subscriptions({db,env,scope,transport});
  await assert.rejects(api.start({plan:'annual'}));
  await api.start({plan:'annual',consent:'annual'});
  const body=Buffer.from(JSON.stringify({event:'subscription.charged',payload:{payment:{entity:{id:'pay_A'}},subscription:{entity:sub}}}));
  const signature=createHmac('sha256',hook).update(body).digest('hex');
  await assert.rejects(api.charged('bad',body));
  await api.charged(signature,body);
  const ref=db.collection('commerceTestMemberships').doc(hash(JSON.stringify([scope,uid])));
  await ref.update({used:2});
  await api.charged(signature,body);
  assert.equal((await ref.get()).data().used,2);
  await assert.rejects(api.cancel({end:1}));
  await api.cancel({end:sub.current_end*1000});
  assert.ok((await ref.get()).data().cancelled);
});
