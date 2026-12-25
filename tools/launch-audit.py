"""Offline audit of the generated public site. No user data or network."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
from html.parser import HTMLParser
import re,gzip
root=Path('dist')
urls=[x.text for x in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')]
assert urls and len(urls)==len(set(urls))
def exists(path):
    return (root/path/'index.html').exists() or (root/path).is_file() or (root/(path+'.html')).is_file()
class Page(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href',''))
        if tag=='meta' and a.get('name')=='description':self.description=a.get('content','')
        if tag=='a' and a.get('href','').startswith('/'):
            path=urlsplit(a['href']).path.strip('/')
            if not exists(path):missing.add(path)
missing=set()
issues=[]
for url in urls:
    u=urlsplit(url)
    assert u.scheme=='https' and u.netloc=='refirely.com'
    path=u.path.strip('/')
    assert path.split('/')[0] not in ('admin','dashboard','messages')
    f=root/path/'index.html'
    if not f.exists():issues.append(('missing',path));continue
    body=f.read_text()
    p=Page();p.canon=[];p.description='';p.feed(body)
    if [v.rstrip('/') for v in p.canon]!=[url.rstrip('/')] or not p.description or not re.search('<title[^>]*>[^<]+',body):
        issues.append(('metadata',path))
print('Sitemap',len(urls),'issues',len(issues),issues[:6],'unresolved root links',len(missing),sorted(missing)[:8])
for path in ('terms','privacy','contact','delivery-policy','refund-policy','pricing','dossiers'):
    assert exists(path),path
for f in root.rglob('*'):
    if not f.is_file():continue
    assert f.suffix.lower() not in {'.pdf','.map','.pem','.p12','.zip','.env'},f
    if f.suffix in {'.js','.html','.json'}:
        data=f.read_bytes()
        for marker in [b'checkout.razorpay.com/v1/checkout.js',b'refirely-private-test',b'/api/dossiers/orders',b'GMAIL_REFRESH_TOKEN',b'RAZORPAY_TEST_KEY_SECRET',b'BEGIN PRIVATE KEY',b'data:application/pdf;base64,JVBERi0']:
            assert marker not in data,(f,marker)
        if f.match('index-*.js'):print('Entry JS gzip KiB',len(gzip.compress(data))//1024)
print('No prohibited files, credential markers or checkout scripts detected')
assert not issues and not missing
