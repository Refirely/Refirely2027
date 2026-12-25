import assert from 'node:assert/strict';
import {INITIAL_COUNTRIES as all} from '../src/data/countries';
import {guidance} from '../src/data/relocation';
import {mergeResearch} from '../src/utils/countryResearch';
import history from '../src/data/editionHistory.json';
const pt=all.find(x=>x.id==='portugal')!,co=all.find(x=>x.id==='colombia')!;
for(const destination of all)for(const origin of all){
 const rows=guidance(destination,origin.name,{current:'Colombia',tax:['France','Canada']});
 assert(rows[0].summary.includes(origin.name+' passport'));
 assert(rows[0].summary.includes('Colombia'));
 assert(rows.some(x=>x.summary.includes('France, Canada')));
}
assert(guidance(pt,'Brazil').some(x=>x.sourceUrl?.includes('receitafederal')));
assert(!guidance(pt,'Brazil').some(x=>x.code==='fx'));
assert(guidance(co,'India',{current:'Colombia',tax:[]}).some(x=>x.sourceUrl?.includes('eoibogota')));
const item={sourceHash:history.portugal.hash,date:history.portugal.updated,revision:1,version:'v2.7.1',values:{tagline:'test'}};
const first=mergeResearch([pt],{portugal:item});
assert.equal(first[0].tagline,'test');
assert.equal(mergeResearch(first,{portugal:{...item,values:{},revision:2}})[0].tagline,pt.tagline);
console.log(all.length**2,'routing checks and rollback passed');
