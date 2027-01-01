import {PriceDesk} from './PriceDesk';
import {SalesPath} from './SalesPath'
import {Engagement} from './Engagement';
import {Campaigns} from './Campaigns';
import React,{useState} from 'react';
import type {User} from 'firebase/auth';
import {ArrowUpRight, BookOpen, ChartColumn, CalendarDays, LayoutDashboard, ListChecks, Mail, RefreshCw, ShoppingBag, Users, Wallet, Layers, History, Download, ChartBar, Files} from 'lucide-react';
import {Analytics,Customers,Monitoring,Reports,RevenueCards} from './CommerceInsights';
import {money} from './commerceReports';
import {plans} from './PricingPage';
import {control,secondary} from './CommerceUi';
import {useReleases} from './CommercialCatalog';
import {OrderList,paymentName,useOrders,type Summary} from './OrderDesk';

const sections={
  Overview:LayoutDashboard, Orders:ListChecks, Sales:ChartColumn, 'Email delivery':Mail,
  'Purchase history':History, Downloads:Download, Analytics:ChartBar, Reports:Files, Publishing:BookOpen, Subscriptions:Users, 'Pricing & offers':Wallet, Promotions:ShoppingBag, 'Comparison access':Layers,
};
type Section=keyof typeof sections;
const periods=['All time','Today','Yesterday','Last 7 days','This month','Last month','Financial year','Custom'];
const day=(date:Date)=>date.toISOString().slice(0,10);
function dates(period:string){
  const today=new Date(Date.now()+330*60000);
  const y=today.getUTCFullYear(),m=today.getUTCMonth(),d=today.getUTCDate();
  const offset=(n:number)=>day(new Date(Date.UTC(y,m,d+n)));
  const to=day(today);
  switch(period){
    case 'Today':return {from:to,to};
    case 'Yesterday':return {from:offset(-1),to:offset(-1)};
    case 'Last 7 days':return {from:offset(-6),to};
    case 'This month':return {from:offset(1-d),to};
    case 'Last month':return {from:day(new Date(Date.UTC(y,m-1,1))),to:offset(-d)};
    case 'Financial year':return {from:String(y-(m<3?1:0))+'-04-01',to};
    default:return {from:'',to:''};
  }
}

const box='rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs min-w-0';
const tiles=[
  {label:'Orders',icon:ShoppingBag,color:'from-indigo-50 text-indigo-900'},
  {label:'Paid',icon:Wallet,color:'from-teal-50 text-teal-900'},
  {label:'Buyers',icon:Users,color:'from-violet-50 text-violet-900'},
  {label:'Pending',icon:CalendarDays,color:'from-amber-50 text-amber-900'}
];

function Sales({summary,open,children}:{summary:Summary;open:(key:string)=>void;children:React.ReactNode}){
  const values=[summary.orders,summary.counts.ready||0,summary.customers,summary.counts.pending||0];
  const currencies=Object.entries(summary.currencies);
  return <>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {tiles.map(({label,icon:Icon,color},i)=><div key={label} className={'p-4 border border-slate-200 rounded-2xl bg-linear-to-br to-white shadow-xs '+color}>
        <div className="flex items-center justify-between gap-1 text-xs font-bold">{label}<Icon size={16}/></div>
        <p className="mt-2 text-2xl font-extrabold tabular-nums">{values[i].toLocaleString()}</p>
      </div>)}
    </div>
    {children}
    <section className={box}>
      <h3 className="font-extrabold">Sales by currency</h3>
      {!currencies.length&&<p className="text-sm text-slate-600">No sales recorded in this period.</p>}
      {currencies.map(([currency,v])=><div key={currency} className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
        <span className="rounded-lg text-xs font-black px-3 py-2 bg-indigo-50 text-indigo-900">{currency}</span>
        <dl className="grid grid-cols-2 sm:grid-cols-4 flex-1 basis-96 gap-3 text-xs text-slate-600">
          <div><dt>Captured · {v.captured}</dt><dd className="font-bold text-slate-900">{money(v.gross,currency)}</dd></div>
          <div><dt>Refunds</dt><dd className="font-bold text-rose-700">{money(v.refunds,currency)}</dd></div>
          <div><dt>After refunds</dt><dd className="font-extrabold text-teal-800">{money(v.net,currency)}</dd></div>
          <div><dt>Avg. captured</dt><dd className="font-bold text-slate-900">{v.captured?money(v.gross/v.captured,currency):'—'}</dd></div>
        </dl>
      </div>)}
      <p className="text-xs leading-relaxed text-slate-600">Orders created in the selected period, including subsequent refunds. Buyers include refunded purchases. Amounts exclude unresolved payments and precede processing fees. Financial years start 1 April.</p>
    </section>
    <section className={box}>
      <h3 className="font-extrabold">Orders by payment status</h3>
      <div className="grid sm:grid-cols-2 gap-2">
        {Object.entries(summary.counts).map(([key,count])=><button key={key} onClick={()=>open(key)} className="text-left p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 transition-colors">
          <span className="flex items-center gap-2 text-xs font-semibold">{paymentName(key)} <strong className="ml-auto">{count}</strong><ArrowUpRight size={14}/></span>
          <span className="block rounded-full h-1 mt-2 bg-slate-200"><span className={'block rounded-full h-full '+(key==='ready'?'bg-teal-500':key==='failed'?'bg-rose-400':'bg-indigo-400')} style={{width:100*count/Math.max(1,summary.orders)+'%'}}/></span>
        </button>)}
      </div>
      <button className={secondary} onClick={()=>open('')}>View all orders <ArrowUpRight size={15}/></button>
    </section>
  </>;
}

