"""Check the actual saved Portugal preview. Does not modify the preview."""
import sys,fitz
doc=fitz.open(sys.argv[1])
chapters=[p for level,title,p in doc.get_toc() if level==1]
assert len(chapters)==14
refs={p.xref:p.number+1 for p in doc}
def destinations(page):
 for link in page.get_links():
  kind,value=doc.xref_get_key(link['xref'],'Dest')
  if kind=='array':yield refs[int(value.strip('[]').split()[0])]
assert list(destinations(doc[1]))==[2]+chapters
fields=set()
for page in doc:
 assert page.get_text().strip()
 if page.number>1:assert 2 in destinations(page)
 for widget in page.widgets():
  assert widget.field_name not in fields and not widget.field_value
  fields.add(widget.field_name)
  widget.field_value='Test';widget.update()
 spans=[line for block in page.get_text('dict',flags=0)['blocks'] for line in block['lines']]
 for i,item in enumerate(spans):
  x,y,X,Y=item['bbox']
  assert 0<=x<X<=page.rect.width and 0<=y<Y<=page.rect.height,(page.number,item)
  for prev in spans[:i]:
   u,v,U,V=prev['bbox']
   assert min(Y,V)-max(y,v)<=4 or min(X,U)-max(x,u)<=3,(page.number,item,prev)
assert len(fields)==55
with fitz.open(stream=doc.tobytes(),filetype='pdf') as copy:
 assert sum(w.field_value=='Test' for page in copy for w in page.widgets())==55
print(len(doc),'pages, 14 chapter links,',len(doc.get_toc()),'bookmarks, 55 fields passed')
