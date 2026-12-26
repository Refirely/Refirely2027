import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate,selectDiscount,manageCampaigns} from './campaigns.mjs';
import {start} from './launch.mjs';
import {total,storedPrice} from './live-orders.mjs';
const rule={code:'FIRE20',automatic:false,enabled:true,country:'thailand',currency:'INR',percent:20,start:'2026-01-01',end:'2026-01-31'};
const cfg={revision:0,rules:[rule],monthly:true,annual:true};
const original={amount:99900,currency:'INR'};
const when=Date.parse('2026-01-31T18:29:59Z');
const discount=selectDiscount([rule],'thailand',original,rule.code,when);
test('discount boundaries, scope, no stacking or invalid rules',()=>{
 assert.equal(validate(cfg).revision,1);
 for(const rules of [[rule,rule],[{...rule,percent:100}],[{...rule,start:'2026-02-30'}]])assert.throws(()=>validate({...cfg,rules}));
 assert.equal(discount.amount,79920);
 assert.equal(selectDiscount([rule],'thailand',original,rule.code,when+1000),false);
 assert.equal(selectDiscount([rule],'spain',original,rule.code,when),false);
 assert.equal(selectDiscount([rule],'thailand',original,'',when),null);
 assert.equal(selectDiscount([rule,{...rule,automatic:true,percent:30}],'thailand',original,rule.code,when).amount,69930);
});
test('waitlist is user scoped and management is private',async()=>{
 const data=new Map();
 const db={collection:name=>({
  orderBy:(field,direction)=>{
   assert.deepEqual([name,field,direction],['membershipInterest','joined','desc']);
   return {get:async()=>({docs:[...data.entries()].filter(([k])=>k.startsWith(name)).map(([,v])=>({data:()=>v}))})};
  },
  doc:id=>({id:name+id,get:()=>({data:()=>data.get(name+id)})})}),runTransaction:fn=>fn({get:r=>r.get(),set:(r,v)=>data.set(r.id,v),delete:r=>data.delete(r.id)})};
 const call=(uid,plan,admin=false)=>manageCampaigns(db,{uid,email:'demo@example.test'},false,Object.assign([Buffer.from(JSON.stringify({plan}))],{method:plan===undefined?'GET':'POST'}),(status,x)=>({status,x}),admin);
 assert.equal((await call('a',undefined,true)).status,403);
 assert.equal((await call('a','unknown')).status,400);
 for(const plan of ['monthly','annual',null]){
  assert.equal((await call('a',plan)).status,200);
  assert.equal((await call('a')).x.plan,plan);
  assert.equal((await call('b')).x.plan,null);
  const list=await manageCampaigns(db,{uid:'owner'},true,{method:'GET'},(status,x)=>({status,x}),true);
  assert.equal(list.status,200);
  assert.deepEqual(list.x.people.map(p=>[p.email,p.plan]),plan?[['demo@example.test',plan]]:[]);
 }
});
test('Thailand public checkout, simulated Razorpay only, immutable discounted receipts',async()=>{
 const user={uid:'fixture',email:'buyer@example.invalid',email_verified:true};
 const rows=new Map(), remote=new Map();
 const ref={collection:()=>({doc:()=>ref})};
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
 const product=JSON.parse(readFileSync('../../ops/thailand-release.json'));
 const productRef={row:{revision:2},collection:()=>({doc:()=>ref})};
 const buy=discount=>start({user,orders,api,db,env:{PORTUGAL_OFFER:'public',KEY_ID:'rzp_live_fixture'},billingCountry:'IN',product,productRef,revision:2,discount,pdf:async row=>assert(row.editionId.endsWith(product.sha256))});
 const full=await buy(null);
 assert.equal(full.amount,99900);assert.equal(full.currency,'INR');
 assert.equal(remote.get(full.id).notes.sku,'thailand-master');
 const reduced=await buy(discount);
 assert.equal(reduced.amount,79920);
 assert.equal(total(rows.get(reduced.id).row),'₹799.20');
 assert.deepEqual(await buy(null),full);
 assert.throws(()=>storedPrice({...rows.get(reduced.id).row,amount:100}));
});
