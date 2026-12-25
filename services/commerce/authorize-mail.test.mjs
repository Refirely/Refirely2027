import {test} from 'node:test';
import assert from 'node:assert/strict';
import {consent} from './authorize-mail.mjs';
for(const scenario of ['valid','other mailbox','unverified','extra scope','no refresh','declined']){
 test('Gmail consent '+scenario,async()=>{
  const saved=[];
  const flow=consent(12345,'demo.apps.googleusercontent.com','fake',v=>saved.push(v),async url=>
    Response.json(url.endsWith('/token')?{scope:'openid email https://www.googleapis.com/auth/gmail.send'+(scenario==='extra scope'?' other':''),
      access_token:'fake',refresh_token:scenario==='no refresh'?undefined:'example'}:
      {email_verified:scenario!=='unverified',email:scenario==='other mailbox'?'other@example.invalid':'hola@refirely.com'}));
  const query=new URL(flow.url).searchParams;
  assert.equal(query.get('code_challenge_method'),'S256');
  await assert.rejects(flow.finish(new URLSearchParams('state=bad&code=bad')));
  const reply=new URLSearchParams({state:query.get('state'),code:'demo'});
  if(scenario==='declined')reply.set('error','access_denied');
  if(scenario==='valid')await flow.finish(reply);
  else await assert.rejects(flow.finish(reply));
  await assert.rejects(flow.finish(reply));
  assert.deepEqual(saved,scenario==='valid'?['example']:[]);
 });
}
