import {pin} from './price-desk.mjs'
import assert from 'node:assert/strict'
import {randomUUID,createHash} from 'node:crypto'
import {master,blocked,reservation,reusable} from './launch.mjs'
import {edition} from './live-catalog.mjs'
import {release} from './releases.mjs'
import {price} from './live-orders.mjs'
import {proposal} from './bundle-review.mjs'

export function countries(row){
 return row.bundle?.map(x=>x.countryId)??[row.product?.countryId??'portugal']
}
export function bundlePrice(items,country){
 const tier=[1,3,5,10].indexOf(items.length)
 assert(tier>0 && new Set(items.map(i=>i.countryId)).size===items.length)
 const {currency}=price(country)
 for(const x of items){
  assert(x.countryId===(x.product?.countryId??'portugal'))
  const p=edition(x.editionId,false,x.product?{[x.editionId]:x.product}:undefined)
  assert(p.prices[currency]===proposal[currency][0] || (currency==='INR' && p.prices.INR===49900))
 }
 return {currency,amount:proposal[currency][tier]}
}
export function project(row,key){
 if(!row.bundle)return key?null:row
 const x=row.bundle.find(i=>i.countryId===key)
 return x?{...row,editionId:x.editionId,product:x.product??null}:null
}
export async function claim(tx,db,row,id){
 const locks=(row.bundle??[row]).map(x=>reservation(db,row.uid,x.product))
 for(const ref of locks){
  const paid=(await tx.get(ref)).data()?.paidOrder
  if(paid&&paid!==id)return false
 }
 for(const ref of locks)tx.set(ref,{paidOrder:id},{merge:true})
 return true
}
export async function prepareBundle({ids,billingCountry,products,book}){
 assert(Array.isArray(ids)&&[3,5,10].includes(ids.length)&&ids.every(k=>typeof k==='string'&&/^[a-z][a-z0-9-]{1,55}$/.test(k))&&new Set(ids).size===ids.length)
 const bundle=await Promise.all([...ids].sort().map(async countryId=>{
  if(countryId==='portugal')return {countryId,editionId:master}
  const record=(await products.doc(countryId).get()).data()
  assert(record?.published?.countryId===countryId&&Number.isInteger(record.revision))
  const {id,item}=release(record.published)
  return {countryId,editionId:id,product:item,revision:record.revision}
 }))
 const snapshot=book?pin(book,price(billingCountry).currency,ids):null
 const q=snapshot?{amount:snapshot.amount,currency:snapshot.currency,snapshot}:bundlePrice(bundle,billingCountry)
 const editionId='bundle/'+createHash('sha256').update(JSON.stringify([bundle.map(i=>[i.editionId,i.revision]),snapshot])).digest('hex')
 return {bundle,editionId,billingCountry,...q,sku:'bundle-'+bundle.length}
}
export async function openBundle({draft,user,orders,products,db,api,pdf,key}){
 assert(user.uid&&user.email_verified&&/^[\w.+-]+@[\w.-]+$/.test(user.email))
 const {amount,currency,bundle,billingCountry,editionId,sku}=draft
 const refs=bundle.map(x=>reservation(db,user.uid,x.product))
 const token=randomUUID()
 const current=async tx=>{
  for(const x of bundle)if(x.product&&(await tx.get(products.doc(x.countryId))).data()?.revision!==x.revision)return false
  return true
 }
 const locked=await db.runTransaction(async tx=>{
  for(const ref of refs){
   const r=(await tx.get(ref)).data()
   if(r?.paidOrder||r?.until>Date.now())return false
  }
  if(!await current(tx))return false
  for(const ref of refs)tx.set(ref,{uid:user.uid,token,until:Date.now()+180000},{merge:true})
  return true
 })
 if(!locked)return null
 try{
  let id, count=0
  const docs=(await orders.where('uid','==',user.uid).get()).docs
  for(const doc of docs){
   const row=doc.data()
   if(bundle.some(x=>blocked(row,x.product)))return null
   if(!row.bundle||!['Pending','Failed'].includes(row.state))continue
   if(Date.now()-row.created<86400000)count++
   if(row.editionId===editionId&&row.billingCountry===billingCountry&&row.amount===amount&&row.currency===currency&&Date.now()-row.created<86400000){
    if(!await reusable(doc.id,row,await api('orders/'+doc.id),api))return null
    id=doc.id
   }
  }
  if(!id&&count>=6)return null
  for(const x of bundle)await pdf(x)
  if(!id){
   const receipt=randomUUID()
   const o=await api('orders',{receipt,amount,currency,notes:{sku}})
   assert(/^order_[a-zA-Z0-9]+$/.test(o.id)&&o.receipt===receipt&&o.status==='created'&&o.amount===amount&&o.currency===currency)
   id=o.id
   await orders.doc(id).create({...draft,receipt,uid:user.uid,email:user.email,created:Date.now(),state:'Pending',downloads:0,mail:'waiting'})
  }
  return await db.runTransaction(async tx=>{
   for(const ref of refs){
    const r=(await tx.get(ref)).data()
    if(r?.token!==token||r.paidOrder||r.until<=Date.now())return null
   }
   if(!await current(tx))return null
   return {id,key,amount,currency,sdk:'https://checkout.razorpay.com/v1/checkout.js'}
  })
 }finally{
  await db.runTransaction(async tx=>{
   const mine=[]
   for(const ref of refs)if((await tx.get(ref)).data()?.token===token)mine.push(ref)
   for(const ref of mine)tx.update(ref,{token:null,until:0})
  })
 }
}
