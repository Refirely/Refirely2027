import { editions } from './ledger.mjs';

const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date=n=>new Date(n).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const money=n=>'USD '+(n/100).toFixed(2);
const names={monthly:'Monthly',annual:'Annual',portugal:'Portugal PDF',complimentary:'Complimentary'};
const action=(type,label,key,value)=>`<form method="post" action="/">
  <input type="hidden" name="return" value="member">
  ${key?`<input type="hidden" name="${key}" value="${esc(value)}">`:''}
  <button name="action" value="${type}">${label}</button></form>`;

export const style=`
*{box-sizing:border-box}body{background:#f6f4eb;color:#143d38;margin:auto;max-width:1120px;padding:3vw;font:16px/1.55 system-ui}
header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
header b{font: bold 26px Georgia}nav{justify-content:flex-start;gap:10px 24px;margin:18px 0}
a{color:#086558;text-underline-offset:4px}section,article{padding:clamp(18px,3vw,32px);border-radius:20px;background:#fff;margin:14px 0}
section{background:radial-gradient(circle at 95% 0%,#277665,#103d37 65%);color:white}
section a{color:#d0f8df}small{font-size:12px;letter-spacing:1.3px;font-weight:bold}section small{color:#ffe1a3}
h1,h2,h3{font:normal 34px Georgia;margin:10px 0}h1{font-size:clamp(34px,5vw,60px)}h2{font-size:29px}h3{font-size:24px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:12px}
.tile{background:#edf4ef;padding:19px;border-radius:14px}section .tile{background:#ffffff16}
strong{display:block;font-size:22px}button,select{font:inherit;padding:11px 15px;border:0;border-radius:9px;background:#095c50;color:white;cursor:pointer}
button:hover{background:#063e36}button:disabled{opacity:.7;cursor:default}summary{cursor:pointer;color:#08594b;font-weight:600}
.line{padding:14px 0;border-bottom:1px solid #dbe5df}.badge{background:#ffe7b9;color:#573913;border-radius:30px;padding:5px 12px}
progress{accent-color:#e6b565;max-width:100%}p{margin:10px 0 16px}footer{padding:16px 0}details{margin:14px 0}
`;

