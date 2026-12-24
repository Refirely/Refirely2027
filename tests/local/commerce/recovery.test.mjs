import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, createHmac } from 'node:crypto';
import { Store } from './store.mjs';
import { testGateway, TestOrders } from './razorpay.mjs';
import { enqueue } from './webhook.mjs';
import { report, html } from './report.mjs';

function setup(t) {
  const store = new Store(':memory:');
  t.after(()=>store.db.close());
  const state = {attempts:0, payments:[], refunds:[]};
  const gateway = testGateway({RAZORPAY_TEST_KEY_ID:'rzp_test_Fictional',
    RAZORPAY_TEST_KEY_SECRET:randomBytes(20).toString('hex')}, async (url,opts)=>{
    const {pathname,searchParams} = new URL(url);
    if (opts.method === 'POST') {
      state.attempts++;
      state.order = {...JSON.parse(opts.body),id:'order_demo',status:'created'};
      if (state.lost) throw Error('Timeout');
      return Response.json(state.order);
    }
    if (pathname==='/v1/orders') {
      assert.equal(searchParams.get('receipt'),state.order.receipt);
      return Response.json({items:[state.order]});
    }
    if (pathname==='/v1/orders/order_demo/payments') return Response.json({items:state.payments});
    if (pathname==='/v1/payments/pay_demo') return Response.json(state.payments[0]);
    if (pathname==='/v1/payments/pay_demo/refunds') return Response.json({items:state.refunds});
    throw Error('Unexpected endpoint');
  });
  const orders = new TestOrders(store,gateway);
  const row = ()=>orders.latest('u');
  const poll = async (render=()=>Buffer.of(7))=>{
    store.db.exec('UPDATE test_orders SET due=0');
    await orders.sweep(render);
  };
  return {store,orders,state,row,poll};
}
const captured = {id:'pay_demo',order_id:'order_demo',amount:49900,currency:'INR',
  status:'captured',captured:true,amount_refunded:0};

test('receipt recovery, browser closed, retry after failed generation, no repeat charge',async t=>{
  const {store,orders,state,row,poll} = setup(t);
  state.lost = true;
  await assert.rejects(orders.start('u','maple'));
  assert.equal(await orders.start('u','maple'),row().id);
  await poll();
  assert.equal(row().provider,'order_demo');
  for (const status of ['failed','authorized']) {
    state.payments=[{...captured,status,captured:false}];
    await poll();
    assert.equal(row().state,status);
    assert.equal(store.read('u').status().access,false);
  }
  state.payments=[captured];
  await poll(()=>null);
  assert.equal(row().state,'paid');
  assert.equal(row().failures,1);
  assert.equal(store.read('u').library.size,0);
  await poll((edition,alias)=>Buffer.from(alias));
  assert.equal(store.read('u').library.get('portugal-v1').bytes.toString(),'maple');
  await poll(()=>assert.fail());
  assert.equal(row().state,'delivered');
  assert.equal(state.attempts,1);
});

test('notifications only schedule checks and reject tampering and conflicting IDs',async t=>{
  const {store,orders,row,poll,state}=setup(t);
  await orders.start('u');
  const key=randomBytes(24);
  const raw=Buffer.from(JSON.stringify({event:'payment.captured',payload:{payment:{entity:captured}}}));
  const sign=data=>createHmac('sha256',key).update(data).digest('hex');
  const altered=Buffer.concat([raw,Buffer.from(' ')]);
  assert.throws(()=>enqueue(orders,key,'e',sign(raw),altered));
  assert.equal(enqueue(orders,key,'e',sign(raw),raw),true);
  assert.equal(row().due,0);
  assert.equal(enqueue(orders,key,'e',sign(raw),raw),false);
  assert.throws(()=>enqueue(orders,key,'e',sign(altered),altered));
  await poll();
  assert.equal(store.read('u').status().access,false);
  state.payments=[captured,{...captured,id:'pay_other'}];
  await poll();
  assert.equal(row().failures,1);
  assert.equal(store.read('u').library.size,0);
});

test('pending, partial and full refund, stale capture and operator totals',async t=>{
  const {store,orders,row,poll,state}=setup(t);
  await orders.start('u','privatealias');
  state.payments=[{...captured}];
  await poll();
  const refund={id:'rfnd_1',payment_id:'pay_demo',amount:10000,currency:'INR',status:'pending'};
  state.refunds=[refund];
  state.payments[0].amount_refunded=10000;
  await poll();
  assert.equal(row().state,'delivered');
  refund.status='processed';
  await poll();
  assert.equal(row().state,'partial');
  assert.equal(report(store.db).totals.netBeforeFeesINR,399);
  assert.equal(store.read('u').library.size,1);
  state.refunds.push({...refund,id:'rfnd_2',amount:39900});
  state.payments[0].amount_refunded=49900;
  state.payments[0].status='refunded';
  await poll();
  state.payments=[captured];
  await poll();
  assert.equal(row().state,'refunded');
  assert.equal(store.read('u').status().access,false);
  assert.equal(store.read('u').library.size,0);
  const result=report(store.db);
  assert.equal(result.totals.netBeforeFeesINR,0);
  assert.equal(result.totals.processedRefundsINR,499);
  assert.ok(!JSON.stringify(result).includes('privatealias'));
});

test('operator HTML escapes receipt text and excludes personal data',async t=>{
  const {store,orders,state,poll} = setup(t);
  await orders.start('u','privatealias');
  state.payments=[captured];
  await poll();
  const data=report(store.db);
  data.rows[0].receipt='<script>';
  const output=html(data);
  assert.ok(output.includes('&lt;script&gt;') && !output.includes('<script>'));
  assert.ok(!output.includes('privatealias') && !output.includes('pay_demo'));
});
