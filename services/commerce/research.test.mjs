import test from 'node:test';
import assert from 'node:assert/strict';
import {research} from './research.mjs';
import {hash} from './orders.mjs';
test('private research checks access twice, topic scope and integrity',async()=>{
  const data=Buffer.from(JSON.stringify({id:'portugal',visa:'test',healthcare:'second'}));
  let end=Date.now()+60000,reads=0,block=false,corrupt=false;
  const get=research({orders:{onlineUntil:async uid=>uid==='owner'?end:0},
    standard:{activeUntil:async uid=>uid==='member'?end:0},
    index:[{id:'portugal',sha256:hash(data)}],read:async()=>{
      reads++;
      if(block)end=0;
      return corrupt?Buffer.from('bad'):data;
    }});
  await assert.rejects(get('other','portugal','visa'));
  await assert.rejects(get('owner','portugal','all'));
  await assert.rejects(get('member','spain','visa'));
  assert.equal(reads,0);
  assert.deepEqual(await get('owner','portugal','visa'),{text:'test',end});
  assert.deepEqual(await get('member','portugal','healthcare'),{text:'second',end});
  corrupt=true;
  await assert.rejects(get('member','portugal','visa'));
  corrupt=false;block=true;
  await assert.rejects(get('owner','portugal','visa'));
});
