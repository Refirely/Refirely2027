import React,{useEffect,useState} from 'react';
import {auth} from '../firebase';
import {accountOrigin} from './AccountLibrary';
import {useApp} from '../context/AppContext';

export function PortugalOffer(){
 const {loginWithGoogle}=useApp();
 const [buyer,setBuyer]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 useEffect(()=>{
   if(!accountOrigin)return;
   let current=true;
   const stop=auth.onAuthStateChanged(async user=>{
     setBuyer(''); setBusy(false);setMessage('');
     try {
       if(user?.emailVerified){
         const r=await fetch(accountOrigin+'/api/portugal-offer',{headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error'});
         if(current&&auth.currentUser?.uid===user.uid&&r.ok&&(await r.json()).available)setBuyer(user.uid);
       }else if(!user&&current&&(await (await fetch(accountOrigin+'/health')).json()).checkout&&current&&!auth.currentUser)setBuyer('login');
     }catch{ /* No offer when the service is unavailable. */ }
   });
   return ()=>{current=false;stop()};
 },[]);
 if(!buyer)return null;
 async function checkout(){
   if(buyer==='login'){await loginWithGoogle();return}
   const user=auth.currentUser;
   if(!user||user.uid!==buyer||busy)return;
   setBusy(true);
   try{
     const r=await fetch(accountOrigin+'/api/portugal-offer',{method:'POST',headers:{Authorization:'Bearer '+await user.getIdToken()},redirect:'error'});
     if(!r.ok||auth.currentUser?.uid!==buyer)throw Error();
     const result=await r.json();
     const form=document.createElement('form');
     form.action=accountOrigin+'/launch/pay';form.method='post';
     for(const name of ['id','ticket','expires']){
       const input=document.createElement('input');input.type='hidden';input.name=name;input.value=result[name];form.append(input);
     }
     document.body.append(form);form.submit();
   }catch{setMessage('Check My Library before retrying. For help email hola@refirely.com.');setBusy(false)}
 }
 return <section id="portugal-offer" className="rounded-2xl bg-white text-slate-900 p-5 space-y-3">
 <p className="font-bold text-teal-800">India launch offer · Portugal Master</p>
 <p>₹999 total · One-time purchase · 41-page PDF</p>
 <p className="text-sm">Standard edition without nationality supplements. Download from My Library after payment. We’ll email your access link.</p>
 <button type="button" disabled={busy} onClick={checkout} className="bg-teal-800 text-white font-bold px-5 py-3 rounded-xl">{buyer==='login'?'Sign in to buy':busy?'Opening checkout…':'Continue to Razorpay · ₹999'}</button>
 <p role="status">{message}</p><a className="underline" href="/dashboard">My Library</a>
 </section>;
}
