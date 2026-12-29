import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
import vm from 'node:vm'
const src=readFileSync('src/components/OrderDesk.tsx','utf8')
const part=src.slice(src.indexOf('export async function fetchOrders'),src.indexOf('export function useOrders')).replace('export ','')
const code=ts.transpile(part,{target:ts.ScriptTarget.ES2022})
for(const statuses of [[200],[401,200],[401,401],[403],[503]]){
 test('orders '+statuses.join(' then '),async()=>{
  const calls=[]
  const fetch=async()=>{const status=statuses[calls.length-1];return {ok:status===200,status,json:async()=>({records:[]})}}
  const request=vm.runInNewContext(code+';fetchOrders',{fetch})
  const status=await request({getIdToken:async force=>calls.push(force)},'','',{}).then(()=>200,e=>Number(e.message))
  assert.equal(status,statuses.at(-1))
  assert.deepEqual(calls,statuses.length===1?[false]:[false,true])
 })
}
