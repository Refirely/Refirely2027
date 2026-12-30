from pathlib import Path
import json,re,html
root=Path(__file__).resolve().parent
ids='thailand portugal spain malaysia vietnam indonesia philippines greece mexico costa-rica'.split()
keys='cost-of-living retirement visas healthcare digital-nomad'.split()
pages={f'/country/{i}/{k}.html' for i in ids for k in keys}
app='/assets/AppContext-Cp5wZ4-j.js'
country='/assets/CountryDossier-DYQrAJKz.js'
def build(fetch):
 rows=json.loads((root/'public-update/topics.json').read_text())
 def sub(s,a,b):
  if s.count(a)!=1: raise ValueError('Unexpected live marker '+a[:60])
  return s.replace(a,b)
 out={};runtime={}
 sm=fetch('/sitemap.xml').decode()
 for i in ids:
  live=fetch('/country/'+i).decode()
  if live.count('<main ')!=1:raise ValueError(i)
  nav=re.search('<nav aria-label="Country topics".*?</nav>',rows[i+'/visas'][2],re.S)[0].replace(' aria-current="page"','').replace('bg-indigo-700 text-white','bg-indigo-50 text-indigo-800')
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
 guard='if(D===`guide-article`)return;let e=uo('
 out[app]=sub(a,guard,'if(D==="country-detail"&&'+json.dumps(ids)+'.includes(pe)&&location.pathname.startsWith("/country/"+pe+"/")&&'+json.dumps(keys)+'.includes(location.pathname.split("/")[3]))return;'+guard)
 s=fetch(country).decode()
 s=sub(s,'[z,B]=X.useState(`overview`),ce=','[z,B,rfLabel,rfSection,rfLinks]=rfUse(e.id,o),ce=')
 s=sub(s,'Y.jsx(mp,{id:e.id,tab:z}),z===','Y.jsx(mp,{id:e.id,tab:z}),rfSection,rfLinks,z===')
 s=sub(s,'children:i===`nomad`?`Digital Nomad & Remote Hub`:`Retirement Guide`','children:rfLabel||(i===`nomad`?`Digital Nomad & Remote Hub`:`Retirement Guide`)')
 for persona,key in [('nomad','digital-nomad'),('retiree','retirement')]:
  a='o(`'+persona+'`),ll(`persona_switched`'
  s=sub(s,a,'z==="overview"&&B("overview","'+key+'"),'+a)
 out[country]=s+'\n'+(root/'topic_runtime.js').read_text().replace('__TOPICS__',json.dumps(runtime,ensure_ascii=False,separators=(',',':')))
 return {p:v.encode() for p,v in out.items()}
