import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { Store } from './store.mjs';
import { TestOrders, testGateway } from './razorpay.mjs';

const secret = randomBytes(24).toString('hex');
const env = {RAZORPAY_TEST_KEY_ID:'rzp_test_Fixture', RAZORPAY_TEST_KEY_SECRET:secret};
const payment = {id:'pay_ABC', order_id:'order_ABC', amount:49900, currency:'INR',
  amount_refunded:0, captured:true, status:'captured'};
const callback = {razorpay_order_id:payment.order_id,razorpay_payment_id:payment.id,
  razorpay_signature:createHmac('sha256',secret).update('order_ABC|pay_ABC').digest('hex')};

function setup(t) {
  const store = new Store(':memory:');
  t.after(()=>store.db.close());
  const calls = [];
  const gateway = testGateway(env,async (url,opts)=>{
    assert.equal(opts.redirect,'error');
    assert.ok(url.startsWith('https://api.razorpay.com/v1/'));
    calls.push(url);
    if (opts.method === 'POST') {
      const body = JSON.parse(opts.body);
      assert.equal(body.amount,49900);
      assert.equal(body.currency,'INR');
      return Response.json({...body,status:'created',id:'order_ABC'});
    }
    return Response.json(url.endsWith('/payments') ? {items:[payment]} : payment);
  });
  return {orders:new TestOrders(store,gateway),store,calls};
}

test('missing credentials and non-test keys fail closed',()=>{
  for (const id of [undefined,'rzp_live_invalid','other','rzp_test_']) {
    assert.throws(()=>testGateway({...env,RAZORPAY_TEST_KEY_ID:id}));
  }
  assert.throws(()=>testGateway({...env,RAZORPAY_TEST_KEY_SECRET:''}));
});

test('Test Mode order ownership, deduplication, callback and retry after render failure',async t=>{
  const {orders,store,calls} = setup(t);
  const [id,again] = await Promise.all([orders.start('one'),orders.start('one')]);
  assert.equal(id,again);
  await assert.rejects(orders.finish('two',id,callback,()=>Buffer.of(1)));
  await assert.rejects(orders.finish('one',id,{...callback,razorpay_signature:'bad'},()=>Buffer.of(1)));
  assert.equal(calls.length,1);
  await assert.rejects(orders.finish('one',id,callback,()=>null));
  assert.equal(orders.latest('one').payment,payment.id);
  assert.equal(store.read('one').status().access,false);
  await orders.finish('one',id,null,()=>Buffer.of(1));
  await orders.finish('one',id,callback,()=>assert.fail());
  assert.equal(store.read('one').library.size,1);
  assert.equal(calls.length,3);
  assert.equal(calls[1],calls[2]);
  assert.ok(calls[2].endsWith('/payments/pay_ABC'));
});

test('lost callback recovered using provider order payments',async t=>{
  const {orders,store,calls}=setup(t);
  const id=await orders.start('one');
  await orders.finish('one',id,null,()=>Buffer.of(1));
  assert.ok(calls.at(-1).endsWith('/orders/order_ABC/payments'));
  assert.ok(store.read('one').status().access);
});

test('failed, mismatched, refunded and authorized-only responses grant nothing',async ()=>{
  for (const patch of [{amount:1},{currency:'USD'},{captured:false},{amount_refunded:100},
      {status:'authorized'},{status:'failed'},{order_id:'order_OTHER'},{id:'pay_OTHER'}]) {
    const gateway=testGateway(env,async()=>Response.json({...payment,...patch}));
    await assert.rejects(gateway.captured({provider:'order_ABC',amount:49900,currency:'INR'},callback));
  }
});
