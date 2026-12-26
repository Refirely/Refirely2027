"""Fail closed on unexpected PDFs, links or deployment credentials in static output."""
from pathlib import Path
import json, hashlib
root = Path('dist')
expected = json.loads(Path('ops/cloud/public-hashes.json').read_text())
found = {}
for p in root.rglob('*'):
    if p.is_symlink() or p.name.startswith(('gha-creds-', '.env')):
        raise SystemExit(f'Forbidden build entry {p}')
    if not p.is_file():
        continue
    with p.open('rb') as f:
        header = f.read(1024)
    if p.suffix.lower()=='.pdf' or b'%PDF-' in header:
        found[p.relative_to(root).as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
if found != expected:
    raise SystemExit(f'Unexpected public document list or digest: {sorted(found)}')
print('Checked public document allowlist')
