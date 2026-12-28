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
 load('demo/admin.html',1000,910)
 p.locator('.step63').first.wait_for()
 snap('admin')
 p.locator('input[type=file]').set_input_files({'name':'test.csv','mimeType':'text/csv','buffer':b'Event name,Event count,Country ID\nplan_view,"1,300",thailand\npurchase,3,thailand\nplan_view,9,portugal'})
 p.get_by_text('Loaded test.csv',exact=False).wait_for()
 p.locator('select').first.select_option('portugal')
 assert p.locator('.step63 strong').first.inner_text()=='9'
 p.locator('input[type=file]').set_input_files({'name':'bad.csv','mimeType':'text/csv','buffer':b'Event name,Event count\npurchase,-1'})
 p.get_by_text('Invalid event count.',exact=False).wait_for()
 for id in ['thailand','portugal','malaysia']:
  load('plan/'+id)
  snap(id)
  if id=='thailand':
   p.locator('#convert63').click()
   assert p.locator('#limit').input_value()=='941'
   print('budget',p.locator('#gap').inner_text())
  for width in [320,390,768]:
   load('plan/'+id,width,844)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
   if width==390:snap(id+'-phone')
  p.locator('.samples button').nth(2).click()
  p.locator('#next63').click()
  assert p.locator('#page63').inner_text()=='4 / 6'
  p.keyboard.press('ArrowLeft')
  p.wait_for_timeout(350)
  if id=='thailand':snap('reader')
  p.keyboard.press('Escape')
  assert not p.locator('dialog').is_visible()
  assert p.locator('.hero .buy').get_attribute('href').startswith('http://localhost/dossier/'+id)
 print('checks passed')
