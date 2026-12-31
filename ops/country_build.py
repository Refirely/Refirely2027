"""Public Vite output only. No executable code from the artifact runs in Hosting."""
from pathlib import Path
import hashlib
import json
import re

SCOPE = 'country-source'
ASSET = re.compile(r'/assets/[a-zA-Z0-9_.-]+-[a-zA-Z0-9_-]{8}\.(?:js|css|webp|jpg)')
ROUTES = {'/country/ireland.html', '/compare.html', '/fire-calculator.html', '/explore.html'}
def require(test, message):
    if not test:
        raise ValueError(message)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def assets(folder):
    result = {}
    for file in sorted((folder/'assets').iterdir()):
        path = '/assets/' + file.name
        require(file.resolve() == file.absolute() and file.is_file() and ASSET.fullmatch(path), 'Unsafe build output '+path)
        data = file.read_bytes()
        require(0 < len(data) <= 16000000 and not data.startswith(b'%PDF'), 'Invalid asset '+path)
        result[path] = data
    require(0 < len(result) <= 300 and sum(map(len,result.values())) < 80000000, 'Unexpected bundle size')
    return result

def prepare(spec, fetch, folder=Path('dist-country')):
    files = assets(folder)
    require({p:digest(data) for p,data in files.items()} == spec['buildHashes'], 'Rebuilt assets differ from reviewed hashes')
    entries = {e['path']:e for e in spec['changes']}
    require(len(entries)==len(spec['changes']) and set(entries)==ROUTES|set(files), 'Incomplete or extra source paths')
    out = {}
    for path,data in files.items():
        e = entries[path]
        require(e['after']==digest(data), 'Unreviewed output '+path)
        if e['before'] is not None:
            require(e['before']==e['after']==digest(fetch(path)), 'Cannot overwrite immutable asset '+path)
        else:
            out[path]=data
    for path in sorted(ROUTES):
        e=entries[path]
        original=fetch(path)
        require(e['before']==digest(original), 'Route drift '+path)
        html=original.decode()
        for old,new in e['replace']:
            require(old and html.count(old)==1, 'Ambiguous HTML change '+path)
            html=html.replace(old,new)
        require(digest(html.encode())==e['after'] and html!=original.decode(), 'Review HTML '+path)
        for ext in ('js','css'):
            refs=re.findall(r'"/assets/index-[\w-]+\.'+ext+r'"',html)
            require(len(refs)==1 and refs[0][1:-1] in files, 'Missing source entry '+path)
        out[path]=html.encode()
    return out
