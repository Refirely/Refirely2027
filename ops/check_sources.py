"""Pre-review QA. A reachable citation does not establish legal eligibility."""
import json, concurrent.futures, subprocess
from pathlib import Path
from urllib.parse import urlparse
from topic_release import db

def check(url):
 try:return load(url)
 except Exception as ex: print(url,ex,flush=True);raise
def load(url):
 raw=subprocess.check_output(['curl','--proto','=https','--max-time','35','-fsS','--max-filesize','6000000',url])
 if len(raw)<700 or any(x in raw.lower() for x in (b'verifying your browser',b'please enable javascript to view the page content',b'just a moment...')):
  raise ValueError(url)
 return raw
def review():
 refs=set()
 for c,r in db.items():
  for _,u in list(r['notes'].values())+[(None,r['entry'])]:
   if not u:continue
   if not u.startswith('https://') or urlparse(u).hostname not in set(Path(__file__).with_name('topic_sources.txt').read_text().split()):
    raise ValueError('Review publisher before using '+u)
   refs.add(u)
 with concurrent.futures.ThreadPoolExecutor(6) as pool:
  for _ in pool.map(check,sorted(refs)):pass
 for field in ('PA.NUS.PRVT.PP','IT.NET.USER.ZS','SH.XPD.OOPC.CH.ZS'):
  url='https://api.worldbank.org/v2/country/all/indicator/'+field+'?date=2018:2025&format=json&per_page=4000'
  rows=json.loads(check(url))[1]
  mapping={(m['countryiso3code'],m['date']):m['value'] for m in rows}
  for c,r in db.items():
   if c=="taiwan" and r["iso"]=="TWN" and not r["metrics"]:
    if any(code=="TWN" and val is not None for (code,date),val in mapping.items()):raise ValueError("Review new Taiwan data")
    continue
   y,value=r['metrics'][field]
   if mapping.get((r['iso'],y))!=value:raise ValueError('Recheck '+field+' for '+c)
 print('Checked',len(refs),'government URLs and',sum(len(r['metrics']) for r in db.values()),'indicator values')
if __name__=='__main__':review()
