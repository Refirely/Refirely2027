"""Private, single-country design preview. Run from repo root with data json, logo PNG and output path."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor as col
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.lib.utils import simpleSplit
from math import sin,cos,pi
import json,sys,re,os
os.umask(0o077)
data=json.load(open(sys.argv[1])); logo=sys.argv[2]; output=sys.argv[3]
c=data['country'];n=data['countryNomadProfiles'];cost=c['costOfLiving'];single=cost['monthlyBudgetSingleUSD'];pair=cost['monthlyBudgetCoupleUSD'];burn=n['monthlyNomadBurnUSD']
for key,file in [('Body','open-sans/OpenSans-Regular'),('Bold','open-sans/OpenSans-Bold'),('Display','noto/NotoSerif-Bold'),('Book','noto/NotoSerif-Regular')]:
 pm.registerFont(TTFont(key,'/usr/share/fonts/truetype/'+file+'.ttf'))
W,H=612,864
navy='#122E43';ink='#213D50';muted='#4A6373';teal='#00756E';terra='#AF472E';blue='#275598';purple='#654592';gold='#FFD071';white='#FFFFFF';paper='#FCFCFC';light='#E4F4EE';sky='#EAF1FC';peach='#FCECE3';lilac='#F1ECFA'
palette=[(teal,light),(blue,sky),(terra,peach),(purple,lilac)]
def money(v):return '$'+(format(v,',.2f') if abs(v-round(v))>0.001 else format(round(v),','))
def box(x,y,w,h,color,r=0):
 b.setFillColor(col(color));b.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def dot(x,y,r,color):
 b.setFillColor(col(color));b.circle(x,H-y,r,fill=1,stroke=0)
def line(x,y,x2,y2,color='#CFDDE1',width=.8):
 b.setStrokeColor(col(color));b.setLineWidth(width);b.line(x,H-y,x2,H-y2)
def txt(x,y,t,size=12,color=ink,font='Body',anchor='left',width=None):
 t=str(t)
 if width:size=min(size,size*width/max(1,pm.stringWidth(t,font,size)))
 b.setFont(font,size);b.setFillColor(col(color))
 {'left':b.drawString,'right':b.drawRightString,'center':b.drawCentredString}[anchor](x,H-y,t)
def wrap(t,w,sz=12,font='Body'):return simpleSplit(str(t),font,sz,w)
def para(x,y,t,w,size=12,color=ink,font='Body',lead=17):
 for z in wrap(t,w,size,font):txt(x,y,z,size,color,font);y+=lead
 return y
def poly(coords,color):
 path=b.beginPath();path.moveTo(coords[0][0],H-coords[0][1])
 for x,y in coords[1:]:path.lineTo(x,H-y)
 path.close();b.setFillColor(col(color));b.drawPath(path,stroke=0,fill=1)
def tile(x,y,r,color):
 for a in [0,pi/2,pi,pi*1.5]:
  pts=[(x+r*i*cos(a)-r*j*sin(a),y+r*i*sin(a)+r*j*cos(a)) for i,j in [(0,0),(.58,.29),(1,0),(.58,-.29)]]
  poly(pts,color)
 dot(x,y,r*.16,gold)
navy,teal,light,gold,pattern,landmark,strap=json.load(open('src/data/guidePalettes.json'))[c['id']]
palette[0]=(teal,light)
def signature(x,y,r,color):
 def point(a,b):return (x+r*a,y+r*b)
 def shape(*pts):poly([point(*p) for p in pts],color)
 def path(*pts):
  for s,t in zip(pts,pts[1:]):line(*point(*s),*point(*t),color,max(1,r*.14))
 if pattern=='sun':
  dot(x,y,r*.4,color)
  for k in range(8):
   a=k*pi/4;path((.56*cos(a),.56*sin(a)),(.86*cos(a),.86*sin(a)))
 elif pattern=='arch':
  path((-.75,.55),(-.75,-.18),(-.45,-.5),(0,-.65),(.45,-.5),(.75,-.18),(.75,.55))
  path((-.95,.6),(.95,.6))
 elif pattern=='waves':
  for h in [-.3,.3]:path((-.94,h),(-.45,h-.25),(0,h),(.45,h+.25),(.94,h))
 elif pattern=='diamond':path((0,-.86),(.62,0),(0,.86),(-.62,0),(0,-.86));dot(x,y,.18*r,color)
 elif pattern=='tile':tile(x,y,r,color)
 elif pattern=='fan':
  for k in range(7):
   a=-pi+.18+k*.4
   shape((0,.63),(1.08*cos(a),.63+1.08*sin(a)),(1.08*cos(a+.32),.63+1.08*sin(a+.32)))
  dot(x,y+.63*r,.1*r,color)
 elif pattern=='lotus':
  shape((0,.36),(-.29,-.24),(0,-.95),(.29,-.24))
  for sign in [-1,1]:
   shape((sign*.1,.55),(sign*.46,-.15),(sign*.98,-.42),(sign*.78,.24))
   path((0,.76),(.68*sign,.67))
 elif pattern=='ridge':
  path((-1,.55),(-.33,-.52),(.03,.02),(.42,-.68),(1,.55))
  path((-.6,.61),(-.32,.15),(.02,.61))
 elif pattern=='leaf':
  shape((-.73,.59),(-.6,-.24),(.04,-.67),(.8,-.75))
  shape((-.57,.75),(.29,.59),(.68,.05),(.84,-.58))
 elif pattern=='key':
  path((-1,.68),(.6,.68),(.6,-.25),(-.27,-.25),(-.27,.18),(.16,.18))
  path((-.73,.44),(-.73,-.72),(1,-.72))

def coast(y,variant):
 # Original vector coastal frieze. Hill, rooftops, lighthouse and ocean.
 base,soft=palette[variant%4];box(0,y,612,173,soft)
 dot(462 if variant%2==0 else 152,y+56,34,gold)
 for j,color in enumerate(['#96C8CA','#599FA5',base]):
  poly([(0,y+159)]+[(x,y+76+15*j+18*sin(x/90+variant+j)) for x in range(0,613,6)]+[(612,y+159)],color)
 for j in range(12):
  x=10+j*32 if variant%2==0 else 229+j*32
  h=23+(j*31+variant*7)%44;u=y+135-h
  box(x,u,28,h,[paper,'#F6BE87','#F1D5B0',white][j%4]);poly([(x-2,u),(x+14,u-10),(x+30,u)],terra)
  for k in range(int(h/14)):
   for o in [5,17]:box(x+o,u+k*14+4,5,8,navy)
 x=516 if variant%2==0 else 94
 poly([(x-13,y+137),(x-7,y+62),(x+7,y+62),(x+13,y+137)],white)
 box(x-10,y+83,20,10,terra);box(x-9,y+53,18,11,navy);box(x-4,y+55,8,6,gold)
 poly([(x-13,y+53),(x,y+44),(x+13,y+53)],terra)
 box(0,y+134,612,39,navy)
 for j in range(42):
  x=(j*67)%595;u=y+140+(j*13)%30;line(x,u,x+15,u,'#71BCC0',1)
 for x in [276,299,316]:
  u=y+30+sin(x)*7;line(x,u,x+5,u+3,navy,1);line(x+5,u+3,x+10,u,navy,1)
def illustration(y,idx):
 if idx==2:return coast(y,idx)
 a,t=palette[(idx-1)%4]
 box(0,y,612,173,t)
 for i in range(18):
  tile(17+i*34,y+11,8,a);tile(17+i*34,y+162,8,a)
 def block(x,v,w,h,color,r=0):box(x,y+v,w,h,color,r)
 def circle(x,v,r,color):dot(x,y+v,r,color)
 def triangle(x,v,w,h,color):poly([(x,y+v),(x+w/2,y+v-h),(x+w,y+v)],color)
 def stroke(x,v,X,V,color,w):line(x,y+v,X,y+V,color,w)
 block(0,142,612,4,a)
 if idx==7:
  for j in range(7):
   x=46+j*30;h=16+j*9;block(x,142-h,17,h,teal if j%2 else a,2)
  for j in range(3):
   x=404+j*55
   for k in range(4+j*4):block(x,135-k*6,49,6,gold if k%2 else '#EDA441',2)
  circle(308,88,48,a);circle(308,88,42,white);circle(308,88,38,gold)
  txt(308,y+106,'€',50,navy,'Display','center')
 elif idx==8:
  for x in [54,395]:
   block(x,65,163,77,'#AACFCB',4)
   for j in range(6):
    for i in range(3):block(x+14+24*j,75+i*23,12,14,white if (j+i)%3 else a,2)
  block(206,31,200,111,white,5);block(298,42,16,47,terra);block(282,58,48,15,terra)
  block(257,100,98,42,a);block(304,100,4,42,white)
  for x in [45,562]:block(x,107,5,35,navy);circle(x+2,100,20,teal)
 elif idx==9:
  for x in [0,440]:
   for i in range(4):
    for j in range(3):tile(x+22+42*i,y+40+42*j,19,a)
  block(157,131,300,11,navy,5)
  circle(262,92,32,teal);circle(262,92,22,t)
  block(173,63,80,67,white,18);block(173,63,80,20,white)
  block(173,78,80,8,teal);block(173,88,80,3,teal)
  for x in (193,213,233):
   for s1 in range(20):circle(x+3*sin(s1/4),33+s1,1,'#98B4B0')
  for j in range(3):
   x=319+j*38;v=108-24*(j%2);poly([(x-24,y+v),(x+24,y+v),(x+16,y+v+22),(x-16,y+v+22)],'#CA753C')
   block(x-25,v-3,50,10,gold,5);block(x-13,v-4,21,5,terra,2)
 elif idx==10:
  for j in range(13):
   x=13+j*47;h=39+(j*17)%46;block(x,142-h,44,h,'#B6D2E0')
   triangle(x,142-h,44,18,blue)
   for k in range(3):block(x+6+k*12,150-h,7,15,white)
  stroke(0,27,612,27,navy,1);stroke(245,27,300,55,navy,3)
  for x in (205,407):circle(x,127,15,navy);circle(x,127,6,white)
  block(144,51,323,76,gold,9);block(141,47,329,9,navy,4);block(144,116,323,6,terra)
  for i in range(9):block(153+i*34,63,28,34,navy,3);block(155+i*34,65,24,28,'#A3CCDC',2)
  block(427,61,31,64,navy,3);block(432,66,21,32,'#A3CCDC',2)
  txt(300,y+111,'L I S B O A',10,navy,'Bold','center')
 else:
  for j in range(5):
   x=43+106*j;cc=[teal,terra,navy,blue,teal][j]
   block(x,70,94,72,white);circle(x+47,70,47,white)
   block(x+12,70,70,72,cc);circle(x+47,70,35,cc)
   block(x+45,35,4,105,white);block(x+10,78,72,4,white)
   block(x+3,125,88,6,navy)
   for k in range(6):block(x+9+k*15,130,2,12,navy)
   for k in range(4):circle(x+23+k*11,116,9,'#78B47F');circle(x+25+k*11,110,4,gold)

def country_flag(x,top,height):
 width=height*{'malaysia':2,'costa-rica':5/3,'mexico':7/4}.get(c['id'],1.5)
 b.saveState();clip=b.beginPath();clip.roundRect(x,H-top-height,width,height,height*.12)
 b.clipPath(clip,stroke=0,fill=0)
 b.drawImage('public/guide-art/'+c['id']+'.png',x,H-top-height,width,height,mask='auto')
 b.restoreState()
def start(idx,title,section=None):
 global accent,tint
 accent,tint=palette[(idx-1)%4];p=b.getPageNumber();b.bookmarkPage('p'+str(p));box(0,0,W,H,paper)
 if not section and p>3 and title!=getattr(b,'prev_title',''):
  b.addOutlineEntry(title,'p'+str(p),1)
 b.prev_title=title
 if section:
  b.addOutlineEntry(title,'p'+str(p),0);toc.append((idx,title,section,p))
 country_flag(46,28,16)
 txt(86,40,'ReFIREly   /   PORTUGAL',10,navy,'Bold')
 txt(566,40,('%02d    /    '%idx if idx else '')+title.upper(),9,accent,'Bold','right',300)
 line(46,56,566,56);line(46,815,566,815)
 for j in range(3):signature(284+22*j,36,8,teal)
 txt(46,839,'CONTENTS    +',9,accent,'Bold')
 b.linkRect('', 'p2',(40,12,132,47),relative=0,thickness=0)
 txt(306,839,'MASTER    /    v1.0    /    DEC 2026',8.7,muted,'Bold','center')
 txt(566,840,f'{p:03}',11,navy,'Bold','right')
def end():b.showPage()
def heading(title,sub):
 txt(46,110,title,29,navy,'Display',width=520)
 para(46,143,sub,516,12.5,muted,'Body',18)
def special(title,sub,idx,section):
 start(idx,title,section);heading(title,sub)
def stat(x,y,w,name,value,note,colors):
 a,t=colors;box(x,y,w,108,t,10);txt(x+13,y+23,name.upper(),9,a,'Bold',width=w-26)
 txt(x+13,y+57,value,23,navy,'Display',width=w-26);para(x+13,y+80,note,w-26,10,ink,'Body',14)
def stats(y,items):
 for i,item in enumerate(items):stat(46+176*i,y,168,*item,palette[i])
def advice(y,label,text):
 box(46,y,520,91,tint,10);tile(67,y+21,9,accent);txt(86,y+25,label,11,accent,'Bold')
 para(62,y+48,text,487,11.4,ink,'Body',16)
def bars(y,rows,suffix='',prefix='$',step=46):
 top=max(v for _,v in rows)
 for i,(label,v) in enumerate(rows):
  u=y+i*step;txt(46,u+12,label,11,ink,'Bold',width=151);box(210,u,264,14,'#E1E9EB',6);box(210,u,264*v/top,14,palette[i%4][0],6);txt(566,u+12,prefix+format(v,',')+suffix,12,navy,'Bold','right')
def steps(y,items,step=69):
 for i,(title,body) in enumerate(items):
  u=y+i*step;dot(59,u,13,tint);txt(59,u+4,str(i+1),10,accent,'Bold','center')
  txt(83,u+4,title,13,navy,'Bold');para(83,u+23,body,478,11.6,ink,'Body',16)
def cover(sample=False):
 b.bookmarkPage('p1');box(0,0,612,864,paper)
 b.drawImage(logo,40,H-83,148,51,mask='auto',preserveAspectRatio=True)
 txt(566,60,'THE RELOCATION SERIES     /     01',10,teal,'Bold','right')
 from pathlib import Path
 ratio={'malaysia':2,'costa-rica':5/3,'mexico':7/4}.get(c['id'],1.5)
 txt(39,177,'Portugal',82,navy,'Display',width=424)
 country_flag(566-52*ratio,114,52)
 txt(47,236,'Retirement & remote work',24,teal,'Book')
 txt(48,266,'A practical guide to choosing a home and planning your first year',12,muted)
 info=json.load(open('src/data/guideCredits.json')).get(c['id'])
 pic='public/guide-art/'+c['id']+'-cover.png' if c['id'] in json.load(open('src/data/sixReviews.json')) else 'public/guide-art/cartagena.png' if c['id']=='colombia' else 'public/guide-art/'+c['id']+'.jpg' if info else 'public/assets/countries/portugal.jpg'
 from reportlab.lib.utils import ImageReader
 w,h=ImageReader(pic).getSize();scale=max(612/w,317/h)
 b.saveState();clip=b.beginPath();clip.rect(0,H-614,612,317);b.clipPath(clip,stroke=0)
 b.drawImage(pic,(612-w*scale)/2,H-297-h*scale+(h*scale-317)*(.07 if c['id']=='colombia' else .5),w*scale,h*scale)
 b.restoreState()
 box(40,556,202,34,navy,8);txt(141,578,landmark,12,white,'Bold','center',182)
 box(0,614,W,250,navy)
 box(0,609,612,40,navy)
 for j in range(17):signature(18+j*36,628,14,[gold,light,white][j%3])
 txt(46,677,'FREE PREVIEW    /    PORTUGAL MASTER' if sample else 'PORTUGAL    /    MASTER DOSSIER',11,light,'Bold')
 txt(46,722,strap,25,white,'Book',width=518)
 txt(46,761,'Four sample pages and the complete chapter index' if sample else 'Country research   /   Budget comparisons   /   Five fillable worksheets',11.5,white)
 line(46,791,566,791,light);txt(46,822,'MASTER EDITION     /     v1.0     /     DECEMBER 2026',9,gold,'Bold');txt(566,822,'Lisbon by Deensel  /  Crop  /  CC BY 2.0',9,white,'Body','right')
 b.linkURL('https://creativecommons.org/licenses/by/2.0/',(508,30,572,57),relative=0,thickness=0)
 b.linkURL('https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg',(391,30,508,57),relative=0,thickness=0)
 end()
def contents(entries):
 start(0,'Find your section');heading('Inside the guide','Select any section to jump to it. Use Contents at the foot of a page to return here.')
 for i,(idx,title,desc,p) in enumerate(entries):
  y=189+i*43;ac,ti=palette[i%4];box(46,y-15,33,29,ti,7);txt(62,y+4,f'{idx:02}',10,ac,'Bold','center')
  txt(91,y+2,title,13,navy,'Bold');txt(91,y+17,desc,10,muted);txt(563,y+4,str(p),14,ac,'Bold','right')
  b.linkRect('',f'p{p}',(42,H-y-22,570,H-y+17),relative=0,thickness=0)
 end()
aliases={'femalesPer100Males':'Women per 100 men','youngPopulationPercent':'Population under 30','refNum':'Source number','typicalCostOn3000USD':'Cost on $3,000','atmAndWireHighlights':'Cards and transfers','erTriageAndAdmissionProtocol':'Emergency triage','whatToDoAndConscious':'Before you go','fromLocalMobile':'Mobile phone','gpWaitTimePrivate':'Private GP appointments','expatOnboardingEase':'Account opening','highSpeedInternetUSD':'Internet budget','fxSpreadPercent':'Currency spread','keyRequirements':'Application checklist','taxStatus':'Tax residence','pathwayToPR':'Citizenship and permanent residence','gpWaitTimePrivate':'Private GP appointments','whyGenericScoresMissTheMark':'What a score can miss','fxSpreadPercent':'Exchange rate spread','inboundRemittanceTaxedVerdict':'Receiving money','inboundRemittanceExplanation':'Tracing the source','expatRentingGoldenRules':'Before you pay','dosList':'Good habits','dontsList':'What to avoid','normalVsNotNormal':'Reading the situation','notNormalRedFlag':'Warning sign','completelyNormal':'Usual practice','englishOverview':'Language support','areasToAvoidOrCaution':'Local precautions','ageGapNorms':'Age differences','mustCheckClausesChecklist':'Clauses to check','outOfPocketBenchmarks':'Sample charges','singleAge55to64MonthlyUSD':'Age 55–64','singleAge65to74MonthlyUSD':'Age 65–74','coupleAge60MonthlyUSD':'Couple aged 60','yearOverYearRentChange':'Rent changes','privateCashPriceUSD':'Quoted cost','idealFor':'Best fit','workaroundTip':'What helps','proTip':'Practical tip','safetyRating':'Safety score','brokerAndFees':'Agent fees','shortSummary':'In brief','estimatedResolutionTime':'Allow for','hurdleSeverity':'Difficulty','actionableChecklist':'Next steps','keyAgenciesOrForms':'Where to check','allowedToWork':'Employment','culturalDressAndEtiquette':'Local etiquette','whyRetireesLoveIt':'What to expect','avgRent1BedUSD':'One bedroom','avgRent2BedUSD':'Two bedrooms','monthlyCostUSD':'Monthly plan','difficultyRating':'Difficulty','whyItMatters':'Why it matters','headlineSummary':'Overview','topHospitalNetworks':'Hospital networks','emergencyNumberPrimary':'Emergency number','englishSupport':'English support','howToProtectYourself':'Precautions','vibeAndHighlights':'Local character','topNomadCities':'Remote work bases','domesticAirAndFerries':'Flights and ferries','dietaryRestrictions':'Special diets','isFree':'Free entry','typicalCostUSD':'Typical cost','rideHailingAndTaxis':'Taxis and apps','rideshareApps':'Travel apps','faq':'Common questions','allowedActivities':'Permitted activities'}
def human(k):
 if k in aliases:return aliases[k]
 v=re.sub('([a-z])([A-Z])',r'\1 \2',k.replace('USD','').replace('1Bed',' one bedroom').replace('2Bed',' two bedrooms')).strip()
 return v[:1].upper()+v[1:].lower().replace('er triage','ER triage')
def clean(t):
 t=re.sub(r'^\s*(?:\d+\. |•\s*)','',str(t).strip())
 return t.replace('**','').replace('→','to').replace('★','').replace('✅','').replace('❌','').replace('U.S.','US').replace(' ',' ').replace('–','–').replace('  ',' ').replace(' ;',';')
ignore={'id','countryId','countryName','hasCuratedData','categoryLabel','currencySymbol','eyebrow','badgeText','category','type','severity','estimatedAnnualSavingsUSD','incomeThresholdUSD','rating','typicalCostUSD','ageEligibilityGuideLabel'}
def blocks(d,key=''):
 if type(d)==list:
  if all(type(v)==str for v in d):
   return [(human(key),[clean(v) for v in d])] if d else []
  return [pair for entry in d for pair in blocks(entry,key)]
 if type(d)!=dict:return [(human(key),[clean(d)])]
 d=d.copy();head=human(key)
 for field in ['question','name','title','tierName','mealName','phrase','districtName','service','scamName','procedure','cityName','program','channelName','dimension','bankName','appName','neighborhood','area','category']:
  if field in d and isinstance(d[field],str) and d[field]:
   head=clean(d.pop(field));break
 sub=[];rows=[]
 for k,v in d.items():
  if k in ignore or v is None or v=='' or v==[]:continue
  if isinstance(v,(dict,list)):
   if type(v)==list and all(isinstance(t,str) for t in v) and len(str(v))<160:
    rows.append(human(k)+'  ·  '+' / '.join(clean(t) for t in v))
   else:sub+=blocks(v,k)
   continue
  t=clean(v)
  if isinstance(v,bool):t='Yes' if v else 'No'
  elif type(v) in (int,float) and k.endswith('USD'):t=money(v)
  elif type(v) in (int,float) and k.endswith('Percent'):t=str(v)+'%'
  elif type(v) in (int,float) and k.endswith('Score') and v>10:t=str(v)+' / 100'
  if t in [head,'N/A','NaN','Unknown'] or t in rows:continue
  if k in ['description','detail','summary','detailedAnswer','detailedExplanation','executiveSummary','overview','notes','contextNote','headline','reason','traditionOrHistory','howItWorks','headlineVerdict','vibeAndHighlights','culinaryTraditionsOverview']:rows.append(t)
  else:rows.append(human(k)+'  ·  '+t)
 return ([(head,rows)] if rows else [])+sub
def pairs(**sets):return [p for k,v in sets.items() for p in blocks(v,k)]
def measure(title,rows):
 return 46+len(wrap(title,474,14,'Bold'))*19+sum(len(wrap(t,466,11.7))*16.7+8 for t in rows)
def paginate(cards):
 # Split only on paragraph boundaries, then balance by the total page height.
 items=[]
 for title,rows in cards:
  rows=[t for t in rows if t]
  part=[]
  for text in rows:
   if measure(title,part+[text])>530 and part:
    items.append((title,part));part=[];title=title.split('  /  continued')[0]+'  /  continued'
   part.append(text)
  if part:items.append((title,part))
 N=len(items);scores=[0]*(N+1);ends=[0]*N
 for i in range(N-1,-1,-1):
  score=1e20;h=0
  for j in range(i,N):
   h+=measure(*items[j])
   if h>649:break
   q=(640-h)**2+scores[j+1]+65000
   if q<score:score=q;ends[i]=j+1
  scores[i]=score
  assert ends[i]>i,items[i]
 groups=[];i=0
 while i<N:groups.append(items[i:ends[i]]);i=ends[i]
 return groups
def article(idx,title,cards,guide='',section=None):
 groups=paginate(cards)
 for j,group in enumerate(groups):
  start(idx,title,section if j==0 else None)
  txt(46,102,title,25,navy,'Display',width=457)
  txt(566,100,f'{j+1:02} / {len(groups):02}',10,accent,'Bold','right')
  txt(46,132,guide,10.8,muted,'Body',width=520)
  room=sum(measure(*v) for v in group);extra=max(0,min(18,(640-room)/len(group)))
  y=151
  for i,(head,rows) in enumerate(group):
   h=measure(head,rows)+extra-12
   if (j+i)%2==0:box(46,y,520,h,tint,10)
   else:line(46,y+2,566,y+2)
   box(46,y+14,4,20,accent,2)
   u=para(65,y+24+extra/2,head,474,14,accent,'Bold',19)+3
   for t in rows:
    dot(67,u-4,2,accent);u=para(80,u,t,466,11.7,ink,'Body',16.7)+8
   y+=h+12
  assert y<810,(title,y)
  if y<667:
   prompt={2:'What would you want to test during a winter visit?',3:'Which document should you request first?',6:'What is missing from the quoted rent?',7:'Which fee or tax rule needs a written answer?',8:'What would you ask the clinic or insurer?',9:'What would you like to try or ask for in Portuguese?',10:'How would you get back if the last service is cancelled?',11:'Where could you meet people through a shared interest?',12:'What is the next action and who can confirm it?'}.get(idx,'What will you check first?')
   if j%2==0:
    txt(47,y+35,prompt,11,accent,'Bold',width=514)
    line(47,y+67,559,y+67);line(47,y+98,559,y+98)
   else:
    txt(47,y+35,'FIELD NOTES     /     '+title.upper(),9,accent,'Bold',width=480)
    line(47,y+65,559,y+65);line(47,y+95,559,y+95)
  end()
def form(i):
 s=json.load(open('src/data/plannerSheets.json'))[i]
 start(13,'Your planning workbook' if i==0 else s['tag'],'Five fillable planning sheets' if i==0 else None)
 heading(s['title'],s['desc'].replace('local currency','euros'))
 txt(46,207,'WORKSHEET    /    0'+str(i+1)+' OF 05',10,accent,'Bold')
 box(46,224,520,40,navy,6)
 for x,name in zip([58,237,406],s['cols']):txt(x,249,name.replace('{currency}','EUR'),10,white,'Bold',width=149)
 def field(name,x,y,w,h):
  b.acroForm.textfield(name=f'plan{i+1}_{name}',tooltip=name,x=x,y=H-y-h,width=w,height=h,fontName='Helvetica',fontSize=11,textColor=col(navy),borderColor=col('#B3C8D4'),fillColor=col(white),borderWidth=.6,forceBorder=True,maxlen=24 if h<50 else 140,fieldFlags='multiline' if h>50 else '')
 for j,label in enumerate(s['labels']):
  y=267+54*j;box(46,y,520,52,tint if j%2==0 else sky,3);txt(57,y+31,label,11,navy,'Bold',width=158)
  for a,x in enumerate([230,398]):field(label+' '+str(a+1),x,y+8,160,36)
 txt(46,574,s['prompt'].replace('local currency','euros'),14,navy,'Bold',width=515)
 field('Decision',46,590,520,69)
 advice(683,'Planning tip',s['tip'])
 txt(46,796,'Save a private copy in a PDF reader. Enter totals manually. No answers are sent to ReFIREly.',10,muted)
 end()
def chapter(idx,title,desc,intro,metrics,ideas):
 special(title,intro,idx,desc);illustration(196,idx);stats(391,metrics);steps(541,ideas,87);end()
def extract(d,keys):return {k:d[k] for k in keys.split()}
def rest(d,keys):return {k:v for k,v in d.items() if k not in keys.split()}
def prepare():
 f=data['countryFinancesAndTaxes']
 f['remittanceChannels'][-1]['idealUseCase']='Check if the recipient needs proof of a bank-to-bank transfer in your own name. Ask for evidence of the transfer and all deductions.'
 for v in data['visas']:
  if v['name'].startswith('D8'):
   v['processingMethod']='Apply through the Portuguese mission responsible for your place of legal residence or its designated provider. Check the temporary stay and residence routes separately.'
   v['keyConditions'].append('For a longer move, compare the residence visa and subsequent residence permit with the temporary stay. Confirm renewal requirements and work rights for your own arrangement.')
 descriptions=[
 ('Ask about branch access, address evidence and the total monthly cost.','Compare the standard account with lower-cost options.'),
 ('Ask which services are digital and when a branch visit is required.','Check whether the account can be opened with your current address.'),
 ('Check whether the local branch can provide the letters you need.','Confirm the language used for terms and any cancellation conditions.'),
 ('Eligibility, ATM rebates and safeguarding vary by provider and country.','Compare a transfer service with a bank account. They can have different protections.')]
 for a,(desc,fit) in zip(f['banks'],descriptions):a.update(atmAndWireHighlights=desc,bestForRetirees=fit)
 for a,title in zip(f['remittanceChannels'],['Online currency services','Debit cards for local spending','Specialist currency brokers','International bank transfer']):
  a['channelName']=title
  a['typicalCostOn3000USD']=a['typicalCostOn3000USD'].split(' (Saves')[0].replace('lost per $3,000 transfer!','in this example')
  if '100%' in a['transferFeeStructure']:a['transferFeeStructure']='Check withdrawal limits, network charges and any reimbursement terms.'
 h=data['countryHousingAndRentals']
 h['expatRentingGoldenRules'][-1]='Keep your signed lease and tax receipt securely. Avoid storing another person’s identity documents unless legally necessary.'
 h['mustCheckClausesChecklist'][-1]='Ask who pays for major repairs, plumbing, filters and heating maintenance. Record responsibilities and the process for reporting a fault.'
 h['legalRules']['standardLeaseDuration']='Check the written duration and renewal provisions. A one-to-three-year term may have different notice requirements depending on the agreement.'
 d=data['countryFoodAndGastronomy']
 d['expatHurdles'][0]['description']='Some kitchens close between lunch and dinner. If you need a meal in the afternoon, check the kitchen hours separately from the café opening hours.'
 d['expatHurdles'][-1]['description']='At many restaurants the server waits for you to ask for the bill.'
 d['expatHurdles'][-1]['workaroundTip']='Ask for “A conta, por favor” when you are ready to leave.'
 d['dietaryRestrictions']['summary']='Ask which ingredients go into the stock or sauce. Staff may be able to adapt a dish. Check cross-contact separately for allergies.'
prepare()
def build(entries):
 global b,toc
 import io
 b=Canvas(output if entries else io.BytesIO(),pagesize=(W,H),pageCompression=1)
 b.setTitle('Portugal Master v1.0 | Retirement and remote work | ReFIREly');b.setAuthor('ReFIREly');toc=[]
 cover();contents(entries)
 special('Two ways to live in Portugal','Both examples are for one adult. Start with how you will earn or draw income, then choose the housing arrangement that suits your stay.',1,'Start here, compare lifestyles and choose a base')
 stats(202,[('Retiree',money(single),'Monthly household plan'),('Remote worker',money(burn),'Monthly furnished stay'),('Difference',money(burn-single),'Extra per month for the remote plan')])
 txt(46,352,'Housing explains much of the gap',18,navy,'Display')
 for i,(name,v,r) in enumerate([('Long-term home',single,cost['rent1BedCenterUSD']),('Furnished stay',burn,n['furnishedShortTermRentUSD'])]):
  y=389+i*77;txt(46,y,name,12,ink,'Bold');txt(566,y,money(v),12,navy,'Bold','right')
  w=516*r/burn;box(46,y+10,w,28,teal,3);box(48+w,y+10,516*(v-r)/burn,28,blue,3)
  txt(57,y+29,money(r)+' rent',10.5,white,'Bold');txt(58+w,y+29,money(v-r)+' remaining',10.5,white,'Bold')
 steps(563,[('Living on savings or a pension','Check the D7 evidence, annual spending and healthcare sections first. A qualifying income can still leave a shortfall in a high-rent area.'),('Working for clients abroad','Start with the D8 route, connectivity and six-month cash runway. A tourist stay alone does not establish permission to work.')])
 advice(704,'How to read the figures','USD amounts are spending scenarios. Euro amounts identify local costs or rules. Scores are editorial assessments. Recheck time-sensitive details before signing or paying.');end()
 start(1,'Regional choices');heading('Where would you try first?',c['overview'])
 bars(213,[(v['name'],v['monthlyCostUSD']) for v in c['topCities']],step=43)
 txt(46,357,'Illustrative monthly spend in USD. Compare like-for-like tenancy periods.',10,muted)
 steps(402,[(v['name'],v['vibe']+'. '+v['highlight']+'.') for v in c['topCities']],87)
 advice(693,'Look past the regional name','Porto and the Silver Coast cover different housing markets. Get separate quotes for the town, street and lease length you actually want.');end()
 chapter(2,'Getting your bearings','Climate, public services and the rhythm of daily life','A sunny afternoon tells you little about winter heating, a steep walk home or the last train. Choose a test week that will expose the trade-offs.',[('Capital',c['capital'],'Mainland Portugal'),('Currency','EUR','Keep local quotes in euros.'),('Language','Portuguese','Learn the terms on your bills.')],[('Time the walk home','Walk uphill with groceries. A short distance on a map can be a demanding daily trip.'),('Check the home in winter','Ask for a winter power bill and inspect ventilation, window seals and signs of damp.'),('Try the trip to a clinic','Test the route by public transport at the time you would usually need an appointment.')])
 start(2,'Weather');heading('When to visit','Use the national climate profile to choose a scouting window. Coastal humidity, inland heat and island conditions differ significantly.')
 cl=c['climate'];stats(191,[('Average temperature',str(cl['averageTempC'])+' °C','Broad annual estimate'),('Humidity',str(cl['humidityPercent'])+'%','Varies with location'),('Sunny days',cl['annualSunnyDays'],'Indicative annual figure')])
 txt(46,343,'A year at a glance',19,navy,'Display')
 for i,m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()):
  x=46+i*43.5;box(x,366,39,48,blue if i in (0,1,10,11) else teal if i>=3 else '#667786',5);txt(x+19,394,m,10,white,'Bold','center')
 for i,(k,v) in enumerate([('Rainier months',cl['rainyMonths']),('Suggested visits',cl['bestMonths']),('Transition','March')]):
  y=451+i*34;dot(52,y-4,5,[blue,teal,'#667786'][i]);txt(68,y,k,12,navy,'Bold');txt(233,y,v,12)
 txt(46,578,'What to ask at a viewing',17,navy,'Display')
 para(46,611,'Can the bedroom stay cool overnight? Where does laundry dry in winter? Ask the owner to demonstrate heating and hot water, then look at the shaded side of the building.',510,12.5,ink,'Body',19)
 advice(695,'A second visit','If the first visit was in summer, return in a cooler month before a long lease. Noise, transport frequency and humidity can all change.');end()
 article(2,'Life on the ground',[('Why it may suit you',c['pros']),('What to plan around',c['cons'])]+pairs(localServices=c['lifestyle'],population=rest(c['demographics'],'datingCultureSummary socialAtmosphere datingRating')),'Population indicators refer to the Eurostat snapshot. Scores reflect the website’s editorial judgement.')
 special('Entry and residence','A short scouting visit, retirement on stable income and overseas employment are three different situations. Match the checklist to the purpose of your stay.',3,'D7, D8, short stays and supporting documents')
 stats(198,[('D7 example','€920','One adult per month'),('D8 example','€3,680','Average monthly income'),('Short visit','90 / 180','Schengen limit where applicable')])
 txt(46,349,'Monthly means of support',18,navy,'Display');bars(380,[('D7 • one adult',920),('D7 • two adults',1380),('D8 • remote work',3680)],prefix='€',step=39)
 steps(526,[('Separate the evidence','Income statements demonstrate a recurring source. Account balances demonstrate liquidity. Ask which dates and currencies the consulate accepts.'),('Check your status first','EU, EEA and Swiss citizens should check free movement and registration rules before using third-country visa checklists.')],82)
 advice(705,'December 2026 planning examples','D7 uses the €920 reference wage. The D8 example uses four times that figure. Confirm the applicable wage and reference period when filing.');end()
 article(3,'The D7 income route',[('Regular income and cash reserves',c['visa']['keyRequirements'][:2]),('Accommodation and documents',c['visa']['keyRequirements'][2:]),('After approval',['D7 qualification relies on your income evidence. Work rights attached to a residence permit are a separate question. Confirm your document and conditions with AIMA.',c['visa']['pathwayToPR']])]+blocks(data['countryDossierDetails']['ageEligibilityGuide']['eligibleItems']),'Allow around three months in the planning calendar. Actual processing times vary.')
 for v,title in zip(data['visas'],['A short scouting visit','The D8 remote work route','Medical and cultural stays']):
  article(3,title,blocks(v),'Check the consulate responsible for your current place of legal residence.')
 special('Retirement and FIRE','FIRE means financial independence and retiring early. Start with expenses your pension will not cover. Only that shortfall needs funding from savings.',4,'Monthly costs, withdrawal rates and an annual stress test')
 stats(200,[('One adult',money(single),'Monthly baseline'),('Two adults',money(pair),'Monthly baseline'),('One year',money(single*12),'One adult before extras')])
 txt(46,350,'Where one monthly budget goes',18,navy,'Display')
 rent=cost['rent1BedCenterUSD'];util=cost['utilitiesMonthlyUSD'];health=cost['healthcareMonthlyUSD']
 bars(385,[('Rent',rent),('Utilities',util),('Health reserve',health),('All other costs',single-rent-util-health)],step=42)
 para(46,567,'The balance covers items such as meals, local travel and everyday purchases. Use your own grocery receipts. A health reserve is money set aside, not a premium quote.',515,12)
 advice(696,'A useful rent test','Move the rent assumption from €1,000 to €1,200 and the annual plan increases by €2,400. Recalculate in the same currency as your pension.');end()
 start(4,'Withdrawal scenarios');heading('How much would savings cover?','These examples assume your investments pay the entire budget. Subtract reliable after-tax income before applying a withdrawal rate.')
 for j,(num,label) in enumerate([(single,'One adult'),(pair,'Two adults')]):
  y=194+j*145;box(46,y,520,130,[light,sky][j],10);txt(61,y+25,label+'   /   '+money(num*12)+' per year',13,navy,'Bold')
  for a,rate in enumerate([.04,.035]):
   x=63+251*a;txt(x,y+56,f'{rate*100:g}% annual withdrawal',11,muted);txt(x,y+98,money(num*12/rate),24,[teal,blue][j],'Display')
 txt(46,524,'Example with a pension',18,navy,'Display')
 steps(559,[('Deduct $1,200 of net monthly income',f'The remaining gap is {money(single-1200)} a month, or {money((single-1200)*12)} a year.'),('Divide the gap by the withdrawal rate',f'At 4%, the implied starting balance is {money((single-1200)*300)}. Allow separately for tax, investment fees, exchange rates and one-off costs.')],68)
 advice(704,'A sensitivity test','A fixed percentage cannot guarantee that savings will last. Test a bad early market year and higher healthcare costs before setting a retirement date.');end()
 start(4,'First-year budget');heading('Allow for the first year','Separate moving costs from normal spending. The website’s annual calculator uses these illustrative extras for Portugal. Replace them with quotes.')
 for j,(name,a,bv) in enumerate([('Expenses in USD','One adult','Two adults'),('12 months of living costs',single*12,pair*12),('Travel',1400,2800),('Visa and legal support',450,800),('Initial setup',1200,1800),('Extra medical reserve',600,1100),('Total first year',single*12+3650,pair*12+6500)]):
  y=194+j*49;box(46,y,520,46,navy if j==0 else light if j==6 else '#EFF3F6',5)
  for k,v in enumerate([name,a,bv]):txt([58,412,551][k],y+29,money(v) if isinstance(v,int) else v,12,white if not j else ink,'Bold' if j in [0,6] else 'Body','left' if k==0 else 'right')
 stats(563,[('Single • six months',money(single*6),'Emergency cash target'),('Couple • six months',money(pair*6),'Emergency cash target'),('Meal example',money(cost['mealInexpensiveUSD']),'Casual dining allowance')])
 advice(704,'Avoid counting a cost twice','Only include the additional medical reserve if it covers risks outside your normal allowance. Keep refundable deposits and emergency cash separate from spending.');end()
 special('Working remotely','With a furnished rental, a coworking desk and a cash reserve, the key question is how much flexibility you need before committing to a longer stay.',5,'Digital nomad budget, connectivity and cash runway')
 rent=n['furnishedShortTermRentUSD'];desk=n['coworkingMonthlyUSD']
 stats(200,[('Monthly spend',money(burn),'One remote worker'),('Six months',money(6*burn),'Without new income'),('10% buffer',money(6.6*burn),'Six months with a cushion')])
 txt(46,351,'A month of remote work',18,navy,'Display')
 bars(387,[('Furnished rental',rent),('Coworking desk',desk),('Other spending',burn-rent-desk)],step=42)
 steps(536,[('Measure the connection you will use','Ask for a video call from the exact room at your usual meeting time. Check upload speed, latency and sound through the wall.'),('Prepare a backup','Test a phone hotspot on a second network. Walk to a workspace with a private call booth and confirm day-pass prices.')],76)
 advice(705,'Working across borders','Ask your employer about overseas payroll and data restrictions. Check the permission to work for local clients separately from your right to enter Portugal.');end()
 start(5,'Remote work bases');heading('A base for your working week','Use the four locations below as a shortlist. Try your commute, a private call and the journey home after the last meeting.')
 for j,(v,desc) in enumerate(zip(n['topNomadCities'],['Test the street noise after dinner and the walk back from the station.','Check the climb between your flat and desk during wet weather.','Compare a weekday bus journey with weekend service before relying on it.','Verify onward connections and access to backup equipment on the island.'])):
  u=196+105*j;box(46,u,520,93,palette[j][1],10);tile(72,u+27,13,palette[j][0]);txt(99,u+31,v,13,navy,'Bold',width=446);para(99,u+56,desc,444,11.8)
 advice(672,'A speed test is specific to one address',f'The country profile cites {n["verifiedInternetMbps"]} Mbps. Ask for a fresh wired test and check the lease for router access and installation costs.');end()
 housing=data['countryHousingAndRentals']
 special('Finding a home','Start with a lease you could actually sign. Check the contract length, included bills and winter conditions before comparing the monthly figure.',6,'Rents, districts, deposits and lease checks')
 stats(202,[('Outside centre',money(housing['avgNationalRent1BedOutsideUSD']),'One bedroom'),('Central home',money(housing['avgNationalRent1BedCenterUSD']),'One bedroom'),('Central home',money(housing['avgNationalRent2BedCenterUSD']),'Two bedrooms')])
 txt(46,351,'Six neighbourhood scenarios',18,navy,'Display')
 bars(388,[(a['name'],a['avgRent1BedUSD']) for a in housing['safeExpatNeighborhoods']],step=41)
 advice(690,'Before sending a deposit','These are spending assumptions for one bedroom. Confirm the owner’s identity, see the property and obtain written terms. Compare at least three similar listings.');end()
 article(6,'The search and the lease',pairs(**extract(housing,'marketTrends brokerAndFees legalRules')),'Ask for a written estimate covering rent, deposits, agent fees and registration.')
 article(6,'Neighbourhood profiles',blocks(housing['safeExpatNeighborhoods']),'Compare monthly planning figures in USD. Walkability and safety scores are editorial.')
 article(6,'Walking the neighbourhood',blocks(housing['areasToAvoidOrCaution']),'Conditions vary by street and hour. Use the cautions to plan a visit.')
 article(6,'Before you sign',pairs(**extract(housing,'mustCheckClausesChecklist expatRentingGoldenRules')),'Bring this checklist to the viewing and record any commitments in writing.')
 f=data['countryFinancesAndTaxes']
 chapter(7,'Banking and taxes','Transfers, accounts and income by source','Where you live, where money is earned and where it is paid can each affect a tax decision. Keep evidence for all three.',[('Tax identification','NIF','Número de Identificação Fiscal'),('Residence test','Over 183 days','A home may qualify sooner.'),('Deposits','€100,000','Eligible deposits per person and institution')],[('Document the source','Save pension statements, invoices, account records and transfer confirmations together.'),('Compare the amount received','Request two quotes at the same time. Compare the euros delivered after fixed fees and exchange markups.'),('Check every stream of income','Ask about state and private pensions individually. Treaties can assign them to different jurisdictions.')])
 article(7,'Tax residence and income',blocks(extract(f,'headlineSummary inboundRemittanceTaxedVerdict inboundRemittanceExplanation'),'moneyFromAbroad')+blocks(f['taxRulesMatrix']),'Rules depend on residence and the applicable treaty. Seek advice before realising a gain.')
 article(7,'Opening an account',pairs(**extract(f,'accountOpeningChecklist'))+[('Protection and reporting',[f['depositInsuranceLimit'],f['centralBankReportingThreshold']])]+blocks(f['banks']),'Bank practices change. Ask about eligibility, translated documents and minimum balances.')
 article(7,'Ways to transfer money',blocks([rest(v,'proTip') for v in f['remittanceChannels']]),'Illustrative quotes on a $3,000 transfer. Verify fees, speed and eligibility before sending funds.')
 article(7,'Keeping costs under control',[('Start with a small transfer',['Compare the bank’s exchange rate with a same-minute independent quote. Subtract the amount the recipient actually receives from the benchmark amount.','For a $3,000 transfer, a 1% spread costs $30 before fixed charges. Check intermediary deductions as well.']),('When moving a larger sum',['Keep records distinguishing savings accumulated before moving from new income. Ask an adviser about gains and reporting before selling investments.','Compare several smaller transfers with one large payment. For a property purchase, verify beneficiary instructions independently and ask the bank about source-of-funds checks.']),('At the terminal',['When offered a home-currency conversion, compare the displayed rate with the rate and fees on your card. Paying in local euros often avoids a merchant conversion fee.','Check ATM charges before confirming. Use a machine operated by an identifiable bank.']),('Review recurring bills',['Check transport passes against actual journeys, renewals against new insurance terms and direct debits against the contract. Keep an accessible second payment method.'])],'Savings depend on the account, currency, transaction size and your spending pattern.')
 med=data['countryHealthcare'];helpdesk=data['countryEmergencyHelp']
 chapter(8,'Healthcare and emergencies','SNS registration, private cover and local care','A health service number identifies you. Ask the health centre to check registration and responsibility for payment before relying on public cover.',[('Emergency','112','Immediate danger or serious illness'),('Health reserve','€150','Monthly example per adult'),('Consultation','€104–125','CUF Tejo specialist example')],[('Start with registration',c['lifestyle']['publicHealthcareAccess']),('Request a private quote','Supply age, conditions and intended residence. Ask for a list of excluded treatment, renewal limits and waiting periods.'),('Keep an emergency note','Write the address, floor, door number, allergies and medicines in a format you can show to a clinician.')])
 article(8,'Everyday care',blocks(med['routineCare'],'findingADoctor'),'Confirm opening hours, patient fees and language support directly with the provider.')
 article(8,'Health insurance',blocks(med['insurance'],'eligibilityAndCoverage'),'A visa certificate and cover for ongoing treatment serve different purposes.')
 article(8,'Local care and hospitals',blocks(med['cityMedicalHubs']),'Confirm specialty, opening hours, referral requirements and direct billing.')
 article(8,'When care is urgent',blocks(med['emergencyServices'],'emergencyResponse'),'For a life-threatening emergency call 112 and give your exact location first.')
 article(8,'Emergency contacts',blocks(helpdesk['helplines'])+[('Making the call',['Within Portugal, dial 112 directly using the regular phone dialler. Give your address, nearest landmark and a callback number. Ask for language assistance if needed.','The country calling code for Portuguese subscriber numbers is +351. Do not assume a messaging app or internet calling service will connect you to emergency dispatch.'])],'Call 112 for urgent police, fire or medical help. Verify specialist contacts before travelling.')
 food=data['countryFoodAndGastronomy']
 chapter(9,'Food and daily routines','Meal times, local dishes and dietary needs','Order the day’s special once, then cook a similar meal at home. Keep both receipts to see how eating out changes your weekly plan.',[('Breakfast','Pequeno-almoço','Check what the menu includes.'),('Lunch','Almoço','Ask for the prato do dia.'),('Dinner','Jantar','Check kitchen closing times.')],[('At the market','Record prices per kilo. Compare a neighbourhood market with a supermarket on the same day.'),('At a restaurant','Ask whether bread, olives and cheese are charged separately before accepting the couvert.'),('With an allergy','Show a written translation. Ask about shared pans, stock and cooking oil even when a dish looks vegetarian.')])
 article(9,'A day at the table',[('Eating locally',[food['culinaryTraditionsOverview']])]+blocks(food['routines']),'Meal times are approximate. Check local opening hours outside the main season.')
 article(9,'A guide to local dishes',blocks(food['nationalDishes']),'Examples from the country guide. Menus, ingredients and availability change.')
 article(9,'Food preferences and allergies',blocks(food['dietaryRestrictions'],'planningYourMeals')+blocks(food['expatHurdles']),'Confirm ingredients directly with the kitchen. A phrase card cannot guarantee allergen safety.')
 article(9,'Markets and food safety',blocks(food['marketAndGroceryCulture'],'buyingGroceries')+blocks(food['costsAndHygiene'],'mealExamples'),'USD examples span different meal types. Replace them with prices from your neighbourhood.')
 m=data['countryTravelMobility'];s=data['countrySoloFemaleTravel']
 chapter(10,'Travel and safety','Local transport, trips for two and solo travel','Choose a destination you can leave as easily as you can reach. Check the last connection and a backup route before setting out.',[('Transit',str(m['domesticTransit']['publicTransitScore'])+' / 100','Editorial rating'),('Walkability',str(c['lifestyle']['walkabilityScore'])+' / 100','Country guide rating'),('Emergency','112','Police, medical and fire')],[('Check the specific departure','Weekends, public holidays and off-season timetables may have fewer options.'),('Plan the last kilometre','Choose an arrival point with lighting and a route you can manage with luggage.'),('Keep a fallback','Store the address offline, carry a backup payment method and agree on a check-in time.')])
 article(10,'Getting around',blocks(m['domesticTransit'],'transportOptions'),'Confirm fares, eligibility for discounts and schedules with the operator.')
 article(10,'Days out',blocks(m['retireeActivities']),'Use these suggestions as starting points. Check access, weather and opening times.')
 for key,title in [('couples','Travelling as a couple'),('solo','Exploring independently'),('soloFemale','Solo travel for women')]:
  article(10,title,blocks(m[key],key),'Adjust the plan to your own needs and local conditions on the day.')
 article(10,'After dark',blocks(s,'nightTravel'),'A national rating cannot describe every street. Check your route on arrival.')
 a=data['countryDatingAndLifestyle'];e=data['countryExpatReception']
 chapter(11,'Lifestyle, dating and nightlife','Community, dating, relationship safety and adult entertainment','Learning a few words, visiting the same café and joining a local group can teach you more about a place than a weekend of sightseeing.',[('Hello','Bom dia','Good morning'),('Please','Por favor','A polite request'),('Excuse me','Com licença','Asking to pass')],[('Start with a small routine','Try the municipal library, a local language exchange or a regular walking group.'),('Be aware of housing pressure','Avoid treating low costs for visitors as a shared local experience. Ask neighbours what has changed.'),('Take generalisations lightly','The cultural notes describe possible experiences. Individual preferences and boundaries always come first.')])
 article(11,'Neighbours and community',blocks(e,'firstImpressions')+blocks(extract(c['demographics'],'socialAtmosphere datingCultureSummary'),'socialLife'),'These are qualitative observations. Experiences can differ even on the same street.')
 article(11,'Dating and relationships',blocks({'datingOpenness':str(c['demographics']['datingRating'])+' / 5 (editorial score)',**a},'socialExpectations'),'Use these observations as conversation starters. Do not infer consent or financial trust.')
 article(11,'Nightlife and adult entertainment',blocks(c['adultEntertainment'],'venuesAndSafety'),'Check the venue, door policy, local rules and the return journey.')
 article(12,'Questions before you move',blocks(data['countryFaqs']),'Use the checklists to prepare for a call with the relevant authority.','Six practical questions from the country guide')
 for i in range(5):form(i)
 refs=data['countryDossierDetails']['references']
 for j in range(0,len(refs),6):
  start(14,'Sources and publication notes','Official links, research limits and photograph credit' if not j else None)
  heading('Check the source','Select a source to open its website. The country research snapshot is dated 25 December 2026. Check for newer information before relying on a rule.')
  for i,v in enumerate(refs[j:j+6]):
   y=190+i*96;box(46,y,520,87,tint if i%2==0 else '#EEF3F7',8)
   txt(60,y+23,str(j+i+1).zfill(2)+'    '+v['domain'],12,navy,'Bold',width=465)
   para(60,y+42,v['title'],489,10.4,ink,'Body',13)
   txt(60,y+77,v['url'].split('/')[2]+'    /    Open source',9.2,accent,'Bold')
   b.linkURL(v['url'],(46,H-y-87,566,H-y),relative=0,thickness=0)
  end()
 start(14,'About this guide')
 heading('How to use this research','The country guide provides starting points for a longer stay. Replace examples with evidence for your household before making a financial commitment.')
 steps(205,[('Data and estimates','The Portugal country records supply costs, neighbourhood examples, visa notes and practical guidance. Budgets are planning choices. They are not surveyed national averages.'),('Exchange rates and timing','The examples use the December 2026 research snapshot. Euro requirements are separate from dollar conversions. Recheck the latest rate, visa thresholds and consular rules.'),('Personal circumstances','This general edition does not assume a nationality, tax residence or right to work. Ask the relevant authority about your specific route, treaty and family circumstances.'),('Third-party material','Cover photograph of Lisbon by Deensel via Wikimedia Commons, cropped, CC BY 2.0. Eurostat demographic indicators are credited in the source directory. Illustrations are original vector artwork.')],102)
 for y,t,url in [(644,'Lisbon photograph','https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg'),(674,'Creative Commons Attribution 2.0','https://creativecommons.org/licenses/by/2.0/'),(704,'Read the Portugal country page','https://refirely.com/country/portugal')]:
  txt(46,y,t,11,teal,'Bold');b.linkURL(url,(46,H-y-6,523,H-y+13),relative=0,thickness=0)
 txt(46,777,'© ReFIREly 2026    /    Master v1.0    /    Personal planning only',10,muted)
 end()
 b.save();return toc
entries=build([])
assert len(entries)==14,entries
assert build(entries)==entries
print(entries)

def free_downloads():
 import io,fitz
 from pathlib import Path
 global b
 folder=Path(output).parent
 master=fitz.open(output)
 bytitle={title:p for _,title,p in master.get_toc()}
 offer='https://refirely.com/dossier/portugal'
 country='https://refirely.com/country/portugal'
 def canvas():
  global b
  raw=io.BytesIO()
  b=Canvas(raw,pagesize=(W,H),pageCompression=1)
  return raw
 def finish(raw):
  b.save();return fitz.open(stream=raw.getvalue(),filetype='pdf')
 def link(x,y,w,text,url,color):
  box(x,y,w,38,color,8);txt(x+w/2,y+24,text,10.5,white,'Bold','center')
  b.linkURL(url,(x,H-y-38,x+w,H-y),relative=0,thickness=0)
 def export(doc,filename,title):
  doc.set_metadata({'title':'ReFIREly • Portugal Master v1.0 | '+title,'author':'ReFIREly'})
  dest=folder/filename
  doc.save(dest,garbage=4,deflate=True)
  with fitz.open(dest) as pdf:
   assert not pdf.is_form_pdf
   for page in pdf:
    assert all(l['kind']==fitz.LINK_URI for l in page.get_links())
    assert 'PRIVATE REVIEW' not in page.get_text()
 raw=canvas()
 box(0,0,W,H,paper);b.drawImage(logo,39,H-75,126,43,mask='auto',preserveAspectRatio=True)
 country_flag(531,41,17)
 txt(520,52,'PORTUGAL    /    MASTER v1.0',10,teal,'Bold','right')
 for j in range(3):signature(284+22*j,49,8,teal)
 txt(45,113,'Table of contents',30,navy,'Display')
 txt(46,142,f'{len(master)} pages   /   {len(entries)} chapters   /   5 fillable worksheets',12,muted)
 for j,(num,title,desc,p) in enumerate(entries):
  y=179+j*40;ac,ti=palette[j%4];box(46,y-15,32,31,ti,6)
  txt(62,y+5,f'{num:02}',10,ac,'Bold','center')
  txt(89,y,title,12,navy,'Bold')
  if num==11:desc=f"Dating and relationships {bytitle['Dating and relationships']}–{bytitle['Nightlife and adult entertainment']-1}   /   Nightlife and adult entertainment {bytitle['Nightlife and adult entertainment']}"
  txt(89,y+15,desc,10,muted,width=400)
  last=entries[j+1][-1]-1 if j+1<len(entries) else len(master)
  txt(565,y+6,(str(p) if p==last else str(p)+'–'+str(last)),12,ac,'Bold','right')
  line(89,y+21,566,y+21)
 link(46,754,248,'Explore Portugal online',country,blue)
 link(306,754,260,'View the Master dossier',offer,teal)
 txt(306,823,'Page numbers refer to the complete Portugal Master edition.',10,muted,'Body','center')
 end();index=finish(raw)
 export(index,'Portugal-Contents.pdf','Table of contents')
 raw=canvas();cover(True);sample=finish(raw)
 for j,title in enumerate(['Two ways to live in Portugal','Getting your bearings','Working remotely','Food and daily routines'],2):
  p=bytitle[title]
  sample.insert_pdf(master,from_page=p-1,to_page=p-1,links=False,annots=False,widgets=False)
  page=sample[-1];page.add_redact_annot(fitz.Rect(0,817,612,864),fill=(.988,.988,.988));page.apply_redactions()
  raw=canvas()
  txt(46,839,'FREE PREVIEW    /    '+str(j)+' OF 6',9,teal,'Bold')
  txt(306,839,'MASTER PAGE    '+str(p),9,muted,'Bold','center')
  txt(566,839,'View Portugal Master',10,blue,'Bold','right')
  end();foot=finish(raw);page.show_pdf_page(page.rect,foot,0)
  page.insert_link({'kind':fitz.LINK_URI,'from':fitz.Rect(433,819,573,854),'uri':offer})
 sample.insert_pdf(index)
 assert len(sample)==6
 export(sample,'Portugal-Preview.pdf','Free illustrated preview')
free_downloads()
