import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sendReview} from './mail.mjs';
import {portugalDigest as digest} from './edition.mjs';
test('private attachment matches pinned Portugal PDF and recipient',{skip:!process.env.LOCAL_PILOT_PDF},async()=>{
  const pdf=await readFile(process.env.LOCAL_PILOT_PDF);
  const to='reader@example.invalid',env={TEST_RECIPIENT:to,MODE:'razorpay-test',TEST_MAIL_ENABLED:'yes'};
  let calls=0;
  const transport=async(url,options)=>{
    calls++;
    if(url==='https://oauth2.googleapis.com/token')return Response.json({access_token:'demo'});
    assert.equal(url,'https://gmail.googleapis.com/gmail/v1/users/hola@refirely.com/messages/send');
    const raw=Buffer.from(JSON.parse(options.body).raw,'base64url').toString();
    assert.ok(raw.includes('To: '+to+'\r\n'));
    const attachment=raw.split('Content-Type: application/pdf')[1].split('Content-Transfer-Encoding: base64\r\n\r\n')[1].split('\r\n--')[0];
    assert.deepEqual(Buffer.from(attachment,'base64'),pdf);
    return Response.json({id:'accepted'});
  };
  const msg={pdf,to,env,digest,transport};
  await assert.rejects(sendReview({...msg,to:'other@example.invalid'}));
  await assert.rejects(sendReview({...msg,pdf:Buffer.from('bad')}));
  assert.equal(calls,0);
  assert.equal(await sendReview(msg),'accepted');
  assert.equal(calls,2);
});
