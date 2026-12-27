import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plans, simpleOrders, topics} from '../src/components/exploreOptions'
const source=readFileSync('src/components/DirectoryExplorer.tsx','utf8')
const legacy=source.split('const SORT_CHOCO_CHIPS')[1].split('];')[0]
const ids=Array.from(legacy.matchAll(/value: '([^']+)'/g),m=>m[1])
assert.equal(ids.length,16)
const keys=[...plans,...simpleOrders,...topics.flatMap(([,items])=>[...items])].map(([key])=>key)
const series=(name:string,n:number)=>Array.from({length:n},(_,i)=>name+i)
assert.equal(simpleOrders.length,7)
assert.deepEqual(keys.sort(),[...ids,...series('rank',12),...series('life',14)].sort())
console.log('42 distinct options preserved')
