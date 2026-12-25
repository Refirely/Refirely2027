import {reserve} from './live-orders.mjs';
import {edition} from './live-catalog.mjs';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('./published-editions.json',import.meta.url)));
export const master=Object.keys(catalog).find(id=>catalog[id].variant==='none'&&catalog[id].version==='v2.12');
export function eligible(mode,user,adminUid){
 if(mode==="owner-once")return !!adminUid && user?.uid===adminUid && user.email_verified===true && user.email?.toLowerCase()==="ganesh.indireddy@gmail.com";
 return !!user?.email_verified && (mode==='public'||(mode==='single'&&user.email?.toLowerCase()==='ganesh.photolife@gmail.com'));
}
export async function start({env,user,db,orders,api,pdf}){
 const mode=env.PORTUGAL_OFFER;
 if(!eligible(mode,user,env.ADMIN_UID))return null;
 if(mode==='owner-once'){
   const previous=(await db.collection('launchReservations').doc('single-v212').get()).data();
   if(!previous||!/^order_[a-zA-Z0-9]+$/.test(previous.id))return null;
   const before=(await orders.doc(previous.id).get()).data();
   if(before?.state!=='Failed'||before.payment||before.editionId!==master)return null;
   const remote=await api('orders/'+previous.id);
   const attempts=await api('orders/'+previous.id+'/payments');
   if(remote.id!==previous.id||remote.amount_paid!==0||remote.amount!==99900||remote.currency!=='INR'||
      !attempts.items?.length||attempts.items.length!==remote.attempts||
      !attempts.items.every(p=>p.order_id===previous.id&&p.status==='failed'&&!p.captured))return null;
 }
 edition(master,true);
 await pdf({editionId:master});
 const lock=db.collection('launchReservations').doc(mode==='owner-once'?'owner-once-v212':mode==='single'?'single-v212':user.uid);
 const prior=await db.runTransaction(async tx=>{
   const existing=await tx.get(lock);
   if(existing.exists)return existing.data();
   tx.create(lock,{uid:user.uid,created:Date.now()});
   return null;
 });
 let id=prior?.id;
 if(prior){
   if(!id||prior.uid!==user.uid)return null;
   const row=(await orders.doc(id).get()).data();
   if(row?.uid!==user.uid||row.editionId!==master||row.payment||!['Failed','Pending'].includes(row.state))return null;
   const remote=await api('orders/'+id);
   if(remote.status!=='created'||remote.amount_paid!==0||remote.attempts!==0)return null;
 }else{
   ({id}=await reserve(user,orders,api,master));
   await lock.update({id});
 }
 if(!/^rzp_live_[A-Za-z0-9]+$/.test(env.KEY_ID))throw Error('Missing live publishable key');
 return {id,key:env.KEY_ID,amount:99900,currency:'INR',sdk:'https://checkout.razorpay.com/v1/checkout.js'};
}
