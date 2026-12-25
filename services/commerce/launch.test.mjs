import {test} from 'node:test';
import assert from 'node:assert/strict';
import {eligible,master,start} from './launch.mjs';
import {edition} from './live-catalog.mjs';
test('Portugal single order gate and price',async()=>{
 const user={uid:'buyer',email:'ganesh.photolife@gmail.com',email_verified:true};
 assert.equal(eligible('single',{...user,email:'other@example.org'}),false);
 assert.equal(eligible('single',{...user,email_verified:false}),false);
 assert.equal(eligible(undefined,user),false);
 assert.equal(edition(master,true).pages,41);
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
