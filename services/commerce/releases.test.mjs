import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {change,listing,readFile,release,validate} from './releases.mjs';
import {start,blocked} from './launch.mjs';
import {total,reconcile} from './live-orders.mjs';
import {message} from './transactional.mjs';
const bytes=k=>Buffer.from('%PDF-'+k);
const hash=k=>createHash('sha256').update(bytes(k)).digest('hex');
const draft={name:'Spain',countryId:'spain',editionMonth:"2026-12",pages:44,version:'v1.0',prices:{INR:99000,EUR:1675,USD:1899},
 regular:{INR:249900,EUR:3499,USD:3499},sha256:hash('none'),previewSha256:hash('preview'),
 contentsSha256:hash('contents'),reviewed:'2025-01-01',rightsApproved:true};
const bucket={file:key=>({download:async()=>[bytes(key.split('/')[3])]})};
function fixture(){
 const refs=new Map();
 function doc(key){
   if(!refs.has(key))refs.set(key,{id:key.split('/').pop(),get(){return {data:()=>this.row}},
     collection:id=>collection(key+'/'+id),create(row){assert(!this.row);this.row=row}});
   return refs.get(key);
 }
 function collection(k){return {doc:id=>doc(k+'/'+id)}}
 const db={collection,runTransaction:fn=>fn({get:d=>d.get(),create:(d,r)=>d.create(r),
   set:(d,r,o)=>d.row=o?.merge?{...d.row,...r}:r,update:(d,r)=>Object.assign(d.row,r)})};
 const orders={...collection('orders'),where:()=>({get:()=>({docs:[...refs.values()].filter(d=>d.id.startsWith('order_')).map(d=>({id:d.id,data:()=>d.row}))})})};
 const productRef=doc('commerceProducts/spain');
 const call=(action,revision,d=draft,b=bucket)=>change(db,b,'spain',{action,revision,draft:d},'operator',async data=>{
   assert.deepEqual(data,bytes('preview'));
   return fakeImages();
 },async()=>[]);
 return {call,db,orders,productRef};
}
test('publish checks review, roles, immutable samples, pinned files and stale admin updates',async()=>{
 const {call,productRef}=fixture();
 assert.throws(()=>validate(draft,'portugal',true));
 assert.throws(()=>validate({...draft,rightsApproved:false},'spain',true));
 assert.throws(()=>validate({...draft,previewSha256:draft.sha256},'spain',true));
 assert.throws(()=>validate({...draft,prices:{...draft.prices,USD:-1}},'spain'));
 assert.equal((await call('save',0)).live,false);
 assert.equal(await call('publish',0),null);
 await assert.rejects(call('publish',1,draft,{file:()=>({download:async()=>[bytes('none')]})}));
 assert.equal((await call('publish',1)).live,true);
 assert.equal(listing(productRef.row.published).sha256,undefined);
 assert.deepEqual(await readFile(bucket,draft,'preview'),bytes('preview'));
 assert.equal((await call('pause',2)).live,false);
});
test('independent country, immutable quote, captured amount, personalised receipt and pause',async()=>{
 const {call,db,orders,productRef}=fixture();
 await call('save',0);await call('publish',1);
 let remote;
 const api=async(path,data)=>{
   if(data)return remote={...data,id:'order_1',status:'created',amount_paid:0,attempts:0};
   if(path.endsWith('/refunds'))return {items:[]};
   if(path==='payments/pay_1')return {id:'pay_1',order_id:'order_1',status:'captured',captured:true,amount:1675,currency:'EUR',amount_refunded:0};
   return remote;
 };
 const args={env:{PORTUGAL_OFFER:'public',KEY_ID:'rzp_live_fixture'},user:{uid:'buyer',email_verified:true,email:'buyer@example.invalid'},
   db,orders,api,pdf:async r=>assert.equal(r.editionId,release(draft).id),billingCountry:'DE',product:draft,revision:2,productRef};
 const result=await start(args);
 assert.equal(result.amount,1675);
 assert.deepEqual(await start(args),result);
 const row=orders.doc(result.id).row;
 await call('pause',2);
 assert.equal(await start(args),null);
 Object.assign(remote,{status:'paid',amount_paid:1675});
 assert.equal(await reconcile(result.id,row,'pay_1',api),'Ready');
 assert.equal(total(row),'€16.75');
 const html=message({country:row.product.name,charge:total(row),order:result.id,to:row.email,version:draft.version,pages:44}).html;
 assert.match(html,/Spain Master/);assert.doesNotMatch(html,/Portugal/);
 row.state='Ready';
 assert.equal(blocked(row,draft),true);
 assert.equal(blocked(row,undefined),false);
 assert.equal(blocked(row,{countryId:'thailand'}),false);
});

