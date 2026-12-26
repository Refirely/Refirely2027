import {jsPDF} from 'jspdf'
import type {CountryComparisonMetrics as Row} from './exportComparisonPdf'
import {reviewPlans} from '../data/reviewBudgets'
const credits:Record<string,[string,string,string,string]>={
 portugal:['Lisbon · Deensel','CC BY 2.0','https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg','https://creativecommons.org/licenses/by/2.0/'],
 spain:['Alhambra · Jebulon','CC0 1.0','https://commons.wikimedia.org/wiki/File:Toit_salle_Abencerrages_Alhambra_Espagne.jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
 thailand:['Railay Beach 5 · kallerna','CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Railay_Beach_5.jpg','https://creativecommons.org/licenses/by-sa/3.0/']
}
for(const [id,c] of Object.entries(reviewPlans))if(c)credits[id]=[c.credit,c.licenseName,c.image,c.license]
const fonts=['Figtree-Regular','Figtree-Bold','NotoSerif-Bold']
const rgb=['#00756E','#275598','#AF472E','#654592'],pale=['#E4F4EE','#EAF1FC','#FCECE3','#F1ECFA']
const ink='#122E43',muted='#455F70',paper='#FFFDF8',usd=(n:number)=>'$'+Math.round(n).toLocaleString('en-US')
export function comparisonGuide(rows:Row[],assets:Record<string,string>){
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
 const page=(i:number,tag:string,title:string,sub:string)=>{
  if(i>1)d.addPage()
  d.setFillColor(paper).rect(0,0,612,864,'F')
  d.addImage(assets['compare-brand.png'],'PNG',42,23,123,42)
  text(566,48,tag.toUpperCase(),10,rgb[(i-1)%4],1,340,'right')
  text(44,115,title,31,ink,2);para(46,146,sub,516,13)
  d.setDrawColor('#CBDDDC').line(46,808,566,808)
  text(46,834,'ReFIREly    /    COUNTRY COMPARISON',10,muted,1)
  text(566,834,'0'+i+'    /    06',11,ink,1,90,'right')
 }
 function note(y:number,title:string,s:string){
  box(46,y,520,101,ink);text(63,y+27,title,15,'#FFD071',1);para(63,y+50,s,478,12,'#FFFFFF')
 }
 function bars(y:number,title:string,vals:number[]){
  text(46,y,title,17,ink,2)
  vals.forEach((v,i)=>{const h=y+20+39*i;text(46,h+12,rows[i].country.name,12,rgb[i],1,117);box(174,h,287,14,'#E1E9EB',6);if(v>0)box(174,h,287*v/Math.max(...vals),14,rgb[i],5);text(566,h+12,usd(v),13,ink,1,94,'right')})
 }
 page(1,'Retirement & remote work    /    01','Where could you live well?','Compare monthly costs, residence routes and daily life. The figures below are single-adult planning estimates in US dollars.')
 rows.forEach((r,i)=>{
  const c=r.country,x=46+(i%2)*266,y=195+Math.floor(i/2)*237
  box(x,y,254,222,pale[i]);const pic=assets['assets/countries/'+c.id+'.jpg']
  if(pic){
   const img=d.getImageProperties(pic),scale=Math.max(254/img.width,112/img.height)
   d.saveGraphicsState();d.rect(x,y,254,112,null);d.clip();d.discardPath()
   d.addImage(pic,'JPEG',x+(254-img.width*scale)/2,y+(112-img.height*scale)/2,img.width*scale,img.height*scale);d.restoreGraphicsState()
  }else{text(x+127,y+64,c.capital,23,rgb[i],2,217,'center')}
  text(x+14,y+142,c.name,20,ink,2,225);text(x+14,y+166,'Retirement',11,muted,1);text(x+130,y+166,'Remote work',11,muted,1)
  text(x+14,y+192,usd(r.coreSingleMo),19,rgb[i],1);text(x+130,y+192,usd(r.nomad.monthlyNomadBurnUSD),19,rgb[i],1)
  d.link(x,y,254,222,{pageNumber:6})
 })
 note(688,'Start with the budget that fits your household','Pages 2–3 compare retirement and remote work. Page 4 covers housing and savings. Check residence options on page 5 and open the country guides on page 6.')
 page(2,'Retirement','What a month costs','The first chart covers one adult. The second covers two adults sharing a home. Both show core living costs before irregular annual expenses.')
 bars(223,'One adult per month',rows.map(r=>r.coreSingleMo));bars(453,'Two adults per month',rows.map(r=>r.coreCoupleMo))
 const low=Math.min(...rows.map(r=>r.coreSingleMo)),high=Math.max(...rows.map(r=>r.coreSingleMo))
 note(686,'The annual difference', 'The spread between the highest and lowest single-adult plans is '+usd((high-low)*12)+' a year. Compare rent in the same season and check which utilities are included before relying on that difference.')
 page(3,'Working remotely','How much runway do you need?','The remote work plan assumes a furnished stay. Six months of runway covers six monthly budgets, with no income during that period.')
 bars(223,'Remote worker per month',rows.map(r=>r.nomad.monthlyNomadBurnUSD));bars(453,'Six months of living costs',rows.map(r=>6*r.nomad.monthlyNomadBurnUSD))
 note(686,'Before you commit','Keep deposits, visa fees and emergency travel separate. Test a video call from the actual apartment during working hours and confirm you can legally work from there.')
 page(4,'Housing & financial independence','From rent to retirement savings','Use rents to compare housing choices. They are components of the monthly plans. Adding them again would count housing twice.')
 const table=(y:number,label:string,vals:string[])=>{
  text(46,y,label,12,muted,1);vals.forEach((v,i)=>{box(46+i*col,y+9,col-5,47,pale[i],7);text(57+i*col,y+26,rows[i].country.name,10,rgb[i],1,col-25);text(57+i*col,y+46,v,14,ink,1,col-25)})
 }
 table(204,'One bedroom in the centre per month',rows.map(r=>usd(r.country.costOfLiving.rent1BedCenterUSD)))
 table(284,'One bedroom outside the centre per month',rows.map(r=>usd(r.country.costOfLiving.rent1BedOutsideUSD)))
 table(364,'Annual allowance for irregular costs per adult',rows.map(r=>usd(r.periodicSingleYr)))
 table(444,'Monthly plan including the annual allowance',rows.map(r=>usd(r.loadedSingleMo)))
 table(524,'Portfolio at a 4% annual withdrawal rate',rows.map(r=>usd(r.loadedFire4Single)))
 table(604,'Portfolio at a 3.5% annual withdrawal rate',rows.map(r=>usd(r.loadedFire35Single)))
 note(686,'How to read these estimates','The portfolio equals annual core costs plus the annual allowance, divided by the withdrawal rate. Adjust for reliable income, taxes and investment risk. Neither rate guarantees a lasting income.')
 page(5,'Residence & daily life','Can you stay and work?','Retirement and remote work can require different permissions. These are routes to investigate. Eligibility depends on your passport, residence and income.')
 rows.forEach(({country:c,nomad},i)=>{
  const y=194+i*121;box(46,y,520,111,pale[i]);text(61,y+25,c.name,16,rgb[i],2);text(550,y+25,c.currency,11,ink,1,235,'right')
  text(61,y+49,'Retirement',11,muted,1);text(158,y+49,c.visa.retirementVisaName,12,ink,1,385)
  text(61,y+70,'Remote work',11,muted,1);text(158,y+70,nomad.remoteWorkVisaName||'Check with the consulate',12,ink,1,385)
  text(61,y+91,'Language',11,muted,1);text(158,y+91,c.language,12,ink,0,385)
 })
 note(686,'Confirm before moving','Ask the consulate whether your income qualifies and what insurance it requires. Confirm work rights separately. A residence permit alone does not settle your tax position.')
 page(6,'Shortlist & sources','Choose your next visit','Open each country guide to compare healthcare, tax, safety and local life. Test a weekday routine in your preferred neighbourhood before signing a lease.')
 rows.forEach(({country:c},i)=>{
  const y=199+i*90;box(46,y,520,80,pale[i]);text(61,y+25,c.name,16,rgb[i],2);text(550,y+25,'Open country guide  >',11,rgb[i],1,180,'right')
  text(61,y+47,c.topCities.slice(0,3).map(v=>v.name.split(' (')[0]).join('   /   ')||c.capital,12,ink,1,483)
  text(61,y+66,c.climate.category+'    /    '+c.language,11,muted,0,480)
  d.link(46,y,520,80,{url:'https://refirely.com/country/'+c.id})
 })
 text(46,593,'About the figures',17,ink,2);para(46,617,'Source: ReFIREly country profiles and Compare estimates. Budgets vary by city, household and exchange rate. Confirm current prices, medical cover and immigration rules independently.',510)
 text(46,691,'Cover photography   /   Wikimedia Commons   /   cropped images',11,muted,1)
 rows.forEach(({country:c},i)=>{const credit=credits[c.id];if(!credit)return
 const y=713+i*21;text(46,y,c.name+'   /   '+credit[0],10,rgb[i],1,390);text(566,y,credit[1],10,rgb[i],1,110,'right')
 d.link(46,y-12,390,16,{url:credit[2]});d.link(455,y-12,111,16,{url:credit[3]})})
 return d
}
export async function downloadGuide(rows:Row[]){
 const assets:Record<string,string>={}
 await Promise.all([...fonts.map(f=>'fonts/'+f+'.ttf'),'compare-brand.png',...rows.filter(r=>credits[r.country.id]).map(r=>'assets/countries/'+r.country.id+'.jpg')].map(async p=>{
  const res=await fetch('/'+p);if(!res.ok)throw Error('Missing PDF asset')
  const data=new Uint8Array(await res.arrayBuffer());let raw=''
  for(let i=0;i<data.length;i+=8192)raw+=String.fromCharCode(...data.subarray(i,i+8192))
  assets[p]=btoa(raw)
 }))
 comparisonGuide(rows,assets).save('ReFIREly-Compare-'+rows.map(r=>r.country.id).join('-')+'.pdf')
}
