"""Firebase Hosting only. Fail closed if the current version cannot be reproduced."""
import os,json,hashlib,gzip,urllib.request,urllib.parse,sys,re,time
from pathlib import Path
import subprocess
from importlib import import_module
delta=import_module('albania-delta')
site='sites/refirely2026'
base='https://firebasehosting.googleapis.com/v1beta1/'
def require(ok,msg):
    if not ok:raise RuntimeError(msg)
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
opener=urllib.request.build_opener(NoRedirect)
def request(url,method='GET',payload=None):
    if not url.startswith('https://'):url=base+url
    u=urllib.parse.urlparse(url)
    require(u.scheme=='https' and u.netloc in ('firebasehosting.googleapis.com','upload-firebasehosting.googleapis.com'),'Invalid hosting service')
    binary=isinstance(payload,bytes)
    data=payload if binary or payload is None else json.dumps(payload).encode()
    req=urllib.request.Request(url,method=method,data=data,headers={'Authorization':'Bearer '+os.environ['HOSTING_TOKEN'],'Content-Type':'application/octet-stream' if binary else 'application/json'})
    with opener.open(req,timeout=50) as r:
        data=r.read()
        return {} if binary or not data else json.loads(data)
def current():
    release=request(site+'/releases?pageSize=1')['releases'][0]
    require(release['type'] in ('DEPLOY','ROLLBACK'),'Site not currently deployed')
    name=release['version']['name']
    require(re.fullmatch(site+r'/versions/[A-Za-z0-9_-]+',name),'Unexpected site')
    return name
def inventory(name):
    result={};token=''
    while True:
        data=request(name+'/files?'+urllib.parse.urlencode({'pageSize':1000,'pageToken':token}))
        for f in data.get('files',[]):
            require(f['status']=='ACTIVE' and f['path'] not in result,'Invalid file inventory')
            result[f['path']]=f['hash']
        token=data.get('nextPageToken')
        if not token:return result
def plan(old,folder):
    files=dict(old)
    assets=set(delta.sources)|{'/sample-pages/albania/'+str(i)+'.webp' for i in range(1,7)}
    require({'/index.html','/sitemap.xml',*delta.sources}<=set(old),'Different source release')
    require(set(old)&assets==set(delta.sources),'Existing Albania artwork requires review')
    require({'/'+p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file()}==assets,'Unexpected release files')
    uploads={}
    for key in assets:
        raw=(folder/key[1:]).read_bytes()
        if key in delta.sources:
            with opener.open('https://refirely.com'+key,timeout=30) as r:
                require(delta.patch(key,r.read())==raw,'Build mismatch')
        else:require(raw[:4]==b'RIFF' and raw[8:12]==b'WEBP','Bad WebP')
        gz=gzip.compress(raw,mtime=0)
        digest=hashlib.sha256(gz).hexdigest()
        files[key]=digest
        uploads[digest]=gz
    return files,uploads
def release(name):
    return request(site+'/releases?versionName='+name,'POST',{'message':'Approved Albania gallery and thumbnail release'})
def main():
    old=current()
    config=request(old)['config']
    original=inventory(old)
    files,uploads=plan(original,Path(sys.argv[1]))
    print('Verified baseline',old,len(original),'files',flush=True)
    if os.environ.get('MODE')!='publish':return
    require(os.environ['BASELINE']==old,'Baseline approval missing or stale')
    new=request(site+'/versions','POST',{'config':config})['name']
    require(new.startswith(site+'/versions/') and new!=old,'Wrong destination')
    pairs=list(files.items())
    for start in range(0,len(pairs),500):
        result=request(new+':populateFiles','POST',{'files':dict(pairs[start:start+500])})
        for digest in result.get('uploadRequiredHashes',[]):
            require(digest in uploads,'Firebase needs an unchanged source file. Abort before release.')
            request(result['uploadUrl']+'/'+digest,'POST',uploads[digest])
    final=request(new+'?updateMask=status','PATCH',{'status':'FINALIZED'})
    require(final['status']=='FINALIZED' and final.get('config')==config,'Hosting settings changed')
    require(inventory(new)==files,'New release manifest mismatch')
    require(current()==old,'Concurrent deployment detected')
    release(new)
    try:
        require(current()==new,'Unexpected release after promotion')
        public={k:v for k,v in os.environ.items() if k in ('PATH','HOME','LANG','RUNNER_TEMP')}
        for attempt in range(3):
            if subprocess.run(['node',os.environ['PROBE']],env=public,timeout=160).returncode==0:
                print('Production browser checks passed',new)
                return
            time.sleep(10)
        raise RuntimeError('Production verification failed')
    except Exception:
        if current()==new:
            release(old)
            require(current()==old,'Rollback requires operator verification')
            print('Rolled back to',old)
        raise
if __name__=='__main__':main()
