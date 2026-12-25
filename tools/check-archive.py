"""Offline commercial edition previews. Run from the project root. Private output only."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile
import fitz
from playwright.sync_api import sync_playwright
os.umask(0o077)
import base64
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 js=pathlib.Path(tmp)/'batch.js'
 entry="""import {INITIAL_COUNTRIES} from './src/data/countries';
 import {archiveEdition} from './src/utils/archiveEdition';
 const pt=INITIAL_COUNTRIES.find(c=>c.id==='portugal');
 window.issue=()=>archiveEdition({...pt,tagline:'Portugal archive test',costOfLiving:{...pt.costOfLiving,monthlyBudgetSingleUSD:1997}},'v2.7.1','2026-12-25',console.log);"""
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
 files=a.evaluate('issue()')['files']
 assert set(files)=={'master','preview','contents'}
 for k,v in files.items():
  doc=fitz.open(stream=base64.b64decode(v),filetype='pdf')
  text=' '.join(page.get_text() for page in doc)
  print(k,len(doc),text[:80],flush=True)
  assert 'v2.7.1' in text and '@gmail.com' not in text
  if k=='master':
   assert '1,997' in text and 'Portugal archive test' in text
   doc[0].get_pixmap(matrix=fitz.Matrix(.6,.6)).save(str(pathlib.Path(tmp)/'cover.png'))
 b.close()
