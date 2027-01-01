import React,{useState,useEffect} from 'react'
import {Globe2,Stamp,HeartPulse,Landmark,Wallet,House,Utensils,Train,ShieldCheck,Phone,MessageCircle,Music,MapPin,SlidersHorizontal,User,Users,PiggyBank,Briefcase,CheckCircle2,ArrowUpRight,CalendarDays,Clock,BookOpen,Coins,Compass} from 'lucide-react'
import ie from '../data/irelandPlan.json'
import './ireland.css'
type Tab=keyof typeof ie.tabs
const icons=[Globe2,Stamp,HeartPulse,Landmark,Wallet,House,Utensils,Train,ShieldCheck,Phone,MessageCircle,Music,MapPin,SlidersHorizontal]
const titles:Record<Tab,string>={
overview:'Life in Ireland',visa:'Which route fits your move?',healthcare:'Access to care',finances:'Tax residence & pensions',cost:'Your monthly budget',housing:'Finding a home',food:'Groceries & dining',travel:'Getting around Ireland',soloFemale:'Travelling solo',emergency:'Emergency contacts',faq:'Common questions',lifestyle:'Social life & dating',community:'Where to live',customised:'Your relocation plan'}
const usd=(n:number)=>'$'+n.toLocaleString('en-US')
const reserve=ie.periodic.reduce((a,b)=>a+b)/12
const {single,couple}=ie.baseline
const themes=['#0b8273','#524bc4','#bd570c','#2464ae','#ad3970','#157b95','#896031','#466379']
const euro=(s:string)=>'€'+s
type Metric=[typeof User,string,string,string]
function highlights(k:Tab):Metric[]{
 const visa:Metric=[Stamp,'Stamp 0','€50,000','Annual income per person']
 const care:Metric=[HeartPulse,'Stamp 0','Private cover','Full hospital insurance']
 const fare:Metric=[Train,'Dublin Leap','€2','Eligible adult journeys']
 const rent:Metric=[House,'Monthly rent',usd(ie.model.single[0]),'Solo planning example']
 const solo:Metric=[User,'Solo / month',usd(single),'Including reserves']
 const two:Metric=[Users,'Couple / month',usd(couple),'Including reserves']
 const bank:Metric=[PiggyBank,'Reserve',usd(reserve),'Already included per month']
 const work:Metric=[Briefcase,'Remote work','Check first','No dedicated route verified']
 const data:Record<Tab,Metric[]>={
 overview:[solo,two,[Globe2,'Population','5.15m','Republic · 2022 Census'],[Landmark,'Capital','Dublin','Currency · Euro (€)']],
 visa:[visa,care,work],healthcare:[care,[HeartPulse,'Emergency dept.','€100','Possible fee without GP referral. Exemptions apply.'],[Globe2,'EHIC','Temporary','Eligible visits only']],
 finances:[[CalendarDays,'One tax year','183 days','General residence test'],[CalendarDays,'Two tax years','280 days','Combined test, exceptions below'],[Coins,'Exchange rate','US$1.0597','Per €1 · 30 Dec 2026']],
 cost:[solo,two,bank],housing:[rent,[Wallet,'Deposit limit','1 month','Where tenancy rules apply'],[House,'RTB rent data','Q2 2026','New tenancies · mixed homes']],
 travel:[fare,[Clock,'Transfer window','90 minutes','Validate each eligible leg'],[MapPin,'Outside Dublin','Plan ahead','Check last services']],
 food:[[Utensils,'Sample basket','€8.42','Four items · EURES'],[Wallet,'Monthly groceries',usd(ie.model.single[1]),'Solo example'],[Users,'For two',usd(ie.model.couple[1]),'Monthly groceries']],
 soloFemale:[],emergency:[],faq:[],lifestyle:[],community:[],customised:[solo,two,bank]}
 return data[k]
}
const groups:Partial<Record<Tab,[number,string][]>>={
 overview:[[0,'Ireland at a glance'],[5,'Everyday trade-offs'],[7,'Retirement'],[10,'Remote work'],[13,'Choosing a location']],
 visa:[[0,'Start with your status'],[4,'Permission and work'],[8,'Family and settlement'],[10,'Application planning']],
 lifestyle:[[0,'Meeting people'],[2,'A night out'],[6,'Boundaries and the law']],
 customised:[[0,'Household decisions'],[4,'Stress-test your numbers'],[9,'Moving timeline'],[13,'Decide when to move']],
 finances:[[0,'Residence tests'],[2,'Income and savings']]}
