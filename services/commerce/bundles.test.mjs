import {test} from 'node:test'
import assert from 'node:assert/strict'
import {claim,openBundle,prepareBundle,project} from './bundles.mjs'
import {reconcile,total} from './live-orders.mjs'
import {message} from './transactional.mjs'
import {blocked} from './launch.mjs'
import {readFileSync} from 'node:fs'
const draft={pages:44,version:'v1.0',regular:{INR:249900,EUR:3499,USD:3499},sha256:'1'.repeat(64),previewSha256:'2'.repeat(64),contentsSha256:'3'.repeat(64),reviewed:'2025-01-01',rightsApproved:true}
function fixture(){
 const refs=new Map();
 function doc(key){
   if(!refs.has(key))refs.set(key,{id:key.split('/').pop(),get(){return {data:()=>this.row}},
     collection:id=>collection(key+'/'+id),create(row){assert(!this.row);this.row=row}});
   return refs.get(key);
 }
 function collection(k){return {doc:id=>doc(k+'/'+id)}}
 const db={collection,runTransaction:fn=>fn({get:d=>d.get(),create:(d,r)=>d.create(r),
   set:(d,r,o)=>d.row=o?.merge?{...d.row,...r}:r,update:(d,r)=>Object.assign(d.row,r)})};
 const orders={...collection("orders"),where:()=>({get:()=>({docs:[...refs.values()].filter(d=>d.id.startsWith("order_")).map(d=>({id:d.id,data:()=>d.row}))})})}
 return {db,orders,products:collection('commerceProducts')}
}
test('reserve, resume, capture, download selection, receipt and refund',async()=>{
 const {orders,db,products}=fixture()
 const ids=['portugal','spain','thailand']
 const catalog=process.env.QA_CATALOG?JSON.parse(readFileSync(process.env.QA_CATALOG)):null
 for(const id of ids.slice(1)){
  const published=catalog?.find(x=>x.countryId===id)??{...draft,name:id,countryId:id,prices:{INR:49900,USD:999,EUR:999}}
  products.doc(id).create({revision:1,published})
 }
 const basket=await prepareBundle({ids,billingCountry:'IN',products})
 let gateway,charges=0,refund=0
 const api=async(path,body)=>{
  if(body){
   charges++
   return gateway={...body,id:'order_fixture',status:'created',amount_paid:0,attempts:0}
  }
  if(path.endsWith('/refunds'))return {items:[]}
  if(path.startsWith('payments/'))return {order_id:gateway.id,id:'pay_mock',status:'captured',captured:true,amount:99900,amount_refunded:refund,currency:'INR'}
  return gateway
 }
 const user={uid:'fake',email_verified:true,email:'buyer@example.org'}
 const opts={api,db,user,products,orders,draft:basket,pdf:async x=>assert(x.editionId),key:'rzp_test_fixture'}
 const q=await openBundle(opts)
 assert.equal(q.amount,99900)
 assert.equal((await openBundle(opts)).id,q.id)
 assert.equal(charges,1)
 const row=orders.doc(q.id).row
 assert.equal(total(row),'₹999')
 assert.equal(project(row,'greece'),null)
 for(const id of ids)assert(project(row,id).editionId.startsWith(id+'/'))
 gateway.status='paid';gateway.amount_paid=99900
 assert.equal(await reconcile(q.id,row,'pay_mock',api),'Ready')
 assert(await db.runTransaction(tx=>claim(tx,db,row,q.id)))
 assert.equal(await db.runTransaction(tx=>claim(tx,db,row,'order_other')),false)
 row.state='Ready'
 assert(blocked(row,undefined))
 assert(blocked(row,{countryId:'thailand'}))
 assert.equal(await openBundle(opts),null)
 const {raw}=message({bundle:ids,to:user.email,order:q.id,charge:total(row),version:'v1.0',pages:300})
 assert(raw.length>1000)
 refund=100
 assert.equal(await reconcile(q.id,row,'pay_mock',api),'Under review')
 refund=99900
 assert.equal(await reconcile(q.id,row,'pay_mock',api),'Refunded')
})

import {active} from './price-desk.mjs'
test('approved bundle amounts reach the mock gateway and library order unchanged',async()=>{
 for(const [billingCountry,currency,amounts] of [['IN','INR',[199900,299900,499900]],['US','USD',[1999,2999,4999]],['FR','EUR',[1999,2999,4999]]]){
  for(const [i,n] of [3,5,10].entries()){
   const {orders,db,products}=fixture()
   const ids=['portugal','spain','thailand','greece','france','italy','malaysia','colombia','mexico','panama'].slice(0,n)
   for(const countryId of ids.slice(1))products.doc(countryId).create({revision:1,published:{...draft,countryId,name:countryId,prices:{INR:49900,USD:999,EUR:999}}})
   const basket=await prepareBundle({ids,billingCountry,products,book:active()})
   const api=async(_,body)=>{
    assert.equal(body.amount,amounts[i]);assert.equal(body.currency,currency)
    return {...body,id:'order_fixture',status:'created',amount_paid:0,attempts:0}
   }
   const q=await openBundle({db,products,orders,api,draft:basket,user:{uid:'fixture',email_verified:true,email:'buyer@example.org'},pdf:async x=>assert(x.editionId),key:'rzp_test_fixture'})
   assert.equal(q.amount,amounts[i]);assert.equal(orders.doc(q.id).row.amount,q.amount)
   assert.equal(orders.doc(q.id).row.bundle.length,n)
  }
 }
})
