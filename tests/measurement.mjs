import {build} from 'esbuild'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const {outputFiles:[{text}]}=await build({stdin:{contents:"export {trackPageView} from './src/utils/analytics';export {funnel} from './src/utils/growth';export {updateConsent} from './src/utils/measurement'",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'app',define:{'import.meta.env':'{}'}})
for(const choice of [null,'no','yes','all']){
 const localStorage={getItem:k=>k==='refirely.measurement.v1'?choice:null}
 const location=new URL('https://refirely.com/dossier/thailand?utm_campaign=planning&gclid=sample&email=private#token')
 const scripts=[],store=new Map()
 const context={window:{localStorage,location},location,localStorage,URL,URLSearchParams,document:{title:'Thailand',head:{appendChild:s=>scripts.push(s)},createElement:()=>({}),querySelector:()=>null},sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}}
 vm.runInNewContext(text,context)
 const {trackPageView,funnel,updateConsent}=context.app
 for(let i=0;i<2;i++)trackPageView('dossier-pdf',{id:'thailand'})
 const events=context.window.dataLayer
 assert.equal(events[0][1],'default')
 assert.deepEqual(Object.values(events[0][2]),Array(4).fill('denied'))
 for(const [id,sku,amount] of [['order_test1','thailand',99900],['order_test2','three-guide-bundle',199900]]){
  for(let n=0;n<2;n++)funnel('purchase',sku,{id,currency:'INR',amount})
 }
 funnel('purchase','thailand',{id:'invalid',currency:'INR',amount:0})
 if(!choice||choice==='no'){assert.equal(events.length,1);assert.equal(scripts.length,0);continue}
 assert.equal(events[1][1],'update')
 assert.equal(events[1][2].ad_user_data,choice==='all'?'granted':'denied')
 assert.equal(events.filter(e=>e[1]==='page_view').length,1)
 const paid=events.filter(e=>e[1]==='purchase').map(e=>e[2])
 assert.equal(paid.length,2)
 for(const [i,e] of paid.entries()){
  assert.equal(e.transaction_id,'order_test'+(i+1))
  assert.equal(e.value,[999,1999][i])
  assert.equal(e.currency,'INR')
  assert.equal(e.send_to,'G-BF5ZNE0F65')
  assert.equal(e.items[0].price,e.value)
  assert.equal(e.page_location.includes('gclid='),choice==='all')
  assert(e.page_location.includes('utm_campaign=planning'))
  assert(!/private|token/.test(e.page_location))
 }
 for(const path of ['/country/thailand','/country/thailand/visas','/country/thailand/visas','/country/thailand/healthcare','/country/thailand']){
   location.pathname=path
   trackPageView('country-detail',{id:'thailand'})
 }
 assert.deepEqual(Array.from(events).filter(e=>e[1]==='page_view').slice(1).map(e=>e[2].page_path),['/country/thailand','/country/thailand/visas','/country/thailand/healthcare','/country/thailand'])
 updateConsent('no')
 assert.deepEqual(Object.values(events.at(-1)[2]),Array(4).fill('denied'))
}
console.log('Consent, attribution and purchase payloads passed')
