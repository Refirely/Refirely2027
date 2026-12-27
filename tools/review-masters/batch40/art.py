from pathlib import Path as P
import random,math,json,cairosvg
from PIL import Image
def art(k,i,j):
 random.seed(i*8+j)
 capital,pal,scenes,caps,flag=json.load(open(k+'.art'))
 n,a,g,b=['#'+x for x in pal.split()]
 w='#FFF3D5';t='#39918F';r='#C9573F';l='#87A35A';p='#F2B373';d='#243A4B'
 z=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#55ABB9"/><stop offset="1" stop-color="#FFF3CC"/></linearGradient></defs>']
 def el(what,c):z.append('<'+what+' fill="'+c+'"/>')
 def R(x,y,u,h,c):el(f'rect x="{x}" y="{y}" width="{u}" height="{h}"',c)
 def E(x,y,u,h,c):el(f'ellipse cx="{x}" cy="{y}" rx="{u}" ry="{h}"',c)
 def D(path,c):el('path d="'+path+'"',c)
 def group(x,y,s=1,angle=0):z.append(f'<g transform="translate({x} {y}) scale({s}) rotate({angle})">')
 def end():z.append('</g>')
 def arch(x,y,h,c):E(x,y,h*.4,h*.4,c);R(x-h*.4,y,h*.8,h,c)
 def house(x,y,s,c,style):
  group(x,y,s);R(-50,-140,100,140,c);R(27,-140,23,140,'#00000022');R(-55,-148,110,9,n)
  if style==1:D('M-56 -148 L0 -205 L56 -148Z',r);D('M0 -205 L56 -148 H34Z',n)
  for yy in [-118,-70]:
   for xx in [-33,-6,20]:
    R(xx-3,yy-3,21,33,w);R(xx,yy,15,26,n);R(xx+3,yy+3,5,15,t);R(xx+6,yy,2,23,w)
   if i in [0,7,8,2]:
    R(-45,yy+17,90,3,n);R(-45,yy+29,90,5,n)
    for q in range(-44,46,6):R(q,yy+17,2,14,n)
  arch(0,-25,27,n);end()
 def tree(x,y,s,palm=False):
  group(x,y,s);D('M-7 0 Q8 -65 -6 -140 L4 -140 Q18 -50 6 0Z',n)
  if palm:
   for q in range(-115,130,32):
    group(0,-125,1,q);D('M0 0 Q-20 -56 13 -97 Q25 -44 0 0',random.choice([n,t,l]));end()
  else:
   E(0,-126,29,83,n);E(-7,-136,23,70,l);E(-14,-152,10,39,'#BDD27A')
  end()
 R(0,0,1000,500,'url(#sky)');E(685,139,72,72,'#FFF1AF')
 for x,y in [(130,97),(480,59),(840,166)]:
  for q in range(5):E(x+q*29,y,55,random.randrange(6,23),w)
 for q in range(5):
  x=265+q*32;y=100+q%3*11;group(x,y,.6);D('M-23 0 Q-9 -5 0 3 Q10 -6 23 0 Q9 -1 0 10Z',n);end()
 for h,c in [(0,'#6C99A0'),(54,'#427B81'),(100,'#235765')]:
  pts=' '.join(str(x)+','+str(random.randint(136,254)+h) for x in range(-20,1100,85))
  D('M-20 500 L'+pts+' L1100 500Z',c)
 R(0,352,1000,148,t if i in [0,2,5,6,7] or (j==5 and i in [0,8]) else p)
 for q in range(135):R(random.randrange(1000),random.randrange(360,500),random.randrange(4,78),random.randrange(1,4),random.choice(['#ffffff55','#17384733']))
 if j in [-1,0]:
  for q in range(14):house(q*80,348,random.uniform(.37,.66),random.choice([p,w,g,r]),1)
  for q in range(8):
   if 1<=q<=5:continue
   house(78+q*121,365,random.uniform(.88,1.24) if i!=5 else .75,random.choice([w,g,r,t,p] if i==0 else [p,w,g]),int(i in [3,4,7,5]))
  if i in [4,8,9]:
   D('M30 336L395 55 452 55 887 336Z','#4D778E')
   if i==4:D('M265 155L395 55 452 55 626 168 498 125 460 149 403 114 335 152 358 120Z',w)
  if i in [0,7,9]:
   R(273,255,454,108,w);R(425,181,150,178,w)
   D('M421 183Q390 125 500 65Q610 125 579 183Z',r if i==0 else w if i==7 else t)
   R(498,39,4,35,n);arch(500,276,87,n)
   for x in [300,350,397,603,650,700]:arch(x,308,47,n)
   for x in ([296,361,424,576,639,704] if i==0 else [295,705]):
    R(x-15,160,30,200,p);D(f'M{x-23} 162l23 -74 23 74Z',r if i==0 else w);R(x-22,190,44,6,n)
  if i==1:
   for h in range(7):
    u=76+h*31;R(490-u,130+h*34,u*2,34,l);R(490-u,150+h*34,u*2,14,'#73574A')
   for x in [445,540]:house(x,149,.41,p,1)
  if i in [2,3]:
   R(360,210,300,155,w)
   for x,h in ([(361,190),(510,255),(652,190)] if i==3 else [(375,243),(625,243)]):
    R(x-43,358-h,86,h,p);D(f'M{x-56} {360-h}l56 -105 56 105Z',r if i==3 else n)
    for y in range(392-h,351,50):arch(x,y,33,n)
   arch(500,295,65,n)
  if i in [4,5]:
   group(625 if i==4 else 500,355)
   R(-92,-270,184,270,r)
   for h in range(4 if i==4 else 2):
    u=163-h*18 if i==4 else 236-h*48
    group(0,-68-66*h);R(-u*.7,0,u*1.4,66,r)
    for x in range(-int(u*.6),int(u*.6),33):R(x,7,22,59,n)
    D(f'M{-u} -12 Q{-u*.6} 3 0 -66 Q{u*.6} 3 {u} -12 L{u-19} 8 H{-u+19}Z',n);R(-u+20,8,2*u-40,5,g);end()
   end()
  if i==6:
   R(488,28,18,330,n)
   for h in range(8):
    group(497,74+h*35);D('M-62 0H62L51 35H-51Z',t);R(-62,0,124,5,n);R(-46,6,13,29,'#A9D6CE');end()
  if i==8:
   R(270,167,460,119,g);R(272,226,100,140,g);R(628,226,100,140,g);arch(500,285,88,n)
   E(500,147,64,64,g);E(500,144,39,39,w);R(497,110,6,35,n);R(497,143,23,5,n);R(260,187,480,10,w)
 if j==1:
  for q in range(12):D(f'M{380+q*20} 305L{q*107} 500 h80 Z',l if q%2 else '#467558')
  for q in range(5):tree(270+q*110,342,.56)
 if j==2:
  R(0,263,1000,237,'#AD6041');E(494,301,229,135,n);E(494,285,226,132,w);E(494,284,195,103,g if i in [1,2,9] else p)

  E(494,281,177,102,['#A94422','#F9EDCA','#B47833','#EEE4C4','#A76934','#FFEBC5','#873E23','#FBC048','#953D22','#CE873E'][i])
  for q in range(16):
   group(490+math.cos(q*.79)*(135-q*5),280+math.sin(q*.79)*(78-q*3),1,q*33)
   E(0,0,26,11,[l,r,p,w][q%4]);end()
  if i==5:E(491,280,72,41,w);E(491,280,31,22,g)
  if i==7:group(496,270,1,-18);R(-173,-38,346,76,'#D78025');E(-170,0,18,38,g);end()
  if i==9:
   for x in [396,504,614]:E(x,266,69,48,p);E(x,260,62,41,'#F2CF83');E(x,259,39,21,'#CE873E')
 if j==3:
   R(0,365,1000,135,d);R(0,402,1000,9,w);R(238,192,520,182,a);R(238,184,520,12,w);R(238,310,520,12,g)
   for x in range(254,736,61):R(x,210,49,76,n);R(x+4,214,36,60,t)
   for x in (334,655):E(x,370,32,32,n);E(x,370,14,14,w)
   if i in [0,2]:D('M440 184 L505 128 442 76 H455 L523 128 455 184Z',n)
 if j==4:
  for a1 in range(7+i):
   group(500,250,1,a1*360/(7+i));D('M0 0 Q-100 -124 0 -211 Q100 -124 0 0',g if a1%2 else a);D('M0 -45 Q-48 -113 0 -180 Q48 -113 0 -45',w);end()
  E(500,250,52,52,n);E(500,250,34,34,g)
 for x in [104,178,854,935]:tree(x,438+(x%33),1.18+x%4*.18,i in [1,7,6,9])
 for x in range(0,1100,52):
  if 235<x<770:continue
  E(x,501,72,random.randrange(34,92),n)
  for q in range(5):E(x+q*9,random.randrange(434,490),7,7,random.choice([r,w,g]))
 z.append('</svg>')
 return Image.open(__import__('io').BytesIO(cairosvg.svg2png(bytestring=''.join(z).encode(),output_width=1600 if j<0 else 880))).convert('RGB')
for i,k in enumerate(P('keys').read_text().split()):
 art(k,i,-1).save(k+'-cover.png')
 sheet=Image.new('RGB',(1760,1320))
 for j in range(6):sheet.paste(art(k,i,j),(880*(j%2),440*(j//2)))
 sheet.save(k+'-sheet.png');print(k,flush=True)
