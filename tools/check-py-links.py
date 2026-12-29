"""Public link integrity only. Responses never authorise a release."""
import urllib.request,re,hashlib,concurrent.futures,html
from urllib.parse import urlparse,urljoin
links=["https://migraciones.gov.py/wp-content/uploads/2024/10/2-LEY-N%C2%B0-6984-DE-MIGRACIONES-2022.pdf#page=18","https://migraciones.gov.py/wp-content/uploads/2026/01/ACUERDOS-DE-SUPRESION-DE-VISAS-2026.pdf#page=7","https://migraciones.gov.py/residencia-temporal/","https://mopc.gov.py/uplmoo9eib8eefou3ooze4y/2024/03/DECRETO-N%C2%B0-710-2023.pdf#page=13","https://www.mspbs.gov.py/portal/29316/dengue-sobre-el-cuidado-del-paciente-y-la-prevencion-de-la-enfermedad.html"]
import sys
routes='--routes' in sys.argv
if routes:links=['https://migraciones.gov.py/'+p+'/' for p in ['residencia-temporal','residencia-permanente','residencias-temporales','aranceles-migratorios','residencia-temporaria-mercosur','residencia-permanente-mercosur','residencia-permanente-para-el-cambio-de-categoria-de-residente-temporal','residencia-permanente-para-inversionistas-extranjeros-suace']]
def check(url):
 try:
  with urllib.request.urlopen(url,timeout=18) as r:
   data=r.read(15_000_000)
   assert urlparse(r.url).hostname==urlparse(url).hostname
   if '.pdf' in url:assert data.startswith(b'%PDF')
   else:assert 'html' in r.headers.get_content_type()
   print('Source',url,r.status,len(data),hashlib.sha256(data).hexdigest()[:12])
   if routes:
    raw=data.decode('utf8','ignore')
    raw=re.sub(r'<(script|style|nav|footer|header)\b.*?</\1>',' ',raw,flags=re.I|re.S)
    visible=' '.join(html.unescape(re.sub('<[^>]*>',' ',raw)).split())
    for m in list(re.finditer(r'(?i)vigencia|prorrogable|argentina|vencimiento|dos \(2\) años|dos años|noventa \(90\)|mercosur|cambio de categoría|exonerad|actividad lucrativa|precari[ao]|inversionistas|[0-9]\.[0-9]{3}\.[0-9]{3}',visible))[:13]:
     print('Evidence',url.split('/')[-2],visible[max(m.start()-60,0):m.end()+66])
   if routes or url.endswith('temporal/'):
    for href in sorted(set(re.findall(r'href="([^"]+)"',data.decode('utf8','ignore')))):
     dest=urljoin(url,html.unescape(href))
     if re.fullmatch('https://migraciones.gov.py/[a-z0-9/-]+',dest) and any(t in dest for t in ('permanente','mercosur','inversion','temporal','arancel')):print('Route',dest)
   return True
 except Exception as e:
  print('Unverified',url,type(e).__name__,getattr(e,'code',0))
  return False
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 results=list(pool.map(check,links))
print('Accessible sources',sum(results),'of',len(results))
if not all(results):raise SystemExit(1)
