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
    const user=await auth.getUser(claim.uid);
    requireThat(user.emailVerified && !user.disabled && /^[\w.+-]+@[\w.-]+$/.test(user.email));
    const opts={method:'POST',redirect:'error',signal:AbortSignal.timeout(10000)};
    const token=await transport('https://oauth2.googleapis.com/token',{...opts,body:new URLSearchParams({
      client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,
      refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'})});
    requireThat(token.ok);
    const {access_token}=await token.json();
    requireThat(access_token);
    const raw=Buffer.from(['From: ReFIREly <'+sender+'>','To: '+user.email,
      'Subject: [TEST] Portugal dossier ready','Message-ID: <'+claim.order+'@refirely.com>',
      'Content-Type: text/plain; charset=utf-8','','Test order '+claim.order+' | INR 999.00',
      'No real payment was collected. Sign in to the test site and open My Library.',
      'https://refirely.com/dashboard/',
      'If you need help, reply with your order reference. Never send passwords or payment codes.'].join('\r\n')).toString('base64url');
    requireThat((await job.get()).data()?.status==='preparing');
    attempted=true;
    const reply=await transport('https://gmail.googleapis.com/gmail/v1/users/'+sender+'/messages/send',{
      ...opts,headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({raw})});
    requireThat(reply.ok);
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
