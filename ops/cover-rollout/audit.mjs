import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const origin='https://refirely.com';
const targetNames = [
 ['Argentina','argentina'],['Bulgaria','bulgaria'],['Cambodia','cambodia'],['Czechia','czech-republic'],
 ['Dominican Republic','dominican-republic'],['El Salvador','el-salvador'],['Georgia','georgia'],['Guatemala','guatemala'],
 ['Hungary','hungary'],['India','india'],['Japan','japan'],['Malta','malta'],
 ['Peru','peru'],['Poland','poland'],['Romania','romania'],['South Africa','south-africa'],
 ['South Korea','south-korea'],['Sri Lanka','sri-lanka'],['Taiwan','taiwan'],['Türkiye','turkey']
];
const targets=new Map(targetNames.map(([name,slug])=>[name,{name,slug,assets:{}}]));
const paths=new Map();
function add(name,role,src,page){
 const target=targets.get(name);if(!target) return;
 const u=new URL(src,origin);assert.equal(u.origin,origin);
 assert.match(u.pathname,/^\/assets\/[a-zA-Z0-9_.-]+\.webp$/);
 const a=target.assets[u.pathname]??={roles:[],pages:[]};
 if(!a.roles.includes(role)) a.roles.push(role);
 if(!a.pages.includes(page)) a.pages.push(page);
 if(paths.has(u.pathname)) assert.equal(paths.get(u.pathname),name,'Shared image between distinct destinations');
 paths.set(u.pathname,name);
}
function webpSize(b){
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 let cursor=12;
 while(cursor+8<=b.length){
  let typ=b.toString('ascii',cursor,cursor+4),n=b.readUInt32LE(cursor+4),o=cursor+8;
  if(typ==='VP8X')return [1+b.readUIntLE(o+4,3),1+b.readUIntLE(o+7,3)];
  if(typ==='VP8 ')return [b.readUInt16LE(o+6)&0x3fff,b.readUInt16LE(o+8)&0x3fff];
  if(typ==='VP8L'){assert.equal(b[o],0x2f);let bits=b.readUInt32LE(o+1);return [(bits&0x3fff)+1,((bits>>14)&0x3fff)+1]}
  cursor=o+n+(n%2);
 }
 throw Error('No webp dimension chunk');
}
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const context=await browser.newContext({viewport:{width:1366,height:880},serviceWorkers:'block'});
 await context.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(r.request().method()!=='GET'||!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com'].includes(u.hostname))return r.abort();
  return r.continue();
 });
 const p=await context.newPage();
 p.setDefaultTimeout(22000);
 assert((await p.goto(origin+'/dossiers',{waitUntil:'domcontentloaded'})).ok());
 await p.locator('main article h3').first().waitFor();
 const show=p.getByRole('button',{name:/Show All 41/});
 if(await show.isVisible())await show.click();
 await p.waitForFunction(()=>document.querySelectorAll('main article h3').length===41);
 const storeRows=await p.locator('main article').evaluateAll(as=>as.map(a=>({
  name:a.querySelector('h3')?.textContent.trim(),
  route:a.querySelector('a[href^="/dossier/"]')?.getAttribute('href'),
  src:[...a.querySelectorAll('img')].map(x=>x.getAttribute('src')||x.currentSrc).find(x=>x&&x.includes('/assets/'))
 })));
 assert.equal(storeRows.length,41);
 for(const row of storeRows){assert(row.name&&row.route&&row.src);if(targets.has(row.name))add(row.name,'store',row.src,'/dossiers');}
 await p.close();
 // Read public detail pages with a bounded number of workers. Related cover variants are
 // identified from their rendered img alt text, not guessed filenames or hidden state.
 let cursor=0;
 const task=async()=>{
   const page=await context.newPage();
   page.setDefaultTimeout(20000);
   try{
   for(;;){
    const row=storeRows[cursor++];if(!row) break;
    assert(row.route.startsWith('/dossier/'));
    assert((await page.goto(origin+row.route,{waitUntil:'domcontentloaded'})).ok());
    const hero=page.locator('main img[alt$="Dossier Cover"]').first();
    await hero.waitFor();
    const heroSrc=await hero.getAttribute('src');assert(heroSrc);
    if(targets.has(row.name))add(row.name,'hero',heroSrc,row.route);
    // Related cards may be below the fold; all source attributes are in the public DOM.
    const related=await page.locator('main img[alt*="Dossier illustration"]').evaluateAll(imgs=>imgs.map(i=>({alt:i.alt,src:i.getAttribute('src')||i.currentSrc})));
    for(const x of related){
     if(!x.src||!x.src.includes('/assets/'))continue;
     const name=x.alt.split(' — ')[0].trim();
     if(targets.has(name))add(name,'related',x.src,row.route);
    }
   }
   }finally{await page.close()}
 };
 await Promise.all(Array.from({length:4},task));
 for(const target of targets.values()){
  assert(Object.values(target.assets).some(a=>a.roles.includes('store')),target.name+' missing store');
  assert(Object.values(target.assets).some(a=>a.roles.includes('hero')),target.name+' missing hero');
 }
 const assetList=[];
 for(const [path,name] of paths){
  const resp=await fetch(origin+path,{redirect:'error'});assert(resp.ok(),path);
  assert.match(resp.headers.get('content-type')||'',/image\/webp/i);
  const data=Buffer.from(await resp.arrayBuffer());
  const [width,height]=webpSize(data);
  assert(width>0&&height>0);
  const sha256=createHash('sha256').update(data).digest('hex');
  assetList.push({name,slug:targets.get(name).slug,path,width,height,sha256,bytes:data.length,...targets.get(name).assets[path]});
 }
 assetList.sort((a,b)=>a.slug.localeCompare(b.slug)||a.width-b.width||a.path.localeCompare(b.path));
 for(const a of assetList)console.log('COVER_ASSET '+JSON.stringify(a));
 console.log('COVER_AUDIT_SUMMARY '+JSON.stringify({countries:targets.size,assets:assetList.length,store:assetList.filter(a=>a.roles.includes('store')).length,hero:assetList.filter(a=>a.roles.includes('hero')).length,related:assetList.filter(a=>a.roles.includes('related')).length,pages:storeRows.length}));
 writeFileSync('cover-audit.json',JSON.stringify(assetList,null,2)+'\n');
}finally{await browser.close()}
