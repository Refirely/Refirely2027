import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store } from './store.mjs';
import { configure } from './membership.mjs';

test('first launch fixes eligibility, 90 days once, no credits or automatic renewal', t=>{
  const dir = mkdtempSync(join(tmpdir(),'member-'));
  const path = join(dir,'demo.sqlite');
  let store = new Store(path);
  t.after(()=>{store.db.close(); rmSync(dir,{recursive:true});});
  const claim = uid=>store.change(uid,a=>a.claim());
  store.change('existing',()=>{});
  assert.throws(()=>claim('existing'));
  configure(store.db,'promo','on');
  store.change('late',()=>{});
  claim('existing');
  configure(store.db,'promo','off');
  store.db.close();
  store = new Store(path);
  assert.equal(store.read('existing').settings.promo,0);
  const s = store.read('existing').status();
  assert.equal(s.end-s.now,90*86400000);
  assert.equal(s.access,true);
  assert.equal(s.credits,0);
  configure(store.db,'promo','on');
  assert.throws(()=>claim('late'));
  store.change('existing',a=>a.advance());
  assert.equal(store.read('existing').status().access,false);
  assert.throws(()=>claim('existing'));
});

test('admin pauses new sales, pending confirmations and upgrades, preserving paid access',()=>{
  const store = new Store(':memory:');
  const id = store.start('a','monthly');
  configure(store.db,'monthly','off');
  assert.throws(()=>store.confirm('a',id));
  assert.throws(()=>store.start('b','monthly'));
  configure(store.db,'monthly','on');
  store.confirm('a',id);
  configure(store.db,'annual','off');
  assert.throws(()=>store.change('a',a=>a.upgrade()));
  assert.equal(store.read('a').status().credits,3);
  assert.throws(()=>configure(store.db,'unexpected','on'));
  store.db.close();
});

test('paid conversion ends promotion, cancelling scheduled switch retains saved edition',()=>{
  const store = new Store(':memory:');
  store.change('a',()=>{});
  configure(store.db,'promo','on');
  store.change('a',a=>a.claim());
  store.confirm('a',store.start('a','monthly'));
  store.change('a',a=>{
    a.redeem('portugal-v1',()=>Buffer.from('sample'));
    a.upgrade();
    assert.equal(a.status().credits,2);
    assert.throws(()=>a.upgrade());
    a.cancel();
    assert.throws(()=>a.upgrade());
    a.advance();
  });
  const s = store.read('a').status();
  assert.equal(s.plan,null);
  assert.equal(s.canClaim,false);
  assert.deepEqual(s.library,['portugal-v1']);
  store.db.close();
});
