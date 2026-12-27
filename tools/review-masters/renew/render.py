"""Run from private working directory with originals under Originals/<country-id>.pdf."""
from pathlib import Path as P
import hashlib, json, re
import fitz

root=P(__file__).resolve().parents[3]
manifest=json.loads((root/'ops/renew30-review.json').read_text())
files={k:(P('Originals')/(k+'.pdf'),v['before']) for k,v in manifest.items()}
import sys
records=json.load(open(root/'src/data/dossierCorrections.json'))
P('Masters').mkdir(exist_ok=True)
paths=dict(OB='open-sans/OpenSans-Bold',OR='open-sans/OpenSans-Regular',NS='noto/NotoSerif-Bold')
paths={k:'/usr/share/fonts/truetype/'+v+'.ttf' for k,v in paths.items()}
fonts={k:fitz.Font(fontfile=v)for k,v in paths.items()}
ink=(.07,.17,.23);mute=(.27,.36,.44)
def lines(p):return [s for b in p.get_text('dict',flags=0)['blocks'] for l in b['lines'] for s in l['spans']]
def add(p,n,r,visa,accent):
 light=tuple(.93+.07*c for c in accent)
 def txt(x,y,t,z=12,f='OR',color=ink,width=510,rows=1):
  while True:
   ll=['']
   for w in t.split():
    a=(ll[-1]+' '+w).strip()
    if fonts[f].text_length(a,z)>width:ll.append(w)
    else:ll[-1]=a
   if len(ll)<=rows:break
   z-=.25
   assert z>=8,(t,ll)
  for s in ll:
   assert all(fonts[f].has_glyph(ord(c)) for c in s),s
   p.insert_text((x,y),s,fontname=f,fontfile=paths[f],fontsize=z,color=color)
   y+=z*1.42
 def box(x,y,w,h,c):
  p.draw_rect((x,y,x+w,y+h),fill=c,color=None,radius=.12)
 txt(42,45,'ReFIREly   /   '+r['name'].upper(),10,'OB',ink,287)
 txt(354,45,'03   /   ENTRY AND RESIDENCE' if visa else '04   /   RETIREMENT AND FIRE',10,'OB',accent,215)
 p.draw_line((42,62),(570,62),color=accent,width=1)
 txt(42,101,'RESIDENCE GUIDE' if visa else 'HOUSEHOLD PLANNING',10,'OB',accent)
 txt(42,144,r['title'] if visa else 'Costs, care and tax residence',26,'NS',ink,525)
 if visa:
  for j,c in enumerate(r['cards']):
   y=169+128*j
   box(42,y,528,119,light)
   txt(56,y+24,'0'+str(j+1),11,'OB',accent)
   txt(91,y+24,c['title'],13,'OB',accent,456)
   txt(91,y+46,c['text'],11.85,'OR',ink,461,5)
  if r['note']:txt(44,700,r['note'],11,'OB',mute,521,3)
  else:txt(44,700,'Filing dates and fees can vary by mission. Use the schedule for the office that will receive your application.',11,'OR',mute,510,3)
  refs=r['refs']
 else:
  for j,(title,text) in enumerate([('National reference',r['cost']),('Care at your destination',r['care']),('When residence can change',r['tax'])]):
   y=[172,436,578][j];box(42,y,528,128,light)
   txt(58,y+27,title,14,'OB',accent)
   txt(58,y+51,text,12,'OR',ink,491,5)
  txt(45,338,str(r['share'])+'%',22,'NS',accent)
  txt(157,334,'Direct household payments in 2023',13,'OB',ink,402)
  box(44,358,521,10,(.89,.92,.94));box(44,358,521*r['share']/100,10,accent)
  txt(45,391,'Share of national health spending paid out of pocket. Your personal share depends on eligibility, treatment and insurance.',11,'OR',mute,510,2)
  txt(43,732,'World Bank WDI  /  WHO health expenditure data  ·  CC BY 4.0  ·  ReFIREly calculations',10,'OR',mute,523)
  refs=r['sources']
 for j,ref in enumerate(refs):
  w=528/len(refs);x=42+w*j
  box(x,756,w-5,39,light);txt(x+8,780,ref['label'],10,'OB',accent,w-19)
  p.insert_link({'kind':2,'from':fitz.Rect(x,756,x+w-5,795),'uri':ref['url']})
 txt(42,840,'CONTENTS   +',9,'OB',accent)
 txt(215,840,'MASTER    /    v1.0    /    DEC 2026',9,'OB',mute)
 txt(546,840,f'{n:03}',10,'OB',ink)
 p.insert_link({'kind':1,'from':fitz.Rect(40,817,132,852),'page':1,'to':fitz.Point()})
