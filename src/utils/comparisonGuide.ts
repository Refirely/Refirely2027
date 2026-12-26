import palettes from '../data/guidePalettes.json'
import changes from '../data/guideCredits.json'
import {jsPDF} from 'jspdf'
import type {CountryComparisonMetrics as Row} from './exportComparisonPdf'
import {reviewPlans} from '../data/reviewBudgets'
const credits:Record<string,[string,string,string,string]>={
 portugal:['Lisbon · Deensel','CC BY 2.0','https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg','https://creativecommons.org/licenses/by/2.0/'],
 thailand:['Railay Beach 5 · kallerna','CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Railay_Beach_5.jpg','https://creativecommons.org/licenses/by-sa/3.0/']
}
for(const [id,c] of Object.entries(reviewPlans))if(c)credits[id]=[c.credit,c.licenseName,c.image,c.license]
const fonts=['Figtree-Regular','Figtree-Bold','NotoSerif-Bold']
for(const [id,v] of Object.entries(changes))credits[id]=[v[0],v[1],v[2],v[3]]
export const guidePhoto=(id:string)=> id==='colombia'?'guide-art/cartagena.png':(id in changes?'guide-art/':'assets/countries/')+id+'.jpg'
export const guideFlag=(id:string)=>'guide-art/'+id+'.png'
const themes:Record<string,string[]>=palettes
const ink='#122E43',muted='#455F70',paper='#FFFDF8',usd=(n:number)=>'$'+Math.round(n).toLocaleString('en-US')
export function comparisonGuide(rows:Row[],assets:Record<string,string>){
 const rgb=rows.map(r=>r.country.id==='portugal'?'#235485':themes[r.country.id][1])
 const pale=rows.map(r=>r.country.id==='portugal'?'#EAF1FC':themes[r.country.id][2])
 const d=new jsPDF({unit:'pt',format:[612,864],compress:true})
 fonts.forEach(f=>{d.addFileToVFS(f+'.ttf',assets['fonts/'+f+'.ttf']);d.addFont(f+'.ttf',f,'normal')})
 const box=(x:number,y:number,w:number,h:number,color:string,r=10)=>d.setFillColor(color).roundedRect(x,y,w,h,r,r,'F')
 function text(x:number,y:number,s:string,size=12,color=ink,font=0,w=520,align:'left'|'center'|'right'='left'){
  d.setFont(fonts[font]).setFontSize(size).setTextColor(color)
  d.setFontSize(Math.min(size,size*w/Math.max(1,d.getTextWidth(s))))
  d.text(s,x,y,{align})
 }
 const para=(x:number,y:number,s:string,w:number,size=12,color=muted)=>{
  d.setFont(fonts[0]).setFontSize(size).setTextColor(color)
  d.text(d.splitTextToSize(s,w),x,y,{lineHeightFactor:1.36})
 }
 const n=rows.length,col=520/n
 const flag=(i:number,x:number,y:number,h=14)=>{
  const id=rows[i].country.id
  const w=h*(id==='malaysia'?2:1.5)
  d.saveGraphicsState();d.roundedRect(x,y,w,h,.12*h,.12*h,null);d.clip();d.discardPath()
  d.addImage(assets[guideFlag(id)],'PNG',x,y,w,h);d.restoreGraphicsState()
 }
 const page=(i:number,tag:string,title:string,sub:string)=>{
  if(i>1)d.addPage()
  d.setFillColor(paper).rect(0,0,612,864,'F')
  d.addImage(assets['compare-brand.png'],'PNG',42,23,123,42)
  text(566,48,tag.toUpperCase(),10,rgb[(i-1)%n],1,340,'right')
  text(44,115,title,31,ink,2);para(46,146,sub,516,13)
  d.setDrawColor('#CBDDDC').line(46,808,566,808)
  text(46,834,'ReFIREly    /    COUNTRY COMPARISON',10,muted,1)
  if(i>2){text(467,834,'Contents',10,rgb[0],1,66,'right');d.link(390,815,84,30,{pageNumber:2})}
  text(566,834,String(i).padStart(2,'0')+'    /    16',11,ink,1,90,'right')
 }
 function note(y:number,title:string,s:string){
  box(46,y,520,101,ink);text(63,y+27,title,15,'#FFD071',1);para(63,y+50,s,478,12,'#FFFFFF')
 }
 function bars(y:number,title:string,vals:number[]){
  text(46,y,title,17,ink,2)
  vals.forEach((v,i)=>{const h=y+20+39*i;flag(i,46,h,13);text(77,h+12,rows[i].country.name,12,rgb[i],1,92);box(174,h,287,14,'#E1E9EB',6);if(v>0)box(174,h,287*v/Math.max(...vals),14,rgb[i],5);text(566,h+12,usd(v),13,ink,1,94,'right')})
 }
 page(1,'Retirement & remote work    /    01','Where could you live well?','Compare monthly costs, residence routes and daily life. The figures below are single-adult planning estimates in US dollars.')
 rows.forEach((r,i)=>{
  const c=r.country,x=46+(i%2)*266,y=195+Math.floor(i/2)*237
  box(x,y,254,222,pale[i],23);const pic=assets[guidePhoto(c.id)]
  if(pic){
   const img=c.id==='spain'?{width:1280,height:853}:d.getImageProperties(pic),scale=Math.max(254/img.width,112/img.height)
   d.saveGraphicsState();d.roundedRect(x+6,y+6,242,105,18,18,null);d.clip();d.discardPath()
   d.addImage(pic,c.id==='colombia'?'PNG':'JPEG',x+(254-img.width*scale)/2,y+6+(105-img.height*scale)*(c.id==='colombia' ? .055 : c.id==='spain' ? .35 : .5),img.width*scale,img.height*scale);d.restoreGraphicsState()
  }else{text(x+127,y+64,c.capital,23,rgb[i],2,217,'center')}
  flag(i,x+15,y+124,18);text(x+59,y+140,c.name,19,ink,2,185);text(x+14,y+166,'Retirement',11,muted,1);text(x+130,y+166,'Remote work',11,muted,1)
  text(x+14,y+192,usd(r.coreSingleMo),19,rgb[i],1);text(x+130,y+192,usd(r.nomad.monthlyNomadBurnUSD),19,rgb[i],1)
  d.link(x,y,254,222,{pageNumber:16})
 })
 note(688,'Start with the budget that fits your household','Turn to the index or select a cover card to open the country directory. Start with the monthly budget, then check your residence route before narrowing the list.')
 page(2,'Contents','Find your starting point','Select a topic to jump to its page. Each destination keeps the same colour and flag throughout the guide.')
 const topics=['Single and couple budgets','Remote work and cash runway','Retirement savings targets','Rent and household expenses','Working from home','Residence and language','Tax residence','Public healthcare','Climate and mobility','Community and social life','Safety after dark','Budget stress test','Your scouting trip','Country links and photo credits']
 topics.forEach((title,i)=>{
  const x=46+266*(i%2),y=201+Math.floor(i/2)*68
  box(x,y,254,56,pale[Math.floor(i/2)%n],13)
  text(x+14,y+33,String(i+3).padStart(2,'0'),14,rgb[Math.floor(i/2)%n],1)
  text(x+45,y+33,title,12,ink,1,197);d.link(x,y,254,56,{pageNumber:i+3})
 })
 rows.forEach((r,i)=>{const x=46+i*col;flag(i,x,711,15);text(x+33,724,r.country.name,12,rgb[i],1,col-36)})
 para(46,769,'All prices are planning estimates in US dollars. Use the country links on page 16 to check the underlying research before you book.',520,11)
 page(3,'Retirement','What a month costs','The first chart covers one adult. The second covers two adults sharing a home. Both show core living costs before irregular annual expenses.')
 bars(223,'One adult per month',rows.map(r=>r.coreSingleMo));bars(453,'Two adults per month',rows.map(r=>r.coreCoupleMo))
 const low=Math.min(...rows.map(r=>r.coreSingleMo)),high=Math.max(...rows.map(r=>r.coreSingleMo))
 note(686,'The annual difference', 'The spread between the highest and lowest single-adult plans is '+usd((high-low)*12)+' a year. Compare rent in the same season and check which utilities are included before relying on that difference.')
 page(4,'Working remotely','How much runway do you need?','The remote work plan assumes a furnished stay. Six months of runway covers six monthly budgets, with no income during that period.')
 bars(223,'Remote worker per month',rows.map(r=>r.nomad.monthlyNomadBurnUSD));bars(453,'Six months of living costs',rows.map(r=>6*r.nomad.monthlyNomadBurnUSD))
 note(686,'Before you commit','Keep deposits, visa fees and emergency travel separate. Test a video call from the actual apartment during working hours and confirm you can legally work from there.')
 page(5,'Housing & financial independence','From rent to retirement savings','Use rents to compare housing choices. They are components of the monthly plans. Adding them again would count housing twice.')
 const table=(y:number,label:string,vals:string[])=>{
  text(46,y,label,12,muted,1);vals.forEach((v,i)=>{box(46+i*col,y+9,col-5,47,pale[i],7);flag(i,57+i*col,y+16,11);text(83+i*col,y+26,rows[i].country.name,10,rgb[i],1,col-43);text(57+i*col,y+46,v,14,ink,1,col-25)})
 }
 table(204,'One bedroom in the centre per month',rows.map(r=>usd(r.country.costOfLiving.rent1BedCenterUSD)))
 table(284,'One bedroom outside the centre per month',rows.map(r=>usd(r.country.costOfLiving.rent1BedOutsideUSD)))
 table(364,'Annual allowance for irregular costs per adult',rows.map(r=>usd(r.periodicSingleYr)))
 table(444,'Monthly plan including the annual allowance',rows.map(r=>usd(r.loadedSingleMo)))
 table(524,'Portfolio at a 4% annual withdrawal rate',rows.map(r=>usd(r.loadedFire4Single)))
 table(604,'Portfolio at a 3.5% annual withdrawal rate',rows.map(r=>usd(r.loadedFire35Single)))
 note(686,'How to read these estimates','Add the annual allowance to a year of core costs, then divide the total by the withdrawal rate. Adjust for reliable income, taxes and investment risk. Neither rate guarantees a lasting income.')
 function grid(i:number,topic:string,title:string,intro:string,fields:[string,(r:Row)=>string][],tip:string,detail:string){
  page(i,topic,title,intro);fields.forEach(([label,get],k)=>table(204+80*k,label,rows.map(get)));note(686,tip,detail)
 }
 grid(6,'Housing','What goes into the rent?','Compare apartments of the same size and lease length. Furnished short stays often include services that a longer lease leaves to the tenant.',[
  ['One bedroom in the centre per month',r=>usd(r.country.costOfLiving.rent1BedCenterUSD)],
  ['One bedroom outside the centre per month',r=>usd(r.country.costOfLiving.rent1BedOutsideUSD)],
  ['Monthly rent difference, centre minus outside',r=>usd(r.country.costOfLiving.rent1BedCenterUSD-r.country.costOfLiving.rent1BedOutsideUSD)],
  ['Furnished short stay per month',r=>usd(r.nomad.furnishedShortTermRentUSD)],
  ['Monthly utilities allowance',r=>usd(r.country.costOfLiving.utilitiesMonthlyUSD)],
  ['Inexpensive restaurant meal per person',r=>usd(r.country.costOfLiving.mealInexpensiveUSD)]
 ],'Price the commute','For a home outside the centre, subtract extra transport and parking costs from the rent difference. Ask for two recent utility bills, including a peak heating or cooling month.')
 grid(7,'Remote work','Can you work from this home?','The monthly plan already includes housing. Internet speeds are indicative figures from the country profiles. Test the connection at the address you are considering.',[
  ['Monthly remote work budget',r=>usd(r.nomad.monthlyNomadBurnUSD)],
  ['Furnished rent as a share of the budget',r=>Math.round(100*r.nomad.furnishedShortTermRentUSD/r.nomad.monthlyNomadBurnUSD)+'%'],
  ['Monthly coworking allowance',r=>usd(r.nomad.coworkingMonthlyUSD)],
  ['Internet speed estimate',r=>r.nomad.verifiedInternetMbps+' Mbps'],
  ['Three months without income',r=>usd(r.nomad.monthlyNomadBurnUSD*3)],
  ['Twelve months of remote work',r=>usd(r.nomad.monthlyNomadBurnUSD*12)]
 ],'Before signing a lease','Test upload speed on a video call at your usual working hour. Find a backup workspace and check whether a mobile hotspot works from the desk.')
 page(8,'Residence & daily life','Can you stay and work?','Retirement and remote work can require different permissions. These are routes to investigate. Eligibility depends on your passport, residence and income.')
 rows.forEach(({country:c,nomad},i)=>{
  const y=194+i*121;box(46,y,520,111,pale[i]);flag(i,61,y+11,15);text(98,y+25,c.name,16,rgb[i],2);text(550,y+25,c.currency,11,ink,1,235,'right')
  text(61,y+49,'Retirement',11,muted,1);text(158,y+49,c.visa.retirementVisaName,12,ink,1,385)
  text(61,y+70,'Remote work',11,muted,1);text(158,y+70,nomad.remoteWorkVisaName||'Check with the consulate',12,ink,1,385)
  text(61,y+91,'Language',11,muted,1);text(158,y+91,c.language,12,ink,0,385)
 })
 note(686,'Confirm before moving','Ask the consulate whether your income qualifies and what insurance it requires. Confirm work rights separately. A residence permit alone does not settle your tax position.')
 function profiles(i:number,topic:string,title:string,intro:string,get:(r:Row)=>string,tip:string){
  page(i,topic,title,intro)
  rows.forEach((r,k)=>{
   const y=188+148*k;box(46,y,520,138,pale[k],15);flag(k,62,y+14,15)
   text(100,y+27,r.country.name,15,rgb[k],2)
   let size=12.2;const body=get(r).replace(/;/g,',')
   d.setFont(fonts[0]).setFontSize(size)
   while(d.splitTextToSize(body,484).length*size*1.36>89 && size>9){size-=.2;d.setFontSize(size)}
   para(63,y+50,body,484,size,ink)
  })
  text(46,793,tip,11,muted,1,515)
 }
 profiles(9,'Tax planning','When might tax residence start?','Day counting rules differ. A home, family ties or an economic base can matter as well. These notes are general and cannot establish your individual position.',r=>r.country.visa.taxStatus,'Keep a dated travel log and check the treaty with your current tax jurisdiction.')
 profiles(10,'Healthcare','How would you access care?','Ask how to register, which treatments are covered and when the cover starts. An immigration insurance requirement and local health coverage are separate questions.',r=>r.country.lifestyle.publicHealthcareAccess,'Confirm coverage for existing conditions, prescriptions and your preferred clinic.')
 grid(11,'Daily life','Climate and getting around','These country profiles describe typical conditions around selected destinations. Towns at different elevations or on opposite coasts can feel very different.',[
  ['Climate profile',r=>r.country.climate.category],['Average temperature',r=>r.country.climate.averageTempC+' °C'],
  ['Indicative annual sunny days',r=>String(r.country.climate.annualSunnyDays)],['Average humidity',r=>r.country.climate.humidityPercent+'%'],
  ['Walkability estimate out of 100',r=>String(r.country.lifestyle.walkabilityScore)],['English proficiency estimate',r=>r.country.lifestyle.englishProficiency]
 ],'Try the least comfortable season','Walk from the apartment to a pharmacy and grocery store in the afternoon. Check shade, pavements, steep streets and the last bus home. Walkability and language ratings are editorial estimates.')
 profiles(12,'Community','What would your week feel like?','These examples suggest ways to meet people. They describe common activities in the country guide and cannot predict your personal experience.',r=>r.country.demographics.socialAtmosphere+'  Places to explore include '+r.country.topCities.slice(0,3).map(c=>c.name.split(' (')[0]).join(', ')+'.','Look for recurring local activities where you can build friendships over time.')
 profiles(13,'Solo travel','Planning the journey home','Use these notes as starting points for a local safety check. Conditions can vary street by street and change after dark.',r=>r.soloFemale.nightWalkabilityDetail,'Ask locally about your exact route and save a reliable alternative before going out.')
 grid(14,'Stress test','If living costs rise by 10%','This example increases all core living expenses by 10% for a full year. It excludes the separate irregular-cost allowance and makes no forecast about actual inflation.',[
  ['Single adult per month today',r=>usd(r.coreSingleMo)],['Single adult per month after the increase',r=>usd(r.coreSingleMo*1.1)],
  ['Single adult extra cost per year',r=>usd(r.coreSingleMo*1.2)],['Couple per month after the increase',r=>usd(r.coreCoupleMo*1.1)],
  ['Couple extra cost per year',r=>usd(r.coreCoupleMo*1.2)],['Six months of remote work after the increase',r=>usd(r.nomad.monthlyNomadBurnUSD*6.6)]
 ],'Check your margin','Subtract the stressed monthly budget from reliable after-tax income. If the result is negative, test a lower rent or a shorter stay before drawing on long-term savings.')
 page(15,'Field notes','Test your shortlist','Print this page or annotate it in a PDF reader. Choose one neighbourhood per country. Record local quotes for the same month and convert them at the same exchange rate.')
 rows.forEach((r,i)=>{
  const y=189+i*122;box(46,y,520,113,pale[i],14);flag(i,61,y+14,16);text(101,y+27,r.country.name,15,rgb[i],2)
  ;['Neighbourhood','Rent and bills','Clinic and travel time','Biggest uncertainty'].forEach((v,j)=>{
   const x=62+j%2*251,h=y+50+Math.floor(j/2)*33;text(x,h,v,10,muted,1);d.setDrawColor('#7893A0').line(x,h+17,x+226,h+17)
  })
 })
 note(691,'Make the next decision','Which two places meet your minimum requirements for residence, healthcare and cost? Write down the one unanswered question that would change your choice.')
 page(16,'Shortlist & sources','Choose your next visit','Open each country guide to compare healthcare, tax, safety and local life. Test a weekday routine in your preferred neighbourhood before signing a lease.')
 rows.forEach(({country:c},i)=>{
  const y=199+i*90;box(46,y,520,80,pale[i]);flag(i,61,y+11,15);text(98,y+25,c.name,16,rgb[i],2);text(550,y+25,'Open country guide  >',11,rgb[i],1,180,'right')
  text(61,y+47,c.topCities.slice(0,3).map(v=>v.name.split(' (')[0]).join('   /   ')||c.capital,12,ink,1,483)
  text(61,y+66,c.climate.category+'    /    '+c.language,11,muted,0,480)
  d.link(46,y,520,80,{url:'https://refirely.com/country/'+c.id})
 })
 text(46,593,'About the figures',17,ink,2);para(46,617,'Source: ReFIREly country profiles and Compare estimates. Budgets vary by city, household and exchange rate. Confirm current prices, medical cover and immigration rules independently.',510)
 text(46,668,'National flags from FlagCDN · shown for identification',10,muted,0);d.link(46,655,285,18,{url:'https://flagcdn.com/'})
 text(46,691,'Cover art   /   Wikimedia Commons photography and credited illustrations',11,muted,1)
 rows.forEach(({country:c},i)=>{const credit=credits[c.id];if(!credit)return
 const y=713+i*21;text(46,y,c.name+'   /   '+credit[0],10,rgb[i],1,390);text(566,y,credit[1],10,rgb[i],1,110,'right')
 if(credit[2])d.link(46,y-12,390,16,{url:credit[2]});if(credit[3])d.link(455,y-12,111,16,{url:credit[3]})})
 return d
}
export async function downloadGuide(rows:Row[]){
 const assets:Record<string,string>={}
 await Promise.all([...fonts.map(f=>'fonts/'+f+'.ttf'),'compare-brand.png',...rows.flatMap(r=>[guidePhoto(r.country.id),guideFlag(r.country.id)])].map(async p=>{
  const res=await fetch('/'+p);if(!res.ok)throw Error('Missing PDF asset')
  const data=new Uint8Array(await res.arrayBuffer());let raw=''
  for(let i=0;i<data.length;i+=8192)raw+=String.fromCharCode(...data.subarray(i,i+8192))
  assets[p]=btoa(raw)
 }))
 comparisonGuide(rows,assets).save('ReFIREly-Compare-'+rows.map(r=>r.country.id).join('-')+'.pdf')
}
