"""Run on a private combined review bundle. Derive ranges from page headings, independently of JS."""
import re,sys,pathlib,fitz
folder=pathlib.Path(sys.argv[1])
def read(name):
 with fitz.open(folder/(name+'.pdf')) as doc:
  pages=[page.get_text().strip() for page in doc]
  assert all(pages) and 'numbeo' not in ' '.join(pages).lower()
  return pages
def key(t):return re.sub('[^A-Z0-9]','',t.upper())
def check(pages):
 chapters=[]
 for i,t in enumerate(pages[2:],3):
  m=re.match(r'^(\d{2}[A-Z]?)\. (.+)',t)
  if m and not (m[1]=="19B" and chapters and chapters[-1][1]=="19B"):chapters.append((i,m[1],m[2]))
 assert len(chapters)>=30 and chapters[-1][1]=='20'
 result=[]
 for k,(start,code,title) in enumerate(chapters):
  end=chapters[k+1][0]-1 if k+1<len(chapters) else len(pages)
  span=str(start) if end==start else f'{start}-{end}'
  result.append((code,title,span))
  assert f'Page {start} of {len(pages)}' in pages[start-1]
 return result
def compare(index,rows):
 lines=index.splitlines()
 for code,title,span in rows:
  i=next(i for i,line in enumerate(lines) if line==code and key(title) in key(' '.join(lines[i+1:i+4])))
  assert key(title) in key(' '.join(lines[i+1:i+4])),(code,title,lines[i:i+4])
  assert span in lines[i+2:i+5],(code,span,lines[i:i+5])
for name in ['none','retiree','nomad']:
 pages=read(name)
 rows=check(pages)
 compare(pages[1],rows)
 codes={row[0] for row in rows}
 assert '00' in codes
 assert ('09B' in codes)==(name!='retiree')
 assert ('09' in codes)==('07B' in codes)==(name!='nomad')
 assert '18D' not in codes
 with fitz.open(folder/(name+'.pdf')) as pdf:
  links={link.get('page',-1)+1 for link in pdf[1].get_links()}
  for _,_,span in rows:assert int(span.split('-')[0]) in links,span
  for page in pdf:
   blocks=page.get_text('blocks')
   for i,block in enumerate(blocks):
    if 'FIELD NOTES   /' in block[4]:
     assert block[1]-max(b[3] for b in blocks[:i])>20,(name,page.number)
   for link in page.get_links():
    assert 'numbeo' not in link.get('uri','').lower()
   # Enlarge the inspection surface to catch lines clipped by the original media box.
   width=page.rect.width
   page.set_mediabox(fitz.Rect(0,0,width+250,page.rect.height))
   assert all(0<=w[0]<w[2]<=width and 0<=w[1]<w[3]<=page.rect.height+1 for w in page.get_text('words')),(name,page.number)
 if name!='retiree':
  remote=next(p for p in pages if p.startswith('09B.'))
  runway=re.search(r'SIX-MONTH RUNWAY\n(\$[0-9,]+)',pages[0]).group(1)
  assert runway in remote and runway in pages[2]
 print(name,len(pages),len(rows),'sections')
 if name=='none':
  standard=rows
  total=len(pages)
for name,count in [('contents',1),('preview',6)]:
 pages=read(name)
 assert len(pages)==count
 compare(pages[-1],standard)
 assert str(total) in pages[0]
 print(name,len(pages),len(standard),'standard sections matched')
