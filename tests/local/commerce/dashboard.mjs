import { configure, settings, updateTerms } from './membership.mjs';
import { resend } from './delivery.mjs';
import { requireThat } from './ledger.mjs';

export function apply(db,f) {
  const action=f.get('action');
  if(action==='terms') return updateTerms(db,f);
  if(action==='exclude' || action==='restore'){
    const row=db.prepare('SELECT uid FROM accounts JOIN eligible_members USING(uid) WHERE accounts.rowid=?').get(f.get('member'));
    requireThat(row);
    db.prepare(action==='exclude'?'INSERT OR IGNORE INTO exclusions VALUES (?)':'DELETE FROM exclusions WHERE uid=?').run(row.uid);
    return;
  }
  if(action==='resend'){
    const row=db.prepare('SELECT uid,edition FROM delivery_queue WHERE id=? AND ready IS NOT NULL').get(f.get('notice'));
    requireThat(row);
    return resend(db,row.uid,row.edition);
  }
  configure(db,action,f.get('value'));
}

const money=n=>(n/100).toFixed(2);
const date=n=>new Date(n).toISOString().slice(0,10);
const time=n=>new Date(n).toISOString().slice(0,16).replace('T',' ');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(action,label,key,value)=>`<form method="post"><input type="hidden" name="${key}" value="${value}"><button name="action" value="${action}">${label}</button></form>`;
const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>${rows.length?'':'<p>No activity yet.</p>'}</div>`;
export function dashboard(store,flash=''){
  const db=store.db, s=settings(db);
  const accounts=db.prepare('SELECT rowid AS n,uid FROM accounts ORDER BY rowid').all();
  const orders=db.prepare('SELECT plan,count(*) AS total,sum(amount) AS gross FROM orders WHERE fulfilled IS NOT NULL GROUP BY plan').all();
  const gross=orders.reduce((sum,r)=>sum+r.gross,0);
  let paid=0;
  const members=accounts.map(({n,uid})=>{
    const a=store.read(uid), m=a.status();
    if(['annual','monthly'].includes(m.plan)) paid++;
    const eligible=db.prepare('SELECT 1 FROM eligible_members WHERE uid=?').get(uid);
    return ['Member '+n,esc(m.plan || 'Free')+(m.upgrading?' → annual':''),m.plan?(m.cancelled?'Ends ':'Renews ')+date(m.end):'—',
      m.credits,m.library.length,m.countryEnd>m.now?date(m.countryEnd):'—',
      a.claimed?'Claimed':eligible?button(a.eligible?'exclude':'restore',a.eligible?'Exclude':'Restore','member',n):'Outside group'];
  });
  const downloads=db.prepare('SELECT accounts.rowid AS n,edition,served FROM downloads JOIN accounts USING(uid) ORDER BY served DESC LIMIT 50').all();
  const notices=db.prepare('SELECT accounts.rowid AS n,id,edition,ready,created,attempts FROM delivery_queue JOIN accounts USING(uid) ORDER BY id DESC LIMIT 50').all();
  const fields=[['monthlyPrice','Monthly · USD'],['annualPrice','Annual · USD'],['portugalPrice','Portugal PDF · USD'],['monthlyCredits','Monthly plan · PDFs/month'],['annualCredits','Annual plan · PDFs/month'],['days','Offer duration · days']];
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ReFIREly | Commercial dashboard</title>
  <style>
  *{box-sizing:border-box}body{background:#f5f4ed;color:#143b36;font:15px/1.55 system-ui;margin:auto;padding:4vw;max-width:1200px}
  header,section{border-radius:18px;padding:clamp(16px,3vw,34px);margin-bottom:18px;background:white}
  header{background:#103c37;color:white}small{letter-spacing:2px;color:#ffdc92}h1,h2,strong{font:normal clamp(29px,4vw,46px) Georgia;margin:10px 0}
  h2{font-size:27px}strong{display:block;font-size:31px}a{color:inherit;margin-right:18px}nav{margin:20px 0}
  .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr))}
  article{background:#edf4ee;padding:16px;border-radius:12px}header article{background:#20514a}
  button,input{font:inherit;border-radius:8px;padding:9px 12px;margin-top:6px}
  button{border:none;color:white;background:#106459;cursor:pointer}button:hover{background:#103c37}
  input{width:100%;border:1px solid #93aaa0}table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
  .scroll{overflow:auto}th,td{padding:10px;border-bottom:1px solid #dde5df}mark{display:block;background:#ffe9b4;padding:12px;margin:10px 0}
  </style><header><small>REFIRELY / OFFLINE DEMO</small><h1>Commercial dashboard</h1>
  <p>Simulated orders only. No real payments or outgoing email.</p>
  <div class="grid">${[['Gross sales · USD','$'+money(gross)],['Completed orders',orders.reduce((n,r)=>n+r.total,0)],['Active paid members',paid],['Demo accounts',accounts.length]].map(([k,v])=>`<article>${k}<strong>${v}</strong></article>`).join('')}</div></header>
  ${flash?'<mark>'+esc(flash)+'</mark>':''}
  <nav><a href="#sales">Sales</a><a href="#plans">Plans & offers</a><a href="#members">Members</a><a href="#delivery">Delivery</a></nav>
  <section id="sales"><h2>Sales by product</h2>Completed checkouts only. Simulated automatic renewals and plan switches are excluded.
  ${table(['Product','Purchases','Gross USD'],orders.map(o=>[esc(o.plan),o.total,money(o.gross)]))}</section>
  <section id="plans"><h2>Sales & promotion controls</h2><p>Pausing blocks new sales and pending confirmations. Existing access and scheduled renewals continue.</p>
  <div class="grid">${[['monthly','Monthly'],['annual','Annual'],['portugal','Portugal PDF'],['promo','Free offer']].map(([k,label])=>`<article>${label} · ${s[k]?'Open':'Paused'}${button(k,(s[k]?'Pause ':'Enable ')+label,'value',s[k]?'off':'on')}</article>`).join('')}</div>
  <p>${s.launched?'The original offer group is fixed. Manage individual exclusions below.':'First activation permanently fixes the offer group to current demo accounts.'} Pausing the offer stops new claims only.</p>
  <h2>Prices & allowances</h2><p>Changes apply to new orders, upgrade requests and claims. Seven sample editions are available.</p>
  <form method="post"><div class="grid">${fields.map(([k,label])=>{
    const price=k.endsWith('Price');
    return `<label>${label}<input required type="number" name="${k}" min="${price?0.01:1}" max="${price?99999.99:k==='days'?365:7}" step="${price?0.01:1}" value="${price?money(s[k]):s[k]}"></label>`;
  }).join('')}</div><button name="action" value="terms">Save terms</button></form></section>
  <section id="members"><h2>Members</h2>Each account uses its own simulated date. Offer exclusions affect future claims only.
  ${table(['Account','Plan','Next event','Credits','PDFs','Portugal until','Offer'],members)}</section>
  <section id="delivery"><h2>Delivery notices</h2>Latest 50 demo inbox notices. Allow one minute between resends.
  ${table(['Account','Edition','Created UTC','Status','Action'],notices.map(r=>['Member '+r.n,esc(r.edition),time(r.created),r.ready?'In demo inbox':r.attempts>=5?'Failed':'Queued',r.ready?button('resend','Resend','notice',r.id):'—']))}
  <h2>Download history</h2>Latest 50 PDF responses served. This cannot confirm that the recipient saved a copy.
  ${table(['Account','Edition','Served UTC'],downloads.map(r=>['Member '+r.n,esc(r.edition),time(r.served)]))}</section></html>`;
}
