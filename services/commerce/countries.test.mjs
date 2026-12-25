import test from 'node:test';
import assert from 'node:assert/strict';
import {store,validate} from './countries.mjs';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
test('reject invalid or extra fields',()=>{
 for(const v of [{admin:true},{'visa.minimumIncomeUSD':-1},{'climate.annualSunnyDays':367},{tagline:'<script>'}])assert.throws(()=>validate(v));
});
test('shared draft, conflicts, publication and restoration',{skip:!process.env.FIRESTORE_EMULATOR_HOST?.startsWith('127.0.0.1:')},async()=>{
 const app=initializeApp({projectId:'demo-research-'+Date.now()}),db=getFirestore(app),s=store(db);
 try{
 const base={version:'v2.6',baseVersion:'v2.6',sourceHash:'source',date:'2026-12-25',values:{},draft:null,revision:0,token:0};
 await db.doc('countryResearch/portugal').create(base);
 const input={sourceHash:'source',token:0,action:'draft',values:{tagline:'Test'}};
 await s.write('portugal',input,'fixture');assert.deepEqual(await s.published(),{});
 await assert.rejects(s.write('portugal',input,'other'),{status:409});
 await s.write('portugal',{...input,action:'publish',token:1},'fixture');
 assert.equal((await s.published()).portugal.values.tagline,'Test');
 await s.write('portugal',{...input,action:'restore',token:2,revision:0},'fixture');
 assert.equal((await s.read('portugal')).history.length,2);
 assert.deepEqual((await s.published()).portugal.values,{});
 }finally{await deleteApp(app)}
});
