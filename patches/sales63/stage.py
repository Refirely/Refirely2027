from pathlib import Path
import re,shutil,os
base=Path('../Perf62/dist')
d=Path('dist')
if not d.exists():shutil.copytree(base,d,copy_function=lambda a,b: shutil.copyfile(a,b) if str(a).endswith('.html') else os.link(a,b))
for f in Path('build/assets').glob('*'):
 if not f.is_file():continue
 t=d/'assets'/f.name
 if t.exists():assert t.read_bytes()==f.read_bytes(),f
 else:shutil.copyfile(f,t)
shutil.copy('../Perf62/firebase.json','.')
pattern=r'<link rel="modulepreload"[^>]*>'
tags='\n'.join(re.findall(pattern,Path('build/index.html').read_text()))
assert tags and 'AppContext-' in tags
count=0
for p in base.rglob('*.html'):
 s=p.read_text()
 if 'index-CcodrmRE.js' not in s:continue
 for ext,old in [('js','index-CcodrmRE.js'),('css','index-2mzRF6d8.css')]:
  s=s.replace(old,next(Path('build/assets').glob('index-*.'+ext)).name)
 s=re.sub(pattern,'',s).replace('</head>',tags+'\n</head>')
 (d/p.relative_to(base)).write_text(s)
 count+=1
print(count)
