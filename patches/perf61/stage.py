from pathlib import Path
import re,shutil,json
base=Path('../Perf60/dist')
d=Path('dist')
if not d.exists():shutil.copytree(base,d)
shutil.copytree('build/assets',d/'assets',dirs_exist_ok=True)
shutil.copy('../Perf60/firebase.json','.')
critical="""@layer theme,base,components,utilities;
@layer base{body{margin:0}.boot60,.boot60 *{box-sizing:border-box;margin:0;border:0 solid;padding:0}.boot60{font:16px/1.5 system-ui;color:#0f172a;min-height:100svh}.boot60 a{color:inherit;text-decoration:none}.boot60 img,.boot60 svg{display:block}.boot60 img{max-width:100%}.boot60 h1,.boot60 h2,.boot60 h3{font-size:inherit;font-weight:inherit}}
.boot60+.min-h-screen{content-visibility:auto;contain-intrinsic-size:auto 4000px}
"""
critical+=Path('../Release55/src/components/shelf.css').read_text()
for p in base.rglob('*.html'):
 s=p.read_text()
 if 'index-C9NQovsV.js' not in s:continue
 for ext,old in [('js','index-C9NQovsV.js'),('css','index-2mzRF6d8.css')]:
  name=next(Path('build/assets').glob('index-*.'+ext)).name
  s=s.replace(old,name)
 if p==base/'index.html':
  css=f'<link rel="stylesheet" crossorigin href="/assets/{name}">'
  assert css in s
  s=s.replace(css, f'''<link rel="preload" href="/assets/{name}" as="style" crossorigin>
<style id="first-screen">{critical}</style>
<link data-home-styles rel="stylesheet" media="print" crossorigin href="/assets/{name}" onload="this.media='all'">
<noscript>{css}</noscript>''')
  s=s.replace('<head>', '<head><link rel="preconnect" href="https://commerce-live-api-795180907285.asia-south1.run.app" crossorigin>')
  s=re.sub(r'(<script type="application/ld\+json"[^>]*>)(.*?)(</script>)',lambda m:m[1]+json.dumps(json.loads(m[2]),separators=(',',':'),ensure_ascii=False).replace('<','\\u003c')+m[3],s,flags=re.S)
 (d/p.relative_to(base)).write_text(s)
