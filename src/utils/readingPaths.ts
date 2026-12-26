import type {jsPDF} from 'jspdf';
import type {Country} from '../types';
import {getCountryNomadProfile} from '../data/countryNomadProfiles';

export type Focus='both'|'retiree'|'nomad';
export const supportsPaths=(id:string)=>['portugal','spain','thailand','greece','colombia','malaysia'].includes(id);
export const focusLabel={both:'Retirement & Digital Nomad',retiree:'Retirement & FIRE',nomad:'Digital Nomad'};
const usd=(n:number)=>'$'+Math.round(n).toLocaleString('en-US');
export function pathGraphic(doc:jsPDF,c:Country,focus:Focus,work:boolean){
 const n=getCountryNomadProfile(c), r=c.costOfLiving.monthlyBudgetSingleUSD,m=n.monthlyNomadBurnUSD;
 const teal='#00786F',blue='#5042AE',ink='#172D49',muted='#435C73',gold='#B34F19';
 const rect=(x:number,y:number,w:number,h:number,color:string)=>{doc.setFillColor(color);doc.roundedRect(x,y,w,h,2,2,'F')};
 function label(x:number,y:number,t:string,size=10,color=ink,bold=false,width=171){
  doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(color);
  const lines=doc.splitTextToSize(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\xff]/g,' '),width);
  doc.text(lines,x,y,{lineHeightFactor:1.32});
 }
 const rent=n.furnishedShortTermRentUSD,desk=n.coworkingMonthlyUSD;
 const remote=focus==='nomad';
 const series:[string,number,string][]=work?[['Furnished home',rent,blue],['Desk membership',desk,teal],['Other spending',m-rent-desk,gold]]:
 remote?[['One month',m,blue],['Three months',3*m,teal],['Six months',6*m,gold]]:
 focus==='retiree'?[['Lean plan',r*.8,teal],['Base plan',r,blue],['Extra buffer',r*1.2,gold]]:
 [['Retiree',r,teal],['Digital nomad',m,blue]];
 const ceiling=Math.max(...series.map(a=>a[1]));
 rect(15,49,180,70,'#F0F6FA');
 label(21,59,work?'WHERE THE MONEY GOES   /   MONTHLY USD':remote?'CASH RUNWAY   /   USD':focus==='retiree'?'MONTHLY USD   /   BASE PLAN PLUS OR MINUS 20%':'ONE ADULT    /    MONTHLY USD',9,muted,true);
 series.forEach(([title,value,color],i)=>{
  const y=67+i*(series.length===2?18:13);
  label(21,y+5,title,10,ink,true);rect(62,y,99,6,'#DFE8F1');rect(62,y,Math.max(2,99*value/ceiling),6,color);label(166,y+5,usd(value),11,color,true);
 });
 label(21,112,work?'Other spending is the balance after rent and a desk. Replace each allowance with your own quotes.':'Planning estimates exclude moving costs. Visa income requirements are a separate test.',9,muted,false,166);
 const cards=work?[
 ['Furnished home',usd(rent), 'Check the deposit, utilities and cancellation terms.'],
 ['Work space',usd(desk),'Test a call at your normal working hour before joining.'],
 ['Six months',usd(6*m),'Keep return travel and emergency cash separate.']
 ]:remote?[
 ['Monthly spend',usd(m),'Furnished stay and a desk included.'],['Reserve at +10%',usd(m*6.6),'Six months with a cost buffer.'],['One year',usd(m*12),'Assumes the same rent throughout.']
 ]:focus==='retiree'?[
 ['One adult',usd(12*r),'Annual baseline before irregular bills.'],['Two adults',usd(c.costOfLiving.monthlyBudgetCoupleUSD*12),'Annual couple budget.'],['One adult at +10%',usd(r*13.2),'Annual stress test for higher expenses.']
 ]:[['Retirement',usd(r*12),'One year at the monthly baseline.'],['Monthly gap',usd(Math.abs(m-r)),m>=r?'Extra for the remote plan.':'Extra for the retiree plan.'],['Remote work',usd(m*6),'Six months without new income.']];
 cards.forEach(([title,value,note],i)=>{
  const x=15+61*i;rect(x,124,58,41,['#E4F6F1','#FFF2E6','#F0EDFC'][i]);label(x+4,132,title,9,muted,true);label(x+4,143,value,17,[teal,gold,blue][i],true);label(x+4,151,note,9,ink,false,50);
 });
 const rows=work?[
 ['Permission to work',n.remoteWorkVisaName+'. Confirm eligible clients, income evidence and renewal rules before you accept work.'],
 ['Test your connection','Ask for a live upload test from the actual room. Try a mobile hotspot on a different network during a video call.'],
 ['Choose a base',n.topNomadCities.slice(0,3).join(' / ')+'. Compare a week of commuting with the cost of staying closer to a desk.'],
 ['Track working days','Record arrivals, work locations and departure dates. Ask your employer about payroll and data rules before travelling.']
 ]:remote?[
 ['Before booking','Get written approval for working across borders. Check whether local clients are allowed.'],
 ['First week','Book a short stay. Walk to a workspace and test the return journey after your last meeting.'],
 ['First month','Compare actual expenses with the plan above. Include currency fees, equipment and cover for work abroad.'],
 ['Exit point','Decide how much cash must remain for a flight home, final rent and outstanding invoices.']
 ]:[
 ['Retirement route',c.visa.retirementVisaName+'. Check which pension or investment statements qualify and how old they may be.'],
 ...(focus==='both'?[['Remote work route',n.remoteWorkVisaName+'. Check permission to work separately from permission to enter.']]:[['Healthcare','Request a written quote for your age and conditions. Include waiting periods, deductibles and prescriptions.']]),
 ['Trial stay','Test an ordinary week. Visit a clinic and grocery shop, time the trip home and record actual costs.'],
 ['Before committing','Compare tax residence dates and health cover with your intended move. Allow time for translations and document checks.']
 ];
 rows.forEach(([title,note],i)=>{
  const y=178+25*i;label(16,y,'0'+(i+1),11,i%2?blue:teal,true);label(27,y,title,11,ink,true);label(27,y+6,note,10,muted,false,165);
  if(i<3){doc.setDrawColor('#DBE5EE');doc.line(16,y+17,194,y+17)}
 });
}

