"""Stage original-generator review files in the project's private bucket. No sales or IAM changes."""
import hashlib,json,pathlib,re,subprocess,sys
bucket='gs://refirely2026-private-dossiers'
def storage(*args):
 return subprocess.check_output(['gcloud','storage',*args,'--project=refirely2026'])
info=json.loads(storage('buckets','describe',bucket,'--format=json'))
if info.get('public_access_prevention')!='enforced' or not info.get('uniform_bucket_level_access'):
 raise RuntimeError('Private bucket protections required')
folder=pathlib.Path(sys.argv[1])
m=json.loads((folder/'manifest.json').read_text())
if not re.fullmatch('[a-z0-9-]+',m['id']) or not re.fullmatch(r'v\d+\.\d+',m['version']): raise ValueError('Invalid edition')
for variant in m['files']:
 if not re.fullmatch('[a-z0-9-]{1,65}',variant):raise ValueError('Invalid variant')
 file=folder/(variant+'.pdf')
 digest=hashlib.sha256(file.read_bytes()).hexdigest()
 if digest!=m['files'][variant]['sha256'] or digest=='c86766473af4a446b86ffed60101dcd4449f9e7203e65c304de7dc9ae997483e':
  raise ValueError('Mismatched or rejected PDF')
 target='/'.join([bucket,'editions',m['id'],m['version'],variant,digest+'.pdf'])
 storage('cp','--no-clobber',str(file),target)
 if hashlib.sha256(storage('cat',target)).hexdigest()!=digest:raise ValueError('Readback mismatch')
 print('VERIFIED',variant,m['files'][variant]['pages'],flush=True)
