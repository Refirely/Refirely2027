from pathlib import Path
import sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode in sys.argv[1:]:
  p=b.new_page(viewport={'width':390,'height':844},service_workers='block',ignore_https_errors=True)
  p.on('pageerror',lambda e:print('ERROR',str(e)[:120]))
  p.set_default_timeout(60000)
  def route(r):
   u=urlparse(r.request.url)
   if u.path=='/health':return r.fulfill(path='/tmp/health54',content_type='application/json',headers={'Access-Control-Allow-Origin':'*'})
   if u.path=='/api/catalog':
    print('before catalog',p.locator('#haven-matcher').evaluate('e=>e.getBoundingClientRect().top') if False else 'pending')
    return r.fulfill(path='/tmp/c53',content_type='application/json',headers={'Access-Control-Allow-Origin':'*'})
   f=Path('../Perf61/dist' if mode=='old' else 'dist')/(u.path.strip('/') or 'index.html')
   if f.is_dir(): f=f/'index.html'
   if u.hostname=='refirely.com' and f.is_file():return r.fulfill(path=f)
   r.abort()
  if mode!='live':p.route('**/*',route)
  p.add_init_script("localStorage.setItem('refirely.measurement.v1','no')")
  url='https://refirely.com/' if mode=='live' else 'https://refirely.com/'
  p.add_init_script("""window.shifts=[];new PerformanceObserver(list=>{for(let x of list.getEntries())if(!x.hadRecentInput)shifts.push(x.value)}).observe({type:'layout-shift',buffered:true})""")

  for path in ['guides/thailand-rent-tradeoffs','guides/retiring-abroad-with-inr-1-crore','dossier/thailand#thailand-offer']:
   p.set_viewport_size({'width':850,'height':1040})
   p.goto(url+path,wait_until='domcontentloaded')
   if path.startswith('guides'):
    el=p.locator('.check63').first
    el.wait_for()
    p.wait_for_timeout(1700)
    print(path,el.inner_text()[:70],el.count())
    el.screenshot(path=path.split('/')[-1]+'.jpg',quality=90)
   else:
    p.set_viewport_size({'width':390,'height':844})
    el=p.get_by_text('One payment via Razorpay',exact=True).first
    el.wait_for(timeout=35000)
    el.evaluate("e=>e.scrollIntoView({block:'center'})")
    p.wait_for_timeout(1600)
    p.screenshot(path='purchase.jpg',quality=88)
    print('Checkout',p.get_by_text('Sign in to buy',exact=False).first.inner_text())
   print('overflow',p.evaluate('document.documentElement.scrollWidth-innerWidth'))
