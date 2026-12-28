from pathlib import Path
import re,shutil
base=Path('../Fire58/release/dist')
d=Path('dist')
if not d.exists():shutil.copytree(base,d)
shutil.copytree('build/assets',d/'assets',dirs_exist_ok=True)
shutil.copy('../Fire58/release/firebase.json','.')
for p in base.rglob('*.html'):
 s=p.read_text()
 if 'index-CN-EP2AY.js' not in s:continue
 for ext,old in [('js','index-CN-EP2AY.js'),('css','index-K03ewQPu.css')]:
  s=s.replace(old,next(Path('build/assets').glob('index-*.'+ext)).name)
 if p==base/'index.html':
  s=re.sub(r'<script src="https://cdn.jsdelivr.net/npm/html-to-image[^<]*</script>','',s)
  if Path('hero').exists():
   head=Path('hero').read_text()
   s=s.replace('<div id="root">','<div id="root">'+head)
 (d/p.relative_to(base)).write_text(s)
