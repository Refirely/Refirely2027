import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const paths=new Set(process.env.OVERLAY ? JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.map(c=>c.path) : [])
const pending=new Set(paths)
const b=await chromium.launch({channel:'chrome'})
try{
 for(const width of [360,768,1366]){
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
