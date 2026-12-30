"""Apply reviewed public file changes on top of an exact Firebase Hosting version."""
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from importlib import import_module

api = import_module('store-flag-publish')
require = api.require
root = Path(__file__).resolve().parent / 'public-update'
origin = 'https://refirely.com'
sha = lambda data: hashlib.sha256(data).hexdigest()


def fetch(path, fresh=False):
    # Firebase serves these two stored HTML files at clean URLs. Keep redirects disabled.
    if path in ("/plan/thailand.html", "/dossier/thailand.html"):
        path = path[:-5]
    if fresh:
        path += '?rf_verify=' + str(time.time_ns())
    with api.opener.open(origin + path, timeout=30) as response:
        require(response.status == 200, 'Missing public file')
        return response.read()


def prepare(spec):
    require(spec['mode'] in ('verify', 'publish'), 'Unknown mode')
    require(re.fullmatch(api.site + r'/versions/[a-zA-Z0-9_-]+', spec['baseline']), 'Invalid version')
    changes = {}
    for entry in spec['changes']:
        path = entry['path']
        require(re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:html|js|css|webp|png|jpg|avif)', path)
                and path not in changes, 'Invalid or duplicate public path')
        before = fetch(path)
        require(sha(before) == entry['before'], 'Rebase on live bytes for ' + path)
        if path.endswith(('.js', '.html', '.css')):
            after = before
            for old, new in entry['replace']:
                require(old and after.count(old.encode()) == 1, 'Ambiguous edit ' + path)
                after = after.replace(old.encode(), new.encode())
            if path.endswith('.js'):
                subprocess.run(['node', '--input-type=module', '--check'], input=after, check=True)
        else:
            file = root / 'images' / path[1:]
            require(file.resolve() == file, 'Symlink not permitted')
            after = file.read_bytes()
            magic = {'.png': b'\x89PNG\r\n\x1a\n', '.jpg': b'\xff\xd8\xff',
                     '.avif': b'ftypavif', '.webp': b'WEBP'}
            offset = {'.webp': 8, '.avif': 4}.get(file.suffix, 0)
            require(after[offset:].startswith(magic[file.suffix]), 'Wrong image format')
        require(after and after != before and sha(after) == entry['after'], 'Check output ' + path)
        changes[path] = after
        print(path, sha(before), '->', sha(after))
    require(changes or spec['mode'] == 'verify', 'Empty publication')
    return changes


def plan(original, changes):
    require({'/index.html', '/sitemap.xml', *changes} <= original.keys(), 'Missing baseline file')
    files = original.copy()
    uploads = {}
    for path, data in changes.items():
        blob = gzip.compress(data, mtime=0)
        files[path] = sha(blob)
        uploads[sha(blob)] = blob
    return files, uploads


def promote(version, message):
    api.request(api.site + '/releases?versionName=' + version, 'POST', {'message': message})


def check_live(changes, previous, deadline):
    for path, expected in changes.items():
        actual = fetch(path)
        if actual == expected:
            continue
        fresh = fetch(path, fresh=True)
        print('Live mismatch', path, 'canonical', sha(actual), 'fresh', sha(fresh),
              'previous', previous[path], 'expected', sha(expected), flush=True)
        # Wait only for a known previous copy. A fresh URL never proves publication.
        while (fresh == expected and sha(actual) == previous[path]
               and time.monotonic() < deadline):
            time.sleep(8)
            actual = fetch(path)
            if actual == expected:
                break
        require(actual == expected, 'Live mismatch ' + path)
    subprocess.run(['node', os.environ['PROBE']], check=True, timeout=240,
                   env={k: os.environ[k] for k in ('HOME', 'PATH')})


def deploy(spec, changes):
    old = spec['baseline']
    current = api.current()
    print('Current Hosting version', current, flush=True)
    require(current == old, 'Stale baseline, review current Hosting version')
    config = api.request(old)['config']
    files, uploads = plan(api.inventory(old), changes)
    print('Baseline', old, len(files), 'files', flush=True)
    if spec['mode'] == 'verify':
        print('Verified only. No deployment.')
        return
    require(spec['mode'] == 'publish' and changes and spec['parent'] == os.environ['PUSH_PARENT'],
            'Publication must target this push')
    new = api.request(api.site + '/versions', 'POST', {'config': config})['name']
    require(re.fullmatch(api.site + r'/versions/[a-zA-Z0-9_-]+', new) and new != old, 'Wrong site')
    pairs = list(files.items())
    for i in range(0, len(pairs), 500):
        result = api.request(new + ':populateFiles', 'POST', {'files': dict(pairs[i:i+500])})
        for digest in result.get('uploadRequiredHashes', []):
            require(digest in uploads, 'Cannot preserve original files')
            api.request(result['uploadUrl'] + '/' + digest, 'POST', uploads[digest])
    final = api.request(new + '?updateMask=status', 'PATCH', {'status': 'FINALIZED'})
    require(final['status'] == 'FINALIZED' and final.get('config') == config, 'Config changed')
    require(api.inventory(new) == files, 'Manifest mismatch')
    require(api.current() == old, 'Concurrent release')
    print('Candidate', new, 'rollback target', old, flush=True)
    try:
        promote(new, 'Reviewed public update ' + os.environ['GITHUB_SHA'])
        previous = {entry['path']: entry['before'] for entry in spec['changes']}
        deadline = time.monotonic() + 100
        for attempt in range(3):
            require(api.current() == new, 'Unexpected release')
            try:
                check_live(changes, previous, deadline)
                require(api.current() == new, 'Concurrent update')
                print('Published and verified', new)
                return
            except Exception:
                if attempt == 2:
                    raise
                time.sleep(10)
    except Exception:
        if api.current() == new:
            promote(old, 'Restore previous Hosting version after failed checks')
            require(api.current() == old, 'Verify rollback manually')
            print('Restored', old)
        raise


if __name__ == '__main__':
    spec = json.loads((root / 'request.json').read_text())
    if sys.argv[1] == 'preview':
        folder = Path(sys.argv[2])
        folder.mkdir(parents=True, exist_ok=False)
        for path, data in prepare(spec).items():
            target = folder / path[1:]
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    elif sys.argv[1] == 'protected':
        deploy(spec, prepare(spec))
    else:
        raise SystemExit('Use preview DIR or protected')
