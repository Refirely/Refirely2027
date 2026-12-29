import {offerPrices} from './single-price.mjs';
import {reviewMaster} from './master-check.mjs';
import {pack,renderPreview,writeImages} from './sample-media.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {edition} from './live-catalog.mjs';

export function country(id){
 assert(typeof id==='string' && /^[a-z][a-z0-9-]{1,63}$/.test(id) && id!=='portugal');
 return id;
}
export function validate(d,id,approve=false){
 assert(d?.countryId===country(id));
 assert(typeof d.name==='string' && /^[\p{L}][\p{L} .’'()-]{1,64}$/u.test(d.name));
 assert(typeof d.version==='string' && /^v\d{1,4}\.\d{1,4}$/.test(d.version));
 assert(Number.isInteger(d.pages)&&d.pages>10&&d.pages<=1000);
 for(const key of ['INR','USD','EUR']){
  const n=d.prices[key],r=d.regular[key];
  assert(Number.isSafeInteger(n)&&Number.isSafeInteger(r)&&n>=100&&r>=n&&r<=10000000);
 }
 assert(typeof d.rightsApproved==='boolean');
 if(approve){
  assert(d.rightsApproved&&/^\d{4}-\d\d-\d\d$/.test(d.reviewed));
  const date=new Date(d.reviewed);
  assert(+date<=Date.now() && date.toISOString().slice(0,10)===d.reviewed);
  const hashes=[d.sha256,d.previewSha256,d.contentsSha256];
  assert(new Set(hashes).size===3 && hashes.every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h)));
 }
 return d;
}
export function release(d){
 validate(d,d.countryId,true);
 const id=[d.countryId,d.version,'none',d.sha256].join('/');
 const item={...d,variant:'none',approved:true,onSale:true};
 edition(id,true,{[id]:item});
 return {id,item};
}
export function listing(d){
 const {name,version,pages,prices,regular,countryId}=d;
 const base='/api/samples/'+countryId;
 return {name,version,pages,prices:offerPrices(prices),regular,countryId,preview:base+'/preview',contents:base+'/contents'};
}
export async function readFile(bucket,d,kind){
 assert(['none','preview','contents'].includes(kind));
 const hash=kind==='none'?d.sha256:d[kind+'Sha256'];
 const file=bucket.file('editions/'+[d.countryId,d.version,kind,hash].join('/')+'.pdf');
 const [data]=await file.download();
 assert(data.subarray(0,5).toString()==='%PDF-' && createHash('sha256').update(data).digest('hex')===hash);
 return data;
}
export function publicRelease({published,revision,media}){
 const view={...listing(published),revision};
 if(media && media.previewHash===published.previewSha256 &&
    /^[a-f0-9]{20}$/.test(media.key) && /^20\d\d-(0[1-9]|1[012])$/.test(media.month))
   view.media={key:media.key,month:media.month};
 return view;
}
export function adminState(r={}){
 return {revision:r.revision??0,draft:r.draft??null,mediaMonth:r.media?.month??null,live:!!r.published};
}
export async function change(db,bucket,id,input,uid,render=renderPreview,review=reviewMaster){
 const ref=db.collection('commerceProducts').doc(country(id));
 const {action,revision,draft}=input;
 assert(['save','preflight','publish','pause','refreshMedia'].includes(action)&&Number.isSafeInteger(revision));
 const before=(await ref.get()).data()??{};
 if((before.revision??0)!==revision)return null;
 let images,verifiedSample;
 const next={...before,revision:revision+1,updated:Date.now(),operator:uid};
 if(action==='save')next.draft=validate(draft,id);
 if(action==='pause')next.published=null;
 const checkOnly=action==='preflight';
 if(checkOnly||action==='publish'){
  assert(before.draft && (!draft||isDeepStrictEqual(draft,before.draft)));
  validate(before.draft,id,true);
  release(before.draft);
  const master=await readFile(bucket,before.draft,'none');
  {
   const toc=await readFile(bucket,before.draft,'contents');
   verifiedSample=await readFile(bucket,before.draft,'preview');
   const flags=await review(master,before.draft,toc,verifiedSample);
   if(flags.length)throw Object.assign(new TypeError('Editorial review required'),{findings:flags});
  }
  next.published=before.draft;
 }
 if(checkOnly||action==='publish'||action==='refreshMedia'){
  const d=next.published;
  assert(d && d.countryId===id && d.rightsApproved);
  const month=action==='refreshMedia'?input.editionMonth:d.editionMonth;
  const sample=verifiedSample??await readFile(bucket,d,'preview');
  images=await render(sample);
  next.media=pack(images,d.previewSha256,month);
 }
 return db.runTransaction(async tx=>{
  const current=(await tx.get(ref)).data()??{};
  if((current.revision??0)!==revision||!isDeepStrictEqual(current.media,before.media)||!isDeepStrictEqual(current.published,before.published)||!isDeepStrictEqual(current.draft,before.draft))return null;
  // No public media, sale state, draft or history changes during private review.
  if(checkOnly)return {revision,preflight:'passed',live:!!current.published,images:Object.keys(images).length};
  if(images)writeImages(tx,ref,next.media.key,images);
  if(action==='refreshMedia'){
   tx.update(ref,{media:next.media});
   return adminState({...before,media:next.media});
  }
  tx.set(ref,next);
  tx.create(ref.collection('history').doc(String(next.revision)),{...next,action});
  return adminState(next);
 });
}
