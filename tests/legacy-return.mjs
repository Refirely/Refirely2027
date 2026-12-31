import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../src/components/access/FirebaseAccess.tsx',import.meta.url),'utf8')
const body=source.split('async(id,pw)=>{')[1].split('\n  }:undefined}')[0]
const flag='refirely_app_state_v1_logged_out_explicitly'
const storage=new Map([[flag,'true']])
const auth={currentUser:null}
let finish,calls=0
const run=Function('auth','localStorage','sameSession','registeredAccounts','login','signInWithEmailAndPassword','return async(id,pw)=>{'+body+'}')(
 auth,{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 ()=>assert.equal(auth.currentUser,null),[],()=>({success:false}),async(a,key,pw)=>{
  calls++
  assert.equal(key,'member@example.test')
  assert(!storage.has(flag))
  if(pw==='invalid')throw Error('invalid')
  return new Promise(resolve=>{finish=()=>resolve({user:auth.currentUser={uid:'member'}})})
 })
await assert.rejects(run('member@example.test','invalid'))
assert.equal(storage.get(flag),'true')
await assert.rejects(run('unknown','invalid'))
let done=false
const p=run(' Member@example.test ','fixture').then(()=>done=true)
await Promise.resolve()
assert(!done)
finish()
await p
assert(done&&!storage.has(flag))
assert.equal(calls,2)
console.log('Logout restoration, delayed Firebase success and unknown username passed')
