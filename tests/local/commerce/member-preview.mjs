// Standalone illustration built from disposable state. No session or real account data.
import { Store } from './store.mjs';
import { configure } from './membership.mjs';
import { overview, style } from './member.mjs';
const store=new Store(':memory:');
const file=()=>Buffer.from('sample');
const views=['Monthly','Annual','Free','Complimentary','PDF buyer'];
for(const id of views) store.change(id,()=>{});
configure(store.db,'promo','on');
const panels=views.map((id,i)=>{
  const buy=k=>store.confirm(id,store.start(id,k),file);
  if(i<2){
    buy(id.toLowerCase());
    store.change(id,a=>a.redeem('portugal-v2',file));
  }
  if(i===0 || i===4) buy('portugal');
  if(i===3) store.change(id,a=>a.claim());
  const rows=store.history(id).map((r,n)=>({...r,id:'DEMO-00'+(n+1),created:Date.UTC(2028,0,31),fulfilled:Date.UTC(2028,0,31)}));
  const html=overview(store.read(id),rows)
    .replaceAll(/<form[^>]*>[\s\S]*?<button[^>]*>(.*?)<\/button><\/form>/g,'<button disabled>$1</button>')
    .replaceAll(/<a href="\/[^"]*">([^<]*)<\/a>/g,'<span>$1</span>')
    .replaceAll('id="','id="'+i+'-').replaceAll('href="#','href="#'+i+'-');
  return `<main ${i?'hidden':''}>${html}</main>`;
});
console.log(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ReFIREly | Member preview</title><style>${style}</style>
<header><b>ReFIREly</b><label>View as <select onchange="document.querySelectorAll('main').forEach((m,i)=>m.hidden=i!==this.selectedIndex)">
${views.map(v=>'<option>'+v+'</option>').join('')}</select></label></header>
<p>Fictional accounts · Select a membership above to compare views. Purchases and downloads are disabled.</p>
${panels.join('')}</html>`);
store.db.close();
