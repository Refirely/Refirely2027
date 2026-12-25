import {createHash,randomUUID} from 'node:crypto';
import {portugalDigest} from './edition.mjs';
import {requireThat} from './processor.mjs';
const sender='hola@refirely.com';
export async function deliver({db,auth,ref,env,transport=fetch}){
  requireThat(env.TEST_MAIL_ENABLED==='yes' && env.GMAIL_CLIENT_ID && env.GMAIL_CLIENT_SECRET && env.GMAIL_REFRESH_TOKEN);
  const job=db.collection('commerceTestMail').doc(ref.id);
  const claim=await db.runTransaction(async tx=>{
    const row=(await tx.get(ref)).data(),mail=(await tx.get(job)).data();
    if(mail?.status!=='queued'||row?.state!=='delivered')return null;
    requireThat(mail.uid===row.uid && mail.order===row.id && env.TEST_UID===row.uid);
    tx.update(job,{status:'preparing',started:Date.now()});
    return mail;
  });
  if(!claim)return;
  let attempted=false;
  try{
    // The hosted pilot pins a single verified UID and recipient at deployment.
    let recipient=env.TEST_RECIPIENT;
    if(!recipient){
      const user=await auth.getUser(claim.uid);
      requireThat(user.emailVerified && !user.disabled);
      recipient=user.email;
    }
    requireThat(/^[\w.+-]+@[\w.-]+$/.test(recipient));
    const raw=Buffer.from(['From: ReFIREly <'+sender+'>','To: '+recipient,
      'Subject: [TEST] Portugal dossier ready','Message-ID: <'+claim.order+'@refirely.com>',
      'Content-Type: text/plain; charset=utf-8','','Test order '+claim.order+' | INR 999.00',
      'No real payment was collected. Sign in with this email address and open My Library to download the 41-page Portugal review edition.',
      'https://commerce-test-api-795180907285.asia-south1.run.app/pilot',
      'If you need help, reply with your order reference. Never send passwords or payment codes.'].join('\r\n')).toString('base64url');
    await sendRaw(env,transport,raw,async()=>{
      requireThat((await job.get()).data()?.status==='preparing');
      attempted=true;
    });
    await db.runTransaction(async tx=>{
      const latest=(await tx.get(job)).data();
      if(latest?.status==='preparing')tx.update(job,{status:'sent',sent:Date.now()});
    });
  }catch{
    await db.runTransaction(async tx=>{
      if((await tx.get(job)).data()?.status==='preparing')tx.update(job,{status:attempted?'review':'queued'});
    });
    throw Error('Mail delivery pending review');
  }
}
async function sendRaw(env,transport,raw,beforeSend){
    const opts={method:'POST',redirect:'error',signal:AbortSignal.timeout(10000)};
    const token=await transport('https://oauth2.googleapis.com/token',{...opts,body:new URLSearchParams({
      client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,
      refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'})});
    requireThat(token.ok);
    const {access_token}=await token.json();
    requireThat(access_token);
    await beforeSend();
    const reply=await transport('https://gmail.googleapis.com/gmail/v1/users/'+sender+'/messages/send',{
      ...opts,headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({raw})});
    requireThat(reply.ok);
    const result=await reply.json();
    return result.id;
}

export async function sendReview({env,to,pdf,digest,transport=fetch}){
  requireThat(env.MODE==='razorpay-test' && env.TEST_MAIL_ENABLED==='yes' &&
    to===env.TEST_RECIPIENT && /^[\w.+-]+@[\w.-]+$/.test(to) &&
    digest===portugalDigest && createHash('sha256').update(pdf).digest('hex')===digest);
  const boundary='refirely-'+randomUUID();
  const raw=Buffer.from(['From: ReFIREly <'+sender+'>','To: '+to,
    'Subject: [TEST] Your Portugal dossier | ReFIREly',
    'Message-ID: <'+randomUUID()+'@refirely.com>','MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="'+boundary+'"','',
    '--'+boundary,'Content-Type: text/plain; charset=utf-8','',
    'Hello Ganesh,','',
    'Attached is the 41-page Portugal dossier for your private delivery test.',
    'Please check that the PDF opens and that you can read the last page.','',
    'No payment was collected. This test does not change your refunded order or My Library access.','',
    'ReFIREly','hola@refirely.com','',
    '--'+boundary,'Content-Type: application/pdf; name="ReFIREly-Portugal-Review.pdf"',
    'Content-Disposition: attachment; filename="ReFIREly-Portugal-Review.pdf"',
    'Content-Transfer-Encoding: base64','',...pdf.toString('base64').match(/.{1,76}/g),
    '--'+boundary+'--',''].join('\r\n')).toString('base64url');
  return sendRaw(env,transport,raw,async()=>{});
}
