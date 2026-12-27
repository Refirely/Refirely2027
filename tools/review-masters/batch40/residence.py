from pathlib import Path as P
import json,threading,http.server,os
from playwright.sync_api import sync_playwright
class Serve(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path.startswith('/country/'):self.path='/index.html'
  super().do_GET()
os.chdir('reviewsite')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Serve)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 p=b.new_page(reduced_motion='reduce')
 p.on('pageerror',lambda e:print('ERR',e.stack[:270],flush=True))
 for k,r in json.load(open('../records.json')).items():
  p.goto('http://127.0.0.1:'+str(srv.server_port)+'/country/'+k,wait_until='domcontentloaded',timeout=120000)
  p.locator('[data-guide-text]').first.wait_for(state='attached',timeout=70000)
  t=' '.join(p.locator('body').inner_text().split())
  P('../'+k+'.last').write_text(t)
  for q in [r['overview'],r['tax'],r['checks'][1],r['costCheck'],r['social'],r['landmark'],'Climate and seasonal planning','Export Master Dossier PDF (v1.0)']:
   assert ' '.join(q.split()) in t,(k,q[:40])
  assert 'Numbeo' not in t and 'BGN - Pegged' not in t
  assert p.locator('[data-guide-text]').all_text_contents()==[c['text'] for g in r['fieldGuide'] for c in g['cards']]
  p.locator('button[title="Visas, Residency & Qualification Rules"]').first.evaluate('(x)=>x.click()')
  p.locator('[data-residence-review]').wait_for(timeout=12000)
  assert p.locator('[data-residence-card]').all_text_contents()==[c['text'] for g in r['fieldGuide'] if g['chapter']==3 for c in g['cards']]
  assert p.locator('[data-residence-review] a').count()>0
  assert r['residence'] in p.locator('[data-residence-review]').inner_text()
  print(k,'PASS',flush=True)
 b.close()
