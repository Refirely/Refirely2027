import type {Country} from '../types';
import type {NationalitySectionRow} from './buyerNationalityProfiles';
export type Residence={current:string;tax:string[]};
export const emptyResidence:Residence={current:'',tax:[]};
export const brTreaty='https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/acordos-internacionais/acordos-para-evitar-a-dupla-tributacao/portugal';
export function guidance(c:Country,passport:string,r:Residence=emptyResidence){
 const rows:NationalitySectionRow[]=[];
 function add(code:string,title:string,summary:string,sourceLabel?:string,sourceUrl?:string){
  rows.push({code,category:title,title,summary,sourceLabel,sourceUrl,status:'needs_review'});
 }
 const home=r.current;
 const resident=c.name===home;
 add('route','Your situation',passport+' passport • '+(home?'Living in '+home:'Residence unspecified')+' • '+(resident?'Already in ':'Considering ')+c.name+'. '+(resident?'Check permit renewal, local registration and re-entry dates.':home?'Check which consulate accepts applications from legal residents of '+home+'.':'Confirm the consular district of your legal residence before applying.'));
 if(passport===c.name)add('stay','Returning citizen','Check local registration, social security and any returning-resident relief. Family members with another passport may need their own permission.');
 else if(passport==='Brazil'&&c.id==='portugal'){
  add('stay','Brazilian passport in Portugal','Confirm the current short-stay visa exemption and remaining Schengen days before travelling. For a move, check the applicable national visa and current CPLP residence procedure with Portugal’s consulate. A visitor exemption alone does not confer residence or work rights.','Portuguese visa portal','https://vistos.mne.gov.pt/en/');
 }else add('stay','Entry and residence','No verified visa-waiver determination for this selection here. Check ordinary-passport visitor rules separately from the '+c.visa.retirementVisaName+' route, work rights and family permits.');
 add('tax','Tax residence', (r.tax.length?'Declared jurisdictions: '+r.tax.join(', ')+'. ':'Tax residence unknown. ')+(c.id==='portugal'?'Portugal considers stays of more than 183 days in the applicable 12-month period and may also consider a habitual home during a shorter stay. ':'Review local day counts and permanent-home tests. ')+'Check pension source and residence separately before requesting treaty relief.',c.id==='portugal'?'Portuguese tax code, Article 16':undefined,c.id==='portugal'?'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/Cod_download/Documents/CIRS.pdf':undefined);
 if(c.id==='portugal'&&(passport==='Brazil'||home==='Brazil'||r.tax.includes('Brazil')))add('treaty','Brazil and Portugal','Receita Federal lists the income tax convention under Decree 4.012/2001. Check treaty residence, the article for each pension or income type, withholding and proof of foreign tax. Citizenship alone does not establish entitlement.','Receita Federal',brTreaty);
 else if(passport!=='India'||home&&home!==passport)add('treaty','Treaty check','Treaty coverage for '+(r.tax.join(' and ')||home||'your residence')+' and other relevant jurisdictions is unconfirmed. Check the current convention, effective dates and income source. Missing evidence does not imply that no treaty exists.');
 if(passport==='India'||home==='India')add('fx','Transfers from India','The RBI Liberalised Remittance Scheme covers resident individuals under the applicable foreign exchange rules. Holding an Indian passport abroad does not establish eligibility. Confirm FEMA residence, account type and permitted purpose with an authorised dealer before relying on limits.','Reserve Bank of India','https://www.rbi.org.in/commonperson/english/scripts/FAQs.aspx?Id=1834');
 if(passport==='India'&&c.id==='colombia')add('help','Indian community in Colombia','The Indian embassy in Bogotá publishes consular services and cultural programmes. Check its events and speak to local residents about language access and daily life. No verified nationality-specific reception rating is available.','Embassy of India, Bogotá','https://www.eoibogota.gov.in/page/contact-us/');
 else if(passport==='Brazil'&&c.id==='portugal')add('help','Settling in Portugal','Shared Portuguese can help with daily tasks. Check differences in administrative vocabulary and recognition of Brazilian qualifications. Consult local Brazilian associations for experiences with housing and work.','Brazilian consulate in Lisbon','https://www.gov.br/mre/pt-br/consulado-lisboa');
 else add('help','Local experience','Ask local community groups about language support, housing and access to services in '+(c.topCities?.[0]?.name||c.capital)+'. Experiences vary. We have no verified assessment of how residents receive this nationality.');
 return rows;
}
