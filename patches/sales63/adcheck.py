from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1160,'height':890},reduced_motion='reduce')
 p.set_default_timeout(11000)
 p.on('pageerror',lambda e:print('ERROR',str(e)[:120]))
 def route(r):
  from urllib.parse import urlparse
  u=urlparse(r.request.url)
  f=Path('dist')/u.path.strip('/')
  if u.path.startswith('/demo/'):f=Path(u.path.split('/')[-1])
  if f.is_dir():f=f/'index.html'
  if u.hostname=='localhost' and f.is_file():return r.fulfill(path=f)
  r.abort()
 p.route('**/*',route)
 def load(path,width=1160,h=890):
  p.set_viewport_size({'width':width,'height':h})
  p.goto('http://localhost/'+path,wait_until='domcontentloaded')
  p.wait_for_timeout(350)
  print(path,width,p.evaluate("document.documentElement.scrollWidth-innerWidth"))
 def snap(n):p.screenshot(path=n+'.jpg',quality=86)
 load('demo/ads.html',945,830);snap('ads')
 assert p.locator('#need').inner_text()=='3'
 p.locator('#sales').fill('0')
 assert p.locator('#cpa').inner_text()=='—'
 for consent in ['no','yes','all']:
  p.add_init_script("localStorage.setItem('refirely.measurement.v1','"+consent+"')")
  p.unroute('**/*')
  p.route('**/*',lambda r:route(r) if urlparse(r.request.url).hostname=='localhost' else r.abort())
  p.route('https://refirely.com/**',lambda r:r.fulfill(path=Path('dist')/('plan/thailand/index.html' if '/plan/' in r.request.url else urlparse(r.request.url).path.lstrip('/'))) if r.request.url.split('?')[0].endswith('/plan/thailand') or (Path('dist')/urlparse(r.request.url).path.lstrip('/')).is_file() else r.abort())
  p.goto('https://refirely.com/plan/thailand?utm_campaign=thai-test&utm_source=google',wait_until='domcontentloaded')
  assert 'utm_campaign=thai-test' in p.locator('.hero .buy').get_attribute('href')
  p.locator('.samples button').first.click()
  events=p.evaluate("(window.dataLayer||[]).filter(x=>x[0]==='event').map(x=>x[1])")
  print(consent,events)
  assert events==([] if consent=='no' else ['plan_view','sample_zoom'])
  p.keyboard.press('Escape')
