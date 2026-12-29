import assert from 'node:assert/strict'
import {reviewQuote,proposal} from './bundle-review.mjs'
const ids='portugal spain thailand colombia malaysia greece mexico panama italy france'.split(' ')
const catalog=new Map(ids.map(countryId=>[countryId,{countryId,version:'review',onSale:true,prices:{INR:99900,USD:999,EUR:999}}]))
for(const [country,currency] of Object.entries({IN:'INR',US:'USD',PT:'EUR'})){
 for(const [ix,n] of [1,3,5,10].entries()){
  const q=reviewQuote(country,ids.slice(0,n),catalog)
  assert.equal(q.currency,currency)
  assert.equal(q.amount,proposal[currency][ix])
  assert.equal(q.savings+q.amount,n*proposal[currency][0])
  assert.equal(q.previewOnly,true)
 }
}
for(const invalid of [[],ids.slice(0,2),['italy','italy','spain'],['unknown']])
 assert.throws(()=>reviewQuote('IN',invalid,catalog))
assert.throws(()=>reviewQuote('IN',ids,catalog,new Set(['italy'])))
assert.throws(()=>reviewQuote('INVALID',ids,catalog))
catalog.get('spain').onSale=false
assert.throws(()=>reviewQuote('IN',ids,catalog))
console.log('PASS bundle review quotes and exclusions')
