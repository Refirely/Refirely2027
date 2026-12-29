"""Report WDI discrepancies, independent of the Commerce app. No document inputs."""
import urllib.request,json,concurrent.futures
def value(pair):
 code,year=pair
 url=f'https://api.worldbank.org/v2/country/PRY/indicator/{code}?date={year}&format=json'
 try:
  with urllib.request.urlopen(url,timeout=20) as r:
   row=json.load(r)[1][0]
   if row['countryiso3code']!='PRY' or row['date']!=str(year) or row['indicator']['id']!=code:raise ValueError()
   return float(row['value'])
 except Exception as e:
  print('Missing',code,type(e).__name__)
  return None
keys=['SP.URB.TOTL.IN.ZS','FP.CPI.TOTL.ZG','IT.NET.USER.ZS','SH.XPD.OOPC.CH.ZS','NE.CON.PRVT.CD','SP.POP.TOTL','PA.NUS.PRVT.PP','PA.NUS.FCRF']
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 values=list(pool.map(value,[(k,2023 if i==3 else 2024) for i,k in enumerate(keys)]))
for k,v in zip(keys,values):print('Indicator',k,v)
if None not in values:
 print('Monthly household consumption per person USD',round(values[4]/values[5]/12,2))
 print('US relative price level',round(100*values[6]/values[7],2))
else:raise SystemExit('Incomplete WDI evidence')
