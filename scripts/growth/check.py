from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(sys.argv[1]).resolve()
files=list(root.rglob('*.html'))
assert len(files)==76
for f in files:
 h=f.read_text().split('<script>')[0]
 assert 'noindex,nofollow' in h and 'undefined' not in h and 'razorpay' not in h,f
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('https://**/*',lambda r:r.abort())
 t.route('https://review.test/',lambda r:r.fulfill(path=str(root/'Review.html')))
 t.goto('https://review.test/')
 t.set_default_timeout(12000)
 t.wait_for_selector('img[src^="data:"]')
 for w in [390,1280]:
  t.set_viewport_size({'width':w,'height':950})
  for name,key in [('Guides','guides'),('Compare','compare'),('Rankings','rankings'),('Country offer','offer'),('Bundles','bundles')]:
   t.locator('nav').get_by_text(name,exact=True).click()
   t.wait_for_timeout(250)
   assert t.evaluate('document.body.scrollWidth<=innerWidth'),(w,key)
   if w==1280 or key=='offer':t.screenshot(path=str(root/(key+str(w)+'.jpg')),quality=82)
 t.locator('nav').get_by_text('Compare').click()
 t.locator('#pair').click()
 t.wait_for_selector('#total')
 assert '2 selected' in t.inner_text('#total')
 t.locator('input:not(:checked)').first.check()
 assert '999' in t.inner_text('#total')
 for cur in ['USD','EUR']:
  t.select_option('select',cur)
  assert '19.99' in t.inner_text('#total')
 for n in range(4,12):t.locator('input:not(:checked)').first.check() if n<=10 else t.locator('input:not(:checked)').first.click()
 assert t.locator('input:checked').count()==10
 assert not errors,errors
 print('PASS 75 pages, 2 viewports, selection, limit, currency')
 b.close()
