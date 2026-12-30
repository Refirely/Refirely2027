import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const origin='https://refirely.com';
const tmp=mkdtempSync(join(tmpdir(),'refirely-public-qa-'));
try {
 for(const [kind,pages] of [['preview',6],['contents',1]]) {
  const response=await fetch(origin+'/dossiers/portugal/v1.0/'+kind+'.pdf',{redirect:'error'});
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-type')??'',/application\/pdf/i);
  const data=Buffer.from(await response.arrayBuffer());
  assert(data.length>1000);
  assert(data.subarray(0,5).toString()==='%PDF-');
  const file=join(tmp,kind+'.pdf');writeFileSync(file,data);
  // pdfinfo is installed by default on the GitHub-hosted Ubuntu image.
  const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});
  assert.equal(Number(info.match(/^Pages:\s+(\d+)/m)?.[1]),pages);
  const pageText=execFileSync('pdftotext',[file,'-'],{encoding:'utf8'});
  assert.match(pageText,/Portugal/i);
  console.log(JSON.stringify({kind,status:response.status,pages,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),portugalText:true}));
 }
 const css=await fetch(origin+'/assets/CountryDossierPdfPage-BVdtNvVE.css',{redirect:'error'});
 assert.equal(css.status,200);
 const content=Buffer.from(await css.arrayBuffer());
 const digest=createHash('sha256').update(content).digest('hex');
 assert.equal(digest,'82b448217b65520dd73824a0d78157c7e4a6936dd6200fa0fb20541a77b6b609');
 console.log('Exact deployed Portugal stylesheet SHA-256',digest);
}finally {rmSync(tmp,{recursive:true,force:true})}
