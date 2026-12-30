"""Generate the existing protected verification request using a complete source build."""
import hashlib,json,subprocess,tempfile,urllib.request
from pathlib import Path
path='/assets/countryEmergencyHelp-DVEPsLv3.js'
sha=lambda x: hashlib.sha256(x).hexdigest()
with urllib.request.urlopen('https://refirely.com'+path,timeout=30) as res:
    before=res.read()
assert sha(before)=='5af26dfca908612a4ef7f1de606e4b674aba74041a152b321a5eb111725d96f3','Review the current hosting asset before rebuilding'
with tempfile.TemporaryDirectory() as work:
    output=Path(work)/'module.mjs'
    subprocess.run(['node','ops/emergency/build.mjs',str(output)],check=True)
    after=output.read_bytes()
spec={'mode':'verify','baseline':'sites/refirely2026/versions/dabb601b3123af39','changes':[dict(path=path,before=sha(before),after=sha(after),replace=[[before.decode(),after.decode()]])]}
Path('ops/public-update/request.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2)+'\n')
