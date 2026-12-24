// Offline Razorpay contract. No transport, merchant configuration or real credentials.
import { createHmac, timingSafeEqual, randomUUID, randomBytes } from 'node:crypto';
import { requireThat } from './ledger.mjs';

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

export function verifyCapture(order, raw, signature, key) {
  requireThat(Buffer.isBuffer(raw));
  verify(key, raw, signature);
  const message = JSON.parse(raw.toString('utf8'));
  const p = message.payload?.payment?.entity;
  requireThat(message.event === 'payment.captured' && p?.status === 'captured' &&
    p.captured === true && /^pay_[a-zA-Z0-9]+$/.test(p.id) && p.order_id === order.provider &&
    p.amount === order.amount && p.currency === order.currency);
  return p.id;
}

export function simulator() {
  const checkoutKey = randomBytes(32);
  const webhookKey = randomBytes(32);
  return {
    create(order) {
      const request = requestFor(order);
      requireThat(request.receipt.length <= 40 && Number.isSafeInteger(request.amount) && request.amount > 0);
      return 'order_demo' + randomUUID().replaceAll('-', '');
    },
    confirm(order) {
      const id = 'pay_demo' + randomUUID().replaceAll('-', '');
      const callback = {
        razorpay_order_id: order.provider, razorpay_payment_id: id,
        razorpay_signature: sign(checkoutKey, order.provider + '|' + id).toString('hex')
      };
      const entity = {id, order_id:order.provider, status:'captured', captured:true,
        amount:order.amount, currency:order.currency};
      const raw = Buffer.from(JSON.stringify({event:'payment.captured',payload:{payment:{entity}}}));
      const payment = verifyCheckout(order, callback, checkoutKey);
      requireThat(payment === verifyCapture(order, raw, sign(webhookKey, raw).toString('hex'), webhookKey));
      return {payment, event:randomUUID()};
    }
  };
}
