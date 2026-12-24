import { randomUUID, createHash } from 'node:crypto';
import { requireThat, anniversary, editions } from './ledger.mjs';
import { requestFor, verifyCheckout } from './gateway.mjs';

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
    async captured(order, callback) {
      requireThat(/^order_[a-zA-Z0-9]+$/.test(order.provider));
      const payment = callback && verifyCheckout(order,callback,Buffer.from(secret));
      const items = payment ? [await call('payments/'+payment)] :
        (await call('orders/'+order.provider+'/payments')).items;
      const matches = items.filter(p => /^pay_[a-zA-Z0-9]+$/.test(p.id) &&
        (!payment || p.id === payment) && p.order_id === order.provider &&
        p.status === 'captured' && p.captured === true && p.amount_refunded === 0 &&
        p.amount === order.amount && p.currency === order.currency);
      requireThat(matches.length === 1);
      return matches[0].id;
    }
  };
}

// Single-country test pilot. All amounts in paise, set on the server.
export class TestOrders {
  constructor(store, gateway) {
    this.store = store;
    this.db = store.db;
    this.gateway = gateway;
    this.db.exec(`CREATE TABLE IF NOT EXISTS test_orders(
      id TEXT PRIMARY KEY, uid TEXT NOT NULL, scope TEXT NOT NULL, amount INTEGER NOT NULL,
      currency TEXT NOT NULL, provider TEXT UNIQUE, payment TEXT UNIQUE, delivered INTEGER,
      created INTEGER NOT NULL);
      CREATE UNIQUE INDEX IF NOT EXISTS one_open_test_order ON test_orders(uid,scope)
        WHERE delivered IS NULL;`);
  }

  latest(uid) {
    return this.db.prepare('SELECT * FROM test_orders WHERE uid=? AND scope=? ORDER BY rowid DESC LIMIT 1')
      .get(uid,this.gateway.scope);
  }

  async start(uid) {
    this.store.read(uid).check('portugal');
    const previous = this.latest(uid);
    if (previous && !previous.delivered) return previous.id;
    const order = {id:randomUUID(),amount:49900,currency:'INR'};
    this.db.prepare('INSERT INTO test_orders(id,uid,scope,amount,currency,created) VALUES(?,?,?,?,?,?)')
      .run(order.id,uid,this.gateway.scope,order.amount,order.currency,Date.now());
    // Leave an ambiguous creation pending for reconciliation. Never retry a blind POST.
    const provider = await this.gateway.create(order);
    this.db.prepare('UPDATE test_orders SET provider=? WHERE id=?').run(provider,order.id);
    return order.id;
  }

  async finish(uid,id,callback,render) {
    const order = this.latest(uid);
    requireThat(order && order.id === id && order.provider);
    if (order.delivered) return;
    if (!order.payment) {
      const payment = await this.gateway.captured(order,callback);
      // Durable evidence comes before rendering. A retry never starts a second charge.
      this.db.prepare('UPDATE test_orders SET payment=? WHERE id=? AND payment IS NULL').run(payment,id);
    }
    this.store.change(uid,a => {
      const current = this.latest(uid);
      requireThat(current.id === id && current.payment);
      if (current.delivered) return;
      a.check('portugal');
      a.issue(editions[0],null,render);
      a.countryEnd = anniversary(a.now,12);
      this.db.prepare('UPDATE test_orders SET delivered=? WHERE id=?').run(Date.now(),id);
    });
  }
}
