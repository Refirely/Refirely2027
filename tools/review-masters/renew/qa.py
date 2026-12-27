"""Run from private working directory with originals under Originals/<country-id>.pdf."""
from pathlib import Path as P
import hashlib, json, re
import fitz

root=P(__file__).resolve().parents[3]
manifest=json.loads((root/'ops/renew30-review.json').read_text())
files={k:(P('Originals')/(k+'.pdf'),v['before']) for k,v in manifest.items()}
import sys
records=json.load(open(root/'src/data/dossierCorrections.json'))
def dest(l):
 return l.get('page',-1)+1 if l['kind']==1 else int(l.get('page',-1)) if l['kind']==4 else -1
def verify(k):
 d=fitz.open('Masters/'+k+'.pdf')
 s=[n for l,t,n in d.get_toc() if l==1];assert len(s)==14
 links=sorted([l for l in d[1].get_links() if 150<l['from'].y0<790],key=lambda l:l['from'].y0)
 assert [dest(l) for l in links]==s,(k,s,[dest(l) for l in links])
 assert [int(w[4]) for w in sorted(d[1].get_text('words'),key=lambda w:w[1]) if w[0]>510 and 165<w[1]<803 and w[4].isdigit()]==s,k
 fields=set()
 for p in d:
  n=p.number+1
  if n>2:
   assert 2 in [dest(l) for l in p.get_links()],(k,n,'return')
   f=[w[4] for w in p.get_text('words')if w[0]>525 and w[1]>812 and w[4].isdigit()]
   assert f==[f'{n:03}'],(k,n,f)
  if n in s[2:4]:
   t=' '.join(p.get_text().split());r=records[k]
   for c in ([a['text'] for a in r['cards']] if n==s[2] else [r['tax'],r['care'],r['cost']]):assert ' '.join(c.split()) in t,(k,n,c[:20])
   ll=[l['bbox']for b in p.get_text('dict',flags=0)['blocks'] for l in b['lines']]
   for j,(x,y,X,Y) in enumerate(ll):
    assert 0<=x<X<=612 and 0<=y<Y<=864
    for u,v,U,V in ll[:j]:assert min(Y,V)-max(y,v)<=4 or min(X,U)-max(x,u)<=3,(k,n,(x,y,X,Y),(u,v,U,V))
   if k in ('turkey','indonesia','portugal','greece'):p.get_pixmap(matrix=fitz.Matrix(.65,.65)).save(k+str(s.index(n))+'.png')
  for w in p.widgets():
   assert w.field_name not in fields
   fields.add(w.field_name);w.field_value='Test';w.update()
 assert len(fields)==61,(k,len(fields))
 with fitz.open(stream=d.tobytes(),filetype='pdf') as copy:assert sum(w.field_value=='Test' for p in copy for w in p.widgets())==61
 print(k,len(d),'PASS',flush=True)
errors=[]
for k in sys.argv[1:]:
 try:verify(k)
 except Exception as e:errors.append(k);print(k,'FAIL',repr(e),flush=True)
if errors:sys.exit(1)