function fakeImages(){
 const image=Buffer.from('RIFF0000WEBP'+'.'.repeat(40));
 return Object.fromEntries(['card','cover',...Array.from({length:6},(_,i)=>[String(i+1),'thumb-'+(i+1)]).flat()].map(k=>[k,Buffer.concat([image,Buffer.from(k)])]));
}

test('media refresh writes only sample images and cannot change checkout',async()=>{
 const {call,db,productRef}=fixture();
 await call('save',0);await call('publish',1);
 const before=structuredClone(productRef.row);
 const refresh=async(revision,images)=>change(db,bucket,'spain',{action:'refreshMedia',revision,editionMonth:'2026-11'},'operator',async data=>{
   assert.deepEqual(data,bytes('preview'));return images;
 });
 assert.equal(await refresh(1,{}),null);
 await assert.rejects(refresh(2,{}));
 assert.deepEqual(productRef.row,before);
 const updated=await refresh(2,fakeImages());
 assert.equal(updated.revision,2);
 assert.equal(updated.mediaMonth,'2026-11');
 assert.deepEqual(productRef.row.published,before.published);
 await call('pause',2);
 await assert.rejects(refresh(3,fakeImages()));
});

import {stagePdf} from './stage-pdf.mjs';
import {publicRelease} from './releases.mjs';
import {serveMedia,pack} from './sample-media.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
test('duplicate pages and extra uploads cannot ship',()=>{
 const i=fakeImages();i['2']=i['1'];
 assert.throws(()=>pack(i,draft.previewSha256,'2026-12'));
 assert.throws(()=>pack({...fakeImages(),extra:Buffer.alloc(50)},draft.previewSha256,'2026-12'));
});
test('Paraguay private uploads, unmodified PDF validators, rendering, replacement and pause',{skip:!process.env.DEMO},async()=>{
 const {db}=fixture(),dir=process.env.DEMO;
 const id='paraguay',ref=db.collection('commerceProducts').doc(id);
 const inputs=Object.fromEntries(['none','preview','contents'].map(role=>[role,readFileSync(dir+'/'+role+'.pdf')]));
 const digest=role=>createHash('sha256').update(inputs[role]).digest('hex');
 const d={...draft,countryId:id,name:'Paraguay',pages:89,sha256:digest('none'),previewSha256:digest('preview'),contentsSha256:digest('contents')};
 const objects=new Map();
 const storage={file:key=>({
   save:async(data,opts)=>{
    assert.equal(opts.preconditionOpts.ifGenerationMatch,0);
    assert.equal(opts.metadata.cacheControl,'private, no-store');
    if(objects.has(key))throw Object.assign(Error(),{code:412});
    objects.set(key,data)
   },
   download:async()=>[objects.get(key)]
 })};
 const act=(action,revision,doc=d)=>change(db,storage,id,{action,revision,draft:doc},'test');
 await act('save',0);
 const upload=(role,data=inputs[role])=>stagePdf(Object.assign([data],{method:'POST',headers:{'content-type':'application/pdf'}}),ref,storage,id,role,1,'test',s=>s);
 assert.equal(await upload('preview',inputs.none),422);
 for(const role of ['none','preview','contents','preview'])assert.equal(await upload(role),200);
 assert.equal(objects.size,3);
 assert(!ref.row.published);
 const snapshot=structuredClone(ref.row);
 assert.deepEqual(await act('preflight',1),{revision:1,preflight:'passed',live:false,images:14});
 assert.deepEqual(ref.row,snapshot);
 assert.equal(await serveMedia(ref,'current','card',{},s=>s),404);
 await act('publish',1);
 assert.equal(await upload('preview'),409);
 const data=publicRelease(ref.row);
 assert(data.media);assert(!JSON.stringify(data).includes(d.previewSha256));
 writeFileSync(dir+'/product.json',JSON.stringify(data));
 const read=(key,name)=>serveMedia(ref,key,name,{writeHead(status){assert.equal(status,200)},end:b=>b},code=>code);
 for(const name of Object.keys(fakeImages())){
   const b=await read(data.media.key,name);assert(Buffer.isBuffer(b));
   writeFileSync(dir+'/'+name+'.webp',b);
 }
 assert.equal(await read('current','master'),404);
 const next={...d,editionMonth:'2027-01'};
 await act('save',2,next);
 assert.equal(await act('preflight',2,next),null);
 const liveCopy=structuredClone(ref.row);
 assert.deepEqual(await act('preflight',3,next),{revision:3,preflight:'passed',live:true,images:14});
 assert.deepEqual(ref.row,liveCopy);
 await assert.rejects(act('preflight',3,{...next,pages:50}));
 await assert.rejects(change(db,storage,id,{action:'publish',revision:3,draft:next},'test',async()=>({})));
 assert.deepEqual(ref.row.published,d);
 assert.equal((await read('current','card')).length,readFileSync(dir+'/card.webp').length);
 await act('publish',3,next);
 assert.equal(publicRelease(ref.row).media.month,'2027-01');
 assert.equal(await read('a'.repeat(20),'card'),404);
 await act('pause',4);
 assert.equal(await read('current','card'),404);
});

