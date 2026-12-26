from pathlib import Path
import tempfile, subprocess, shutil, json, os
root=Path(__file__).resolve().parents[2]
ops=root/'ops/cloud'
def run(cmd,cwd=root,ok=True,**env):
    res=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True,env={**os.environ,**env})
    assert (res.returncode==0)==ok,(cmd,res.stderr)
    return res.stdout
for f in ops.glob('*.sh'):
    run(['bash','-n',str(f)])
plan=run(['bash','ops/cloud/bootstrap.sh'])
assert plan.count('create-oidc')==3
for line in plan.splitlines():
    if 'create-oidc' in line:
        for word in ['1493963818','345673068','release/keyless','workflow_ref','assertion.sub','event_name']:
            assert word in line
for word in ['roles/owner','roles/editor','objectAdmin','allUsers','keys create','secretAccessor']:
    assert word not in plan
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)
    shutil.copytree(ops,p/'ops/cloud')
    shutil.copytree(root/'public/dossiers',p/'dist/dossiers')
    cmd=['python3','ops/cloud/public-check.py']
    run(cmd,p)
    f=p/'dist/master.bin'
    f.write_bytes(b'%PDF-1.4')
    run(cmd,p,False)
    f.unlink()
    next((p/'dist').rglob('*.pdf')).write_bytes(b'%PDF')
    run(cmd,p,False)
    for target in ['backend','editions','other']:
        (p/'ops/cloud/request.json').write_text(json.dumps(dict(target=target,country='../test',image='foreign/image:latest')))
        for f in ['prepare','publish']:
            run(['bash',f'ops/cloud/{f}.sh'],p,False,TARGET=target)
print('Provider boundaries, public-file checks and invalid request tests passed')
