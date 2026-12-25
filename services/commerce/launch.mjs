import {createHmac} from 'node:crypto';
import {reserve,signed} from './live-orders.mjs';
import {edition} from './live-catalog.mjs';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('./published-editions.json',import.meta.url)));
export const master=Object.keys(catalog).find(id=>catalog[id].variant==='none'&&catalog[id].version==='v2.12');
export function eligible(mode,user){
 return !!user?.email_verified && (mode==='public'||(mode==='single'&&user.email?.toLowerCase()==='ganesh.photolife@gmail.com'));
}
export async function start({env,user,db,orders,api,pdf}){
 const mode=env.PORTUGAL_OFFER;
 if(!eligible(mode,user))return null;
 edition(master,true);
 await pdf({editionId:master});
 const lock=db.collection('launchReservations').doc(mode==='single'?'single-v212':user.uid);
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
   if(!['attempted','created'].includes(remote.status)||remote.amount_paid!==0)return null;
 }else{
   ({id}=await reserve(user,orders,api,master));
   await lock.update({id});
 }
 const expires=Date.now()+300000;
 const ticket=createHmac('sha256',env.KEY_SECRET).update('launch:'+id+':'+expires).digest('hex');
 return {id,expires,ticket};
}
export async function pay(req,res,env,orders,reply){
 if(!['single','public'].includes(env.PORTUGAL_OFFER))return reply(403);
 let body='';
 for await(const chunk of req){body+=chunk;if(body.length>1024)return reply(413)}
 const {id,expires,ticket}=Object.fromEntries(new URLSearchParams(body));
 if(!/^order_[A-Za-z0-9]+$/.test(id)||!(+expires>Date.now())||!signed('launch:'+id+':'+expires,ticket,env.KEY_SECRET))return reply(403);
 const row=(await orders.doc(id).get()).data();
 if(!row||row.editionId!==master||row.amount!==99900||row.payment||!eligible(env.PORTUGAL_OFFER,{email:row.email,email_verified:true})||!/^rzp_live_[A-Za-z0-9]+$/.test(env.KEY_ID))return reply(403);
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin'});
 res.end(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>ReFIREly | Portugal Master</title>
 <style>body{font:18px/1.6 system-ui;background:#102442;color:white;margin:10vh auto;padding:24px;max-width:540px}a{color:#78eee0}button{font:inherit;background:#78eee0;padding:12px 24px;border:0;border-radius:12px;cursor:pointer}</style>
 ReFIREly · India launch offer<h1>Portugal Master</h1>41-page PDF · ₹999 total · One-time payment<p id="msg">Your protected download will appear in My Library after payment confirmation.</p>
 <button id="pay">Pay ₹999 securely</button><p><a href="https://refirely.com/dashboard">Return to My Library</a></p>
 <script src="https://checkout.razorpay.com/v1/checkout.js"></script><script>
 const button=document.getElementById('pay');
 button.onclick=()=>{if(!window.Razorpay){document.getElementById('msg').textContent='Checkout unavailable. Check My Library before retrying.';return}
 const checkout=new Razorpay({key:'${env.KEY_ID}',order_id:'${id}',amount:99900,currency:'INR',name:'ReFIREly',description:'Portugal Master PDF',theme:{color:'#0f766e'},handler:()=>{document.getElementById('msg').textContent='Waiting for payment confirmation. Open My Library and refresh purchases. Do not pay again.';button.remove()},modal:{ondismiss:()=>button.disabled=false}});
 button.disabled=true;checkout.open()};
 </script>`);
}
