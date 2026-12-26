import fitz,sys
from pathlib import Path
r=Path(sys.argv[1])
assert len(list(r.glob("*/*.pdf")))==18
d=fitz.open(r/'Compare-16.pdf')
assert len(d)==16
assert {x['page'] for x in d[1].get_links()}==set(range(2,16))
assert all(x['page']==15 for x in d[0].get_links())
assert all(p.get_links()[0].get('page')==1 for p in list(d)[2:])
def flags(p):
 found=[x for x in p.get_image_info() if x['width']==320 and x['height'] in [160,213]]
 for im in found:
  a,b,c,e=im["bbox"]
  assert abs((c-a)/(e-b)-320/im["height"])<0.025,(p.number,im)
 return found
for p in d:
 assert len(flags(p))>=4,(p.number,len(flags(p)))
 assert not any(t in p.get_text() for t in ['NaN','undefined','\x00','\ufffd'])
 for item in p.get_texttrace():
  x,y,x2,y2=item['bbox']
  assert x>=0 and y>=0 and x2<=p.rect.width+1 and y2<=p.rect.height+1
print('16 comparison pages OK')
count=0
for f in r.glob('*/*.pdf'):
 doc=fitz.open(f)
 for p in doc:
  assert len(flags(p))==1,(f,p.number,len(flags(p)))
  count+=1
 if 'Preview' in f.name:
  assert len(doc)==6 and doc[-1].get_text()==fitz.open(str(f).replace('Preview','Contents'))[0].get_text()
print('country pages with flags',count)
