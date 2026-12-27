"""From repo root. Output contains ordinals and descriptions only."""
import json, pathlib, math
ids='PRT ESP THA COL MYS GRC MEX CRI PAN ITA ECU FRA IDN VNM PHL'.split()
names='Portugal|Spain|Thailand|Colombia|Malaysia|Greece|Mexico|Costa Rica|Panama|Italy|Ecuador|France|Indonesia|Vietnam|Philippines'.split('|')
codes='PA.NUS.FCRF PA.NUS.PRVT.PP SH.MED.PHYS.ZS SH.XPD.OOPC.CH.ZS IT.NET.USER.ZS IT.NET.BBND.P2 EG.ELC.ACCS.ZS'.split()
years=[2024,2024,2020,2023,2024,2024,2024]
ctx=json.load(open('tools/ranking-input/contexts.json'))
weights=[[20,20,15,15,5,10,5,5,5],[20,10,15,15,20,8,4,4,4]]
# route: ordinary income route, additional constraint, capital commitment, unresolved
routes=['AA','AA','AB','AB','CB','AA','A-','AA','AB','AB','AA','A-','BB','--','B-']
notes=[
'D7 for independent income. D8 for qualifying remote earnings.',
'Non-lucrative residence precludes work. Telework has its own application.',
'O-A requires age and insurance checks. DTV stays have per-entry limits.',
'Pension and remote routes differ. Confirm passport eligibility for remote work with the consulate.',
'MM2H Silver involves substantial capital and property. DE Rantau has occupation rules.',
'Financial independence and remote employment are separate routes. Reconfirm income thresholds.',
'Economic solvency may support temporary residence. Remote employment permission remains unresolved.',
'Compare Pensionado with the separate foreign-income remote worker programme.',
'Pensionado is separate from the shorter remote worker stay, which needs renewal for a full year.',
'Elective residence excludes employment. Remote work requires qualifying professional skills.',
'Pension and foreign remote income require different documentation. Verify current thresholds.',
'Visitor status excludes professional activity. Entrepreneurship is a separate case.',
'Retirement and overseas employment categories exist. Confirm age, sponsor and contract terms.',
'An e-visa for a short visit does not establish long-term residence or remote work permission.',
'SRRV can require a deposit. Remote visa reciprocity and application availability need confirmation.']
def clamp(x):return max(0,min(100,x))
def label(x):
 return 'Route unconfirmed' if x is None else ['Requires careful planning','Good with considerations','Very good','Excellent','Exceptional'][sum(x>=a for a in [45,65,78,90])]
def rank(a):
 return [0 if x is None else 1+sum(y is not None and y>x for y in a) for x in a]
rows=[]
for c,rr in zip(ids,routes):
 fx,pp,d,o,u,b,e=[next(x['value'] for x in json.load(open('tools/ranking-input/'+i))[1] if x['countryiso3code']==c and x['date']==str(y)) for i,y in zip(codes,years)]
 a=ctx[c]
 rows.append([clamp(125-125*pp/fx),.65*a['uhc']+.35*(100-o),.65*100/(1+a['violence']/10)+.35*100/(1+a['road']/20),
 *[{'A':85,'B':65,'C':40,'-':None}[v] for v in rr],.4*u+.3*e+min(30,b),12*a['events']+min(40,4*a['migration']),50*a['mild']/12+.5*clamp(120-4*a['air']),[0,50,72,90][a['transit']],20*a['groups']])
boards=list(map(rank,zip(*rows)))
profiles=[]
for p,w in enumerate(weights):
 assert sum(w)==100
 values=[]
 for i,row in enumerate(rows):
  parts=[]
  for j in [0,1,2,3+p,5,6,7,8,9]:
   if row[j] is None:break
   eligible=[v[j] for v in rows if v[j]!=None]
   rel=(sum(x<row[j] for x in eligible)+.5*(eligible.count(row[j])-1))/(len(eligible)-1)
   parts.append(.6*row[j]+40*rel)
  values.append(sum(x*y for x,y in zip(w,parts))/100 if len(parts)==9 else None)
 profiles.append(rank(values))
public={}
for i,n in enumerate(names):
 a=ctx[ids[i]]
 f=list(map(label,rows[i]))
 public[n.lower().replace(' ','-')]=dict(name=n,places=[r[i] for r in profiles+boards],ratings=[f[j] for j in [0,1,5]],factors=f,route=notes[i],city=a['city'],sources=a['sources'])
 print(n,profiles[0][i],profiles[1][i])
assert len(public)==15 and all(len(x)==10 for x in rows)
assert rank([1,1,0,None])==[1,1,3,0]
pathlib.Path('src/data/destinationRanks.json').write_text(json.dumps(public,indent=2)+'\n')
