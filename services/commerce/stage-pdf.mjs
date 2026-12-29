import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {validate,readFile} from './releases.mjs';

const execute=promisify(execFile);
export const limit=24*1024*1024;

async function pageCount(data){
  const dir=await mkdtemp(join(tmpdir(),'rf-stage-'));
  try{
    const path=join(dir,'edition.pdf');
    await writeFile(path,data,{mode:0o600,flag:'wx'});
    const {stdout,stderr}=await execute('pdfinfo',[path],{
      timeout:15000,maxBuffer:128*1024,env:{PATH:process.env.PATH??'/usr/bin:/bin',LC_ALL:'C'}
    });
    const pages=Number(stdout.match(/^Pages:\s+(\d+)\s*$/m)?.[1]);
    if(stderr.trim()||!/^Encrypted:\s+no\s*$/m.test(stdout)||!Number.isInteger(pages))return null;
    return pages;
  }catch(e){
    if(e.code==='ENOENT')throw e; // fail closed if the deployment lacks the parser
    return null;
  }finally{await rm(dir,{recursive:true,force:true})}
}

export async function stagePdf(req,ref,bucket,id,role,revision,uid,reply){
  if(req.method!=='POST')return reply(405);
  if(req.headers['content-type']!=='application/pdf'||req.headers['content-encoding'])return reply(415);
  if(!['none','preview','contents'].includes(role)||!Number.isSafeInteger(revision)||revision<1)return reply(400);
  const length=req.headers['content-length'];
  if(length!==undefined&&(!/^\d+$/.test(length)||Number(length)>limit))return reply(413);
  const state=(await ref.get()).data();
  if(state?.revision!==revision||!state.draft)return reply(409);
  const d=state.draft;
  try{validate(d,id,true)}catch{return reply(422)}
  const hash=role==='none'?d.sha256:d[role+'Sha256'];
  let bytes=0;
  const chunks=[];
  for await(const part of req){
    const chunk=Buffer.isBuffer(part)?part:Buffer.from(part);
    bytes+=chunk.length;
    if(bytes>limit)return reply(413);
    chunks.push(chunk);
  }
  if(length!==undefined&&Number(length)!==bytes)return reply(400);
  const data=Buffer.concat(chunks,bytes);
  if(!/^%PDF-\d\.\d/.test(data.subarray(0,8).toString('ascii'))||
    !/%%EOF\s*$/.test(data.subarray(-1024).toString('latin1'))||
    createHash('sha256').update(data).digest('hex')!==hash)return reply(422);
  const pages=await pageCount(data);
  if(pages!==(role==='none'?d.pages:role==='preview'?6:1))return reply(422);
  const stillCurrent=async()=>{
    const now=(await ref.get()).data();
    return now?.revision===revision&&isDeepStrictEqual(now.draft,d);
  };
  if(!await stillCurrent())return reply(409);
  const file=bucket.file(['editions',id,d.version,role,hash+'.pdf'].join('/'));
  try{
    await file.save(data,{resumable:false,validation:'crc32c',preconditionOpts:{ifGenerationMatch:0},
      metadata:{contentType:'application/pdf',cacheControl:'private, no-store',metadata:{revision:String(revision),operator:uid,pages:String(pages)}}});
  }catch(e){
    if(Number(e.code)!==412)throw e;
  }
  const stored=await readFile(bucket,d,role);
  if(stored.length!==bytes)return reply(422);
  if(!await stillCurrent())return reply(409);
  console.info('Private edition verified',{id,role,revision,bytes,pages});
  return reply(200,{role,revision,sha256:hash,bytes,pages,version:d.version});
}
