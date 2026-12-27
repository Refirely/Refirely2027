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
 if i==5:D('M0 361L180 261 286 201 326 98 621 98 678 171 780 238 870 200 1000 337Z','#476073');D('M324 98 H626 L672 158 598 147 562 184 551 124 475 160 451 114 396 147Z','#AD8882')
 if j==5 and i in [2,8,9]:
  R(0,242,1000,250,t)
  D('M333 293H553L515 321H369Z',n);D('M430 289V145L344 289Z',w)
 if i==1 and j==5:
  for x,y,s in [(360,160,.9),(638,101,.68),(470,64,.33)]:
   group(x,y,s);E(0,0,46,55,r);E(0,0,28,55,w);E(0,0,12,55,g);R(-9,61,18,12,n);end()
 R(0,352,1000,148,t if i in [1,5,6,8,9] or j==5 else p)
 for q in range(135):R(random.randrange(1000),random.randrange(360,500),random.randrange(4,78),random.randrange(1,4),random.choice(['#ffffff55','#17384733']))
 if j in [-1,0]:
  for q in range(14):house(q*80,348,random.uniform(.37,.66),random.choice([p,w,g,r]),1)
  for q in range(8):
   if i in [1,4,6,9] and 1<=q<=5:continue
   house(78+q*121,365,random.uniform(.88,1.24) if i!=5 else .75,random.choice([w,g,r,t,p] if i==0 else [p,w,g]),int(i in [3,4,7,5]))
  if i==7:
   R(403,241,192,119,p);R(448,153,102,108,w);D('M423 153L498 48 575 153Z',r);D('M375 244 L494 183 625 244Z',n)
   for x in [467,497,527]:arch(x,172,26,n)
   arch(498,298,64,n)
  if i==3:
   for x in [332,499,666]:
    group(x,357,1);R(-70,-145,140,146,a);R(-80,-170,160,83,b);D('M-92 -170 Q-30 -175 0 -202 Q30 -175 92 -170Z',n)
    for x1 in range(-65,66,36):R(x1,-151,21,43,w);R(x1+3,-149,15,38,n)
    arch(0,-42,46,w);end()
  if i in [1,8]:
   group(485,352);E(0,-144,108,103,n);R(-111,-145,222,145,p);R(-120,-150,240,10,w);R(-3,-280,6,35,g)
   for x in range(-87,99,35):arch(x,-102,40,n)
   if i==1:
    for x in [-155,155]:
     R(x-10,-240,20,245,w);R(x-17,-195,34,7,p);D(f'M{x-13} -240l13 -70 13 70Z',n)
   end()
  if i==6:
   D('M437 358 L463 120 H520 L550 358Z',w);R(470,80,43,45,n);R(481,88,20,21,g);R(447,117,92,14,n);D('M453 80L492 47 531 80Z',r)
  if i in [4,9]:
   for x,s in ([(380,1),(554,.83)] if i==4 else [(305,.58),(692,.58),(410,.8),(590,.8),(500,1)]):
    group(x,360,s)
    if i==9:
     for q in range(11):
      u=87-q*7;R(-u,-q*25-24,u*2,25,'#B56943');R(-u-3,-q*25-27,u*2+6,6,n)
     D('M-15 -276L0 -320 15 -276Z',n);arch(0,-81,58,d)
    else:
     R(-41,-226,82,226,r);D('M-55 -224L0 -325 55 -224Z',n);E(0,-184,23,23,w);R(-2,-200,4,20,d);R(0,-184,11,4,d);arch(0,-57,58,n)
    end()
  if i==2:
   R(300,179,380,182,p)
   for y in [224,316]:
    for x in range(340,690,60):arch(x,y,52,n)
   R(288,258,404,12,w);R(288,166,404,14,w)
 if j==1:
  for q in range(12):D(f'M{380+q*20} 305L{q*107} 500 h80 Z',l if q%2 else '#467558')
  for q in range(5):tree(270+q*110,342,.56)
 if j==2:
  R(0,263,1000,237,'#AD6041');E(494,301,229,135,n);E(494,285,226,132,w);E(494,284,195,103,g if i in [1,2,9] else p)
  for q in range(7):
   x=round(490+math.cos(q*.9)*112);y=round(285+math.sin(q*.9)*53);group(x,y,.78,q*20)
   if i in [0,3,4,8]:D('M-66 0 Q0 -118 66 0 Q0 35 -66 0',r);D('M-60 -3 Q0 -108 60 -3 Q0 15 -60 -3',g)
   elif i in [6,7]:E(0,0,73,51,'#AD5421');E(0,0, sixty:=60,42,w);E(0,0,23,21,g)
   elif i==5:R(-45,-42,90,83,p);E(0,0,34,24,'#954119');E(13,4,17,7,l)
   elif i==2:E(0,0,39,26,'#F0D479');E(9,0,18,7,'#AD607B')
   elif i==9:D('M-46 0Q-8 -60 50 0Q-8 60 -46 0Z',l);E(0,0,28,21,p)
   else:E(0,0,38,22,r);E(17,9,23,8,l)
   end()
 if j==3:
  if i==7:
   R(403,241,192,119,p);R(448,153,102,108,w);D('M423 153L498 48 575 153Z',r);D('M375 244 L494 183 625 244Z',n)
   for x in [467,497,527]:arch(x,172,26,n)
   arch(498,298,64,n)
  if i==3:
   for x in [332,499,666]:
    group(x,357,1);R(-70,-145,140,146,a);R(-80,-170,160,83,b);D('M-92 -170 Q-30 -175 0 -202 Q30 -175 92 -170Z',n)
    for x1 in range(-65,66,36):R(x1,-151,21,43,w);R(x1+3,-149,15,38,n)
    arch(0,-42,46,w);end()
  if i in [1,8]:
   D('M228 313 H774 L691 393 H300Z',n);R(316,244,361,70,w);R(392,182,211,62,w);R(444,126,55,56,r)
   for x in range(330,655,39):R(x,257,24,27,n)
  else:
   R(0,365,1000,135,d);R(0,402,1000,9,w);R(238,192,520,182,a);R(238,184,520,12,w);R(238,310,520,12,g)
   for x in range(254,736,61):R(x,210,49,76,n);R(x+4,214,36,60,t)
   for x in (334,655):E(x,370,32,32,n);E(x,370,14,14,w)
   if i in [4]:D('M440 184 L505 128 442 76 H455 L523 128 455 184Z',n)
 if j==4:
  for a1 in range(7+i):
   group(500,250,1,a1*360/(7+i));D('M0 0 Q-100 -124 0 -211 Q100 -124 0 0',g if a1%2 else a);D('M0 -45 Q-48 -113 0 -180 Q48 -113 0 -45',w);end()
  E(500,250,52,52,n);E(500,250,34,34,g)
 for x in [104,178,854,935]:tree(x,438+(x%33),1.18+x%4*.18,i in [2,5,6,9])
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