type Props={connectAdmin?:()=>Promise<{success:boolean;error?:string}>;initialDownloads?:boolean;user?:User|null;origin:string;manage:()=>void;publishing:React.ReactNode};
export function CommerceManagement({connectAdmin,initialDownloads,manage,user,origin,publishing}:Props){
  const [section,select]=useState<Section>(initialDownloads?'Downloads':'Overview');
  const [visitor,choose]=useState('Signed in');
  const current=visitor!=='Guest', proposed=visitor==='Monthly'||visitor==='Annual';
  const [period,change]=useState(periods[0]);
  const [custom,setCustom]=useState(dates('Last 7 days'));
  const {from,to}=period==='Custom'?custom:dates(period);
  const invalid=period==='Custom'&&(!from||!to||from>to);
  const [status,filter]=useState('');
  const range=from&&to?'?'+new URLSearchParams({from,to}).toString():'';
  const [connecting,connectingNow]=useState(false);
  const [loginError,showError]=useState(false);
  const {report,message,refresh,reauth}=useOrders({user:invalid?null:user,origin},range);
  const catalog=useReleases();
  const data=!['Pricing & offers','Promotions','Publishing','Subscriptions','Comparison access'].includes(section);
  const summary=section==='Overview'||section==='Sales';
  const all=useOrders({user:summary&&range&&!invalid?user:null,origin},'');
  const jump=(name:Section,key='')=>{filter(key);select(name)};
  const active=[...catalog.items.values()].filter(i=>!catalog.paused.includes(i.countryId));
  return <section className="space-y-4 text-slate-900 min-w-0">
    <div className="bg-linear-to-r from-indigo-50 via-white to-teal-50 border border-indigo-100 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2 items-center text-xs font-semibold">
        <span>Published editions</span>
        {origin&&catalog.state==='ready'?active.map(item=><a key={item.countryId} className="inline-flex gap-1 items-center rounded-full px-3 py-1.5 bg-teal-100 text-teal-900 hover:underline" href={'/dossier/'+item.countryId} target="_blank" rel="noopener noreferrer">{item.name} {item.version}<ArrowUpRight size={12}/></a>):<span>{catalog.state==='loading'?'Checking…':'Catalogue unavailable'}</span>}
        {catalog.paused.map(id=><span key={id} className="text-amber-900 capitalize">{id} paused</span>)}
        <button aria-label="Refresh catalogue" className="p-2 hover:bg-white rounded-lg" onClick={catalog.refresh}><RefreshCw size={14}/></button>
      </div>
      <button onClick={()=>jump("Pricing & offers")} className={secondary}>Pricing &amp; offers →</button>
    </div>
    <nav aria-label="Commerce sections" className="flex flex-wrap gap-1 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
      {(Object.keys(sections) as Section[]).map(name=>{
        const Icon=sections[name];
        return <button key={name} aria-pressed={section===name} onClick={()=>jump(name)}
          className="flex items-center gap-2 text-xs font-bold rounded-xl px-3 py-2.5 text-slate-700 hover:bg-slate-100 aria-pressed:bg-slate-900 aria-pressed:text-white transition-colors"><Icon size={15}/>{name}</button>
      })}
    </nav>
    {data&&!invalid&&(!user||reauth)&&<div className={box}>
      {typeof window!=='undefined'&&window.location.hostname==='www.refirely.com'?
       <a className={secondary} href="https://refirely.com/dashboard">Open secure dashboard on refirely.com</a>:
       connectAdmin&&<button className={secondary} type="button" disabled={connecting} onClick={async()=>{
         connectingNow(true);showError(false);
         try{const result=await connectAdmin();if(result.success){refresh();all.refresh()}else showError(true)}
         catch{showError(true)}finally{connectingNow(false)}
       }}>{connecting?'Connecting…':'Sign in with Google for order access'}</button>}
      {loginError&&<p role="alert">Sign-in did not complete. Allow the Google popup and retry.</p>}
    </div>}
    {data&&<>
      <div className="flex flex-wrap items-end gap-3 text-xs font-bold text-slate-600">
        <label>Order date · IST<select className={control} value={period} onChange={e=>change(e.target.value)}>{periods.map(p=><option key={p}>{p}</option>)}</select></label>
        {period==='Custom'?(<>{(['from','to'] as const).map(key=><label key={key} className="capitalize">{key}
          <input type="date" className={control} value={custom[key]} onChange={e=>setCustom({...custom,[key]:e.target.value})}/>
        </label>)}</>):from&&<span className="py-3">{from} – {to}</span>}
        <button className={secondary+' ml-auto'} disabled={invalid||!user} onClick={()=>{refresh();all.refresh()}}><RefreshCw size={15}/>Refresh orders</button>
      </div>
      {(invalid||message)?<p role="status" className={box}>{invalid?'Choose a valid start and end date.':message}</p>:report&&(summary?
        report.summary?<Sales summary={report.summary} open={key=>jump('Orders',key)}>
          <RevenueCards rows={(range?all.report:report)?.records}/>
        </Sales>:<p role="status" className={box}>Sales totals unavailable. Open Orders to review individual records.</p>
      :section==='Purchase history'?<Customers key={range} rows={report.records}/>
      :section==='Analytics'?<><SalesPath/><Analytics rows={report.records}/></>
      :section==='Reports'?<Reports key={range} rows={report.records}/>
      :section==='Downloads'?<Engagement rows={report.records} from={from} to={to}/>
      :section==='Email delivery'?<Monitoring key={section+range} rows={report.records} email={section==='Email delivery'}/>
      :<section className={box}>
        <h3 className="font-extrabold">Orders</h3>
        <OrderList key={status+range} initial={status} rows={report.records}/>
      </section>)}
    </>}
    {section==='Overview'&&<div className="flex flex-wrap gap-4 text-xs font-bold text-indigo-700">
      <a href="/dossier/portugal" target="_blank" rel="noopener">Review Portugal ↗</a>
      <a href="/pricing" target="_blank" rel="noopener">Compare offers ↗</a>
      <a href="/delivery-policy" target="_blank" rel="noopener">Delivery guidance ↗</a>
    </div>}
    <div hidden={section!=='Publishing'}>{publishing||<p>Admin access required.</p>}</div>
    {section==='Pricing & offers'&&<div className={box}>
      <h3 className="font-bold">India · Current storefront prices</h3>
      {catalog.state==='ready'?<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{catalog.indiaRates.map((rate,i)=><div key={i} className="rounded-xl bg-indigo-50 p-3">
        <small>{['Single dossier','3 guides','5 guides','10 guides'][i]}</small>
        <strong className="block text-xl">₹{(rate/100).toLocaleString('en-IN')}</strong>
      </div>)}</div>:<p>Waiting for verified catalogue prices.</p>}
      <button className={secondary} onClick={manage}>Catalogue settings</button>
    </div>}
    {section==='Pricing & offers'&&catalog.state==='ready'&&user&&origin&&<PriceDesk key={user.uid} origin={origin} user={user} refresh={catalog.refresh} destinations={active} promotions={()=>jump('Promotions')}/>}
    {(section==='Promotions'||section==='Subscriptions')&&<Campaigns key={section+user?.uid} user={user} promos={section==='Promotions'}/>}
    {!data&&section!=='Pricing & offers'&&section!=='Publishing'&&section!=='Promotions'&&<article className={box}>
      <h3 className="font-extrabold">{section} preview</h3>
      <p className="text-sm text-slate-600">{section==='Subscriptions'?'Planned benefits and prices. Joining the list does not start billing.':'Choose a visitor type to review the rules. This preview leaves public access unchanged.'}</p>
      {section==='Subscriptions' && <div className="grid lg:grid-cols-3 gap-3">{plans.map(plan=>
        <div key={plan.name} className="rounded-xl p-4 bg-indigo-50">
          <h4 className="font-bold">{plan.name}</h4><p className="text-indigo-800 font-bold">{plan.price} {plan.period}</p>
          <ul className="text-xs mt-3 space-y-2">{plan.benefits.map(line=><li key={line}>{line}</li>)}</ul>
        </div>)}</div>}
      {section==='Comparison access' && <>
        <label className="block text-sm font-bold">Visitor
          <select value={visitor} onChange={e=>choose(e.target.value)} className="ml-3 border rounded-lg p-2">
            {['Guest','Signed in','Monthly','Annual'].map(v=><option key={v}>{v}</option>)}
          </select>
        </label>
        {[current,proposed].map((full,i)=><p key={i} className="rounded-xl bg-indigo-50 p-3 text-sm">
          <strong>{i?'Proposed membership rules':'Today'}</strong> · {full?'4 countries with PDF export':'2 countries without PDF export'}
        </p>)}
        <a href="/compare/" target="_blank" rel="noopener" className="inline-block text-indigo-700 underline">View comparison page</a>
      </>}
    </article>}
  </section>;
}
