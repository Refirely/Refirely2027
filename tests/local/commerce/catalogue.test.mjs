import test from 'node:test';
import assert from 'node:assert/strict';
import { Account, plans } from './ledger.mjs';
import { countryFor, countriesPage, ids } from './catalogue.mjs';

test('209 public previews, one-country access, all-country membership and expiry',()=>{
  const buyer=new Account(),member=new Account();
  for (const [account,plan] of [[buyer,'portugal'],[member,'monthly']]) {
    account.capture(account.order(plan),plans[plan],'USD',()=>Buffer.of(1));
  }
  assert.equal(ids.length,209);
  for(const id of ids) {
    const {basic,detail}=countryFor(id,member);
    assert.deepEqual(Object.keys(basic),['id','name','region','capital','language','currency']);
    assert.deepEqual(countryFor(id),{basic});
    assert.equal(Boolean(countryFor(id,buyer).detail),id==='portugal');
    assert.equal(Object.keys(detail).length,3);
    assert.ok(Object.values(detail).every(lines=>lines.some(l=>typeof l==='string' && l.trim())));
    assert.ok(countriesPage(id).includes('Premium section'));
    assert.ok(!countriesPage(id,member).includes('Premium section'));
  }
  member.cancel();
  member.advance();
  buyer.advance();
  assert.ok(ids.every(id=>!countryFor(id,member).detail && !countryFor(id,buyer).detail));
  assert.throws(()=>countryFor('../private-catalogue.json',member));
});
