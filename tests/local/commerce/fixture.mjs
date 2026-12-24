// Loaded only by the disposable browser test. Never contact a payment service.
import { writeFileSync } from 'node:fs';
import { randomBytes, createHmac } from 'node:crypto';
const secret = randomBytes(24).toString('hex');
writeFileSync('test-config.json',JSON.stringify({RAZORPAY_TEST_KEY_ID:'rzp_test_Fixture',
  RAZORPAY_TEST_KEY_SECRET:secret}),{flag:'wx',mode:0o600});
writeFileSync('fixture-signature',createHmac('sha256',secret).update('order_ABC|pay_ABC').digest('hex'));
const local = globalThis.fetch;
globalThis.fetch = async (url,opts)=>{
  if (url.startsWith('http://127.0.0.1:9099/')) return local(url,opts);
  if (url === 'https://api.razorpay.com/v1/orders' && opts.method === 'POST')
    return Response.json({...JSON.parse(opts.body),id:'order_ABC',status:'created'});
  if (url === 'https://api.razorpay.com/v1/payments/pay_ABC')
    return Response.json({id:'pay_ABC',order_id:'order_ABC',amount:49900,currency:'INR',
      status:'captured',captured:true,amount_refunded:0});
  throw Error('Unexpected network request');
};
