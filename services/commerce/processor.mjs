import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
export function requireThat(ok){if(!ok)throw Error('Request rejected')}
const sign = (key, bytes) => createHmac('sha256', key).update(bytes).digest();
export function verify(key, bytes, signature) {
  requireThat(Buffer.isBuffer(key) && key.length > 0 && typeof signature === 'string'
    && /^[a-f0-9]{64}$/.test(signature));
  requireThat(timingSafeEqual(sign(key, bytes), Buffer.from(signature, 'hex')));
}

export function requestFor(order) {
  return { receipt: order.id, amount: order.amount, currency: order.currency };
}

export function verifyCheckout(order, callback, key) {
  requireThat(callback.razorpay_order_id === order.provider &&
    /^pay_[a-zA-Z0-9]+$/.test(callback.razorpay_payment_id));
  verify(key, order.provider + '|' + callback.razorpay_payment_id, callback.razorpay_signature);
  // A valid checkout callback alone never authorizes delivery.
  return callback.razorpay_payment_id;
}
// This transport cannot be switched to a live key, another endpoint or a redirect.
export function testGateway(env, transport = fetch) {
  const id = env.RAZORPAY_TEST_KEY_ID;
  const secret = env.RAZORPAY_TEST_KEY_SECRET;
  requireThat(typeof id === 'string' && /^rzp_test_[a-zA-Z0-9]+$/.test(id) &&
    typeof secret === 'string' && /^[!-~]+$/.test(secret), 'Razorpay Test Mode credentials required');
  const auth = 'Basic ' + Buffer.from(id + ':' + secret).toString('base64');
  async function call(path, body) {
    const response = await transport('https://api.razorpay.com/v1/' + path, {
      method:body ? 'POST' : 'GET', redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{Authorization:auth, 'Content-Type':'application/json'},
      body:body && JSON.stringify(body)
    });
    requireThat(response.ok);
    return response.json();
  }
  return {
    id, scope:createHash('sha256').update(id).digest('hex'),
    async create(order) {
      const remote = await call('orders',requestFor(order));
      requireThat(/^order_[a-zA-Z0-9]+$/.test(remote.id) && remote.receipt === order.id &&
        remote.status === 'created' && remote.amount === order.amount && remote.currency === order.currency);
      return remote.id;
    },
    async locate(order) {
      const {items} = await call('orders?receipt='+encodeURIComponent(order.id));
      requireThat(items.length === 1);
      const remote = items[0];
      requireThat(remote.receipt === order.id && remote.amount === order.amount &&
        remote.currency === order.currency && /^order_[a-zA-Z0-9]+$/.test(remote.id));
      return remote.id;
    },
    async inspect(order, callback) {
      requireThat(/^order_[a-zA-Z0-9]+$/.test(order.provider));
      const payment = callback ? verifyCheckout(order,callback,Buffer.from(secret)) : order.payment;
      if (payment) requireThat(/^pay_[a-zA-Z0-9]+$/.test(payment));
      const items = payment ? [await call('payments/'+payment)] :
        (await call('orders/'+order.provider+'/payments')).items;
      const paid = items.filter(p=>['captured','refunded'].includes(p.status));
      if (!paid.length && !payment) return {state:items.some(p=>p.status==='authorized') ?
        'authorized' : items.some(p=>p.status==='failed') ? 'failed' : 'pending'};
      requireThat(paid.length === 1);
      const p = paid[0];
      requireThat(/^pay_[a-zA-Z0-9]+$/.test(p.id) && (!payment || payment === p.id) &&
        p.order_id === order.provider && p.amount === order.amount && p.currency === order.currency &&
        (p.captured === true || p.status === 'refunded') &&
        Number.isSafeInteger(p.amount_refunded) && p.amount_refunded >= 0 && p.amount_refunded <= order.amount);
      if (p.amount_refunded || p.status === 'refunded') {
        const refunds = await call('payments/'+p.id+'/refunds?count=100');
        const seen = new Set();
        let total = 0;
        for (const r of refunds.items) {
          if (r.status !== 'processed') continue;
          requireThat(/^rfnd_[a-zA-Z0-9]+$/.test(r.id) && !seen.has(r.id) &&
            r.payment_id === p.id && r.currency === order.currency &&
            Number.isSafeInteger(r.amount) && r.amount > 0);
          seen.add(r.id);
          total += r.amount;
        }
        requireThat(total > 0 && total === p.amount_refunded);
        return {state:total === order.amount ? 'refunded' : 'partial', payment:p.id, refunded:total};
      }
      return {state:'paid',payment:p.id,refunded:0};
    },
    async captured(order, callback) {
      const result = await this.inspect(order,callback);
      requireThat(result.state === 'paid');
      return result.payment;
    }
  };
}
