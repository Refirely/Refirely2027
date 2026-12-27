"""Extract only the wide cover illustration from an approved ReFIREly Master."""
import argparse, fitz, io, re
from pathlib import Path
from PIL import Image
parser=argparse.ArgumentParser()
parser.add_argument("country")
parser.add_argument("master",type=Path)
args=parser.parse_args()
assert re.fullmatch('[a-z]+(-[a-z]+)*',args.country)
doc=fitz.open(args.master)
cover=doc[0]
assert args.country.replace('-',' ') in cover.get_text().lower()
assert 'PRIVATE REVIEW' not in cover.get_text()
art=[i for i in cover.get_image_info(xrefs=True) if i['width']>650 and fitz.Rect(i['bbox']).width>cover.rect.width*.8 and fitz.Rect(i['bbox']).height>200]
assert len(art)==1 and art[0]['xref']>0, 'Expected one wide, embedded illustration'
out=Path(__file__).resolve().parents[1]/'src/assets/dossier-covers'
out.mkdir(exist_ok=True,parents=True)
img=Image.open(io.BytesIO(doc.extract_image(art[0]['xref'])['image'])).convert('RGB')
img.thumbnail((1280,800))
img.save(out/(args.country+'.webp'),quality=90,method=5)
