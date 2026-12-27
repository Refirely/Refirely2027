import fitz,json,re,unicodedata
def norm(t):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',t).lower())
for k,r in json.load(open('../../ref/src/data/fiveEditions.json')).items():
 d=fitz.open('Final/'+r['name']+'-Master-v1.0.pdf')
 starts=[p-1 for l,t,p in d.get_toc() if l==1]+[len(d)]
 assert len(starts)==15
 errors=[];n=0
 for g in r['fieldGuide']:
  a=g['chapter']
  t=norm(' '.join(d[i].get_text() for i in range(starts[a-1],starts[a])))
  for c in g['cards']:
   n+=1
   if norm(c['text']) not in t:errors.append((a,c['title']))
 print(k,len(d),n,errors)
