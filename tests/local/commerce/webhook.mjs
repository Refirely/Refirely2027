import { createHash } from 'node:crypto';
import { verify } from './gateway.mjs';
import { requireThat } from './ledger.mjs';

// A notification can only schedule a check. The API determines access.
export function enqueue(orders, key, event, signature, raw) {
  requireThat(Buffer.isBuffer(raw) && typeof event === 'string' && /^[\w-]{1,128}$/.test(event));
  verify(key,raw,signature);
  const message = JSON.parse(raw.toString('utf8'));
  if (!['payment.captured','payment.failed','order.paid','refund.processed',
    'refund.created','refund.failed'].includes(message.event)) return false;
  const {payment,refund,order} = message.payload || {};
  const provider = payment?.entity?.order_id || order?.entity?.id;
  const paid = refund?.entity?.payment_id || payment?.entity?.id;
  const scope = orders.gateway.scope;
  const digest = createHash('sha256').update(raw).digest('hex');
  const db = orders.db;
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = db.prepare('INSERT OR IGNORE INTO notifications VALUES(?,?,?)').run(scope,event,digest);
    if (!result.changes) {
      requireThat(db.prepare('SELECT digest FROM notifications WHERE scope=? AND event=?')
        .get(scope,event).digest === digest);
    } else {
      db.prepare('UPDATE test_orders SET due=0 WHERE scope=? AND (provider=? OR payment=?)')
        .run(scope,provider ?? null,paid ?? null);
    }
    db.exec('COMMIT');
    return !!result.changes;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export async function receive(req,orders,key) {
  requireThat(key && req.headers['content-type']?.split(';')[0] === 'application/json');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    requireThat(size <= 262144);
    chunks.push(chunk);
  }
  return enqueue(orders,key,req.headers['x-razorpay-event-id'],
    req.headers['x-razorpay-signature'],Buffer.concat(chunks));
}