function Bars({kind}:{kind:Tab}){
 const food=kind==='food'
 const rows:[string,number][]=food?[['Bread',1.99],['Milk · 2 litres',2.35],['Eggs · 6',2.39],['Cheddar · 200 g',1.69]]:[['Galway City',2245],['Limerick City',2041],['Cork City',2002]]
 return <div className="ie-box"><h3>{food?'Inside the sample basket':'New monthly rents by city'}</h3><p>{food?'EURES price examples · four items':'RTB standardised averages · Q2 2026 · mixed dwelling types'}</p>
 {rows.map(([label,n],i)=><div className="ie-row" key={label}><span>{label}</span><i><b style={{width:(100*n/Math.max(...rows.map(r=>r[1])))+'%',background:themes[i]}}/></i><strong>{euro(n.toLocaleString('en-US'))}</strong></div>)}</div>
}
function Budget(){
 const [two,set]=useState(false)
 const total=two?couple:single
 const amounts=[...ie.model[two?'couple':'single'],reserve]
 let sum=0
 const fill=amounts.map((n,i)=>{const start=sum;sum+=100*n/total;return themes[i]+' '+start+'% '+sum+'%'}).join(',')
 return <div className="ie-box"><div className="ie-between"><h3>Where the money goes</h3><div className="ie-switch">{['Solo','Couple'].map((v,i)=><button key={v} aria-pressed={two===!!i} onClick={()=>set(!!i)}>{v}</button>)}</div></div>
 <div className="ie-chart"><div className="ie-ring" style={{background:'conic-gradient('+fill+')'}}><div><small>MONTHLY</small><strong>{usd(total)}</strong>USD</div></div>
 <div>{['Rent','Groceries','Dining','Utilities','Health','Transport','Leisure','Reserve'].map((v,i)=><div className="ie-line" key={v}><b style={{background:themes[i]}}/>{v}<strong>{usd(amounts[i])}</strong></div>)}</div></div>
 <div className="ie-between ie-total"><span>Annual spending <strong>{usd(total*12)}</strong></span><span>4% FIRE target <strong>{usd(total*300)}</strong></span></div></div>
}
export function IrelandPanel({section}:{section:string}){
 const key=(section==='cities'?'community':section) as keyof typeof ie.tabs
 const t=ie.tabs[key]
 const [pair,setPair]=useState(false),[money,setMoney]=useState(1700),[rate,setRate]=useState(4)

 const [route,setRoute]=useState('unsure')
 const [spend,setSpend]=useState('')
 const [remember,setRemember]=useState(false)
 useEffect(()=>{try{const v=JSON.parse(sessionStorage.getItem('iePlan01')||'null');if(v){setRoute(v.route);setSpend(v.spend);setRate(v.rate);setMoney(v.money);setPair(v.pair);setRemember(true)}}catch{}},[])
 useEffect(()=>{try{if(remember)sessionStorage.setItem('iePlan01',JSON.stringify({route,spend,rate,money,pair}))}catch{}},[remember,route,spend,rate,money,pair])
 const total=Number(spend)>0?Number(spend):pair?ie.baseline.couple:ie.baseline.single
 const gap=Math.max(0,total-money)*12
 const i=Object.keys(ie.tabs).indexOf(key),Icon=icons[i]
 const blocks=groups[key]||[[0,'Practical guidance'] as [number,string]]
 return <section className="ie-view" data-ie={key}>
 <header className="ie-between"><div><small>IRELAND &nbsp; / &nbsp; {t.label}</small><h2>{titles[key]}</h2></div><Icon size={32}/></header>
 {key==='emergency'&&<div className="ie-grid">{Object.entries(ie.phones).map(([label,n])=><a className="ie-call" key={n} href={'tel:'+n}><Phone/> {n}<span>{label} · Free call</span></a>)}</div>}
 {!!highlights(key).length&&<div className="ie-metrics">{highlights(key).map(([Glyph,label,value,sub],idx)=><div key={label} style={{'--tone':themes[idx]} as React.CSSProperties}><small><Glyph size={17}/>{label}</small><strong>{value}</strong><span>{sub}</span></div>)}</div>}
 {key==='overview'&&<div className="ie-grid">{[['Retirement','Conditional','For Stamp 0, check individual income, accessible savings and hospital cover.'],['Digital nomads','No dedicated route verified','Confirm your right to work before relying on a foreign salary.']].map(([name,status,detail],idx)=><article className="ie-fit" key={name}><div className="ie-between">{idx?<Briefcase/>:<PiggyBank/>}<b>{status}</b></div><h3>{name}</h3><p>{detail}</p></article>)}</div>}
 {key==='cost'&&<Budget/>}
 {['housing','community','food'].includes(key)&&<Bars kind={key}/>}
 {['travel','customised'].includes(key)&&<div className="ie-tool"><label><input type="checkbox" checked={pair} onChange={e=>setPair(e.target.checked)}/> Two adults</label>
 {key==='travel'? <p>20 Dublin adult Leap 90-minute fare windows per person before caps · €{pair?80:40} total.</p>:<div><label className="block">Residence situation <select aria-label="Residence situation" value={route} onChange={e=>setRoute(e.target.value)}><option value="unsure">Select a route</option><option value="eu">EU mobility</option><option value="foreign">Other passport</option><option value="remote">Foreign remote work</option></select></label>
 <p>{route==='unsure'?'Check residence rights separately from spending.':ie.tabs.visa.pages[route==='eu'?1:route==='foreign'?2:3][1]}</p>
 <label className="block">Monthly household spending including reserves USD <input type="number" min="1" placeholder={String(pair?ie.baseline.couple:ie.baseline.single)} value={spend} onChange={e=>setSpend(e.target.value)}/></label>
 <label className="block"><input type="checkbox" checked={remember} onChange={e=>{setRemember(e.target.checked);if(!e.target.checked)sessionStorage.removeItem('iePlan01')}}/> Remember in this tab</label>
 <label>Monthly net income USD <input type="number" min="0" value={money} onChange={e=>setMoney(Math.max(0,+e.target.value))}/></label><label>Withdrawal % <input type="number" min="0" step=".5" value={rate} onChange={e=>setRate(+e.target.value)}/></label><p>Annual surplus US${(Math.max(0,money-total)*12).toLocaleString('en-US')} · Annual gap US${gap.toLocaleString('en-US')} · Capital {rate>0&&rate<=100?'US$'+Math.round(gap*100/rate).toLocaleString('en-US'):'Choose a positive rate'}</p><button onClick={()=>{setPair(false);setMoney(1700);setRate(4);setSpend('');setRoute('unsure');setRemember(false);sessionStorage.removeItem('iePlan01')}}>Reset</button></div>}</div>}
 {blocks.map(([start,label],j)=><div key={label} className="ie-group"><h3>{label}</h3><div className={'ie-grid '+(key==='faq'?'ie-single':'')}>
 {t.pages.slice(start,blocks[j+1]?.[0]).map(([title,text],idx)=>{
 const Glyph=key==='community'?MapPin:key==='emergency'?Phone:[Icon,Compass,BookOpen,CheckCircle2][idx%4]
 const style={'--tone':themes[(idx+j)%4]} as React.CSSProperties
 if(key==='faq')return <details key={title} open className="ie-note" style={style}><summary>{title}</summary><p>{text}</p></details>
 return <article key={title} className="ie-note" style={style}><h4><span><Glyph size={18}/></span>{title}</h4><p>{text}</p></article>
 })}</div></div>)}
 <details className="ie-box"><summary>Sources & exchange rate · {t.refs.length}</summary><p>Reviewed 31 Dec 2026 · €1 = US$1.0597 on 30 Dec 2026. Estimates are for planning. Confirm requirements with the relevant authority.</p>
 {t.refs.map(id=>{const url=ie.refs[id as keyof typeof ie.refs];return <a key={id} href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname.replace('www.','')} · {id} <ArrowUpRight size={14}/></a>})}</details>
 </section>
}
