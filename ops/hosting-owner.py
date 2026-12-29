"""One-time, owner-run, Hosting-only setup. No keys or existing identity changes."""
import json,subprocess,sys,re,urllib.request
PROJECT='refirely2026'
NUMBER='795180907285'
POOL='refirely-hosting'
SA='hosting-publisher'
EMAIL=SA+'@'+PROJECT+'.iam.gserviceaccount.com'
ROLE='refirelyHostingRelease'
BRANCH='review/recovered-storefront'
REPO='Refirely/Refirely2027'
WORKFLOW='.github/workflows/hosting-albania.yml'
def require(ok,msg):
    if not ok:raise SystemExit(msg)
def run(*args):
    return subprocess.check_output(['gcloud',*args,'--project='+PROJECT,'--quiet','--format=json'],text=True)
def get(*args):return json.loads(run(*args))
def plan(sha):
    require(re.fullmatch('[0-9a-f]{40}',sha),'Invalid source')
    ref='refs/heads/'+BRANCH
    claims={'repository_id':'1493963818','repository_owner_id':'345673068','ref':ref,
      'environment':'commerce-production','event_name':'workflow_dispatch','runner_environment':'github-hosted',
      'workflow_ref':REPO+'/'+WORKFLOW+'@'+ref,'workflow_sha':sha,'sha':sha}
    condition=' && '.join('assertion.'+key+' == "'+value+'"' for key,value in claims.items())
    principal='principalSet://iam.googleapis.com/projects/'+NUMBER+'/locations/global/workloadIdentityPools/'+POOL+'/attribute.repository_id/1493963818'
    return [
      ['iam','roles','create',ROLE,'--title=ReFIREly Hosting release','--permissions=firebasehosting.sites.get,firebasehosting.sites.update','--stage=GA'],
      ['iam','service-accounts','create',SA,'--display-name=ReFIREly Hosting publisher'],
      ['iam','workload-identity-pools','create',POOL,'--location=global','--display-name=ReFIREly Hosting'],
      ['iam','workload-identity-pools','providers','create-oidc','github','--location=global','--workload-identity-pool='+POOL,
       '--issuer-uri=https://token.actions.githubusercontent.com','--attribute-mapping=google.subject=assertion.sub,attribute.repository_id=assertion.repository_id',
       '--attribute-condition='+condition],
      ['projects','add-iam-policy-binding',PROJECT,'--role=projects/'+PROJECT+'/roles/'+ROLE,'--member=serviceAccount:'+EMAIL,'--condition=None'],
      ['iam','service-accounts','add-iam-policy-binding',EMAIL,'--role=roles/iam.workloadIdentityUser','--member='+principal]]
def main():
    sha=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    commands=plan(sha)
    if sys.argv[1:]!=['--apply']:
        print(json.dumps(commands,indent=2));return
    require(subprocess.check_output(['gcloud','config','get-value','account'],text=True).strip()=='ganesh.indireddy@gmail.com','Use the approved project owner account')
    require(str(get('projects','describe',PROJECT)['projectNumber'])==NUMBER,'Unexpected project number')
    require(not subprocess.check_output(['git','status','--porcelain','--untracked-files=no'],text=True).strip(),'Checkout changed')
    url='https://api.github.com/repos/'+REPO+'/branches/'+BRANCH.replace('/','%2F')
    with urllib.request.urlopen(url,timeout=15) as response:
        require(json.load(response)['commit']['sha']==sha,'Branch changed. Review latest commit first.')
    token=subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    req=urllib.request.Request('https://firebasehosting.googleapis.com/v1beta1/projects/'+PROJECT+'/sites',headers={'Authorization':'Bearer '+token})
    with urllib.request.urlopen(req,timeout=20) as response:
        sites=json.load(response)
    require(not sites.get('nextPageToken') and [s['name'].split('/')[-1] for s in sites['sites']]==[PROJECT],'Review site scope before proceeding')
    require(not any(x['email']==EMAIL for x in get('iam','service-accounts','list')),'Existing service account; do not replace')
    require(not any(x['name'].endswith('/'+ROLE) for x in get('iam','roles','list')),'Existing role; do not replace')
    require(not any(x['name'].endswith('/'+POOL) for x in get('iam','workload-identity-pools','list','--location=global')),'Existing pool; do not replace')
    for cmd in commands:
        print('Configuring',*cmd[:3],flush=True)
        run(*cmd)
    expected='projects/'+PROJECT+'/roles/'+ROLE
    role=get('iam','roles','describe',ROLE)
    require(set(role['includedPermissions'])=={'firebasehosting.sites.get','firebasehosting.sites.update'},'Role verification failed')
    provider=get('iam','workload-identity-pools','providers','describe','github','--location=global','--workload-identity-pool='+POOL)
    require(provider['attributeCondition']==commands[3][-1].split('=',1)[1] and provider['oidc']['issuerUri']=='https://token.actions.githubusercontent.com','Unexpected trust')
    binding=get('iam','service-accounts','get-iam-policy',EMAIL)
    require(any(b['role']=='roles/iam.workloadIdentityUser' and commands[-1][-1].split('=',1)[1] in b['members'] for b in binding['bindings']),'Federation unavailable')
    print('Hosting federation created for',sha,'. Run verify before publishing.')
if __name__=='__main__':main()
