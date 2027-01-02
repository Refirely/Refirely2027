"""Apply reviewed public file changes on top of an exact Firebase Hosting version."""
import gzip
import country_build as cb
import topic_release as topics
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
    if path in cb.ROUTES or path in topics.pages or path in {"/country/"+i+".html" for i in topics.ids} or path in ("/plan/thailand.html", "/plan/malaysia.html", "/plan/portugal.html", "/dossier/thailand.html"):
        path = path[:-5]
    if fresh:
        path += '?rf_verify=' + str(time.time_ns())
    with api.opener.open(origin + path, timeout=30) as response:
        require(response.status == 200, 'Missing public file')
        return response.read()


# Only public artwork and rasterised sample pages, never a delivery PDF.
PUBLIC_ART = {
    '/assets/paraguay-card-v1.webp': 'src/assets/card-small/paraguay.webp',
    '/assets/paraguay-hero-v1.webp': 'src/assets/dossier-covers/paraguay.webp',
    **{f'/sample-pages/paraguay/{i}.webp': f'public/sample-pages/paraguay/{i}.webp'
       for i in range(1, 7)},
    '/assets/chile-card-v1.webp': 'src/assets/card-small/chile.webp',
    '/assets/chile-hero-v1.webp': 'src/assets/dossier-covers/chile.webp',
    **{f'/sample-pages/chile/{i}.webp': f'public/sample-pages/chile/{i}.webp'
       for i in range(1, 7)},
    '/assets/singapore-card-v1.webp': 'src/assets/card-small/singapore.webp',
    '/assets/singapore-hero-v1.webp': 'src/assets/dossier-covers/singapore.webp',
    **{f'/sample-pages/singapore/{i}.webp': f'public/sample-pages/singapore/{i}.webp'
       for i in range(1, 7)},
    '/assets/slovenia-card-v1.webp': 'src/assets/card-small/slovenia.webp',
    '/assets/slovenia-hero-v1.webp': 'src/assets/dossier-covers/slovenia.webp',
    **{f'/sample-pages/slovenia/{i}.webp': f'public/sample-pages/slovenia/{i}.webp'
       for i in range(1, 7)},
    '/assets/ireland-card-v1.webp': 'src/assets/card-small/ireland.webp',
    '/assets/ireland-hero-v1.webp': 'src/assets/dossier-covers/ireland.webp',
    **{f'/sample-pages/ireland/{i}.webp': f'public/sample-pages/ireland/{i}.webp'
       for i in range(1, 7)}
}


def prepare(spec):
    require(spec['mode'] in ('verify', 'publish'), 'Unknown mode')
    require(re.fullmatch(api.site + r'/versions/[a-zA-Z0-9_-]+', spec['baseline']), 'Invalid version')
    if spec.get('scope')=='access-source':
        import access_shell
        reviewed=access_shell.preview(spec,cb.assets(Path('dist-country')))
        if 'planning' in spec:
            entries=spec['planning']
            require(len(entries)==3 and {e['path'] for e in entries}=={'/plan/'+k+'.html' for k in ('thailand','malaysia','portugal')},'Planning scope')
            reviewed.update(prepare(dict(mode=spec['mode'],baseline=spec['baseline'],changes=entries)))
        return reviewed
    if spec.get('scope') in ('shared-review','access-review'):
        require(spec['mode']=='verify' and spec['changes']==[], 'Shared entry review is read only')
        assets = cb.assets(Path('dist-country'))
        print('Shared build', len(assets), 'assets', sha(json.dumps({p:sha(d) for p,d in assets.items()},sort_keys=True).encode()))
        return {}
    if spec.get('scope')==cb.SCOPE:
        return cb.prepare(spec, fetch)
    if spec.get('scope')=='topics-batch':
        original={}
        def get(p):
            raw=fetch(p)
            original[p+'.html' if p.startswith('/country/') else p]=raw
            return raw
        output=topics.build(get)
        expected={e['path']:(e['before'],e['after']) for e in spec['changes']}
        require(len(expected)==len(spec['changes'])==len(topics.pages)+len(topics.ids)+3 and set(output)-set(original)==topics.pages,'Topic scope')
        for p,data in output.items():
            require(expected.get(p)==(sha(original[p]) if p in original else None,sha(data)), 'Stale topic input or output '+p)
            if p.endswith('.js'):
                subprocess.run(['node','--input-type=module','--check'],input=data,check=True)
        return output
    changes = {}
    for entry in spec['changes']:
        path = entry['path']
        require(re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:html|js|css|webp|png|jpg|avif)', path)
                and path not in changes, 'Invalid or duplicate public path')
        if entry['before'] is None:
            require(path in PUBLIC_ART, 'Unapproved addition')
            src = root.parents[1] / PUBLIC_ART[path]
            require(src.resolve() == src, 'No symlinks')
            data = src.read_bytes()
            require(data[:4] == b'RIFF' and data[8:12] == b'WEBP' and sha(data) == entry['after'],
                    'Wrong public art')
            changes[path] = data
            continue
        before = fetch(path)
        require(sha(before) == entry['before'], 'Rebase on live bytes for ' + path)
        if path.endswith(('.js', '.html', '.css')):
            after = before
            # Strip seeded credentials without copying their values into a manifest.
            if path == '/assets/AppContext-Cp5wZ4-j.js' and sha(before) == '21db9b138fbf68eac72002b18be84141cc75aed9dcb3e2b04cfa3384fba19179':
                after, count = re.subn(rb'password:`[^`]*`,', b'', before)
                require(count == 9, 'Unexpected seed inventory')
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


