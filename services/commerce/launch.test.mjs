import {test} from 'node:test';
import assert from 'node:assert/strict';
import {eligible,master,start} from './launch.mjs';
import {edition} from './live-catalog.mjs';
test('Portugal single order gate and price',async()=>{
 const user={uid:'buyer',email:'ganesh.photolife@gmail.com',email_verified:true};
 assert.equal(eligible('single',{...user,email:'other@example.org'}),false);
 assert.equal(eligible('single',{...user,email_verified:false}),false);
 assert.equal(eligible(undefined,user),false);
 assert.equal(edition(master,true).pages,100);
 let count=0,lock,row;
 const ref={update:async d=>Object.assign(lock,d)};
 const db={collection:()=>({doc:()=>ref}),runTransaction:fn=>fn({get:()=>({exists:!!lock,data:()=>lock}),create:(_,d)=>{lock=d}})};
 const orders={doc:()=>({create:d=>{row=d},get:()=>({data:()=>row})})};
 const api=async(path,data)=>{
 if(!data)return {status:'created',amount_paid:0,attempts:0};
 count++;assert.equal(data.amount,99900);return {...data,id:'order_one',status:'created'}};
 const args={env:{PORTUGAL_OFFER:'single',KEY_ID:'rzp_live_fixture'},user,db,orders,api,pdf:async()=>{}};
 assert.equal((await start(args)).id,'order_one');
 assert.equal((await start(args)).id,'order_one');
 assert.equal(await start({...args,api:async()=>({status:'attempted',amount_paid:0,attempts:1})}),null);
 row.state='Refunded';assert.equal(await start(args),null);assert.equal(count,1);
});
test('one owner attempt needs a verified matching admin and a failed earlier provider payment',async()=>{
 const user={uid:'owner',email:'ganesh.indireddy@gmail.com',email_verified:true};
 assert.equal(eligible('owner-once',user,'owner'),true);
 assert.equal(eligible('owner-once',user,'other'),false);
 assert.equal(eligible('owner-once',{...user,email_verified:false},'owner'),false);
 assert.equal(eligible('owner-once',{...user,email:'ganesh.photolife@gmail.com'},'owner'),false);
 const db={collection:()=>({doc:()=>({get:async()=>({data:()=>({id:'order_prior'})})})})};
 const orders={doc:()=>({get:async()=>({data:()=>({state:'Failed',editionId:master})})})};
 for(const status of ['authorized','created','captured','failed']){
 const api=async path=>path.endsWith('payments')?{items:[{status,order_id:'order_prior'}]}:{id:'order_prior',amount_paid:0,amount:99900,currency:'INR',attempts:1};
 let preflight=false;
 await start({env:{ADMIN_UID:'owner',PORTUGAL_OFFER:'owner-once'},user,db,orders,api,pdf:async()=>{preflight=true;throw Error('stop')}}).catch(e=>assert.equal(e.message,'stop'));
 assert.equal(preflight,status==='failed');
 }
});
test('existing purchases block another order and retries require all attempts to have failed',async()=>{
 const {blocksSale,reusable}=await import('./launch.mjs');
 for(const state of ['Ready','Under review','Refunded'])assert.ok(blocksSale({editionId:master,state}));
 const o={id:'order_x',receipt:'receipt',amount:99900,currency:'INR',amount_paid:0,status:'attempted',attempts:1};
 for(const status of ['authorized','captured','failed']){
 assert.equal(await reusable(o.id,o,o,async()=>({items:[{order_id:o.id,status}]})),status==='failed');
 }
 assert.equal(await reusable(o.id,o,o,async()=>({items:[]})),false);
});
test('public unpaid checkout changes country safely and preserves each quote',async()=>{
 const {readFileSync}=await import('node:fs');
 assert.deepEqual(JSON.parse(readFileSync('regions.json')),JSON.parse(readFileSync('../../src/data/portugalRegions.json')));
 const user={uid:'fixture',email:'buyer@example.invalid',email_verified:true};
 const rows=new Map(), remote=new Map();
 const ref={};
 const db={collection:()=>({doc:()=>ref}),runTransaction:fn=>fn({
  get:d=>({data:()=>d.row}),set:(d,v)=>d.row={...d.row,...v},update:(d,v)=>Object.assign(d.row,v)
 })};
 const orders={where:()=>({get:()=>({docs:[...rows].map(([id,d])=>({id,data:()=>d.row}))})}),
 doc:id=>rows.get(id)??{create:row=>rows.set(id,{row})}};
 const api=async(path,data)=>{
  if(!data)return remote.get(path.split('/')[1]);
  const id='order_'+remote.size;
  const result={...data,id,status:'created',amount_paid:0,attempts:0};
  remote.set(id,result);return result;
 };
 const args={env:{PORTUGAL_OFFER:'public',KEY_ID:'rzp_live_fixture'},user,db,orders,api,pdf:async()=>{}};
 const buy=billingCountry=>start({...args,billingCountry});
 await assert.rejects(buy('XX'));
 const india=await buy('IN');
 ref.row={uid:user.uid,id:india.id};
 const us=await buy('US');
 assert.equal(us.currency,'USD');assert.equal(us.amount,1749);
 const de=await buy('DE');
 assert.equal(de.currency,'EUR');assert.equal(de.amount,1749);
 assert.deepEqual(await buy('US'),us);
 assert.deepEqual(await buy('IN'),india);
 assert.equal(rows.get(india.id).row.amount,99900);
 remote.get(us.id).amount_paid=1749;
 assert.equal(await buy('DE'),null);
 remote.get(us.id).amount_paid=0;
 ref.row.until=Date.now()+5000;
 assert.equal(await buy('US'),null);
 ref.row.until=0;
 await assert.rejects(start({...args,billingCountry:'DE',api:async()=>{throw Error('offline')}}));
 assert.deepEqual(await buy('DE'),de);
 rows.get(india.id).row.state='Ready';
 assert.equal(await buy('US'),null);
 assert.equal(remote.size,3);
});
