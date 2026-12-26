import assert from 'node:assert/strict';
import {loadDossiers} from '../src/components/dossierClient';
import {supportsPaths} from '../src/utils/readingPaths';
async function run(){
 const saved=globalThis.fetch;
 const ctrl=new AbortController();
 let order={id:'one',countryId:'spain',status:'Ready'};
 let ownerId='review';
 try {
  globalThis.fetch=async (url,options)=>{
   if(url==='/api/dossiers')return Response.json({ownerId,orders:[order]});
   assert.equal(url,'/api/dossiers/one/custom-access');
   assert.equal(options?.cache,'no-store');
   return Response.json({ownerId,order});
  };
  const account=await loadDossiers(ctrl.signal,{uid:'review',async getIdToken(){return 'fixture'}});
  const check=()=>account.verifyPurchase!('one','spain');
  await check();
  for(const status of ['Refunded','Pending','Expired','Failed','Processing']){
   order={...order,status};
   await assert.rejects(check);
  }
  order={...order,status:'Ready',countryId:'greece'};
  await assert.rejects(check);
  order={...order,countryId:'spain'};
  ownerId='someone-else';
  await assert.rejects(check);
  ownerId='review';
  ctrl.abort();
  await assert.rejects(check);
  for(const id of ['portugal','spain','thailand','colombia','malaysia','greece'])assert(supportsPaths(id));
  assert(!supportsPaths('peru'));
  console.log('Review copy checks passed');
 } finally {globalThis.fetch=saved}
}
run().catch(e=>{console.error(e);process.exitCode=1});
