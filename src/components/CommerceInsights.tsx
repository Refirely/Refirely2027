import React,{useState} from 'react';
import {Download} from 'lucide-react';
import {OrderList,type Row} from './OrderDesk';
import {control,secondary} from './CommerceUi';
import {decimal,money,net,orderCsv,paid,reconcile,revenueWindows,saveCsv,type Check} from './commerceReports';

type Data={rows:Row[]};
const card='rounded-2xl bg-white border border-slate-200 space-y-4 p-4 sm:p-5 shadow-xs min-w-0';
const note='text-xs leading-relaxed text-slate-600';
const gradients=['from-teal-50 text-teal-900','from-indigo-50 text-indigo-900','from-violet-50 text-violet-900','from-amber-50 text-amber-900'];
export function RevenueCards({rows}:{rows?:Row[]}){
  return <section className="space-y-2">
    <h3 className="font-extrabold">Revenue after refunds</h3>
    <p className={note}>Current periods in IST, independent of the date filter. Weeks start Monday. Totals use order dates and exclude processing fees.</p>
    {rows?<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {revenueWindows(rows).map(({name,values},i)=><div key={name} className={'rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-xs bg-linear-to-br to-white '+gradients[i]}>
        <div className="text-xs font-bold mb-2">{name}</div>
        {[...values].map(([c,v],index)=><p key={c} className={'tabular-nums break-all '+(index?'text-xs font-semibold mt-1':'text-lg font-extrabold')}>{money(v,c)}</p>)}
      </div>)}
    </div>:<p role="status" className={note}>Current period totals unavailable.</p>}
  </section>;
}

function groups(rows:Row[],key:(r:Row)=>string){
  const map=new Map<string,Row[]>();
  rows.forEach(r=>{
    const name=key(r);
    if(!map.has(name))map.set(name,[]);
    map.get(name)!.push(r);
  });
  return [...map];
}
function totals(rows:Row[]){
  return groups(rows.filter(paid),r=>r.currency!).map(([c,items])=>money(items.reduce((s,r)=>s+net(r),0),c)).join(' · ');
}

export function Customers({rows}:Data){
  const [term,type]=useState('');
  const [selected,choose]=useState('');
  const buyers=groups(rows.filter(paid),r=>r.email?.toLowerCase()||r.id);
  const visible=buyers.filter(([email])=>email.includes(term.trim().toLowerCase()));
  const customer=buyers.find(([email])=>email===selected);
  if(customer)return <section className={card}>
    <button className={secondary} onClick={()=>choose('')}>← All buyers</button>
    <h3 className="font-extrabold break-all">{customer[0]}</h3>
    <p className={note}>{customer[1].length} purchases · {totals(customer[1])} after refunds</p>
    <OrderList rows={customer[1]}/>
  </section>;
  return <section className={card}>
    <h3 className="font-extrabold">Purchase history</h3>
    <p className={note}>Paid and refunded orders grouped by billing email. Select a customer to review purchases in the selected period.</p>
    <input aria-label="Search customers" type="search" placeholder="Customer email" className={control} value={term} onChange={e=>type(e.target.value)}/>
    <p className={note}>{visible.length} customer groups · amounts after refunds</p>
    <div className="max-h-[32rem] overflow-y-auto divide-y divide-slate-100">
      {visible.map(([email,orders])=><button key={email} onClick={()=>choose(email)}
        className="flex w-full items-center text-left gap-2 flex-wrap justify-between p-3 hover:bg-indigo-50 rounded-lg">
        <span className="text-sm font-bold break-all text-indigo-800">{email}</span>
        <span className="text-xs font-semibold">{orders.length} orders · {totals(orders)} →</span>
      </button>)}
    </div>
  </section>;
}

