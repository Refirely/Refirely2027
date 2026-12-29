"""Reconcile only the existing Hosting provider. Default is read-only."""
import json,subprocess,sys,runpy,pathlib
owner=runpy.run_path(str(pathlib.Path(__file__).with_name('hosting-owner.py')))
project=owner['PROJECT']
pool=owner['POOL']
old=owner['plan']('666212f177489eec219860b75a56fc82c57995ca')[3][-1].split('=',1)[1]
workflow='.github/workflows/hosting-release.yml'
condition=old.split(' && assertion.workflow_sha')[0].replace(owner['WORKFLOW'],workflow).replace('"workflow_dispatch"','"push"')+' && assertion.workflow_sha == assertion.sha'
def validate(p,role):
 if set(role['includedPermissions'])!={'firebasehosting.sites.get','firebasehosting.sites.update'}:raise ValueError('Unexpected Hosting role')
 if p['oidc']['issuerUri']!='https://token.actions.githubusercontent.com' or p['state']!='ACTIVE':raise ValueError('Unexpected provider')
 if p['attributeMapping']!={'google.subject':'assertion.sub','attribute.repository_id':'assertion.repository_id'}:raise ValueError('Review provider mapping')
 if p['attributeCondition'] not in [old,condition]:raise ValueError('Unexpected policy drift')
def check():
 for x in ['repository_id == "1493963818"','repository_owner_id == "345673068"','ref == "refs/heads/review/recovered-storefront"','environment == "commerce-production"','event_name == "push"','runner_environment == "github-hosted"','workflow_ref == "Refirely/Refirely2027/'+workflow+'@refs/heads/review/recovered-storefront"','workflow_sha == assertion.sha']:
  assert 'assertion.'+x in condition
 assert '||' not in condition and 'hosting-albania' not in condition
 role={'includedPermissions':['firebasehosting.sites.get','firebasehosting.sites.update']}
 p={'attributeCondition':old,'state':'ACTIVE','attributeMapping':{'google.subject':'assertion.sub','attribute.repository_id':'assertion.repository_id'},'oidc':{'issuerUri':'https://token.actions.githubusercontent.com'}}
 validate(p,role)
 validate(dict(p,attributeCondition=condition),role)
 for change in [dict(attributeCondition='true'),dict(state='DISABLED'),dict(attributeMapping={})]:
  try:validate(dict(p,**change),role)
  except ValueError:continue
  raise AssertionError('Unexpected provider accepted')
 print('Hosting-only scope and workflow checks passed')
def main():
 check()
 if sys.argv[1:]==['--test']:return
 get=owner['get']
 common=['github','--location=global','--workload-identity-pool='+pool]
 args=['iam','workload-identity-pools','providers']
 def read():
  provider=get(*args,'describe',*common)
  validate(provider,get('iam','roles','describe',owner['ROLE']))
  return provider['attributeCondition']
 current=read()
 if current==condition:
  print('Already configured')
  return
 print('Proposed Hosting restriction:',condition)
 if sys.argv[1:]!=['--apply']:return
 if str(get('projects','describe',project)['projectNumber'])!=owner['NUMBER']:raise ValueError('Project mismatch')
 if read()!=old:raise ValueError('Changed before update')
 owner['run'](*args,'update-oidc',*common,'--attribute-condition='+condition)
 if read()!=condition:raise ValueError('Provider update unverified')
 print('Verified protected Hosting workflow')
if __name__=='__main__':main()
