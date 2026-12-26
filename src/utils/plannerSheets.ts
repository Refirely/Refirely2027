import {AcroFormTextField,type jsPDF} from 'jspdf';
import sheets from '../data/plannerSheets.json';

// Keep fields local to the PDF. No submission action, scripts, profile data or network requests.
export function plannerSheets(doc:jsPDF,currency:string,begin:(title:string,first:boolean)=>void){
 sheets.forEach((s,i)=>{
  begin(s.title,i===0);
  function label(t:string,x:number,y:number,size=11,color='#18314C',bold=false,width=165){
   doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(color);
   doc.text(doc.splitTextToSize(t,width),x,y,{lineHeightFactor:1.38});
  }
  function box(y:number,h:number,color:string){
   doc.setFillColor(color);doc.roundedRect(15,y,180,h,2,2,'F');
  }
  function field(j:number,x:number,y:number,width:number,height:number){
   doc.setFillColor('#FFFFFF');doc.setDrawColor('#B6CDD7');doc.rect(x,y,width,height,'FD');
   const f=new AcroFormTextField();
   f.fieldName='planner_'+(i+1)+'_'+j;
   f.x=x+1;f.y=y+1;f.width=width-2;f.height=height-2;
   f.fontSize=11;f.maxLength=j===11?120:23;f.multiline=j===11;f.showWhenPrinted=true;
   doc.addField(f);
  }
  label('PLANNER    /    0'+(i+1)+' OF 05     '+s.tag.toUpperCase(),16,58,9,'#007368',true);
  label(s.desc,16,68,11,'#334963',false,175);
  box(88,14,'#18314C');
  s.cols.forEach((t,j)=>label(t.replace('{currency}',currency),[18,79,138][j],96,9,'#FFFFFF',true,55));
  s.labels.forEach((l,j)=>{
   const y=103+17*j;box(y,16,j%2?'#F3F7FC':'#EAF6F3');label(l,18,y+9,10,'#18314C',true,58);
   field(j*2+1,77,y+2,56,12);field(j*2+2,136,y+2,56,12);
  });
  label(s.prompt,16,198,11,'#18314C',true,177);field(11,16,204,178,22);
  box(232,27,'#F1EEFF');label('PLANNING TIP',20,240,9,'#554999',true);label(s.tip,20,247,10);
  label('Type or print. Enter totals manually and save your own copy in a PDF reader.',16,270,10);
 });
}
