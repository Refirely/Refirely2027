import test from 'node:test';
import assert from 'node:assert/strict';
import {edition} from './live-catalog.mjs';
test('Only approved original editions can be delivered. Withdrawing sales preserves entitled downloads.',()=>{
 const sha256='b'.repeat(64),id='portugal/v2.5/india/'+sha256;
 const item={sha256,version:'v2.5',variant:'india',pages:45,approved:true,onSale:false};
 assert.throws(()=>edition('portugal-master-rc1'));
 assert.throws(()=>edition(id,true,{[id]:item}));
 assert.equal(edition(id,false,{[id]:item}).object,'editions/'+id+'.pdf');
 assert.throws(()=>edition(id,false,{[id]:{...item,variant:'none'}}));
 assert.throws(()=>edition(id,false,{[id]:{...item,approved:false}}));
});

import {master,blocksSale,belongs} from './launch.mjs';
test('Public document numbering restarts without losing paid access',()=>{
 const old='portugal/v2.12/none/b981b0628fdef602074f5fef88e13aff2ae5c6038bfd0d97d23efaede55c768f';
 assert.equal(edition(old).pages,41);
 assert.throws(()=>edition(old,true));
 assert.equal(edition(master,true).version,'v1.0');
 assert.ok(blocksSale({editionId:old,state:'Ready'}));
 assert.ok(belongs({editionId:old,state:'Pending'}));
});
