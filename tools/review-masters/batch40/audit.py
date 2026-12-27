from pathlib import Path as P
from PIL import Image
import fitz,json,re
d=json.load(open('records.json'))
out=Image.new('RGB',(1080,1540),'white')
for i,(k,r) in enumerate(d.items()):
 p=P('Revised')/(r['name']+'-Master-v1.0.pdf')
 if not p.exists():continue
 doc=fitz.open(p)
 ts=[page.get_text() for page in doc]
 assert len(doc)>=82 and len(doc.embfile_names())==6
 for q,t in enumerate(ts):
  for v in ['Numbeo','Expatistan','InterNations','□','�','Portugal','BrazIl','Croatia','Mauritius','Cyprus','Uruguay','Lisbon','Bansko','Kraków','Tbilisi','Buenos Aires','Dominican Republic','Indonesia','Bariloche','online checkout','draft','FIND OUT LOCALLY']:
   if v.lower() in t.lower() and v.lower() not in str(r).lower():print(k,q+1,v)
 for ix,page in enumerate([0,1,next(j for j,t in enumerate(ts) if 'AT THE TABLE' in t)]):
  pix=doc[page].get_pixmap(matrix=fitz.Matrix(.29,.29),alpha=False)
  out.paste(Image.frombytes('RGB',(pix.width,pix.height),pix.samples),((i%2)*540+ix*180,(i//2)*308))
out.save('audit.jpg')
