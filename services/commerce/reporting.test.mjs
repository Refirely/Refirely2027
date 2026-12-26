import test from 'node:test';
import assert from 'node:assert/strict';
import {bounds,report} from './reporting.mjs';
const range=s=>bounds(new URLSearchParams(s));
const day=Date.parse('2026-01-01T18:30Z');
const doc=(state,currency='INR',uid='one')=>({id:'order_a',data:()=>({state,currency,amount:currency==='INR'?99900:1749,created:day,uid,email:'buyer@example.invalid',receipt:'secret',payment:'pay_a'})});
const run=(docs,api)=>report(docs,d=>({id:d.id}),()=>false,api);
test('inclusive IST dates and invalid filters',()=>{
 assert.deepEqual(range('from=2026-01-02&to=2026-01-02'),[day,day+86400000]);
 assert.deepEqual(range(''),[null,null]);
 for(const s of ['from=2026-02-30','from=x','from=2026-01-02&to=2026-01-01'])assert.throws(()=>range(s));
});
test('all orders, no customer data or cross-currency sums',async()=>{
 const {records,summary:s}=await run([...Array(201).fill(doc('Pending')),doc('Ready'),doc('Refunded'),doc('Failed'),doc('Ready','EUR','two'),doc('Under review','USD')]);
 assert.equal(s.orders,206);assert.equal(s.customers,2);assert.equal(s.counts.pending,201);
 assert.deepEqual(s.currencies.INR,{gross:199800,refunds:99900,net:99900,captured:2});
 assert.equal(s.currencies.USD.net,0);assert.equal(s.currencies.EUR.net,1749);
 assert.equal(records[0].date,'2026-01-02');assert(!JSON.stringify(records).includes('secret'));
});
test('count confirmed partial refund once, hold access',async()=>{
 const p={id:'pay_a',order_id:'order_a',currency:'INR',amount:99900,captured:true,amount_refunded:33300,refund_status:'partial'};
 const api=async path=>path.endsWith('/refunds')?{items:[{status:'processed',amount:33300,payment_id:p.id,currency:p.currency}]}:p;
 const result=await run([doc('Under review')],api);
 assert.equal(result.summary.currencies.INR.net,66600);assert.equal(result.records[0].access,'On hold');
 p.order_id='order_other';assert.equal((await run([doc('Under review')],api)).summary.currencies.INR.captured,0);
});
test('admin history distinguishes unknown and zero downloads, excludes internal fields',async()=>{
 const original=doc('Ready');
 const tracked={...original,data:()=>({...original.data(),downloads:2,lastDownload:{toDate:()=>new Date(day)},mailAttempts:3,refundMail:'waiting',refundMailAttempts:1})};
 const {records:[a,b,c]}=await run([original,tracked,{...original,data:()=>({...original.data(),downloads:0})}]);
 assert.equal(a.downloads,null);assert.equal(c.downloads,0);
 assert.equal(b.downloads,2);assert.equal(b.lastDownload,new Date(day).toISOString());
 assert.equal(b.email,'buyer@example.invalid');assert.equal(b.payment,'pay_a');
 assert.equal(b.attempts,3);assert.equal(b.refundDelivery,'waiting');assert.equal(b.refundAttempts,1);
 assert(!('uid' in b || 'receipt' in b));
});
