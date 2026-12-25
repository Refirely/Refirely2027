import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {reserve,reconcile,signed,transition,amount} from './live-orders.mjs';
test('signature covers exact original bytes',()=>{
 const raw=Buffer.from('{}'),key='fixture';
 const signature=createHmac('sha256',key).update(raw).digest('hex');
 assert(signed(raw,signature,key));
 assert(!signed('{} ',signature,key));assert(!signed(raw,'',key));
});
test('order to entitlement, pending refund and final revocation',async()=>{
 let row,order;
 const payment={id:'pay_x',order_id:'order_a',currency:'INR',amount,captured:true,status:'captured',amount_refunded:0};
 const refunds={items:[]};
 const api=async(path,data)=>{
 if(path==='orders')return order={...data,id:'order_a',status:'created'};
 return {'orders/order_a':order,'payments/pay_x':payment,'payments/pay_x/refunds':refunds}[path];
 };
 const user={uid:'owner',email_verified:true,email:'owner@example.org'};
 const {id}=await reserve(user,{doc:()=>({create:r=>row=r})},api);
 assert.equal(row.uid,user.uid);
 const verify=()=>reconcile(id,row,payment.id,api);
 await assert.rejects(verify);
 Object.assign(order,{status:'paid',amount_paid:amount});
 payment.amount=1;await assert.rejects(verify);payment.amount=amount;
 Object.assign(row,transition(row,await verify(),payment.id,'payment.captured'));
 assert.equal(row.state,'Ready');
 assert.equal(transition(row,'Failed','pay_other','payment.failed'),null);
 refunds.items.push({status:'pending'});
 Object.assign(row,transition(row,await verify(),payment.id,'refund.created'));
 assert.equal(row.state,'Under review');
 assert.equal(transition(row,'Ready',payment.id,'order.paid'),null);
 payment.amount_refunded=amount;
 Object.assign(row,transition(row,await verify(),payment.id,'refund.processed'));
 assert.equal(row.state,'Refunded');
 assert.equal(transition(row,'Ready',payment.id,'payment.captured'),null);
});
