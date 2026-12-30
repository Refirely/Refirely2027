import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const base='https://refirely.com';
const pathname='/assets/CountryDossierPdfPage-BVdtNvVE.css';
const css=readFileSync('ops/portugal-campaign/mobile.css','utf8');
const baseline=process.env.HOSTING_BASELINE;
assert.match(baseline??'', /^sites\/refirely2026\/versions\/[A-Za-z0-9_-]+$/);
const response=await fetch(base+pathname,{redirect:'error'});
assert.equal(response.status,200);
assert.match(response.headers.get('content-type')??'',/text\/css/);
const before=Buffer.from(await response.arrayBuffer());
const original=before.toString('utf8');
assert(Buffer.from(original).equals(before),'Non-UTF8 stylesheet');
assert(!original.includes('ReFIREly Portugal paid-search landing page'),'Already applied');
const suffix=original.slice(-500);
assert(suffix&&original.split(suffix).length===2,'Ambiguous CSS tail');
const after=Buffer.concat([before,Buffer.from('\n'+css)]);
const sha=b=>createHash('sha256').update(b).digest('hex');
const dir='portugal-campaign-review';
mkdirSync(dir,{recursive:true});
const request={mode:'verify',baseline,changes:[{path:pathname,before:sha(before),after:sha(after),replace:[[suffix,suffix+'\n'+css]]}]};
const b=await chromium.launch({channel:'chrome',headless:true});
const metrics=[];
const allowed=new Set(['refirely.com','commerce-live-api-795180907285.asia-south1.run.app','flagcdn.com','fonts.googleapis.com','fonts.gstatic.com']);
async function inspect(width,patched,country='portugal'){
  const p=await b.newPage({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce',locale:'en-IN'});
  p.setDefaultTimeout(25000);
  let served=false;
  await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(r.request().method()!=='GET'||!allowed.has(u.hostname))return r.abort();
    if(u.origin===base&&u.pathname===pathname&&patched){
      served=true;
      return r.fulfill({status:200,contentType:'text/css',body:after});
    }
    return r.continue();
  });
  try {
    const page=await p.goto(base+'/dossier/'+country+'?utm_source=google&utm_medium=cpc&utm_campaign=portugal_master_india',{waitUntil:'domcontentloaded'});
    assert(page?.ok());
    const nav=p.locator('nav[aria-label="Dossier navigation"]');
    const offer=p.locator('#'+country+'-offer');
    const priceLink=nav.locator('a[href="#'+country+'-offer"]');
    await offer.waitFor();
    await priceLink.waitFor();
    assert.equal(await priceLink.count(),1);
    const container=offer.locator('..');
    const sample=container.getByRole('button',{name:/free preview/i});
    const contents=container.getByRole('button',{name:/free contents/i});
    await sample.waitFor(); await contents.waitFor();
    const decline=p.getByRole('button',{name:'Decline',exact:true});
    if(await decline.isVisible())await decline.click();
    // Wait for stylesheet/layout and entrance motion to settle before evaluating tap targets.
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    if(country==='portugal'&&patched){
      await p.waitForFunction(()=>{
        const a=document.querySelector('nav[aria-label="Dossier navigation"] a[href="#portugal-offer"]');
        if(!a)return false;
        const r=a.getBoundingClientRect();
        return r.height>=44&&r.y>=0&&r.bottom<innerHeight;
      });
    }
    const link=await priceLink.boundingBox();
    const offerBox=await offer.boundingBox();
    const sampleBox=await sample.boundingBox();
    const contentsBox=await contents.boundingBox();
    const label=await priceLink.innerText();
    const background=await priceLink.evaluate(e=>getComputedStyle(e).backgroundImage);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    const row={width,patched,country,label,linkHeight:link?.height,linkY:link?.y,offerY:offerBox?.y,previewY:sampleBox?.y,previewHeight:sampleBox?.height,contentsHeight:contentsBox?.height,sideBySide:Math.abs((sampleBox?.y??-1000)-(contentsBox?.y??1000))<2,overflow,background,served};
    console.log(JSON.stringify(row));
    if(country==='portugal'){
      assert.match(label,/Portugal Master/);
      assert.match(label,/109/);
      assert(link&&sampleBox&&contentsBox);
      // No test purchase: the anchor only scrolls to the existing checkout.
      if(patched){
        assert(served,'Candidate stylesheet not requested; review deployed asset URL');
        assert(!overflow,'Horizontal overflow');
        assert(link.height>=44);
        assert(link.y+link.height<844,'Price/checkout link not in first viewport');
        assert(sampleBox.height>=44&&contentsBox.height>=44);
        if(width>=350&&width<=639)assert(row.sideBySide,'Mobile sample controls should share a row');
        await priceLink.click();
        assert(new URL(p.url()).hash==='#portugal-offer');
        await p.screenshot({path:dir+'/portugal-'+width+'-offer.png'});
        await p.evaluate(()=>window.scrollTo(0,0));
      }
      await p.screenshot({path:dir+'/portugal-'+width+'-'+(patched?'candidate':'before')+'.png'});
    }
    return row;
  }finally{await p.close()}
}
try{
  for(const width of [360,390,768,1366]){
    metrics.push(await inspect(width,false));
    metrics.push(await inspect(width,true));
  }
  const thaiBefore=await inspect(390,false,'thailand');
  const thaiAfter=await inspect(390,true,'thailand');
  assert.equal(thaiBefore.background,thaiAfter.background,'Thailand price CTA styling changed');
  assert.equal(thaiBefore.linkHeight,thaiAfter.linkHeight,'Thailand price CTA height changed');
  metrics.push(thaiBefore,thaiAfter);
  writeFileSync(dir+'/metrics.json',JSON.stringify(metrics,null,2));
  // A candidate is written only if browser tests passed. Baseline is a recorded candidate, not a live authenticated verification.
  writeFileSync(dir+'/request.json',JSON.stringify(request,null,2)+'\n');
  console.log('CANDIDATE REQUEST (requires protected verification before publication):\n'+JSON.stringify(request));
}finally{await b.close()}
