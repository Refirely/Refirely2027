import assert from 'node:assert/strict'
import {profiles,life,shortlist,ages} from '../src/data/lifestyle'
import {places} from '../src/data/shortlist'
const original=JSON.stringify(places)
for(const [i] of profiles.entries())for(const [j] of ages.entries()){
 const rows=shortlist(i,j)
 assert.equal(new Set(rows.map(x=>x.p.id)).size,15)
 assert.equal(rows[0].rank,1)
 for(const {p,a,rank} of rows){
  assert.equal(a,life(p.id))
  assert(a.ratios[j]>0)
  if(i!==0)assert(rank>0)
  if(i!==7&&i!==8)assert.equal(rank,shortlist(i).find(x=>x.p.id===p.id)?.rank)
 }
}
assert(shortlist(3,0,Array(8).fill(0)).every(x=>!x.rank))
assert.equal(shortlist(0).find(x=>x.p.id==='vietnam')?.rank,0)
assert.equal(JSON.stringify(places),original)
console.log('Passed',profiles.length,ages.length)
