"""GET only. Report counts and hashes, never contents or arbitrary filenames."""
import json,urllib.request,urllib.parse,os,hashlib,re,time
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
opener=urllib.request.build_opener(NoRedirect)
def get(path):
 assert re.fullmatch(r'releases|versions/[A-Za-z0-9_-]+/files',path.split('?')[0])
 req=urllib.request.Request('https://firebasehosting.googleapis.com/v1beta1/sites/refirely2026/'+path,headers={'Authorization':'Bearer '+os.environ['HOSTING_TOKEN']},method='GET')
 with opener.open(req,timeout=40) as r:return json.load(r)
def pages(path,key,size):
 token=''
 while True:
  result=get(path+'?'+urllib.parse.urlencode({'pageSize':size,'pageToken':token}))
  yield from result.get(key,[])
  token=result.get('nextPageToken')
  if not token:return
seen=set()
for item in pages('releases','releases',100):
 v=item.get('version',{})
 if not v.get('name') or v['name'] in seen or v.get('status') in ('DELETED','ABANDONED','EXPIRED'):continue
 name=v['name']
 if not re.fullmatch('sites/refirely2026/versions/[A-Za-z0-9_-]+',name):continue
 try:files={f['path']:f['hash'] for f in pages(name.split('/',2)[2]+'/files','files',1000) if f.get('status')=='ACTIVE'}
 except urllib.error.HTTPError as e:
  if e.code==404:continue
  raise
 seen.add(name)
 counts={k:sum(bool(re.search(pattern,p,re.I)) for p in files) for k,pattern in {
  'editable':r'\.(tsx?|jsx|vue|svelte|py|mjs)$','maps':r'\.map$','archive':r'\.(zip|tgz|tar|tar.gz|bundle|7z)$','source':r'(^|/)src/|/package.json$','scripts':r'\.js$','gallery':r'^/sample-pages/[^/]+/1.webp$'}.items()}
 print('Inventory',name.split('/')[-1],len(files),counts,flush=True)
 if len(seen)==1:
  print('Active manifest digest',hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest())
  print('Paraguay static gallery',sum(p.startswith('/sample-pages/paraguay/') for p in files))
 if len(seen)>=30:break
 time.sleep(.35)
assert seen
print('Inspected releases',len(seen))
