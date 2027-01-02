import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
// Dedicated image-only release validation. The public update script also verifies
// exact byte hashes before and after publication; this checks rendered use.
async function verifyCoverRollout(browser,pendingPaths){
 const spec=JSON.parse(readFileSync('ops/public-update/request.json','utf8'));
 const imageChanges=spec.changes.filter(c=>c.before!==null&&/\.(?:webp|jpg|png|avif)$/.test(c.path));
 if(!imageChanges.length)return;
 const manifest=JSON.parse(readFileSync('ops/public-update/cover-render-manifest.json','utf8'));
 const expected=new Map(imageChanges.map(x=>[x.path,x.after]));
 assert.deepEqual(new Set(manifest.map(x=>x.path)),new Set(expected.keys()),'Exact cover-only path inventory mismatch');
 assert.equal(new Set(manifest.map(x=>x.name)).size,20);
 const changedPaths=new Set(expected.keys());
 const targetNames=[...new Set(manifest.map(x=>x.name))];
 const routeChecks=new Map();
 const storeChecks=new Map();
 for(const asset of manifest){
  if(asset.roles.includes('store')){assert(!storeChecks.has(asset.name));storeChecks.set(asset.name,asset)}
  if(asset.roles.includes('hero')){
   const route=asset.pages.find(x=>x.startsWith('/dossier/'));
   assert(route&&route==='/dossier/'+asset.slug);
   const list=routeChecks.get(route)??[];list.push({role:'hero',asset});routeChecks.set(route,list);
  }
  if(asset.roles.includes('related')){
   const route=asset.pages.find(x=>x.startsWith('/dossier/')&&x!=='/dossier/'+asset.slug);
   assert(route,'Related card route must exist');
   const list=routeChecks.get(route)??[];list.push({role:'related',asset});routeChecks.set(route,list);
  }
 }
 assert.equal(storeChecks.size,20);
 const actualPath=(url)=>new URL(url,'https://refirely.com').pathname;
 const sha256=data=>createHash('sha256').update(data).digest('hex');
 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:880},serviceWorkers:'block'});
  const used=new Set();
  await context.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com'].includes(u.hostname)||r.request().method()!=='GET')return r.abort();
   if(u.hostname==='refirely.com'&&changedPaths.has(u.pathname)){
    if(process.env.OVERLAY){
     const file=readFileSync(process.env.OVERLAY+u.pathname);
     assert.equal(sha256(file),expected.get(u.pathname),'Overlay bytes differ');
     pendingPaths.delete(u.pathname);
     return r.fulfill({body:file,contentType:'image/webp'});
    }
   }
   return r.continue();
  });
  const page=await context.newPage();
  page.setDefaultTimeout(20000);
  async function checkAsset(locator,asset){
   await locator.waitFor({state:'visible'});
   await locator.evaluate(async image=>{image.loading='eager'; await image.decode();});
   const info=await locator.evaluate(i=>({src:i.currentSrc,w:i.naturalWidth,h:i.naturalHeight,clientWidth:i.clientWidth,clientHeight:i.clientHeight}));
   assert.equal(actualPath(info.src),asset.path,asset.name+' wrong image');
   assert.equal(info.w,asset.newWidth,asset.name+' image width');
   assert.equal(info.h,asset.newHeight,asset.name+' image height');
   assert(info.clientWidth>0&&info.clientHeight>0,asset.name+' image invisible');
   used.add(asset.path);
  }
  try{
   assert((await page.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})).ok());
   await page.locator('main article h3').first().waitFor();
   const show=page.getByRole('button',{name:/Show All 41/});
   if(await show.isVisible())await show.click();
   await page.waitForFunction(()=>document.querySelectorAll('main article h3').length===41);
   for(const [name,asset] of storeChecks){
    const card=page.locator('main article').filter({has:page.getByRole('heading',{name,exact:true,level:3})});
    assert.equal(await card.count(),1);
    const img=card.locator('img[src^="/assets/"], img[src^="https://refirely.com/assets/"]').first();
    await checkAsset(img,asset);
    assert.equal(await card.locator('h3 img').count(),1,'Country flag missing');
    assert.equal(await card.locator('a[href="/dossier/'+asset.slug+'"]').count()>0,true);
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Store horizontal overflow');
  }finally{await page.close()}
  const tasks=[...routeChecks.entries()];let cursor=0;
  const errors=[];
  const runWorker=async()=>{
   const p=await context.newPage();p.setDefaultTimeout(20000);
   p.on('pageerror',e=>errors.push(String(e.message)));
   try{
    for(;;){
     const item=tasks[cursor++];if(!item)break;
     const [route,checks]=item;
     assert((await p.goto('https://refirely.com'+route,{waitUntil:'domcontentloaded'})).ok());
     await p.locator('h1:visible').first().waitFor();
     for(const {role,asset} of checks){
      const locator=role==='hero'?p.locator('main img[alt$="Dossier Cover"]').first():
       p.locator('main img[alt*="Dossier illustration"]').filter({hasText:''}).locator('xpath=self::*[contains(@src,"'+asset.path+'")]').first();
      // An image is read via deployed DOM and decoded, not just an asset HTTP request.
      await checkAsset(locator,asset);
      if(role==='hero'){
       const actualTitle=await p.locator('h1:visible').first().innerText();
       if(asset.slug==='turkey')assert.match(actualTitle,/^Turkey \(Turkiye\) Retirement & Relocation Dossier$/i);
       else assert(actualTitle.toLocaleLowerCase().includes(asset.name.toLocaleLowerCase()),asset.name+' wrong title: '+actualTitle);
       assert(await p.getByRole('button',{name:/free preview/i}).first().isVisible(),'Free preview missing '+asset.name);
       assert(await p.getByRole('button',{name:/free contents/i}).first().isVisible(),'Free contents missing '+asset.name);
      }
     }
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Detail overflow '+route+' at '+width);
    }
   }finally{await p.close()}
  };
  await Promise.all(Array.from({length:4},runWorker));
  assert.deepEqual(errors,[]);
  assert.deepEqual(used,changedPaths,'Every cover variant must be rendered at '+width);
  console.log('Cover overlay rendered',JSON.stringify({width,store:storeChecks.size,hero:targetNames.length,uniqueAssets:used.size,detailRoutes:routeChecks.size,noOverflow:true,flagsRetained:true,samplesRetained:true}));
  await context.close();
 }
}

