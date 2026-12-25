"""Create missing research documents only. Verify all base records before deployment."""
import json,subprocess,sys,requests
rows=json.load(open(sys.argv[1]))
root='projects/refirely2026/databases/commerce-live/documents'
url='https://firestore.googleapis.com/v1/'+root
def encode(v):
 if v is None:return {'nullValue':None}
 if isinstance(v,dict):return {'mapValue':{'fields':fields(v)}}
 if isinstance(v,list):return {'arrayValue':{'values':list(map(encode,v))}}
 if isinstance(v,bool):return {'booleanValue':v}
 if isinstance(v,int):return {'integerValue':str(v)}
 if isinstance(v,float):return {'doubleValue':v}
 return {'stringValue':v}
def fields(v):return {k:encode(x) for k,x in v.items()}
wanted={r['country']['id']:r['sourceHash'] for r in rows}
assert len(wanted)==len(rows)==209
s=requests.Session()
s.headers['Authorization']='Bearer '+subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
def read():
 found={}
 token=''
 while True:
  res=s.get(url+'/countryResearch',params={'pageSize':300,'mask.fieldPaths':'sourceHash','pageToken':token},timeout=45)
  res.raise_for_status()
  for d in res.json().get('documents',[]):found[d['name'].split('/')[-1]]=d['fields']['sourceHash']['stringValue']
  token=res.json().get('nextPageToken')
  if not token:return found
found=read()
if any(wanted.get(k)!=v for k,v in found.items()):sys.exit('Base mismatch. Reconcile in review before proceeding.')
writes=[{'update':{'name':root+'/countryResearch/'+r['country']['id'],'fields':fields(r)},'currentDocument':{'exists':False}} for r in rows if r['country']['id'] not in found]
if writes:
 res=s.post(url+':commit',json={'writes':writes},timeout=90)
 if not res.ok:print(res.json()['error']['message'][:160])
 res.raise_for_status()
if read()!=wanted:sys.exit('Verification failed')
print('Verified 209 country hashes. Created',len(writes))
