import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {stagePdf,limit} from './stage-pdf.mjs';

const digest=data=>createHash('sha256').update(data).digest('hex');
// Minimal real PDF with a page tree and byte-accurate xref, no protected content.
function pdf(pages){
 const objects=['<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Count '+pages+' /Kids ['+Array.from({length:pages},(_,i)=>(i+3)+' 0 R').join(' ')+'] >>',
  ...Array.from({length:pages},()=> '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << >> >>')];
 let content='%PDF-1.4\n'; const offsets=[0];
 for(const [i,object] of objects.entries()){
  offsets.push(Buffer.byteLength(content));content+=(i+1)+' 0 obj\n'+object+'\nendobj\n';
 }
 const start=Buffer.byteLength(content);
 content+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n';
 for(const offset of offsets.slice(1))content+=String(offset).padStart(10,'0')+' 00000 n \n';
 content+='trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
 return Buffer.from(content);
}
function setup(){
 const data={none:pdf(11),preview:pdf(6),contents:pdf(1)};
 const prices={INR:49900,USD:999,EUR:999};
 const draft={countryId:'albania',version:'v1.0',pages:11,name:'Albania',reviewed:'2025-01-01',
 rightsApproved:true,prices,regular:prices,sha256:digest(data.none),previewSha256:digest(data.preview),contentsSha256:digest(data.contents)};
 const state={revision:3,draft};const objects=new Map();const calls=[];
 const ref={get:async()=>({data:()=>structuredClone(state)})};
 const bucket={file:path=>({save:async(bytes,opt)=>{
   assert.match(path,/^editions\/albania\/v1\.0\/(none|preview|contents)\/[a-f0-9]{64}\.pdf$/);
   assert.equal(opt.preconditionOpts.ifGenerationMatch,0);
   assert.equal(opt.metadata.cacheControl,'private, no-store');
   calls.push(path);
   if(objects.has(path))throw Object.assign(new Error(),{code:412});
   objects.set(path,bytes);
 },download:async()=>[objects.get(path)]})};
 const run=(role='none',rev=3,headers={},body=data[role],method='POST')=>stagePdf(Object.assign([body],{method,
 headers:{'content-type':'application/pdf',...headers}}),ref,bucket,'albania',role,rev,'admin',(status,result)=>({status,result}));
 return {state,data,objects,calls,run,bucket,ref};
}
test('private staging matches all three roles and immutable approved draft',async()=>{
 const {state,data,calls,objects,run}=setup();
 assert.equal((await run('none',2)).status,409);
 assert.equal((await run('preview',3,{},data.none)).status,422);
 assert.equal((await run('../other',3,{},data.none)).status,400);
 assert.equal((await run('none',3,{'content-type':'text/plain'})).status,415);
 assert.equal((await run('none',3,{'content-encoding':'gzip'})).status,415);
 assert.equal((await run('none',3,{'content-length':String(limit+1)})).status,413);
 assert.equal((await run('none',3,{'content-length':'0'})).status,400);
 assert.equal((await run('none',3,{},Buffer.from('other'))).status,422);
 assert.equal((await run('none',3,{},data.none,'GET')).status,405);
 state.draft.rightsApproved=false;
 assert.equal((await run()).status,422);
 state.draft.rightsApproved=true;
 assert.equal(calls.length,0);
 for(const role of ['none','preview','contents']){
  const {status,result}=await run(role);
  assert.equal(status,200);assert.equal(result.sha256,digest(data[role]));
  assert.equal(result.pages,{none:11,preview:6,contents:1}[role]);
  assert.equal(result.bytes,data[role].length);assert.equal(result.version,'v1.0');
 }
 assert.equal((await run()).status,200);assert.equal(objects.size,3);
});
test('wrong page count and malformed PDF fail despite matching approved SHA-256',async()=>{
 const {state,run,calls}=setup();
 for(const bad of [pdf(2),Buffer.from('%PDF-1.4\ninvalid\n%%EOF')]){
  state.draft.sha256=digest(bad);
  assert.equal((await run('none',3,{},bad)).status,422);
 }
 assert.equal(calls.length,0);
});
test('stale revision before write and damaged readback fail closed',async()=>{
 const {state,data,ref,bucket,objects,calls}=setup();
 let reads=0;const update={get:async()=>{if(++reads===2)state.revision=4;return ref.get()}};
 const req=Object.assign([data.none],{method:'POST',headers:{'content-type':'application/pdf'}});
 const status=await stagePdf(req,update,bucket,'albania','none',3,'admin',n=>n);
 assert.equal(status,409);assert.equal(calls.length,0);
 state.revision=3;
 const path='editions/albania/v1.0/none/'+digest(data.none)+'.pdf';
 objects.set(path,Buffer.from('corrupt'));
 await assert.rejects(stagePdf(req,ref,bucket,'albania','none',3,'admin',n=>n));
 assert.equal(objects.get(path).toString(),'corrupt');
});
