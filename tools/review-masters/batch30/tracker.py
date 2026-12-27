import hashlib,json,fitz
from pathlib import Path as P
d=json.load(open('records.json'))
s="""# Ten private Master editions · 27 December 2026

Owner approved the list only. No checkout changes. No delivery objects created. The original source pages remain live until separate approval. No country score is inferred from age, national connectivity, or crime reports.

## Provenance and boundaries

The original planning text and vector illustrations were made for this edition. Flagpedia identifies its flags as public domain (https://flagpedia.net/download). Graphics are editorial illustrations, not maps or measured representations. Fonts and attribution notices are embedded in the documents. Travel, safety and medical guidance draws on the FCDO public sector material under the Open Government Licence v3.0. Passport rules differ. Use local authorities for personal eligibility. No purchased price data, Numbeo tables or third-party prose in the new records. National tax guides are linked for factual context only. No copied tax tables.

World Development Indicators, 2024, CC BY 4.0. See https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators. Sex-specific five-year age shares multiplied by total population shares produce the ratios. Figures rounded to one decimal. Population and internet use are national context only. CPI is historical. USD plans are illustrative spending ceilings. They do not measure local prices, prove affordability or establish visa thresholds. Currency conversion and country-specific eligibility remain separate. The review covers new records and exported editions, not an independent certification of every inherited interactive website feature.

## Files and QA

| Edition | Pages | Source links | Master SHA-256 |
|---|---:|---:|---|
"""
for k,r in d.items():
 f=P('Final')/(r['name']+'-Master-v1.0.pdf')
 h=hashlib.sha256(f.read_bytes()).hexdigest()
 log=P(k+'.recheck').read_text()
 assert '61 fields passed' in log and h in log
 assert k+' 83 168 []' in P('matched2').read_text()
 assert k+' PASS' in P('checkedpages').read_text()
 s+=f"| {r['name']} | 83 | {len(r['refs'])} | {h} |\n"
s+='\nPrivate page comparison covered 168 planning entries per country and selected overview facts. Each Master passed chapter-destination, worksheet round-trip, text bounds, source notice and companion page-range checks. Two scanner hits reviewed in context: the Georgia boundary warning and a Cambodia arithmetic scenario, not a permit threshold.\n'
P('../ref/ops/batch30-review.md').write_text(s)
