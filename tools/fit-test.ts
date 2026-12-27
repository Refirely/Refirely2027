import {fit,weights,calculate} from '../src/data/destinationFit'
import assert from 'node:assert/strict'
for(const i of [1,2] as const)assert.equal(weights.reduce((s,row)=>s+row[i],0),100)
assert.equal(fit('italy'),undefined)
assert.equal(fit('toString'),undefined)
for(const [id,a,b] of [['indonesia',58,60],['vietnam',52,57],['philippines',61,52]] as const){
 const d=fit(id)!
 assert.equal(d.retiree.score,a)
 assert.equal(d.nomad.score,b)
 assert.equal(d.retiree.covered,65)
 assert.ok(d.sources.every(([label,url])=>label&&url.startsWith('https://')))
}
const all=weights.map(()=>100)
assert.equal(calculate(all,'nomad').score,100)
assert.equal(calculate(all.map((v,i)=>i===3?null:v),'retiree').score,null)
assert.equal(calculate([0,null,null,0,0,null,null,null],'retiree').score,null)
assert.equal(calculate([0,0,null,0,0,null,null,null],'nomad').score,0)
assert.throws(()=>calculate(all.map(()=>NaN),'retiree'))
console.log('Scoring checks passed')
