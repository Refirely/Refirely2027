import type {Country} from '../types';
import type {DossierExportOptions} from './exportCountryDossierPdf';
export type ArchiveOutput={version:string;date:string;capture:(data:ArrayBuffer,pages:number)=>void};
export const standardOptions:DossierExportOptions={
  includeExecutiveSummary:true,includeVisaAndLegal:true,includeShortTermVisas:true,includeHealthcareAndInsurance:true,
  includeCostAndBudget:true,includeHousingAndRentals:true,includeFIREModeling:true,includeFoodAndGastronomy:true,
  includeTravelAndMobility:true,includeClimateAndTowns:true,includeDemographicsAndLifestyle:true,includeDiscreetNightlife:true,
  includeRelocationFaqs:true,includePersonalReadinessAndJournal:false,includeCommunityAndMeetups:false,includeEmergencyHelpAndEmbassy:true,
  includeCustomisedForYou:false
 };
export async function archiveEdition(country:Country,version:string,date:string,status:(s:string)=>void){
 const {generateCountryDossierPdf}=await import('./exportCountryDossierPdf');
 const {generateDossierPreviewPdf,generateDossierContentsPdf}=await import('./exportDossierPreviewAndContentsPdf');
 const options=standardOptions;
 const files:Record<string,string>={};
 let pages=0;
 function target(key:string):ArchiveOutput{
  status('Preparing '+country.name+' '+version+' · '+key+'… Keep this tab open.');
  return {version,date,capture(data,count){
   if(key==='master')pages=count;
   const bytes=new Uint8Array(data);
   let binary='';
   for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
   files[key]=btoa(binary);
  }};
 }
 await generateCountryDossierPdf({country,currentUserId:'commercial',commercialEdition:true,threads:[],meetups:[],buyerNationality:'none',options},target('master'));
 if(!pages)throw Error('Master edition could not be created.');
 await generateDossierPreviewPdf(country,options,pages,target('preview'));
 await generateDossierContentsPdf(country,options,pages,target('contents'));
 status('Storing private PDFs before publishing…');
 return {version,date,files};
}