export function overview(account,history){
  const s=account.status(), c=account.settings, trial=s.plan==='complimentary';
  const paid=Boolean(s.plan && !trial);
  const allowance=paid?(account.subscription.allowance ?? (s.plan==='annual'?5:3)):0;
  const remaining=Math.ceil((s.end-s.now)/86400000);
  const country=s.countryEnd>s.now;
  const pending=o=>!o.fulfilled && o.expires>Date.now();
  const available=k=>c[k] && (k==='portugal'?!country:!paid);
  const buy=k=>history.some(o=>o.plan===k && pending(o))?'<a href="#orders">Review pending order</a>':action('buy','Choose '+names[k],'plan',k);
  const planCard=k=>`<div class="tile"><h3>${names[k]}</h3><strong>${money(c[k+'Price'])}</strong>
    <p>Per ${k==='annual'?'year':'month'} · ${c[k+'Credits']} PDF credits each month</p>
    ${!c[k]?'New sales paused':available(k)?buy(k):s.canUpgrade && k==='annual'?action('upgrade','Switch at renewal'):s.upgrading && k==='annual'?'Switch scheduled':s.plan===k?'Current plan':'For new subscriptions'}</div>`;
  return `<section><small>MY MEMBERSHIP · ${esc(date(s.now).toUpperCase())} · DEMO DATE</small>
    <h1>${names[s.plan] || 'Free Explorer'}</h1>
    <p>${s.plan?'Premium access across 209 destinations.':'Explore basic country information for free.'}
    ${country?'Portugal access until '+date(s.countryEnd)+'.':''}</p>
    <div class="grid"><div class="tile"><small>MY CREDITS</small><strong>${paid?s.credits+' of '+allowance:'No PDF credits'}</strong>
    ${paid?`<progress aria-label="Remaining credits" value="${s.credits}" max="${allowance}"></progress><br>${s.cancelled && s.reset===s.end?'Expire':'Reset'} ${date(s.reset)}`:'Included with paid plans'}</div>
    <div class="tile"><small>MY LIBRARY</small><strong>${s.library.length} saved</strong><a href="#library">View dossiers ↓</a></div>
    <div class="tile"><small>${trial?'COMPLIMENTARY ACCESS':s.upgrading?'ANNUAL STARTS':paid?s.cancelled?'ACCESS ENDS':'RENEWAL':'PREMIUM ACCESS'}</small>
    <strong>${trial?remaining+' days left':paid?date(s.end):'Compare plans'}</strong>
    ${trial?'Ends '+date(s.end)+' · No auto-renewal':'<a href="#plans">View options ↓</a>'}</div></div></section>
    ${s.canClaim?`<article><h2>Your ${c.days}-day invitation</h2><p>Explore all premium sections once for free. No PDF credits or automatic billing.</p>${action('claim','Claim complimentary access')}</article>`:''}
    <article><div class="row"><h2>Country intelligence</h2><span class="badge">${s.plan?'All destinations':country?'Portugal unlocked':'Basic access'}</span></div>
    <p>Visa and residency · Healthcare · Finance and tax</p>
    <a href="/countries/portugal">Explore Portugal</a> · <a href="/countries">All 209 destinations</a>
    ${!s.plan?'<p>Premium sections are locked outside your purchases. <a href="#plans">See access options</a></p>':''}</article>
    <article id="library"><div class="row"><h2>My Library</h2><a href="/library">Delivery options</a></div>
    <p>Saved editions stay available after expiry. Repeat downloads cost no credits.</p>
    ${s.library.map(id=>`<div class="row line">Portugal · Edition ${esc(id.split('-')[1])} · ${account.library.get(id).period==null?'Purchased':'Redeemed'}<a href="/library/${esc(id)}">Download PDF</a></div>`).join('') || 'No saved editions yet.'}
    ${s.credits && s.library.length<editions.length?`<details><summary>Redeem a PDF credit</summary>${editions.filter(id=>!s.library.includes(id)).map(id=>action('redeem','Portugal '+id.split('-')[1]+' · 1 credit','edition',id)).join('')}</details>`:''}</article>
    <article id="plans"><h2>Plans & access</h2>
    <p>Both subscriptions unlock every destination. Unused credits expire each month. Prices shown are for new orders.</p>
    ${trial?'<p>Starting a paid plan ends complimentary access immediately.</p>':''}
    <div class="grid">${planCard('monthly')}${planCard('annual')}
    <div class="tile"><h3>Portugal PDF</h3><strong>${money(c.portugalPrice)}</strong><p>One payment · Edition v1 plus 12 months of online Portugal access</p>
    ${country?'Active until '+date(s.countryEnd):c.portugal?buy('portugal'):'Sales paused'}</div></div>
    ${paid && !s.cancelled?`<details><summary>Manage subscription</summary><p>Cancellation stops renewal${s.upgrading?' and your scheduled switch':''}. Your plan remains active until ${date(s.end)}.</p>${action('cancel','Cancel renewal')}</details>`:''}</article>
    <article id="orders"><h2>My purchases</h2><p>Simulated checkouts only. Automatic renewals and plan switches are excluded.</p>
    ${history.map(o=>`<div class="row line"><div><b>${names[o.plan]}</b> · ${money(o.amount)}<br>Order ${esc(o.id.slice(0,8))} · ${date(o.created)} UTC</div>
    ${o.fulfilled?'Paid · '+date(o.fulfilled)+(o.plan==='portugal' && s.library.includes('portugal-v1')
      ? ' <a href="/library#portugal-v1">View purchased PDF</a>' : ''):!pending(o)?'Expired':available(o.plan)?action('confirm','Confirm demo payment','order',o.id):'Pending · unavailable'}</div>`).join('') || 'No orders yet.'}</article>
    <footer>Offline simulation · No real charges. Order dates use the checkout clock. Membership dates use the demo clock.
    ${s.access?action('advance','Advance to next demo date'):''}</footer>`;
}

export function memberPage(account,history){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>My membership | ReFIREly</title><style>${style}</style>
  <header><b>ReFIREly</b><small>LOCAL DEMO</small>${action('logout','Sign out')}</header>
  <nav><a href="/pricing">Compare prices</a><a href="/">Portugal</a><a href="#library">My Library</a><a href="#plans">Plans</a><a href="#orders">My purchases</a><a href="/inbox">Demo inbox</a></nav>
  ${overview(account,history)}</html>`;
}
