import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
const request=JSON.parse(readFileSync('ops/public-update/request.json','utf8'))
const activation=request.scope==='access-source'
const hero=request.review.startsWith('Country hero cleanup')
const swiss=hero || (activation && request.review.startsWith('Switzerland Explore'))
const browser=await chromium.launch(process.env.LOCAL_FIXTURES ? {executablePath:'/usr/bin/chromium'} : {channel:'chrome'})
try{
 for(const width of [320,390,768,1366]){
  const p=await browser.newPage({viewport:{width,height:860},serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.name))
  await p.route('**/*',r=>{
   const req=r.request(),u=new URL(req.url())
   if(req.method()!=='GET'||u.origin!=='https://refirely.com')return r.abort()
   if(activation&&!process.env.OVERLAY)return r.continue()
   if(activation&&req.resourceType()==='document')return r.fulfill({path:process.env.OVERLAY+(u.pathname==='/'||(swiss&&u.pathname==='/country/switzerland')?'/index':u.pathname)+'.html'})
   if(req.resourceType()==='document')return r.fulfill({path:'dist-country/index.html'})
   if(/^\/assets\/[\w.-]+$/.test(u.pathname)&&existsSync('dist-country'+u.pathname))return r.fulfill({path:'dist-country'+u.pathname})
   if(!process.env.LOCAL_FIXTURES && ['image','font'].includes(req.resourceType()))return r.continue()
   return r.abort()
  })
  p.setDefaultTimeout(12000)
  for(const path of (activation?['/dashboard','/','/explore','/dossier/portugal']:['/dashboard','/'])){
   await p.goto('https://refirely.com'+path,{waitUntil:'domcontentloaded'})
   if(path!=='/dashboard')await p.getByRole('button',{name:'Log In',exact:true}).first().click()
   const card=p.locator('.rf-access')
   await card.getByRole('button',{name:'Continue with Google'}).waitFor()
   await card.locator('img.rf-access-logo').evaluate(img=>img.decode())
   assert.equal(await p.locator('input[type=password]').count(),0)
   assert(!/Admin Dashboard/.test(await p.locator('body').innerText()))
   assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=width)
   const number=card.locator('input[type=tel]')
   await number.fill('123')
   await card.getByRole('button',{name:'Send OTP'}).click()
   await card.getByRole('alert').waitFor()
   await card.getByText('Recover an existing account',{exact:true}).click()
   await card.locator('a[href^="mailto:"]').waitFor()
   await card.getByRole('button',{name:'Back',exact:true}).click()
   await number.waitFor()
  }
  if(hero){
   await p.goto('https://refirely.com/country/switzerland',{waitUntil:'domcontentloaded'})
   const cost=p.getByRole('link',{name:'Budget',exact:true}).first()
   await cost.waitFor()
   assert.equal(await p.locator('nav[aria-label="Country topics"]').count(),0)
   for(const slug of ['visas','cost-of-living','healthcare','retirement','digital-nomad']){
    assert.equal(await p.locator('a[href="/country/switzerland/'+slug+'"]:visible').count(),1)
   }
   await cost.press('Enter')
   await p.locator('[data-country-topic="cost-of-living"]').first().waitFor({state:'attached'})
   await p.goBack()
   await p.waitForURL('https://refirely.com/country/switzerland')
  }
  if(swiss && width===1366){
   await p.goto('https://refirely.com/country/switzerland',{waitUntil:'domcontentloaded'})
   const tab=async name=>p.getByRole('button',{name,exact:true}).first().press('Enter')
   await tab('Emergency Help')
   await p.locator('a[href="tel:145"]').first().waitFor()
   for(const n of ['117','144','118','112','145']) assert(await p.locator('a[href="tel:'+n+'"]').count()>0)
   await p.getByRole('link',{name:'Budget',exact:true}).first().press('Enter')
   await p.getByText(/40,650/).first().waitFor()
   await tab('Couple (2 Adults)')
   await p.getByText(/59,782/).first().waitFor()
   await tab('Food & Dining')
   await p.locator('[data-food-filter="Fondue"]').first().waitFor()
   assert.equal(await p.locator('a[href*="Menukarte"]:visible').count(),10)
   console.log('Swiss emergency lines, household totals and menu passed')
  }
  assert.deepEqual(errors,[])
  await p.close()
  console.log('Account access and recovery passed',width)
 }
}finally{await browser.close()}
