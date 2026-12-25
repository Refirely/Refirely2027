import {randomUUID} from 'node:crypto';

export function preview(order, images={}) {
  if(!/^[a-zA-Z0-9_-]{1,128}$/.test(order))throw Error('Invalid order');
  const brand=(name,width,alt)=>images[name]
    ? '<img src="cid:'+name+'@refirely.com" width="'+width+'" alt="'+alt+'" style="max-width:100%;height:auto;display:block;border:0">'
    : (alt?'<b style="font-size:24px;color:#191b48">ReFIREly</b>':'');
  return `<div style="background:#f2f5fa;padding:18px 8px;font-family:Arial,sans-serif;color:#191b48">
<table role="presentation" width="100%" align="center" cellspacing="0" cellpadding="0" style="max-width:568px;margin:auto;background:white;border-radius:16px;border:1px solid #e1e6ef">
<tr><td align="center" style="padding:18px">${brand('horizontal',198,'ReFIREly')}</td></tr>
<tr><td style="background:#191b48;color:white;padding:28px 24px;border-top:4px solid #19babe">
<div style="font:bold 11px Arial;letter-spacing:2px;color:#86ebe8">COUNTRY DOSSIER &nbsp; / &nbsp; TEST</div>
<h1 style="font:bold 34px Georgia,serif;margin:12px 0 6px;color:white">Portugal</h1>
<div style="color:#e2e5fa;font-size:15px">Retirement &amp; relocation planning</div></td></tr>
<tr><td style="padding:24px;font:16px/1.55 Arial;color:#35425b">
<h2 style="font:bold 21px Arial;color:#191b48;margin:0 0 12px">Your test dossier is ready</h2>
Sign in with the account you used for this test and open <strong>My Library</strong> to find your Portugal PDF.
<p style="margin:22px 0"><a href="https://refirely.com/dashboard/" style="background:#4338a8;color:white;padding:14px 22px;border-radius:9px;font:bold 15px Arial;text-decoration:none;display:inline-block">Open my dashboard &nbsp; →</a></p>
<div style="background:#f5f6fc;border-radius:10px;padding:14px;font-size:14px;overflow-wrap:anywhere;word-break:break-word"><strong>Test order</strong> &nbsp; ${order}<br>No payment was taken.</div>
</td></tr>
<tr><td style="padding:0 24px 22px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e1e6ef"><tr>
${images.square?'<td width="72" style="padding-top:14px">'+brand('square',60,'')+'</td>':''}
<td style="padding-top:14px;font:14px/1.6 Arial;color:#495675">Need help? Reply to this email or contact<br><a style="color:#4338a8" href="mailto:hola@refirely.com">hola@refirely.com</a></td>
</tr></table></td></tr></table></div>`;
}

export function message(to,order,images={}){
  const html=preview(order,images);
  const outer=randomUUID(), inner=randomUUID();
  const encode=data=>Buffer.from(data).toString('base64').match(/.{1,76}/g).join('\r\n');
  const lines=['From: ReFIREly <hola@refirely.com>','To: '+to,'Subject: [TEST] Your Portugal dossier is ready',
    'Message-ID: <'+order+'@refirely.com>','MIME-Version: 1.0',
    'Content-Type: multipart/related; boundary="'+outer+'"','','--'+outer,
    'Content-Type: multipart/alternative; boundary="'+inner+'"','','--'+inner,
    'Content-Type: text/plain; charset=utf-8','','Portugal dossier | Test order '+order,
    'No payment was taken. Sign in and open My Library at https://refirely.com/dashboard/',
    'For help, reply to hola@refirely.com.','','--'+inner,'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: base64','',encode(html),'--'+inner+'--'];
  for(const key of ['horizontal','square']){
    if(!images[key])continue;
    lines.push('--'+outer,'Content-Type: image/jpeg','Content-ID: <'+key+'@refirely.com>',
      'Content-Disposition: inline','Content-Transfer-Encoding: base64','',encode(images[key]));
  }
  return Buffer.from([...lines,'--'+outer+'--',''].join('\r\n')).toString('base64url');
}
