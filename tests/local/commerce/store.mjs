import { initializeMembership, settings } from './membership.mjs';
import { initializeDelivery } from './delivery.mjs';
import { DatabaseSync } from 'node:sqlite';
import { Account, requireThat } from './ledger.mjs';
import { simulator } from './gateway.mjs';

// The SQLite file belongs only to this offline demonstration. No card or session data.
export class Store {
  constructor(filename, gateway = simulator()) {
    this.gateway = gateway;
    this.db = new DatabaseSync(filename);
    this.db.exec(`
      PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS accounts(uid TEXT PRIMARY KEY, state TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS orders(
        id TEXT PRIMARY KEY, uid TEXT NOT NULL, plan TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK(amount>0), currency TEXT NOT NULL,
        provider TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL,
        payment TEXT UNIQUE, event TEXT UNIQUE, fulfilled INTEGER,
        CHECK((payment IS NULL) = (event IS NULL) AND (payment IS NULL) = (fulfilled IS NULL))
      );
      CREATE INDEX IF NOT EXISTS owner_orders ON orders(uid, created);
      CREATE TABLE IF NOT EXISTS files(
        uid TEXT NOT NULL, edition TEXT NOT NULL, period INTEGER, pdf BLOB NOT NULL,
        PRIMARY KEY(uid,edition)
      );
    `);
    initializeDelivery(this.db);
    initializeMembership(this.db);
  }

  read(uid) {
    requireThat(typeof uid === 'string' && uid.length > 0);
    const a = new Account();
    const row = this.db.prepare('SELECT state FROM accounts WHERE uid=?').get(uid);
    if (row) Object.assign(a, JSON.parse(row.state));
    for (const item of this.db.prepare('SELECT * FROM files WHERE uid=?').all(uid)) {
      a.library.set(item.edition, {period:item.period, bytes:Buffer.from(item.pdf)});
    }
    a.settings = settings(this.db);
    a.eligible = Boolean(this.db.prepare('SELECT uid FROM eligible_members WHERE uid=? AND uid NOT IN (SELECT uid FROM exclusions)').get(uid));
    return a;
  }

  history(uid) {
    return this.db.prepare('SELECT id,plan,amount,currency,created,expires,fulfilled FROM orders WHERE uid=? ORDER BY rowid DESC').all(uid);
  }

  // No asynchronous operations inside the write lock. The provider here is local only.
  change(uid, fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const a = this.read(uid);
      const previous = new Set(a.library.keys());
      const result = fn(a);
      requireThat(!result?.then);
      const state = JSON.stringify({now:a.now, countryEnd:a.countryEnd, subscription:a.subscription,claimed:a.claimed});
      this.db.prepare('INSERT INTO accounts VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET state=excluded.state').run(uid,state);
      for (const [edition, item] of a.library) {
        if (!previous.has(edition)) this.db.prepare('INSERT INTO files VALUES (?,?,?,?)')
          .run(uid,edition,item.period,item.bytes);
      }
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  start(uid, plan) {
    return this.change(uid, a => {
      a.check(plan);
      const pending = this.db.prepare('SELECT id FROM orders WHERE uid=? AND plan=? AND fulfilled IS NULL AND expires>?')
        .get(uid,plan,Date.now());
      if (pending) return pending.id;
      const id = a.order(plan);
      const order = a.orders.get(id);
      const provider = this.gateway.create({id,...order});
      const created = Date.now();
      this.db.prepare('INSERT INTO orders(id,uid,plan,amount,currency,provider,created,expires) VALUES (?,?,?,?,?,?,?,?)')
        .run(id,uid,plan,order.amount,order.currency,provider,created,created+900000);
      this.db.prepare('INSERT INTO order_terms VALUES (?,?)').run(id,order.allowance ?? null);
      return id;
    });
  }

  confirm(uid,id,render) {
    return this.change(uid, a => {
      const order = this.db.prepare('SELECT * FROM orders WHERE id=? AND uid=?').get(id,uid);
      requireThat(order);
      if (order.fulfilled) return;
      requireThat(order.expires > Date.now());
      a.check(order.plan);
      const {payment,event} = this.gateway.confirm(order);
      requireThat(payment && event);
      // Payment deadline uses wall time. Membership periods use the demonstration clock.
      a.orders.set(id,{...order,allowance:this.db.prepare("SELECT allowance FROM order_terms WHERE id=?").get(id)?.allowance,expires:a.now+1});
      a.capture(id, order.amount, order.currency, render);
      this.db.prepare('UPDATE orders SET payment=?,event=?,fulfilled=? WHERE id=?')
        .run(payment,event,Date.now(),id);
    });
  }
}
