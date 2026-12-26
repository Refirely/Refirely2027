"""Check the saved artwork, text, form fields and pagination of all five review sets."""
from pathlib import Path
import re,sys,fitz,subprocess
root=Path(sys.argv[1])
for country,code in [('Spain','EUR'),('Thailand','THB'),('Colombia','COP'),('Malaysia','MYR'),('Greece','EUR')]:
 paths=[root/country/f'{country}-{kind}.pdf' for kind in ('Master','Preview','Contents')]
 master,preview,index=map(fitz.open,paths)
 chapters=[n for level,title,n in master.get_toc() if level==1]
 assert len(chapters)==14 and len(preview)==6 and len(index)==1
 assert preview[-1].get_text()==index[0].get_text()
 assert 'Money in '+country in master[chapters[6]-1].get_text()
 assert code in master[chapters[6]-1].get_text().splitlines()
 assert 'Places to compare in '+country in master[chapters[9]-1].get_text()
 for a,b in zip(chapters,chapters[1:]+[len(master)+1]):
  assert (str(a) if b==a+1 else f'{a}–{b-1}') in index[0].get_text().splitlines()
 for doc in (master,preview,index):
  for page in doc:
   text=page.get_text()
   assert not re.search(r'(?i)\bl\s*i\s*s\s*b\s*o\s*a\b|Lisbon|Numbeo|\x00|\ufffd',text),(doc.name,page.number+1)
   assert all(g[1]!=0 for s in page.get_texttrace() for g in s['chars']),(doc.name,page.number+1)
 if country=='Thailand':
  alltext=''.join(p.get_text() for p in master)
  assert 'ผัดไทย' in alltext and '฿' in alltext
 subprocess.run([sys.executable,'tools/check-atlas.py',paths[0]],check=True)
