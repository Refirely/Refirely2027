import assert from 'node:assert/strict'
import {funnel} from '../../src/utils/growth'
const events:unknown[][]=[]
const store=new Map()
let consent='no'
const location={origin:'https://refirely.com',pathname:'/dossier/spain'}
Object.assign(globalThis,{location,window:{location,localStorage:{getItem:()=>consent},gtag:(...args:unknown[])=>events.push(args)},sessionStorage:{getItem:(key:string)=>store.get(key),setItem:(key:string,value:string)=>store.set(key,value)}})
const order={id:'order_test',amount:49900,currency:'INR'}
funnel('purchase','spain',order)
funnel("sample_open","spain")
consent='yes'
funnel('purchase','spain')
funnel('purchase','spain',{...order,amount:0})
funnel('view_item','person@example.com')
assert.equal(events.length,0)
funnel('begin_checkout','spain',order)
funnel('purchase','spain',order)
funnel('purchase','spain',order)
assert.equal(events.length,2)
assert.equal((events[1][2] as {value:number}).value,499)
funnel('purchase','spain',{...order,id:'order_test2',amount:999,currency:'USD'})
assert.equal((events[2][2] as {value:number}).value,9.99)
for(const step of ["sample_open","sample_zoom","guide_click","checkout_closed","checkout_pending","checkout_failed","bundle_select"] as const) funnel(step,"spain")
assert.equal(events.length,10)
location.origin='https://example.org'
funnel('library_download','spain')
assert.equal(events.length,10)
console.log('PASS consent, origin, validation, currency, duplicate delivery')
