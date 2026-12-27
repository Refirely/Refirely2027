from PIL import Image
import fitz,glob
a=Image.new('RGB',(900,525),'white')
for row,f in enumerate(sorted(glob.glob('Final/*Master*'))):
 d=fitz.open(f);ps=[p for p in d if any(x in p.get_text() for x in ['HERITAGE','AT THE TABLE','ON THE MOVE','LANDSCAPE','LOCAL ECONOMY','CULTURE']) and any(abs(i['bbox'][1]-194)<1 for i in p.get_image_info())]
 print(f,[p.number+1 for p in ps])
 for j,p in enumerate(ps):
  pix=p.get_pixmap(clip=fitz.Rect(0,194,250,367),matrix=fitz.Matrix(.59,.59))
  a.paste(Image.frombytes('RGB',(pix.width,pix.height),pix.samples),(j*150,row*105))
a.save('scenes.jpg',quality=93)