const actions:Record<string,string[]>={
 '01B':['Test your priorities','Choose one deal-breaker such as access to care.','Compare two neighbourhoods against it.','Repeat the visit after dark or at rush hour.'],
 '02':['Prepare a document folder','Check the validity required for your passport.','Ask which documents need an apostille.','Confirm accepted translations before paying.'],
 '02B':['Before your appointment','Save the consulate checklist with the date.','Check the expiry of police and bank letters.','Record your application reference and next deadline.'],
 '05':['Save an emergency card','Write your local address in the local language.','Save the nearest emergency department offline.','Add allergies, medicines and an emergency contact.'],
 '06':['Compare two written quotes','Check age limits at renewal and waiting periods.','Compare the deductible with your cash reserve.','Ask which hospitals bill the insurer directly.'],
 '06B':['Request the full cost','Ask whether the quote includes diagnostics.','Check follow-up fees and medication costs.','Keep itemised receipts for reimbursement.'],
 '07C':['Build a tax calendar','Log nights spent in each jurisdiction.','List income by source and payment date.','Ask an adviser which treaty evidence to retain.'],
 '10':['Price a normal week','Shop for seven days of familiar meals.','Record the price of imported staples separately.','Multiply weekly spending by 52 and divide by 12.'],
 '10B':['Ordering with confidence','Save a translated list of any food allergies.','Ask about stock, sauces and shared cooking oil.','Confirm portion sizes before ordering several dishes.'],
 '11':['Plan a day trip','Check the last return service before departure.','Mark an indoor alternative for very hot days.','Allow for entry fees, local transit and a meal.'],
 '12':['Run a door-to-door test','Time the walk from home to the nearest stop.','Check the timetable on a weekend or holiday.','Compare a pass with your actual trip count.'],
 '13':['Share a travel plan','Send your route to a trusted contact.','Agree when to check in and what to do if delayed.','Keep a second payment method separately.'],
 '13B':['Before a road trip','Confirm licence and rental insurance conditions.','Download the route for offline use.','Save breakdown assistance and a backup stop.'],
 '13C':['Check an unfamiliar address','Plan an arrival in daylight when possible.','Check the route from the drop-off to the door.','Confirm that the building entrance locks securely.'],
 '15':['Shortlist two areas','Compare the same lease length in each area.','Walk to a pharmacy, grocer and transport stop.','Record noise levels on a weekday and weekend.'],
 '16B':['Check the journey home','Look up late services before going out.','Choose a well-lit pickup point.','Keep the accommodation address available offline.'],
 '18C':['Make contacts available offline','Save essential numbers with the country prefix.','Keep a paper copy separate from your phone.','Share the contacts with a travelling companion.'],
 '19':['Set your next three dates','Choose a deadline for checking eligibility.','Schedule a review before any deposit is due.','Set a reminder well before document expiry.'],
 '19C':['Check a rule before acting','Open the issuing authority own website.','Match the route to your passport and purpose.','Save the dated guidance with your application.']
};
export function fieldNote(doc:jsPDF,code:string,bottom:number){
 const note=actions[code];
 if(!note||bottom<35||bottom>213)return;
 const y=bottom+9;
 doc.setFillColor('#EDF7F5');doc.roundedRect(15,y,180,50,3,3,'F');
 doc.setFont('helvetica','bold');doc.setTextColor('#006D67');doc.setFontSize(8.5);doc.text('FIELD NOTES   /   '+code,21,y+8);
 doc.setFontSize(13);doc.setTextColor('#1E3652');doc.text(note[0],21,y+16);
 doc.setFont('helvetica','normal');doc.setFontSize(10);
 note.slice(1).forEach((t,i)=>{doc.setDrawColor('#15837A');doc.rect(21,y+21+i*8,3,3);doc.text(t,28,y+24+i*8)});
}
