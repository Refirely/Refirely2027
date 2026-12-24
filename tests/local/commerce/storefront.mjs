import { style } from './member.mjs';
import { requireThat } from './ledger.mjs';

const usd=n=>'USD '+(n/100).toFixed(2);
const titles={portugal:'Portugal dossier',monthly:'Monthly',annual:'Annual'};
const term={portugal:'one payment',monthly:'per month',annual:'per year'};
const post=(key,value,label)=>`<form action="/" method="post"><input type="hidden" name="${key}" value="${value}"><button name="action" value="${key==='plan'?'review':'complete'}">${label}</button></form>`;

export function comparison(c){
  const total=c.monthlyPrice*12, difference=total-c.annualPrice;
  if(!c.monthly || !c.annual) return '';
  const percent=Math.floor(100*difference/total);
  return `<p>12 monthly payments total ${usd(total)}. ${difference>0?
    'Save '+usd(difference)+(percent>0?' ('+percent+'%)':'')+' with annual billing.':
    difference===0?'Both options cost the same over a year.':'Annual billing costs '+usd(-difference)+' more over a year.'}</p>`;
}

export function shell(body,signed){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Plans & dossiers | ReFIREly</title><style>${style}
  .offers article{display:flex;flex-direction:column;margin:0;padding:24px}
  .offers p{flex:1}.offers button{width:100%}.annual{border:2px solid #247566}
  .invite{background:#ffeac2}details{border-top:1px solid #dbe5df;padding-top:15px}
  </style><header><b>ReFIREly</b><small>OFFLINE DEMO · NO CHARGES</small></header>
  <nav><a href="/countries">Explore countries</a><a href="/pricing">Prices</a>
  ${signed?'<a href="/member">My membership</a>':'<a href="/">Sign in</a>'}</nav>
  ${body}</html>`;
}

export function offers(c,s){
  const card=k=>{
    const pdf=k==='portugal';
    const active=pdf?s?.countryEnd>s?.now:['monthly','annual'].includes(s?.plan);
    const next=active?'<a href="/member">Manage access</a>':!c[k]?'Sales paused':
      !s?'<a href="/">Sign in to choose</a>':post('plan',k,'Review '+titles[k]);
    return `<article class="${k}"><small>${pdf?'ONE DESTINATION':'209 DESTINATIONS'}</small>
    <h2>${titles[k]}</h2><strong>${usd(c[k+'Price'])}</strong>${term[k]}
    <p>${pdf?'Keep the Portugal v1 PDF and explore Portugal online for 12 months.':
      'Read all premium sections and choose '+c[k+'Credits']+' PDFs each month.'}</p>${next}</article>`;
  };
  return `<section><small>RETIREMENT & RELOCATION</small><h1>Where will you retire?</h1>
  <p>Explore country basics for free. Choose a dossier for one destination or compare all 209 with a membership.</p>
  <a href="/preview">Preview five Portugal pages ↓</a></section>
  ${s?.canClaim?`<article class="invite"><b>Your ${c.days}-day invitation</b><p>Explore premium sections free once. No PDF credits or automatic billing.</p><a href="/member">Claim in My membership</a></article>`:''}
  <div class="grid offers">${['portugal','monthly','annual'].map(card).join('')}</div>
  ${comparison(c)}
  <article><h2>Inside a country dossier</h2>
  <p>Check residency requirements, compare healthcare options and research how retirement income may be taxed.</p>
  <a href="/countries/portugal">Explore Portugal</a> · <a href="#faq">How access works</a></article>
  <article id="faq"><h2>Before you choose</h2>
  <details><summary>Which PDFs can I choose?</summary>Only seven sample Portugal editions are in this pilot. Online membership spans 209 destinations.</details>
  <details><summary>Where is my PDF?</summary>Open My Library after payment or redemption. The demo inbox contains a link. No email is sent.</details>
  <details><summary>What happens to unused credits?</summary>Credits reset each month, including on annual plans. Unused credits expire. Repeat downloads use no credits.</details>
  <details><summary>Can I cancel?</summary>Cancel renewal in My membership. Access continues through the paid term. Saved PDFs remain available.</details>
  <details><summary>Can I switch to annual billing?</summary>Active monthly members can schedule a switch in My membership when annual sales are open.</details>
  </article>`;
}

export function purchase(o,s){
  requireThat(o && Object.hasOwn(titles,o.plan) && /^[a-f0-9-]+$/.test(o.id));
  const pdf=o.plan==='portugal';
  const blocked=!o.enabled || o.expires<=Date.now() || (pdf?s.countryEnd>s.now:['monthly','annual'].includes(s.plan));
  const heading=o.fulfilled?'Demo payment confirmed':blocked?'Order unavailable':'Review your order';
  return `<section><small>ORDER ${o.id.slice(0,8)}</small><h1>${heading}</h1>
    <p>${titles[o.plan]} · ${usd(o.amount)} · ${term[o.plan]}</p></section>
    <article>${o.fulfilled?(pdf?'<h2>Portugal dossier</h2><a href="/library">Open My Library</a>':
      '<h2>Membership purchase recorded</h2><a href="/member">View current access and credits</a>'):
    blocked?'This order expired or is no longer available.':
    `<p>${pdf?'Portugal v1 PDF and 12 months of Portugal access.':
      o.allowance+' PDF credits per month. Simulated renewal continues until cancelled.'}</p>
    ${!pdf && s.plan==='complimentary'?'<p>This ends your complimentary access immediately.</p>':''}
    ${post('order',o.id,'Confirm simulated purchase')}`}
    <p><a href="/pricing">Back to prices</a></p></article>`;
}
