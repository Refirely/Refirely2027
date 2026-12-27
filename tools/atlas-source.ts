import life from '../src/data/life.json'
import {places} from '../src/data/shortlist'
import {reviewPlans} from '../src/data/reviewBudgets'
import {INITIAL_COUNTRIES} from '../src/data/countries'
import {SHORT_TERM_VISA_DATABASE} from '../src/data/shortTermVisas'
const c=INITIAL_COUNTRIES.find(x=>x.id===process.argv[2])!
const data:Record<string,unknown>={country:c,visas:SHORT_TERM_VISA_DATABASE[process.argv[2]]}
import {getCountryExpatReceptionProfile} from '../src/data/countryExpatReception'
data.countryExpatReception=getCountryExpatReceptionProfile(c)
import {getCountryFinanceAndTaxProfile} from '../src/data/countryFinancesAndTaxes'
data.countryFinancesAndTaxes=getCountryFinanceAndTaxProfile(c)
import {getCountryHousingProfile} from '../src/data/countryHousingAndRentals'
data.countryHousingAndRentals=getCountryHousingProfile(c)
import {getCountryDossierDetail} from '../src/data/countryDossierDetails'
data.countryDossierDetails=getCountryDossierDetail(c)
import {getCountryDatingAndLifestyleProfile} from '../src/data/countryDatingAndLifestyle'
data.countryDatingAndLifestyle=getCountryDatingAndLifestyleProfile(c)
import {getFaqsForCountry} from '../src/data/countryFaqs'
data.countryFaqs=getFaqsForCountry(c)
import {getCountryEmergencyHelpProfile} from '../src/data/countryEmergencyHelp'
data.countryEmergencyHelp=getCountryEmergencyHelpProfile(c)
import {getSoloFemaleCountryProfile} from '../src/data/countrySoloFemaleTravel'
data.countrySoloFemaleTravel=getSoloFemaleCountryProfile(c)
import {getCountryTravelMobility} from '../src/data/countryTravelMobility'
data.countryTravelMobility=getCountryTravelMobility(c)
import {getCountryGastronomyProfile} from '../src/data/countryFoodAndGastronomy'
data.countryFoodAndGastronomy=getCountryGastronomyProfile(c)
import {getCountryHealthcareProfile} from '../src/data/countryHealthcare'
data.countryHealthcare=getCountryHealthcareProfile(c)
import {getCountryNomadProfile} from '../src/data/countryNomadProfiles'
data.countryNomadProfiles=getCountryNomadProfile(c)
data.review=reviewPlans[c.id]
data.fit=places.find(x=>x.id===c.id)
data.life=life[c.id as keyof typeof life]
data.adultOptIn=process.argv.includes("--adult-guidance")
console.log(JSON.stringify(data))
