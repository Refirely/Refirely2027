import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Dedicated image-only release validation. The public update script also verifies
// exact byte hashes before and after publication; this checks rendered use.
async function verifyCoverRollout(browser,pendingPaths){
 const spec=JSON.parse(readFileSync('ops/public-update/request.json','utf8'));
 const imageChanges=spec.changes.filter(c=>/\.(?:webp|jpg|png|avif)$/.test(c.path));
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
       const titleMatcher=asset.slug==='turkey'?/^(?:Turkey \(Turkiye\)|Türkiye) Retirement & Relocation Dossier$/i:new RegExp(asset.name.replace(/[.*+?^${}()|[\]\\]/g,'\\       assert.match(await p.locator('h1:visible').first().innerText(),new RegExp(asset.name.replace(/[.*+?^${}()|[\]\\]/g,'\\// Dedicated image-only release validation. The public update script also verifies
// exact byte hashes before and after publication; this checks rendered use.
async function verifyCoverRollout(browser,pendingPaths){
 const spec=JSON.parse(readFileSync('ops/public-update/request.json','utf8'));
 const imageChanges=spec.changes.filter(c=>/\.(?:webp|jpg|png|avif)$/.test(c.path));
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
       assert.match(await p.locator('h1:visible').first().innerText(),new RegExp(asset.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'));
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
'),'i'));'),'i');
       assert.match(await p.locator('h1:visible').first().innerText(),titleMatcher);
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

const spec=JSON.parse(readFileSync('ops/public-update/request.json','utf8'));
const pending=new Set(spec.changes.map(x=>x.path));
const b=await chromium.launch({channel:'chrome'});
try{await verifyCoverRollout(b,pending);assert.deepEqual([...pending],[])}finally{await b.close()}
