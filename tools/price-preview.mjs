import {writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {initial} from './price-desk.mjs'
writeFileSync('index.html','<meta name="viewport" content="width=device-width"><style>body{margin:0}</style><div id="root"></div><script type="module" src="/demo.tsx"></script>')
writeFileSync('demo.tsx',`import React from 'react'
import {createRoot} from 'react-dom/client'
import {PriceDesk} from './PriceDesk'
createRoot(document.querySelector('#root')).render(<PriceDesk user={{getIdToken:async()=>'mock'}} origin={location.origin} destinations={[{countryId:'portugal',name:'Portugal'}]} refresh={()=>{}} promotions={()=>{}}/>)`)
const server=await createServer({configFile:false,server:{port:4178,host:'127.0.0.1'}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
for(const width of [1120,390]){
const p=await browser.newPage({viewport:{width,height:680}})
p.setDefaultTimeout(7000)
let sent
await p.route('**/api/operations/pricing',r=>{
 if(r.request().method()==='POST')sent=r.request().postDataJSON()
 return r.fulfill({json:sent?{base:sent.book,revision:1}:{current:{base:initial,revision:0},entries:[]}})
})
await p.goto('http://127.0.0.1:4178')
const click=s=>p.getByText(s,{exact:true}).click()
await p.getByText('Review prices').waitFor()
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
const b=(await p.screenshot({path:width+'.jpg',fullPage:true,type:'jpeg',quality:82})).toString('base64')
for(let i=0;i<b.length;i+=5000)console.log('SCREEN'+width+' '+b.slice(i,i+5000))
await click('$ USD');await click('€ EUR');await click('₹ INR')
await p.getByLabel('Selling price').fill('100')
assert(await p.getByText('Review prices').isDisabled())
await p.getByLabel('Selling price').fill('999')
await click('Country exceptions (0)');await p.getByRole('checkbox').check()
await p.getByPlaceholder('New price').fill('850');await click('Apply to draft')
await click('Review prices');assert(!sent);await click('Confirm prices')
await p.getByText('Price list saved.').waitFor()
assert.equal(sent.book.overrides.portugal.INR,85000)
console.log('Passed browser checks',width)
}
}finally{await browser.close();await server.close()}