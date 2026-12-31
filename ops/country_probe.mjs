import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const plan=read('src/data/irelandPlan.json')
const origin='https://refirely.com'
const api='https://commerce-live-api-795180907285.asia-south1.run.app'
const local=process.env.LOCAL_FIXTURES
const preview=process.env.OVERLAY
const manifest=read('ops/public-update/request.json')
const shared=manifest.scope==='shared-review'
const entries=new Set(['/country/ireland','/compare','/fire-calculator','/explore'])
const failures=[]
const catalog=local?read(local+'/newcatalog'):await (await fetch(api+'/api/catalog',{headers:{Origin:origin}})).json()
const ireland=catalog.products.find(x=>x.countryId==='ireland')
assert.equal(ireland.pages,106)
assert.deepEqual(ireland.prices,{INR:99900,USD:999,EUR:999})
const b=await chromium.launch(local?{executablePath:'/usr/bin/chromium'}:{channel:'chrome'})
try{
 for(const width of [390,768,1366]){
  const p=await b.newPage({viewport:{width,height:880},serviceWorkers:'block',reducedMotion:'reduce'})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.name))
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),path=u.pathname
   if(r.request().method()!=='GET')return r.abort()
   if(u.origin===api && ['/api/catalog','/api/countries','/health'].includes(path)){
    if(local)return r.fulfill({json:path==='/health'?{checkout:true}:path==='/api/catalog'?catalog:read(local+'/now-api'),headers:{'Access-Control-Allow-Origin':origin}})
    return r.continue()
   }
   if(u.origin!==origin)return r.abort()
   if((local||shared)&&r.request().resourceType()==='document')return r.fulfill({path:'dist-country/index.html'})
   if((local||shared)&&path.startsWith('/assets/')&&existsSync('dist-country'+path))return r.fulfill({path:'dist-country'+path})
   if(preview && r.request().resourceType()==='document' && !entries.has(path)){
    // Also exercise unrelated pages with the candidate app, as after in-app navigation.
    return r.fulfill({path:preview+'/explore.html'})
   }
   if(preview){
    const file=preview+path+(r.request().resourceType()==='document'?'.html':'')
    if(existsSync(file))return r.fulfill({path:file})
   }
   return local?r.abort():r.continue()
  })
  const go=async path=>{
    await p.goto(origin+path,{waitUntil:'domcontentloaded'})
    if(!local && !shared && entries.has(path)){
      const entry=await p.locator('script[type=module][src^="/assets/index-"]').getAttribute('src')
      assert(Object.hasOwn(manifest.buildHashes,entry),'Stale route '+path)
    }
  }
  const button=name=>p.getByRole('button',{name,exact:true}).first()
  if(shared){
    await go('/')
    if(width===1366){
      await p.locator('a[href="/explore"]').first().click()
      await p.waitForURL(origin+'/explore')
      await p.getByPlaceholder(/Search country, climate/).fill('Ireland')
      await p.getByText('Ireland',{exact:true}).first().waitFor({state:'attached'})
    }
  }
  await go('/country/ireland')
  await button('Emergency Help').waitFor()
  assert.equal(Object.keys(plan.tabs).length,14)
  for(const [key,tab] of Object.entries(plan.tabs)){
    await button(tab.label).press('Enter')
    const el=p.locator('[data-ie="'+key+'"]')
    await el.waitFor()
    const body=await el.innerText()
    for(const [,summary] of tab.pages)assert(body.includes(summary),tab.label)
    if(key==='emergency')assert.deepEqual(await el.locator('a[href^="tel:"]').evaluateAll(as=>as.map(a=>a.getAttribute('href')).sort()),['tel:112','tel:999'])
    if(key==='cost'){
      await p.getByText('$40,800 / yr',{exact:false}).first().waitFor()
      await button('Couple (2 Adults)').click()
      await p.getByText('$54,000 / yr',{exact:false}).first().waitFor()
    }
    if(key==='customised'){
      const inputs=el.locator('input[type=number]')
      await inputs.nth(0).fill('2600')
      await inputs.nth(1).fill('1000')
      await inputs.nth(2).fill('3.5')
      assert((await el.innerText()).includes('548,571'))
      await el.getByRole('button',{name:'Reset'}).click()
      assert((await el.innerText()).includes('510,000'))
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tab.label)
  }
  console.log(width,'Ireland summaries, emergency, budgets and calculator passed')
  await go('/compare')
  await p.locator('select').filter({has:p.locator('option[value=ireland]')}).first().selectOption('ireland')
  for(const s of ['$3,400','$4,500','112 or 999','Stamp 0','4 months'])await p.getByText(s,{exact:false}).first().waitFor({state:'attached'})
  await go('/fire-calculator')
  await p.getByRole('button',{name:/Portugal/}).first().click()
  await p.getByPlaceholder('Search 209 global havens...').fill('Ireland')
  await p.getByRole('button',{name:/Ireland/}).first().click()
  await p.waitForFunction(()=>[...document.querySelectorAll('input')].some(i=>i.value==='4500'))
  console.log(width,'Ireland comparison and FIRE passed')
  await go('/explore')
  const search=p.locator('input[placeholder*="earch" i]').first()
  for(const q of ['Dublin','zzzxxyy','Ireland']){
    await search.fill(q)
    if(q==='Ireland')await p.getByText('Ireland',{exact:true}).first().waitFor({state:'attached'})
    assert(await search.isVisible())
  }
  await go('/country/slovenia/visas')
  await p.locator('[data-country-topic="visas"]').waitFor()
  assert.equal(await p.locator('nav[aria-label="Country topics"] a').count(),5)
  await go('/dossiers')
  const offer=p.locator('.bundle31')
  await offer.waitFor()
  const [one,three]=catalog.indiaRates
  const label=await offer.innerText()
  if(!label.replaceAll(',','').includes('₹'+three/100)||!label.replaceAll(',','').includes('₹'+(3*one-three)/100))
    failures.push([width,'Bundle price or savings differ from catalogue',label.slice(0,85)])
  await offer.locator('button').click()
  const field=p.locator('fieldset').first()
  await field.locator('select').first().waitFor()
  for(const [label,sign,values] of [['🇺🇸 United States','US$',[19.99,29.99,49.99]],['🇮🇪 Ireland','€',[19.99,29.99,49.99]],['🇮🇳 India','₹',catalog.indiaRates.slice(1).map(n=>n/100)]]){
    await field.locator('select').first().selectOption({label})
    const text=(await field.innerText()).replaceAll(',','')
    for(const [i,n] of [3,5,10].entries())assert(text.includes(n+' guides · '+sign+values[i]))
  }
  if(shared){
    for(const id of ['ireland','albania','portugal','singapore','chile','paraguay','slovenia']){
      await go('/dossier/'+id)
      const panel=p.locator('#inside-guide')
      await panel.locator('h2').waitFor()
      const product=catalog.products.find(x=>x.countryId===id)
      assert((await panel.innerText()).includes((id==='portugal'?109:product.pages)+' pages'))
      if(!local){
        const img=panel.locator('.sheet32 img')
        await img.scrollIntoViewIfNeeded()
        await img.evaluate(i=>i.decode())
      }
    }
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
 assert.deepEqual(failures,[])
}finally{await b.close()}
