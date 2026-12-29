import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {stagePdf,limit} from './stage-pdf.mjs';
test('private staging matches the saved revision and never overwrites',async()=>{
 const data=Buffer.from('%PDF-1.7\nfixture\n%%EOF');
 const hash=createHash('sha256').update(data).digest('hex');
 const prices={INR:49900,USD:999,EUR:999};
 const draft={countryId:'albania',version:'v1.0',pages:114,name:'Albania',reviewed:'2025-01-01',
   rightsApproved:true,prices,regular:prices,sha256:hash,previewSha256:'a'.repeat(64),contentsSha256:'b'.repeat(64)};
 const ref={get:async()=>({data:()=>({revision:3,draft})})};
 let saves=0;
 const bucket={file:path=>{
   assert.equal(path,'editions/albania/v1.0/none/'+hash+'.pdf');
   return {save:async(bytes,opt)=>{
     assert.deepEqual(bytes,data);
     assert.equal(opt.preconditionOpts.ifGenerationMatch,0);
     if(saves++)throw Object.assign(new Error(),{code:412});
   },download:async()=>[data]};
 }};
 const run=(role='none',rev=3,headers={},body=data)=>stagePdf(Object.assign([body],{method:'POST',
   headers:{'content-type':'application/pdf',...headers}}),ref,bucket,'albania',role,rev,'admin',status=>status);
 assert.equal(await run('none',2),409);
 assert.equal(await run('preview'),422);
 assert.equal(await run('../other'),400);
 assert.equal(await run('none',3,{'content-type':'text/plain'}),415);
 assert.equal(await run('none',3,{'content-length':String(limit+1)}),413);
 assert.equal(await run('none',3,{},Buffer.from('other')),422);
 draft.rightsApproved=false;
 assert.equal(await run(),422);
 draft.rightsApproved=true;
 assert.equal(saves,0);
 assert.equal(await run(),200);
 assert.equal(await run(),200);
 assert.equal(saves,2);
});
