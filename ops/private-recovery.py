"""Run in the owner's Google Cloud Shell only. No cloud writes or external uploads."""
import json, os, re, subprocess, sys, tarfile, tempfile
from pathlib import Path
from contextlib import closing
PROJECT='refirely2026'
REGION='asia-south1'
SERVICE='commerce-live-api'
ROOT=Path(__file__).resolve().parents[1]/'services/commerce'
def compare(stream,target,reference):
    counts=[0,0,0]
    names=set()
    total=0
    with tarfile.open(fileobj=stream,mode='r|*') as archive:
        for m in archive:
            if not m.isfile() or not re.fullmatch(r'(?:\./)?app/[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:mjs|cjs|js|py)',m.name):
                continue
            name=Path(m.name).name
            total+=m.size
            if total>32*1024**2 or name in names: raise ValueError('Unexpected module size or duplicate')
            names.add(name)
            data=archive.extractfile(m).read()
            with (target/name).open('xb') as f: f.write(data)
            ref=reference/name
            if not ref.is_file() or ref.is_symlink(): counts[2]+=1
            elif ref.read_bytes()==data: counts[0]+=1
            else: counts[1]+=1
    if 'live.mjs' not in names: raise ValueError('Entry point unavailable')
    return counts
def read(*args):
    return subprocess.check_output(args,text=True).strip()
def run():
    os.umask(0o077)
    svc=json.loads(read('gcloud','run','services','describe',SERVICE,'--project='+PROJECT,'--region='+REGION,'--format=json(status.traffic)'))
    active=[x for x in svc['status']['traffic'] if x.get('percent',0)>0]
    if len(active)!=1 or active[0]['percent']!=100:sys.exit('Stopped: split traffic')
    rev=active[0]['revisionName']
    if not re.fullmatch(SERVICE+r'-[a-z0-9-]+',rev):sys.exit('Unexpected revision')
    image=read('gcloud','run','revisions','describe',rev,'--project='+PROJECT,'--region='+REGION,'--format=value(status.imageDigest)')
    host=REGION+'-docker.pkg.dev'
    if not re.fullmatch(re.escape(host+'/'+PROJECT+'/')+r'[a-z0-9_-]+/commerce-live-api@sha256:[0-9a-f]{64}',image):sys.exit('Stopped: image reference needs review')
    print('Serving revision:',rev,flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        os.environ['DOCKER_CONFIG']=tmp
        (Path(tmp)/'config.json').write_text(json.dumps({'credHelpers':{host:'gcloud'}}))
        subprocess.run(['docker','pull','--quiet',image],check=True,stdout=subprocess.DEVNULL)
        cid=read('docker','create','--network','none',image)
        try:
            target=Path(tempfile.mkdtemp(prefix='refirely-private-',dir=Path.home()))
            with subprocess.Popen(['docker','export',cid],stdout=subprocess.PIPE) as p:
                with closing(p.stdout):counts=compare(p.stdout,target,ROOT)
                if p.wait():sys.exit('Stopped: incomplete export')
            print('Private directory:',target.name)
            print('Module counts: identical %d, different %d, additional %d'%tuple(counts))
            print('No deployment or IAM change.')
        finally:
            subprocess.run(['docker','rm','-v',cid],stdout=subprocess.DEVNULL,check=True)
def test():
    import io
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        ref=root/'ref'
        ref.mkdir()
        (ref/'live.mjs').write_bytes(b'x')
        (ref/'a.js').write_bytes(b'y')
        buf=io.BytesIO()
        with tarfile.open(fileobj=buf,mode='w') as out:
            for name in ['app/live.mjs','app/a.js','app/new.py','app/key.json','app/.env','app/node_modules/x.js','app/../escape.js','app/file.pdf']:
                m=tarfile.TarInfo(name)
                m.size=1
                out.addfile(m,io.BytesIO(b'x'))
        buf.seek(0)
        assert compare(buf,root,ref)==[1,1,1]
        assert {p.name for p in root.iterdir()}=={'ref','a.js','live.mjs','new.py'}
    print('Synthetic module comparison passed')
if __name__=='__main__':
    if sys.argv[1:]==['--test']:test()
    elif sys.argv[1:]==['--private-recovery']:run()
    else:sys.exit('Choose --test or --private-recovery')
