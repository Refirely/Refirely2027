"""From repo root. Output contains ordinals and descriptions only."""
import json, pathlib, math
ids='PRT ESP THA COL MYS GRC MEX CRI PAN ITA ECU FRA IDN VNM PHL'.split()
names='Portugal|Spain|Thailand|Colombia|Malaysia|Greece|Mexico|Costa Rica|Panama|Italy|Ecuador|France|Indonesia|Vietnam|Philippines'.split('|')
codes='PA.NUS.FCRF PA.NUS.PRVT.PP SH.MED.PHYS.ZS SH.XPD.OOPC.CH.ZS IT.NET.USER.ZS IT.NET.BBND.P2 EG.ELC.ACCS.ZS'.split()
years=[2024,2024,2020,2023,2024,2024,2024]
data=[]
for c,n in zip(ids,names):
 fx,pp,d,o,u,b,e=[next(x['value'] for x in json.load(open('tools/ranking-input/'+i))[1] if x['countryiso3code']==c and x['date']==str(y)) for i,y in zip(codes,years)]
 assert min(fx,pp,d,o,u,b,e)>0
 data.append([100-100*pp/fx,(min(100,50*d)+100-o)/2,.4*u+.3*e+min(30,b)])
def rank(a):return [1+sum(y>x for y in a) for x in a]
factors=[rank(col) for col in zip(*data)]
bench=[[.60*x+.40*100*(15-factors[j][i])/14 for j,x in enumerate(row)] for i,row in enumerate(data)]
ranks=[]
for w in [(65,25,10),(25,65,10),(40,0,60),(50,40,10)]:
 assert sum(w)==100
 a=rank([sum(t*v for t,v in zip(row,w)) for row in bench])
 ranks.append(a)
 print([names[i] for i in sorted(range(15),key=a.__getitem__)])
labels=[['Lower everyday costs','Mid-range prices','Higher everyday costs'],['Stronger health indicators','Mixed health indicators','Lower combined indicators'],['Wider digital access','Moderate digital access','Narrower digital access']]
public={}
for i,n in enumerate(names):
 key=n.lower().replace(' ','-')
 public[key]=dict(name=n,places=[r[i] for r in ranks],ratings=[labels[j][(f[i]-1)//5] for j,f in enumerate(factors)])
 assert pathlib.Path('src/assets/dossier-covers',key+'.webp').exists()
pathlib.Path('src/data/destinationRanks.json').write_text(json.dumps(public,indent=2)+'\n')
