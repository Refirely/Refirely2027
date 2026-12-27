const {names,pages,axes,places}=model
const site='https://refirely.com'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(id,text,cls='')=>'<a class="'+cls+'" href="'+(offline?'#':'/')+id+'">'+esc(text)+'</a>'
const external=(path,label,cls='')=>'<a target="_blank" rel="noopener" class="'+cls+'" href="'+site+path+'">'+esc(label)+' ↗</a>'
const art=id=>'<img alt="" src="'+(images[id]||'/art/'+id+'.webp')+'">'
const price=(n,c)=>new Intl.NumberFormat('en-US',{style:'currency',currency:c,minimumFractionDigits:c==='INR'?0:2}).format(n/100)
const tiers={INR:[49900,99900,149900,249900],USD:[999,1999,2999,4999],EUR:[999,1999,2999,4999]}
let currency='INR',chosen=new Set()
function totals(){
 const count=chosen.size,ix=[1,3,5,10].indexOf(count),list=tiers[currency],full=count*list[0]
 return '<strong>'+count+' selected</strong> · '+(ix<0?'Choose '+([3,5,10].find(n=>n>count)-count)+' more for the next bundle':price(list[ix],currency)+(ix?' · Save '+price(full-list[ix],currency):' for one guide'))
}
function bundle(){
 return '<label>Show prices in <select id="currency">'+Object.keys(tiers).map(c=>'<option '+(c===currency?'selected':'')+'>'+c+'</option>').join('')+'</select></label><div class="grid">'+[3,5,10].map((n,i)=>'<article><small>'+n+' GUIDES</small><h2>'+price(tiers[currency][i+1],currency)+'</h2>Save '+price(n*tiers[currency][0]-tiers[currency][i+1],currency)+'</article>').join('')+'</div><aside id="total" aria-live="polite">'+totals()+'</aside><div class="pick">'+Object.keys(names).sort().map(id=>'<label><input type="checkbox" value="'+id+'" '+(chosen.has(id)?'checked':'')+'>'+art(id)+esc(names[id])+'</label>').join('')+'</div>'
}
function list(kind,title){
 return '<h2>'+title+'</h2><div class="grid">'+Object.entries(pages).filter(([k,v])=>v.kind===kind).map(([k,v])=>link(k,v.title,'tile')).join('')+'</div>'
}
function card(k,p){
 const a=places[k], pos=a?.pos[p.axis]
 return '<article>'+art(k)+'<div class="pad"><small>'+(pos?'#'+pos+' · '+axes[p.axis][0]:'Outside this ranking')+'</small><h2>'+esc(names[k])+'</h2>'+(a?'<b>US$'+a.budget+' / month</b><p>'+esc(a.route)+'</p><p>'+esc(a.guide[[0,2,0,0,5,2,2,6,3,1,6,4][p.axis]]||a.meet)+'</p>':'<p>'+esc(model.india)+'</p>')+external('/country/'+k,'Explore '+names[k])+'<br>'+external('/dossier/'+k,'View Master guide')+'</div></article>'
}
function compare([a,b]){
 const r=places[a],s=places[b]
 const rows=[['City example',r.city,s.city],['Monthly US$',r.budget,s.budget],['Climate',r.guide[1],s.guide[1]],['Getting around',r.guide[6],s.guide[6]],['Meeting people',r.guide[3],s.guide[3]],['Local life',r.evening,s.evening],...axes.map(([t],i)=>[t,...[r,s].map(x=>x.pos[i]?'#'+x.pos[i]:'—')])]
 return '<h2>What changes between destinations?</h2><table><thead><tr><th>Factor</th><th>'+names[a]+'</th><th>'+names[b]+'</th></tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table><h2>Residence and employment</h2>'+[a,b].map(k=>'<article class="pad"><b>'+names[k]+'</b><p>'+esc(places[k].note)+'</p><a href="'+esc(places[k].source)+'" target="_blank" rel="noopener">Route reference ↗</a></article>').join('')+'<h2>Before committing</h2><p>Compare tax residence dates, treatment of foreign pensions and any local filing requirements with a qualified adviser. A visa does not establish treaty relief.</p><button id="pair">Choose these two and add a third →</button>'
}
function calc(){
 return '<details><summary>Try your monthly budget</summary><p>Enter all amounts in the same currency. Figures are stored only while this page is open.</p><div class="pick">'+['Income after tax','Rent','Health cover','Other costs'].map((v,i)=>'<label>'+v+' <input type="number" min="0" step="any" value="'+[2000,800,150,550][i]+'"></label>').join('')+'</div><output>Monthly balance 500</output></details>'
}
function offer(){
 return '<section class="offer">'+art('portugal')+'<div><small>PORTUGAL  /  MASTER EDITION</small><h2>Take your Portugal plan with you</h2><p>Keep the residency guidance, healthcare research and interactive worksheets together in one downloadable PDF.</p><b>₹499 in India · US$9.99 or €9.99 elsewhere</b><p>Final currency depends on billing country.</p>'+external('/dossier/portugal','Get the guide','cta')+' <button id="sample">Free preview</button></div></section><dialog><button id="close">Close</button><p>'+external('/dossiers/portugal/v1.0/preview.pdf','Open sample PDF')+'</p><div id="viewer"></div></dialog><div class="dock">'+external('/dossier/portugal','View Portugal Master','cta')+'</div>'
}
function draw(){
 const p=pages[current],id=p.ids[0]||'greece'
 const nav='<header><strong>Re<span>FIRE</span>ly</strong><small>PRIVATE REVIEW</small></header><nav>'+link('guides','Guides')+link('compare/portugal-vs-spain','Compare')+link('rankings/retirement','Rankings')+link('country-example','Country offer')+link('bundles','Bundles')+'</nav>'
 const hero=p.kind==='offer'?'<p class="note">'+esc(p.intro)+'</p>':'<section><div><small>'+esc(p.tag)+'</small><h1>'+esc(p.title)+'</h1><p>'+esc(p.intro)+'</p></div>'+art(id)+'</section>'
 const grid='<div class="grid">'+p.ids.map(k=>card(k,p)).join('')+'</div>'
 const notes='<p class="note">Positions compare the 15 destinations in the ReFIREly ranking study. Equal ranks are possible. A dash indicates no qualifying rank. Monthly planning figures come from Explore and vary by household and neighbourhood. Budget exercises are illustrations, not income guarantees. '+external('/methodology','Methodology')+'</p>'
 const why=p.kind==='guide'?'<p><strong>How to read this shortlist</strong> · '+esc(axes[p.axis][2])+' These are examples. '+link('rankings/'+Object.keys(pages).filter(k=>k.startsWith('rankings/'))[p.axis].split('/')[1],'See the full category')+'</p>':''
 return nav+hero+why+(p.kind==='index'?'<h2>Start with a question</h2><div class="grid">'+['guides/retiring-abroad-with-an-indian-passport','compare/thailand-vs-malaysia','rankings/affordability'].map((k,i)=>'<article>'+art(['thailand','malaysia','vietnam'][i])+link(k,pages[k].title+' →','tile')+'</article>').join('')+'</div>'+list('guide','Planning guides')+list('pair','Compare destinations')+list('rank','Rank by priority'):p.kind==='bundle'?bundle():p.kind==='offer'?offer():notes+grid+(p.kind==='pair'?compare(p.ids):'')+calc()+list('rank','Explore another priority')+link('guides','All guides and comparisons →'))+'<footer>Review edition · External links open the live website. Bundle prices are proposals only.</footer>'
}
// Browser
const main=document.querySelector('main')
function update(){
 main.innerHTML=draw()
 document.title=pages[current].title+' | ReFIREly'
}
function navigate(){
 if(offline)current=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'guides'
 update()
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate)
main.onchange=e=>{
 const el=e.target
 if(el.id==='currency'){currency=el.value;update();document.querySelector('#currency').focus()}
 if(el.type==='checkbox'){
  if(el.checked&&chosen.size===10){el.checked=false;document.querySelector('#total').textContent='Remove a country before adding another.';return}
  if(el.checked)chosen.add(el.value);else chosen.delete(el.value)
  document.querySelector('#total').innerHTML=totals()
 }
}
main.oninput=e=>{
 if(e.target.type!=='number')return
 const vals=Array.from(main.querySelectorAll('input[type=number]'),el=>el.valueAsNumber)
 main.querySelector('output').textContent=vals.every(v=>Number.isFinite(v)&&v>=0)?'Monthly balance '+(vals[0]-vals[1]-vals[2]-vals[3]).toFixed(2):'Enter four non-negative amounts.'
}
main.onclick=e=>{
 if(e.target.id==='pair'){chosen=new Set(pages[current].ids);if(offline)location.hash='bundles';else{current='bundles';update();window.scrollTo(0,0)}}
 if(e.target.id==='sample'){
  main.querySelector('#viewer').innerHTML='<object data="https://refirely.com/dossiers/portugal/v1.0/preview.pdf" type="application/pdf">Open the sample in a new tab using the link above.</object>'
  main.querySelector('dialog').showModal()
 }
 if(e.target.id==='close')main.querySelector('dialog').close()
}
navigate()
