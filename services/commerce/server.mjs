import {portugalDigest} from './edition.mjs';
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
requireThat(env.MODE==='razorpay-test' && env.TEST_UID && env.PRIVATE_BUCKET && env.EDITION_SHA256===portugalDigest &&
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
const notes=env.RESEARCH_MANIFEST_SHA256?await (async()=>{
  const index=await readPrivate('private/research/manifest.json');
  requireThat(hash(index)===env.RESEARCH_MANIFEST_SHA256);
  return research({orders:api,standard,index:JSON.parse(index),read:readPrivate});
})():null;
service({db,env,auth,gateway,terms,api,standard,notes}).listen(Number(env.PORT||8080));
