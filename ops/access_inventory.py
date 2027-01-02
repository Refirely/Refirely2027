"""Read-only account release planner. No writes to Hosting or customer services."""
import hashlib,json,re,time
from concurrent.futures import ThreadPoolExecutor
from collections import Counter,defaultdict
from urllib.request import build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
from urllib.parse import urlsplit

origin='https://refirely.com'
old_js=b'/assets/index-CjLyuYrG.js'
old_css=b'/assets/index-CxGxoBTp.css'
tags=re.compile(rb'<(?:script|link)\b[^>]*?\b(?:src|href)=["\x27](/assets/index-[\w-]+\.(?:js|css))["\x27][^>]*>',re.I)
def digest(data):return hashlib.sha256(data).hexdigest()
def fingerprint(value):return digest(json.dumps(value,sort_keys=True).encode())

def classify(data):
    found=tags.findall(data)
    if not found and old_js not in data and old_css not in data:return 'standalone'
    if sorted(found)==sorted([old_css,old_js]) and data.count(old_js)==data.count(old_css)==1:return 'app'
    return 'different'

def route(p):
    if p=='/index.html':return '/'
    if p.endswith('/index.html'):return p[:-10]
    return p[:-5] if p.endswith('.html') else p

class SameSite(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if urlsplit(newurl).netloc!='refirely.com' or urlsplit(newurl).scheme!='https':return None
        if urlsplit(newurl).path.rstrip('/')!=urlsplit(req.full_url).path.rstrip('/'):return None
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def read(path):
    # Only public, static paths. No cookies, credentials, customer APIs or query strings.
    if not re.fullmatch(r'/[a-zA-Z0-9_./-]*',path) or '..' in path or '//' in path or path.startswith(('/api/','/__/')):return None
    for delay in (0,1,3):
        try:
            time.sleep(delay)
            with build_opener(SameSite).open(origin+path,timeout=12) as r:
                if r.status!=200 or r.headers.get_content_type()!='text/html':return None
                raw=r.read(4000001)
                if len(raw)<=4000000:return raw
        except HTTPError as exc:
            if exc.code<500:return None
        except OSError:pass
    return None

def report(original,build_hashes,reader=read,contents=None):
    by_hash=defaultdict(list)
    for path,sha in original.items():
        if path.lower().endswith('.html'):by_hash[sha].append(path)
    def inspect(group):
        sha,paths=group
        for p in sorted(paths,key=lambda s:(s.endswith('/index.html'),s)):
            data=reader(route(p))
            if data is not None:
                if contents is not None:contents[sha]=data
                return sha,(classify(data),digest(data))
        return sha,('unresolved','')
    with ThreadPoolExecutor(max_workers=6) as pool:
        results=dict(pool.map(inspect,sorted(by_hash.items())))
    groups=Counter()
    inventory={}
    for sha,paths in by_hash.items():
        category,content=results[sha]
        groups[category]+=len(paths)
        for p in paths:inventory[p]=(sha,category,content)
    print('Account HTML classification',dict(groups),'unique objects',len(by_hash),flush=True)
    print('Account HTML inventory digest',fingerprint(inventory),flush=True)
    print('Account immutable additions',len(set(build_hashes)-set(original)),flush=True)
    for name in ['/index.html','/dashboard.html','/dashboard/index.html','/dossiers.html','/explore.html']:
        print('Account entry',name,inventory.get(name,('','missing'))[1],flush=True)
    return inventory
