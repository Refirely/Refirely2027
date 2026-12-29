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
 const sha256='a'.repeat(64),editionId='portugal/v2.5/none/'+sha256;
 const catalog={[editionId]:{sha256,version:'v2.5',variant:'none',pages:43,approved:true,onSale:true}};
 const {id}=await reserve(user,{doc:()=>({create:r=>row=r})},api,editionId,catalog);
 assert.equal(row.editionId,editionId);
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

import {price,total} from './live-orders.mjs';
import {master} from './launch.mjs';
import {message} from './transactional.mjs';
test('billing country validation and legacy INR orders',()=>{
 for(const c of [undefined,'','in','ZZ','constructor','IN ','USD'])assert.throws(()=>price(c));
 assert.equal(total({amount:99900}),'₹999');
 assert.throws(()=>total({amount:1749}));
});
for(const [country,currency,value,display] of [['IN','INR',99900,'₹999'],['PT','EUR',999,'€9.99'],['BR','USD',999,'US$9.99'],['US','USD',999,'US$9.99']]){
 test(country+' order, currency mismatch, delivery, refund and receipt',async()=>{
 let row,order;
 const user={uid:'unit',email_verified:true,email:'reader@example.invalid'};
 const payment={id:'pay_test',order_id:'order_test',currency,amount:value,status:'captured',captured:true,amount_refunded:0};
 const api=async(path,data)=>{
 if(path==='orders')return order={...data,id:'order_test',status:'created'};
 return {'orders/order_test':order,'payments/pay_test':payment,'payments/pay_test/refunds':{items:[]}}[path];
 };
 const result=await reserve(user,{doc:()=>({create:x=>row=x})},api,master,undefined,country);
 assert.equal(result.currency,currency);assert.equal(result.amount,value);
 assert.equal(total(row),display);
 order.status='paid';order.amount_paid=value;
 const verify=()=>reconcile(result.id,row,payment.id,api);
 assert.equal(await verify(),'Ready');
 payment.currency=currency==='USD'?'EUR':'USD';await assert.rejects(verify);
 payment.currency=currency;payment.amount++;await assert.rejects(verify);
 payment.amount=value;payment.amount_refunded=value;assert.equal(await verify(),'Refunded');
 for(const kind of ['purchase','refund']){
 const {html}=message({kind,charge:total(row),order:result.id,to:user.email});
 assert.ok(html.includes(display));if(currency!=='INR')assert.ok(!html.includes('₹999'));
 }
 });
}

import {indiaSchedule} from './single-price.mjs';
import {listing} from './releases.mjs';
test('existing price pins survive the INR launch change; foreign currencies stay unchanged',()=>{
 const product={countryId:'paraguay',prices:{INR:49900,USD:999,EUR:999}};
 const old={product,billingCountry:'IN',amount:49900,currency:'INR'};
 assert.equal(total(old),'₹499');
 assert.equal(listing(product).prices.INR,99900);
 assert.equal(price('IN',product).amount,99900);
 assert.equal(price('US',product).amount,999);
 assert.equal(price('FR',product).amount,999);
 assert.equal(total({...old,priceSchedule:indiaSchedule,amount:99900}),'₹999');
 assert.throws(()=>total({...old,priceSchedule:indiaSchedule}));
 assert.throws(()=>total({...old,amount:99900}));
 assert.equal(total(old),'₹499');
});