"""Check the public build with the same manifest format used in the protected job."""
import json
from pathlib import Path
import access_inventory as inv
import country_build as cb

if __name__ == '__main__':
    spec = json.loads(Path('ops/public-update/request.json').read_text())
    hashes = {p:inv.digest(data) for p,data in cb.assets(Path('dist-country')).items()}
    actual = inv.fingerprint(hashes)
    print('Public build', len(hashes), 'assets', actual)
    cb.require(actual == spec['reviewBuild'], 'Review build digest mismatch before approval')
    if spec['scope'] == 'access-source':
        cb.require(hashes == spec['buildHashes'], 'Review individual file hashes')
