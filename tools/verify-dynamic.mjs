import {readFileSync} from 'node:fs'
const product=JSON.parse(readFileSync(process.env.DEMO+'/product.json','utf8'))
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:4178,strictPort:true}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const live=await browser.newPage({serviceWorkers:'block'})
 await live.route('**/*',r=>['refirely.com','commerce-live-api-795180907285.asia-south1.run.app'].includes(new URL(r.request().url()).hostname)&&r.request().method()==='GET'?r.continue():r.abort())
 await live.goto('https://refirely.com/dossiers',{waitUntil:'domcontentloaded'})
 await live.locator('.info31 h3').first().waitFor({timeout:15000})
 console.log('Live heading check',await live.locator('.info31 h3').evaluateAll(rows=>({total:rows.length,images:rows.filter(r=>r.querySelector('img')).length,emoji:rows.filter(r=>/\p{Regional_Indicator}/u.test(r.textContent)).length})))
 await live.close()
 for(const width of [360,768,1366]){
  const p=await browser.newPage({viewport:{width,height:880}})
  p.on('pageerror',err=>console.error(err.message))
  p.setDefaultTimeout(6000)
  await p.route('https://commerce-live-api-795180907285.asia-south1.run.app/**',r=>{
    const path=new URL(r.request().url()).pathname
    if(!path.startsWith('/api/samples/demo-country/media/'+product.media.key+'/'))return r.abort()
    const file=path.split('/').pop()
    if(!/^(card|cover|[1-6])\.webp$/.test(file))return r.abort()
    return r.fulfill({path:process.env.DEMO+'/'+file,contentType:'image/webp'})
  })
  await p.goto('http://127.0.0.1:4178/')
  const flag=p.locator('.info31 h3 img')
  await flag.first().scrollIntoViewIfNeeded()
  await flag.first().evaluate(img=>img.decode())
  assert.equal(await flag.count(),2)
  assert((await flag.first().getAttribute('src')).endsWith('/al.png'))
  assert((await flag.last().getAttribute('src')).endsWith('/br.png'))
  console.log('Image flags passed',width)
  const gallery=p.locator('#inside-guide')
  await gallery.getByText('December 2026 edition · v1.0').waitFor()
  await gallery.getByText('Inside the Demo Country guide').waitFor()
  for(let i=0;i<6;i++){
   await gallery.locator('.sheet32 img').scrollIntoViewIfNeeded()
   await gallery.locator('.sheet32 img').evaluate(img=>img.decode())
   await gallery.locator('button.sheet32').click()
   await gallery.locator('dialog img').evaluate(img=>img.decode())
   await p.keyboard.press('Escape')
   await gallery.locator('.sample32 button[aria-label="Next page"]').click()
  }
  const img=p.locator('label:has(input[type=checkbox])').filter({hasText:'Demo Country'}).locator('img')
  await img.scrollIntoViewIfNeeded()
  await img.evaluate(el=>el.decode())
  assert.equal(await img.evaluate(el=>el.naturalWidth),384)
  console.log('Gallery, zoom, page controls and bundle thumbnail passed',width)
  await p.close()
 }
}finally{await browser.close();await server.close()}
