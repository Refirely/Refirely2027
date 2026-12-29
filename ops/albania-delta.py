"""Prepare a metadata-only delta. Refuse any other build. No Google credentials."""
from pathlib import Path
import hashlib,urllib.request,subprocess,shutil,sys
sources={
  "/assets/index-CgjIZ5UD.js": "efdb4643ddd874853ce3f98128f793a02060a7bb99f9088f7b06477c792f9af1",
  "/assets/PortugalOffer-BBEvwggG.js": "df2f4292ac04602582387439716c2a590b1239833b4d1f38980dcfd5c5e0e346",
  "/assets/CountryDossierPdfPage-H99drore.js": "0a78cd8381081b8c18f2e8bacf063a6fcbc3075a2035595465a28a3dd4b79ee1",
  "/assets/DossiersStorefrontPage-B9IsuBho.js": "c7da545be1553ec760a85bdd50cc4ca75005d6e5697d5dabed6f920de48f97c9"
}
def require(ok,reason):
    if not ok:raise ValueError(reason)
def patch(path,data):
    require(hashlib.sha256(data).hexdigest()==sources[path],'Site has changed: '+path)
    before=data
    pairs=[]
    for folder,filename in [('dossier-covers','cover'),('card-small','card')]:
        prefix=b'"../assets/'+folder.encode()+b'/'
        marker=prefix+b'brazil.webp":'
        n=(3 if folder=='dossier-covers' else 2) if path.startswith('/assets/index-') else int(folder=='dossier-covers')
        require(data.count(marker)==n,'Unexpected artwork index')
        existing=data.count(prefix+b'albania.webp"')
        if path.startswith('/assets/index-'):
            require(existing==n,'Existing Albania artwork changed')
            continue
        require(not existing,'Unexpected Albania artwork')
        if folder=='card-small':continue
        addition=prefix+b'albania.webp":"/assets/albania-berat-de88b0f0a578.jpg",'
        data=data.replace(marker,addition+marker)
        pairs.append(addition)
    if path.startswith('/assets/index-'):
        marker=b'brazil:{version:`v1.0`,pages:85,edition:`December 2026`,worksheets:!1}'
        require(data.count(marker)==1 and b'albania:{version:' not in data,'Unexpected sample index')
        new=marker.replace(b'brazil:',b'albania:').replace(b'pages:85',b'pages:114')+b','
        data=data.replace(marker,new+marker)
        pairs.append(new)
    restored=data
    for extra in pairs:restored=restored.replace(extra,b'')
    require(before==restored,'Non-metadata byte difference')
    return data
if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=False)
    (out/'assets').mkdir()
    for path in sources:
        with urllib.request.urlopen('https://refirely.com'+path,timeout=25) as r:
            require(r.url=='https://refirely.com'+path,'Unexpected redirect')
            data=patch(path,r.read(12000000))
        (out/path[1:]).write_bytes(data)
        subprocess.run(['node','--input-type=module','--check'],input=data,check=True)
    subprocess.run([sys.executable,'tools/bootstrap-albania.py'],check=True)
    for i in range(1,7):
        name=Path('sample-pages/albania')/f'{i}.webp'
        (out/name).parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(Path('public')/name,out/name)
    with urllib.request.urlopen('https://refirely.com/assets/albania-berat-de88b0f0a578.jpg',timeout=30) as r:
        require(r.read(2)==b'\xff\xd8','Expected current Albania illustration')
    print('Only gallery metadata, artwork references and six public sample images in delta')
