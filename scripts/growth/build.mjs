import {guides,priorities} from '../../src/data/shortlist.ts'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8'), data=f=>JSON.parse(read('src/data/'+f+'.json'))
const ranks=data('destinationRanks'), life=data('life'), routes=data('routeReview'), other=data('fiveEditions')
const names=Object.fromEntries(Object.entries({...ranks,...other}).map(([k,v])=>[k,v.name]))
const axes=priorities
assert.equal(axes.length,12)
const root=process.argv[2]||'growth-review'
const save=(file,s)=>{let dest=path.join(root,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,s)}
const slug=s=>s.toLowerCase().replace(/₹/g,'inr-').replace(/\$/g,'usd-').replaceAll(',','').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const pages={}
function add(url,title,tag,intro,ids,axis,kind='guide'){
 assert(!pages[url]&&ids.every(id=>names[id]),url)
 pages[url]={title,tag,intro,ids,axis,kind}
}
for(const line of read('scripts/growth/topics.txt').trim().split('\n')){
 const [title,n,ids,intro]=line.split('|')
 add('guides/'+slug(title),title,axes[n][0],intro,ids.split(' '),+n)
}
const pairs='portugal-spain thailand-malaysia indonesia-vietnam mexico-costa_rica portugal-greece spain-italy italy-france spain-france portugal-italy spain-greece thailand-vietnam thailand-indonesia thailand-philippines malaysia-indonesia malaysia-vietnam philippines-vietnam mexico-panama panama-costa_rica colombia-ecuador mexico-colombia ecuador-panama colombia-costa_rica portugal-thailand spain-thailand portugal-malaysia portugal-mexico france-portugal greece-italy indonesia-philippines malaysia-philippines'
for(const pair of pairs.split(' ')){
 const ids=pair.replaceAll('_',' ').split('-').map(s=>s.replaceAll(' ','-'))
 const [a,b]=ids, diff=Math.abs(life[a].budget-life[b].budget)
 const lower=life[a].budget<life[b].budget?a:b
 const focus=diff?names[lower]+' has the lower planning estimate by US$'+diff+' a month. Compare annual leases and insurance quotes before treating the US$'+(12*diff).toLocaleString('en-US')+' annual difference as savings.':'The monthly estimates are level. Compare the cost of private cover and deposits before choosing a base.'
 add('compare/'+ids.join('-vs-'),names[a]+' vs '+names[b],'Side by side',focus+' Start with the right to stay in '+names[a]+' and '+names[b]+'.',ids,0,'pair')
}
axes.forEach(([title,q,desc],i)=>add('rankings/'+slug(title),title+' rankings',q,desc,Object.keys(ranks).filter(k=>ranks[k].places[i]>0).sort((a,b)=>ranks[a].places[i]-ranks[b].places[i]),i,'rank'))
add('guides','Where could you feel at home?','Destination guides','Explore the practical choices behind a move. Start with the decision that matters most to you.',['portugal','thailand','spain'],0,'index')
add('bundles','Build your own collection','Pricing preview','Choose 3, 5 or 10 destinations. Each selection includes the Master guide for that country. No payment or reservation will be made.',[],0,'bundle')
add('country-example','Portugal','Country page · purchase module','Proposed placement after the country introduction and before the detailed chapters.',['portugal'],0,'offer')
assert.equal(Object.keys(pages).length,75)
const imgs={}
for(const id in names){
 const file='src/assets/dossier-covers/'+id+'.webp',bytes=fs.readFileSync(file)
 save('art/'+id+'.webp',bytes)
 imgs[id]='data:image/webp;base64,'+bytes.toString('base64')
}
const model={names,pages,axes,places:Object.fromEntries(Object.entries(ranks).map(([k,v])=>[k,{...life[k],guide:guides[k],city:v.city,route:v.route,pos:v.places,source:routes[k].url,note:routes[k].note}])),india:other.india.residence}
const css=read('scripts/growth/style.css'),js=read('scripts/growth/app.js')
const json=d=>JSON.stringify(d).replaceAll('<','\\u003c')
const render=new Function('model','current','images','offline',js.split('// Browser')[0]+';return draw()')
const html=(url,offline)=>{const p=pages[url],canonical='https://refirely.com/'+url
return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${p.title} | ReFIREly</title><meta name="description" content="${p.intro.slice(0,160)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${p.title}"><meta property="og:type" content="article"><meta property="og:url" content="${canonical}"><style>${css}</style><body><main>${render(model,url,{},offline)}</main><script>const model=${json(model)},images=${json(offline?imgs:{})},offline=${offline};let current=${json(url)};\n${js}</script></body></html>`}
for(const url in pages)save(url+'.html',html(url,false))
save('Review.html',html('guides',true))
console.log(Object.keys(pages).length,'review pages')
