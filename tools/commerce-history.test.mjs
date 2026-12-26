import test from 'node:test';
import assert from 'node:assert/strict';
import {revenueWindows,reconcile,orderCsv} from '../src/components/commerceReports.ts';
const purchase={id:'order_one',payment:'pay_one',email:'buyer@example.invalid',currency:'INR',amount:99900,refundAmount:0,date:'2026-01-05',order:'ready'};
test('Monday midnight IST, calendar year and refunds across currencies',()=>{
 const rows=[purchase,{...purchase,order:'partially refunded',date:'2026-01-04',refundAmount:50000},{...purchase,currency:'EUR',amount:1749},{...purchase,date:'2025-12-31'},{...purchase,order:'failed'}];
 const periods=revenueWindows(rows,Date.parse('2026-01-04T18:30:00Z'));
 assert.deepEqual(periods.map(p=>p.values.get('INR')),[99900,99900,149800,149800]);
 assert(periods.every(p=>p.values.get('EUR')===1749));
 assert(!JSON.stringify(orderCsv(rows)).includes(purchase.email));
});
test('match only unique, exact Razorpay payment records',()=>{
 const header='Payment ID,Order ID,Currency,Amount,Amount Refunded,Status\n';
 const row='pay_one,order_one,INR,999.00,0,captured\n';
 const compare=x=>reconcile(header+x,[purchase],false)[0].result;
 assert.equal(compare(row),'Matched');
 assert.match(compare(row+row),/Duplicate/);
 assert.match(compare(row.replace('999','998')),/Amount differs/);
});
