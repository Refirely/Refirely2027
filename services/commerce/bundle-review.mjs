import {indiaSingle} from './single-price.mjs'
// Pure review quotes only. No production route, gateway, grants or order writes.
import assert from 'node:assert/strict'
import {price} from './live-orders.mjs'
export const proposal={INR:[indiaSingle,99900,149900,249900],USD:[999,1999,2999,4999],EUR:[999,1999,2999,4999]}
export function reviewQuote(country,ids,catalog,owned=new Set()){
 assert(Array.isArray(ids))
 const tier=[1,3,5,10].indexOf(ids.length)
 assert(tier>=0&&new Set(ids).size===ids.length,'Choose distinct countries in an available quantity')
 const {currency}=price(country)
 const items=ids.map(id=>{
  const item=catalog.get(id)
  assert(item&&item.countryId===id&&item.onSale===true&&!owned.has(id),'Unavailable or already owned')
  assert(item.prices?.[currency]===proposal[currency][0],'Refresh prices before quoting')
  return {countryId:id,version:item.version}
 })
 const amount=proposal[currency][tier]
 return {previewOnly:true,currency,amount,savings:ids.length*proposal[currency][0]-amount,items}
}
