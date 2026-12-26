// Admin reports group refunds with the original order, in India time.
const offset = 330 * 60000;
const day = 86400000;
const dateKey = ms => new Date(ms + offset).toISOString().slice(0,10);

export function bounds(params) {
  function start(key) {
    const value = params.get(key);
    if (value === null) return null;
    const ms = Date.parse(value+'T00:00:00+05:30');
    if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(ms) ||
        dateKey(ms)!==value || params.getAll(key).length!==1) throw Error('Invalid date');
    return ms;
  }
  const from=start('from'), to=start('to');
  if(from!==null && to!==null && from>to) throw Error('Reversed dates');
  return [from,to===null?null:to+day];
}

// Partial refunds retain the original access hold. Never mutate orders on report reads.
async function partial(id,row,api) {
  if (!/^pay_[a-zA-Z0-9]+$/.test(row.payment??'')) return 0;
  try {
    const p=await api('payments/'+row.payment);
    if(p.id!==row.payment || p.order_id!==id || p.captured!==true ||
      p.currency!==(row.currency??'INR') || p.amount!==row.amount ||
      !Number.isSafeInteger(p.amount_refunded) || p.amount_refunded<=0 ||
      p.amount_refunded>=row.amount || p.refund_status!=='partial') return 0;
    const refunds=await api('payments/'+row.payment+'/refunds');
    const processed=refunds.items.filter(r=>r.status==='processed' &&
      r.payment_id===row.payment && r.currency===p.currency);
    return processed.reduce((s,r)=>s+r.amount,0)===p.amount_refunded?p.amount_refunded:0;
  } catch { return 0; }
}

export async function report(docs,view,recoveryNeeded,api) {
  const buyers=new Set(),records=[],counts=Object.create(null);
  const currencies=Object.fromEntries(['INR','USD','EUR'].map(key=>
    [key,{gross:0,refunds:0,net:0,captured:0}]));
  for(const doc of docs){
    const row=doc.data();
    const {amount,currency='INR',state}=row;
    const money=currencies[currency];
    if(!Object.hasOwn(currencies,currency)||!Number.isSafeInteger(amount)||amount<=0)
      throw Error('Invalid charge');
    const part=state==='Under review'?await partial(doc.id,row,api):0;
    const refundAmount=state==='Refunded'?amount:part;
    const order=part?'partially refunded':state.toLowerCase();
    counts[order]=(counts[order]??0)+1;
    if(state==='Ready'||refundAmount){
      buyers.add(row.uid);
      money.captured++;
      money.gross+=amount;
      money.refunds+=refundAmount;
      money.net+=amount-refundAmount;
    }
    records.push({...view(doc),date:dateKey(row.created),amount,currency,refundAmount,order,
      // These fields are restricted to the verified operations route.
      email:row.email??'', payment:row.payment??'',
      attempts:row.mailAttempts??(row.mail==='sent'?1:0),
      refundDelivery:row.refundMail??'not applicable',
      refundAttempts:row.refundMailAttempts??(row.refundMail==='sent'?1:0),
      downloads:row.downloads??null,
      lastDownload:row.lastDownload?.toDate?.().toISOString()??null,
      delivery:row.mail??'waiting',recovery:recoveryNeeded(row),
      access:state==='Ready'?'Active':state==='Refunded'?'Revoked':state==='Under review'?'On hold':'Inactive'});
  }
  return {records,summary:{orders:records.length,customers:buyers.size,counts,currencies}};
}
