import type { Row } from './OrderDesk';

export type Cell = string | number | null | undefined;
export const paid = (row: Row) => ['ready','refunded','partially refunded'].includes(row.order);
export const net = (row: Row) => paid(row) ? (row.amount ?? 0) - (row.refundAmount ?? 0) : 0;
export const decimal = (minor: number) => (minor / 100).toFixed(2);
export const money = (value:number, currency:string) =>
  new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{style:'currency', currency}).format(value/100);
export const stamp = (iso: string) =>
  new Date(iso).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});

export function revenueWindows(rows:Row[],now=Date.now()){
  const today=new Date(now+330*60000), end=today.toISOString().slice(0,10);
  const monday = new Date(today.getTime()-((today.getUTCDay()+6)%7)*86400000);
  const periods=[
    ['Today',end],['This week',monday.toISOString().slice(0,10)],
    ['This month',end.slice(0,7)+'-01'],['This year',end.slice(0,4)+'-01-01']
  ];
  return periods.map(([name,start])=>{
    const values = new Map([['INR',0],['USD',0],['EUR',0]]);
    for(const row of rows){
      if(row.currency && row.date>=start && row.date<=end && paid(row)){
        values.set(row.currency,(values.get(row.currency)??0)+net(row));
      }
    }
    return {name,start,values};
  });
}

export function orderCsv(rows:Row[]): Cell[][]{
  return [
    ['Order ID','Created (IST)','Edition','Payment ID','Payment status','Currency','Order amount','Captured','Refunded','Net before fees','Purchase email','Refund email','Access','Downloads recorded','Last download (UTC)'],
    ...rows.map(r=>[
      r.id,r.date,r.edition,r.payment,r.order,r.currency,
      r.amount!=null?decimal(r.amount):'',paid(r)&&r.amount!=null?decimal(r.amount):'',
      decimal(r.refundAmount??0),paid(r)?decimal(net(r)):'',r.delivery,r.refundDelivery,r.access,r.downloads,r.lastDownload
    ])
  ];
}

// Treat spreadsheet formulas, including fields with hidden leading whitespace, as text.
export function csvText(matrix:Cell[][]){
  return matrix.map(row=>row.map(cell=>{
    const text=String(cell??'');
    const safe=typeof cell==='string'&&/^[\s\u0000-\u001F]*[=+\-@＝＋－＠]/.test(text)?"'"+text:text;
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
}
export function saveCsv(name:string,data:Cell[][]){
  const url=URL.createObjectURL(new Blob(['\ufeff',csvText(data)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='ReFIREly-'+name+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

// Payment exports can contain commas, escaped quotes and line breaks in notes.
export function parseCsv(text:string){
  const rows:string[][]=[];
  let line:string[]=[], field='', quoted=false, closed=false;
  const source=text.replace(/^\uFEFF/,'')+'\n';
  for(let i=0;i<source.length;i++){
    const c=source[i];
    if(quoted){
      if(c!=='"') field+=c;
      else if(source[i+1]==='"'){field+='"';i++}
      else{quoted=false;closed=true}
    }else if(c===','||c==='\n'||c==='\r'){
      line.push(field.trim());
      if(line.length>256)throw Error('Too many columns. Choose a payments export.');
      field='';closed=false;
      if(c!==','){
        if(line.some(Boolean)) rows.push(line);
        line=[];
        if(c==='\r'&&source[i+1]==='\n') i++;
      }
    }else if(c==='"'&&!field&&!closed) quoted=true;
    else if(c==='"'||(closed&&c.trim())) throw Error('Malformed CSV quoting.');
    else field+=c;
  }
  if(quoted||rows.length<2) throw Error('Choose a CSV with headings and at least one complete payment.');
  return rows;
}
function amount(text:string,minor:boolean){
  if(!(minor?/^\d+$/:/^\d+(?:\.\d{1,2})?$/).test(text)) return null;
  const [whole,fraction='']=text.split('.');
  const value=minor?Number(whole):Number(whole)*100+Number(fraction.padEnd(2,'0'));
  return Number.isSafeInteger(value)?value:null;
}
export type Check={order:string;payment:string;result:string};
export function reconcile(text:string,records:Row[],minor:boolean):Check[]{
  const [header,...lines]=parseCsv(text);
  const fields=header.map(x=>x.toLowerCase().replace(/[^a-z0-9]/g,''));
  function column(...names:string[]){
    const found=fields.map((key,i)=>names.includes(key)?i:-1).filter(i=>i>=0);
    if(found.length!==1) throw Error('Missing or ambiguous column — '+names[0]+'.');
    return found[0];
  }
  const id=column('paymentid','id'), orderId=column('orderid'), currency=column('currency'),
    value=column('amount','paymentamount'), refunded=column('amountrefunded','refundedamount','refundamount'),
    status=column('status','paymentstatus');
  const orders=new Map(records.map(r=>[r.id,r])), seen=new Set<string>(), ids=new Map<string,number>();
  const checks:Check[]=[];
  for(const line of lines){
    if(line.length!==header.length) throw Error('Inconsistent column count. Check the CSV export.');
    ids.set(line[id],(ids.get(line[id])??0)+1);
  }
  for(const line of lines){
    const payment=line[id],order=line[orderId],row=orders.get(order);
    const gross=amount(line[value],minor), refund=amount(line[refunded],minor);
    const state=line[status].toLowerCase();
    const reason:string[]=[];
    if(!payment||!order) reason.push('Missing reference');
    else if((ids.get(payment)??0)>1) reason.push('Duplicate payment ID');
    else if(!row) reason.push('Outside selection or unknown order');
    else {
      if(row.payment===payment) seen.add(order);
      else reason.push('Payment ID differs');
      if(gross===null||refund===null||refund>gross) reason.push('Invalid amount');
      else {
        if(row.currency!==line[currency].toUpperCase()) reason.push('Currency differs');
        if(row.amount!==gross) reason.push('Amount differs');
        if(row.refundAmount!==refund) reason.push('Refund differs');
      }
      const expected=row.order==='refunded'?'refunded':paid(row)?'captured':row.order==='failed'?'failed':'';
      if(!expected||state!==expected) reason.push('Check status');
    }
    checks.push({payment,order,result:reason.join(' · ')||'Matched'});
  }
  for(const row of records) if(paid(row)&&!seen.has(row.id)) {
    checks.push({order:row.id,payment:row.payment??'',result:'No unique payment in CSV'});
  }
  return checks;
}
