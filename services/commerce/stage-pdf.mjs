import {createHash} from 'node:crypto';
import {validate, readFile} from './releases.mjs';

export const limit=24*1024*1024;
export async function stagePdf(req,ref,bucket,id,role,revision,uid,reply){
  if(req.method!=='POST')return reply(405);
  if(req.headers['content-type']!=='application/pdf'||req.headers['content-encoding'])return reply(415);
  if(!['none','preview','contents'].includes(role)||!Number.isSafeInteger(revision)||revision<1)return reply(400);
  const length=Number(req.headers['content-length']);
  if(length>limit)return reply(413);
  const state=(await ref.get()).data();
  if(state?.revision!==revision||!state.draft)return reply(409);
  const d=state.draft;
  try{validate(d,id,true)}catch{return reply(422)}
  const hash=role==='none'?d.sha256:d[role+'Sha256'];
  let bytes=0;
  const chunks=[];
  for await(const chunk of req){
    bytes+=chunk.length;
    if(bytes>limit)return reply(413);
    chunks.push(chunk);
  }
  const data=Buffer.concat(chunks);
  if(!data.subarray(0,5).equals(Buffer.from('%PDF-'))||
    !/%%EOF\s*$/.test(data.subarray(-1024).toString('latin1'))||
    createHash('sha256').update(data).digest('hex')!==hash)return reply(422);
  const file=bucket.file(['editions',id,d.version,role,hash+'.pdf'].join('/'));
  try{
    await file.save(data,{resumable:false,validation:'crc32c',preconditionOpts:{ifGenerationMatch:0},
      metadata:{contentType:'application/pdf',cacheControl:'private, no-store',metadata:{revision:String(revision),operator:uid}}});
  }catch(e){
    if(Number(e.code)!==412)throw e;
  }
  await readFile(bucket,d,role);
  if((await ref.get()).data()?.revision!==revision)return reply(409);
  console.info('Private edition verified',{id,role,revision,bytes});
  return reply(200,{role,revision,sha256:hash});
}
