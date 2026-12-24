// Local operator only. No HTTP report route, personal information or card details.
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

const needsReview = row => row.failures > 0 || ['paid','partial'].includes(row.state);
export function report(db) {
  const rows = db.prepare(`SELECT substr(id,1,8) AS receipt,
    datetime(created/1000,'unixepoch') AS createdUTC, state,
    CASE WHEN payment IS NULL THEN 0 ELSE amount END AS captured,
    refunded, delivered IS NOT NULL AS issued, failures,
    datetime(checked/1000,'unixepoch') AS checkedUTC FROM test_orders ORDER BY created DESC`).all();
  let captured = 0, refunded = 0, review = 0;
  for (const row of rows) {
    captured += row.captured;
    refunded += row.refunded;
    if (needsReview(row)) review++;
  }
  return {rows, totals:{orders:rows.length, capturedINR:captured/100,
    processedRefundsINR:refunded/100, netBeforeFeesINR:(captured-refunded)/100, review}};
}
function escape(value) {
  return String(value ?? '—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value);
export function html({rows,totals}, sample=false) {
  const metrics = [
    ['Orders',totals.orders], ['Captured',money(totals.capturedINR)],
    ['Refunded',money(totals.processedRefundsINR)],['Before fees',money(totals.netBeforeFeesINR)],
    ['Needs review',totals.review]
  ];
  return `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <title>ReFIREly | Test orders</title>
  <style>
  body{max-width:1120px;margin:5vh auto;padding:0 4vw;background:#f6f6ef;color:#103831;font:16px/1.5 system-ui}
  h1{font:normal 42px Georgia;margin:12px 0}strong{letter-spacing:1px;color:#955019}
  section{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:25px 0}
  article{padding:18px;background:#103831;color:white;border-radius:12px}b{display:block;font-size:22px}
  div{overflow:auto;background:white;border-radius:12px}table{border-collapse:collapse;width:100%;white-space:nowrap}
  td,th{text-align:left;padding:13px;border-bottom:1px solid #dfebe3}th{background:#dcf0e6}
  p{max-width:78ch;color:#435a50}tr.flag{background:#fff1dc}
  </style>
  <strong>REFIRELY / TEST MODE ${sample?' / FICTIONAL EXAMPLE':''}</strong>
  <h1>Portugal dossier orders</h1>
  <p>${sample?'Illustrative scenarios only. No merchant records were used.':'Local test orders across all test runs. No live sales.'} All amounts are in Indian rupees.</p>
  <section>${metrics.map(([label,value])=>`<article>${label}<b>${value}</b></article>`).join('')}</section>
  <div><table><thead><tr><th>Receipt</th><th>Order time (UTC)</th><th>Status</th><th>Captured</th><th>Refunded</th><th>PDF issued</th><th>Last check (UTC)</th></tr></thead>
  <tbody>${rows.map(row=>`<tr class="${needsReview(row)?'flag':''}"><td>${escape(row.receipt)}</td>
    <td>${escape(row.createdUTC)}</td><td>${escape(row.state)}${row.failures?' · retry due':''}</td>
    <td>${money(row.captured/100)}</td><td>${money(row.refunded/100)}</td><td>${row.issued?'Yes':'No'}</td>
    <td>${escape(row.checkedUTC)}</td></tr>`).join('')}</tbody></table></div>
  <p>Highlighted orders need review. Paid means the PDF is still awaiting delivery. A full refund ends future access, even if the PDF was issued earlier. Partial refunds require a decision.</p></html>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = process.env.RF_TEST_STATE || join(process.env.XDG_STATE_HOME ||
    join(homedir(),'.local/state'),'refirely-demo-2b-razorpay');
  const db = new DatabaseSync(join(folder,'razorpay-test.sqlite'),{readOnly:true});
  const {rows,totals} = report(db);
  if (process.argv.includes('--html')) {
    process.stdout.write(html({rows,totals}));
  } else {
    console.log('Razorpay Test Mode only. Row amounts in paise. All local test runs.');
    console.table(rows);
    console.table(totals);
  }
  db.close();
}
