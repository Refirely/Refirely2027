"""Offline commercial edition previews. Run from the project root. Private output only."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile
import fitz
from playwright.sync_api import sync_playwright
os.umask(0o077)
out=pathlib.Path(sys.argv[1]).resolve()
assert not out.is_relative_to(pathlib.Path.cwd())
out.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 js=pathlib.Path(tmp)/'batch.js'
 entry="""import {INITIAL_COUNTRIES as all} from './src/data/countries';
 import {generateCountryDossierPdf as generate} from './src/utils/exportCountryDossierPdf';
 window.countries=all.map(({id,name})=>({id,name}));
 window.issue=id=>generate({country:all.find(c=>c.id===id),currentUserId:'commercial',
 commercialEdition:true,threads:[],meetups:[],buyerNationality:'none',
 options:new Proxy({},{get:(_,key)=>!['includePersonalReadinessAndJournal','includeCustomisedForYou','includeCommunityAndMeetups'].includes(key)})});"""
 subprocess.run(['node_modules/.bin/esbuild','--bundle','--platform=browser','--define:import.meta.env={}','--outfile='+str(js)],input=entry,text=True,check=True)
 # Use jsPDF's faster lossless PNG compression in this private batch only.
 js.write_text(js.read_text().replace('"SLOW"', '"FAST"').replace('SLOW: "FAST"', 'SLOW: "SLOW"'))
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 a=b.new_page()
 def serve(route):
  url=route.request.url
  if url=='http://localhost/':return route.fulfill(body='<html><body></body></html>',content_type='text/html')
  path=(pathlib.Path('public')/url.split('localhost/')[-1]).resolve()
  if url.startswith('http://localhost/') and path.is_relative_to(pathlib.Path('public').resolve()) and path.is_file():return route.fulfill(path=path)
  route.abort()
 a.route('**/*',serve)
 a.goto('http://localhost/')
 a.add_script_tag(path=str(js))
 rows=a.evaluate('countries')
 assert len(set(r['id'] for r in rows))==209
 for n,row in enumerate(rows):
  key=row['id']
  assert re.fullmatch('[a-z0-9-]+',key)
  dest=out/(key+'.pdf')
  if not dest.exists():
   with a.expect_download(timeout=60000) as d:a.evaluate('id=>issue(id)',key)
   scratch=dest.with_suffix(".part"+str(os.getpid()))
   d.value.save_as(scratch)
   scratch.replace(dest)
   d.value.delete()
  with fitz.open(dest) as doc:
   assert len(doc)>10 and not doc.needs_pass
   assert all(page.get_text().strip() for page in doc)
   row.update(pages=len(doc),sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
  if n%10==0:print(n+1,key,len(dest.read_bytes()),flush=True)
 b.close()
 (out/'manifest.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False))
