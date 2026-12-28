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
   if u.path=='/api/catalog':
    print('before catalog',p.locator('#haven-matcher').evaluate('e=>e.getBoundingClientRect().top') if False else 'pending')
    return r.fulfill(path='/tmp/c53',content_type='application/json',headers={'Access-Control-Allow-Origin':'*'})
   f=Path('../Perf61/dist' if mode=='old' else 'dist')/(u.path.strip('/') or 'index.html')
   if u.hostname=='refirely.com' and f.is_file():return r.fulfill(path=f)
   r.abort()
  if mode!='live':p.route('**/*',route)
  p.add_init_script("localStorage.setItem('refirely.measurement.v1','no')")
  url='https://refirely.com/' if mode=='live' else 'https://refirely.com/'
  p.add_init_script("""window.shifts=[];new PerformanceObserver(list=>{for(let x of list.getEntries())if(!x.hadRecentInput)shifts.push(x.value)}).observe({type:'layout-shift',buffered:true})""")
  p.goto(url,wait_until='domcontentloaded',timeout=90000)
  p.wait_for_selector('main .start31',timeout=60000)
  print(mode,p.evaluate("""()=>[document.querySelector('.start31').getBoundingClientRect().top,document.querySelector('.hero31').offsetTop,document.querySelectorAll('*').length,document.querySelector('.hero31').outerHTML.length]"""))
  if mode=='capture':
   Path('raw').write_text(p.locator('.hero31').evaluate('e=>e.outerHTML'))
   break
  p.wait_for_selector('.home31 a',timeout=45000)
  p.wait_for_timeout(1200)
  print('shift',p.evaluate('shifts'), 'covers',p.locator('.home31 img').evaluate_all('arr=>arr.map(x=>x.currentSrc)'))
  assert p.locator('.home31 a').count()==4
  assert p.locator('.act31 a[href="/dossiers"]').count()==1
  for width in [390,768,1440]:
   p.set_viewport_size({'width':width,'height':844});p.wait_for_timeout(450)
   print(width,p.evaluate("""()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('.start31').getBoundingClientRect().top,document.querySelector('#haven-matcher').getBoundingClientRect().top,document.querySelectorAll('.home31 a').length]"""))
   p.screenshot(path=f'{mode}{width}.png')
  p.set_viewport_size({'width':390,'height':844})
  p.wait_for_timeout(800)
  cards=p.locator('#haven-matcher .grid > div.group:visible')
  more=p.get_by_text('Show 4 More Havens',exact=True)
  p.wait_for_function("document.querySelectorAll('#haven-matcher .grid > div.group').length===4");print('mobile',cards.count())
  more.click()
  p.wait_for_timeout(650)
  assert cards.count()==8;print('expanded',cards.count())
  p.get_by_text('Show Fewer',exact=True).click()
  search=p.locator('#haven-matcher input').first
  print('collapsed');search.scroll_into_view_if_needed()
  search.fill('Portugal')
  p.wait_for_timeout(700)
  assert 'Portugal' in p.locator('#haven-matcher').inner_text()
  search.fill('')
  print('search ok');p.evaluate('window.scrollTo({top:0,behavior:"instant"})');p.wait_for_timeout(700)
  p.locator('.act31 button').click()
  p.locator('#freedom-map-calculator').wait_for()
  print(p.locator('#freedom-map-calculator').inner_text()[:90])
  p.get_by_text('Back to overview',exact=True).first.click()
  p.locator('.act31 button').wait_for()
  p.get_by_text('More planning tools and community features',exact=True).first.click()
  p.wait_for_function("document.querySelector('details[open]').innerText.length>200")
  print('tools',len(p.locator('details[open]').first.inner_text()))
  p.goto(url+'#freedom-map-calculator',wait_until='domcontentloaded')
  p.locator('#freedom-map-calculator').wait_for()
  print('hash ok')
  p.locator('button:visible').filter(has_text='Log In').first.click()
  p.wait_for_timeout(900)
  print('login modal',p.locator('body').inner_text().lower().count('google'))
  p.close()
