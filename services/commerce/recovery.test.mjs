import test from 'node:test';
import assert from 'node:assert/strict';
import {deliverOnce,runRecovery,recoveryNeeded} from './recovery.mjs';

const minute=60000;
function fixture(){
  let clock=1700000000000;
  const now=()=>clock;
  const refs=new Map(),calls=[],logs=[];
  function record(id,row){
    const ref={id,get:async()=>({id,ref,data:()=>structuredClone(row)}),
      set:patch=>Object.assign(row,patch),update:async patch=>Object.assign(row,patch)};
    return ref;
  }
  const lock={},maintenance=record('recovery',lock);
  let pending=Promise.resolve();
  const db={
    collection:name=>{assert.equal(name,'commerceMaintenance');return {doc:()=>maintenance}},
    runTransaction(fn){
      const p=pending.then(()=>fn({get:r=>r.get(),set:(r,v)=>r.set(v),update:(r,v)=>r.update(v)}));
      pending=p.catch(()=>{});
      return p;
    }
  };
  const orders={orderBy:key=>{
    assert.equal(key,'__name__');
    let after='';
    return {startAfter(id){after=id;return this},
      limit:n=>({get:async()=>({docs:await Promise.all([...refs.keys()].sort().filter(id=>id>after).slice(0,n).map(id=>refs.get(id).get()))})})};
  }};
  function add(id='order_a',overrides={}){
    const row={state:'Ready',email:'fixture@example.invalid',uid:'fixture',editionId:'fixture',
      created:now()-10*minute,payment:'pay_a',mail:'waiting',...overrides};
    const ref=record(id,row);
    refs.set(id,ref);
    const send=async before=>{await before();calls.push('send');return 'confirmed'};
    const field=row.state==='Refunded'?'refundMail':'mail';
    const attempt=(fn=send)=>deliverOnce({db,ref,row:{...row},state:row.state,field,send:fn,now});
    return {row,ref,attempt};
  }
  const job=(deps={})=>runRecovery({db,orders,now,log:l=>logs.push(l),
    api:async path=>{calls.push(path);return {items:[]}},
    notify:async(ref,event)=>calls.push(event),
    applyPayment:async(ref,id,pay,event)=>calls.push([id,pay,event]),...deps});
  return {add,job,calls,logs,now,lock,tick:m=>{clock+=m*minute}};
}

test('simultaneous triggers, webhook replay and separate refund mail',async()=>{
  const {add,calls}=fixture();
  const a=add();
  await Promise.all([a.attempt(),a.attempt(),a.attempt()]);
  assert.equal(a.row.mail,'sent');
  await a.attempt();
  assert.deepEqual(calls,['send']);
  const b=add('order_b',{state:'Refunded',mail:'sent',refundMail:'waiting'});
  await b.attempt();
  assert.equal(b.row.refundMail,'sent');
  assert.deepEqual(calls,['send','send']);
});

test('backoff for preparation and explicit rejection, then successful replay',async()=>{
  const {add,now,tick,calls}=fixture();
  const {row,attempt}=add();
  await assert.rejects(attempt(async()=>{throw Error('token refresh failed')}));
  assert.equal(row.mail,'waiting');
  assert.equal(recoveryNeeded(row,now()),false);
  await attempt();
  assert.deepEqual(calls,[]);
  tick(5);
  assert.equal(recoveryNeeded(row,now()),true);
  await assert.rejects(attempt(async before=>{await before();throw Object.assign(Error(),{rejected:true})}));
  assert.equal(row.mailAfter-now(),15*minute);
  tick(15);
  await attempt();
  assert.deepEqual(calls,['send']);
  assert.equal(row.mail,'sent');
});

test('uncertain Gmail submission never retries, backoff exhausts after five attempts',async()=>{
  const {add,tick,calls}=fixture();
  const a=add();
  await assert.rejects(a.attempt(async before=>{await before();throw Error('socket closed')}));
  assert.equal(a.row.mail,'review');
  await a.attempt();
  const b=add('order_b');
  for(let i=0;i<5;i++){
    await assert.rejects(b.attempt(async()=>{throw Error('oauth')}));
    tick(250);
  }
  await b.attempt();
  assert.equal(b.row.mail,'review');
  assert.deepEqual(calls,[]);
});

test('a concurrent refund cancels preparation before Gmail submission',async()=>{
  const {add}=fixture();
  const a=add();
  let submitted=false;
  await assert.rejects(a.attempt(async before=>{
    a.row.state='Refunded';
    await before();submitted=true;
  }));
  assert.equal(submitted,false);
  assert.equal(a.row.mail,'review');
});

test('sweep delegates verified payment and refund handling, no replay after recent polling',async()=>{
  const {add,job,calls,logs}=fixture();
  for(const id of ['a','b'])add('order_'+id,{state:'Pending',payment:null});
  add('order_c',{state:'Refunded',refundMail:'waiting'});
  add('order_d',{state:'Refunded',refundMail:'sent'});
  add('order_e',{state:'Refunded'});
  const result=await job({api:async path=>{
    const [,order_id]=path.split('/');
    return {items:[{id:'pay_a',order_id,status:order_id==='order_a'?'captured':'refunded',captured:true}]};
  }});
  assert.deepEqual(calls,[['order_a','pay_a','payment.captured'],['order_b','pay_a','payment.refunded'],'refund.processed']);
  assert.equal(result.review,1);
  assert.equal(result.checked,3);
  assert.equal(result.skipped,1);
  assert.doesNotMatch(logs.join(' '),/pay_a|order_a|fixture|@/);
  assert.equal((await job()).skipped,3);
});

test('stale preparation released, stale sending quarantined, ready mail reconciled first',async()=>{
  const {add,job,calls}=fixture();
  const a=add('order_a',{mail:'preparing'});
  const b=add('order_b',{mail:'sending'});
  add('order_c');
  const result=await job();
  assert.equal(result.review,1);
  assert.equal(result.deferred,1);
  assert.equal(a.row.mail,'waiting');
  assert.equal(b.row.mail,'review');
  assert.deepEqual(calls,[['order_c','pay_a','payment.refunded']]);
});

test('overlapping jobs stop, broken rows do not block next page or leak details',async()=>{
  const {add,job,logs,now,lock}=fixture();
  lock.until=now()+minute;
  assert.deepEqual(await job(),{busy:true});
  lock.until=0;
  for(let i=0;i<51;i++)add('order_'+String(i).padStart(2,'0'),{state:'Pending',payment:null});
  await assert.rejects(job({api:async path=>{
    if(path.includes('order_00'))throw Error('SECRET');
    return {items:[]};
  }}),/incomplete/);
  assert.equal(lock.cursor,'order_49');
  assert.equal(lock.counts.errors,1);
  assert.equal(lock.counts.checked,49);
  assert.equal(lock.until,0);
  assert.doesNotMatch(logs.join(' '),/SECRET/);
  assert.equal((await job()).checked,1);
  assert.equal(lock.cursor,'');
});

test('no acceptance of mismatched orders, ambiguous captures or authorizations',async()=>{
  const {add,job,calls}=fixture();
  for(const id of ['a','b','c'])add('order_'+id,{state:'Failed',payment:null});
  const result=await job({api:async path=>{
    const [,order_id]=path.split('/');
    const p={id:'pay_a',order_id,status:'captured',captured:true};
    if(order_id==='order_a')return {items:[p,p]};
    if(order_id==='order_b')return {items:[{...p,order_id:'order_z'}]};
    return {items:[{...p,status:'authorized',captured:false}]};
  }});
  assert.equal(result.review,3);
  assert.deepEqual(calls,[]);
});
