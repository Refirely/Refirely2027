import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const logo=readFileSync(new URL('./receipt-logo.png',import.meta.url));
const library='https://refirely.com/dashboard#library';
const pilot='https://commerce-test-api-795180907285.asia-south1.run.app/pilot';
const lines=b=>b.toString('base64').match(/.{1,76}/g).join('\r\n');
export function message({bundle,kind='purchase',order,to,pdf,version='v2.12',pages=41,country='Portugal',charge='₹999'}){
 assert(typeof country==='string' && /^[\p{L}][\p{L} .’'()-]{1,64}$/u.test(country));
 const match=/^(₹|US\$|€)([1-9]\d{0,5}(?:\.\d{2})?)$/.exec(charge);
 assert(match);
 const plainAmount={[charge]:{'₹':'INR','US$':'USD','€':'EUR'}[match[1]]+' '+Number(match[2]).toFixed(2)};
 assert(typeof charge==='string' && Object.hasOwn(plainAmount,charge));
 assert(/^[\w.+-]+@[\w.-]+$/.test(to)&&/^[\w-]{1,96}$/.test(order));
 assert(/^v\d+\.\d+$/.test(version)&&Number.isInteger(pages)&&pages>0);
 const review=kind==='review',test=kind==='pilot',sample=kind==='sample',refund=kind==='refund';
 assert(['purchase','refund','sample','pilot','review'].includes(kind)&&review===!!pdf);
 const url=test?pilot:refund?'https://refirely.com/dashboard#purchases':library;
 if(bundle){
  assert([3,5,10].includes(bundle.length)&&bundle.every(s=>typeof s==='string'&&/^[\p{L}][\p{L} .’'()-]{1,64}$/u.test(s)))
  country='Destination bundle'
 }
 const subject=review?'[TEST] Your Portugal dossier | ReFIREly':test?'[TEST] Portugal dossier ready':sample?'[TEST] Portugal Master delivery preview':refund?'Your '+country+' Master refund':'Your '+country+' Master dossier is ready';
 const label=review?'PRIVATE REVIEW':sample||test?'TEST ONLY':refund?'REFUND PROCESSED':'PAYMENT CONFIRMED';
 const heading=review?'Your review copy is attached':refund?'Your refund has been processed':'Your '+country+' dossier is ready';
 const intro=bundle?('Your guides include '+bundle.join(', ')+'. '+(refund?'Your refund goes to your original payment method. Access to this bundle has ended.':'Sign in with this email address and download each guide separately in My Library.')+(bundle.includes('Thailand')?' Currency conversions calculated by ReFIREly using European Central Bank reference rates.':'')):(review?'Open the attached PDF and check that the last page is readable.':refund?'The refund goes back to your original payment method. Your bank may take time to display the credit. Library access for this purchase has ended.':'Sign in with the email address that received this message. Under Purchased editions, select '+country+' Master and choose Download PDF.')+(country==='Thailand'&&!refund?' The European Central Bank provides the underlying exchange rates free of charge. ReFIREly calculated and rounded the conversions in this guide.':'');
 const action=test?'Open test library':refund?'View my purchases':'Open My Library';
 const note=sample||test||review?'Test message only. No payment was collected for this test.':'';
 const edition=test||review?'Review copy':version;
 const support='Need help? Reply to this email with your order number.';
 const plain=[note,heading,country+' Master | '+edition+' | '+pages+' pages',intro,'Order '+order,!review&&(refund?'Refund':'Amount')+' | '+plainAmount[charge],!review&&url,support].filter(Boolean).join('\r\n\r\n');
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#eef3f6;color:#142a48;font:16px Arial,sans-serif">
<table width="100%" cellspacing="0" cellpadding="0" role="presentation" bgcolor="#eef3f6"><tr><td align="center" style="padding:26px 10px">
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" role="presentation" style="max-width:560px;border-radius:16px;overflow:hidden">
<tr><td><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>${['#008477','#4644cc','#8455cf','#ed861c'].map(c=>'<td width="25%" height="5" bgcolor="'+c+'"></td>').join('')}</tr></table></td></tr>
<tr><td style="padding:24px 28px 20px"><img src="cid:brand@refirely.com" width="198" height="62" alt="ReFIREly" style="display:block">
<p style="margin:24px 0 8px;color:#006c62;font:bold 12px Arial;letter-spacing:1.5px">${label}</p>
<h1 style="margin:0 0 15px;font:bold 29px/36px Georgia,serif;color:#142a48">${heading}</h1>
${note?'<p style="color:#864610">'+note+'</p>':''}
<p style="font:16px/25px Arial;color:#364b65;margin:0 0 20px">${intro}</p>
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f0f6f8" role="presentation" style="border-radius:10px">
<tr><td style="padding:17px 14px 6px;font:bold 17px Arial;color:#142a48">${country} Master</td><td align="right" style="padding:17px 14px 6px;font:bold 17px Arial;white-space:nowrap">${review?'':refund?charge+' refunded':charge}</td></tr>
<tr><td colspan="2" style="padding:0 14px 16px;font:14px/22px Arial;color:#435870">PDF · ${pages} pages · ${edition}<br>Order <span style="word-break:break-all">${order}</span></td></tr></table>
${review?'':'<p style="margin:22px 0 8px"><a href="'+url+'" style="display:inline-block;background:#006d63;color:white;text-decoration:none;padding:14px 24px;border-radius:8px;font:bold 16px Arial">'+action+' &rarr;</a></p>'}
</td></tr><tr><td style="border-top:1px solid #dce6ed;padding:18px 28px 24px;color:#465973;font:14px/22px Arial">${support}</td></tr></table>
</td></tr></table></body></html>`;
 const id=randomUUID(),a='alt-'+id,r='related-'+id,m='mixed-'+id;
 const raw=Buffer.from(['From: ReFIREly <hola@refirely.com>','To: '+to,'Subject: '+subject,'Message-ID: <'+kind+'.'+order+'@refirely.com>','MIME-Version: 1.0',
 ...(review?['Content-Type: multipart/mixed; boundary="'+m+'"','','--'+m]:[]),
 'Content-Type: multipart/alternative; boundary="'+a+'"','','--'+a,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 7bit','',plain,
 '--'+a,'Content-Type: multipart/related; boundary="'+r+'"','','--'+r,'Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',lines(Buffer.from(html)),
 '--'+r,'Content-Type: image/png; name="ReFIREly.png"','Content-ID: <brand@refirely.com>','Content-Disposition: inline','Content-Transfer-Encoding: base64','',lines(logo),'--'+r+'--','--'+a+'--',
 ...(review?['--'+m,'Content-Type: application/pdf; name="ReFIREly-Portugal-Review.pdf"','Content-Disposition: attachment; filename="ReFIREly-Portugal-Review.pdf"','Content-Transfer-Encoding: base64','',lines(pdf),'--'+m+'--']:[]),''].join('\r\n')).toString('base64url');
 return {raw,html:html.replace('cid:brand@refirely.com','data:image/png;base64,'+logo.toString('base64'))};
}
