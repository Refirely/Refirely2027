import {subscriptions} from './subscriptions.mjs';
import {library} from './library.mjs';
import {createServer} from 'node:http';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {getStorage} from 'firebase-admin/storage';
import {commerce,hash} from './orders.mjs';
import {testGateway,requireThat} from './processor.mjs';
import {deliver} from './mail.mjs';

const env=process.env;
requireThat(env.MODE==='razorpay-test' && env.TEST_UID && env.PRIVATE_BUCKET && env.EDITION_SHA256 &&
  !env.FIRESTORE_EMULATOR_HOST && !env.FIREBASE_AUTH_EMULATOR_HOST && !env.STORAGE_EMULATOR_HOST &&
  env.RAZORPAY_TEST_WEBHOOK_SECRET && env.RECOVERY_TOKEN?.length>=32);
const app=initializeApp({projectId:'refirely2026'});
const auth=getAuth(app),db=getFirestore(app,'ai-studio-refirelywhereyou-d4069d3a-9327-4f47-b892-ddea95bbd6c0');
const file=getStorage(app).bucket(env.PRIVATE_BUCKET).file('private/dossiers/portugal/v1.pdf');
const gateway=testGateway(env);
const readPrivate=async path=>(await getStorage(app).bucket(env.PRIVATE_BUCKET).file(path).download({validation:'crc32c'}))[0];
const standard=env.STANDARD_MANIFEST_SHA256?await (async()=>{
  const manifest=await readPrivate('private/standard/manifest.json');
  requireThat(hash(manifest)===env.STANDARD_MANIFEST_SHA256);
  return library(db,gateway.scope,JSON.parse(manifest),readPrivate);
})():null;
const terms=subscriptions({db,env,scope:gateway.scope});
const api=commerce({db,gateway,hook:env.RAZORPAY_TEST_WEBHOOK_SECRET,
  edition:{countryId:'portugal',amount:99900,currency:'INR',pages:49,label:'Portugal test edition',digest:env.EDITION_SHA256},
  read:async()=>(await file.download({validation:'crc32c'}))[0]});
async function body(req){
  let size=0;
  const chunks=[];
  for await(const chunk of req){size+=chunk.length;requireThat(size<=262144);chunks.push(chunk);}
  return Buffer.concat(chunks);
}
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  function json(code,data){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
  try{
    const post=req.method==='POST',path=req.url;
    if(post && path==='/webhooks/subscription-test'){
      await terms.charged(req.headers['x-razorpay-signature'],await body(req));
      return json(200,{received:true});
    }
    if(post && path==='/webhooks/razorpay-test'){
      await api.notify(req.headers['x-razorpay-event-id'],req.headers['x-razorpay-signature'],await body(req));
      return json(200,{received:true});
    }
    if(post && path==='/internal/recover'){
      requireThat(req.headers.authorization==='Bearer '+env.RECOVERY_TOKEN);
      await api.recover();
      if(env.TEST_MAIL_ENABLED==='yes'){
        const queue=await db.collection('commerceTestMail').where('status','==','queued').limit(10).get();
        for(const m of queue.docs)if(m.data().uid===env.TEST_UID)
          await deliver({db,auth,ref:db.collection('commerceTestOrders').doc(m.id),env});
      }
      return json(200,{done:true});
    }
    const origin=req.headers.origin;
    if(origin){
      requireThat(origin==='https://refirely.com');
      res.setHeader('Access-Control-Allow-Origin',origin);
      res.setHeader('Vary','Origin');
      res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
      res.setHeader('Access-Control-Allow-Methods','GET, POST');
    }
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
    requireThat(req.headers.authorization?.startsWith('Bearer '));
    const {uid,email_verified}=await auth.verifyIdToken(req.headers.authorization.slice(7),true);
    requireThat(uid===env.TEST_UID && email_verified);
    if(post && standard && env.SUBSCRIPTIONS_TEST_ENABLED==='yes' && path==='/api/comparison'){
      const {ids}=JSON.parse((await body(req)).toString());
      return json(200,await standard.comparison(uid,ids));
    }
    if(post && standard && path==='/api/membership'){
      return json(200,await terms.start(JSON.parse((await body(req)).toString())));
    }
    if(post && path==='/api/membership/cancel'){
      await terms.cancel(JSON.parse((await body(req)).toString()));
      return json(200,{cancelled:true});
    }
    if(req.method==='GET' && path==='/api/dossiers'){
      const account=await api.list(uid);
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
}).listen(Number(env.PORT||8080));
