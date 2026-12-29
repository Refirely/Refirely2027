import {pricing,loadBook,applyBook,pin} from './price-desk.mjs';
import {stagePdf} from './stage-pdf.mjs';
import {serveMedia} from './sample-media.mjs';
import {prepareBundle,openBundle,project,claim} from './bundles.mjs'
import {settings,selectDiscount,manageCampaigns} from "./campaigns.mjs";
import {report,bounds} from "./reporting.mjs";
import {message} from './transactional.mjs';
import {runRecovery,deliverOnce,recoveryNeeded} from './recovery.mjs';
import {adminState,change,publicRelease,readFile,country} from './releases.mjs';
import {eligible,start,blocksSale,master,portugalOrder,blocked,reservation} from "./launch.mjs";
import {store,countryApi} from "./countries.mjs";
let publishedCache;
import {edition} from "./live-catalog.mjs";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { getAuth } from "firebase-admin/auth";
import { signed, reconcile, transition, price, total } from "./live-orders.mjs";
import assert from "node:assert/strict";
const env = process.env,
  app = initializeApp({ projectId: "refirely2026" });
const db = getFirestore(app, "commerce-live"),
  orders = db.collection("orders");
const { apiKey } = JSON.parse(readFileSync("pilot-config.json"));
const sender = "hola@refirely.com";
const requireThat = assert;
async function sendRaw(env, transport, raw, beforeSend) {
  const opts = {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  };
  const token = await transport("https://oauth2.googleapis.com/token", {
    ...opts,
    body: new URLSearchParams({
      client_id: env.GMAIL_CLIENT_ID,
      client_secret: env.GMAIL_CLIENT_SECRET,
      refresh_token: env.GMAIL_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  requireThat(token.ok);
  const { access_token } = await token.json();
  requireThat(access_token);
  await beforeSend();
  const reply = await transport(
    "https://gmail.googleapis.com/gmail/v1/users/" + sender + "/messages/send",
    {
      ...opts,
      headers: {
        Authorization: "Bearer " + access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    },
  );
  if(!reply.ok)throw Object.assign(new Error('Gmail rejected'),{rejected:[401,403,429].includes(reply.status)});
  const result = await reply.json();
  return result.id;
}
async function session(token) {
  const id = await getAuth(app).verifyIdToken(token);
  assert(id.email_verified);
  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + apiKey,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    },
  );
  assert(response.ok);
  const [user] = (await response.json()).users;
  assert(
    user.localId === id.uid &&
      user.emailVerified &&
      !user.disabled &&
      user.email === id.email &&
      id.auth_time >= Number(user.validSince || 0),
  );
  return id;
}
async function api(path, data) {
  assert(env.KEY_ID.startsWith("rzp_live_"));
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    redirect: "error",
    signal: AbortSignal.timeout(6000),
    method: data ? "POST" : "GET",
    body: data ? JSON.stringify(data) : undefined,
    headers: {
      "Content-Type": "application/json",
      Authorization:
        "Basic " +
        Buffer.from(env.KEY_ID + ":" + env.KEY_SECRET).toString("base64"),
    },
  });
  assert(response.ok);
  return response.json();
}
function itemFor(row){
 return edition(row.editionId,false,row.product?{[row.editionId]:row.product}:undefined);
}
async function pdf(row) {
  const item=itemFor(row);
  const [data]=await getStorage(app).bucket("refirely2026-private-dossiers").file(item.object).download();
  assert(createHash("sha256").update(data).digest("hex")===item.sha256);
  return data;
}
if(env.K_SERVICE && env.K_REVISION) await pdf({editionId:master});
async function notify(ref, event) {
  const row = (await ref.get()).data();
  const refund = row.state === "Refunded" && ["refund.processed","payment.refunded"].includes(event);
  const field = refund ? "refundMail" : "mail";
  const state = refund ? "Refunded" : "Ready";
  if (row.state !== state || (row[field] ?? "waiting") !== "waiting") return;
  assert(/^[\w.+-]+@[\w.-]+$/.test(row.email));
  if (!refund) for(const part of row.bundle??[row])await pdf(part);
  const item=row.bundle?{version:'v1.0',pages:row.bundle.reduce((n,x)=>n+itemFor(x).pages,0)}:itemFor(row);
  const {raw}=message({kind:refund?"refund":"purchase",to:row.email,bundle:row.bundle?.map(x=>x.product?.name??'Portugal'),country:row.product?.name,charge:total(row),order:ref.id,version:item.version,pages:item.pages});
  await deliverOnce({db,ref,row,field,state,send:before=>sendRaw(env,fetch,raw,before)});
}
async function webhook(req, reply) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 262144) return reply(413);
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks);
  if (!signed(raw, req.headers["x-razorpay-signature"], env.WEBHOOK_SECRET))
    return reply(403);
  const { event, payload } = JSON.parse(raw);
  if (
    ![
      "payment.captured",
      "payment.failed",
      "order.paid",
      "payment.refunded",
      "refund.created",
      "refund.failed",
      "refund.processed",
    ].includes(event)
  )
    return reply(204);
  const payment =
    payload.refund?.entity?.payment_id || payload.payment?.entity?.id;
  assert(/^pay_[A-Za-z0-9]+$/.test(payment));
  const id =
    payload.payment?.entity?.order_id ||
    (await api("payments/" + payment)).order_id;
  if (!/^order_[A-Za-z0-9]+$/.test(id)) return reply(204);
  const ref = orders.doc(id);
  if (!(await ref.get()).exists) return reply(204);
  await applyPayment(ref,id,payment,event);
  return reply(204);
}
async function applyPayment(ref,id,payment,event){
  await db.runTransaction(async (tx) => {
    const row = (await tx.get(ref)).data();
    if (row.state === "Refunded" || (row.payment && row.payment !== payment))
      return;
    const change = transition(
      row,
      await reconcile(id, row, payment, api),
      payment,
      event,
    );
    if(change?.state==='Ready'&&(row.bundle||row.product||portugalOrder(row))&&!await claim(tx,db,row,id))change.state='Under review';
    if(change?.state==="Refunded" && row.refundMail==null)change.refundMail="waiting";
    if (change) tx.update(ref, change);
  });
  await notify(ref,event);
}
function view(doc, parent) {
  const row = doc.data();
  if(row.bundle)return {id:doc.id,countryId:'bundle',edition:row.bundle.length+'-guide bundle',pages:row.bundle.reduce((n,x)=>n+itemFor(x).pages,0),date:new Date(row.created).toISOString().slice(0,10),total:total(row),status:row.state};
  return {
    id: doc.id,
    countryId: row.product?.countryId??"portugal",
    edition: (row.product?.name??"Portugal")+" Master "+itemFor(row).version,
    date: new Date(row.created).toISOString().slice(0, 10),
    pages: itemFor(row).pages,
    total: total(parent??row),
    status: row.state,
  };
}
if (env.K_SERVICE) {
  await orders.limit(1).get();
  if (env.KEY_ID) await api("orders?count=1");
  console.log("Startup checks passed");
}
if(env.CLOUD_RUN_JOB){
 try{
   assert(env.RECOVERY_ENABLED==='true');
   await runRecovery({db,orders,api,applyPayment,notify});
 }catch{
   console.error('Commerce recovery failed');
   process.exitCode=1;
 }finally{await db.terminate()}
}else createServer(async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  function reply(status, data) {
    res.writeHead(status, {
      "Content-Type": Buffer.isBuffer(data)
        ? "application/pdf"
        : "application/json",
    });
    res.end(Buffer.isBuffer(data) ? data : JSON.stringify(data));
  }
  try {
    const path = req.url;
    if (path === "/webhooks/razorpay" && req.method === "POST")
      return await webhook(req, reply);
    if (path === "/health" && req.method === "GET")
      { if(req.headers.origin==="https://refirely.com")res.setHeader("Access-Control-Allow-Origin","https://refirely.com");
      return reply(200, { checkout: env.PORTUGAL_OFFER==="public" });
      }
    const products=db.collection('commerceProducts');
    const bucket=getStorage(app).bucket('refirely2026-private-dossiers');
    const image=path.match(/^\/api\/samples\/([a-z][a-z0-9-]{1,63})\/media\/(current|[a-f0-9]{20})\/(cover|card|(?:thumb-)?[1-6])\.webp$/);
    if(image && req.method==='GET')return await serveMedia(products.doc(image[1]),image[2],image[3],res,reply);
    const sample=path.match(/^\/api\/samples\/([a-z0-9-]+)\/(preview|contents)$/);
    if(sample && req.method==='GET'){
      const d=(await products.doc(country(sample[1])).get()).data()?.published;
      if(!d)return reply(404);
      res.setHeader('Content-Disposition','attachment; filename="'+sample[1]+'-'+sample[2]+'.pdf"');
      return reply(200,await readFile(bucket,d,sample[2]));
    }
    if (req.headers.origin !== "https://refirely.com") return reply(403);
    res.setHeader("Access-Control-Allow-Origin", "https://refirely.com");
    if(path==="/api/countries" && req.method==="GET"){
      if(!publishedCache||Date.now()>publishedCache.until)
        publishedCache={until:Date.now()+15000,changes:await store(db).published()};
      res.setHeader("Cache-Control","public,max-age=15");
      return reply(200,publishedCache.changes);
    }
    if(path==="/launch/pay"&&req.method==="POST")return reply(410);
    if(path==='/api/catalog'&&req.method==='GET'){
      const records=(await products.get()).docs.map(doc=>({id:doc.id,...doc.data()}));
      const book=await loadBook(db);
      return reply(200,{book,products:records.filter(r=>r.published).map(r=>applyBook(publicRelease(r),book)),
        paused:records.filter(r=>r.published===null).map(r=>r.id)});
    }
    const pricePath=path==='/api/operations/pricing';
    const bundlePath=path==='/api/bundles';
    const campaigns=path==='/api/operations/campaigns';
    const membership=path==='/api/waitlist';
    const manage=path.match(/^\/api\/operations\/catalog\/([a-z0-9-]+)(?:\/files\/(none|preview|contents)\/([1-9][0-9]{0,9}))?$/);
    const offerId=path.match(/^\/api\/offers\/([a-z0-9-]+)$/)?.[1];
    const offer=path==="/api/portugal-offer";
    const edit=/^\/api\/research\/[a-z0-9-]+$/.test(path);
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Billing-Country, X-Product-Revision, X-Coupon, X-Quote, X-Expected-Amount");
    res.setHeader("Access-Control-Allow-Methods", (campaigns||membership||edit||offer||manage||offerId||bundlePath||pricePath)?"GET, POST":"GET");
    if (req.method === "OPTIONS") return reply(204);
    if (req.method !== "GET" && !((campaigns||membership||edit||offer||manage||offerId||bundlePath||pricePath)&&req.method==="POST")) return reply(403);
    const user = await session(
      (req.headers.authorization || "").replace(/^Bearer /, ""),
    ).catch(() => null);
    if (!user) return reply(401);
    if(pricePath)return await pricing(db,user,user.uid===env.ADMIN_UID&&user.email.toLowerCase()==='ganesh.indireddy@gmail.com',req,reply);
    if(bundlePath){
      if(req.method!=='POST'||env.BUNDLE_OFFER!=='public'||env.PORTUGAL_OFFER!=='public'||!/^rzp_live_[a-zA-Z0-9]+$/.test(env.KEY_ID))return reply(403)
      let body='',size=0
      for await(const chunk of req){size+=chunk.length;if(size>1200)return reply(413);body+=chunk}
      let draft
      try{
        draft=await prepareBundle({book:await loadBook(db),ids:JSON.parse(body).ids,billingCountry:req.headers['x-billing-country'],products})
      }catch(e){if(e.code==='ERR_ASSERTION'||e instanceof SyntaxError||e instanceof TypeError)return reply(422);throw e}
      if(req.headers['x-quote']==='1')return reply(200,{amount:draft.amount,currency:draft.currency,revision:draft.editionId})
      if(req.headers['x-expected-amount']!==String(draft.amount)||req.headers['x-product-revision']!==draft.editionId)return reply(409)
      const result=await openBundle({draft,user,orders,products,db,api,pdf,key:env.KEY_ID})
      return result?reply(200,result):reply(409)
    }
    if(campaigns||membership)return await manageCampaigns(db,user,user.uid===env.ADMIN_UID&&user.email.toLowerCase()==='ganesh.indireddy@gmail.com',req,reply,campaigns);
    if(manage){
      if(user.uid!==env.ADMIN_UID||user.email.toLowerCase()!=='ganesh.indireddy@gmail.com')return reply(403);
      const id=country(manage[1]);
      if(manage[2]){
        if(env.ADMIN_PDF_UPLOAD_ENABLED!=='true')return reply(503);
        return await stagePdf(req,products.doc(id),bucket,id,manage[2],Number(manage[3]),user.uid,reply);
      }
      if(req.method==='GET')return reply(200,adminState((await products.doc(id).get()).data()));
      let size=0;
      const chunks=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size>16384)return reply(413);
        chunks.push(chunk);
      }
      try{
        const result=await change(db,bucket,id,JSON.parse(Buffer.concat(chunks).toString()),user.uid);
        return result?reply(200,result):reply(409);
      }catch(e){
        if(Array.isArray(e.findings))return reply(422,{review:e.findings});
        if(e instanceof SyntaxError || e instanceof TypeError || e.code==='ERR_ASSERTION')return reply(400);
        if([403,404].includes(e.code))return reply(422);
        throw e;
      }
    }
    const checkout=async(product,productRef,revision)=>{
      const billingCountry=req.headers['x-billing-country'];
      let original;
      try{original=price(billingCountry,product)}catch{return reply(400)}
      const code=req.headers['x-coupon']??'';
      const snapshot=pin(await loadBook(db),original.currency,[product?.countryId??'portugal']);
      original.amount=snapshot.amount;
      const discount=selectDiscount((await settings(db)).rules,product?.countryId??'portugal',original,code);
      if(discount===false)return reply(422);
      const amount=discount?.amount??original.amount;
      if(req.headers['x-quote']==='1')return reply(200,{amount,currency:original.currency,discount});
      const expected=req.headers['x-expected-amount'];
      if(expected!==String(amount))return reply(409);
      const result=await start({env,user,db,orders,api,pdf,billingCountry,product,productRef,revision,discount,snapshot});
      return result?reply(200,result):reply(409);
    };
    if(offerId){
      if(env.PORTUGAL_OFFER!=='public')return reply(403);
      const productRef=products.doc(country(offerId));
      const record=(await productRef.get()).data();
      const product=record?.published;
      if(!product)return reply(404);
      const revision=record.revision;
      if(req.method==='GET'){
        const owned=(await orders.where('uid','==',user.uid).get()).docs.some(d=>blocked(d.data(),product));
        return reply(200,{...applyBook(publicRelease(record),await loadBook(db)),revision,owned,available:!owned});
      }
      if(req.headers['x-product-revision']!==String(revision))return reply(409);
      return await checkout(product,productRef,revision);
    }
    if(offer){
      if(!eligible(env.PORTUGAL_OFFER,user,env.ADMIN_UID))return reply(403);
      if(req.method==="GET"){
        const owned=env.PORTUGAL_OFFER==="public" && (await orders.where("uid","==",user.uid).get()).docs.some(d=>blocksSale(d.data()));
        return reply(200,{available:!owned,owned});
      }
      return await checkout();
    }
    if (edit || path.split("?")[0] === "/api/operations/orders") {
      if (
        user.uid !== env.ADMIN_UID ||
        user.email.toLowerCase() !== "ganesh.indireddy@gmail.com"
      )
        return reply(403);
      if(edit){publishedCache=null;return await countryApi(db,req,reply,user,getStorage(app).bucket("refirely2026-private-dossiers"))}
      let range;
      try { range=bounds(new URLSearchParams(req.url.split('?')[1])); }
      catch { return reply(400); }
      const [from,end]=range;
      let query=orders.orderBy("created","desc");
      if(from!==null) query=query.where("created",">=",from);
      if(end!==null) query=query.where("created","<",end);
      const {docs}=await query.get();
      return reply(200,await report(docs,view,recoveryNeeded,api));
    }
    if (path === "/api/dossiers") {
      const mine=orders.where("uid","==",user.uid);
      const history=await mine.get();
      // Only ask Razorpay about the signed-in customer's own recent unresolved orders.
      for(const doc of history.docs.filter(d=>["Pending","Failed"].includes(d.data().state)&&Date.now()-d.data().created<86400000).slice(-2)){
        try{
          const claimed=await db.runTransaction(async tx=>{
            const r=(await tx.get(doc.ref)).data();
            if(r.uid!==user.uid||r.payment||Date.now()-(r.checkedAt||0)<15000)return false;
            tx.update(doc.ref,{checkedAt:Date.now()});
            return true;
          });
          if(!claimed)continue;
          const {items}=await api("orders/"+doc.id+"/payments");
          const paid=items.find(p=>p.order_id===doc.id&&p.status==="captured"&&p.captured===true);
          if(paid)await applyPayment(doc.ref,doc.id,paid.id,"payment.captured");
        }catch{console.warn("Order reconciliation deferred")}
      }
      const {docs}=await mine.get();
      return reply(200, {
        ownerId: user.uid,
        orders: docs.flatMap(doc=>{
          const row=doc.data()
          if(!row.bundle)return [view(doc)]
          return row.bundle.map(x=>{
            const sub=project(row,x.countryId)
            return {...view({id:doc.id+'~'+x.countryId,data:()=>({...sub,bundle:undefined})},row),bundleId:doc.id,total:'Bundle total '+total(row)}
          })
        }).reverse(),
      });
    }
    const [,id,key,action]=path.match(/^\/api\/dossiers\/(order_[a-zA-Z0-9]+)(?:~([a-z0-9-]+))?\/(pdf|custom-access)$/)??[];
    if(!id)return reply(404)
    const ref=orders.doc(id),row=(await ref.get()).data()
    if(row?.uid!==user.uid||row.state!=='Ready')return reply(404)
    const part=project(row,key)
    if(!part)return reply(404)
    if(await reconcile(id,row,row.payment,api)!=='Ready')return reply(403)
    const custom=action==='custom-access'
    if(custom&&(row.bundle||env.CUSTOM_ACCESS!=='enabled'))return reply(404)
    const file=custom?null:await pdf(part)
    const fresh=(await ref.get()).data()
    if(fresh?.uid!==user.uid||fresh.state!=='Ready'||fresh.editionId!==row.editionId)return reply(403)
    if(custom)return reply(200,{ownerId:user.uid,order:view(fresh)})
    // Record authorised PDF requests only after both ownership and payment checks.
    // Monitoring must never prevent a paid customer from receiving their file.
    try {
      await ref.update({downloads:FieldValue.increment(1),lastDownload:FieldValue.serverTimestamp()});
    } catch { console.error("Download telemetry unavailable"); }
    return reply(200, file);
  } catch {
    console.error("Commerce request failed");
    reply(503);
  }
}).listen(env.PORT || 8080);
