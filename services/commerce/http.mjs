import {operations} from './operations.mjs';
import {createServer} from 'node:http';
import {deliver} from './mail.mjs';
import {requireThat} from './processor.mjs';
import {hash} from './orders.mjs';
async function body(req){
  let size=0;
  const chunks=[];
  for await(const chunk of req){size+=chunk.length;requireThat(size<=262144);chunks.push(chunk);}
  return Buffer.concat(chunks);
}
export function service({pilot,db,env,auth,gateway,terms,api,standard,notes,mailTransport}){
return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  function json(code,data){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
  try{
    const post=req.method==='POST',path=req.url;
    if(pilot && req.method==='GET' && ['/pilot','/pilot.js'].includes(path)){
      res.setHeader('X-Frame-Options','DENY');
      res.setHeader('X-Robots-Tag','noindex');
      if(path==='/pilot.js'){res.setHeader('Content-Type','application/javascript');return res.end(pilot);}
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>ReFIREly | Portugal test</title><style>body{font:16px/1.5 system-ui;color:#123348;background:#f3f8f8;margin:6vh auto;padding:20px;max-width:850px}button{cursor:pointer;background:#105954;color:white;border:0;padding:12px 18px;border-radius:8px;margin:5px}button:disabled{opacity:.55}svg{width:20px;height:20px;vertical-align:middle}pre{white-space:pre-wrap}</style>
        <h1>ReFIREly · Portugal</h1><p>Private test · 41-page review edition · No real charges</p><main id="root"></main><script src="/pilot.js"></script>`);
    }
    if(post && env.SUBSCRIPTIONS_TEST_ENABLED==='yes' && path==='/webhooks/subscription-test'){
      await terms.charged(req.headers['x-razorpay-signature'],await body(req));
      return json(200,{received:true});
    }
    if(post && path==='/webhooks/razorpay-test'){
      const raw=await body(req);
      await api.notify(req.headers['x-razorpay-event-id'],req.headers['x-razorpay-signature'],raw);
      const {event}=JSON.parse(raw);
      if(['payment.captured','payment.failed','refund.processed','payment.refunded','order.paid'].includes(event))
        console.info(JSON.stringify({message:'Verified Razorpay test notification',event}));
      return json(200,{received:true});
    }
    if(post && path==='/internal/recover'){
      requireThat(req.headers.authorization==='Bearer '+env.RECOVERY_TOKEN);
      await api.recover(env.TEST_UID);
      if(env.TEST_MAIL_ENABLED==='yes'){
        const id=hash(JSON.stringify([gateway.scope,env.TEST_UID,env.EDITION_SHA256]));
        await deliver({db,auth,transport:mailTransport,ref:db.collection('commerceTestOrders').doc(id),env});
      }
      return json(200,{done:true});
    }
    const origin=req.headers.origin;
    if(origin){
      requireThat(origin==='https://refirely.com'||(pilot && origin==='https://commerce-test-api-795180907285.asia-south1.run.app'));
      res.setHeader('Access-Control-Allow-Origin',origin);
      res.setHeader('Vary','Origin');
      res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
      res.setHeader('Access-Control-Allow-Methods','GET, POST');
    }
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
    requireThat(req.headers.authorization?.startsWith('Bearer '));
    const identity=await auth.verifyIdToken(req.headers.authorization.slice(7),true);
    const {uid,email_verified}=identity;
    if(path==='/api/operations' && (post || req.method==='GET')){
      if(post)requireThat((await body(req)).toString()==='recover');
      return json(200,await operations(db,env,gateway.scope,identity,post?'recover':'status'));
    }
    requireThat(uid===env.TEST_UID && email_verified);
    const section=path.match(/^\/api\/research\/([a-z0-9-]+)\/(visa|healthcare|finances)$/);
    if(notes && section && req.method==='GET')return json(200,await notes(uid,section[1],section[2]));
    if(post && standard && env.SUBSCRIPTIONS_TEST_ENABLED==='yes' && path==='/api/comparison'){
      const {ids}=JSON.parse((await body(req)).toString());
      return json(200,await standard.comparison(uid,ids));
    }
    if(post && standard && path==='/api/membership'){
      return json(200,await terms.start(JSON.parse((await body(req)).toString())));
    }
    if(pilot && req.method==='GET' && ['/pilot','/pilot.js'].includes(path)){
      res.setHeader('X-Frame-Options','DENY');
      res.setHeader('X-Robots-Tag','noindex');
      if(path==='/pilot.js'){res.setHeader('Content-Type','application/javascript');return res.end(pilot);}
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>ReFIREly | Portugal test</title><style>body{font:16px/1.5 system-ui;color:#123348;background:#f3f8f8;margin:6vh auto;padding:20px;max-width:850px}button{cursor:pointer;background:#105954;color:white;border:0;padding:12px 18px;border-radius:8px;margin:5px}button:disabled{opacity:.55}svg{width:20px;height:20px;vertical-align:middle}pre{white-space:pre-wrap}</style>
        <h1>ReFIREly · Portugal</h1><p>Private test · 41-page review edition · No real charges</p><main id="root"></main><script src="/pilot.js"></script>`);
    }
    if(post && env.SUBSCRIPTIONS_TEST_ENABLED==='yes' && path==='/api/membership/cancel'){
      await terms.cancel(JSON.parse((await body(req)).toString()));
      return json(200,{cancelled:true});
    }
    if(req.method==='GET' && path==='/api/dossiers'){
      const account=await api.list(uid);
      account.research=!!notes;
      if(standard){
        const {orders,plan,credits,end,cancelled}=await standard.list(uid);
        account.orders.push(...orders);
        Object.assign(account,{plan,credits,end,cancelled,plans:env.SUBSCRIPTIONS_TEST_ENABLED==='yes'});
      }
      return json(200,account);
    }
    const redemption=path.match(/^\/api\/dossiers\/redeem\/([a-z0-9-]+)$/);
    if(post && standard && redemption)return json(200,{id:await standard.redeem(uid,redemption[1])});
    if(post && path==='/api/dossiers/orders'){
      requireThat(env.TEST_CHECKOUT_ENABLED==='yes' && !(await body(req)).length);
      return json(200,await api.start(uid));
    }
    const match=path.match(/^\/api\/dossiers\/([0-9a-f-]{36}|[a-f0-9]{64})\/(verify|pdf)$/);
    requireThat(match);
    if(post && match[2]==='verify'){
      const state=await api.confirm(uid,match[1],JSON.parse((await body(req)).toString()));
      return json(200,{status:state});
    }
    requireThat(req.method==='GET' && match[2]==='pdf');
    const credit=match[1].length===64;
    const bytes=credit?await standard.download(uid,match[1]):await api.download(uid,match[1]);
    res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':credit?'attachment; filename="ReFIREly-Standard.pdf"':'attachment; filename="ReFIREly-Portugal.pdf"'});
    res.end(bytes);
  }catch{json(403,{error:'Check your library before retrying.'});}
});
}
