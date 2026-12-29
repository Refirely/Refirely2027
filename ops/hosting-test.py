import importlib.util,runpy,pathlib,hashlib,os,tempfile
folder=pathlib.Path(__file__).resolve().parent
s=runpy.run_path(str(folder/'hosting-owner.py'))
sha='b'*40
cmd=s['plan'](sha)
assert len(cmd)==6
assert cmd[0][5]=='--permissions=firebasehosting.sites.get,firebasehosting.sites.update'
for guard in ['assertion.environment == "commerce-production"','assertion.workflow_sha == "'+sha+'"','assertion.sha == "'+sha+'"','assertion.ref == "refs/heads/review/recovered-storefront"','assertion.event_name == "workflow_dispatch"']:
    assert guard in cmd[3][-1]
assert cmd[-1][-2]=='--role=roles/iam.workloadIdentityUser'
assert 'roles/editor' not in str(cmd) and 'keys' not in str(cmd)
pub=runpy.run_path(str(folder/'hosting-publish.py'))
orig={'/index.html':'unchanged','/sitemap.xml':'untouched','/assets/pass.js':'keep'}
orig.update(pub['delta'].sources)
path=pathlib.Path(os.environ['RUNNER_TEMP'])/'delta'
files,uploads=pub['plan'](orig,path)
assert len(uploads)==10 and len(files)==len(orig)+6
assert all(files[k]==orig[k] for k in orig if k not in pub['delta'].sources)
try:pub['plan']({**orig,'/sample-pages/albania/1.webp':'changed'},path)
except RuntimeError:pass
else:raise AssertionError('Existing version collision should block')
print('Scope, publication guard, metadata reversal, six added images and preservation checks passed')
