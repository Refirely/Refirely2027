"""Bootstrap the public Albania gallery until its catalogue media is refreshed."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib,json,subprocess,urllib.request,shutil
root=Path(__file__).resolve().parents[1]
api='https://commerce-live-api-795180907285.asia-south1.run.app/api/'
def fetch(path):
    req=urllib.request.Request(api+path,headers={'Origin':'https://refirely.com'})
    with urllib.request.urlopen(req,timeout=30) as response:
        if response.url!=req.full_url:raise ValueError('Unexpected redirect')
        return response.read(16777217)
items=json.loads(fetch('catalog'))['products']
albania=next(row for row in items if row['countryId']=='albania')
if albania.get('media'):
    print('Serving live generated media.')
    raise SystemExit()
if (albania['version'],albania['pages'])!=('v1.0',114):
    raise ValueError('Different edition. Refresh media through Publishing.')
data=fetch('samples/albania/preview')
if hashlib.sha256(data).hexdigest()!='faf2f04a8a5c3f1aa84fe0f2c8af64ae4625e941efc344846de4b8245c82dfd3':
    raise ValueError('Public sample changed. Refresh media through Publishing.')
with TemporaryDirectory() as tmp:
    folder=Path(tmp)
    (folder/'preview.pdf').write_bytes(data)
    subprocess.run(['/usr/bin/python3','-I',root/'services/commerce/render-preview.py'],cwd=tmp,check=True,timeout=35)
    def copy(name,dest):
        dest.parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(folder/(name+'.webp'),dest)
    for i in range(1,7):copy(str(i),root/f'public/sample-pages/albania/{i}.webp')
    copy('card',root/'src/assets/card-small/albania.webp')
    copy('cover',root/'src/assets/dossier-covers/albania.webp')
    index=root/'src/data/sampleIndex.json'
    entries=json.loads(index.read_text())
    entries['albania']={'pages':114,'version':'v1.0','edition':'December 2026','worksheets':False}
    index.write_text(json.dumps(entries,indent=2,ensure_ascii=False)+'\n')
