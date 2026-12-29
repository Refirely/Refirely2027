"""Report WDI discrepancies, independent of the Commerce app. No document inputs."""
import urllib.request,json,concurrent.futures
def value(pair):
 code,year=pair
 url=f'https://api.worldbank.org/v2/country/PRY/indicator/{code}?date={year}&format=json'
 try:
  with urllib.request.urlopen(url,timeout=45) as r:
   row=json.load(r)[1][0]
   if row['countryiso3code']!='PRY' or row['date']!=str(year) or row['indicator']['id']!=code:raise ValueError()
   return float(row['value'])
 except Exception as e:
  print('Missing',code,type(e).__name__)
  return None
keys=['SP.URB.TOTL.IN.ZS','FP.CPI.TOTL.ZG','IT.NET.USER.ZS','SH.XPD.OOPC.CH.ZS','NE.CON.PRVT.CD','SP.POP.TOTL','PA.NUS.PRVT.PP','PA.NUS.FCRF']
pairs=[(k,2023 if i==3 else 2024) for i,k in enumerate(keys)]
url='https://api.worldbank.org/v2/country/PRY/indicator/'+';'.join(keys)+'?source=2&date=2023:2024&format=json&per_page=100'
data={}
try:
 with urllib.request.urlopen(url,timeout=45) as r:
  for row in json.load(r)[1]:
   if row['countryiso3code']=='PRY' and row['value'] is not None:
    data[row['indicator']['id'],int(row['date'])]=float(row['value'])
except Exception as e:print('Batch request failed',type(e).__name__)
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 values=list(pool.map(lambda pair: data[pair] if pair in data else value(pair),pairs))
for k,v in zip(keys,values):print('Indicator',k,v)
if None not in values:
 print('Monthly household consumption per person USD',round(values[4]/values[5]/12,2))
 print('US relative price level',round(100*values[6]/values[7],2))
else:raise SystemExit('Incomplete WDI evidence')

# Freeze the printed evidence year and fail on revised data rather than silently
# carrying an old number into another edition.
def verify(actual,printed,precision=1):
 if round(actual,precision)!=printed:raise ValueError(f'Printed {printed}, measured {actual}')
for actual,printed in zip(values,[69.9,3.8,81.6,36.3]):verify(actual,printed)
verify(values[4]/values[5]/12,360,0)
verify(100*values[6]/values[7],38,0)
names=['SP.POP.'+part for part in ['TOTL.FE.ZS','65UP.FE.ZS','65UP.MA.ZS']]+['SP.POP.'+str(i)+str(i+4)+'.'+sex+'.5Y' for i in range(25,65,5) for sex in ('FE','MA')]
url='https://api.worldbank.org/v2/country/PRY/indicator/'+';'.join(names)+'?source=2&date=2024&format=json&per_page=100'
with urllib.request.urlopen(url,timeout=65) as r:
 age={x['indicator']['id']:float(x['value']) for x in json.load(r)[1] if x['countryiso3code']=='PRY' and x['date']=='2024' and x['value'] is not None}
assert set(names)<=set(age)
female=age[names[0]]
ratio=100*female/(100-female)
results=[ratio]
for i in range(3,len(names),4):
 f,m,f2,m2=[age[k] for k in names[i:i+4]]
 results.append(ratio*(f+f2)/(m+m2))
results.append(ratio*age[names[1]]/age[names[2]])
print('Age ratios', [round(x,1) for x in results])
for a,b in zip(results,[99.5,97.5,98.4,100.2,107.7,125.5]):verify(a,b)
