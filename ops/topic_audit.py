"""Check every route, including pages skipped by the interactive smoke test."""
from html.parser import HTMLParser
import json, re, datetime
from urllib.parse import urlparse
from difflib import SequenceMatcher
class Index(HTMLParser):
 def __init__(self):
  super().__init__()
  self.tags=[]
 def handle_starttag(self,tag,attrs):
  self.tags.append((tag,dict(attrs)))
def audit(db,output):
 def require(test,why):
  if not test:raise ValueError(why)
 seen=set();notes=[];titles=set();descs=set()
 sm=output['/sitemap.xml'].decode()
 for c,r in db.items():
  require(re.fullmatch('[A-Z]{2}',r['iso2']) and re.fullmatch('[A-Z]{3}',r['currency']),c)
  require(re.fullmatch(r'[-0-9/]+',r['ambulance']),c)
  require(len(r['border'].split())>=20,c)
  base='/country/'+c
  keys=r['notes'].keys()
  for k in keys:
   url='https://refirely.com'+base+'/'+k
   text,source=r['notes'][k]
   if k!='cost-of-living':require(source and source.startswith('https://'),url)
   words=re.findall('[a-z]+',text.lower())
   for other in notes:
    if SequenceMatcher(None,words,other).ratio()>.78:raise ValueError('Repetitive paragraph '+url)
   notes.append(words)
   s=output[base+'/'+k+'.html'].decode()
   index=Index();index.feed(s)
   tags=index.tags
   require([a.get('href') for t,a in tags if t=='link' and a.get('rel') in ('canonical','alternate') and (a.get('hreflang') or a.get('rel')=='canonical')]==[url]*3,url)
   require(sum(t=='h1' for t,a in tags)==1 and sm.count('<loc>'+url+'</loc>')==1,url)
   require([a.get('content') for t,a in tags if a.get('property')=='og:url']==[url],url)
   require('noindex' not in s.split('<body')[0].lower(),url)
   main=s.split('<main ',1)[1].split('</main>')[0]
   require(all('href="'+base+'/'+tab+'"' in main for tab in keys),url)
   require('href="/dossier/'+c+'"' in main and 'data-country-topic="'+k+'"' in main,url)
   require(text.split()[0] in main and main.count('aria-current="page"')==1,url)
   titles.add(s.split('<title>')[1].split('</title>')[0])
   descs.add(next(a['content'] for t,a in tags if a.get('name')=='description'))
   seen.add(url)
 require(len(seen)==len(db)*5==len(titles)==len(descs),'Repeated titles or descriptions')
 return len(seen)