def fix_indonesia(d):
 changes={
 'Jakarta (Bali: Denpasar) International':'Jakarta · Locate an emergency department in your insurer’s network.',
 'Sanur (Bali) Regional':'Sanur · Confirm where the clinic refers urgent cases after hours.',
 'Indonesia (Bali) University':'Denpasar · Ask the referral hospital about deposits and direct billing.',
 'Ubud (Bali) Private':'Ubud · Check the transfer time to a hospital with the required specialty.',
 'Arrive with a 90-day':'Before packing medicine, check the quantity permitted for each drug.',
 'physician summary letter':'Carry the original packaging, prescription and a signed doctor’s letter.',
 'In brief · English proficiency':'In brief · English use varies between neighbourhoods. While English is',
 'In Indonesia (Bali), the primary':'Indonesian is the national language. Balinese is also used in Bali (English is',
 'Reality headline · Moderately Safe':'After dark · Plan the return journey in Sanur before heading out.',
 '(Bali), with safe':'Use well-lit routes and arrange a ride if the path is isolated.',
 'How do foreign retirees open a local bank account in Indonesia':'How do foreign retirees open a bank account in Indonesia?',
 '(Bali)?':'',
 'Traveling as a retired couple in Indonesia (Bali)':'For couples in Indonesia, a slower itinerary can leave time for local routines.',
 'Provider examples · Top Domestic Private Insurers':'Private insurance · Compare provider networks in Indonesia',
 }
 for p in d:
  edits=[]
  for s in lines(p):
   t=s['text'].strip()
   val=next((v for key,v in changes.items() if t.startswith(key)),t.replace('Indonesia (Bali)','Indonesia').replace('Jakarta (Bali: Denpasar)','Jakarta').replace('Grab or Bolt','Grab or Gojek').replace('Grab, Bolt','Grab, Gojek'))
   if t.endswith('traditional Indonesia'):val=t[:-len('Indonesia')]+'Balinese'
   if t.startswith('(Bali) specialties.'):val='specialties.'
   if t==val:continue
   p.add_redact_annot(fitz.Rect(s['bbox'])+(0,3,0,-3),fill=False)
   edits.append((s,val))
  if edits:
   p.apply_redactions(images=0,graphics=0)
   for s,t in edits:
    if not t:continue
    f='OB' if 'Bold' in s['font'] else 'OR'
    z=min(s['size'],(542-s['origin'][0])/fonts[f].text_length(t,1))
    assert z>9,(z,t)
    p.insert_text(s['origin'],t,fontname=f,fontfile=paths[f],fontsize=z,color=fitz.sRGB_to_pdf(s['color']))

def make(k):
 r=records[k];path,h=files[k];assert hashlib.sha256(path.read_bytes()).hexdigest()==h
 d=fitz.open(path);toc=d.get_toc();starts=[n for a,b,n in toc if a==1];assert len(starts)==14
 a,b=starts[2:4]
 accent=tuple(c*.84 for c in fitz.sRGB_to_pdf(lines(d[2])[1]['color']))
 def shift(n):return n+(n>=a)+(n>=b)
 new=[shift(i)-(i in [a,b]) for i in starts]
 p=d[1];links=sorted([l for l in p.get_links() if 150<l['from'].y0<790],key=lambda l:l['from'].y0)
 assert len(links)==14
 for l in links:p.delete_link(l)
 words=sorted([w for w in p.get_text('words')if w[0]>510 and 165<w[1]<803 and w[4].isdigit()],key=lambda w:w[1])
 assert [int(w[4]) for w in words]==starts
 for w in words:p.add_redact_annot(fitz.Rect(w[:4])+(0,2,0,-2),fill=False)
 p.apply_redactions(images=0,graphics=0)
 for w,m in zip(words,new):p.insert_text((563-6.7*len(str(m)),w[1]+12),str(m),fontname='hebo',fontsize=12,color=accent)
 for n in range(a,len(d)+1):
  p=d[n-1]
  foot=[w for w in p.get_text('words')if w[0]>525 and w[1]>812 and w[4].isdigit()]
  assert len(foot)==1 and int(foot[0][4])==n,(k,n,foot)
  p.add_redact_annot(fitz.Rect(foot[0][:4])+(0,2,0,-2),fill=False)
  edits=[]
  if n<b:
   for s in lines(p):
    t=s['text'].strip()
    if re.match(r'^(Difficulty ·|Processing months ·|Minimum income · \$|Processing time · [0-9])',t):
     p.add_redact_annot(fitz.Rect(s['bbox'])+(0,3,0,-3),fill=False)
     if not t.startswith('Difficulty'):edits.append((s['origin'],t.split(' ·')[0].replace('months','time')+' · '+('See the route guide' if 'income' in t else 'Varies by application')))
  p.apply_redactions(images=0,graphics=0)
  for xy,t in edits:p.insert_text(xy,t,fontname='OR',fontfile=paths['OR'],fontsize=10.8,color=ink)
  p.insert_text((546,840),f'{shift(n):03}',fontname='hebo',fontsize=10,color=ink)
 d.new_page(pno=b-1,width=612,height=864);d.new_page(pno=a-1,width=612,height=864)
 add(d[a-1],a,r,True,accent);add(d[b],b+1,r,False,accent)
 p=d[1]
 for l,m in zip(links,new):p.insert_link({'kind':1,'from':l['from'],'page':m-1,'to':fitz.Point()})
 updated=[]
 for level,title,n in toc:
  updated.append([level,title,shift(n)-(level==1 and n in [a,b])])
  if level==1 and n in [a,b]:updated.append([2,'Route details' if n==a else 'Planning details',shift(n)])
 d.set_toc(updated)
 if k=='indonesia':fix_indonesia(d)
 d.save('Masters/'+k+'.pdf',garbage=3,deflate=True);d.close()
 print(k,'done',flush=True)
for k in sys.argv[1:]:make(k)
