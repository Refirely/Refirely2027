import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const width of [360,768,1366]){
  const p=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.name))
  p.setDefaultTimeout(15000)
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(!['GET','OPTIONS','HEAD'].includes(r.request().method())||!['refirely.com','commerce-live-api-795180907285.asia-south1.run.app'].includes(u.hostname))return r.abort()
   if(process.env.OVERLAY&&u.hostname==='refirely.com'&&/^\/(assets|sample-pages\/albania)\/[\w.-]+$/.test(u.pathname)){
    try{const body=readFileSync(process.env.OVERLAY+u.pathname);return r.fulfill({body,contentType:u.pathname.endsWith('.webp')?'image/webp':'application/javascript'})}
    catch(e){if(e.code!=='ENOENT')throw e}
   }
   return r.continue()
  })
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  for(const country of ['albania','brazil']){
    await p.goto('https://refirely.com/dossier/'+country,{waitUntil:'domcontentloaded'})
    const panel=p.locator('#inside-guide')
    await panel.locator('h2').waitFor()
    assert.equal(await panel.count(),1)
    assert.match(await panel.innerText(),/December 2026 edition\s*·\s*v1.0/)
    assert.match(await panel.innerText(),country==='albania'?/114 pages/:/85 pages/)
    await fits()
    const seen=new Set()
    for(let i=0;i<6;i++){
      const img=panel.locator('.sheet32 img')
      await img.evaluate(i=>i.decode())
      const src=await img.getAttribute('src')
      assert(src.includes('/sample-pages/'+country+'/'));seen.add(src)
      await panel.locator('button.sheet32').click()
      await panel.locator('dialog img').evaluate(i=>i.decode())
      await p.keyboard.press('Escape')
      await panel.locator('.sample32 button[aria-label="Next page"]').click()
    }
    assert.equal(seen.size,6)
    console.log(width,country,'all six samples and zoom passed')
  }
  await p.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})
  await p.locator('.bundle31 button').first().click()
  for(const name of ['Albania','Brazil']){
    const row=p.locator('label:has(input[type=checkbox])').filter({hasText:name}).first()
    await row.scrollIntoViewIfNeeded()
    await row.locator('img').evaluate(i=>i.decode())
    console.log(width,name,'thumbnail loaded')
  }
  await fits()
  console.log('Browser errors',errors)
  await p.close()
 }
}finally{await browser.close()}
