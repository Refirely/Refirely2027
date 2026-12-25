import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {testGateway} from './processor.mjs';

test('Razorpay adapter rejects live keys and reconciles a missed checkout callback',async()=>{
  const env={RAZORPAY_TEST_KEY_ID:'rzp_test_fixture',RAZORPAY_TEST_KEY_SECRET:randomUUID()};
  assert.throws(()=>testGateway({...env,RAZORPAY_TEST_KEY_ID:'rzp_live_fixture'}));
  const order={id:randomUUID(),provider:'order_fixture',amount:99900,currency:'INR'};
  const payment={id:'pay_fixture',order_id:order.provider,status:'failed',captured:false,
    amount:order.amount,currency:order.currency,amount_refunded:0};
  const gateway=testGateway(env,async(url,options)=>{
    assert.equal(url,'https://api.razorpay.com/v1/orders/order_fixture/payments');
    assert.equal(options.redirect,'error');
    assert.equal(options.method,'GET');
    return Response.json({items:[payment]});
  });
  assert.equal((await gateway.inspect(order)).state,'failed');
  payment.status='authorized';
  assert.equal((await gateway.inspect(order)).state,'authorized');
  payment.status='captured';
  payment.captured=true;
  for(const mismatch of [{amount:999},{currency:'USD'},{order_id:'order_other'}]){
    const saved={...payment};
    Object.assign(payment,mismatch);
    await assert.rejects(gateway.inspect(order));
    Object.assign(payment,saved);
  }
  assert.equal((await gateway.inspect(order)).state,'paid');
});
