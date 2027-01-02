"""Promote pre-staged, reviewed revisions only. No builds, IAM or customer writes."""
import json, re, subprocess, sys, time, urllib.request
from pathlib import Path

SERVICE = 'commerce-live-api'
FLAGS = ['--project=refirely2026','--region=asia-south1','--quiet']
HOST = 'https://commerce-live-api-795180907285.asia-south1.run.app'
IMAGE = 'asia-south1-docker.pkg.dev/refirely2026/cloud-run-source-deploy/commerce-live-api@sha256:'

def require(ok, message):
    if not ok:
        raise RuntimeError(message)

def run(*args):
    return subprocess.check_output(['gcloud','run',*args,*FLAGS], text=True, timeout=100)

def describe(kind, name):
    return json.loads(run(kind,'describe',name,'--format=json'))

def serving(service):
    status = service['status']
    require(str(status['observedGeneration']) == str(service['metadata']['generation']), 'Pending change')
    require(any(c['type']=='Ready' and c['status']=='True' for c in status['conditions']), 'Service unavailable')
    traffic = [x for x in status['traffic'] if x.get('percent',0)]
    require(len(traffic)==1 and traffic[0]['percent']==100,'Split or unknown traffic')
    return traffic[0]['revisionName']

def current():
    return serving(describe('services', SERVICE))

def validate(plan):
    require(set(plan)=={'live','candidate','rollback','checks'}, 'Invalid plan')
    require(plan['checks']==dict.fromkeys(['protected_files','single','bundle','negative_access','historical_downloads','rollback_downloads','prices','content','storefront'],'passed'), 'Incomplete release evidence')
    names=[]
    for key in ('live','candidate','rollback'):
        name, digest = plan[key]['revision'], plan[key]['digest']
        require(re.fullmatch(SERVICE+r'-[a-z0-9-]+',name) and re.fullmatch('[a-f0-9]{64}',digest),'Invalid target')
        rev=describe('revisions',name)
        require(rev['metadata']['labels']['serving.knative.dev/service']==SERVICE,'Wrong service')
        require(rev['status']['imageDigest']==IMAGE+digest,'Image mismatch')
        require(any(c['type']=='Ready' and c['status']=='True' for c in rev['status']['conditions']),'Revision unavailable')
        names.append(name)
    require(len(set(names))==3 and len({plan[k]['digest'] for k in ('live','candidate','rollback')})==3,'Separate rollback preserving new purchases required')
    return names

def smoke():
    def get(path):
        req=urllib.request.Request(HOST+path,headers={'Origin':'https://refirely.com','Cache-Control':'no-cache'})
        with urllib.request.urlopen(req,timeout=10) as res:
            return json.load(res)
    require(get('/health')['checkout'] is True,'Checkout unavailable')
    cat=get('/api/catalog')
    products=cat['products']
    require(len(products)>=48 and len({p['countryId'] for p in products})==len(products),'Catalogue incomplete')
    require(cat['indiaRates']==[99900,199900,299900,499900],'Price schedule changed')
    return cat

def switch(old,new):
    require(current()==old,'Unexpected serving revision')
    run('services','update-traffic',SERVICE,'--to-revisions='+new+'=100')
    require(current()==new,'Switch unconfirmed')

def execute(mode,plan):
    require(mode in ('verify','publish','rollback'),'Invalid operation')
    live,new,back=validate(plan)
    require(current()==(new if mode=='rollback' else live),'Baseline drift')
    if mode=='rollback':
        switch(new,back)
        smoke()
        return
    baseline=smoke()
    if mode=='verify':
        return
    try:
        switch(live,new)
        for delay in (1,4,8):
            time.sleep(delay)
            require(smoke()==baseline,'Public catalogue changed')
            require(current()==new,'Concurrent change')
    except BaseException:
        if current()==new:
            switch(new,back)
            require(smoke()==baseline,'Rollback requires investigation')
        raise


def check_image(name,digest):
    revision=describe('revisions',name)
    require(revision['metadata']['labels']['serving.knative.dev/service']==SERVICE,'Wrong service')
    require(revision['status']['imageDigest']==IMAGE+digest,'Unexpected image')
    require(any(c['type']=='Ready' and c['status']=='True' for c in revision['status']['conditions']),'Not ready')
    return revision

def prepare(plan):
    # Independent review of immutable images. Never derive publication evidence here.
    require(set(plan)=={'live','candidate','rollback'},'Unexpected preparation fields')
    for item in plan.values():
        require(set(item)=={'revision','digest'},'Invalid image fields')
        require(re.fullmatch(SERVICE+r'-[a-z0-9](?:[a-z0-9-]{0,42}[a-z0-9])?',item['revision']),'Invalid revision')
        require(re.fullmatch('[a-f0-9]{64}',item['digest']),'Digest required')
    for key in ('revision','digest'):
        require(len({x[key] for x in plan.values()})==3,'Distinct targets required')
    old=plan['live']['revision']
    service=describe('services',SERVICE)
    require(serving(service)==old,'Live drift')
    traffic=service['status']['traffic']
    require(not any(t.get('latestRevision') for t in traffic),'Pin all traffic before preparing')
    base=check_image(old,plan['live']['digest'])
    require(len(base['spec']['containers'])==1,'Unexpected container count')
    baseline=smoke()
    for role in ('rollback','candidate'):
        target=plan[role]
        name=target['revision']
        service=describe('services',SERVICE)
        require(serving(service)==old and service['status']['traffic']==traffic,'Traffic drift')
        latest=service['status']['latestCreatedRevisionName']
        require(latest in {old,plan['rollback']['revision'],plan['candidate']['revision']},'Unrelated staged revision')
        # Resume an interrupted pair without replacing either immutable revision.
        if latest==old or (role=='candidate' and latest==plan['rollback']['revision']):
            run('services','update',SERVICE,'--no-traffic','--image='+IMAGE+target['digest'],
                '--revision-suffix='+name[len(SERVICE)+1:])
        rev=check_image(name,target['digest'])
        def config(r):
            spec=dict(r['spec'])
            spec['containers']=[{k:v for k,v in spec['containers'][0].items() if k!='image'}]
            return spec
        require(config(rev)==config(base),'Runtime settings differ from serving revision')
        after=describe('services',SERVICE)
        require(serving(after)==old and after['status']['traffic']==traffic,'Traffic changed')
        require(smoke()==baseline,'Checkout changed')
        print('Ready without traffic:',name)

if __name__=='__main__':
    print('Serving revision:',current(),flush=True)
    path=Path('ops/commerce-release.json')
    if sys.argv[1]=='prepare':
        prepare(json.loads(Path('ops/commerce-prepare.json').read_text()))
    elif path.exists():
        execute(sys.argv[1],json.loads(path.read_text()))
    else:
        require(sys.argv[1]=='verify','No reviewed release plan at approved SHA')
        smoke()
        print('Read-only checks only. Publication disabled until a reviewed plan is committed.')
