import { shell, offers, purchase } from './storefront.mjs';
import { memberPage } from "./member.mjs";
import { countriesPage } from './catalogue.mjs';
import { inbox, processDelivery, resend } from './delivery.mjs';
import { libraryPage, inboxPage } from './view.mjs';
import { receive } from './webhook.mjs';
import { testGateway, TestOrders } from './razorpay.mjs';
import { checkout, offer } from './checkout.mjs';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { Store } from "./store.mjs";
import { settings } from './membership.mjs';
import { editions, plans, requireThat } from './ledger.mjs';
import { pdf, preview, privateSections } from './dossier.mjs';
import { page } from './view.mjs';

if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099' ||
    process.env.GCLOUD_PROJECT !== 'demo-refirely') throw Error('Local emulator required');
const host = '127.0.0.1:5186';
const sessions = new Map();
process.umask(0o077);
const test = process.argv[2] === '--razorpay-test';
const config = test && JSON.parse(readFileSync('test-config.json','utf8'));
const gateway = test && testGateway(config);
const webhook = config.RAZORPAY_TEST_WEBHOOK_SECRET;
if (webhook) requireThat(webhook.length >= 16 && webhook !== config.RAZORPAY_TEST_KEY_SECRET);
const webhookKey = webhook && Buffer.from(webhook);
const store = new Store(test ? (process.env.RF_TEST_STATE || '.') + '/razorpay-test.sqlite' : process.env.RF_DEMO_DB || 'orders.sqlite');
const orders = test && new TestOrders(store,gateway);

function deliver() {
  try { processDelivery(store.db); } catch { console.warn('Local email preview queue unavailable'); }
}
setInterval(deliver,5000).unref();
deliver();

function reconcile() {
  orders.sweep(pdf).catch(()=>console.warn('Test reconciliation needs review'));
}
if (test) {
  setInterval(reconcile,15000).unref();
  reconcile();
}

async function login(action, name, password) {
  requireThat(/^[a-z]{3,20}$/.test(name) && password.length >= 8);
  const method = action === 'register' ? 'signUp' : 'signInWithPassword';
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:' + method + '?key=demo', {
    method:'POST', redirect:'error', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email:name+'@example.invalid', password, returnSecureToken:true})
  });
  const {localId} = await response.json();
  requireThat(response.ok && localId, 'Check fictional account or password');
  return {name, uid:localId, expires:Date.now()+3600000};
}