def plan(original, changes, additions=frozenset(), built=frozenset()):
    require(all(cb.ASSET.fullmatch(p) for p in built), "Invalid built asset")
    require(additions <= (PUBLIC_ART.keys() | topics.pages | built) and additions <= changes.keys()
            and not additions.intersection(original), 'Unexpected new file or collision')
    require({'/index.html', '/sitemap.xml', *(changes.keys() - additions)} <= original.keys(), 'Missing baseline file')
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
    original = api.inventory(old)
    if spec.get('scope') in ('shared-review','access-review'):
        require(spec['mode']=='verify' and not changes, 'Read-only review')
        require(set(spec['liveEntries']) <= original.keys(), 'Unexpected live app entry')
        for path, expected in spec['liveEntries'].items():
            require(cb.ASSET.fullmatch(path) and sha(fetch(path)) == expected,'Live entry drift')
        built = cb.assets(Path('dist-country'))
        if spec.get('scope')=='access-review' and 'reviewBuild' in spec:
            import access_inventory as access
            hashes={p:sha(data) for p,data in built.items()}
            require(access.fingerprint(hashes)==spec['reviewBuild'],'Reviewed account assets changed')
            access.report(original,hashes)
        shared = set(built).intersection(original)
        for path in sorted(shared):
            require(fetch(path) == built[path], 'Immutable asset conflict '+path)
        print('HTML inventory',sum(p.endswith('.html') for p in original),'matching assets',len(shared))
        for route in ['/dashboard','/country/ireland','/compare','/fire-calculator','/explore','/dossiers','/plan/thailand','/plan/malaysia','/plan/portugal']:
            print('Public entry',route,[p for p in [route+'.html',route+'/index.html'] if p in original])
            if route.startswith('/plan/'):
                print('Planning aliases',route,[(p, original[p]) for p in (route,route+'.html',route+'/index.html') if p in original],flush=True)
        require(api.current()==old,'Concurrent publication')
        print('Verified only. No deployment.')
        return
    planned = changes.copy()
    if spec.get('overviewAliases'):
        require(spec.get('scope')=='topics-batch', 'Invalid alias scope')
        prior = {entry['path']:entry['before'] for entry in spec['changes']}
        for country in topics.ids:
            base = '/country/' + country
            primary, alias = base+'.html', base+'/index.html'
            require(alias in original and primary in original and alias not in planned, 'Missing overview pair '+base)
            require(sha(fetch(base+'/')) == prior[primary], 'Distinct overview content '+base)
            planned[alias] = changes[primary]
        print('Validated ten matching overview pairs',flush=True)
    built = set()
    if spec.get('scope') == cb.SCOPE:
        built = set(spec['buildHashes'])
        require(built - changes.keys() <= original.keys(), 'Missing shared assets')
        for path in cb.ROUTES:
            alias = path[:-5]+'/index.html'
            if alias in original:
                require(fetch(path[:-5]+'/') == fetch(path), 'Distinct alias '+alias)
                planned[alias] = changes[path]
    additions={e['path'] for e in spec['changes'] if e['before'] is None}
    account=spec.get('scope')=='access-source'
    if account:
        import access_shell
        assets=cb.assets(Path('dist-country'))
        built=set(assets)
        planned,additions=access_shell.expand(spec,original,assets,changes,fetch)
        require(api.current()==old,'Concurrent publication')
    files, uploads = plan(original, planned, additions, built)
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
        from concurrent.futures import ThreadPoolExecutor
        def upload(digest):
            require(digest in uploads, 'Cannot preserve original files')
            api.request(result['uploadUrl'] + '/' + digest, 'POST', uploads[digest])
        with ThreadPoolExecutor(max_workers=6 if account else 1) as pool:
            list(pool.map(upload,set(result.get('uploadRequiredHashes', []))))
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
                if account:
                    access_shell.verify_live(planned,fetch)
                    check_live({}, {}, deadline)
                else:
                    check_live(changes, previous, deadline)
                if spec.get('scope') == cb.SCOPE:
                    for alias in planned.keys()-changes.keys():
                        require(fetch(alias[:-10])==planned[alias], 'Alias drift '+alias)
                if spec.get('overviewAliases'):
                    for country in topics.ids:
                        base = '/country/'+country
                        require(fetch(base+'/') == changes[base+'.html'], 'Overview alias mismatch '+base)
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
        changes = prepare(spec)
        if spec.get('scope') in (cb.SCOPE,'access-source'):
            changes.update(cb.assets(Path('dist-country')))
        for path, data in changes.items():
            target = folder / path[1:]
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    elif sys.argv[1] == 'protected':
        deploy(spec, prepare(spec))
    else:
        raise SystemExit('Use preview DIR or protected')
