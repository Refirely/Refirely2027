from pathlib import Path as P
import fitz,json,hashlib,re,sys
from PIL import Image
d=json.load(open('../../ref/src/data/fiveEditions.json'))
gallery=Image.new('RGB',(5*159,5*224),'white')
for row,(k,r) in enumerate(d.items()):
 c=r['name'];f=P('Final')/(c+'-Master-v1.0.pdf')
 doc=fitz.open(f);pages=[p.get_text() for p in doc]
 def norm(x):return re.sub('[^a-z0-9]','',x.lower())
 t=norm(' '.join(pages))
 missing=[s[:28] for s in [r['tax'],r['overview'],r['social'],r['checks'][1],r['costCheck'],*r['dishes'],*r['kitchen']] if norm(s) not in t]
 print(c,len(doc),len(doc.embfile_names()),'missing',missing,flush=True)
 for i,p in enumerate(pages):
  if any(z in p.lower() for z in ['□','�','internal index','80%+', 'visa insurance mandatory','private draft','numbeo','90-day supply','lisboa tram','universal coverage','very safe']):print('unexpected',c,i+1)
 for col,j in enumerate([0,1,next(i for i,p in enumerate(pages) if 'AT THE TABLE' in p),next(i for i,p in enumerate(pages) if 'POPULATION BY AGE' in p),next(i for i,p in enumerate(pages) if 'YOUR SOCIAL CALENDAR' in p)]):
  pix=doc[j].get_pixmap(matrix=fitz.Matrix(.257,.257),alpha=False)
  gallery.paste(Image.frombytes('RGB',(pix.width,pix.height),pix.samples),(col*159,row*224))
gallery.save('visual.jpg',quality=88)
