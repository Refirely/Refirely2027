import json,re,fitz,hashlib
from pathlib import Path as P
rows=json.load(open('../V1/manifest.json'))
notes={p.name:p.read_bytes() for p in P('../V1/Notices').glob('*.txt')}
assert len(notes)==8
for r in rows:
 path=P(r['path']);path.parent.mkdir(exist_ok=True)
 if r['role']=='none':
  doc=fitz.open('../V1/'+str(path));edits=[]
  for p in doc:
   changes=[]
   for b in p.get_text('dict',flags=0)['blocks']:
    for l in b.get('lines',[]):
     s=''.join(a['text'] for a in l['spans']).strip();t=''
     if s.startswith('Groceries index ·'):t='Groceries · Compare a weekly basket of staples.'
     if 'internal index:' in s:t='Compare hospital networks and cover for pre-existing conditions.'
     if 'Walkability and safety scores are editorial' in s:t='Compare monthly plans in USD. Test the walk home after dark.'
     if 'cheaper than Grab' in s:t='Guidance · Compare the full fare before booking. Check the'
     if t:
      span=l['spans'][0];x,y=span['origin'];size=min(11.5,span['size'],(561-x)/fitz.get_text_length(t,fontsize=1))
      assert size>=8.5,(path,s,size)
      p.add_redact_annot(l['bbox'],fill=False);changes.append(((x,y),t,size,span['color']))
   if changes:
    p.apply_redactions(images=0,graphics=0)
    for xy,t,size,c in changes:p.insert_text(xy,t,fontsize=size,color=fitz.sRGB_to_pdf(c))
    edits.append(p.number+1)
  print(path,edits,flush=True)
 else:
  master=fitz.open('Final/'+r['country']+'.pdf')
  doc=fitz.open();lo,hi=(0,5) if r['role']=='preview' else (1,1)
  doc.insert_pdf(master,from_page=lo,to_page=hi,links=False,widgets=False)
  doc.set_metadata({'title':'ReFIREly '+r['country']+' v1.0 '+r['role'],'author':'ReFIREly'})
 for k,b in notes.items():doc.embfile_add(k,b,filename=k,desc='ReFIREly sources and licence notices')
 doc.save(path,garbage=4,deflate=True);doc.close()
 d=fitz.open(path);assert len(d)==r['pages'] and all(d.embfile_get(k)==b for k,b in notes.items())
 if r['role']=='none':
  assert sum(1 for p in d for _ in p.widgets())==61
  assert [l['page']+1 for l in d[1].get_links() if l['page']!=1]==[v[2] for v in d.get_toc() if v[0]==1]
  for j in edits:d[j-1].get_pixmap(matrix=fitz.Matrix(.52,.52)).save(r['country']+str(j)+'.png')
 else:assert all(p.get_text()==master[lo+i].get_text() for i,p in enumerate(d))
 r['hash']=hashlib.sha256(path.read_bytes()).hexdigest()
 r['object']='editions/'+r['country']+'/v1.0/'+r['role']+'/'+r['hash']+'.pdf'
P('manifest.json').write_text(json.dumps(rows,indent=2))
