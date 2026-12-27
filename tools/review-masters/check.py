from scan import *
from PIL import Image
life=json.load(open('../ref/src/data/life.json'));proof=Image.new('RGB',(900,1100),'white')
for i,row in enumerate(rows):
 cid=row['id'];doc=fitz.open('Final/'+cid+'.pdf')
 chapters=[x[2] for x in doc.get_toc() if x[0]==1]
 assert len(chapters)==14 and chapters[11]-chapters[10]==(13 if os.getenv("ADULT_REVIEW")=="1" else 12)
 assert [int(w[4]) for w in doc[1].get_text('words') if w[0]>520 and w[1]<800 and w[4].isdigit()]==chapters
 assert [l['page']+1 for l in doc[1].get_links() if l['page']!=1]==chapters
 for v in life[cid]['ratios']:assert '%.1f'%v in doc[chapters[10]].get_text()
 fields=[];warn=[]
 for j,p in enumerate(doc):
  s=p.get_text()
  if j:assert str(j+1).zfill(3) in s and any(l.get('page')==1 for l in p.get_links()),(cid,j)
  if re.search(r'numbeo|interNations|/ 100(?!,)|score ·|/ 5 |□|�',s,re.I):warn.append(j+1)
  if chapters[10]-1<=j<chapters[11]-1:
   im=p.get_pixmap(matrix=fitz.Matrix(.3,.3))
   if j==chapters[10]-1:proof.paste(Image.frombytes('RGB',(im.width,im.height),im.samples).crop((0,30,180,250)),(180*(i%5),220*(i//5)))
  for w in p.widgets():fields.append(w.field_name);w.field_value='Test';w.update()
 assert len(set(fields))==61
 q=fitz.open(stream=doc.tobytes(),filetype='pdf')
 assert [w.field_value for p in q for w in p.widgets()]==['Test']*61
 print(cid,len(doc),chapters[10],chapters[11]-1,len(fields),warn,flush=True)
proof.save('proof.jpg')
