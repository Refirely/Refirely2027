import {test} from 'node:test';
import assert from 'node:assert/strict';
import {service} from './http.mjs';
test('test checkout isolates accounts, origin, live keys and order results', async t=>{
 const env={TEST_UID:'buyer',TEST_ADMIN_UID:'operator',CHECKOUT_LAB:'yes'};
 const rows=new Map();
 const db={runTransaction:async fn=>fn({get:async()=>({data:()=>undefined}),set:()=>{}}),
 collection:name=>({doc:key=>({create:async data=>{assert.equal(name,'checkoutLab');rows.set(key,data)},get:async()=>({data:()=>rows.get(key)})})})};
 const gateway={scope:'lab',id:'rzp_test_fixture',create:async()=> 'order_sample',inspect:async()=>({state:'paid'})};
 const auth={verifyIdToken:async uid=>({uid,email_verified:true})};
 const server=service({env,gateway,db,auth});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
 const call=(uid,data,origin='https://refirely.com')=>fetch('http://127.0.0.1:'+server.address().port+'/api/checkout-lab',{headers:{origin,authorization:'Bearer '+uid},method:'POST',body:JSON.stringify(data)});
 const start={start:true};
 assert.equal((await call('other',start)).status,403);
 assert.equal((await call('buyer',start,'https://example.org')).status,403);
 const result=await (await call('operator',start)).json();
 assert.equal(result.amount,99900);
 assert.equal((await call('buyer',{id:result.id})).status,403);
 assert.equal((await (await call('operator',{id:result.id})).json()).status,'Ready');
 gateway.id='rzp_live_fixture';
 assert.equal((await call('buyer',start)).status,403);
});
