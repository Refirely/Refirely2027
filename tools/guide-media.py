"""Generate only from the public commerce sample, never from a Master.
Run before Vite with python tools/guide-media.py albania v1.0 2026-12
Requires Poppler and Pillow. Run after catalogue activation and before deploying the storefront.
"""
import argparse, json, re, subprocess, tempfile, urllib.request, hashlib
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
API='https://commerce-live-api-795180907285.asia-south1.run.app/api/'
def fetch(path):
    with urllib.request.urlopen(API+path,timeout=45) as r:
        if r.url!=API+path: raise ValueError('Unexpected redirect')
        data=r.read(16*1024*1024+1)
        if len(data)>16*1024*1024: raise ValueError('Oversize response')
        return data

def build(country,version,month):
    if not re.fullmatch('[a-z][a-z0-9-]{1,63}',country) or not re.fullmatch(r'v\d+\.\d+',version) or not re.fullmatch(r'20\d\d-(0[1-9]|1[012])',month):
        raise ValueError('Invalid publication details')
    def current():
        return next(x for x in json.loads(fetch('catalog'))['products'] if x['countryId']==country and x['version']==version)
    product=current()
    data=fetch('samples/'+country+'/preview')
    if not data.startswith(b'%PDF-'): raise ValueError('Missing sample')
    with tempfile.TemporaryDirectory() as tmp:
        t=Path(tmp)
        pdf=t/'sample.pdf'
        pdf.write_bytes(data)
        if not re.search(rb'^Pages:\s+6\s*$',subprocess.check_output(['pdfinfo',pdf]),re.M):
            raise ValueError('Expected six public sample pages')
        subprocess.run(['pdftoppm','-scale-to','1280','-png',pdf,t/'page'],check=True,timeout=90)
        subprocess.run(['pdfimages','-f','1','-l','1','-png',pdf,t/'image'],check=True,timeout=45)
        images=[]
        for p in t.glob('image-*.png'):
            with Image.open(p) as im:
                if im.mode=='RGB' and im.width>=640 and 1.5<=im.width/im.height<=2.6:
                    images.append((im.width,p))
        if not images: raise ValueError('Review the cover manually before shipping')
        key=hashlib.sha256(data).hexdigest()[:20]
        target=ROOT/'public/guide-media'/country/key
        target.mkdir(parents=True,exist_ok=True)
        for i in range(1,7):
            with Image.open(t/f'page-{i}.png') as im:
                im.save(target/f'{i}.webp',quality=87)
                im.thumbnail((320,455))
                im.save(target/f'thumb-{i}.webp',quality=82)
        for folder,width in [('dossier-covers',1024),('card-small',384)]:
            with Image.open(max(images)[1]) as im:
                im.thumbnail((width,width))
                im.save(t/(folder+'.webp'),quality=86)
        if current()!=product: raise ValueError('Publication changed during generation')
        for folder in ['dossier-covers','card-small']:
            dest=ROOT/'src/assets'/folder
            dest.mkdir(parents=True,exist_ok=True)
            (dest/(country+'.webp')).write_bytes((t/(folder+'.webp')).read_bytes())
        (target.parent/'edition.json').write_text(json.dumps(dict(country=country,version=version,month=month,key=key)))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('country')
    p.add_argument('version')
    p.add_argument('month')
    args=p.parse_args()
    build(args.country,args.version,args.month)
