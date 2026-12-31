"""Render the same reviewed content into the initial HTML and country app."""
from html import escape as esc
from urllib.parse import urlparse
import json,re

labels={'cost-of-living':'Cost of living','visas':'Visas and residency','healthcare':'Healthcare','retirement':'Retirement','digital-nomad':'Digital nomad'}
heads=['What to include in your budget','Before you arrange the move','Getting medical care','Planning a pension-funded move','Working for overseas clients']
titles=['Cost of living in {}','{} visas and residency','Healthcare in {}','Retiring in {}','{} for digital nomads']
def render(db):
 rows={};seen=set()
 for c,r in db.items():
  if not re.fullmatch('[a-z]+(-[a-z]+)*',c) or set(r['notes'])!=set(labels):raise ValueError(c)
  name=c.replace('-',' ').title()
  base='/country/'+c
  def nav(current):
   return '<nav aria-label="Country topics" style="display:flex;gap:6px;flex-wrap:wrap;margin:16px 0">'+''.join(f'<a href="{base}/{k}" '+('aria-current="page" ' if current==k else '')+f'style="display:inline-flex;align-items:center;justify-content:center;flex:auto;min-height:44px;background:{"#4338ca;color:white" if current==k else "#eef2ff;color:#342b93"};padding:0 10px;border-radius:12px;font-size:14px;font-weight:700">{v}</a>' for k,v in labels.items())+'</nav>'
  def metric(i):
   if c=="taiwan" or (c=="argentina" and i=="PA.NUS.PRVT.PP"):return None,None,None
   y,val=r['metrics'][i]
   if not (val>0 and re.fullmatch('[0-9]{4}',y)):raise ValueError(c)
   return y,val,'https://data.worldbank.org/indicator/'+i+'?locations='+r['iso2']
  y,q,u=metric('PA.NUS.PRVT.PP')
  money=lambda n:f"{esc(r['currency'])} {q*n:,.0f}"
  hy,h,hu=metric('SH.XPD.OOPC.CH.ZS')
  iy,i,iu=metric('IT.NET.USER.ZS')
  for j,k in enumerate(labels):
   text,source=r['notes'][k]
   key=re.sub('[^a-z]','',text.lower().replace(name.lower(),''))
   if key in seen or len(text.split())<24:raise ValueError((c,k))
   seen.add(key)
   url='https://refirely.com'+base+'/'+k
   title=titles[j].format(name)
   desc=name+' · '+labels[k]+' — '+text.split('. ')[0].rstrip('.')+'.'
   city=esc(r['city'])
   phone={'south-africa':'112 (mobile) or 10177','dominican-republic':'911 in Santo Domingo'}.get(c,esc(r['ambulance']).replace('/',' or '))
   links=[source] if source else []
   if k in ('cost-of-living','retirement') and q is None:
    value='Planning example · '+city
    context=('Use fresh quotes in '+r['currency']+' for rent, utilities and transport. Keep the refundable deposit separate from recurring costs.' if k=='cost-of-living' else 'Test a 10% reduction in pension purchasing power and allow for an unexpected move. Check residence eligibility separately.')
   elif k=='healthcare' and h is None:
    value='Ambulance · '+phone
    context='Ask a Taipei clinic for a self-pay quote while you confirm eligibility for local coverage.'
   elif k=='digital-nomad' and i is None:
    value='Taipei connectivity check'
    context='Request a video call from the apartment at your usual meeting time. Test an independent mobile connection as backup.'
   elif k=='cost-of-living':
    value=money(1000)
    context=f'Illustration for {y}. A household basket worth 1,000 international dollars at national average prices translates to roughly this amount. At 1,500 the equivalent is {money(1500)}, and at 2,000 it is {money(2000)}. These purchasing-power comparisons are historical, not exchange rates or quoted monthly expenses in {city}.'
    links.append(u)
   elif k=='healthcare':
    value='Ambulance · '+phone if phone!='-' else 'Arrange local transport in advance'
    context=f'In {hy}, households paid {h:.1f}% of current health expenditure out of pocket across {name}. This national share cannot predict your co-payment. Request a written example from the insurer for an outpatient visit and an overnight admission.'
    links.append(hu)
   elif k=='retirement':
    value=f'{city} · annual stress test'
    context=f'As a scale reference, 1,500 international dollars of monthly household consumption at {y} national prices would be about {money(18000)} over a year. This is a historical purchasing-power illustration. Replace it with local quotes, then add renewal costs and test a 10% fall in the local value of your pension. It is unrelated to any visa income threshold.'
    links.append(u)
   elif k=='digital-nomad':
    value=f'{i:.1f}% online in {iy}'
    context=f'This is the share of people in {name} using the internet. For a working stay in {city}, ask for an evening upload test at the exact property and try a video call on mobile backup. National usage cannot establish connection quality or work rights.'
    links.append(iu)
   else:
    value='At the border'
    context=esc(r['border'])
   if k in ('visas','digital-nomad','retirement'):links.append(r['entry'])
   refs=''
   for a in dict.fromkeys(links):
    host=urlparse(a).hostname
    if not a.startswith('https://') or not host:raise ValueError(c)
    label=('World Bank · '+('Internet use' if a==iu else 'Health spending' if a==hu else 'Purchasing power') if host=='data.worldbank.org' else 'UK government · '+('entry' if a.endswith('entry-requirements') else 'health' if a.endswith('health') else 'living abroad') if host=='www.gov.uk' else host)
    refs+=f'<a style="display:block;text-decoration:underline;overflow-wrap:anywhere;padding:8px 0;color:#4338ca" href="{esc(a)}">{esc(label)}</a>'
   caution='UK travel guidance addresses British passport holders. Check your own nationality and circumstances with the destination authority.' if 'www.gov.uk' in refs else 'Illustrative calculation only. Obtain current local quotes before deciding.' if not refs else 'Check current terms with the issuing authority before committing funds.'
   section=f'<section data-country-topic="{k}" style="background:white;border:1px solid #dbe6ee;border-radius:20px;padding:clamp(16px,4vw,28px);color:#26334b;line-height:1.65;text-align:left;margin:18px auto;max-width:780px"><h2 style="font-size:22px;line-height:1.25;font-weight:800;color:#101e38;margin-bottom:12px">{heads[j]}</h2><p>{esc(text)}</p><div style="background:#edfaf7;padding:16px;border-radius:14px;margin:18px 0"><strong style="color:#06675e">{value}</strong><p>{context}</p></div><h3 style="font-weight:700">{"Sources and scope" if refs else "Scope"}</h3>{refs}<p style="font-size:14px">{caution}</p></section>'
   main=f'<main class="mx-auto max-w-6xl px-4 py-8"><a href="{base}">{name} overview</a><h1 class="text-3xl font-bold">{title}</h1>{nav(k)}{section}<a href="/dossier/{c}">Explore the {name} dossier →</a></main>'
   schema={'@context':'https://schema.org','@graph':[{'@type':'WebPage','url':url,'name':title,'description':desc},{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':n,'name':v,'item':a} for n,(v,a) in enumerate([(name,'https://refirely.com'+base),(labels[k],url)],1)]}]}
   rows[c+'/'+k]=[title+' | ReFIREly',desc,main,'<script type="application/ld+json" id="schema-jsonld">'+json.dumps(schema)+'</script>']
 return rows
