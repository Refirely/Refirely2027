import {readFile} from 'node:fs/promises';
import {portugalDigest} from './edition.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {commerce,hash} from './orders.mjs';
import {testGateway} from './processor.mjs';
import {service} from './http.mjs';

test('Portugal checkout through HTTP, recovery mail, duplicate notification and refund',async t=>{
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8488';
  const app=initializeApp({projectId:'demo-refirely'}),db=getFirestore(app);
  t.after(async()=>{await db.terminate();await deleteApp(app)});
  const file=process.env.LOCAL_PILOT_PDF?await readFile(process.env.LOCAL_PILOT_PDF):Buffer.from('%PDF-fixture');
  if(process.env.LOCAL_PILOT_PDF)assert.equal(hash(file),portugalDigest);
  const hook=randomUUID(),secret=randomUUID();
  const suffix=randomUUID().replaceAll('-','');
  const env={TEST_UID:randomUUID(),TEST_ADMIN_UID:randomUUID(),TEST_CHECKOUT_ENABLED:'yes',
    EDITION_SHA256:hash(file),RECOVERY_TOKEN:randomUUID(),TEST_MAIL_ENABLED:'yes',
    GMAIL_CLIENT_ID:'fake',GMAIL_CLIENT_SECRET:'fake',GMAIL_REFRESH_TOKEN:'fake',
    RAZORPAY_TEST_KEY_ID:'rzp_test_'+suffix,RAZORPAY_TEST_KEY_SECRET:secret};
  const payment={id:'pay_'+suffix,order_id:'order_'+suffix,amount:99900,currency:'INR',
    captured:true,status:'captured',amount_refunded:0};
  const gateway=testGateway(env,async(url,opts)=>{
    const path=new URL(url).pathname;
    if(path==='/v1/orders')return Response.json({...JSON.parse(opts.body),id:payment.order_id,status:'created'});
    if(path==='/v1/payments/'+payment.id)return Response.json(payment);
    assert.equal(path,'/v1/payments/'+payment.id+'/refunds');
    return Response.json({items:[{id:'rfnd_'+suffix,status:'processed',payment_id:payment.id,
      currency:'INR',amount:99900}]});
  });
  const api=commerce({db,gateway,hook,read:async()=>file,edition:{countryId:'portugal',
    amount:99900,currency:'INR',digest:hash(file),label:'Test',pages:41}});
  const auth={getUser:async()=>({emailVerified:true,email:'reader@example.invalid'}),
    verifyIdToken:async token=>({email_verified:true,uid:token==='admin'?env.TEST_ADMIN_UID:env.TEST_UID,
      commerceAdmin:token==='admin'})};
  const sent=[];
  const mailTransport=async(url,opts)=>{
    if(url==='https://oauth2.googleapis.com/token')return Response.json({access_token:'fake'});
    assert.equal(new URL(url).hostname,'gmail.googleapis.com');
    sent.push(Buffer.from(JSON.parse(opts.body).raw,'base64url').toString());
    return Response.json({});
  };
  const server=service({db,env,auth,gateway,api,mailTransport});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const request=(path,body,token='tester',headers={})=>fetch('http://127.0.0.1:'+server.address().port+path,
    {method:body===undefined?'GET':'POST',body,headers:{Authorization:'Bearer '+token,...headers}});
  const base='/api/dossiers';
  const order=await (await request(base+'/orders','')).json();
  assert.equal(order.amount,99900);
  assert.equal(order.currency,'INR');
  const path=base+'/'+order.id;
  const sign=(key,data)=>createHmac('sha256',key).update(data).digest('hex');
  const callback={razorpay_order_id:order.orderId,razorpay_payment_id:payment.id,
    razorpay_signature:sign(secret,order.orderId+'|'+payment.id)};
  const verify=()=>request(path+'/verify',JSON.stringify(callback));
  payment.captured=false;
  assert.equal((await verify()).status,403);
  assert.equal((await request(path+'/pdf')).status,403);
  payment.captured=true;
  if(process.env.TEST_BROWSER==='yes'){
    const {browserJourney}=await import('../../tools/checkout-browser.mjs');
    await browserJourney(server.address().port,env.TEST_UID,callback,hash(file));
  }else assert.equal((await verify()).status,200);
  const notify=(id,payload)=>{
    const raw=JSON.stringify({payload});
    return request('/webhooks/razorpay-test',raw,'unused',{'x-razorpay-event-id':id,
      'x-razorpay-signature':sign(hook,raw)});
  };
  for(let i=0;i<2;i++)assert.equal((await notify('capture',{payment:{entity:payment}})).status,200);
  // A signed browser callback may arrive after the capture webhook.
  assert.equal((await verify()).status,200);
  assert.equal((await request(path+'/verify',JSON.stringify({...callback,razorpay_signature:'bad'}))).status,403);
  assert.equal(sent.length,1,'send automatically before recovery');
  assert.ok(sent[0].includes('https://commerce-test-api-795180907285.asia-south1.run.app/pilot'));
  const recover=()=>request('/internal/recover','',env.RECOVERY_TOKEN);
  for(const response of await Promise.all([recover(),recover()]))assert.equal(response.status,200);
  assert.equal(sent.length,1);
  assert.ok(sent[0].includes(order.id));
  assert.match(sent[0],/To: reader@example.invalid/);
  const admin=async()=> (await request('/api/operations',undefined,'admin')).json();
  assert.equal((await admin()).delivery,'sent');
  const status=async()=> (await (await request(base)).json()).orders[0].status;
  assert.equal(await status(),'Ready');
  assert.deepEqual(Buffer.from(await (await request(path+'/pdf')).arrayBuffer()),file);
  payment.status='refunded';
  payment.amount_refunded=99900;
  assert.equal((await request(path+'/pdf')).status,403,'deny even before refund notification');
  assert.equal((await notify('refund',{refund:{entity:{payment_id:payment.id}}})).status,200);
  assert.equal(await status(),'Refunded');
  assert.equal((await request(path+'/pdf')).status,403);
  assert.equal((await admin()).order,'refunded');
  assert.equal((await recover()).status,200);
  assert.equal(sent.length,1);
});
