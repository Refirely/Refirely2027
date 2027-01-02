"""Prepare only the reviewed entry references. Never reserialize live HTML."""
from access_inventory import old_js,old_css,digest,tags

script=b'<script type="module" crossorigin src="'+old_js+b'"></script>'
style=b'<link rel="stylesheet" crossorigin href="'+old_css+b'">'
preload=b'<link rel="preload" href="'+old_css+b'" as="style" crossorigin>'
deferred=b"""<link data-home-styles rel="stylesheet" media="print" crossorigin href="/assets/index-MVbWPkNs.css" onload="this.media='all'">"""
new_js=b'/assets/index--By3_K-I.js'
new_css=b"/assets/index-MVbWPkNs.css"

def prepare(path,data,expected):
    if digest(data)!=expected or new_js in data or (new_css!=old_css and new_css in data):
        raise ValueError('Unexpected content '+path)
    links=[style]
    if path=='/index.html' and data.count(old_css)==3:
        links=[preload,deferred,b'<noscript>'+style+b'</noscript>']
    if (data.count(script)!=1 or data.count(old_js)!=1 or data.count(old_css)!=len(links)
        or any(data.count(tag)!=1 for tag in links)
        or sorted(tags.findall(data))!=sorted([old_js]+[old_css]*len(links))):
        raise ValueError('Unreviewed shell '+path)
    return data.replace(old_js,new_js).replace(old_css,new_css)

import access_inventory as inv
from country_build import require
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

anchors={'/dossiers.html','/index.html','/dashboard.html','/explore.html','/dossier/portugal.html'}

def preview(spec,assets):
    hashes={p:digest(d) for p,d in assets.items()}
    require(hashes==spec['buildHashes'] and inv.fingerprint(hashes)==spec['reviewBuild']=='bae81836ac8a34a1ea64e164ff586d78e25eae3eb73d0e3bed78add7a4d67d65','Build drift')
    require(spec['inventoryDigest']=='4b7f2ede350a14b160f6e8cc90547d1491a3f3e20bd22148ae6783d87de056cd','Inventory not reviewed')
    require(len(spec['changes'])==len(anchors) and {e['path'] for e in spec['changes']}==anchors,'Missing representative pages')
    output={}
    for e in spec['changes']:
        p=e['path']
        data=inv.read(inv.route(p))
        require(data is not None,'Unavailable '+p)
        output[p]=prepare(p,data,e['before'])
        require(digest(output[p])==e['after'],'Output drift '+p)
    return output

def expand(spec,original,assets,changes,fetch):
    contents={}
    inventory=inv.report(original,spec['buildHashes'],contents=contents)
    require(inv.fingerprint(inventory)==spec['inventoryDigest'],'Hosting HTML changed')
    require(Counter(v[1] for v in inventory.values())==dict(app=1494,different=1,standalone=26),'Unexpected inventory')
    out={}
    for p,(sha,kind,expected) in inventory.items():
        if kind=='standalone':continue
        require(kind=='app' or p=='/index.html','Unexpected page '+p)
        out[p]=prepare(p,contents[sha],expected)
    for e in spec.get('planning',[]):
        p=e['path']
        alias=p[:-5]+'/index.html'
        require(p in inventory and alias in inventory and original[p]==original[alias], 'Planning pair changed '+p)
        for entry in (p,alias):
            require(inventory[entry][1:]==('standalone', e['before']), 'Unexpected landing file '+entry)
            require(digest(changes[p])==e['after'], 'Planning output drift')
            out[entry]=changes[p]
    require(all(out.get(p)==data for p,data in changes.items()),'Preview mismatch')
    for path,expected in spec['liveEntries'].items():
        require(path in original and path.startswith('/assets/') and digest(fetch(path))==expected,'Entry drift')
    additions=assets.keys()-original.keys()
    require(len(additions)==39,'Asset count changed')
    require(inv.fingerprint({k:digest(assets[k]) for k in additions})=='636e7ab9e9473f90e6135f555d594c6ed84857810a20b37ddf5d7871626607f0','Unreviewed asset set')
    for p in assets.keys()-additions:
        require(fetch(p)==assets[p],'Immutable collision '+p)
    out.update({p:assets[p] for p in additions})
    print('Verified',len(out),'changes. Verified standalone scope.',flush=True)
    return out,additions

def verify_live(planned,fetch):
    def check(p):
        data=inv.read(inv.route(p)) if p.endswith('.html') else fetch(p)
        require(data==planned[p],'Published content mismatch '+p)
    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(check,sorted(planned)))