const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  res.setHeader('Content-Type','text/html; charset=utf-8');
  try {
    requireThat(req.headers.host === host);
    if (test && req.method === 'POST' && req.url === '/webhooks/razorpay-test') {
      if (!webhookKey) { res.writeHead(503); return res.end(); }
      if (await receive(req,orders,webhookKey)) setImmediate(reconcile);
      res.writeHead(204);
      return res.end();
    }
    const token = req.headers.cookie?.match(/(?:^|; )rf_demo=([a-f0-9-]+)/)?.[1];
    const session = sessions.get(token);
    if (session && session.expires <= Date.now()) sessions.delete(token);
    const member = sessions.get(token);
    const uid = member?.uid;
    const render = id => pdf(id, member.name);
    if (req.method === 'GET') {
      const account = uid && store.read(uid);
      if (!test && req.url === '/pricing') {
        return res.end(shell(offers(settings(store.db),account?.status()),!!member));
      }
      if (!test && req.url.startsWith('/purchase/')) {
        requireThat(member);
        const order=store.db.prepare(`SELECT o.id,o.plan,o.amount,o.expires,o.fulfilled,t.allowance
          FROM orders o LEFT JOIN order_terms t ON o.id=t.id WHERE o.uid=? AND o.id=?`)
          .get(uid,req.url.slice('/purchase/'.length));
        requireThat(order);
        order.enabled=account.settings[order.plan];
        order.allowance ??= order.plan==='annual'?5:3;
        return res.end(shell(purchase(order,account.status()),true));
      }
      if (req.url === '/checkout' && test && uid) {
        const nonce = randomUUID();
        res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
        res.setHeader('Content-Security-Policy',`default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}' https://checkout.razorpay.com; frame-src https://*.razorpay.com; img-src data: https://*.razorpay.com; connect-src https://*.razorpay.com; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`);
        return res.end(checkout(orders.latest(uid),gateway.id,nonce));
      }
      const content = body=>page(member && {...member,account},preview,[],editions,plans,
        test ? 'Test Mode' : null,body);
      if (req.url === '/countries' || req.url.startsWith('/countries/')) {
        return res.end(content(countriesPage(req.url.split('/')[2], account, !test)));
      }
      if (req.url === '/member' && !test) {
        requireThat(member);
        return res.end(memberPage(account,store.history(uid)));
      }
      if (req.url === '/library' || req.url === '/inbox') {
        if (!member) {
          res.writeHead(303,{Location:'/?signin=library'});
          return res.end();
        }
        deliver();
        if (req.url === '/library') return res.end(content(libraryPage(account.status(),inbox(store.db,uid))));
        return res.end(content(inboxPage(inbox(store.db,uid))));
      }
      if (req.url === '/' || req.url === '/?signin=library') {
        const config = settings(store.db);
        const prices = Object.fromEntries(Object.keys(plans).map(k=>[k,config[k+'Price']]));
        const detail = account?.status().access ? privateSections : [];
        return res.end(page(member && {...member, account, history:store.history(uid)}, preview, detail, editions, prices, test ? (member ? offer(orders.latest(uid)) : 'Sign in for Razorpay Test Mode') : null, null, req.url === '/?signin=library',config));
      }
      const id = req.url.slice('/library/'.length);
      const free = req.url === '/preview';
      const bytes = free ? pdf(null, member?.name) : account?.library.get(id)?.bytes;
      requireThat(free || (req.url.startsWith('/library/') && editions.includes(id) && bytes));
      res.setHeader('Content-Type','application/pdf');
      res.setHeader('Content-Disposition','attachment; filename="'+(free?'portugal-preview':id)+'.pdf"');
      if (!free && !test) res.once('finish',()=>store.db.prepare('INSERT INTO downloads VALUES (?,?,?)').run(uid,id,Date.now()));
      return res.end(bytes);
    }
    requireThat(req.method === 'POST' && req.url === '/' && req.headers.origin === 'http://'+host);
    let data = '';
    for await (const chunk of req) {
      data += chunk;
      requireThat(data.length <= 2048);
    }
    const form = new URLSearchParams(data);
    const action = form.get('action');
    if (action === 'register' || action === 'login') {
      requireThat(!member);
      const user = await login(action, form.get('name') || '', form.get('password') || '');
      if (!test) store.db.prepare("INSERT OR IGNORE INTO accounts VALUES (?, '{}')").run(user.uid);
      const id = randomUUID();
      sessions.set(id,user);
      res.setHeader('Set-Cookie','rf_demo='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600');
    } else {
      requireThat(member);
      if (action === 'resend') {
        resend(store.db,uid,form.get('edition'));
        res.writeHead(303,{Location:'/inbox'});
        return res.end();
      }
      if (test && action !== 'logout') {
        requireThat(['start','verify','sync'].includes(action));
        if (action === 'start') await orders.start(uid,member.name);
        else await orders.finish(uid,form.get('order'),
          action === 'verify' ? Object.fromEntries(form) : null,render);
      } else switch (action) {
        case 'logout':
          sessions.delete(token);
          res.setHeader('Set-Cookie','rf_demo=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
          break;
        case 'claim': store.change(uid,a=>a.claim()); break;
        case 'upgrade': store.change(uid,a=>a.upgrade()); break;
        case 'review':
        case 'complete': {
          const id=action==='review'?store.start(uid,form.get('plan')):form.get('order');
          if(action==='complete') store.confirm(uid,id,render);
          res.writeHead(303,{Location:'/purchase/'+id});
          return res.end();
        }
        case 'buy': store.start(uid, form.get('plan')); break;
        case 'confirm': store.confirm(uid, form.get('order'), render); break;
        case 'redeem': store.change(uid, a=>a.redeem(form.get('edition'), render)); break;
        case 'cancel': store.change(uid, a=>a.cancel()); break;
        case 'advance': store.change(uid, a=>a.advance()); break;
        default: throw Error();
      }
    }
    res.writeHead(303,{Location:!test && member && action!=='logout' && form.get('return')==='member'
      ? '/member'+(action==='buy'?'#orders':action==='redeem'?'#library':'')
      : action === 'login' && form.get('library') === 'yes' ? '/library' : '/'});
    res.end();
  } catch {
    res.writeHead(403);
    res.end('Request could not be confirmed. Check your sign-in and order status before retrying. <a href="/">Return to Portugal</a>');
  }
});
server.listen(5186,'127.0.0.1',()=>console.log('Local demo http://'+host));
