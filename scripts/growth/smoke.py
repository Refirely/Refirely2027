from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import sys
root=Path('dist').resolve()
dest=Path(sys.argv[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 errors=[];tags=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:100]))
 def serve(r):
  u=urlsplit(r.request.url)
  if u.netloc=='www.googletagmanager.com':tags.append(u.path)
  if u.path=='/api/catalog':return r.fulfill(json={'products':[],'paused':[]})
  if u.netloc!='refirely.com':return r.abort()
  f=root/(u.path[1:]+('.html' if r.request.resource_type=='document' else ''))
  if root in f.resolve().parents and f.is_file():return r.fulfill(path=str(f))
  return r.abort()
 p.route('**/*',serve)
 p.set_default_timeout(90000)
 p.goto('https://refirely.com/country/portugal',wait_until='domcontentloaded')
 p.get_by_text('Analytics only',exact=True).wait_for()
 p.screenshot(path=str(dest/'consent.jpg'))
 assert not tags
 p.get_by_text('Analytics only',exact=True).click()
 p.wait_for_function("window.dataLayer.some(x=>x[1]==='country_view')")
 assert tags==['/gtag/js'],tags
 p.get_by_text('Get the guide →',exact=True).scroll_into_view_if_needed()
 p.screenshot(path=str(dest/'country.jpg'))
 assert p.evaluate('document.body.scrollWidth<=innerWidth')
 p.get_by_text('Get the guide →',exact=True).click()
 p.wait_for_function("window.dataLayer.some(x=>x[1]==='view_item')")
 assert not errors,errors
 print('Passed consent gating, country view, mobile width, dossier view')
 b.close()
