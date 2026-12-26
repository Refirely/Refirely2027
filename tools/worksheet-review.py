"""Private Portugal combined Master layout experiment. Preserve pagination and annotations."""
import fitz,sys
from pathlib import Path
src,dest=map(Path,sys.argv[1:])
assert src!=dest and not dest.exists()
d=fitz.open(src)
assert 'Portugal' in d[0].get_text() and len(d)==43
tasks=[
 (7,'CONSULAR SUBMISSION','Document planner','Work back from your appointment',
  'List the records your consulate asks for. Check validity dates before paying for legalisation or translation.',
  ['Record to check','When to request','Expiry or deadline'],['Passport validity','Police certificate','Proof of income','Health insurance','Civil records'],
  'Which document takes longest to obtain?','Start with the slowest record, then schedule documents with shorter validity periods.'),
 (10,'Trial Stay Strategy','Trial stay','Try an ordinary week',
  'Use two possible bases. Compare everyday routines at the hours you would actually leave home.',
  ['Activity','First neighbourhood','Second neighbourhood'],['Walk to groceries','Door to nearest clinic','Evening noise','Internet call test','Cost of a normal day'],
  'What would make you rule out one location?','Test both places on a working day and a weekend before comparing your notes.'),
 (20,'EXPAT NEIGHBORHOOD','Housing','Compare the true cost of two homes',
  'Enter quotes in euros. Use the same lease duration for both homes and check what the rent already covers.',
  ['Monthly cost in EUR','First home','Second home'],['Advertised rent','Power and water','Internet','Local transport','Monthly total'],
  'How much cash is due before you get the keys?','Keep a refundable deposit separate from monthly spending. Record it in your moving budget.'),
 (27,'GROCERIES VS.','Food budget','Price your own weekly basket',
  'Record seven days of actual spending. Compare a week of home cooking with one that includes more meals out.',
  ['Weekly cost in EUR','Home cooking','More dining out'],['Markets and groceries','Imported staples','Cafes and restaurants','Delivery and tips','Weekly total'],
  'What is your monthly allowance in euros?','Multiply your preferred weekly total by 52 and divide by 12 for a monthly estimate.'),
 (39,'Key Government Agencies','Research log','Keep a record of the rules you checked',
  'Note which authority answered your question and when you need to check again. Keep copies of the official guidance.',
  ['Topic','Authority or source','Date to recheck'],['Immigration route','Right to work','Tax residence','Healthcare access','Licence recognition'],
  'Which question still needs a written answer?','Use the source links in chapter 19C as a starting point. Confirm the rule for your own circumstances.')
]
navy=(.09,.19,.32);teal=(.01,.43,.41);gray=(.25,.35,.44);white=(1,1,1)
for number,anchor,tag,title,desc,cols,labels,prompt,tip in tasks:
 p=d[number-1]
 assert anchor in p.get_text()
 y=max([b[3] for b in p.get_text('blocks') if b[3]<790]+[r['rect'].y1 for r in p.get_drawings() if r['rect'].y1<790])+36
 assert y+524<789
 def box(x,t,w,h,color):p.draw_rect(fitz.Rect(x,y+t,x+w,y+t+h),color=None,fill=color)
 def line(x,t,copy,size=11,bold=False,color=navy):
  font='hebo' if bold else 'helv'
  assert x+fitz.get_text_length(copy,fontname=font,fontsize=size)<559
  p.insert_text((x,y+t),copy,fontname=font,fontsize=size,color=color)
 def body(x,t,copy,width=489):
  assert p.insert_textbox(fitz.Rect(x,y+t,x+width,y+t+39),copy,fontname='helv',fontsize=11,color=gray,lineheight=1.35)>=0
 def field(x,t,w,h,name):
  f=fitz.Widget();f.field_type=fitz.PDF_WIDGET_TYPE_TEXT;f.field_name=f'p{number}_{name}';f.field_label=name
  f.rect=fitz.Rect(x,y+t,x+w,y+t+h);f.fill_color=white;f.border_color=(.75,.83,.86);f.border_width=.7;f.text_fontsize=10;f.text_color=navy;f.text_maxlen=23 if w<180 else 80
  p.add_widget(f)
 box(40,0,515,4,teal)
 line(40,26,'WORKSHEET    /    '+tag.upper(),9,True,teal)
 line(40,57,title,20,True)
 body(40,70,desc)
 box(40,111,515,31,navy)
 for x,c in zip([50,226,394],cols):line(x,131,c,10,True,white)
 for i,l in enumerate(labels):
  t=142+38*i;box(40,t,515,38,(.94,.97,.98) if i%2==0 else (.97,.98,.99))
  line(50,t+23,l,10,True)
  for j,x in enumerate([218,386]):field(x,t+6,160,26,l+' - '+cols[j+1])
 line(40,363,prompt,12,True)
 field(40,376,515,31,prompt)
 box(40,424,515,67,(.90,.97,.95));line(52,442,'PLANNING TIP',9,True,teal);body(52,450,tip)
 line(40,514,'Type in the boxes or print this page. Save a private copy. Totals are entered manually.',9,False,gray)
d.save(dest,garbage=3,deflate=True)
with fitz.open(dest) as check:
 assert sum(len(list(p.widgets())) for p in check)==55
 assert len(check[1].get_links())==len(d[1].get_links())
 check[19].get_pixmap(matrix=fitz.Matrix(.8,.8)).save('/tmp/worksheet.png')
