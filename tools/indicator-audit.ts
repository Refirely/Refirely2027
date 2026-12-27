import {INITIAL_COUNTRIES} from '../src/data/countries'
import {writeFileSync} from 'node:fs'
import {reviewPlans} from '../src/data/reviewBudgets'
import {SHORT_TERM_VISA_DATABASE} from '../src/data/shortTermVisas'
import {getCountryExpatReceptionProfile} from '../src/data/countryExpatReception'
import {getCountryFinanceAndTaxProfile} from '../src/data/countryFinancesAndTaxes'
import {getCountryHousingProfile} from '../src/data/countryHousingAndRentals'
import {getCountryDossierDetail} from '../src/data/countryDossierDetails'
import {getCountryDatingAndLifestyleProfile} from '../src/data/countryDatingAndLifestyle'
import {getFaqsForCountry} from '../src/data/countryFaqs'
import {getCountryEmergencyHelpProfile} from '../src/data/countryEmergencyHelp'
import {getSoloFemaleCountryProfile} from '../src/data/countrySoloFemaleTravel'
import {getCountryTravelMobility} from '../src/data/countryTravelMobility'
import {getCountryGastronomyProfile} from '../src/data/countryFoodAndGastronomy'
import {getCountryHealthcareProfile} from '../src/data/countryHealthcare'
import {getCountryNomadProfile} from '../src/data/countryNomadProfiles'
const lines=[['country','field','value','review reason']]
for(const c of INITIAL_COUNTRIES){
 const data:Record<string,unknown>={country:c,visas:SHORT_TERM_VISA_DATABASE[c.id]}
 data.countryExpatReception=getCountryExpatReceptionProfile(c)
 data.countryFinancesAndTaxes=getCountryFinanceAndTaxProfile(c)
 data.countryHousingAndRentals=getCountryHousingProfile(c)
 data.countryDossierDetails=getCountryDossierDetail(c)
 data.countryDatingAndLifestyle=getCountryDatingAndLifestyleProfile(c)
 data.countryFaqs=getFaqsForCountry(c)
 data.countryEmergencyHelp=getCountryEmergencyHelpProfile(c)
 data.countrySoloFemaleTravel=getSoloFemaleCountryProfile(c)
 data.countryTravelMobility=getCountryTravelMobility(c)
 data.countryFoodAndGastronomy=getCountryGastronomyProfile(c)
 data.countryHealthcare=getCountryHealthcareProfile(c)
 data.countryNomadProfiles=getCountryNomadProfile(c)
 data.review=reviewPlans[c.id]
 function scan(v:any,key:string){
  if(v&&typeof v==='object'){for(const [k,x] of Object.entries(v))scan(x,key+'.'+k);return}
  const flags=[]
  if(/score|rating|index|reliability|verdict|walkability|expatCommunity|difficulty|openness|speed|mbps|rank|coverage|safety|confidence|threshold|monthly|premium|budget|price|taxrate|median|average/i.test(key.split('.').pop()!))flags.push('metric needing source trace')
  if(/check locally|check local groups|request a quote|verify locally|check at|test the address|to be confirmed|not available|no recent data|unknown|verify with|check current|verify current|TBD/i.test(String(v)))flags.push('possible placeholder')
  if(/numbeo/i.test(String(v)))flags.push('licence review')
  if(flags.length)lines.push([c.id,key,String(v).slice(0,200),flags.join(' + ')])
 }
 scan(data,'profile')
}
writeFileSync(process.argv[2],lines.map(row=>row.map(v=>JSON.stringify(v).replace(/\\"/g,'""')).join(',')).join('\n'))
console.log(INITIAL_COUNTRIES.length,lines.length-1)
