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
  if(process.env.LOCAL_PILOT_PDF)assert.equal(hash(file),'6dd1f49556b99c59bf33fc129aed754952c3b3af6cdc1c6ad666e4bb60ac2bc8');
  const env={TEST_UID:uid,TEST_ADMIN_UID:randomUUID(),EDITION_SHA256:hash(file),RECOVERY_TOKEN:randomUUID()};
  const gateway={scope,create:async()=>randomUUID(),inspect:async()=>({state:'paid',payment})};
  const api=commerce({db,gateway,hook:randomUUID(),read:async()=>file,
    edition:{countryId:'portugal',digest:hash(file),amount:99900,currency:'INR',label:'Test',pages:49}});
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