const artPaths=JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.map(c=>c.path).sort()
const chileArt=JSON.stringify(artPaths)===JSON.stringify(['/assets/chile-card-v1.webp','/assets/chile-hero-v1.webp'])
const ieGallery=artPaths.includes("/sample-pages/ireland/1.webp")
const siGallery=ieGallery||artPaths.includes("/sample-pages/slovenia/1.webp")
const sgGallery=siGallery||artPaths.includes("/sample-pages/singapore/1.webp")
const chileGallery=sgGallery||chileArt||JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.some(c=>c.path==='/sample-pages/chile/1.webp')
const withParaguay=chileGallery||JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.some(c=>c.path==='/sample-pages/paraguay/1.webp')
const paths=new Set(process.env.OVERLAY ? JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.map(c=>c.path) : [])
const sourceRelease=readFileSync('ops/public-update/request.json','utf8')
const sourceSpec=JSON.parse(sourceRelease)
const sourceMode=sourceSpec.scope==='country-source'
if(sourceMode||['shared-review','access-review','access-source'].includes(sourceSpec.scope)&&process.env.OVERLAY)await import('./country_probe.mjs')
// All emitted assets are checked by digest. Exercise the four HTML entries
// in country_probe in addition to the normal storefront checks.
const pending=new Set(paths)
if(sourceSpec.scope==='access-source'){
 if(!process.env.OVERLAY)await import('./access_probe.mjs')
 else {
   // access_probe visits four entries. The store must use the candidate too.
   for(const entry of sourceSpec.changes){
     assert.equal(createHash('sha256').update(readFileSync(process.env.OVERLAY+entry.path)).digest('hex'),entry.after)
     if(entry.path!=='/dossiers.html')pending.delete(entry.path)
   }
   for(const path of Object.keys(sourceSpec.buildHashes))paths.add(path)
 }
}
if(sourceMode){
 for(const path of paths){
   if(path.endsWith('.html')) {
     // country_probe explicitly visits each route and checks its entry.
     assert(['/country/ireland.html','/compare.html','/fire-calculator.html','/explore.html'].includes(path))
   }else{
     const bytes=readFileSync(process.env.OVERLAY+path)
     assert.equal(createHash('sha256').update(bytes).digest('hex'),sourceSpec.buildHashes[path])
   }
   pending.delete(path)
 }
}
const b=await chromium.launch({channel:'chrome'})
try{
 if(sourceSpec.planning){
  for(const [width,choice] of [[390,'Analytics only'],[1366,'Analytics + ads']]){
   const page=await b.newPage({serviceWorkers:'block',viewport:{width,height:840}})
   await page.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!=='https://refirely.com'||r.request().method()!=='GET')return r.abort()
    if(r.request().resourceType()==='document'){
     return process.env.OVERLAY?r.fulfill({path:process.env.OVERLAY+'/dossiers.html'}):r.continue({url:u.origin+u.pathname})
    }
    if(!['script','stylesheet'].includes(r.request().resourceType()))return r.abort()
    if(process.env.OVERLAY&&Object.hasOwn(sourceSpec.buildHashes,u.pathname))return r.fulfill({path:process.env.OVERLAY+u.pathname})
    return r.continue()
   })
   await page.goto('https://refirely.com/dossiers?utm_source=google&utm_medium=cpc&gclid=sample123&email=private',{waitUntil:'domcontentloaded'})
   await page.getByRole('button',{name:choice,exact:true}).first().click({timeout:18000})
   await page.waitForFunction(()=>window.dataLayer.some(e=>e[1]==='page_view'),null,{timeout:5500})
   const data=await page.evaluate(()=>window.dataLayer.map(e=>Array.from(e)))
   assert.equal(data[0][1],'default')
   assert.equal(data[1][1],'update')
   const location=data.find(e=>e[1]==='page_view')[2].page_location
   assert(location.includes('utm_source=google')&&!location.includes('private'))
   assert.equal(location.includes('gclid='),width===1366)
   await page.close()
  }
 }
 for(const {path} of (sourceSpec.planning||sourceSpec.changes).filter(x=>/^\/plan\/(thailand|malaysia|portugal)\.html$/.test(x.path)&&JSON.stringify(x).includes("function apply(choice)"))){
  for(const choice of ['Decline','Analytics only','Analytics + ads']){
   const page=await b.newPage({serviceWorkers:'block',viewport:{width:choice==='Decline'?1366:390,height:840}})
   const url='https://refirely.com'+path.slice(0,-5)+'?utm_source=google&gclid=sample123&email=private'
   await page.route('**/*',r=>r.request().url()!==url?r.abort():process.env.OVERLAY?r.fulfill({path:process.env.OVERLAY+path,contentType:'text/html'}):r.continue({url:url.split('?')[0]}))
   await page.goto(url,{waitUntil:'domcontentloaded'})
   const events=()=>page.evaluate(()=>Array.from(window.dataLayer||[],v=>Array.from(v)))
   assert.equal((await events())[0][1],'default')
   assert.equal((await events()).length,1)
   await page.getByRole('button',{name:choice,exact:true}).click({timeout:4000})
   const data=await events()
   assert.equal(data[1][1],'update')
   assert.equal(data[1][2].ad_user_data,choice==='Analytics + ads'?'granted':'denied')
   const config=data.filter(v=>v[0]==='config'&&v[1]==='G-BF5ZNE0F65')
   assert.equal(config.length,Number(choice!=='Decline'))
   if(config.length){
    assert(config[0][2].page_location.includes('utm_source=google'))
    assert(!config[0][2].page_location.includes('private'))
    assert.equal(config[0][2].page_location.includes('gclid'),choice==='Analytics + ads')
   }
   await page.close()
  }
  pending.delete(path)
 }
 for(const width of [360,390,768,1366]){
 const p=await b.newPage({serviceWorkers:'block',viewport:{width,height:880}})
 p.setDefaultTimeout(18000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.name))
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com'].includes(u.hostname)||r.request().method()!=='GET')return r.abort()
  if(chileGallery && !chileArt && u.hostname==='commerce-live-api-795180907285.asia-south1.run.app' && u.pathname==='/api/catalog'){
    return (async()=>{
      const res=await r.fetch()
      assert(res.ok())
      const body=await res.json()
      if(!body.products.some(x=>x.countryId==='chile')){
        console.log('Pre-activation UI test only: Chile catalogue fixture')
        body.products.push({countryId:'chile',name:'Chile',version:'v1.0',pages:111,prices:{INR:99900,USD:999,EUR:999},regular:{INR:249900,USD:3499,EUR:3499},preview:'/api/samples/chile/preview',contents:'/api/samples/chile/contents',revision:3})
      }
      if(sgGallery&&!body.products.some(x=>x.countryId==='singapore')){
        console.log('Pre-activation UI test only: Singapore catalogue fixture')
        body.products.push({countryId:'singapore',name:'Singapore',version:'v1.0',pages:110,prices:{INR:99900,USD:999,EUR:999},regular:{INR:249900,USD:3499,EUR:3499},preview:'/api/samples/singapore/preview',contents:'/api/samples/singapore/contents',revision:3})
      }
      if(siGallery&&!body.products.some(x=>x.countryId==='slovenia')){
        console.log('Pre-activation UI test only: Slovenia catalogue fixture')
        body.products.push({countryId:'slovenia',name:'Slovenia',version:'v1.0',pages:105,prices:{INR:99900,USD:999,EUR:999},regular:{INR:249900,USD:3499,EUR:3499},preview:'/api/samples/slovenia/preview',contents:'/api/samples/slovenia/contents',revision:3})
      }
      if(ieGallery&&!body.products.some(x=>x.countryId==='ireland')){
        console.log('Pre-activation UI test only: Ireland catalogue fixture')
        body.products.push({countryId:'ireland',name:'Ireland',version:'v1.0',pages:106,prices:{INR:99900,USD:999,EUR:999},regular:{INR:249900,USD:3499,EUR:3499},preview:'/api/samples/ireland/preview',contents:'/api/samples/ireland/contents',revision:3})
      }
      return r.fulfill({response:res,json:body})
    })()
  }
  const file=paths.has(u.pathname+'.html')?u.pathname+'.html':u.pathname==='/'?'/index.html':u.pathname
  if(process.env.OVERLAY&&u.hostname==='refirely.com'&&paths.has(file)){
   pending.delete(file)
   return r.fulfill({path:process.env.OVERLAY+file})
  }
  return r.continue()
 })
 if(artPaths.includes('/assets/DirectoryExplorer-uZso0kC8.js')){
   await p.goto('https://refirely.com/explore',{waitUntil:'domcontentloaded'})
   const search=p.locator('input[placeholder*="earch" i]').first()
   for(const q of ['thai','Bangkok','D7','zzzxxyy','','Portugal']){
     await search.fill(q)
     await p.waitForTimeout(350)
     assert(await search.isVisible() && await search.inputValue()===q)
     const body=await p.locator('body').innerText()
     assert(!body.includes('Something went wrong'))
     if(q==='thai'||q==='Bangkok')assert(body.includes('Thailand'))
     if(q==='Portugal')assert(body.includes(q))
   }
 }
 if(artPaths.length===1&&artPaths[0]==='/assets/CountryDossier-DYQrAJKz.js'){
   await p.goto('https://refirely.com/country/thailand',{waitUntil:'domcontentloaded'})
   const links=p.locator('nav[aria-label="Country topics"]')
   await p.getByText("Share Link",{exact:true}).first().waitFor({timeout:40000})
   console.log(width,errors,pending.size,await links.evaluateAll(ns=>ns.map(n=>[n.previousElementSibling?.tagName,n.outerHTML.slice(0,180)])))
   await links.locator('a').first().waitFor()
   await p.waitForFunction(()=>document.querySelector('nav[aria-label="Country topics"]')?.previousElementSibling?.tagName==='P')
   assert.equal(await links.locator('a').count(),5)
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('nav[aria-label="Country topics"] a')).filter(a=>a.getBoundingClientRect().height>=44 && a.getBoundingClientRect().right<=innerWidth+1).length===5)
   assert(await links.evaluate(n=>[...n.children].every(a=>a.getBoundingClientRect().height>=44&&a.getBoundingClientRect().right<=innerWidth+1)))
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 if(artPaths.includes('/sitemap.xml')){
   const routes=artPaths.filter(p=>p.startsWith('/country/')&&p.split('/').length===4)
   const cohort=Object.keys(JSON.parse(readFileSync('ops/public-update/batch.json','utf8')))
   assert.equal(routes.length,cohort.length*5)
   if(width===390){
     for(const file of artPaths.filter(f=>f.endsWith('.html')||f.endsWith('.xml'))){
       const url='https://refirely.com'+file.replace(/\.html$/,'')
       const html=process.env.OVERLAY?readFileSync(process.env.OVERLAY+file,'utf8'):await (await p.request.get(url)).text()
       if(file.endsWith('.xml'))for(const route of routes)assert(html.includes('<loc>https://refirely.com'+route.slice(0,-5)+'</loc>'))
       else{
         assert(html.includes('id="canonical-link" href="'+url+'"'))
         assert(html.includes('aria-label="Country topics"'))
         if(routes.includes(file))assert(html.includes('data-country-topic="'+url.split('/').pop()+'"'))
       }
       pending.delete(file)
     }
   }
   for(const path of routes.filter(x=>x.includes('/'+cohort[0]+'/'))){
     const url='https://refirely.com'+path.slice(0,-5)
     await p.goto(url,{waitUntil:'domcontentloaded'})
     await p.locator('nav[aria-label="Country topics"]').first().waitFor()
     await p.waitForFunction(()=>document.querySelector('header button')&&document.querySelector('[data-country-topic]'))
     assert.equal(p.url(),url)
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
 }
 if(paths.has('/assets/UserDashboard-m8eO4RJb.js')){
   await p.goto('https://refirely.com/dashboard',{waitUntil:'domcontentloaded'})
   const google=p.getByRole('button',{name:'Continue with Google',exact:true})
   await google.waitFor()
   assert(await google.isEnabled())
   assert(!/Admin Dashboard/i.test(await p.locator('body').innerText()))
   assert.equal(await p.locator('[data-google-status]').count(),1)
   assert.deepEqual(errors,[])
 }
 if(paths.has('/assets/AppContext-Cp5wZ4-j.js')){
   await p.addInitScript(()=>{localStorage.setItem('refirely_app_state_v1_explicit_auth_v2','true');localStorage.setItem('refirely_app_state_v1_current_user_id','usr-ganesh')})
   await p.goto('https://refirely.com/expats',{waitUntil:'domcontentloaded'})
   await p.getByText(/Expat Directory [(]/).first().waitFor()
   assert(/Log In/i.test(await p.locator('body').innerText()))
   assert(!/Admin Dashboard/i.test(await p.locator('body').innerText()))
   assert.deepEqual(errors,[])
 }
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
 for(const country of ['albania','brazil',...(withParaguay?['paraguay']:[]),...(chileGallery?['chile']:[]),...(sgGallery?['singapore']:[]),...(siGallery?['slovenia']:[]),...(ieGallery?['ireland']:[])]){
  const response=await p.goto('https://refirely.com/dossier/'+country,{waitUntil:'domcontentloaded'})
  assert(response.ok())
  const panel=p.locator('#inside-guide')
  await panel.locator('h2').waitFor()
  const sample=panel.locator('.sheet32 img')
  await sample.scrollIntoViewIfNeeded()
  await sample.evaluate(image=>image.decode())
  assert((await sample.getAttribute('src')).includes('/sample-pages/'+country+'/'))
  if(country==='ireland'||country==='slovenia'||country==='singapore'||country==='paraguay'||country==='chile'){
   assert((await panel.innerText()).includes(country==='ireland'?'106 pages':country==='slovenia'?'105 pages':country==='singapore'?'110 pages':country==='chile'?'111 pages':'119 pages'))
   const collection=p.locator('aside').filter({hasText:/Build your own collection/i}).locator('img').first()
   await collection.scrollIntoViewIfNeeded()
   await collection.evaluate(img=>img.decode())
   assert((await collection.getAttribute('src')).includes('/assets/'+country+'-hero-v1.webp'))
   if(chileArt&&country==='chile'){
    for(const img of [collection,p.locator('main img[alt$="Dossier Cover"]').first()]){
     await img.evaluate(i=>i.decode())
     assert.deepEqual(await img.evaluate(i=>[new URL(i.currentSrc).pathname,i.naturalWidth,i.naturalHeight,i.clientWidth>0&&i.clientHeight>0]),['/assets/chile-hero-v1.webp',880,440,true])
    }
   }
   for(const n of [3,4,5,6,1,2]){
    await p.waitForFunction(([id,n])=>document.querySelector('#inside-guide .sheet32 img')?.src.endsWith('/'+id+'/'+n+'.webp'),[country,n])
    await sample.evaluate(img=>img.decode())
    await panel.getByRole('button',{name:'Next page'}).first().click()
   }
   assert(await p.getByRole('button',{name:/Proceed to Pay/i}).count() || await p.getByRole('button',{name:/sign in|log in|buy|purchase/i}).count())
  }
  await panel.locator('button.sheet32').click()
  await panel.locator('dialog img').evaluate(image=>image.decode())
  await p.keyboard.press('Escape')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 console.log('Verified home, Albania and Brazil previews and zoom at',width)
 await p.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})
 const title=p.locator('.info31 h3')
 await title.locator('img').first().waitFor()
 if(withParaguay){
  const search=p.getByRole('searchbox').first()
  await search.fill('Paraguay')
  const cover=p.locator('img[src*="paraguay-card-v1"]').first()
  await cover.scrollIntoViewIfNeeded()
  await cover.evaluate(img=>img.decode())
  await search.fill('')
  await p.waitForFunction(()=>document.querySelectorAll('.info31 h3').length>=24)
 }
 if(chileGallery){
  const search=p.getByRole('searchbox').first()
  await search.fill('Chile')
  const cover=p.locator('img[src*="chile-card-v1"]').first()
  await cover.scrollIntoViewIfNeeded()
  await cover.evaluate(img=>img.decode())
  if(chileArt){
   assert.deepEqual(await cover.evaluate(i=>[i.naturalWidth,i.naturalHeight,i.clientWidth>0&&i.clientHeight>0]),[384,192,true])
   assert(await cover.locator('xpath=ancestor::article').locator('h3 img').count()===1)
  }
  await search.fill('')
  await p.waitForFunction(()=>document.querySelectorAll('.info31 h3').length>=24)
 }
 if(sgGallery){
  const search=p.getByRole('searchbox').first()
  await search.fill('Singapore')
  const cover=p.locator('img[src*="singapore-card-v1"]').first()
  await cover.scrollIntoViewIfNeeded()
  await cover.evaluate(img=>img.decode())
  if(sgGallery){
   assert.deepEqual(await cover.evaluate(i=>[i.naturalWidth,i.naturalHeight,i.clientWidth>0&&i.clientHeight>0]),[384,192,true])
   assert(await cover.locator('xpath=ancestor::article').locator('h3 img').count()===1)
  }
  await search.fill('')
  await p.waitForFunction(()=>document.querySelectorAll('.info31 h3').length>=24)
 }
 if(siGallery){
  const search=p.getByRole('searchbox').first()
  await search.fill('Slovenia')
  const cover=p.locator('img[src*="slovenia-card-v1"]').first()
  await cover.scrollIntoViewIfNeeded()
  await cover.evaluate(img=>img.decode())
  if(siGallery){
   assert.deepEqual(await cover.evaluate(i=>[i.naturalWidth,i.naturalHeight,i.clientWidth>0&&i.clientHeight>0]),[384,192,true])
   assert(await cover.locator('xpath=ancestor::article').locator('h3 img').count()===1)
  }
  await search.fill('')
  await p.waitForFunction(()=>document.querySelectorAll('.info31 h3').length>=24)
 }
 if(ieGallery){
  const search=p.getByRole('searchbox').first()
  await search.fill('Ireland')
  const cover=p.locator('img[src*="ireland-card-v1"]').first()
  await cover.scrollIntoViewIfNeeded()
  await cover.evaluate(img=>img.decode())
  if(ieGallery){
   assert.deepEqual(await cover.evaluate(i=>[i.naturalWidth,i.naturalHeight,i.clientWidth>0&&i.clientHeight>0]),[384,192,true])
   assert(await cover.locator('xpath=ancestor::article').locator('h3 img').count()===1)
  }
  await search.fill('')
  await p.waitForFunction(()=>document.querySelectorAll('.info31 h3').length>=24)
 }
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
 // Check the source-built emergency module without placing any calls.
 if(JSON.parse(readFileSync('ops/public-update/request.json','utf8')).changes.some(c=>c.path==='/assets/countryEmergencyHelp-DVEPsLv3.js')){
   for(const [slug,expected,info] of [
     ['singapore',['999','995','995'],'70999'],
     ['paraguay',['911'],'141'],
     ['chile',['133','131','132'],'132']
   ]){
     await p.goto('https://refirely.com/country/'+slug,{waitUntil:'domcontentloaded'})
     await p.getByRole('button',{name:'Emergency Help',exact:true}).first().press('Enter')
     const links=p.locator('a[href^="tel:"]')
     await links.first().waitFor()
     const targets=await links.evaluateAll(list=>list.map(a=>a.getAttribute('href')))
     assert.deepEqual(targets.slice(0,expected.length),expected.map(n=>'tel:'+n))
     if(slug==='paraguay')assert.deepEqual(targets,['tel:911'])
     assert(!targets.includes('tel:99970999'))
     const body=await p.locator('body').innerText()
     assert(body.includes(info))
     if(slug==='paraguay')assert(body.includes('132'))
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   assert.deepEqual(errors,[])
 }
 await p.close()
 }
 // Chile-only artwork uses the four-width Chile checks above instead of the historical 20-country manifest.
 if(!chileArt) await verifyCoverRollout(b,pending)
 assert.deepEqual([...pending],[], 'Extend browser coverage for every changed file')
}finally{await b.close()}