import {issues,reviewMaster} from './master-check.mjs';
test('origin-specific, missing routes and unreadable PDF block publication',async()=>{
 const body='Paraguay tourist temporary residence permanent residence Mercosur remote work migraciones.gov.py';
 assert.deepEqual(issues(body,'paraguay'),[]);
 assert.deepEqual(issues(body.replace('Mercosur','').replace('permanent residence','')+' FROM INDIA TO PARAGUAY','paraguay'),['origin-specific','permanent','regional']);
 assert.deepEqual(issues('from India to another city','india'),[]);
 assert.deepEqual(issues('Numbeo','spain'),['restricted-source']);
 const {db,call,productRef}=fixture();
 await call('save',0);
 await assert.rejects(change(db,bucket,'spain',{action:'publish',revision:1},'test',undefined,reviewMaster),e=>e.findings?.[0]==='unreadable-or-page-count');
 assert.equal(productRef.row.revision,1);
 assert.equal(productRef.row.published,undefined);
});

import {checkSet} from './master-check.mjs';
test('reject mismatched editions, wrong cover, missing or blank preview pages',()=>{
 const page='Spain MASTER v1.0\f';
 const verify=(contents,preview)=>checkSet(page.repeat(draft.pages),contents,preview,draft);
 assert.deepEqual(verify(page,page.repeat(6)),[]);
 assert.deepEqual(verify('Spain v1.01\f',page.repeat(6)),['contents-edition']);
 assert.deepEqual(verify(page,'Italy v1.0\f'+page.repeat(5)),['preview-destination']);
 assert.deepEqual(verify(page,page.repeat(5)+'\f'),['preview-empty-or-count']);
 assert.deepEqual(verify(page,page.repeat(5)),['preview-empty-or-count']);
 assert.deepEqual(verify('Spain v1.0 From India to Spain\f',page.repeat(6)),['contents-editorial']);
});
