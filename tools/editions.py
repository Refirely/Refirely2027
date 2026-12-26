"""Offline commercial edition previews. Run from the project root. Private output only."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile
import fitz
from playwright.sync_api import sync_playwright
os.umask(0o077)
out=pathlib.Path(sys.argv[1]).resolve()
assert not out.is_relative_to(pathlib.Path.cwd())
out.mkdir(exist_ok=True)
subprocess.run(['npm','run','editions','--','--check'],check=True)
requested=set(sys.argv[2:])
history=json.loads(pathlib.Path('src/data/editionHistory.json').read_text())
if not requested or not requested<=history.keys():sys.exit('Specify one or more known country IDs after the private output directory.')

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 js=pathlib.Path(tmp)/'batch.js'
 entry="""import {INITIAL_COUNTRIES as all} from './src/data/countries';
 import {generateCountryDossierPdf as generate} from './src/utils/exportCountryDossierPdf';
 import {generateDossierContentsPdf,generateDossierPreviewPdf} from './src/utils/exportDossierPreviewAndContentsPdf';
 import {getCountryDossierFreshness} from './src/utils/dossierFreshness';
 window.countries=all.map(c=>({id:c.id,name:c.name,version:getCountryDossierFreshness(c.id,c.name,c.lastVerified).editionVersion,
 single:c.costOfLiving.monthlyBudgetSingleUSD,couple:c.costOfLiving.monthlyBudgetCoupleUSD}));
 window.issue=({id,variant,pages})=>{
 const country=all.find(c=>c.id===id);
 const options=new Proxy({},{get:(_,key)=>key==='includeCustomisedForYou'?!['none','contents','preview','nomad','retiree'].includes(variant):!['includePersonalReadinessAndJournal','includeCommunityAndMeetups'].includes(key)});
 if(variant==='contents')return generateDossierContentsPdf(country,options,pages);
 if(variant==='preview')return generateDossierPreviewPdf(country,options,pages);
 return generate({country,focus:['nomad','retiree'].includes(variant)?variant:'both',currentUserId:'commercial',commercialEdition:true,threads:[],meetups:[],buyerNationality:all.find(c=>c.id===variant)?.name||'none',options});};
"""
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
 rows=[r for r in a.evaluate('countries') if r['id'] in requested]
 assert len(rows)==len(requested)
 # A change to one destination must not invalidate every other destination.
 renderer=hashlib.sha256()
 for name in ['tools/editions.py','src/utils/readingPaths.ts','src/utils/plannerSheets.ts','src/data/plannerSheets.json','src/data/countryNomadProfiles.ts','package.json','src/utils/exportCountryDossierPdf.ts','src/utils/exportDossierPreviewAndContentsPdf.ts','src/utils/pdfVisualCharts.ts','src/utils/pdfScriptFonts.ts','src/utils/exportBrandLogo.ts']:
  renderer.update(pathlib.Path(name).read_bytes())
 template=renderer.hexdigest()
 for row in rows:
  key=row['id']
  assert re.fullmatch('[a-z0-9-]+',key)
  row['research']=history[key]
  image=pathlib.Path('public/assets/countries')/(key+'.jpg')
  template=hashlib.sha256(renderer.digest()+(image.read_bytes() if image.exists() else b'')).hexdigest()
  row['template']=template
  folder=out/key/(row['version']+'-'+history[key]['hash'][:12])/template[:12]
  folder.mkdir(parents=True,exist_ok=True)
  manifest=folder/'manifest.json'
  cached=json.loads(manifest.read_text()) if manifest.exists() else {}
  row['files']={}
  origins=list(dict.fromkeys(v.strip() for v in os.getenv('DOSSIER_PASSPORTS','').split(',') if v.strip()))
  if any(origin not in history for origin in origins):raise ValueError('Unknown passport country')
  for variant in ['none',*(['retiree','nomad'] if os.getenv('DOSSIER_PATHS')=='1' else []),*origins,'preview','contents']:
   dest=folder/(variant+'.pdf')
   old=cached.get('files',{}).get(variant,{})
   if not dest.exists() or old.get('sha256')!=hashlib.sha256(dest.read_bytes()).hexdigest():
    with a.expect_download(timeout=180000) as d:
     a.evaluate('args=>issue(args)',dict(id=key,variant=variant,pages=row['files'].get('none',{}).get('pages')))
    scratch=dest.with_suffix('.part'+str(os.getpid()))
    d.value.save_as(scratch)
    scratch.replace(dest)
    d.value.delete()
   with fitz.open(dest) as doc:
    assert not doc.needs_pass and all(page.get_text().strip() for page in doc)
    if variant not in ('contents','preview'):assert len(doc)>10
    if variant=='contents':assert len(doc)==1
    row['files'][variant]=dict(pages=len(doc),sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
    print(key,row['version'],variant,len(doc),dest,flush=True)
  manifest.write_text(json.dumps(row,indent=2,ensure_ascii=False))
 b.close()
