import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({serviceWorkers:'block'})
const site='https://refirely.com'
const api='https://commerce-live-api-795180907285.asia-south1.run.app'
await p.route('**/*',r=>[site,api].includes(new URL(r.request().url()).origin)&&r.request().method()==='GET'?r.continue():r.abort())
const paths=new Set()
p.on('response',r=>{const u=new URL(r.url());if(u.origin===site&&u.pathname.endsWith('.js'))paths.add(u.pathname)})
await p.goto(site+'/dossiers',{waitUntil:'domcontentloaded'})
await p.locator('.guide31 .price31').first().waitFor()
const list=await p.evaluate(async api=>{const res=await fetch(api+'/api/catalog',{credentials:'omit'});if(!res.ok)throw Error('catalog '+res.status);return (await res.json()).products.map(x=>x.prices.INR)},api)
console.log('Public prices',list.length,[...new Set(list)])
for(const file of paths){
 if(paths.size>600)throw Error('asset limit')
 if(!/^\/[\w./-]+\.js$/.test(file))continue
 const res=await fetch(site+file,{redirect:'error'})
 if(!res.ok||!res.headers.get('content-type')?.includes('javascript'))continue
 const src=await res.text()
 for(const m of src.matchAll(/["']((?:\.\/|\/assets\/|assets\/)?[\w.-]+\.js)["']/g)){
 const path=new URL(m[1].startsWith('assets/')?'/'+m[1]:m[1],site+file).pathname
 if(path.startsWith('/assets/'))paths.add(path)
 }
 const hits=['49900','99900','149900','249900','₹499','₹999','/api/bundles','/api/portugal-offer','Commerce Management','/api/operations','sourceMappingURL='].filter(s=>src.includes(s))
 if(hits.length)console.log('Asset',file,createHash('sha256').update(src).digest('hex').slice(0,16),hits.join('|'))
}
console.log('Inventory size',paths.size)
}finally{await browser.close()}
