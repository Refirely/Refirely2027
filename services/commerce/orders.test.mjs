import {deliver} from './mail.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {commerce,hash} from './orders.mjs';
import {testGateway} from './processor.mjs';

test('Firestore pilot reserves once, recovers after capture, deduplicates and revokes',async t=>{
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8488';
  const app=initializeApp({projectId:'demo-refirely'});
  const db=getFirestore(app);
  t.after(async()=>{await db.terminate();await deleteApp(app);});
  const uid=randomUUID(),hook=randomUUID(),secret=randomUUID();
  const sign=(key,s)=>createHmac('sha256',key).update(s).digest('hex');
  const suffix=uid.replaceAll('-',''),provider='order_'+suffix,payment='pay_'+suffix;
  let calls=0,refund=0,broken=false;
  const gateway=testGateway({RAZORPAY_TEST_KEY_ID:'rzp_test_'+suffix,RAZORPAY_TEST_KEY_SECRET:secret},async(url,opts)=>{
    if(opts.method==='POST'){
      calls++;
      return Response.json({...JSON.parse(opts.body),id:provider,status:'created'});
    }
    assert.ok(url.includes(payment));
    if(url.includes('/refunds'))return Response.json({items:[{id:'rfnd_ABC',payment_id:payment,status:'processed',amount:refund,currency:'INR'}]});
    return Response.json({id:payment,order_id:provider,amount:99900,currency:'INR',captured:true,status:'captured',amount_refunded:refund});
  });
  const bytes=Buffer.from('%PDF-1.7\nlocal');
  const api=commerce({db,gateway,hook,edition:{countryId:'portugal',label:'Preview',pages:49,digest:hash(bytes),currency:'INR',amount:99900},
    read:async()=>broken?Buffer.from('wrong'):bytes});
  const start=await api.start(uid);
  assert.equal((await api.start(uid)).id,start.id);
  assert.equal(calls,1);
  const cb={razorpay_order_id:provider,razorpay_payment_id:payment,razorpay_signature:sign(secret,provider+'|'+payment)};
  await assert.rejects(api.confirm(uid,start.id,{...cb,razorpay_signature:'bad'}));
  broken=true;
  assert.equal(await api.confirm(uid,start.id,cb),'paid');
  await assert.rejects(api.download(uid,start.id));
  broken=false;
  const event=Buffer.from(JSON.stringify({payload:{payment:{entity:{order_id:provider}}}}));
  const notify=id=>api.notify(id,sign(hook,event),event);
  await assert.rejects(api.notify('bad','invalid',event));
  await Promise.all([notify('one'),notify('one')]);
  assert.equal((await api.list(uid)).orders[0].status,'Ready');
  assert.equal((await db.collection('commerceTestMail').where('uid','==',uid).get()).size,1);
  assert.deepEqual(await api.download(uid,start.id),bytes);
  await assert.rejects(api.download('other',start.id));
  const ref=db.collection('commerceTestOrders').doc(hash(JSON.stringify([gateway.scope,uid,hash(bytes)])));
  const env={TEST_UID:uid,TEST_MAIL_ENABLED:'yes',GMAIL_CLIENT_ID:'demo',GMAIL_CLIENT_SECRET:secret,GMAIL_REFRESH_TOKEN:randomUUID()};
  const auth={getUser:async()=>({emailVerified:true,email:'demo@example.invalid'})};
  let sent=0;
  const transport=async(url,opts)=>{
    if(url==='https://oauth2.googleapis.com/token')return Response.json({access_token:'demo'});
    assert.equal(url,'https://gmail.googleapis.com/gmail/v1/users/hola@refirely.com/messages/send');
    const raw=Buffer.from(JSON.parse(opts.body).raw,'base64url').toString();
    assert.match(raw,/To: demo@example.invalid/);
    assert.ok(!raw.includes(secret));
    sent++;
    return Response.json({id:'demo'});
  };
  const job={db,auth,ref,env,transport};
  await assert.rejects(deliver({...job,env:{...env,TEST_MAIL_ENABLED:'no'}}));
  await Promise.all([deliver(job),deliver(job)]);
  assert.equal(sent,1);
  refund=99900;
  await notify('two');
  await assert.rejects(api.download(uid,start.id));
  assert.equal((await api.list(uid)).orders[0].status,'Refunded');
  await deliver(job);
  assert.equal(sent,1);
});
