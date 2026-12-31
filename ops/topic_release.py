from pathlib import Path
import json,re,html
root=Path(__file__).resolve().parent
from topic_content import render
db=json.loads((root/'public-update/batch.json').read_text())
ids=list(db)
keys='cost-of-living retirement visas healthcare digital-nomad'.split()
pages={f'/country/{i}/{k}.html' for i in ids for k in keys}
app='/assets/AppContext-Cp5wZ4-j.js'
country='/assets/CountryDossier-DYQrAJKz.js'
def build(fetch):
 rows=render(db)
 def sub(s,a,b):
  if s.count(a)!=1: raise ValueError('Unexpected live marker '+a[:60])
  return s.replace(a,b)
 out={};runtime={}
 sm=fetch('/sitemap.xml').decode()
 for i in ids:
  live=fetch('/country/'+i).decode()
  if live.count('<main ')!=1:raise ValueError(i)
  nav=re.search('<nav aria-label="Country topics".*?</nav>',rows[i+'/visas'][2],re.S)[0].replace(' aria-current="page"','').replace('#4338ca;color:white','#eef2ff;color:#342b93')
  out['/country/'+i+'.html']=sub(live,'</main>',nav+'</main>')
  for k in keys:
   slug=i+'/'+k
   path='/country/'+slug
   url='https://refirely.com'+path
   title,desc,main,schema=rows[slug]
   if not main.startswith('<main ') or '<script' in main or 'data-country-topic="'+k+'"' not in main or url not in schema:raise ValueError(slug)
   ld=schema.split('>',1)[1].split('</script>')[0]
   json.loads(ld)
   runtime[slug]=[title,desc,re.search('<section data-country-topic=.*?</section>',main,re.S)[0],ld]
   s=sub(live,re.search('<main .*?</main>',live,re.S)[0],main)
   s=sub(s,re.search('<script[^>]+id="schema-jsonld".*?</script>',s,re.S)[0],schema)
   s=re.sub('<title>.*?</title>',lambda m:'<title>'+html.escape(title)+'</title>',s)
   s=sub(s,'id="canonical-link" href="https://refirely.com/country/'+i+'"','id="canonical-link" href="'+url+'"')
   for attr in ('hreflang-en','hreflang-default'):
    s=re.sub('(<link [^>]*id="'+attr+'"[^>]*href=")[^"]+(")',lambda m:m[1]+url+m[2],s)
   def meta(m):
    tag=m[1]
    v=url if tag=='og:url' else desc if 'description' in tag else title
    return m[0].replace(m[2],html.escape(v))
   s=re.sub('<meta (?:name|property|itemprop)="(title|name|og:title|twitter:title|description|og:description|twitter:description|og:url)" content="([^"]+)"',meta,s)
   out[path+'.html']=s
   if '<loc>'+url+'</loc>' in sm:raise ValueError(slug)
   sm=sub(sm,'</urlset>','  <url><loc>'+url+'</loc></url>\n</urlset>')
 out['/sitemap.xml']=sm
 a=fetch(app).decode()
 guard='if(D==="country-detail"&&'
 prefix,tail=a.split(guard)
 old,tail=tail.split('.includes(pe)',1)
 prior=json.loads(old)
 if set(prior)&set(ids):raise ValueError('Existing topic country')
 out[app]=prefix+guard+json.dumps(prior+ids)+'.includes(pe)'+tail
 prefix,tail=fetch(country).decode().split('const rfTopics=')
 if '[W,G]=X.useState(`overview`)' in prefix:
  prefix=sub(prefix,'[W,G]=X.useState(`overview`)','[W,G,rfLabel,rfSection,rfLinks]=rfUse(e.id,g)')
  prefix=sub(prefix,':e.tagline})]})',':e.tagline}),rfLinks]})')
  prefix=sub(prefix,'Y.jsx(mp,{id:e.id,tab:W}),W===','Y.jsx(mp,{id:e.id,tab:W}),rfSection,W===')
  prefix=sub(prefix,'children:h===`nomad`?`Digital Nomad & Remote Hub`:`Retirement Guide`','children:rfLabel||(h===`nomad`?`Digital Nomad & Remote Hub`:`Retirement Guide`)')
  for who,k in [('nomad','digital-nomad'),('retiree','retirement')]:
   marker='g(`'+who+'`),ll(`persona_switched`'
   prefix=sub(prefix,marker,'W==="overview"&&G("overview","'+k+'"),'+marker)
 if prefix.count('rfLinks]=rfUse(')!=2:raise ValueError('Unknown country layouts')
 old,tail=tail.split(',rfTabs=',1)
 existing=json.loads(old)
 if existing.keys() & runtime.keys(): raise ValueError('Existing topic page')
 out[country]=prefix+'const rfTopics='+json.dumps(existing|runtime,ensure_ascii=False,separators=(',',':'))+',rfTabs='+tail
 from topic_audit import audit
 result={p:v.encode() for p,v in out.items()}
 audit(db,result)
 return result
