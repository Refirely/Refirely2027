import { escapeText } from './catalogue.mjs';
const date = n => new Date(n).toISOString().slice(0,10);
const form = (action,label,key,value) => `<form method="post" action="/">
  ${key ? `<input type="hidden" name="${key}" value="${value}">` : ''}
  <button name="action" value="${action}">${label}</button></form>`;

export function page(member, preview, detail, editions, plans, testOffer, content=null, libraryLogin=false, settings=member?.account.settings) {
  const s = member?.account.status();
  const offers = Object.entries(plans).filter(([k]) => k === 'portugal' ?
    (settings?.portugal ?? true) && !(s?.countryEnd > s?.now) : (!s?.plan || s.plan==='complimentary') && (!settings || settings[k]));
  const labels = {portugal:'Portugal v1 + 12 months online', monthly:`Monthly · ${settings?.monthlyCredits ?? 3} PDFs per month`, annual:`Annual · ${settings?.annualCredits ?? 5} PDFs per month`};
  return `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Portugal | ReFIREly demo</title>
  <style>
  *{box-sizing:border-box}body{margin:auto;background:#f7f6ef;color:#133e35;font:16px/1.55 system-ui;max-width:1060px;padding:24px}
  header,.row{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
  section,article{padding:22px;border-radius:16px;background:white;margin:14px 0}
  section{background:#103831;color:#fff;padding:32px}section a{color:#bcf2d2}
  h1,h2{font:normal 32px Georgia;margin:8px 0}h1{font-size:clamp(42px,8vw,86px)}
  small{font-weight:bold;letter-spacing:1px}a{color:#086455}
  .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr))}
  input,button{font:inherit;padding:10px;border:1px solid #bacbc3;border-radius:9px;max-width:100%;margin:4px 0}
  button{background:#145a48;color:white;cursor:pointer;border:0;padding:11px 15px}
  button:hover{background:#083b30}aside{border-left:4px solid #cf914e;padding-left:16px;margin:24px 0}
  body:has(.primary){background:#f6f8fc;color:#14213c;overflow-wrap:anywhere}
  body:has(.primary) section,.primary{background:linear-gradient(115deg,#007f78,#3536ad,#101933);color:white}
  body:has(.primary) article{border:1px solid #dce4f1;box-shadow:0 6px 20px #182c5308}
  body:has(.primary) h1,body:has(.primary) h2{font:750 clamp(24px,4vw,36px)/1.2 system-ui}
  .primary{display:inline-block;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700}
  @media(max-width:500px){body:has(.primary){padding:14px}}
  </style>
  <header><b>ReFIREly / Country intelligence</b><small>${testOffer ? 'RAZORPAY TEST MODE' : 'LOCAL DEMO'} · NO CHARGES</small>
  ${member ? member.name+form('logout','Sign out') : ''}</header>
  <nav class="row">${!testOffer?'<a href="/pricing">Prices</a>':''}${member && !testOffer?'<a href="/member">My membership</a>':''}<a href="/">Portugal</a><a href="/countries">Explore 209 destinations</a>
  <a href="/library">${member ? "My Library" : "Member sign-in"}</a>${member?'<a href="/inbox">Demo inbox</a>':''}</nav>
  ${content ?? `<section><small>EUROPE &nbsp; / &nbsp; ATLANTIC COAST</small><h1>Portugal</h1>
  <p>${preview[0][1]}</p><a href="/preview">Download free 5-page preview</a></section>
  ${member ? `<aside>Demo date ${date(s.now)} · ${s.plan==='complimentary' ? 'Complimentary online access until '+date(s.end)+' · No automatic billing. Starting a paid plan ends the offer.' : s.plan ? 'Premium '+s.plan+' · '+s.credits+' credits remaining · '+(s.cancelled?'Ends ':'Renews ')+date(s.end)+' · Credit boundary '+date(s.reset) : 'Free Explorer'}
  ${s.countryEnd>s.now ? '<br>Portugal access until '+date(s.countryEnd) : ''}
  ${!testOffer && s.canClaim ? form('claim',`Claim ${settings.days} days online · no PDF credits`) : ''}
  ${!testOffer && s.canUpgrade ? form('upgrade',`Switch to annual at renewal · USD ${plans.annual/100} simulated`) : ''}
  ${s.upgrading ? '<p>Annual starts '+date(s.end)+'. Cancel renewal to stop the switch.</p>' : ''}
  ${s.plan && !s.cancelled ? form('cancel','Cancel renewal') : ''}
  ${s.access && !testOffer ? form('advance','Simulate next billing or expiry date') : ''}</aside>` :
  `<article><b>Use a fictional account only</b>
  <form method="post" action="/">${libraryLogin?'<p>Sign in to open My Library.</p><input type="hidden" name="library" value="yes">':''}<input required name="name" aria-label="Alias" placeholder="Alias (3–20 lowercase letters)" pattern="[a-z]{3,20}">
  <input required type="password" name="password" aria-label="Test password" minlength="8" placeholder="Test password (8+ characters)">
  <button name="action" value="register">Create demo account</button>
  <button name="action" value="login">Sign in</button></form></article>`}
  <div class="grid">${(detail.length ? detail : [
    ['Residency','Preview · Plan your documents before moving.'],
    ['Healthcare','Preview · Check for coverage gaps.'],
    ['Tax','Preview · Organise cross-border income records.']
  ]).map(([title,body,task])=>`<article><small>${task?'UNLOCKED':'PREMIUM'}</small><h2>${title}</h2><p>${body}</p>${task||'Unlock with Portugal or Premium.'}</article>`).join('')}</div>
  ${testOffer || (offers.length ? '<h2>Explore access</h2><div class="grid">'+offers.map(([k,price])=>
    `<article>${labels[k]}<p>USD ${(price/100).toFixed(2)} · illustrative</p>${member?form('buy','Simulate '+k,'plan',k):'Sign in to simulate'}</article>`).join('')+'</div>':'')}
  ${member && !testOffer ? `<article><h2>Test orders</h2>
  ${member.history.map(o=>`<p>${o.plan} · ${o.currency} ${(o.amount/100).toFixed(2)} · ${o.id.slice(0,8)}</p>
  ${o.fulfilled ? 'Completed' : o.expires <= Date.now() ? 'Expired' :
    form('confirm','Confirm simulated '+o.plan+' payment','order',o.id)}`).join('') || 'No orders yet.'}
  </article>`:''}
  ${member ? `<article><h2>My Library</h2>Repeat downloads use no credits. The versions below are test editions.
  ${editions.map(id=>s.library.includes(id)?`<p><a href="/library/${id}">Download ${id}</a></p>`:
    s.credits ? form('redeem','Redeem '+id+' · 1 credit','edition',id):'').join('')}
  ${!s.library.length?' <p>No editions saved yet.</p>':''}</article>`:''}
  `} </html>`;
}

