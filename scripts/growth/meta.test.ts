import assert from 'node:assert/strict'
import {metaPurchase} from '../../src/utils/metaPurchase'
import {webcrypto} from 'node:crypto'
const location={origin:'https://refirely.com',pathname:'/dossier/thailand',search:''}
const data=new Map<string,string>(), calls:unknown[][]=[]
Object.assign(globalThis,{window:{location,fbq:(...args:unknown[])=>calls.push(args)},location,localStorage:{getItem:(k:string)=>data.get(k),setItem:(k:string,v:string)=>data.set(k,v)}})
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto})
const order={id:'order_localtest',amount:49900,currency:'INR'}
const send=(o=order)=>metaPurchase(o,'12345678910111')
for(const mode of ['no','yes','all']){data.set('refirely.measurement.v1',mode);await send()}
assert.equal(calls.length,0)
data.set('rf.meta.v1','yes')
await send({...order,amount:-1})
location.search='?code=sensitive';await send();location.search=''
assert.equal(calls.length,0)
await Promise.all([send(),send()])
await send()
assert.equal(calls.length,3)
assert.deepEqual(calls[2].slice(0,4),['trackSingle','12345678910111','Purchase',{value:499,currency:'INR'}])
assert(!JSON.stringify(calls).includes(order.id))
location.pathname='/dossiers'
await send({id:'order_bundle',amount:1999,currency:'USD'})
assert.deepEqual(calls[3][3],{value:19.99,currency:'USD'})
data.set('rf.meta.v1','no')
await send({id:'order_afterrevocation',amount:999,currency:'EUR'})
assert.equal(calls.length,4)
console.log('PASS consent, order validation, private URL, duplicate, individual and bundle values, revocation')
