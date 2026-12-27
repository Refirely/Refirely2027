import json,fitz,hashlib,re,collections
from pathlib import Path as P
rows=json.load(open('manifest.json'))
assert set(P('storage').read_text().splitlines())=={'enforced True',*['PRIVATE '+r['path'] for r in rows]}
for r in rows:
 p=P(r['path']);assert p.read_bytes().startswith(b'%PDF-') and hashlib.sha256(p.read_bytes()).hexdigest()==r['hash']
 if r['role']!='none':continue
 d=fitz.open(p);s='\n'.join(p.get_text() for p in d)
 assert not re.search(r'Groceries index|internal index:|scores are editorial|cheaper than Grab|PRIVATE REVIEW|Numbeo|Expatistan|InterNations|wikivoyage|�|□',s,re.I)
 assert 'v1.0' in d[0].get_text()
 assert [int(w[4]) for w in d[1].get_text('words') if w[0]>520 and w[1]<800 and w[4].isdigit()]==[e[2] for e in d.get_toc() if e[0]==1]
 assert len(d.embfile_names())==8
 print('PASS',r['country'],len(d),flush=True)
