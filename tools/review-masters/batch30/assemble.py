from pathlib import Path as P
s=P('../NextFive/Approval/render.py').read_text().replace('../ref/src/data/fiveEditions.json','../Batch30/records.json').replace('AI illustration','ReFIREly illustration')
s=s[:s.index('layout=local')]+"""capital,pal,scenes,captions,flag=json.load(open('../Batch30/'+cid+'.art'))
dark,main,yellow,red=pal.split()
from PIL import Image
im=Image.open('../Batch30/'+cid+'.png')
src=src.replace("{'croatia':2,'philippines':2,'brazil':10/7}.get(c['id'],1.5)",str(im.width/im.height))
src=src.replace("json.load(open('src/data/guidePalettes.json'))[c['id']]","('#'+dark,'#'+main,'#FAF3DE','#'+yellow,'sun',extra['landmark'],'Retiring or working remotely?')")
src=src.replace('public/guide-art/', '../Batch30/').replace("if c['id'] in json.load(open('src/data/sixReviews.json'))","if True")
"""+s[s.index('layout=local'):]
s=s[:s.index('root=Path')]+"""ix=12
"""+s[s.index("navy='#'+dark"):]
s=s.replace("'../Country-Art/'+str(ix)+'.png'","'../Batch30/'+cid+'-sheet.png'")
s=s[:s.index('def scrub')]+P('payload').read_text()+s[s.index('def add_guides'):]
s=s.replace('for group in extra','for group in extra')
P('render.py').write_text(s)
