import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { Store } from './store.mjs';
import { requestFor, verifyCapture, verifyCheckout } from './gateway.mjs';

const render = () => Buffer.from('fixture');
const order = {id:'receipt',provider:'order_test',amount:999,currency:'USD'};
const key = randomBytes(32);
const sign = data => createHmac('sha256',key).update(data).digest('hex');

test('checkout signature is bound to the stored provider order', () => {
  assert.deepEqual(requestFor(order),{receipt:'receipt',amount:999,currency:'USD'});
  const callback = {razorpay_order_id:order.provider,razorpay_payment_id:'pay_test',
    razorpay_signature:sign('order_test|pay_test')};
  assert.equal(verifyCheckout(order,callback,key),'pay_test');
  assert.throws(()=>verifyCheckout({...order,provider:'order_other'},callback,key));
  assert.throws(()=>verifyCheckout(order,{...callback,razorpay_payment_id:'pay_other'},key));
  assert.throws(()=>verifyCheckout(order,callback,randomBytes(32)));
});

test('exact signed bytes and a matching captured payment are required', () => {
  const entity = {id:'pay_test',order_id:'order_test',amount:999,currency:'USD',captured:true,status:'captured'};
  const raw = changes => Buffer.from(JSON.stringify({event:'payment.captured',payload:{payment:{entity:{...entity,...changes}}}}));
  const bytes = raw({});
  assert.equal(verifyCapture(order,bytes,sign(bytes),key),'pay_test');
  assert.throws(()=>verifyCapture(order,Buffer.concat([bytes,Buffer.from(' ')]),sign(bytes),key));
  for (const patch of [{captured:false},{status:'authorized'},{currency:'INR'},{amount:1},{order_id:'order_other'}]) {
    const data = raw(patch);
    assert.throws(()=>verifyCapture(order,data,sign(data),key));
  }
});

test('retry, ownership, failed generation and replay', t => {
  const store = new Store(':memory:');
  t.after(()=>store.db.close());
  const id = store.start('a','portugal');
  assert.equal(store.start('a','portugal'),id);
  assert.deepEqual(store.history('b'),[]);
  assert.throws(()=>store.confirm('b',id,render));
  assert.throws(()=>store.confirm('a',id,()=>null));
  assert.equal(store.history('a')[0].fulfilled,null);
  assert.equal(store.read('a').status().access,false);
  store.confirm('a',id,render);
  store.confirm('a',id,()=>assert.fail());
  assert.equal(store.history('a').length,1);
  assert.equal(store.read('a').library.size,1);
  assert.equal(store.read('b').library.size,0);
});

test('duplicate payment or event cannot grant a different order', t => {
  const store = new Store(':memory:',{
    create: o=>'order_'+o.id,
    confirm: ()=>({payment:'pay_test',event:'event1'})
  });
  t.after(()=>store.db.close());
  store.confirm('a',store.start('a','portugal'),render);
  const id = store.start('b','portugal');
  for (const result of [{payment:'pay_test',event:'event2'},{payment:'pay_other',event:'event1'}]) {
    store.gateway.confirm = ()=>result;
    assert.throws(()=>store.confirm('b',id,render),/UNIQUE/);
    assert.equal(store.read('b').library.size,0);
    assert.equal(store.read('b').status().access,false);
  }
});

test('expired pending orders cannot be confirmed', t => {
  const store = new Store(':memory:');
  t.after(()=>store.db.close());
  const id = store.start('a','annual');
  store.db.prepare('UPDATE orders SET expires=0 WHERE id=?').run(id);
  assert.throws(()=>store.confirm('a',id,render));
  assert.notEqual(store.start('a','annual'),id);
});
