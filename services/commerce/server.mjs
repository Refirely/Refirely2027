import {customers} from './customers.mjs';
import {portugalDigest} from './edition.mjs';
import {sendReview} from './mail.mjs';
import {service} from './http.mjs';
import {research} from './research.mjs';
import {subscriptions} from './subscriptions.mjs';
import {library} from './library.mjs';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {getStorage} from 'firebase-admin/storage';
import {commerce,hash} from './orders.mjs';
import {testGateway,requireThat} from './processor.mjs';

const env=process.env;
requireThat(env.MODE==='razorpay-test' && env.TEST_UID && env.PRIVATE_BUCKET==='refirely2026-private-dossiers' && env.EDITION_SHA256===portugalDigest &&
  !env.FIRESTORE_EMULATOR_HOST && !env.FIREBASE_AUTH_EMULATOR_HOST && !env.STORAGE_EMULATOR_HOST &&
  env.RAZORPAY_TEST_WEBHOOK_SECRET && env.RECOVERY_TOKEN?.length>=32);
const app=initializeApp({projectId:'refirely2026'});
import {readFileSync} from 'node:fs';
const {apiKey}=JSON.parse(readFileSync('pilot-config.json'));
const pilot=readFileSync('pilot.js');
requireThat(env.TEST_ADMIN_UID && env.TEST_ADMIN_UID!==env.TEST_UID);
if(env.TEST_MAIL_ENABLED==='yes')requireThat(env.TEST_RECIPIENT && env.GMAIL_CLIENT_ID &&
  env.GMAIL_CLIENT_SECRET && env.GMAIL_REFRESH_TOKEN && env.MAIL_SETUP!=='yes');
const enrolled=customers(env);
const auth={async verifyIdToken(token,checkRevoked){
  const id=await getAuth(app).verifyIdToken(token);
  requireThat(checkRevoked && id.email_verified && (enrolled.has(id.uid)||id.uid===env.TEST_ADMIN_UID));
  // Verify this session against its own account without project-wide user read access.
  const response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+apiKey,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),
    signal:AbortSignal.timeout(8000),redirect:'error'});
  requireThat(response.ok);
  const [user]=(await response.json()).users;
  requireThat(user.localId===id.uid && user.emailVerified && !user.disabled && user.email===id.email &&
    id.auth_time>=Number(user.validSince||0));
  if(enrolled.get(id.uid))
    requireThat(user.email.toLowerCase()===enrolled.get(id.uid));
  return {...id,commerceAdmin:id.uid===env.TEST_ADMIN_UID};
}};
const db=getFirestore(app,'commerce-test');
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
  edition:{countryId:'portugal',amount:99900,currency:'INR',pages:41,label:'Portugal Master · Test only',digest:env.EDITION_SHA256},
  read:async()=>(await file.download({validation:'crc32c'}))[0]});
await api.checkEdition();
const notes=env.RESEARCH_MANIFEST_SHA256?await (async()=>{
  const index=await readPrivate('private/research/manifest.json');
  requireThat(hash(index)===env.RESEARCH_MANIFEST_SHA256);
  return research({orders:api,standard,index:JSON.parse(index),read:readPrivate});
})():null;
// One private attachment test, independent of purchases. Disable after acceptance.
const reviewMail=env.TEST_REVIEW_ATTACHMENT==='yes'?async()=>{
  requireThat(env.TEST_MAIL_ENABLED==='yes' && env.TEST_CHECKOUT_ENABLED==='no');
  const ref=db.collection('commerceTestReviewMail').doc(hash(env.TEST_UID+portugalDigest));
  const [pdf]=await file.download({validation:'crc32c'});
  const status=await db.runTransaction(async tx=>{
    const prior=await tx.get(ref);
    if(prior.exists)return prior.data().status;
    tx.create(ref,{status:'preparing',started:Date.now()});
  });
  if(status)return status;
  try{
    const message=await sendReview({env,to:env.TEST_RECIPIENT,pdf,digest:portugalDigest});
    requireThat(message);
    await ref.update({status:'accepted',accepted:Date.now(),message});
    return 'accepted';
  }catch{
    await ref.update({status:'review'});
    return 'review';
  }
}:null;
service({reviewMail,pilot,db,env,auth,gateway,terms,api,standard,notes}).listen(Number(env.PORT||8080));
