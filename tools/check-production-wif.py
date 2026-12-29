"""Offline checks for the inactive production WIF proposal. No cloud calls."""
import json
import re
import runpy
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parents[1]
p = ROOT / 'ops/wif'
config = json.loads((p / 'production-access-plan.json').read_text())
workflow = yaml.load((p / 'commerce-production.preflight.example.yml').read_text(), Loader=yaml.BaseLoader)
a = config['proposed']
c = a['requiredClaims']
assert set(workflow['on']) == {'workflow_dispatch'}
assert workflow['permissions'] == {'contents': 'read'}
job = workflow['jobs']['preflight']
assert job['permissions'] == {'contents': 'read', 'id-token': 'write'}
for val in ('1493963818', '345673068', 'refs/heads/release3/portugal-pilot', 'workflow_dispatch'):
    assert val in job['if']
assert job['environment'] == c['environment']
assert c['workflow_ref'] == config['repository'] + '/' + a['workflowPath'] + '@' + c['ref']
assert a['initialRole']['role'] == 'roles/run.viewer'
assert a['initialRole']['resource'].endswith('/services/commerce-live-api')
assert a['workloadIdentityUserMember'].endswith('/attribute.repository_id/' + config['repositoryId'])
assert all(re.search(r'@[\da-f]{40}$', step['uses']) for step in job['steps'] if 'uses' in step)
script = '\n'.join(s.get('run', '') for s in job['steps'])
assert all(cmd not in script for cmd in ('gcloud run deploy', 'gcloud run services update', 'gcloud iam', 'gcloud storage', 'firebase deploy', 'razorpay'))
assert 'PRODUCTION_RELEASE_SHA' in job['steps'][0]['env'].get('APPROVED_SHA', '')
assert 'gcloud run services describe commerce-live-api' in script
m = runpy.run_path(str(ROOT / 'tools/prepare-production-wif.py'))
sha = 'a' * 40
cmds = m['commands']('123456789', sha)
assert len(cmds) == 5
assert cmds[-1][1:5] == ['iam', 'service-accounts', 'add-iam-policy-binding', m['ACCOUNT']]
assert '--role=roles/iam.workloadIdentityUser' in cmds[-1]
assert '--role=roles/run.viewer' in cmds[-2]
assert 'commerce-live-api' in cmds[-2] and '--region=asia-south1' in cmds[-2]
assert sum(any(arg.startswith('--role=') for arg in cmd) for cmd in cmds) == 2
assert all('--project=refirely2026' in cmd for cmd in cmds)
assert not any('roles/owner' in arg or 'roles/editor' in arg or 'roles/run.developer' in arg or 'keys' == arg for cmd in cmds for arg in cmd)
condition = m['condition'](sha)
for key, value in c.items():
    assert f'assertion.{key} == "{value}"' in condition
assert f'assertion.sha == "{sha}"' in condition
assert f'assertion.workflow_sha == "{sha}"' in condition
for bad in ('', 'latest', 'a' * 39, 'a' * 41):
    try:
        m['commands']('123456789', bad)
    except SystemExit:
        pass
    else:
        raise AssertionError('accepted invalid SHA')
print('Offline WIF proposal checks passed; no IAM changes or workflow dispatch.')
