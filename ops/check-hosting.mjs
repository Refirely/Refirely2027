import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({serviceWorkers:'block'})
const assets=new Map(),tasks=[]
await p.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(!['GET','OPTIONS'].includes(r.request().method())||!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app'].includes(u.hostname))return r.abort()
 return r.continue()
})
p.on('response',response=>{
 const u=new URL(response.url())
 if(u.hostname!=='refirely.com'||!u.pathname.endsWith('.js')||assets.has(u.pathname))return
 tasks.push(response.text().then(text=>assets.set(u.pathname,text)).catch(()=>{}))
})
try{
 for(const path of ['/dossier/albania','/dossier/brazil','/dossiers','/dashboard']){
  await p.goto('https://refirely.com'+path,{waitUntil:'domcontentloaded'})
  await p.waitForTimeout(2500)
  if(path==='/dossiers')await p.locator('.bundle31 button').first().click({timeout:10000})
 }
 await Promise.all(tasks)
 console.log('JS resources',assets.size)
 for(const [name,t] of assets){
   const tag=['Inside the ','inside32','/sample-pages/', 'brazil.webp','/dossier-covers/brazil','launch50','Verified admin access required','worksheet','Build your collection'].filter(k=>t.includes(k))
   if(!tag.length)continue
   console.log(name,createHash('sha256').update(t).digest('hex'),tag.join('|'))
   for(const key of ['brazil:{version:', '"brazil":{"version":', '../assets/dossier-covers/brazil.webp','../assets/card-small/brazil.webp']){
     const i=t.indexOf(key)
     if(i>=0)console.log('public metadata',t.slice(i,i+108),t.split(key).length-1)
   }
   const m=await fetch('https://refirely.com'+name+'.map')
   if(m.ok&&m.headers.get('content-type')?.includes('json')){
     const d=await m.json()
     console.log('map sources',d.sourcesContent?.length||0)
   }
 }
}finally{await b.close()}
