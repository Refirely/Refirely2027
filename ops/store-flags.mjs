import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({serviceWorkers:'block'})
 await p.route('**/*',r=>['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com'].includes(new URL(r.request().url()).hostname)&&r.request().method()==='GET'?r.continue():r.abort())
 p.on('response',async r=>{
  if(!r.url().endsWith('.js'))return
  try{const buf=await r.body(),s=buf.toString()
  for(const m of s.matchAll(/info31/g))console.log('MODULE',r.url(),createHash('sha256').update(buf).digest('hex'),s.slice(m.index-28,m.index+200))
  }catch{}
 })
 await p.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})
 await p.locator('.info31 h3').first().waitFor()
 console.log('Observed',await p.locator('.info31 h3').evaluateAll(a=>[a.length,a.filter(x=>x.querySelector('img')).length,a.filter(x=>/\p{Regional_Indicator}/u.test(x.innerText)).length]))
}finally{await b.close()}