import test from 'node:test';
import assert from 'node:assert/strict';
import { comparison, offers, purchase } from './storefront.mjs';

const terms={monthly:1,annual:1,portugal:1,monthlyPrice:1499,annualPrice:9900,portugalPrice:999,monthlyCredits:3,annualCredits:5,days:90};
test('annual comparison respects prices, parity and paused sales',()=>{
  assert.match(comparison(terms),/80.88 \(44%\)/);
  assert.match(comparison({...terms,annualPrice:17988}),/same/);
  assert.match(comparison({...terms,annualPrice:18000}),/0.12 more/);
  assert.equal(comparison({...terms,annual:0}),'');
  assert.doesNotMatch(offers(terms),/invitation|<form/);
  assert.match(offers(terms,{canClaim:true}),/90-day invitation/);
});
test('only fulfilled checkouts show success, blocked or expired orders cannot confirm',()=>{
  const order={plan:'portugal',id:'abcd',enabled:1,amount:999,expires:Date.now()+60000};
  assert.match(purchase(order,{}),/Confirm simulated purchase/);
  for(const blocked of [{enabled:0},{expires:0}]){
    assert.doesNotMatch(purchase({...order,...blocked},{}),/confirmed|<form/);
  }
  assert.match(purchase({...order,fulfilled:true},{}),/Demo payment confirmed/);
});
