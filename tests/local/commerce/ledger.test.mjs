import test from 'node:test';
import assert from 'node:assert/strict';
import {Account, plans, editions} from './ledger.mjs';
const file = () => Buffer.from('fixture');
function pay(a, plan) {
  const id = a.order(plan);
  a.capture(id, plans[plan], 'USD', file);
  return id;
}
test('wrong amounts, replay, stale orders and duplicate purchases', () => {
  const a = new Account();
  const id = a.order('portugal');
  const stale = a.order('monthly');
  assert.throws(()=>a.capture(id,1,'USD',file));
  assert.throws(()=>a.capture(id,999,'EUR',file));
  assert.throws(()=>a.capture(id,999,'USD',()=>{throw Error()}));
  assert.equal(a.status().access,false);
  a.capture(id,999,'USD',file);
  assert.throws(()=>a.order('portugal'));
  a.advance();
  assert.throws(()=>a.capture(stale,1499,'USD',file));
  a.capture(id,999,'USD',file);
  assert.equal(a.status().access,false);
  assert.equal(a.library.size,1);
});
test('annual monthly resets, end-of-month and expiry', () => {
  const a = new Account();
  pay(a,'annual');
  a.cancel();
  assert.equal(a.status().reset,Date.UTC(2028,1,29));
  assert.throws(()=>a.redeem(editions[0],()=>null));
  assert.equal(a.status().credits,5);
  for (const id of editions.slice(0,5)) a.redeem(id,file);
  assert.throws(()=>a.redeem(editions[5],file));
  a.advance();
  assert.equal(a.status().reset,Date.UTC(2028,2,31));
  a.redeem(editions[0],file);
  assert.equal(a.status().credits,5);
  for (let i=1;i<12;i++) a.advance();
  assert.equal(a.status().access,false);
  assert.equal(a.library.size,5);
});
test('monthly renewal, cancellation and independent country expiry', () => {
  const a = new Account();
  pay(a,'portugal');
  pay(a,'monthly');
  a.redeem(editions[1],file);
  a.advance();
  assert.equal(a.status().credits,3);
  a.cancel();
  a.advance();
  assert.equal(a.status().credits,0);
  assert.equal(a.status().access,true);
  a.advance();
  assert.equal(a.status().access,false);
  assert.equal(a.library.size,2);
});
