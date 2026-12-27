from pathlib import Path as P
from playwright.sync_api import sync_playwright
import json
site=P('site')
def serve(route):
 path=route.request.url.split('local.test/')[-1].split('?')[0]
 if not route.request.url.startswith('https://local.test/') or route.request.method!='GET':return route.abort()
 f=site/path
 if path.startswith('country/'):f=site/'index.html'
 if f.is_file():return route.fulfill(path=str(f))
 return route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(reduced_motion='reduce')
 p.route('**/*',serve);p.on('pageerror',lambda e:print('ERR',str(e)[:100],flush=True))
 for k,r in json.load(open('../../ref/src/data/fiveEditions.json')).items():
  p.goto('https://local.test/country/'+k,wait_until='domcontentloaded',timeout=120000)
  p.get_by_text('Transport fares',exact=True).first.wait_for(timeout=50000)
  t=' '.join(p.locator('body').inner_text().split());P(k+'.page').write_text(t)
  for q in [r['overview'],r['tax'],r['checks'][1],r['costCheck'],r['social']]:
   assert ' '.join(q.split()) in t,(k,q[:40])
  assert p.locator('[data-guide-text]').all_text_contents()==[c['text'] for g in r['fieldGuide'] for c in g['cards']]
  print(k,'PASS',flush=True)
