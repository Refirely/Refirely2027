import {randomUUID,createHash} from 'node:crypto';
// Only fields exposed by the verified editor can be published. No arbitrary object paths.
const fields={
 tagline:280,overview:12000,'visa.retirementVisaName':350,
 'costOfLiving.monthlyBudgetSingleUSD':[1,1000000],
 'costOfLiving.monthlyBudgetCoupleUSD':[1,1000000],
 'visa.minimumIncomeUSD':[0,10000000],
 'lifestyle.healthcareScore':[0,100],'lifestyle.safetyScore':[0,100],
 'climate.annualSunnyDays':[0,366]
};
function check(ok,status=400){if(!ok)throw Object.assign(Error('Invalid revision'),{status})}
export function validate(values){
 check(values && typeof values==='object'&&!Array.isArray(values)&&Object.keys(values).length);
 for(const [key,value] of Object.entries(values)){
  check(Object.hasOwn(fields,key));
  const rule=fields[key];
  if(typeof rule==='number')check(typeof value==='string'&&value.trim()&&value.length<=rule&&!/[<>\x00]/.test(value));
  else check(Number.isFinite(value)&&value>=rule[0]&&value<=rule[1]);
 }
}
export async function stage(bucket,id,input,row){
 check(row&&row.token===input.token&&row.sourceHash===input.sourceHash,409);
 const {version,date,files}=input.archive||{};
 check(version===row.baseVersion+'.'+(row.revision+1)&&date===new Date().toISOString().slice(0,10),409);
 check(input.action==='publish'?!!row.draft:!row.draft&&Number.isSafeInteger(input.revision)&&input.revision>=0&&input.revision<row.revision);
 const names=['master','preview','contents'];
 const buffers=names.map(k=>{
  check(typeof files?.[k]==='string');
  const bytes=Buffer.from(files[k],'base64');
  check(bytes.length>1024&&bytes.subarray(0,5).toString()==='%PDF-'&&bytes.subarray(-32).toString().includes('%%EOF'));
  return bytes;
 });
 const prefix='research-review/'+id+'/'+version+'/'+randomUUID();
 const objects={};
 for(const [i,k] of names.entries()){
  const object=prefix+'/'+k+'.pdf';
  await bucket.file(object).save(buffers[i],{resumable:false,validation:'crc32c',preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/pdf',cacheControl:'private,no-store'}});
  objects[k]={object,sha256:createHash('sha256').update(buffers[i]).digest('hex')};
 }
 return {version,date,objects};
}
export function store(db,bucket){
 const base=db.collection('countryResearch'), publicRef=db.collection('researchPublic').doc('current');
 const summary=data=>({revision:data.revision,values:data.values,date:data.date,version:data.version,sourceHash:data.sourceHash});
 const refFor=id=>{check(/^[a-z0-9-]{1,65}$/.test(id));return base.doc(id)};
 return {
 async published(){return (await publicRef.get()).data()?.changes||{}},
 async read(id){
  const ref=refFor(id),row=(await ref.get()).data();check(row,404);
  const old=await ref.collection('versions').orderBy('revision','desc').limit(20).get();
  return {...row,history:old.docs.map(d=>d.data())};
 },
 async write(id,input,uid){
  const ref=refFor(id);
  const archive=['publish','restore'].includes(input.action)?await stage(bucket,id,input,(await ref.get()).data()):null;
  await db.runTransaction(async tx=>{
   const row=(await tx.get(ref)).data();check(row,404);
   check(input.token===row.token&&input.sourceHash===row.sourceHash,409);
   const audit={editor:uid,edited:new Date().toISOString(),token:row.token+1};
   if(input.action==='draft'){
    validate(input.values);
    tx.update(ref,{...audit,draft:{...row.values,...input.values}});return;
   }
   if(input.action==='discard'){tx.update(ref,{...audit,draft:null});return}
   let values=row.draft;
   if(input.action==='restore'){
    check(!row.draft&&Number.isSafeInteger(input.revision)&&input.revision>=0);
    values=(await tx.get(ref.collection('versions').doc(String(input.revision)))).data()?.values;
   }else check(input.action==='publish');
   check(values&&JSON.stringify(values)!==JSON.stringify(row.values));
   if(Object.keys(values).length)validate(values);
   const current=await tx.get(publicRef);
   const revision=row.revision+1,date=archive.date;
   const next={...row,...audit,archive,revision,date,values,draft:null,version:row.baseVersion+'.'+revision};
   const changes={...current.data()?.changes,[id]:summary(next)};
   check(Buffer.byteLength(JSON.stringify(changes))<870000,413);
   tx.create(ref.collection('versions').doc(String(row.revision)),{...summary(row),archive:row.archive??null});
   tx.set(ref,next);tx.set(publicRef,{changes});
  });
 }
 };
}
export async function countryApi(db,req,reply,user,bucket){
 try{
  const id=req.url.split('/').at(-1),service=store(db,bucket);
  if(req.method==='POST'){
   let body='',size=0;req.setEncoding('utf8');
   for await(const chunk of req){size+=Buffer.byteLength(chunk);check(size<28000000,413);body+=chunk}
   await service.write(id,JSON.parse(body),user.uid);
  }
  return reply(200,await service.read(id));
 }catch(err){return reply(err.status|| (err instanceof SyntaxError?400:503))}
}
