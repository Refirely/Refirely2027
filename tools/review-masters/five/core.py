exec(open("match.py").read().split("for k,r")[0])
import os
for k,r in json.load(open('../../ref/src/data/fiveEditions.json')).items():
 f='Final/'+r['name']+'-Master-v1.0.pdf'
 if not os.path.exists(f):continue
 t=norm(' '.join(p.get_text() for p in fitz.open(f)))
 for label,items in [('details',[r[x] for x in ['residence','remote','check','safety','tax','social','costCheck','overview']]),('checks',r['checks']),('cities',[x['text'] for x in r['cities']]),('pros',r['pros'])]:
  absent=[i for i,v in enumerate(items) if norm(v) not in t]
  if absent:print(k,label,absent)
