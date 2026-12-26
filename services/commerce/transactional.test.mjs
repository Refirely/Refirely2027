import {test} from 'node:test';
import assert from 'node:assert/strict';
import {message} from './transactional.mjs';
const opt={order:'order_Demo1',to:'reader@example.invalid'};
for(const kind of ['purchase','refund','pilot','sample','review'])test(kind+' branded receipt',()=>{
 const {raw,html}=message({...opt,kind,pdf:kind==='review'?Buffer.from('demo'):undefined});
 const mime=Buffer.from(raw,'base64url').toString();
 assert.match(mime,/multipart\/alternative/);
 assert.match(mime,/Content-ID: <brand@refirely.com>/);
 assert.match(mime,/Content-Type: text\/plain/);
 assert.match(mime,/Content-Type: text\/html/);
 assert.ok(mime.split('\r\n').every(line=>line.length<998));
 assert.equal(mime.includes('application/pdf'),kind==='review');
 assert.doesNotMatch(html,/Your Retirement and FIRE mate/);
 if(kind==='purchase')assert.match(html,/dashboard#library/);
 if(kind==='refund')assert.match(html,/dashboard#purchases/);
});
test('reject header and markup injection',()=>{
 assert.throws(()=>message({...opt,to:'a@example.org\r\nBcc: x@example.org'}));
 assert.throws(()=>message({...opt,order:'<a>'}));
});

test('ECB notice accompanies Thailand delivery only',()=>{
 for(const country of ['Thailand','Spain','Portugal']){
  const {html}=message({...opt,kind:'purchase',country});
  assert.equal(html.includes('exchange rates free of charge'),country==='Thailand');
 }
});
