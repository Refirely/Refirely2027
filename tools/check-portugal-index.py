"""Run on a private Portugal bundle. Derive ranges from page headings, independently of JS."""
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
for name in ['none']+sys.argv[2:]:
 pages=read(name)
 rows=check(pages)
 compare(pages[1],rows)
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
