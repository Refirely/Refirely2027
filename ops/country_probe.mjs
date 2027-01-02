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
const shared=['shared-review','access-review','access-source'].includes(manifest.scope)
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
   if(shared && path==='/guides/retiring-abroad-on-a-pension' && r.request().resourceType()==='document'){
     const shell=readFileSync('dist-country/index.html','utf8')
     const fields=[2000,800,150,550].map(value=>`<input type="number" value="${value}">`).join('')
     const fixture=`<main class="rf-study" data-guide-route="${path}"><details open>${fields}<output>Monthly balance 500</output></details></main>`
     return r.fulfill({contentType:'text/html',body:shell.replace('<div id="root">','<div id="root">'+fixture)})
   }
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
    await go('/guides/retiring-abroad-on-a-pension')
    await p.waitForFunction(()=>window.__REFIRELY_MOUNTED__ && document.querySelector('footer'))
    const worksheet=p.locator('main.rf-study')
    await worksheet.locator('input').first().fill('2200')
    assert.equal(await worksheet.locator('output').innerText(),'Monthly balance 700.00')
    await worksheet.locator('input').first().fill('-1')
    assert.equal(await worksheet.locator('output').innerText(),'Enter four non-negative amounts.')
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
  if(shared)await p.locator('nav[aria-label="Related planning tools"] a[href="/dossier/ireland"]').waitFor()
  assert.equal(Object.keys(plan.tabs).length,14)
  for(const [key,tab] of Object.entries(plan.tabs)){
    await button(tab.label).press('Enter')
    const el=p.locator('[data-ie="'+key+'"]')
    await el.waitFor()
    const body=await el.innerText()
    for(const [,summary] of tab.pages)assert(body.includes(summary),tab.label)
    if(key==='emergency')assert.deepEqual(await el.locator('a[href^="tel:"]').evaluateAll(as=>as.map(a=>a.getAttribute('href')).sort()),['tel:112','tel:999'])
    if(key==='overview'){
      assert.equal(await el.locator('.ie-fit').count(),2)
      assert.equal(await el.locator('.ie-metrics strong').count(),4)
    }
    if(key==='housing'||key==='food'||key==='community'){
      assert.equal(await el.locator('.ie-row').count(),key==='food'?4:3)
    }
    if(key==='cost'){
      const ring=el.locator('.ie-ring')
      assert.match(await ring.innerText(),/3,400/)
      assert(await ring.evaluate(node=>getComputedStyle(node).backgroundImage.includes('conic-gradient')))
      await el.getByRole('button',{name:'Couple',exact:true}).press('Enter')
      assert.match(await ring.innerText(),/4,500/)
      assert.match(await el.locator('.ie-total').innerText(),/1,350,000/)
      await el.getByRole('button',{name:'Solo',exact:true}).press('Enter')
      assert.match(await el.locator('.ie-total').innerText(),/1,020,000/)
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
  // Catch double-counted reserves even if headline budgets pass.
  for(const [kind,key] of [['Single','single'],['Couple','couple']]){
    const base=plan.model[key].reduce((a,b)=>a+b,0)
    const monthly=base+plan.periodic.reduce((a,b)=>a+b,0)/12
    assert.equal(monthly,plan.baseline[key])
    for(const [label,amount] of [[kind+' Monthly Budget (Core)',base],['Fully Loaded '+kind+' Budget',monthly],['4.0% SWR FIRE ('+kind+', Loaded)',monthly*300]]){
      const row=p.locator('tr').filter({hasText:label}).first()
      const value=await row.locator('td').nth(1).innerText()
      assert.equal(value.match(/[$][0-9,]+/)?.[0],'$'+amount.toLocaleString('en-US'),label)
    }
  }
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
  assert.equal(await p.locator('nav[aria-label="Country topics"]').count(),0)
  const topicsNav=p.locator('a[href="/country/slovenia/healthcare"]').first()
  // A full reload would detach the original Healthcare control.
  const originalNav=await topicsNav.elementHandle()
  for(const topic of ['healthcare','retirement','digital-nomad','cost-of-living','visas']){
    if(topic==='retirement')await button('Overview').click()
    await p.locator('a[href="/country/slovenia/'+topic+'"]').first().click()
    await p.locator('[data-country-topic="'+topic+'"]').waitFor()
    await p.waitForFunction(url=>location.href===url && document.querySelector('#canonical-link')?.href===url,origin+'/country/slovenia/'+topic)
    assert(await originalNav.evaluate(el=>el.isConnected))
  }
  await button('Housing & Rental').click()
  await p.waitForURL(origin+'/country/slovenia')
  await p.goBack()
  await p.locator('[data-country-topic="visas"]').waitFor()
  await p.goForward()
  await p.waitForURL(origin+'/country/slovenia')
  assert(await originalNav.evaluate(el=>el.isConnected))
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
