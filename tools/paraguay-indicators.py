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
