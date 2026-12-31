// Bundle with esbuild --external:node:* --platform=browser --bundle --format=esm before running with Node (phone credentials require the web SDK).
// Run only with the local Firebase Auth emulator. No customer data or real SMS.
import assert from 'node:assert/strict'
import {initializeApp} from 'firebase/app'
import {initializeAuth,inMemoryPersistence,connectAuthEmulator,GoogleAuthProvider,PhoneAuthProvider,signInWithCredential,linkWithCredential,signOut} from 'firebase/auth'
const projectId='demo-refirely',origin='http://127.0.0.1:9099'
const app=initializeApp({projectId,apiKey:'demo-only',authDomain:'localhost'})
const auth=initializeAuth(app,{persistence:inMemoryPersistence})
connectAuthEmulator(auth,origin,{disableWarnings:true})
const stamp=Date.now().toString()
function google(tag){
 const id=tag+stamp
 return GoogleAuthProvider.credential(JSON.stringify({sub:id,email:id+'@example.com',email_verified:true,iss:'https://accounts.google.com',aud:'demo-only'}))
}
async function sms(n){
 const phoneNumber='+919'+n+stamp.slice(-8)
 const result=await fetch(origin+'/identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=demo-only',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({phoneNumber})})
 const {sessionInfo}=await result.json()
 assert(sessionInfo)
 const {verificationCodes}=await (await fetch(origin+'/emulator/v1/projects/'+projectId+'/verificationCodes')).json()
 const {code}=verificationCodes.find(x=>x.sessionInfo===sessionInfo)
 return PhoneAuthProvider.credential(sessionInfo,code)
}
const uid=()=>auth.currentUser.uid
await signInWithCredential(auth,google('original'))
const first=uid(),entitlements=new Map([[first,'fixture-guide']])
await linkWithCredential(auth.currentUser,await sms(1))
assert.equal(uid(),first)
await signOut(auth)
await signInWithCredential(auth,await sms(1))
assert.equal(entitlements.get(uid()),'fixture-guide')
assert.equal(auth.currentUser.emailVerified,true)
await signOut(auth)
await signInWithCredential(auth,await sms(2))
const second=uid()
assert.notEqual(first,second)
await linkWithCredential(auth.currentUser,google('second'))
assert.equal(uid(),second)
await signOut(auth)
await signInWithCredential(auth,google('second'))
assert.equal(uid(),second)
await signInWithCredential(auth,google('third'))
const third=uid()
await assert.rejects(linkWithCredential(auth.currentUser,await sms(1)),e=>['auth/credential-already-in-use','auth/account-exists-with-different-credential'].includes(e.code))
assert.equal(uid(),third)
assert.equal(entitlements.has(third),false)
await signOut(auth)
console.log('Both linking directions, original UID access and conflict isolation passed')
