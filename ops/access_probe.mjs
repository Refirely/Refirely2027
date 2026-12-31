import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
const activation=JSON.parse(readFileSync('ops/public-update/request.json','utf8')).scope==='access-source'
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
   if(activation&&req.resourceType()==='document')return r.fulfill({path:process.env.OVERLAY+(u.pathname==='/'?'/index':u.pathname)+'.html'})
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
  assert.deepEqual(errors,[])
  await p.close()
  console.log('Account access and recovery passed',width)
 }
}finally{await browser.close()}
