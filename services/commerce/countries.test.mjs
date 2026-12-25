import test from 'node:test';
import assert from 'node:assert/strict';
import {store,validate} from './countries.mjs';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
test('reject invalid or extra fields',()=>{
 for(const v of [{admin:true},{'visa.minimumIncomeUSD':-1},{'climate.annualSunnyDays':367},{tagline:'<script>'}])assert.throws(()=>validate(v));
});
test('shared draft, conflicts, publication and restoration',{skip:!process.env.FIRESTORE_EMULATOR_HOST?.startsWith('127.0.0.1:')},async()=>{
 const app=initializeApp({projectId:'demo-research-'+Date.now()}),db=getFirestore(app),files=new Map();
 let fail=false;
 const bucket={file:path=>({save:async(data,opts)=>{
  if(fail)throw Error('storage unavailable');
  assert.equal(opts.preconditionOpts.ifGenerationMatch,0);assert(!files.has(path));files.set(path,data);
 }})};
 const s=store(db,bucket);
 const pdf=Buffer.from('%PDF-'+ 'x'.repeat(1025)+'%%EOF').toString('base64');
 const archive={version:'v2.6.1',date:new Date().toISOString().slice(0,10),files:{master:pdf,preview:pdf,contents:pdf}};
 try{
 const base={version:'v2.6',baseVersion:'v2.6',sourceHash:'source',date:'2026-12-25',values:{},draft:null,revision:0,token:0};
 await db.doc('countryResearch/portugal').create(base);
 const input={sourceHash:'source',token:0,action:'draft',values:{tagline:'Test'}};
 await s.write('portugal',input,'fixture');assert.deepEqual(await s.published(),{});
 await assert.rejects(s.write('portugal',input,'other'),{status:409});
 const publish={...input,action:'publish',token:1,archive};
 await assert.rejects(s.write('portugal',{...publish,archive:null},'fixture'));
 fail=true;await assert.rejects(s.write('portugal',publish,'fixture'));
 assert.deepEqual(await s.published(),{});
 fail=false;await s.write('portugal',publish,'fixture');
 assert.equal(files.size,3);
 assert.equal((await s.published()).portugal.archive,undefined);
 await assert.rejects(s.write('portugal',publish,'fixture'),{status:409});
 assert.equal((await s.published()).portugal.values.tagline,'Test');
 await s.write('portugal',{...input,action:'restore',token:2,revision:0,archive:{...archive,version:"v2.6.2"}},'fixture');
 assert.equal(files.size,6);
 assert.equal((await s.read('portugal')).history.length,2);
 assert.deepEqual((await s.published()).portugal.values,{});
 }finally{await deleteApp(app)}
});
