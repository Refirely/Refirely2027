import { offers, purchase, shell } from './storefront.mjs';
import { Store } from './store.mjs';
import { settings } from './membership.mjs';
import { pdf } from './dossier.mjs';

const store=new Store(':memory:');
const c=settings(store.db);
const s={canClaim:true,now:Date.now(),countryEnd:0};
const download=(edition,label)=>`<a download="Portugal-${edition||'preview'}.pdf" href="data:application/pdf;base64,${Buffer.from(pdf(edition,'aster')).toString('base64')}">${label}</a>`;
const link=(id,label)=>`<button onclick="show('${id}')">${label}</button>`;
let panels='<main id="prices">'+offers(c,s)
  .replace(/<form[^>]*>.*?name="plan" value="(\w+)".*?>(Review [^<]+)<\/button><\/form>/g,(_,k,label)=>link(k,label))
  .replace('<a href="/preview">Preview five Portugal pages ↓</a>',download(null,'Preview five Portugal pages ↓'))
  .replace('<a href="/member">Claim in My membership</a>',link('trial','Preview invitation'))
  .replace('<a href="/countries/portugal">Explore Portugal</a> · ','')+'</main>';
panels+='<main id="trial" hidden><section><h1>90 days of online access</h1>Eligible accounts can claim once. No automatic renewal.</section></main>';
for(const [i,plan] of ['portugal','monthly','annual'].entries()){
  const order={id:'de00000'+i,enabled:true,plan,amount:c[plan+'Price'],allowance:c[plan+'Credits'],expires:Infinity};
  const review=purchase(order,s).replace(/<form.*?<\/form>/,link(plan+'-done','Confirm simulated purchase'));
  const done=purchase({...order,fulfilled:true},s)
    .replace('<a href="/library">Open My Library</a>',download('portugal-v1','Download sample dossier ↓'))
    .replace('<a href="/member">View current access and credits</a>',order.allowance+' monthly PDF credits · Sample account');
  panels+=`<main hidden id="${plan}">${review}</main><main hidden id="${plan}-done">${done}</main>`;
}
store.db.close();
console.log(shell(panels,true)
  .replace(/<nav>.*?<\/nav>/s,'<nav>'+link('prices','Compare plans')+' Fictional account · Sample files · No information is saved</nav>')
  .replaceAll('<a href="/pricing">Back to prices</a>',link('prices','Back to prices'))
  .replace('</html>',`<script>function show(id){document.querySelectorAll('main').forEach(m=>m.hidden=m.id!==id);scrollTo(0,0)}</script></html>`));
