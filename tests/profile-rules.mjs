// Local emulator only. No credentials, production requests or customer data.
import {initializeApp,deleteApp} from 'firebase/app'
import {getFirestore,connectFirestoreEmulator,doc,setDoc,getDocFromServer,deleteDoc,collection,getDocs,setLogLevel} from 'firebase/firestore'
import assert from 'node:assert/strict'
setLogLevel('silent')
const apps=[], run=Date.now().toString()
function session(uid,provider='phone'){
 const app=initializeApp({projectId:'demo-refirely',apiKey:'demo-only'},uid+provider)
 apps.push(app)
 const db=getFirestore(app)
 connectFirestoreEmulator(db,'127.0.0.1',8493,uid?{mockUserToken:{sub:uid,firebase:{sign_in_provider:provider,identities:{}}}}:{})
 return db
}
const owner=session('owner'),linked=session('owner','google.com'),other=session('other'),guest=session('')
const ref=(db,id=run)=>doc(db,'savedAccounts',id)
const profile={id:run,userId:'owner',name:'Member',profile:{role:'member'}}
const deny=p=>assert.rejects(p,e=>e.code==='permission-denied')
try{
 await setDoc(ref(owner),profile)
 await setDoc(ref(linked),{name:'Updated'},{merge:true})
 assert.equal((await getDocFromServer(ref(owner))).data().name,'Updated')
 for(const db of [guest,other]){
  await deny(getDocFromServer(ref(db)))
  await deny(getDocs(collection(db,'savedAccounts')))
  await deny(setDoc(ref(db),{...profile,userId:'other'}))
  await deny(deleteDoc(ref(db)))
 }
 await deny(setDoc(ref(owner),{...profile,userId:'other'}))
 await deny(setDoc(ref(owner),{...profile,profile:{role:'admin'}}))
 await deny(setDoc(ref(owner,'usr-p-'+run),{...profile,id:'usr-p-'+run}))
 const root=doc(owner,'users','owner')
 await setDoc(root,{name:'Member',userId:'owner',id:'owner',role:'member'})
 await deny(setDoc(root,{userId:'other'},{merge:true}))
 await deny(getDocFromServer(doc(other,'users','owner')))
 await deny(setDoc(root,{role:'admin'},{merge:true}))
 // Seed historical data through the local emulator's fixture interface only.
 const legacy='usr-p-'+run
 const seed=async(id,extra={})=>{
   const str=stringValue=>({stringValue})
   const map=fields=>({mapValue:{fields}})
   const fields={id:str(id),name:str('Fixture'),profile:map({id:str(id),digitalPassport:map({
     passportNumber:str('P84••••92'),dateOfBirth:str('19••-••-••'),placeOfBirth:str('PRIVATE • REDACTED')
   })}),...extra}
   const r=await fetch('http://127.0.0.1:8493/v1/projects/demo-refirely/databases/(default)/documents/savedAccounts/'+id,
    {method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields})})
   assert.equal(r.ok,true)
 }
 await seed(legacy)
 assert.equal((await getDocFromServer(ref(guest,legacy))).exists(),true)
 await deny(setDoc(ref(other,legacy),profile))
 await seed(legacy+'-private',{email:{stringValue:'fixture@example.com'}})
 await deny(getDocFromServer(ref(guest,legacy+'-private')))
 await deleteDoc(ref(owner))
 console.log('PASS: phone, linked Google, owner updates, isolation, role and ownership guards')
}finally{await Promise.all(apps.map(a=>deleteApp(a)))}
