import React,{useRef,useEffect,useState} from 'react'
import {signInWithEmailAndPassword,verifyBeforeUpdateEmail,getIdTokenResult,linkWithPopup,linkWithPhoneNumber,RecaptchaVerifier,signInWithPhoneNumber,reauthenticateWithPopup,User} from 'firebase/auth'
import {auth,googleProvider} from '../../firebase'
import {useApp} from '../../context/AppContext'
import {Access} from './Access'

export const indiaAccess=import.meta.env.VITE_INDIA_ACCESS==='true'
export function FirebaseAccess({manage=false,modal=false}:{manage?:boolean;modal?:boolean}){
 const {firebaseUser,isAuthenticated,isFirebaseSyncing,currentUserId,registeredAccounts,login,loginWithGoogle,isOwnerAdmin,authModalPrompt,completeAuthModalSuccess,setIsAuthModalOpen}=useApp()
 const captcha=useRef<RecaptchaVerifier|null>(null)
 const [delivery,setDelivery]=useState('')
 const [sending,setSending]=useState(false)
 const [message,notify]=useState('')
 useEffect(()=>()=>{captcha.current?.clear();captcha.current=null},[])
 // OTP confirmation may precede Firestore profile resolution. Never resume
 // a checkout or saved trip against guest state or a different session.
 const [pendingUid,setPendingUid]=useState('')
 useEffect(()=>{
   if(!modal||!pendingUid||isFirebaseSyncing)return
   if(auth.currentUser?.uid!==pendingUid){
     setPendingUid('')
     notify('Your session changed. Sign in again to continue.')
     return
   }
   if(firebaseUser?.uid===pendingUid&&isAuthenticated&&currentUserId!=='guest'){
     setPendingUid('')
     completeAuthModalSuccess()
   }
 },[modal,pendingUid,isFirebaseSyncing,firebaseUser,isAuthenticated,currentUserId,completeAuthModalSuccess])
 const account=manage?firebaseUser:null
 const owner=account?.email?.toLowerCase()==='ganesh.indireddy@gmail.com'
 if(!indiaAccess||manage&&(!account||owner||isOwnerAdmin))return null
 function sameSession(){
   if(auth.currentUser!==account)throw Error('Session changed')
 }
 async function recent(user:User){
   sameSession()
   const token=await getIdTokenResult(user)
   if(Date.now()-Date.parse(token.authTime)>300000){
     if(!user.providerData.some(p=>p.providerId==='google.com'))throw {code:'auth/requires-recent-login'}
     await reauthenticateWithPopup(user,googleProvider)
   }
   sameSession()
 }
 async function linked(user:User){
   if(!account||user.uid!==account.uid)throw Error('Account changed')
   sameSession()
   await user.getIdToken(true)
   sameSession()
   notify('Login method linked. Your account ID has not changed.')
 }
 return <><Access key={account?.uid+message}
  linked={account?{phone:!!account.phoneNumber,google:account.providerData.some(p=>p.providerId==='google.com'),emailVerified:account.emailVerified}:undefined}
  prompt={modal?authModalPrompt?.title:undefined}
  close={modal?()=>setIsAuthModalOpen(false):undefined}
  onDone={modal?()=>{
    const uid=auth.currentUser?.uid
    if(uid)setPendingUid(uid)
    else completeAuthModalSuccess()
  }:undefined}
  legacy={registeredAccounts.some(a=>!!a.password && a.profile.role!=='admin') ? async(id,pw)=>{
    sameSession()
    const key=id.trim().toLowerCase()
    if(!key||!pw.trim()||key==='ganesh.indireddy@gmail.com')throw Error('Sign in failed')
    const local=registeredAccounts.find(a=>a.email.toLowerCase()===key||
      a.id.toLowerCase()===key||a.username?.toLowerCase()===key)
    if(local?.password||!key.includes('@')){
      if(!login(id,pw).success)throw Error('Sign in failed')
      return
    }
    const flag='refirely_app_state_v1_logged_out_explicitly'
    const wasOut=localStorage.getItem(flag)==='true'
    localStorage.removeItem(flag)
    try{
      const result=await signInWithEmailAndPassword(auth,key,pw)
      if(result.user.uid!==auth.currentUser?.uid)throw Error('Session changed')
    }catch(error){
      if(wasOut&&!auth.currentUser)localStorage.setItem(flag,'true')
      throw error
    }
  }:undefined}
  google={async()=>{
    sameSession()
    if(account){
      await recent(account)
      const result=await linkWithPopup(account,googleProvider)
      await linked(result.user)
    }else if(!(await loginWithGoogle()).success)throw Error('Sign in failed')
  }}
  send={async(number,element)=>{
    if(!/^\+91[6-9]\d{9}$/.test(number))throw Error('India only')
    sameSession()
    if(account)await recent(account)
    const until=Number(sessionStorage.getItem('rf.sms.next')||0)
    if(until>Date.now())throw {code:'auth/too-many-requests'}
    captcha.current?.clear()
    const verifier=new RecaptchaVerifier(auth,element,{size:'invisible'})
    captcha.current=verifier
    try{
      const pending=account?await linkWithPhoneNumber(account,number,verifier):await signInWithPhoneNumber(auth,number,verifier)
      sessionStorage.setItem('rf.sms.next',String(Date.now()+60000))
      return async code=>{
        sameSession()
        if(!account)localStorage.removeItem('refirely_app_state_v1_logged_out_explicitly')
        const result=await pending.confirm(code)
        if(account)await linked(result.user)
        else if(result.user.uid!==auth.currentUser?.uid)throw Error("Session changed")
      }
    }finally{if(captcha.current===verifier){verifier.clear();captcha.current=null}}
  }}/>
  {account&&!account.emailVerified&&<form className="mx-auto max-w-lg p-4" onSubmit={async e=>{
    e.preventDefault()
    if(sending)return
    setSending(true)
    try{
      await recent(account)
      await verifyBeforeUpdateEmail(account,delivery.trim())
      notify('Check your inbox for the verification link. Open it, then refresh this page before checkout.')
    }catch{notify('Could not verify this address. Sign in again using the original method and retry.')}
    finally{setSending(false)}
  }}>
   <label>Delivery email for purchases
    <input required type="email" autoComplete="email" className="block border rounded-lg p-3 w-full" value={delivery} onChange={e=>setDelivery(e.target.value)}/>
   </label>
   <button disabled={sending} className="p-3 font-bold text-teal-800">Verify delivery email</button>
  </form>}
  {message&&<p role="status">{message}</p>}</>
}