export function Monitoring({rows,email}:Data&{email:boolean}){
  const [selected,choose]=useState('');
  const orders=rows.filter(r=>paid(r)||r.order==='under review');
  const filters: [string,(row:Row)=>boolean][]=email?[
    ['Purchase sent',r=>r.delivery==='sent'],
    ['Refund sent',r=>r.refundDelivery==='sent'],
    ['Needs attention',r=>['failed','review'].includes(r.delivery)||['failed','review'].includes(r.refundDelivery??'')],
    ['Waiting',r=>(r.order==='ready'&&r.delivery==='waiting')||r.refundDelivery==='waiting'],
  ]:[
    ['Served',r=>(r.downloads??0)>0],['No downloads',r=>r.downloads===0],
    ['Unknown',r=>r.downloads==null],['Access restricted',r=>r.access!=='Active']
  ];
  const active=filters.find(([label])=>selected===label);
  return <section className={card}>
    <h3 className="font-extrabold">{email?'Email delivery':'PDF downloads & access'}</h3>
    <p className={note}>{email?'Counts reflect orders and may overlap. Sent means accepted by the email provider. Verify Sent mail before investigating a retry.':
      'Counts reflect orders. Historic download counts before monitoring began are unavailable. A PDF served by the backend does not confirm the buyer saved it.'}</p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {filters.map(([name,test],i)=><button key={name} onClick={()=>choose(selected===name?'':name)} aria-pressed={selected===name}
        className={'text-left rounded-xl p-3 border border-slate-200 bg-linear-to-br to-white aria-pressed:ring-2 ring-indigo-500 '+gradients[i]}>
        <span className="text-xs font-bold">{name}</span>
        <span className="block text-xl font-extrabold">{orders.filter(test).length}</span>
      </button>)}
    </div>
    {active&&<button className="text-sm font-semibold text-indigo-700" onClick={()=>choose('')}>Clear {selected} filter ×</button>}
    <OrderList key={selected} rows={active?orders.filter(active[1]):orders} email={email}/>
  </section>;
}

