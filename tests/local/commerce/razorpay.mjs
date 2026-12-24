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
      CREATE TABLE IF NOT EXISTS notifications(
        scope TEXT NOT NULL, event TEXT NOT NULL, digest TEXT NOT NULL, PRIMARY KEY(scope,event));`);
    const fields = this.db.prepare('PRAGMA table_info(test_orders)').all().map(c=>c.name);
    for (const [name,type] of Object.entries({
      state:"TEXT DEFAULT 'pending'", refunded:'INTEGER DEFAULT 0', alias:'TEXT',
      due:'INTEGER DEFAULT 0', failures:'INTEGER DEFAULT 0', checked:'INTEGER'
    })) {
      if (!fields.includes(name)) this.db.exec(`ALTER TABLE test_orders ADD COLUMN ${name} ${type}`);
    }
    this.db.exec(`UPDATE test_orders SET state='delivered' WHERE delivered IS NOT NULL AND state='pending';
      CREATE UNIQUE INDEX IF NOT EXISTS one_open_test_order ON test_orders(uid,scope)
        WHERE delivered IS NULL;`);
  }

  latest(uid) {
    return this.db.prepare('SELECT * FROM test_orders WHERE uid=? AND scope=? ORDER BY rowid DESC LIMIT 1')
      .get(uid,this.gateway.scope);
  }

  async start(uid,alias) {
    this.store.read(uid).check('portugal');
    const previous = this.latest(uid);
    if (previous) return previous.id;
    const order = {id:randomUUID(),amount:49900,currency:'INR'};
    const now = Date.now();
    this.db.prepare('INSERT INTO test_orders(id,uid,scope,amount,currency,created,alias,due) VALUES(?,?,?,?,?,?,?,?)')
      .run(order.id,uid,this.gateway.scope,order.amount,order.currency,now,alias ?? null,now+30000);
    const provider = await this.gateway.create(order);
    this.db.prepare('UPDATE test_orders SET provider=? WHERE id=?').run(provider,order.id);
    return order.id;
  }

  async finish(uid,id,callback,render) {
    const order = this.latest(uid);
    requireThat(order && order.id === id);
    if (order.state === 'refunded' || (order.delivered && callback)) return;
    if (!order.provider) {
      order.provider = await this.gateway.locate(order);
      this.db.prepare('UPDATE test_orders SET provider=? WHERE id=? AND provider IS NULL').run(order.provider,id);
    }
    const result = await this.gateway.inspect(order,callback);
    this.store.change(uid, a => {
      const current = this.latest(uid);
      requireThat(current.id === id && current.provider === order.provider);
      if (current.state === 'refunded') return;
      requireThat(!current.payment || current.payment === result.payment);
      requireThat((result.refunded || 0) >= current.refunded);
      const state = result.state === 'paid' && current.delivered ? 'delivered' : result.state;
      const now = Date.now();
      const delay = current.delivered || now-order.created > 900000 ? 900000 : 30000;
      this.db.prepare(`UPDATE test_orders SET payment=?,state=?,refunded=?,checked=?,due=?,failures=0
        WHERE id=?`).run(result.payment ?? null,state,result.refunded || 0,now,now+delay,id);
      // Only the single Portugal package exists in this isolated Test Mode database.
      if (state === 'refunded' && current.delivered) {
        a.countryEnd = 0;
        this.db.prepare('DELETE FROM files WHERE uid=? AND edition=? AND period IS NULL').run(uid,editions[0]);
      }
    });
    // Commit the verified payment before trying to render. Never retry a charge.
    const paid = this.latest(uid);
    if (paid.state !== 'paid' || paid.delivered) return;
    this.store.change(uid,a => {
      const current = this.latest(uid);
      if (current.state !== 'paid' || current.delivered) return;
      a.check('portugal');
      a.issue(editions[0],null,render);
      a.countryEnd = anniversary(a.now,12);
      this.db.prepare("UPDATE test_orders SET delivered=?,state='delivered',due=? WHERE id=?")
        .run(Date.now(),Date.now()+900000,id);
    });
  }

  async sweep(render) {
    if (this.running) return;
    this.running = true;
    try {
      const jobs = this.db.prepare(`SELECT * FROM test_orders WHERE scope=? AND state!='refunded'
        AND due<=? ORDER BY due LIMIT 20`).all(this.gateway.scope,Date.now());
      for (const job of jobs) {
        try {
          await this.finish(job.uid,job.id,null,edition=>render(edition,job.alias));
        } catch {
          const delay = Math.min(900000,30000 * 2 ** Math.min(job.failures,5));
          this.db.prepare('UPDATE test_orders SET failures=failures+1,due=? WHERE id=?')
            .run(Date.now()+delay,job.id);
        }
      }
    } finally { this.running = false; }
  }
}
