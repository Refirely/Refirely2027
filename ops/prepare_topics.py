from pathlib import Path
import hashlib,json,re,sys
import topic_release as topics
def generate(fetch,baseline,dest):
 if not re.fullmatch('sites/refirely2026/versions/[a-z0-9]+',baseline):raise ValueError('Invalid baseline')
 before={}
 digest=lambda body:hashlib.sha256(body).hexdigest()
 def load(path):
  body=fetch(path)
  before[path+'.html' if path.startswith('/country/') else path]=digest(body)
  return body
 out=topics.build(load)
 changes=[]
 for path,body in out.items():
  p=dest/path[1:]
  p.parent.mkdir(parents=True,exist_ok=True)
  p.write_bytes(body)
  changes.append(dict(path=path,before=before.get(path),after=digest(body)))
 return dict(mode='verify',baseline=baseline,scope='topics-batch',overviewAliases=True,changes=changes)
if __name__=='__main__':
 from public_release import fetch
 from check_sources import review
 review()
 spec=generate(fetch,sys.argv[1],Path(sys.argv[2]))
 (topics.root/'public-update/request.json').write_text(json.dumps(spec,indent=2)+'\n')
