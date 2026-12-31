"""Bind a publish commit to a successful verify run on its immediate parent."""
import json
import os
import re
import subprocess

REQUEST = 'ops/public-update/request.json'
BRANCH = 'review/recovered-storefront'
WORKFLOW = '.github/workflows/hosting-release.yml'


def read(*args):
    return subprocess.check_output(args, text=True).strip()


def validate(spec, prior, parent, runs):
    if not re.fullmatch('[0-9a-f]{40}', parent) or prior.get('mode') != 'verify':
        raise ValueError('Expected a verification parent')
    if not prior.get('changes') or spec != dict(prior, mode='publish', parent=parent):
        raise ValueError('Submit the exact changes for verification first')
    if not any(r['head_sha'] == parent and r['head_branch'] == BRANCH
               and r['path'] == WORKFLOW and r['event'] == 'push'
               and r['conclusion'] == 'success' and r.get('protected') for r in runs):
        raise ValueError('No successful protected verification for parent')


if __name__ == '__main__':
    parent = read('git', 'rev-parse', 'HEAD^')
    diff = read('git', 'diff', '--name-only', parent, 'HEAD')
    changed = REQUEST in diff.splitlines()
    spec = json.loads(read('git', 'show', 'HEAD:' + REQUEST))
    if changed and spec['mode'] == 'publish':
        if diff != REQUEST or parent != os.environ['PUSH_PARENT']:
            raise ValueError('Publish as one request-only commit on the verified branch tip')
        prior = json.loads(read('git', 'show', 'HEAD^:' + REQUEST))
        url = 'repos/{owner}/{repo}/actions/workflows/hosting-release.yml/runs?head_sha=' + parent
        runs = json.loads(read('gh', 'api', url))['workflow_runs']
        for run in runs:
            if run['conclusion'] == 'success':
                base = 'repos/{owner}/{repo}/actions/runs/' + str(run['id'])
                jobs = json.loads(read('gh', 'api', base + '/jobs'))['jobs']
                reviews = json.loads(read('gh', 'api', base + '/approvals'))
                run['protected'] = (
                    any(j['name'] == 'hosting' and j['conclusion'] == 'success' for j in jobs)
                    and any(r['state'] == 'approved' and any(e['name'] == 'commerce-production'
                            for e in r['environments']) for r in reviews))
        validate(spec, prior, parent, runs)
    with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
        print('requested=' + str(changed).lower(), file=output)
        output.write('source=' + str(changed and spec.get('scope') in ('country-source','shared-review','access-review','access-source')).lower() + '\n')
