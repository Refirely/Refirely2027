import assert from 'node:assert/strict';
const plans=['monthly','annual'];
const base={revision:0,monthly:true,annual:true,rules:[]};
export function validate(config){
 assert(Number.isSafeInteger(config.revision)&&config.revision>=0);
 assert(plans.every(p=>typeof config[p]==='boolean'));
 assert(Array.isArray(config.rules)&&config.rules.length<=100);
 const seen=new Set();
 const rules=config.rules.map(({code,country,currency,percent,start,end,enabled,automatic})=>{
  assert(typeof code==='string'&&/^[A-Z0-9_-]{3,24}$/.test(code)&&!seen.has(code));
  seen.add(code);
  assert(['all','portugal','spain','thailand'].includes(country)&&['all','INR','USD','EUR'].includes(currency));
  assert(Number.isInteger(percent)&&percent>=1&&percent<=90);
  assert(typeof enabled==='boolean'&&typeof automatic==='boolean');
  for(const v of [start,end])assert(typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&new Date(v).toISOString().slice(0,10)===v);
  assert(start<=end);
  return {code,country,currency,percent,start,end,enabled,automatic};
 });
 return {revision:config.revision+1,monthly:config.monthly,annual:config.annual,rules};
}
export function selectDiscount(rules,id,{currency,amount},code='',now=Date.now()){
 const today=new Date(now+19800000).toISOString().slice(0,10);
 const active=rules.filter(r=>r.enabled&&r.start<=today&&r.end>=today&&
   ['all',id].includes(r.country)&&['all',currency].includes(r.currency));
 if(code&&!active.some(r=>!r.automatic&&r.code===code))return false;
 const best=active.filter(r=>r.automatic||r.code===code).sort((a,b)=>b.percent-a.percent)[0];
 if(!best)return null;
 const discounted=Math.round(amount*(100-best.percent)/100);
 if(discounted<100)return false;
 return {code:best.code,percent:best.percent,amount:discounted,original:amount,currency};
}
export const configRef=db=>db.collection('commerceSettings').doc('campaigns');
export const settings=async db=>(await configRef(db).get()).data()??base;
export async function manageCampaigns(db,user,admin,req,reply,operations){
 if(operations&&!admin)return reply(403);
 const ref=configRef(db),list=db.collection('membershipInterest');
 if(req.method==='GET'){
  const cfg=await settings(db);
  if(!operations)return reply(200,{monthly:cfg.monthly,annual:cfg.annual,plan:(await list.doc(user.uid).get()).data()?.plan??null});
  return reply(200,{config:cfg,people:(await list.orderBy('joined','desc').get()).docs.map(d=>d.data())});
 }
 const parts=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>32768)return reply(413);parts.push(chunk)}
 let data;
 try{
  data=JSON.parse(Buffer.concat(parts).toString());
  if(operations)data=validate(data);
  else assert(data.plan===null||plans.includes(data.plan));
 }catch{return reply(400)}
 const ok=await db.runTransaction(async tx=>{
  const cfg=(await tx.get(ref)).data()??base;
  if(operations){
   if(cfg.revision+1!==data.revision)return false;
   tx.set(ref,data);
   tx.create(ref.collection('history').doc(String(data.revision)),{...data,by:user.uid,at:Date.now()});
  }else{
   const member=list.doc(user.uid);
   if(data.plan===null)tx.delete(member);
   else if(cfg[data.plan])tx.set(member,{email:user.email,plan:data.plan,joined:Date.now()});
   else return false;
  }
  return true;
 });
 return reply(ok?200:409,{ok});
}
