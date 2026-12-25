import {portugalDigest} from './edition.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {commerce,hash} from './orders.mjs';
import {service} from './http.mjs';

test('HTTP pilot verifies users and grants, isolates downloads and rejects inactive checkout',async t=>{
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8488';
  const app=initializeApp({projectId:'demo-refirely'}),db=getFirestore(app);
  t.after(async()=>{await db.terminate();await deleteApp(app);});
  const uid=randomUUID(),scope=randomUUID(),payment=randomUUID();
  const file=process.env.LOCAL_PILOT_PDF?await readFile(process.env.LOCAL_PILOT_PDF):Buffer.from('%PDF-fixture');
  if(process.env.LOCAL_PILOT_PDF)assert.equal(hash(file),portugalDigest);
  const env={TEST_UID:uid,TEST_ADMIN_UID:randomUUID(),EDITION_SHA256:hash(file),RECOVERY_TOKEN:randomUUID()};
  const gateway={scope,create:async()=>randomUUID(),inspect:async()=>({state:'paid',payment})};
  const api=commerce({db,gateway,hook:randomUUID(),read:async()=>file,
    edition:{countryId:'portugal',digest:hash(file),amount:99900,currency:'INR',label:'Test',pages:41}});
  const auth={verifyIdToken:async(token,revocation)=>{
    assert.equal(revocation,true);
    if(token==='revoked')throw Error();
    return {uid:token==='admin'?env.TEST_ADMIN_UID:token==='other'?'other':uid,
      email_verified:token!=='unverified',commerceAdmin:token==='admin'};
  }};
  const server=service({db,env,auth,gateway,api});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const request=(path,token='tester',method='GET',origin='https://refirely.com')=>
    fetch('http://127.0.0.1:'+server.address().port+path,{method,headers:{Origin:origin,...token?{Authorization:'Bearer '+token}:{}}});
  const base='/api/dossiers';
  for(const token of ['','revoked','unverified','other'])assert.equal((await request(base,token)).status,403);
  assert.equal((await request(base,'tester','GET','https://example.invalid')).status,403);
  const start=()=>request(base+'/orders','tester','POST');
  assert.equal((await start()).status,403);
  env.TEST_CHECKOUT_ENABLED='yes';
  const {id}=await (await start()).json();
  assert.ok(id);
  const path=base+'/'+id+'/pdf';
  assert.equal((await request(path)).status,403);
  assert.equal((await request('/api/operations')).status,403);
  assert.equal((await request('/api/operations','admin','POST')).status,403);
  assert.equal((await request('/internal/recover','tester','POST')).status,403);
  await api.confirm(uid,id,{});
  const account=await (await request(base)).json();
  assert.equal(account.orders[0].status,'Ready');
  const pdf=await request(path);
  assert.equal(pdf.headers.get('cache-control'),'private, no-store');
  assert.equal(pdf.headers.get('content-type'),'application/pdf');
  assert.deepEqual(Buffer.from(await pdf.arrayBuffer()),file);
  assert.equal((await request(path,'other')).status,403);
  assert.equal((await request(path,'admin')).status,403);
  assert.equal((await (await request('/api/operations','admin')).json()).order,'delivered');
});

test('separate customers, scoped mail, admin visibility and shared limits',async t=>{
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8488';
  const app=initializeApp({projectId:'demo-refirely'},randomUUID()),db=getFirestore(app);
  t.after(async()=>{await db.terminate();await deleteApp(app)});
  const a=randomUUID(),b=randomUUID(),admin=randomUUID(),bytes=Buffer.from('%PDF-demo');
  const gateway={scope:randomUUID(),create:async()=>randomUUID(),inspect:async row=>({state:'paid',payment:row.id})};
  const env={TEST_UID:a,TEST_ADMIN_UID:admin,TEST_RECIPIENT:'a@example.invalid',
    TEST_CUSTOMERS:JSON.stringify([{uid:b,email:'b@example.invalid'}]),
    EDITION_SHA256:hash(bytes),TEST_CHECKOUT_ENABLED:'yes',TEST_MAIL_ENABLED:'yes',
    GMAIL_CLIENT_ID:'mock',GMAIL_CLIENT_SECRET:'mock',GMAIL_REFRESH_TOKEN:'mock'};
  const sent=[];
  const mailTransport=async(url,opts)=>{
    if(url.includes('oauth2'))return Response.json({access_token:'mock'});
    sent.push(Buffer.from(JSON.parse(opts.body).raw,'base64url').toString());
    return Response.json({id:randomUUID()});
  };
  const api=commerce({db,gateway,hook:randomUUID(),read:async()=>bytes,
    edition:{countryId:'portugal',digest:hash(bytes),amount:99900,currency:'INR',label:'Test',pages:41}});
  const auth={verifyIdToken:async token=>({uid:token==='mismatch'?a:token,email_verified:true,
    email:token===a?'a@example.invalid':'b@example.invalid',commerceAdmin:token===admin})};
  const server=service({db,env,auth,gateway,api,mailTransport});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const call=(uid,path,body)=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,
    {method:body===undefined?'GET':'POST',body,headers:{Authorization:'Bearer '+uid}});
  assert.equal((await call('mismatch','dossiers')).status,403);
  const [x,y]=await Promise.all([a,b].map(async uid=>(await call(uid,'dossiers/orders','')).json()));
  assert.ok(x.id&&y.id&&x.id!==y.id);
  for(const [uid,order,email] of [[a,x,'a'],[b,y,'b']]){
    const path='dossiers/'+order.id;
    assert.equal((await call(uid,path+'/verify','{}')).status,200);
    assert.ok(sent.some(s=>s.includes('To: '+email+'@example.invalid')&&s.includes(order.id)));
    assert.equal((await call(uid,path+'/pdf')).status,200);
    assert.equal((await call(uid===a?b:a,path+'/pdf')).status,403);
    assert.equal((await call(uid,'operations/orders')).status,403);
  }
  assert.equal(sent.length,2);
  const desk=await (await call(admin,'operations/orders')).json();
  assert.equal(desk.records.length,2);
  assert.ok(!JSON.stringify(desk).includes('@example.invalid'));
  const {take,customers}=await import('./customers.mjs');
  assert.throws(()=>customers({...env,TEST_CUSTOMERS:JSON.stringify([{uid:admin,email:'admin@example.invalid'}])}));
  const allowed=await Promise.all([1,2,3].map(()=>take(db,gateway.scope,a,'burst',2,1000)));
  assert.equal(allowed.filter(Boolean).length,2);
  assert.ok(await take(db,gateway.scope,b,'burst',2,1000));
  assert.ok(await take(db,gateway.scope,a,'burst',2,61000));
});
