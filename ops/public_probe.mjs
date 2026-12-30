import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const paths=new Set(process.env.OVERLAY ? JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.map(c=>c.path) : [])
const pending=new Set(paths)
const b=await chromium.launch({channel:'chrome'})
try{
 for(const width of [360,390,768,1366]){
 const p=await b.newPage({serviceWorkers:'block',viewport:{width,height:880}})
 p.setDefaultTimeout(18000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.name))
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com'].includes(u.hostname)||r.request().method()!=='GET')return r.abort()
  const file=u.pathname==='/'?'/index.html':u.pathname
  if(process.env.OVERLAY&&u.hostname==='refirely.com'&&paths.has(file)){
   pending.delete(file)
   return r.fulfill({path:process.env.OVERLAY+file})
  }
  return r.continue()
 })
 const home=await p.goto('https://refirely.com/',{waitUntil:'domcontentloaded'})
 assert(home.ok())
 await p.locator('h1:visible').first().waitFor()
 assert((await p.locator('h1:visible').first().innerText()).trim().length>5)
 // Portugal-only paid-search layout: exercise both navigation and the exact CSS overlay.
 await p.goto('https://refirely.com/dossier/portugal?utm_source=google&utm_medium=cpc&utm_campaign=portugal_master_india',{waitUntil:'domcontentloaded'})
 const ptOffer=p.locator('#portugal-offer')
 const ptLink=p.locator('nav[aria-label="Dossier navigation"] a[href="#portugal-offer"]')
 await ptOffer.waitFor()
 await ptLink.waitFor()
 assert.match(await ptLink.innerText(),/Portugal Master/)
 assert.match(await ptLink.innerText(),/109 pages/)
 assert.match(await ptLink.innerText(),/₹999/)
 const ptSample=ptOffer.locator('..').getByRole('button',{name:/free preview/i})
 const ptContents=ptOffer.locator('..').getByRole('button',{name:/free contents/i})
 await ptSample.waitFor()
 await ptContents.waitFor()
 const dismissCookies=p.getByRole('button',{name:'Decline',exact:true})
 if(await dismissCookies.isVisible())await dismissCookies.click()
 // Wait for asynchronous stylesheet and entrance animation to settle.
 // CSS min-block-size is exact; allow 0.01px for DOMRect floating-point rounding only.
 await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 await p.waitForFunction(()=>{
  const el=document.querySelector('nav[aria-label="Dossier navigation"] a[href="#portugal-offer"]')
  if(!el)return false
  const r=el.getBoundingClientRect()
  return parseFloat(getComputedStyle(el).minBlockSize)>=44&&r.height>=43.99&&r.y>=0&&r.bottom<innerHeight
 })
 const ptLinkRect=await ptLink.boundingBox(), ptSampleRect=await ptSample.boundingBox(), ptContentsRect=await ptContents.boundingBox()
 assert(ptLinkRect&&ptLinkRect.height>=43.99&&ptLinkRect.y>=0&&ptLinkRect.y+ptLinkRect.height<880,'Portugal offer link must be a visible 44px tap target')
 assert(await ptLink.evaluate(el=>parseFloat(getComputedStyle(el).minBlockSize)>=44))
 assert(ptSampleRect&&ptSampleRect.height>=44&&ptContentsRect&&ptContentsRect.height>=44)
 if(width===360||width===390)assert(Math.abs(ptSampleRect.y-ptContentsRect.y)<2,'Portugal sample controls should share mobile row')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Portugal width overflow')
 await ptLink.click()
 assert.equal(new URL(p.url()).hash,'#portugal-offer')
 console.log('Verified Portugal price link, sample controls and anchor at',width)
 for(const country of ['albania','brazil']){
  const response=await p.goto('https://refirely.com/dossier/'+country,{waitUntil:'domcontentloaded'})
  assert(response.ok())
  const panel=p.locator('#inside-guide')
  await panel.locator('h2').waitFor()
  const sample=panel.locator('.sheet32 img')
  await sample.scrollIntoViewIfNeeded()
  await sample.evaluate(image=>image.decode())
  assert((await sample.getAttribute('src')).includes('/sample-pages/'+country+'/'))
  await panel.locator('button.sheet32').click()
  await panel.locator('dialog img').evaluate(image=>image.decode())
  await p.keyboard.press('Escape')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 console.log('Verified home, Albania and Brazil previews and zoom at',width)
 await p.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})
 const title=p.locator('.info31 h3')
 await title.locator('img').first().waitFor()
 const count=await title.count()
 assert(count>=24)
 assert.equal(await title.locator('img').count(),count)
 await title.evaluateAll(rows=>rows.forEach(row=>row.querySelector('img').loading='eager'))
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('.info31 h3 img')).every(i=>i.complete))
 const bad=await title.evaluateAll(rows=>rows.filter(row=>{
  const im=row.querySelector('img')
  return !im?.naturalWidth||im.clientWidth===0||/\p{Regional_Indicator}/u.test(row.innerText)||!row.innerText.trim()
 }).map(row=>row.innerText))
 assert.deepEqual(bad,[])
 for(const [name,iso] of [['Portugal','pt'],['Thailand','th']])assert((await title.filter({hasText:name}).first().locator('img').getAttribute('src')).endsWith('/'+iso+'.png'))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 assert.deepEqual(errors,[])
 console.log('Verified',width,count,'flag images and names, no horizontal overflow')
 await p.close()
 }
 assert.deepEqual([...pending],[], 'Extend browser coverage for every changed file')
}finally{await b.close()}
