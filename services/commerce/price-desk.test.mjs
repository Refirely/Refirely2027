import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,active,checked,applyBook,pricing,nextState,pin} from './price-desk.mjs'
import {storedPrice,total,reserve} from './live-orders.mjs'
import {master} from './launch.mjs'
import {selectDiscount} from './campaigns.mjs'
const book=active()
test('all currency tiers, Portugal, scheduled boundaries and future countries',()=>{
 for(const [c,expected] of Object.entries({INR:[99900,199900,299900,499900],USD:[999,1999,2999,4999],EUR:[999,1999,2999,4999]})){
  for(const [i,n] of [1,3,5,10].entries())assert.equal(pin(book,c,Array(n).fill('test')).amount,expected[i])
 }
 const sale=structuredClone(initial)
 sale.overrides.portugal={INR:85000}
 const cfg=nextState({base:initial},{book:sale,start:10,end:20},0)
 for(const time of [9,10,19,20]){
  const b=active(cfg,time)
  assert.equal(applyBook({countryId:'portugal'},b).prices.INR,time>=10&&time<20?85000:99900)
  assert.equal(applyBook({countryId:'paraguay'},b).prices.INR,99900)
 }
 for(const bad of [0,199999,999.1,10000])assert.throws(()=>checked({...initial,overrides:{spain:{INR:bad}}}))
})
test('admin only, stale save rejection and restoration as a new revision',async()=>{
 let state;const log=[]
 const h={doc:()=>h},ref={collection:()=>h}
 const db={collection:()=>({doc:()=>ref}),runTransaction:f=>f({get:()=>({data:()=>state}),set:(_,x)=>state=x,create:(_,x)=>log.push(x)})}
 const call=(revision,admin=true,book=initial)=>pricing(db,{uid:'owner',email_verified:true},admin,Object.assign([Buffer.from(JSON.stringify({book,revision,confirm:true}))],{method:'POST'}),s=>s)
 assert.equal(await call(0,false),403)
 assert.equal(await call(0),200)
 assert.equal(await call(0),409)
 assert.equal(await call(1,true,log[0].base),200)
 assert.equal(log.length,3)
 assert.equal(state.revision,2)
})
test('new gateway order, coupon, bundle and prior receipts use pinned totals',async()=>{
 const snap=pin(book,'INR',['portugal'])
 const discount=selectDiscount([{enabled:true,country:'all',currency:'INR',percent:10,code:'TEST',start:'2020-01-01',end:'2099-01-01'}],'portugal',snap,'TEST')
 let saved
 await reserve({uid:'u',email:'test@example.com',email_verified:true},{doc:()=>({create:x=>saved=x})},async(_,d)=>({...d,id:'order_test',status:'created'}),master,undefined,'IN',discount,snap)
 assert.equal(total(saved),'₹899.10')
 const row={bundle:[1,2,3],billingCountry:'IN',currency:'INR',amount:199900,snapshot:pin(book,'INR',['a','b','c'])}
 assert.equal(total(row),'₹1999')
 assert.throws(()=>storedPrice({...row,amount:99900}))
 assert.equal(total({editionId:master,billingCountry:'IN',amount:49900,currency:'INR'}),'₹499')
})
test('approved single checkout matches mock gateway for every billing region',async()=>{
 for(const [country,currency,amount] of [['IN','INR',99900],['US','USD',999],['FR','EUR',999]]){
  let saved
  await reserve({uid:'fixture',email:'test@example.org',email_verified:true},{doc:()=>({create:x=>saved=x})},async(_,d)=>{
   assert.equal(d.currency,currency);assert.equal(d.amount,amount)
   return {...d,id:'order_test',status:'created'}
  },master,undefined,country,null,pin(book,currency,['portugal']))
  assert.equal(saved.amount,amount)
 }
})
