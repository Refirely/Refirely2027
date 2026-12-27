from reportlab.lib.utils import ImageReader
from PIL import Image
from pathlib import Path
root=Path('/workspace/NextFive')
ix,scenes=next((i,s.strip().split('|')[1:]) for i,s in enumerate(open('../Country-Art/scenes')) if s.startswith(name+'|'))
captions=open('../Country-Art/text').readlines()[ix].strip().split('|')
_,_,dark,main,yellow,red=open('../Country-Art/palette').readlines()[ix].split()
navy='#'+dark;teal='#'+main;gold='#'+yellow;terra='#'+red
def tintof(s):return '#'+bytes(round(231+v*.09) for v in bytes.fromhex(s[1:])).hex()
light=tintof(teal)
palette=[(v,tintof(v)) for v in [teal,terra,navy,teal]]
sheet=Image.open('../Country-Art/'+str(ix)+'.png')
def scene(j,y=194):
 # Use measured panel borders, then fit the art into the frame without distortion.
 edges={11:(.3311,.665),12:(.3331,.6661),13:(.333,.6357),14:(.3325,.6667),16:(.3315,.6661)}
 rows=(0,*edges[ix],1)
 x=sheet.width*(j%2)/2
 y0,y1=(sheet.height*v for v in rows[j//2:j//2+2])
 pane=sheet.crop((round(x)+6,round(y0)+6,round(x+sheet.width/2)-6,round(y1)-6))
 from PIL import ImageOps
 im=ImageOps.fit(pane,(500,346),method=Image.Resampling.LANCZOS,centering=(.33 if ix==13 and j==3 else .5,.5))
 box(0,y,612,173,navy)
 b.drawImage(ImageReader(im),0,H-y-173,250,173)
 txt(268,y+23,['HERITAGE','LOCAL ECONOMY','AT THE TABLE','ON THE MOVE','CULTURE','LANDSCAPE'][j],9,gold,'Bold')
 txt(268,y+47,scenes[j][0].upper()+scenes[j][1:],17,white,'Display',width=320)
 assert para(268,y+70,captions[j],314,11.3,white,'Body',15)<y+188
def social():
 start(11,'Population by age')
 heading('Who lives here?','Women per 100 men in each age group. The vertical line marks an equal number.')
 vals=extra['population'];m=max(140,max(vals)+10)
 for i,(t,v) in enumerate(zip(['All ages','25–34','35–44','45–54','55–64','65+'],vals)):
  y=210+i*55;txt(46,y+16,t,12,navy,'Bold')
  box(140,y,355,22,light,6);box(140,y,355*v/m,22,teal if i else terra,6)
  line(140+35500/m,y-4,140+35500/m,y+26,'#CDA758',2)
  txt(562,y+16,f'{v:.1f}',12,navy,'Bold','right')
 steps(567,[('Reading the bars','A value of 105 means about 105 women for 100 men. Age profiles vary by city, especially in university towns and seasonal destinations.'),('Where the figures come from','ReFIREly calculations from World Bank population shares by sex and age, 2024. The all-ages measure includes children.'),('Meeting people',extra['social'])],80);end()
 start(11,'Your social calendar');heading('A week to try','Choose a public place, an easy way home and a realistic spending limit.')
 for j,label in enumerate(['A daytime group to join','A recurring activity','A public first meeting','How I will get home','My weekly spending limit','A person I can call']):
  y=196+91*j;txt(46,y,label,12,navy,'Bold')
  b.acroForm.textfield(name='social'+str(j),tooltip=label,x=46,y=H-y-58,width=518,height=44,fontName='Helvetica',fontSize=11,fillColor=col(light),borderWidth=0,maxlen=76,fieldFlags='multiline')
 txt(46,773,'Keep personal details private. Save your answers locally with a PDF reader.',11,muted);end()
def case():
 start(2,'A neighbourhood trial');heading('Two places, one test','Spend a weekday in each area before comparing leases.')
 scene(0)
 steps(437,[(r['name'],r['text']) for r in extra['cities'][:2]]+[('Try this route',extra['checks'][0])],116);end()
 start(10,'Beyond the usual route');heading('A day away from home','Try a day trip without relying on a car or a hotel transfer.')
 scene(5)
 steps(434,[('Start with the return trip','Find the last departure that gets you home and plan for the one before it. Save a fallback taxi fare separately from the day’s budget.'),('Budget for repeated journeys',extra['checks'][1]),('Watch for seasonal changes','Compare weekend and weekday timetables. An attractive place for a short visit can feel isolated when the visiting season ends.')],116);end()