export function Analytics({rows}:Data){
  const [currency,select]=useState('INR');
  const cohort=rows.filter(r=>r.currency===currency);
  const captured=cohort.filter(paid);
  const series=(key:(r:Row)=>string)=>groups(captured,key).map(([label,items])=>({
    label,count:items.length,amount:items.reduce((sum,r)=>sum+net(r),0)
  }));
  const months=series(r=>r.date.slice(0,7)).sort((a,b)=>b.label.localeCompare(a.label));
  const countries=series(r=>r.edition.split(' Master')[0]).sort((a,b)=>b.amount-a.amount);
  return <section className={card}>
    <div className="flex flex-wrap justify-between items-center gap-3">
      <h3 className="font-extrabold">Sales analytics</h3>
      <select className={control+' max-w-32'} value={currency} aria-label="Analytics currency" onChange={e=>select(e.target.value)}>
        {['INR','USD','EUR'].map(c=><option key={c}>{c}</option>)}
      </select>
    </div>
    <div className="bg-linear-to-r from-teal-50 to-indigo-50 rounded-xl p-4">
      <p className="font-extrabold text-teal-900">{cohort.length?(100*captured.length/cohort.length).toFixed(1)+'%':'—'} order capture rate</p>
      <p className={note}>{captured.length} captured, including refunds, from {cohort.length} orders in {currency}. Charts show revenue after refunds by order date.</p>
    </div>
    <details className="rounded-2xl bg-teal-50 p-4">
      <summary className="font-bold cursor-pointer">Checkout and delivery by destination</summary>
      <p className={note}>Selected period and currency. Capture includes later refunds. A missing download count is unknown. Open orders may still settle.</p>
      <div className="overflow-x-auto"><table className="w-full text-sm text-left">
        <thead><tr>{['Destination','Orders','Captured','Capture rate','Pending','Failed','Downloaded'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead>
        <tbody>{groups(cohort,r=>r.countryId||r.edition).map(([label,list])=>{
          const completed=list.filter(paid)
          const known=completed.filter(r=>r.downloads!=null)
          return <tr key={label}>{[label,list.length,completed.length,(100*completed.length/list.length).toFixed(1)+'%',list.filter(r=>r.order==='pending').length,list.filter(r=>r.order==='failed').length,known.length?known.filter(r=>Number(r.downloads)>0).length+' of '+known.length:'—'].map((v,i)=><td className="p-2" key={i}>{v}</td>)}</tr>
        })}</tbody>
      </table></div>{!cohort.length&&<p>No orders in this selection.</p>}
    </details>
    {[months,countries].map((items,i)=>{
      const max=items.reduce((m,r)=>Math.max(m,r.amount),1);
      return <section className="space-y-2" key={i}>
        <h4 className="text-sm font-bold">{i?'Top destinations':'Monthly revenue'}</h4>
        {!items.length&&<p className={note}>No captures in this currency.</p>}
        <div className="max-h-80 overflow-y-auto space-y-3">
          {items.map(({label,count,amount})=><div key={label}>
            <div className="flex justify-between flex-wrap text-xs gap-1 mb-1">
              <span>{label} · {count} captured</span><strong>{money(amount,currency)}</strong>
            </div>
            <div className="bg-slate-100 rounded-full h-2"><div className="h-full rounded-full bg-linear-to-r from-teal-500 to-indigo-500" style={{width:100*amount/max+'%'}}/></div>
          </div>)}
        </div>
        {items.length>0&&<button className="text-xs font-bold text-indigo-700" onClick={()=>saveCsv(i?'destinations':'months',[
          [i?'Destination':'Month','Currency','Captured orders','Net before fees'],...items.map(r=>[r.label,currency,r.count,decimal(r.amount)])])}>Export CSV ↗</button>}
      </section>
    })}
  </section>;
}

export function Reports({rows}:Data){
  const [checks,set]=useState<Check[]>([]);
  const [minor,units]=useState(false);
  const [message,noteChange]=useState('');
  const [all,show]=useState(false);
  const [busy,loading]=useState(false);
  const issues=checks.filter(c=>c.result!=='Matched');
  async function compare(file:File){
    loading(true);set([]);noteChange('Reading CSV…');
    try{
      if(file.size>5*1024*1024)throw Error('Choose a CSV under 5 MB.');
      set(reconcile(await file.text(),rows,minor));noteChange('');
    }catch(error){noteChange(error instanceof Error?error.message:'Unable to read payment file.')}
    finally{loading(false)}
  }
  return <section className={card}>
    <h3 className="font-extrabold">Reports & reconciliation</h3>
    <button disabled={!rows.length} className={secondary} onClick={()=>saveCsv('orders',orderCsv(rows))}><Download size={16}/>Orders CSV · {rows.length}</button>
    <p className={note}>The export excludes email addresses and shows amounts in the original currency. Use the Orders filters for a narrower export.</p>
    <div className="rounded-xl p-4 bg-indigo-50 text-sm space-y-3">
      <h4 className="font-bold">Compare a Razorpay payments CSV</h4>
      <p className={note}>Choose the matching date range. Required fields include payment ID, order ID, status, currency, amount and amount refunded. This comparison runs in this browser only and makes no changes to payments or orders.</p>
      <label className="block text-xs font-bold">Amount units
        <select className={control} disabled={busy} value={minor?'minor':'major'} onChange={e=>{units(e.target.value==='minor');set([]);noteChange('')}}>
          <option value="major">Rupees, dollars or euros</option><option value="minor">Paise or cents</option>
        </select>
      </label>
      <input aria-label="Razorpay payments CSV" className="w-full min-w-0 text-xs file:bg-white file:p-2 file:rounded-lg file:mr-2" type="file" accept=".csv,text/csv" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void compare(file)}}/>
      <p role="status" className={note}>{message}</p>
    </div>
    {!!checks.length&&<>
      <p className="font-bold text-sm">{checks.length-issues.length} matched · {issues.length} to review</p>
      <div className="flex flex-wrap gap-2">
        <button className={secondary} onClick={()=>show(!all)}>{all?'Exceptions only':'Show all'}</button>
        <button className={secondary} onClick={()=>saveCsv('comparison',[['Order','Payment','Result'],...checks.map(c=>[c.order,c.payment,c.result])])}>Export comparison CSV</button>
      </div>
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
        {(all?checks:issues).map((c,i)=><div key={i} className="text-xs py-2 break-all"><p>{c.order} · {c.payment}</p><strong>{c.result}</strong></div>)}
      </div>
    </>}
  </section>;
}