export function libraryPage(s,rows=[]) {
  function status(id) {
    const row=rows.find(r=>r.edition===id);
    if (row?.ready) return 'Delivery notice ready in your demo inbox.';
    if (row?.attempts>=5) return 'Email preview failed. Download now or request another notice.';
    return 'Preparing your notice. Your PDF is already available.';
  }
  return `<section><small>YOUR SAVED EDITIONS</small><h1>My Library</h1>
  <p>Download again without using a credit.</p></section>
  ${s.library.length ? s.library.map(id=>`<article id="${id}"><small>PORTUGAL · ${id.split('-')[1]}</small>
  <h2>Retirement dossier</h2><strong>PDF ready</strong> · ${status(id)}
  <p>${s.countryEnd>s.now ? 'Country access until '+date(s.countryEnd) : s.plan ? 'Online access through Premium' : 'Saved PDF only'}</p>
  <p><a class="primary" href="/library/${id}">Download ${id}</a></p>
  ${form('resend','Resend to demo inbox','edition',id)}</article>`).join('') : '<article>No saved editions yet.</article>'}
  <p>One reminder per edition per minute. Messages stay in this demo.</p>`;
}

export function inboxPage(rows) {
  return `<h2>Demo inbox</h2><p>Local previews only. No email was sent.</p>${rows.length ? rows.map(row=>{
    if (!row.ready) return row.attempts>=5 ? '<article>Preview needs review. Your file remains in My Library.</article>' :
      '<article>Preparing your message…</article>';
    const m=JSON.parse(row.message);
    return `<article><small>FROM · ${escapeText(m.sender)}</small>
    <h2>${escapeText(m.subject)}</h2><p>${escapeText(m.body)}</p>
    <a class="primary" href="/library">Open My Library</a><p>Questions? Reply to hola@refirely.com.</p></article>`;
  }).join('') : '<article>No messages yet.</article>'}`;
}
