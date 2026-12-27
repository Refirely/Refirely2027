import fitz,re,json,subprocess,hashlib,sys
from pathlib import Path as P
out=P('Revised');out.mkdir(exist_ok=True)
info=json.load(open('records.json'))
notice='''ReFIREly Master v1.0 | Sources and reuse
Illustrations generated for the ReFIREly project. Flag artwork via Flagpedia https://flagpedia.net/download
Foreign, Commonwealth & Development Office, travel advice and living abroad guidance. Contains public sector information licensed under the Open Government Licence v3.0.
https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
World Bank, World Development Indicators. Population ages by sex (2024), indicators SP.POP.*.5Y and female share. Adapted into ratios by ReFIREly under CC BY 4.0. https://creativecommons.org/licenses/by/4.0/
https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators
World Bank WDI, CC BY 4.0. ReFIREly also derived monthly household consumption, price levels and direct healthcare shares from the series and years identified in chapters 4, 8 and 14. World Bank WDI 2024. Urban population SP.URB.TOTL.IN.ZS, population aged 65+ SP.POP.65UP.TO.ZS, consumer price inflation FP.CPI.TOTL.ZG and internet use IT.NET.USER.ZS. Figures rounded by ReFIREly under CC BY 4.0. https://creativecommons.org/licenses/by/4.0/
Planning amounts are illustrative assumptions, not market data.
Linked sources remain with their respective publishers. No endorsement is implied.
'''
for k in sys.argv[1:]:
 r=info[k];c=r['name'];folder=P('ready')/c
 d=fitz.open(folder/(c+'-Master.pdf'))
 pages=[p.get_text() for p in d];text='\n'.join(pages);P(k+'.extracted').write_text(text)
 toc=[p for l,t,p in d.get_toc() if l==1]
 assert len(toc)==14
 for term in ['PRIVATE REVIEW','Private draft','Numbeo','InterNations','Expatistan','internal index','□','�','Lisboa','Portugal','/100','Unverified','0% Tax','3.5% Retail','$150,000','no tax','Cost of living index']:
  if term.lower() in text.lower():print(c,'FLAG',term,flush=True)
 assert all(s.lower() in text.lower() for s in ['Population by age','Your social calendar','AT THE TABLE','HERITAGE','LOCAL ECONOMY','ON THE MOVE','LANDSCAPE','CULTURE'])
 assert set(q['url'] for q in r['refs'])=={l['uri'] for p in d for l in p.get_links() if l.get('uri')}
 pdfs=[d,fitz.open(folder/(c+'-Preview.pdf')),fitz.open(folder/(c+'-Contents.pdf'))]
 assert len(pdfs[1])==6 and len(pdfs[2])==1 and pdfs[1][-1].get_text()==pdfs[2][0].get_text()
 for a,b in zip(toc,toc[1:]+[len(d)+1]):assert (str(a) if b==a+1 else f'{a}–{b-1}') in pdfs[2][0].get_text().splitlines(),(c,a,b)
 for doc,role in zip(pdfs,['Master','Preview','Contents']):
  for file in P('../V1/Notices').glob('*.txt'):
   if file.name in ['figtree.txt','outfit.txt']:continue
   body=(notice+'\n'+'\n'.join(q['label']+'  '+q['url'] for q in r['refs'])).encode() if file.name=='Sources.txt' else file.read_bytes()
   doc.embfile_add(file.name,body)
  result=out/f'{c}-{role}-v1.0.pdf'
  doc.save(result,garbage=3,deflate=True)
  assert len(fitz.open(result).embfile_names())==6
  if role=='Master':
   print(c,len(d),len(r['refs']),hashlib.sha256(result.read_bytes()).hexdigest(),flush=True)
   subprocess.run(['python','validate.py',result],check=True)
