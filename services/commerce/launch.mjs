import {randomUUID} from 'node:crypto';
import {release} from './releases.mjs';
import {reserve,price,storedPrice} from './live-orders.mjs';
import {edition} from './live-catalog.mjs';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('./published-editions.json',import.meta.url)));
const active=Object.keys(catalog).filter(id=>id.startsWith('portugal/') && catalog[id].variant==='none' && catalog[id].onSale===true);
if(active.length!==1)throw Error('Expected one active Portugal edition');
export const master=active[0];
export const portugalOrder=row=>typeof row?.editionId==='string' && row.editionId.startsWith('portugal/') && Object.hasOwn(catalog,row.editionId);
export function eligible(mode,user,adminUid){
 if(mode==="owner-once")return !!adminUid && user?.uid===adminUid && user.email_verified===true && user.email?.toLowerCase()==="ganesh.indireddy@gmail.com";
 return !!user?.email_verified && (mode==='public'||(mode==='single'&&user.email?.toLowerCase()==='ganesh.photolife@gmail.com'));
}
export async function start({env,user,db,orders,api,pdf,billingCountry,product,productRef,revision,snapshot,discount=null}){
 const mode=env.PORTUGAL_OFFER;
 if(!eligible(mode,user,env.ADMIN_UID))return null;
 if(mode!=='public')billingCountry='IN';
 const quote=discount?{amount:discount.amount,currency:discount.currency}:snapshot??price(billingCountry,product);
 if(mode==='public'){
   if(!/^rzp_live_[A-Za-z0-9]+$/.test(env.KEY_ID))throw Error('Missing live publishable key');
   return publicCheckout({user,db,orders,api,pdf,billingCountry,quote,key:env.KEY_ID,product,productRef,revision,snapshot,discount});
 }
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
   ({id}=await reserve(user,orders,api,master,undefined,billingCountry));
   await lock.update({id});
 }
 if(!/^rzp_live_[A-Za-z0-9]+$/.test(env.KEY_ID))throw Error('Missing live publishable key');
 return {id,key:env.KEY_ID,...quote,sdk:'https://checkout.razorpay.com/v1/checkout.js'};
}

export function blocksSale(row){
 return (portugalOrder(row)||!!row.bundle?.some(x=>x.countryId==='portugal')) && (!!row.payment || !['Failed','Pending'].includes(row.state));
}
export async function reusable(id,row,o,api){
 if(o.id!==id||o.receipt!==row.receipt||o.amount!==storedPrice(row).amount||o.currency!==storedPrice(row).currency||o.amount_paid!==0)return false;
 if(o.status==='created'&&o.attempts===0)return true;
 if(o.status!=='attempted'||!Number.isInteger(o.attempts)||o.attempts<1)return false;
 const {items}=await api('orders/'+id+'/payments');
 return Array.isArray(items)&&items.length===o.attempts&&items.every(p=>p.order_id===id&&p.status==='failed'&&!p.captured);
}

// Provider orders keep their original receipt and quote. Never perform
// external writes inside Firestore's retryable transaction callbacks.
export function reservation(db,uid,product){
 return product?db.collection('commerceProducts').doc(product.countryId).collection('reservations').doc(uid):db.collection('launchReservations').doc(uid);
}
export function belongs(row,product){
 return product?row.product?.countryId===product.countryId:portugalOrder(row);
}
export function blocked(row,product){
 return (belongs(row,product)||!!row.bundle?.some(x=>x.countryId===(product?.countryId??'portugal'))) && (!!row.payment||!['Failed','Pending'].includes(row.state));
}
async function publicCheckout({user,db,orders,api,pdf,billingCountry,quote,key,product,productRef,revision,snapshot,discount=null}){
 const ref=reservation(db,user.uid,product);
 const {id:target,item}=product?release(product):{id:master};
 const entries=product?{[target]:item}:undefined;
 const token=randomUUID();
 const prior=await db.runTransaction(async tx=>{
   const snap=await tx.get(ref);
   const old=snap.data()??{};
   if(old.uid && old.uid!==user.uid || old.until>Date.now())return null;
   tx.set(ref,{uid:user.uid,token,until:Date.now()+120000},{merge:true});
   return old;
 });
 if(!prior)return null;
 const ids=new Set([...(prior.ids??[]),...(prior.id?[prior.id]:[])]);
 let released=false;
 try{
   const history=await orders.where('uid','==',user.uid).get();
   const rows=new Map(history.docs.map(d=>[d.id,d.data()]));
   for(const [id,row] of rows){
     if(blocked(row,product))return null;
     // Recover orders persisted before a process interruption.
     if(belongs(row,product) && row.state==='Pending')ids.add(id);
   }
   let selected;
   for(const id of ids){
     const row=rows.get(id);
     if(!row||row.uid!==user.uid||!belongs(row,product)||!/^order_[a-zA-Z0-9]+$/.test(id))return null;
     const q=storedPrice(row);
     if(row.amount!==q.amount||(row.currency??'INR')!==q.currency)return null;
     if(!await reusable(id,row,await api('orders/'+id),api))return null;
     if(row.discount?.code===discount?.code && row.editionId===target && row.amount===quote.amount && (row.billingCountry??'IN')===billingCountry)selected=id;
   }
   edition(target,true,entries);
   await pdf({editionId:target,product:item});
   if(!selected){
     // Bound outstanding gateway orders and verification calls per buyer.
     if(ids.size>=6)return null;
     selected=(await reserve(user,orders,api,target,entries,billingCountry,discount,snapshot)).id;
     ids.add(selected);
   }
   const ok=await db.runTransaction(async tx=>{
     const current=(await tx.get(ref)).data();
     if(product && (await tx.get(productRef)).data()?.revision!==revision)return false;
     if(current.token!==token||current.until<=Date.now()||current.paidOrder)return false;
     for(const id of ids){
       const row=(await tx.get(orders.doc(id))).data();
       if(!row||row.uid!==user.uid||!belongs(row,product)||blocked(row,product))return false;
     }
     tx.update(ref,{id:selected,ids:[...ids],token:null,until:0});
     return true;
   });
   released=ok;
   return ok?{id:selected,key,...quote,sdk:'https://checkout.razorpay.com/v1/checkout.js'}:null;
 }finally{
   if(!released)await db.runTransaction(async tx=>{
     if((await tx.get(ref)).data()?.token===token)tx.update(ref,{token:null,until:0});
   });
 }
}
