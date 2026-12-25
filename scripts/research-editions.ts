import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {INITIAL_COUNTRIES} from '../src/data/countries';
import {getCountryHealthcareProfile} from '../src/data/countryHealthcare';
import {getCountryFinanceAndTaxProfile} from '../src/data/countryFinancesAndTaxes';
import {getCountryHousingProfile} from '../src/data/countryHousingAndRentals';
import {getCountryDossierDetail} from '../src/data/countryDossierDetails';
import {getCountryTravelMobility} from '../src/data/countryTravelMobility';
import {getCountryGastronomyProfile} from '../src/data/countryFoodAndGastronomy';
import {resolveEmbassyHelpForNationality,getCountryEmergencyHelpProfile} from '../src/data/countryEmergencyHelp';
import {getCountryExpatReceptionProfile} from '../src/data/countryExpatReception';
import {getCountryDatingAndLifestyleProfile} from '../src/data/countryDatingAndLifestyle';
import {getSoloFemaleCountryProfile} from '../src/data/countrySoloFemaleTravel';
import {getCountryNomadProfile} from '../src/data/countryNomadProfiles';
import {getFaqsForCountry} from '../src/data/countryFaqs';
import {SHORT_TERM_VISA_DATABASE} from '../src/data/shortTermVisas';
import {getBuyerNationalityDossierBundle} from '../src/data/buyerNationalityProfiles';
import {CANONICAL_EXCHANGE_RATES,getTravelAdvisoryForCountry,getLocalRideAppsText,getRoadSafetyForCountry} from '../src/data/dossierDataRegistry';
import {getCountryDossierFreshness} from '../src/utils/dossierFreshness';

const path='src/data/editionHistory.json';
const previous=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{};
const next:Record<string, {hash:string,updated:string,revision:number}>={};
const today=new Date().toISOString().slice(0,10);
const changed=[];
for(const country of INITIAL_COUNTRIES){
 const {id,name,lastVerified}=country;
 if(next[id])throw Error('Duplicate '+id);
 const {primaryAuthority,latestRegulatoryHighlight}=getCountryDossierFreshness(id,name,lastVerified);
 const snapshot=[country,primaryAuthority,latestRegulatoryHighlight,
 ...[getCountryHealthcareProfile,getCountryFinanceAndTaxProfile,getCountryHousingProfile,
 getCountryDossierDetail,getCountryTravelMobility,getCountryGastronomyProfile,
 getCountryEmergencyHelpProfile,getCountryExpatReceptionProfile,getCountryDatingAndLifestyleProfile,
 getSoloFemaleCountryProfile,getCountryNomadProfile,getFaqsForCountry,
 getTravelAdvisoryForCountry,getRoadSafetyForCountry].map(get=>get(country)),
 SHORT_TERM_VISA_DATABASE[id],CANONICAL_EXCHANGE_RATES[id],getLocalRideAppsText(id),
 getBuyerNationalityDossierBundle(country,'india'),getBuyerNationalityDossierBundle(country,'Brazil'),
 INITIAL_COUNTRIES.map(n=>resolveEmbassyHelpForNationality(country,n.name)).filter(contact=>contact?.hasDirectEmbassyRecord)];
 const hash=createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
 const old=previous[id];
 if(old?.hash===hash)next[id]=old;
 else {
   changed.push(id);
   next[id]={hash,revision:(old?.revision??0)+1,updated:today};
 }
}
console.log(Object.keys(next).length,'destinations. Changed:',changed.length,changed.slice(0,12));
const result=JSON.stringify(next,null,2)+'\n';
if(process.argv.includes('--check')){
 if(result!==readFileSync(path,'utf8'))throw Error('Run npm run editions and commit the updated edition history.');
}else writeFileSync(path,result);
