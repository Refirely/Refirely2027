"""Run from the project root. Triage only. Do not automate commercial approval."""
import json,sys,re
from pathlib import Path
from urllib.parse import urlparse
records=json.loads(Path('src/data/fiveEditions.json').read_text())
issues=[]
for k in sys.argv[1:] or records:
 r=records[k]
 authorities=[x for x in r['refs'] if re.search(r'\.(gov|gob|go|gouv)\.|\.gov$|mzv\.cz|mae\.ro',urlparse(x['url']).hostname or '') and 'gov.uk' not in x['url']]
 if not authorities:issues.append((k,'Identify a destination authority and check the specific immigration procedure.'))
 if re.search(r'numbeo|expatistan|nan%',json.dumps(r),re.I):issues.append((k,'Trace and replace restricted or missing values.'))
 chapters=[g for g in r['fieldGuide'] if g['chapter']==3]
 if not any(re.search(r'\d',c['text']) for g in chapters for c in g['cards']):issues.append((k,'Check whether any application periods, evidence windows or fees were omitted.'))
 if not all(r.get(field) for field in ('residence','remote','check','tax')):issues.append((k,'Missing residence, work or tax guidance.'))
for k,n in issues:print(k,n)
print('Manual checks still required under ops/dossier-release-standard.md')
sys.exit(bool(issues))
