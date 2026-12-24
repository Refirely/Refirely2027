// Run before launching the disposable server. This file never goes into the web build.
import { writeFileSync } from 'node:fs';
import { INITIAL_COUNTRIES } from '../../../src/data/countries.ts';
import { getCountryHealthcareProfile } from '../../../src/data/countryHealthcare.ts';
import { getCountryFinanceAndTaxProfile } from '../../../src/data/countryFinancesAndTaxes.ts';

const records = INITIAL_COUNTRIES.map(country => {
  const health = getCountryHealthcareProfile(country);
  const tax = getCountryFinanceAndTaxProfile(country);
  const {id,name,region,capital,language,currency} = country;
  const visa = country.visa;
  return {
    basic:{id,name,region,capital,language,currency},
    detail:{
      'Visa and residency':[visa.retirementVisaName,...visa.keyRequirements],
      'Healthcare':[health.routineCare.executiveSummary,health.headlineVerdict],
      'Finance and tax':[tax.headlineSummary,tax.inboundRemittanceExplanation]
    }
  };
});
writeFileSync(process.argv[2],JSON.stringify(records),{flag:'wx',mode:0o600});
