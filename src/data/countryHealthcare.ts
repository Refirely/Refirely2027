import ch from '../data/switzerland.json'
import fiveEditions from '../data/fiveEditions.json'
import routeReview from './routeReview.json';
import {six,scenario} from './sixReviews'
import { Country } from '../types';

export interface RoutineCareProfile {
  easeScore: number; // 0 - 100
  easeVerdict:
    | 'Editorial access score'
    | 'Effortless Same/Next-Day (Private)'
    | 'Very Easy & Accessible'
    | 'Moderate (Dual Public/Private)'
    | 'Urban Hub Dependent';
  executiveSummary: string;
  gpWaitTimePrivate: string;
  specialistWaitTimePrivate: string;
  publicWaitTimeNote: string;
  englishSpeakingStaff: string;
  publicSystemName: string;
  publicSystemOverview: string;
  privateSystemOverview: string;
  topHospitalNetworks: string[];
  pharmacyAndPrescriptions: string;
  prescriptionRulesChecklist: string[];
}

export interface EmergencyServicesProfile {
  emergencyNumberPrimary: string;
  emergencyNumberNote: string;
  responseReliabilityScore: number; // 0 - 100
  responseVerdict:
    | 'Editorial assessment. Response times vary.'
    | 'Rapid Urban & Regional Dispatch'
    | 'Strong in Major Cities / Private Dispatch Preferred'
    | 'Moderate — Direct Private Ambulance Recommended'
    | 'Variable — Medevac Rider Essential Outside Capital';
  ambulanceGuidance: string;
  erTriageAndAdmissionProtocol: string;
  publicVsPrivateEr: string;
  medevacAndTraumaReadiness: string;
  emergencyActionChecklist: string[];
}

export interface InsuranceTierEstimate {
  tierName: string;
  providerExamples: string;
  singleAge55to64MonthlyUSD: string;
  singleAge65to74MonthlyUSD: string;
  coupleAge60MonthlyUSD: string;
  coverageHighlights: string;
  preExistingConditionsRule: string;
}

export interface OutOfPocketCostItem {
  procedure: string;
  privateCashPriceUSD: string;
  notes: string;
}

export interface AgeBandedInsuranceQuote {
  age: string;
  localInpatientUSD: string;
  localComprehensiveUSD: string;
  intlOrOaCompliantUSD: string;
  note: string;
}

export interface HealthcareInsuranceProfile {
  visaInsuranceMandatory: boolean;
  visaRequirementHeadline: string;
  visaInsuranceDetails: string;
  publicHealthcareEligibility: string;
  publicBuyInTimeline: string;
  publicMonthlyCostEstimate: string;
  homeCountryCoverageNote: string;
  preExistingConditionsStrategy: string;
  insuranceTiers: InsuranceTierEstimate[];
  ageBandedQuotes?: AgeBandedInsuranceQuote[];
  outOfPocketBenchmarks: OutOfPocketCostItem[];
}

export interface CityMedicalHubNote {
  cityName: string;
  tierLabel: 'Primary Tertiary Hub' | 'Regional Hospital Center' | 'Boutique / Coastal Clinic Hub';
  facilitiesSummary: string;
}

export interface CountryHealthcareIntelligence {
  countryId: string;
  countryName: string;
  overallScore: number;
  headlineVerdict: string;
  routineCare: RoutineCareProfile;
  emergencyServices: EmergencyServicesProfile;
  insurance: HealthcareInsuranceProfile;
  cityMedicalHubs: CityMedicalHubNote[];
}

// Emergency numbers lookup by country ID or region
const COUNTRY_EMERGENCY_NUMBERS: Record<string, { number: string; note: string }> = {
  portugal: { number: '112', note: 'EU emergency number for ambulance, police and fire. English availability varies.' },
  spain: { number: '112', note: 'General emergency number. Ask for an ambulance and give your location.' },
  france: { number: '15 / 112', note: '15 for SAMU (dedicated emergency medical physician dispatch); 112 universal EU' },
  italy: { number: '118 / 112', note: '112 universal EU emergency; 118 for direct Emergenza Sanitaria medical dispatch' },
  greece: { number: '166 / 112', note: '166 for EKAB national ambulance service; 112 for bilingual European emergency desk' },
  cyprus: { number: '112 / 199', note: '112 or 199 for immediate bilingual English/Greek ambulance and police dispatch' },
  malta: { number: '112', note: '112 universal emergency (Mater Dei Hospital ambulance dispatch in English)' },
  'united-kingdom': { number: '999 / 111', note: '999 for life-threatening emergencies; 111 for 24/7 NHS non-emergency medical triage' },
  ireland: { number: '999 / 112', note: '999 or 112 for HSE National Ambulance Service dispatch' },
  switzerland: { number: '144 / 112', note: '144 for a medical ambulance. Give your exact location and describe access. 112 for general emergencies.' },
  thailand: { number: '1669', note: '1669 National EMS public ambulance (1719 / 1724 are private Bangkok Hospital / BDMS dispatch lines)' },
  malaysia: { number: '999', note: '999 MERS national emergency (Police, Ambulance, Fire; legacy direct fire line 994)' },
  philippines: { number: '911', note: '911 unified national emergency (Police, Ambulance, Fire)' },
  vietnam: { number: '115', note: '115 public ambulance (113 Police, 114 Fire, 112 Search & Rescue; *9999 HCMC / *1212 Hanoi = private FMP ambulance)' },
  singapore: { number: '995', note: '995 SCDF Ambulance & Fire (999 Police, SMS 70999; non-emergency NurseFirst: 6262 6262)' },
  indonesia: { number: '118 / 119', note: '118 / 119 ambulance (112 general emergency, 110 Police, 113 Fire, 115 BASARNAS)' },
  cambodia: { number: '119', note: '119 ambulance (117 Police, 118 Fire & Rescue — trc.gov.kh)' },
  laos: { number: '195', note: '195 ambulance (191 Police, 190 Fire)' },
  brunei: { number: '991', note: '991 ambulance (993 Police, 995 Fire & Rescue, 998 Search & Rescue, 123 non-emergency)' },
  'timor-leste': { number: '110', note: '110 ambulance (verify locally; 112 Police, 115 Fire)' },
  myanmar: { number: '192', note: '192 ambulance (199 Police, 191 Fire/Natural Disasters)' },
  japan: { number: '119', note: '119 for Fire & Ambulance medical dispatch (interpretation relay available in major cities)' },
  'south-korea': { number: '119', note: '119 for emergency ambulance with 24/7 foreign language translation support' },
  taiwan: { number: '119', note: '119 for rapid municipal ambulance dispatch' },
  india: { number: '108 / 1066', note: '108 public emergency; 1066 for Apollo Hospitals 24/7 private trauma ambulance' },
  'sri-lanka': { number: '1990', note: '1990 Suwa Seriya free national GPS-tracked paramedic ambulance service' },
  nepal: { number: '102', note: '102 ambulance; CIWEC or Grande International Hospital direct ER dispatch in Kathmandu' },
  'costa-rica': { number: '911', note: '911 for Cruz Roja (Red Cross); private ambulance subscriptions (Emergencias Médicas) widely used' },
  panama: { number: '911', note: '911 for SUME public dispatch; SEMM / Alert private ambulance memberships common in Panama City & Boquete' },
  mexico: { number: '911 / 065', note: '911 national dispatch; 065 for Red Cross (Cruz Roja); private hospital ER numbers recommended' },
  colombia: { number: '123', note: '123 unified emergency line; EMI home-visit & private ambulance membership popular with expats' },
  ecuador: { number: '911', note: 'ECU-911 integrated national emergency response with GPS tracking' },
  brazil: { number: '192 / 190', note: '192 for SAMU medical emergency ambulance; private hospitals offer direct ambulance lines' },
  argentina: { number: '107 / 911', note: '107 for SAME public medical emergency response; 911 in Buenos Aires' },
  paraguay: { number: '141', note: 'US consular guidance lists 141 for ambulance. Verify local coverage and keep a local hospital contact.' },
  chile: { number: '131', note: '131 for SAMU medical ambulance; Clínica Alemana / Las Condes run rapid private ambulances' },
  peru: { number: '106 / 116', note: '106 for SAMU medical dispatch; Clínica Anglo Americana direct ER in Lima' },
  uruguay: { number: '911 / 105', note: '911 or 105 (SAME); mobile medical emergency services (SUAT / SEMM) arrive in under 12 mins' },
  canada: { number: '911', note: '911 universal emergency medical, fire, and police dispatch' },
  'united-states': { number: '911', note: '911 universal emergency medical dispatch' },
  australia: { number: '000 / 112', note: '000 national emergency ambulance, police, and fire; 112 from mobile phones' },
  'new-zealand': { number: '111', note: '111 for Hato Hone St John / Wellington Free Ambulance emergency dispatch' },
  'united-arab-emirates': { number: '998 / 999', note: '998 for National Ambulance; 999 for Dubai/Abu Dhabi rapid police & air rescue' },
  morocco: { number: '150 / 190', note: '150 for SAMU public ambulance; private SAMU services in Marrakech, Rabat, and Tangier' },
  'south-africa': { number: '10177 / 082 911', note: '082 911 (Netcare 911) and 084 124 (ER24) private paramedic dispatch strongly preferred' },
  mauritius: { number: '114 / 999', note: '114 for SAMU public ambulance; C-Care private emergency ambulance (132)' },
  fiji: { number: '911 / 910', note: '911 or 910 for emergency ambulance; Pacific Specialist Healthcare in Nadi/Suva' },
};

// Specific hospital networks by country
const COUNTRY_HOSPITAL_NETWORKS: Record<string, string[]> = {
  portugal: ['Hospital da Luz Network', 'CUF Private Hospitals', 'Lusíadas Saúde (JCI Accredited)', 'SNS Public University Hospitals'],
  spain: ['Quirónsalud Group', 'Hospitales Vithas', 'HM Hospitales', 'Clínica Universidad de Navarra', 'Sanitas Hospitales'],
  france: ['American Hospital of Paris', 'Ramsay Santé Private Clinics', 'ELSAN Hospital Group', 'AP-HP University Hospitals'],
  italy: ['Gruppo San Donato', 'Humanitas Research Hospital', 'Policlinico Gemelli', 'GVM Care & Research'],
  greece: ['Hygeia Hospital Athens (JCI)', 'Metropolitan Hospital Piraeus', 'Interbalkan Medical Center Thessaloniki', 'Athens Medical Group'],
  cyprus: ['American Medical Center Nicosia', 'Apollonion Private Hospital', 'German Oncology Center Limassol', 'GESY National Health Network'],
  thailand: ['Bumrungrad International (JCI)', 'Bangkok Hospital Network (BDMS)', 'Samitivej Sukhumvit Hospital', 'Chiang Mai Ram Hospital'],
  malaysia: ['Prince Court Medical Centre KL', 'Gleneagles Hospitals (KL & Penang)', 'Pantai Hospitals', 'Island Hospital Penang'],
  philippines: ['St. Luke’s Medical Center (BGC & QC - JCI)', 'Makati Medical Center', 'The Medical City Manila', 'Chong Hua Hospital Cebu'],
  vietnam: ['Vinmec International Hospitals (JCI)', 'FV Hospital (Franco-Vietnamese Ho Chi Minh)', 'Family Medical Practice Clinics', 'Hanoi French Hospital'],
  'costa-rica': ['Hospital CIMA San José (JCI)', 'Hospital Clínica Bíblica (JCI)', 'Hospital Metropolitano', 'Caja (CCSS) National Hospitals'],
  panama: ['Pacífica Salud / Punta Pacífica (Johns Hopkins Affiliate)', 'Hospital Nacional', 'The Panama Clinic (JCI)', 'Hospital Chiriquí (David/Boquete)'],
  mexico: ['Hospitales Ángeles Network', 'Centro Médico ABC (Mexico City - JCI)', 'Hospital Amerimed (Coastal Hubs)', 'Star Médica & Christus Muguerza'],
  colombia: ['Fundación Santa Fe de Bogotá (JCI)', 'Hospital Pablo Tobón Uribe (Medellín)', 'Clínica Las Américas Auna', 'Fundación Valle del Lili (Cali)'],
  ecuador: ['Hospital Vozandes Quito', 'Hospital del Río (Cuenca)', 'Hospital Monte Sinaí (Cuenca)', 'Omnihospital Guayaquil'],
  'united-arab-emirates': ['Cleveland Clinic Abu Dhabi', 'American Hospital Dubai', 'Mediclinic Middle East', 'King’s College Hospital Dubai'],
  japan: ['St. Luke’s International Hospital Tokyo', 'Juntendo University Hospital', 'Kameda Medical Center', 'Red Cross Medical Center'],
  'south-africa': ['Netcare Private Hospitals', 'Mediclinic Southern Africa', 'Life Healthcare Group', 'Groote Schuur Academic Hospital'],
};

const ISLAND_OR_ARCHIPELAGO_IDS = new Set([
  'cyprus', 'malta', 'iceland', 'bahamas', 'barbados', 'dominican-republic',
  'jamaica', 'trinidad-and-tobago', 'st-kitts-and-nevis', 'aruba', 'cayman-islands',
  'saint-lucia', 'grenada', 'antigua-and-barbuda', 'bermuda', 'turks-and-caicos',
  'curacao', 'us-virgin-islands', 'puerto-rico', 'martinique', 'guadeloupe',
  'dominica', 'st-vincent-and-the-grenadines', 'cuba', 'haiti',
  'seychelles', 'mauritius', 'cape-verde', 'maldives', 'sri-lanka',
  'fiji', 'vanuatu', 'samoa', 'french-polynesia', 'philippines', 'indonesia',
  'taiwan', 'brunei', 'timor-leste'
]);

/**
 * Generates comprehensive, empirical healthcare, emergency, and insurance intelligence for any of the 147 countries.
 */
export function getCountryHealthcareProfile(country: Country): CountryHealthcareIntelligence {
 const value=originalgetCountryHealthcareProfile(country)
 if(country.id==='indonesia'||country.id==='austria'){
   value.routineCare.topHospitalNetworks=[
     'Jakarta · Locate an emergency department in your insurer’s network.',
     'Sanur · Confirm where the clinic refers urgent cases after hours.',
     'Denpasar · Ask the referral hospital about deposits and direct billing.',
     'Ubud · Check the transfer time to a hospital with the required specialty.'
   ]
   value.routineCare.prescriptionRulesChecklist=[
     'List generic medicine names and doses with your prescriber.',
     'Before packing medicine, check the quantity permitted for each drug.',
     'Carry the original packaging, prescription and a signed doctor’s letter.',
     'Confirm import restrictions for controlled substances before flying.'
   ]
 }
 if(country.id==='switzerland'){

 const care=(n:number)=>ch.cards.find(c=>c.key==='CH-03-0'+n)!.text
 Object.assign(value.insurance,{visaInsuranceDetails:'Check short-stay insurance with the consulate. A visitor policy does not establish resident cover.',publicBuyInTimeline:care(1),publicMonthlyCostEstimate:'Quote each resident separately using Priminfo',preExistingConditionsStrategy:'Separate compulsory basic benefits from supplementary underwriting. For ongoing care arrange a handover, confirm prescription reimbursement and ask about restrictions before changing plans.'})
 value.insurance.insuranceTiers.forEach((t,i)=>Object.assign(t,i?{coverageHighlights:i===1?'Before adding a supplementary policy, request underwriting conditions, excluded treatments, the hospital list and any waiting period. Check whether an existing illness affects the specific benefit you need.':'Check international limits, renewal age, assistance numbers and the process for a planned admission. Check whether evacuation means transport to the nearest suitable facility or travel back to your home country.',preExistingConditionsRule:'Check underwriting and waiting periods.'}:{providerExamples:'Approved Swiss health insurers',singleAge55to64MonthlyUSD:'Personal quote',singleAge65to74MonthlyUSD:'Personal quote',coupleAge60MonthlyUSD:'Two policies',coverageHighlights:'Compare the model, deductible and referral network for your postcode.',preExistingConditionsRule:'Check approved medicines and treatment coverage.'}))
 Object.assign(value.routineCare,{publicSystemName:'Swiss compulsory basic insurance',easeVerdict:'Check provider availability',topHospitalNetworks:['Bern • check specialist referrals','Ticino • check consultation language','University hospitals • confirm coverage','Lake Geneva • check outpatient appointments']})
 Object.assign(value.emergencyServices,{medevacAndTraumaReadiness:'Check mountain rescue, transport and repatriation cover. Request written terms and an assistance number before travel.',emergencyNumberPrimary:'144',emergencyNumberNote:'144 medical · 112 general',ambulanceGuidance:'Give coordinates or address, what happened and the number of patients. Follow dispatch instructions.',publicVsPrivateEr:'Use emergency dispatch for serious symptoms. Confirm the insurer’s first-contact process for planned care.', emergencyActionChecklist:['Save 144 and the insurer assistance number.','Carry a local-language medication and allergy list.','For planned admissions confirm billing and keep policy details handy. Do not delay emergency care for payment.','Check direct billing, rescue and repatriation separately.']})
 value.cityMedicalHubs.forEach((h,i)=>Object.assign(h,{tierLabel:['Capital region','Ticino','Lake Geneva'][i]||'Confirm services locally'}))

 return value
 }
 if(country.id==='austria'){
 Object.assign(value.insurance,{visaInsuranceDetails:'For non-working settlement, present proof of all-risk cover valid in Austria. Confirm acceptance, territory and start date with the authority. Visitor medical insurance alone may fall short.',publicBuyInTimeline:'An Austrian address or residence card alone does not activate benefits. Verify prior insurance periods and request the effective date in writing.',publicMonthlyCostEstimate:'Depends on coverage category. See the ÖGK benchmark above.',preExistingConditionsStrategy:'Request written underwriting terms for each condition. Compare exclusions, waiting periods, prescription cover, age limits, renewal terms and maximum out-of-pocket costs.'})
 value.insurance.insuranceTiers.forEach((t,i)=>Object.assign(t,i?{coverageHighlights:'Illustrative price bands only. Compare inpatient, outpatient, prescriptions and transfer cover line by line. Direct billing depends on the provider agreement.',preExistingConditionsRule:'Disclose conditions and request the exclusions in writing. Confirm age limits, renewal terms and any deductible.'}:{providerExamples:'ÖGK · confirm eligibility first',singleAge55to64MonthlyUSD:'Depends on scheme',singleAge65to74MonthlyUSD:'Check pension cover',coupleAge60MonthlyUSD:'Verify both applicants',coverageHighlights:'Check whether the doctor has a contract with your insurer and which items require a contribution. Ask how referrals work before booking.',preExistingConditionsRule:'Confirm when benefits start and how previous insurance periods are credited.'}))
 Object.assign(value.routineCare,{publicSystemName:'Statutory health insurance',easeVerdict:'Ask about appointment availability',topHospitalNetworks:['Vienna · AKH for specialist enquiries. Check the referral pathway.','Vienna · Confirm accepted insurance at Rudolfinerhaus.','Vienna · Request a written cost estimate from Confraternität.','Salzburg · Identify an after-hours facility with your insurer before travel.']})
 Object.assign(value.emergencyServices,{emergencyNumberPrimary:'144',emergencyNumberNote:'Ambulance 144 · general emergencies 112. Ask for English if needed.',ambulanceGuidance:'Tell dispatch the exact location, symptoms, number of people involved and callback number. Follow operator instructions.', emergencyActionChecklist:['Save 144 and 112. Keep a written address with the nearest landmark.','Carry medicine names, allergies and insurance details.','Check admission deposits for planned care. Never wait for insurance clearance in an emergency.','Keep discharge letters, itemised invoices and receipts for follow-up.']})
 value.cityMedicalHubs.forEach((h,i)=>Object.assign(h,{tierLabel:['Capital region','Regional care','Local referrals'][i]||'Ask locally'}))
 return value
 }
 const r=six[country.id]
 if(!r)return value
 const b=scenario(country.id)

 const routine=value.routineCare

 if (country.id in fiveEditions) {
   value.emergencyServices.emergencyNumberPrimary=r.emergency
   value.emergencyServices.emergencyNumberNote=r.safety
   value.emergencyServices.ambulanceGuidance='Call '+r.emergency+' for medical help and state the exact location.'
   routine.prescriptionRulesChecklist=['Ask your prescriber for a signed list of generic medicine names and doses.', 'Confirm import limits and documentation before packing medicine.']
 }
 routine.publicSystemOverview=country.lifestyle.publicHealthcareAccess
 routine.pharmacyAndPrescriptions='Bring prescriptions with generic names and doses. Check local dispensing and import rules before travelling.'
 routine.privateSystemOverview='Ask your insurer which nearby hospitals accept direct billing and whether admission requires a payment guarantee.'
 routine.executiveSummary=r.safety
 value.insurance.publicHealthcareEligibility=country.lifestyle.publicHealthcareAccess
 value.insurance.visaInsuranceDetails='Confirm policy duration, coverage and exclusions with the issuing consulate. '+r.check
 value.emergencyServices.emergencyActionChecklist=['Call for urgent help when needed. Save local numbers before travel.','Keep your address, medication list and emergency contacts available offline.','Contact your insurer as soon as practical.']
 value.emergencyServices.erTriageAndAdmissionProtocol='In an emergency, seek care immediately. Ask the facility about admission and payment procedures.'

 return value
}
function originalgetCountryHealthcareProfile(country: Country): CountryHealthcareIntelligence {
  const score = country.lifestyle.healthcareScore;
  const baseMonthlyUSD = country.costOfLiving.healthcareMonthlyUSD;
  const isIsland = ISLAND_OR_ARCHIPELAGO_IDS.has(country.id);
  const isEurope = country.region === 'Europe';
  const isAsia = country.region === 'Southeast Asia';
  const isAmericas = country.region === 'Americas';

  // 1. Determine Routine Care Ease Verdict & Score
  const routineEaseScore = Math.min(98, Math.max(58, Math.round(score * 1.03)));
  let easeVerdict: RoutineCareProfile['easeVerdict'] = 'Very Easy & Accessible';
  if (score >= 86) {
    easeVerdict = 'Effortless Same/Next-Day (Private)';
  } else if (score >= 76) {
    easeVerdict = 'Very Easy & Accessible';
  } else if (score >= 68) {
    easeVerdict = 'Moderate (Dual Public/Private)';
  } else {
    easeVerdict = 'Urban Hub Dependent';
  }

  // Wait times based on region & healthcare score
  const gpWaitTimePrivate = ['austria','montenegro'].includes(country.id)?'Confirm the next appointment directly with the clinic. Ask whether the quoted fee covers tests or a follow-up.':
    score >= 82
      ? 'Often within 24–72 hours via private clinic booking (subject to city, clinic & demand; not a universal guarantee)'
      : 'Typically 1 to 4 business days in major cities (varies by clinic and specialty)';

  const specialistWaitTimePrivate = ['austria','montenegro'].includes(country.id)?'Ask whether a referral is needed and check the next available appointment for your specialty.':
    score >= 85
      ? 'Often several days to 2 weeks in private outpatient centers (varies by specialty & city)'
      : '1 to 3 weeks in private hospital outpatient centers (varies by specialty)';

  const publicWaitTimeNote = isEurope
    ? 'Wait times for public GP visits and non-urgent specialist or elective care vary significantly by region, clinic capacity, and triage priority, with non-urgent referrals often involving extended waits. Many expat retirees therefore pair public access with a private health policy.'
    : isAsia
    ? 'Public government hospitals experience heavy morning queues (2–4 hour waits); virtually 100% of foreign retirees bypass public queues and use international private hospital outpatient wings.'
    : 'Public social security clinics (e.g., Caja/IMSS/SUS) often have 3–8 week waits for specialists and 3–9 month queues for elective procedures; retirees use private clinics for immediate consultations and public coverage for catastrophic/chronic care.';

  // English speaking medical staff note
  const englishSpeakingStaff = ['austria','montenegro'].includes(country.id)?'Check the language of the consultation when booking. Arrange an interpreter if needed and bring a translated medication list.':
    country.lifestyle.englishProficiency === 'Very High' || country.lifestyle.englishProficiency === 'High'
      ? `English is commonly spoken at major private hospitals and international patient desks in ${country.name}'s expat hubs, though fluency is not guaranteed across all public hospitals or clinics—bring a bilingual helper or translation app for public appointments.`
      : `In ${country.capital} and expat hubs like ${country.topCities[0]?.name || country.capital}, private hospital doctors and international patient coordinators often speak English. In public clinics and rural pharmacies, staff primarily speak ${country.language}, so a translation app or bilingual clinic desk is recommended.`;

  // Public system name & overview
  let publicSystemName = `${country.name} National Public Health Service`;
  if (country.id === 'portugal') publicSystemName = 'Serviço Nacional de Saúde (SNS)';
  else if (country.id === 'spain') publicSystemName = 'Sistema Nacional de Salud (SNS / Convenio Especial)';
  else if (country.id === 'france') publicSystemName = 'Assurance Maladie (PUMA Universal Coverage)';
  else if (country.id === 'italy') publicSystemName = 'Servizio Sanitario Nazionale (SSN)';
  else if (country.id === 'greece') publicSystemName = 'National Healthcare System (ESY / EFKA)';
  else if (country.id === 'cyprus') publicSystemName = 'General Healthcare System (GESY)';
  else if (country.id === 'united-kingdom') publicSystemName = 'National Health Service (NHS)';
  else if (country.id === 'costa-rica') publicSystemName = 'Caja Costarricense de Seguro Social (CCSS / "La Caja")';
  else if (country.id === 'mexico') publicSystemName = 'IMSS Voluntario & IMSS-Bienestar';
  else if (country.id === 'panama') publicSystemName = 'MINSA & Caja de Seguro Social (CSS)';
  else if (country.id === 'colombia') publicSystemName = 'Entidades Promotoras de Salud (EPS System)';
  else if (country.id === 'ecuador') publicSystemName = 'Instituto Ecuatoriano de Seguridad Social (IESS)';
  else if (country.id === 'thailand') publicSystemName = 'Ministry of Public Health Regional & University Hospitals';
  else if (country.id === 'malaysia') publicSystemName = 'Ministry of Health (MOH) Government Hospitals';
  else if (country.id === 'philippines') publicSystemName = 'PhilHealth (Philippine Health Insurance Corporation)';
  else if (country.id === 'singapore') publicSystemName = 'Ministry of Health / MediShield Life';
  else if (country.id === 'indonesia') publicSystemName = 'BPJS Kesehatan (National Health Insurance)';
  else if (country.id === 'vietnam') publicSystemName = 'Vietnam Social Security (VSS) / Public Hospitals';
  else if (country.id === 'cambodia') publicSystemName = 'Ministry of Health Public Hospitals';
  else if (country.id === 'laos') publicSystemName = 'Ministry of Health Public Hospitals';
  else if (country.id === 'brunei') publicSystemName = 'Ministry of Health (RIPAS & Public Hospitals)';
  else if (country.id === 'timor-leste') publicSystemName = 'Ministry of Health / Hospital Nacional Guido Valadares (HNGV)';
  else if (country.id === 'myanmar') publicSystemName = 'Ministry of Health Public Hospitals';
  else if (country.id === 'japan') publicSystemName = 'National Health Insurance (Kokumin Kenko Hoken - NHI)';

  const publicSystemOverview = `${country.lifestyle.publicHealthcareAccess}. Public university and regional referral hospitals in ${country.capital} handle high-acuity trauma, oncology, and complex surgeries at heavily subsidized rates, though administrative intake is conducted in ${country.language}.`;

  const privateSystemOverview = `${country.lifestyle.healthcareSummary} Private clinics and hospital networks in ${country.name} operate on a concierge-style outpatient model: retirees can book specialists directly via smartphone apps or international patient desks without needing a gatekeeper GP referral.`;

  const topHospitalNetworks = COUNTRY_HOSPITAL_NETWORKS[country.id] || [
    `${country.capital} International Private Hospital & Diagnostic Center`,
    `${country.topCities[0]?.name || country.capital} Regional Specialty Medical Center`,
    `${country.name} University Teaching & Trauma Hospital (${country.capital})`,
    `${country.topCities[1]?.name || country.capital} Private Outpatient & Urgent Care Clinic`,
  ];

  const pharmacyAndPrescriptions = country.id==='austria'?'Ask an Austrian pharmacy about the active substance, strength, local availability and whether a new prescription will be necessary. Keep the prescription, original pack and prescriber details together. Compare the price for the same pack size and insurance status. Do not assume a US prescription is accepted or that a fixed saving applies.': ['colombia','malaysia','greece'].includes(country.id)
    ? 'Bring a prescription and a list of active ingredients. Confirm local availability, import limits and current prices with a licensed pharmacist before travel.'
    : isEurope
    ? `Pharmacies in ${country.name} are strictly regulated and staffed by licensed clinical pharmacists who can advise on minor ailments. Most maintenance medications (statins, blood pressure, thyroid, diabetes) cost 50%–80% less than US retail prices. However, European pharmacies require a local or EU physician's prescription using the active chemical name (INN) rather than US brand names.`
    : isAmericas
    ? `Local pharmacies (Farmacias) in ${country.name} are abundant, often offer 24-hour home delivery, and many feature an adjacent walk-in physician consultorio ($5–$15 consultation). Many routine blood pressure, cholesterol, and gastrointestinal medications are available easily over the counter at a fraction of North American prices, while antibiotics, sleep aids, and pain medications strictly require a local doctor's script.`
    : `Hospital pharmacies and major retail chains in ${country.name} stock authentic international brands (Pfizer, Novartis, AstraZeneca) alongside affordable generics. While standard chronic medications are inexpensive and widely available, strict narcotics, psychotropics, and certain ADHD/sleeping medications are heavily controlled on import—always carry a doctor's letter and original labeled bottles.`;

  const prescriptionRulesChecklist = [
    `Convert all home-country brand prescriptions to their generic International Nonproprietary Name (chemical name) before moving to ${country.name}`,
    country.id==='switzerland'?'Confirm import limits before packing medicines. Bring original packaging, a prescription and a clinician’s letter.':'Arrive with a 90-day supply in original pharmacy bottles accompanied by a signed physician summary letter',
    `Book a baseline wellness appointment with an English-speaking private GP in ${country.topCities[0]?.name || country.capital} during month one to transcribe ongoing prescriptions locally`,
    'Verify controlled substance import allowances (especially strong analgesics or sedatives) with the Ministry of Health prior to flying',
  ];

  // 2. Emergency Services Profile
  const defaultEmergency = isEurope
    ? { number: '112', note: `Universal European 112 emergency dispatch operating 24/7 across ${country.name} with multilingual operator support` }
    : isAmericas
    ? { number: '911', note: `National 911 emergency dispatch; in expat enclaves, keeping your nearest private hospital's direct 24/7 ER number saved is strongly recommended` }
    : { number: 'Check official local source', note: `Verify official emergency numbers for ${country.name} before traveling.` };

  const emergencyLookup = COUNTRY_EMERGENCY_NUMBERS[country.id] || defaultEmergency;

  let responseReliabilityScore = Math.min(97, Math.max(55, Math.round(score * 0.98 - (isIsland ? 5 : 0))));
  let responseVerdict: EmergencyServicesProfile['responseVerdict'] = 'Strong in Major Cities / Private Dispatch Preferred';
  if (responseReliabilityScore >= 86 && !isIsland) {
    responseVerdict = 'Rapid Urban & Regional Dispatch';
  } else if (responseReliabilityScore >= 75) {
    responseVerdict = 'Strong in Major Cities / Private Dispatch Preferred';
  } else if (isIsland || responseReliabilityScore < 68) {
    responseVerdict = 'Variable — Medevac Rider Essential Outside Capital';
  } else {
    responseVerdict = 'Moderate — Direct Private Ambulance Recommended';
  }

  const ambulanceGuidance = isEurope
    ? `Dialing ${emergencyLookup.number} connects to centralized GPS-dispatched medical ambulances staffed by paramedics or emergency physicians. In ${country.capital} and ${country.topCities[0]?.name || 'major towns'}, average urban response times are 8–15 minutes. Public ambulances transport acute trauma and cardiac patients to the nearest public university trauma center first; once stabilized, patients with private insurance can request transfer to a private hospital.`
    : `While dialing ${emergencyLookup.number} reaches public or Red Cross dispatch, traffic congestion and public fleet demand mean experienced expats in ${country.name} often subscribe to a local private ambulance service or call the 24/7 ER dispatch of the nearest private hospital in ${country.topCities[0]?.name || country.capital} directly for faster door-to-door transport straight to a private emergency room.`;

  const erTriageAndAdmissionProtocol = isEurope
    ? `Public hospital ERs in ${country.name} triage life-threatening emergencies first regardless of insurance status (non-residents may still be billed for non-covered care). Private hospital ERs accept major local policies directly or may request a card authorization (indicative EUR 500–2,000 available limit, approx. $550–$2,200 USD) for self-pay or inpatient admissions pending insurer Guarantee of Payment.`
    : `Private hospitals in ${country.name} typically triage emergencies promptly. Before admitting a patient to an inpatient room or operating theater, private hospitals often require either a direct-billing Guarantee of Payment (GOP) from a recognized insurer or an upfront credit card deposit ($1,500–$5,000 USD). Keep a dedicated credit card available for deposits prior to reimbursement.`;

  const publicVsPrivateEr = `Use Private Hospital ERs in ${country.topCities[0]?.name || country.capital} for fractures, severe infections, dehydration, urgent diagnostic CT/MRI scans, and English-fluent bedside care. For major multi-system highway trauma, acute stroke, or complex neurovascular emergencies, the flagship public university trauma center in ${country.capital} often holds the deepest 24/7 surgical team bench.`;

  const medevacAndTraumaReadiness = ['indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id) ? 'Check the nearest facility for your condition. Confirm ambulance, inter-hospital transfer and medical evacuation limits in writing.' : isIsland
    ? `ISLAND / ARCHIPELAGO ADVISORY: Because ${country.name} is an island destination, local hospitals handle routine surgeries, orthopedic injuries, and general emergencies well, but complex tertiary procedures (open-heart bypass, advanced neurosurgery, or specialized oncology) may require air ambulance medical evacuation to a mainland tertiary hub. Carrying an annual Medical Evacuation membership (e.g., Medjet, Global Rescue, or an international insurance medevac rider of $100,000+) is strongly recommended.`
    : `Mainland tertiary hospitals in ${country.capital} and ${country.topCities[0]?.name || country.capital} are equipped with modern ICUs, cardiac catheterization labs, and 3T MRI/CT suites. If you choose to live in a smaller coastal village or mountain town more than 90 minutes from ${country.capital}, ensure your health plan includes domestic ground/air ambulance transfer to the capital.`;

  const emergencyActionChecklist = [
    `Save ${emergencyLookup.number} and the direct 24/7 Emergency Room landline of your closest private hospital in ${country.topCities[0]?.name || country.capital} in your phone favorites`,
    `Keep a laminated wallet card in ${country.language} and English listing your blood type, drug allergies, chronic medications, and policy number`,
    ['austria','montenegro'].includes(country.id)?'Ask your hospital about admission deposits and your insurer about direct payment. Carry a backup payment method.':isEurope
      ? 'Maintain a Visa/Mastercard with EUR 500–2,000 available limit (~$550–$2,200 USD) for private hospital admissions pending insurer Guarantee of Payment'
      : 'Maintain a dedicated Visa/Mastercard with at least $2,500–$5,000 USD available credit for private hospital ER admission deposits before insurer Guarantee of Payment arrives',
    isIsland
      ? 'Maintain active air-ambulance / medical evacuation coverage for island-to-mainland tertiary transfers'
      : `Verify which private hospitals in ${country.topCities[0]?.name || country.capital} have direct cashless billing agreements with your insurer`,
  ];

  // 3. Insurance & Costs Profile
  const visaInsuranceMandatory = isEurope || ['costa-rica', 'united-arab-emirates', 'cyprus', 'malaysia', 'philippines'].includes(country.id) || country.visa.keyRequirements.some(r => r.toLowerCase().includes('insurance') || r.toLowerCase().includes('health'));

  const visaRequirementHeadline = visaInsuranceMandatory
    ? `Mandatory for ${country.visa.retirementVisaName} Approval`
    : `Flexible at Visa Stage — Strongly Recommended for Residency`;

  const visaInsuranceDetails =
    country.id === 'spain'
      ? `Spain's Non-Lucrative Visa strictly requires a private policy from an insurer authorized to operate in Spain (e.g., Sanitas, Adeslas, DKV, Asisa) offering full coverage equivalent to the public system with ZERO copays (sin copagos), ZERO deductibles, and no waiting periods (sin carencias). Travel insurance is rejected.`
      : country.id === 'portugal'
      ? 'Check medical coverage, duration and repatriation requirements with your filing post. Ask AIMA which insurance or SNS documents to bring. The cost examples below are scenarios. Obtain age-specific quotes and written confirmation of exclusions.'
      : country.id === 'thailand'
      ? 'O-A: Bern lists USD 100,000 or THB 3 million in coverage. Confirm the accepted certificate with the filing mission. Non-O and LTR requirements differ. Ask about age limits, renewals, exclusions and evacuation.'
      : country.id === 'costa-rica'
      ? `Temporary residents (Pensionado / Rentista) are legally required to enroll in and contribute monthly to the state Caja (CCSS) system as a condition of residency card (DIMEX) issuance and renewal (typically 9%–13% of declared pension income).`
      : isEurope
      ? `Consular approval for the ${country.visa.retirementVisaName} requires proof of comprehensive private health insurance valid across ${country.name} (minimum €30,000 coverage including hospitalization and repatriation) with no high deductibles.`
      : visaInsuranceMandatory
      ? `Applicants for the ${country.visa.retirementVisaName} must present proof of valid medical insurance covering inpatient hospitalization and emergency treatment in ${country.name} upon visa submission and annual renewal.`
      : `Check official visa rules regarding mandatory health insurance for ${country.name}. Private hospitals generally require proof of coverage or upfront payment.`;

  // Monthly premium estimates scaled realistically from country.costOfLiving.healthcareMonthlyUSD
  const local55Single = Math.max(55, Math.round(baseMonthlyUSD * 0.95));
  const local65Single = Math.round(local55Single * 1.45);
  const local60Couple = Math.round(local55Single * 1.85);

  const intl55Single = Math.max(175, Math.round(baseMonthlyUSD * 1.95));
  const intl65Single = Math.round(intl55Single * 1.5);
  const intl60Couple = Math.round(intl55Single * 1.9);

  const isTaxFundedUniversal = country.id === 'portugal';
  const publicBuyInCost = isTaxFundedUniversal
    ? 'Tax-funded ($0 monthly premium; nominal copays)'
    : country.id === 'spain'
    ? '€60/mo (<65) or €157/mo (65+) Convenio Especial'
    : isEurope
    ? 'Tax-funded or state contribution (country-specific)'
    : isAmericas
    ? '$55 – $135 / mo (income-indexed contribution)'
    : 'Subsidized fee-for-service at government tariffs';

  const insuranceTiers: InsuranceTierEstimate[] = [
    {
      tierName: country.id==='switzerland'?'1. Compulsory basic insurance':isTaxFundedUniversal
        ? '1. Public Healthcare System (Tax-Funded)'
        : '1. Public System / State Buy-In',
      providerExamples: publicSystemName,
      singleAge55to64MonthlyUSD: publicBuyInCost,
      singleAge65to74MonthlyUSD: isTaxFundedUniversal
        ? 'Tax-funded ($0 monthly premium; nominal copays)'
        : country.id === 'spain'
        ? '€157 / mo (Convenio Especial, age 65+)'
        : isEurope
        ? 'Tax-funded or state contribution'
        : '$65 – $145 / mo',
      coupleAge60MonthlyUSD: isTaxFundedUniversal
        ? 'Tax-funded ($0 monthly premium; nominal copays)'
        : country.id === 'spain'
        ? '€120 – €314 / mo (2 individual enrollments)'
        : isEurope
        ? 'Tax-funded or state contribution'
        : '$95 – $210 / mo',
      coverageHighlights: 'Generally covers pre-existing conditions, chronic prescriptions, and hospital care with modest copays once registered.',
      preExistingConditionsRule: 'Public systems generally do not exclude pre-existing conditions for enrolled legal residents, though waiting periods, referral pathways, and formulary rules may apply.',
    },
    {
      tierName: '2. Local Private Health Insurance',
      providerExamples:
        country.id === 'portugal'
          ? 'Medis, Multicare, AdvanceCare, Allianz Portugal'
          : country.id === 'spain'
          ? 'Sanitas, Adeslas, DKV, Asisa'
          : country.id === 'thailand'
          ? 'Pacific Cross, AXA Thailand, Luma Health, AIA'
          : isAmericas
          ? 'ASSA, Pan-American Life, Mapfre, BMI / VUMI Local'
          : `Top Domestic Private Insurers in ${country.name}`,
      singleAge55to64MonthlyUSD: `$${local55Single} – $${Math.round(local55Single * 1.3)} / mo`,
      singleAge65to74MonthlyUSD: `$${local65Single} – $${Math.round(local65Single * 1.35)} / mo`,
      coupleAge60MonthlyUSD: `$${local60Couple} – $${Math.round(local60Couple * 1.25)} / mo`,
      coverageHighlights: `Direct cashless access to private hospitals and English-speaking specialists in ${country.name} with low deductibles.`,
      preExistingConditionsRule: 'Medical underwriting applies; pre-existing conditions may be excluded, surcharged (25%–50%), or subject to a 6–24 month moratorium. Enroll before age 65–70 cap.',
    },
    {
      tierName: '3. International Expat Policy (Global / Regional)',
      providerExamples: 'Cigna Global, Allianz Care, GeoBlue, IMG Global, Bupa',
      singleAge55to64MonthlyUSD: `$${intl55Single} – $${Math.round(intl55Single * 1.35)} / mo`,
      singleAge65to74MonthlyUSD: `$${intl65Single} – $${Math.round(intl65Single * 1.4)} / mo`,
      coupleAge60MonthlyUSD: `$${intl60Couple} – $${Math.round(intl60Couple * 1.3)} / mo`,
      coverageHighlights: `Covers top private hospitals in ${country.name} PLUS regional/global portability, medical evacuation, and optional US trip coverage.`,
      preExistingConditionsRule: 'Full medical underwriting; choosing a $2,500–$5,000 annual inpatient deductible reduces monthly premiums by 35%–45% while self-insuring cheap routine doctor visits.',
    },
  ];

  // Out of pocket benchmarks scaled to local healthcare costs
  const costFactor = Math.max(0.55, Math.min(2.2, baseMonthlyUSD / 120));
  const gpCash = `${Math.round(35 * costFactor)} – $${Math.round(65 * costFactor)} USD`;
  const specialistCash = `${Math.round(60 * costFactor)} – $${Math.round(115 * costFactor)} USD`;
  const mriCash = `${Math.round(220 * costFactor)} – $${Math.round(450 * costFactor)} USD`;
  const dentalCash = `${Math.round(40 * costFactor)} – $${Math.round(80 * costFactor)} USD (Crown: $${Math.round(280 * costFactor)}–$${Math.round(480 * costFactor)})`;
  const hospitalNightCash = `${Math.round(260 * costFactor)} – $${Math.round(580 * costFactor)} USD / night`;

  const outOfPocketBenchmarks: OutOfPocketCostItem[] = [
    {
      procedure: 'Private General Practitioner (GP) Visit',
      privateCashPriceUSD: `$${gpCash}`,
      notes: '30-minute consultation at a private clinic without insurance',
    },
    {
      procedure: 'Private Specialist Consultation',
      privateCashPriceUSD: `$${specialistCash}`,
      notes: 'Cardiology, orthopedics, dermatology, or internal medicine',
    },
    {
      procedure: 'Diagnostic MRI or CT Scan',
      privateCashPriceUSD: `$${mriCash}`,
      notes: 'Same-week appointment at a private imaging center with radiologist report',
    },
    {
      procedure: 'Comprehensive Blood Panel & Labs',
      privateCashPriceUSD: `$${Math.round(45 * costFactor)} – $${Math.round(95 * costFactor)} USD`,
      notes: 'Walk-in private lab (CBC, lipid panel, metabolic, thyroid, HbA1c)',
    },
    {
      procedure: 'Routine Dental Cleaning & Exam',
      privateCashPriceUSD: `$${dentalCash}`,
      notes: 'English-speaking private dental studio with digital X-rays',
    },
    {
      procedure: 'Private Hospital Suite (Overnight)',
      privateCashPriceUSD: `$${hospitalNightCash}`,
      notes: 'Private single room with en-suite bathroom and nursing care',
    },
  ];

  const cityMedicalHubs: CityMedicalHubNote[] = [
    {
      cityName: country.capital,
      tierLabel: 'Primary Tertiary Hub' as CityMedicalHubNote['tierLabel'],
      facilitiesSummary:['austria','montenegro'].includes(country.id)?'Check whether the specific facility has the specialty, opening hours and referral capacity you need. Confirm accreditation directly with the provider.': `Home to ${country.name}’s flagship university teaching hospitals, JCI-accredited private surgical centers, 24/7 cardiac/stroke ICUs, and international patient desks.`,
    },
    ...(country.topCities.slice(0, 3).filter(c => c.name !== country.capital).map((city, idx) => ({
      cityName: city.name,
      tierLabel: (idx === 0 ? 'Regional Hospital Center' : 'Boutique / Coastal Clinic Hub') as CityMedicalHubNote['tierLabel'],
      facilitiesSummary:['austria','montenegro'].includes(country.id)?(idx===0?'Ask the local clinic where it refers urgent cases and how the transfer is arranged outside office hours.':idx===1?'Check whether a specialist visits year-round and how quickly follow-up appointments are available.':'Confirm the nearest pharmacy, prescription requirements and transport back after evening treatment.'):
        idx === 0
          ? `Well-equipped regional private hospitals and english-speaking specialist clinics serving the ${city.name} expat community (${city.vibe}).`
          : `Strong network of private GP clinics, dental studios, diagnostic labs, and urgent care in ${city.name}; complex inpatient surgeries typically refer to ${country.capital} or ${country.topCities[0]?.name || country.capital}.`,
    }))),
  ].slice(0, 3);

  const th=country.id==='thailand';
  const es=country.id==='spain';
  const pt=country.id==='portugal'||es;
  const review=['malaysia','greece','colombia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id);
  if(es||th||review){
    for(const [i,t] of insuranceTiers.entries()){
      const amount=i?'Request a quote':'Check eligibility';
      t.singleAge55to64MonthlyUSD=t.singleAge65to74MonthlyUSD=t.coupleAge60MonthlyUSD=amount;
      t.coverageHighlights=['Ask your regional service to verify entitlement.','Compare exclusions and local hospital networks.','Ask about geographical limits, evacuation and renewal ages.'][i];
      t.preExistingConditionsRule='Request a written decision on existing conditions and any waiting period.';
    }
    outOfPocketBenchmarks.splice(0,outOfPocketBenchmarks.length,...['GP visit','Specialist consultation','Imaging','Day surgery'].map(procedure=>({procedure,privateCashPriceUSD:'Request quote',notes:'Ask whether follow-up, interpretation and facility fees are included.'})));
  }
  if(pt&&!es){
    for(const [i,t] of insuranceTiers.entries()){
      const amount=i?'Individual quote':'Check SNS eligibility';
      t.singleAge55to64MonthlyUSD=t.singleAge65to74MonthlyUSD=t.coupleAge60MonthlyUSD=amount;
      t.coverageHighlights=[
        'Ask your health centre to confirm registered coverage and fees.',
        'Multicare 60+ accepts entry from 61 through 70 inclusive and lists no maximum continuation age. Confirm the chosen plan and current terms.',
        'Check countries of cover, evacuation, annual maximum and direct billing.'
      ][i];
      t.preExistingConditionsRule=i?'Ask for written exclusions, waiting periods and renewal conditions before switching.':'A user number alone is not proof that the SNS pays.';
    }
    outOfPocketBenchmarks.splice(0,outOfPocketBenchmarks.length,
      {procedure:'Medical specialist consultation',privateCashPriceUSD:'EUR 104 to 125',notes:'CUF Tejo, Lisbon. Fee depends on specialty and doctor.'},
      {procedure:'ECG',privateCashPriceUSD:'EUR 23',notes:'Standard ECG. Stress testing is separate.'},
      {procedure:'CT scan',privateCashPriceUSD:'EUR 190 to 380',notes:'Ask whether contrast, interpretation and follow-up are included.'});
  }
  return {
    countryId: country.id,
    countryName: country.name,
    overallScore: score,
    headlineVerdict: Object.hasOwn(routeReview,country.id) ? 'Compare hospital networks and cover for pre-existing conditions.' :
      score >= 85
        ? `Strong Private & Public Healthcare Options (internal index: ${score}/100)`
        : score >= 75
        ? `Established Private Medical Care in Major Cities (internal index: ${score}/100)`
        : `Urban Private Clinics; Evacuation Planning Advised (internal index: ${score}/100)`,
    routineCare: {
      easeScore: routineEaseScore,
      easeVerdict:review?'Editorial access score':pt?'Editorial access score':easeVerdict,
      executiveSummary: review?country.lifestyle.healthcareSummary:pt?country.lifestyle.healthcareSummary:`${country.lifestyle.healthcareSummary} For routine care, retirees in ${country.name} enjoy ${gpWaitTimePrivate.toLowerCase()} for private doctors and affordable cash prices ($${gpCash} per GP visit), allowing many expats to pay out-of-pocket for everyday checkups while reserving insurance for hospitalization.`,
      gpWaitTimePrivate:review?'Request a dated quote and appointment.':pt?'Ask the clinic for its next available appointment.':gpWaitTimePrivate,
      specialistWaitTimePrivate:review?'Check referral and network rules.':pt?'Confirm referral requirements and waiting time by specialty.':specialistWaitTimePrivate,
      publicWaitTimeNote:review?'Varies by facility and urgency.':pt?'Availability varies by facility and urgency.':publicWaitTimeNote,
      englishSpeakingStaff:review?'Ask for an interpreter when booking.':pt?'Request your preferred language when booking.':englishSpeakingStaff,
      publicSystemName:es?'Sistema Nacional de Salud (SNS)':publicSystemName,
      publicSystemOverview:review?country.lifestyle.publicHealthcareAccess:th?'Confirm entitlement or self-pay rates directly. Retirement alone does not provide free treatment.':es?country.lifestyle.publicHealthcareAccess:pt?'ERS explains that the RNU registration category determines financial responsibility and access to primary care registration.':publicSystemOverview,
      privateSystemOverview:review?'Check coverage, admission deposits and pre-authorisation directly.':pt?'Confirm the provider network, referral rules, fees and pre-authorisation requirements before a planned visit.':privateSystemOverview,
      topHospitalNetworks:pt&&!es?['Hospital da Luz', 'CUF', 'Lusíadas Saúde']:topHospitalNetworks,
      pharmacyAndPrescriptions,
      prescriptionRulesChecklist,
    },
    emergencyServices: {
      emergencyNumberPrimary: emergencyLookup.number,
      emergencyNumberNote:['austria','montenegro'].includes(country.id)?'112 coordinates emergencies. For direct medical assistance call 124. Language availability varies.': emergencyLookup.note,
      responseReliabilityScore,
      responseVerdict:pt?'Editorial assessment. Response times vary.':responseVerdict,
      ambulanceGuidance:['austria','montenegro'].includes(country.id)?'Call 124 for medical assistance or 112 for coordinated help. State the town, exact address, access instructions and a callback number. Stay on the line for instructions.':country.id==='paraguay'?'US consular guidance lists 141. Confirm local service coverage and identify a backup emergency department.':review?'Call '+emergencyLookup.number+'. Give the exact address and a local landmark.':th?'For emergency medical assistance call 1669. Give the location and a nearby landmark.':pt?'Call 112 for police, ambulance or fire. Give the street, town and nearest landmark. Follow the dispatcher instructions.':ambulanceGuidance,
      erTriageAndAdmissionProtocol:['austria','montenegro'].includes(country.id)?'Do not delay an emergency call to arrange insurance. Once safe, ask about documentation, payment and direct billing.':review?'Seek emergency care immediately. Contact the insurer once safe.':th?'Seek emergency assistance first. For planned care check prior authorisation and deposits.':pt?'Call 112 for a life-threatening emergency. For planned private care confirm authorisation and deposit requirements with the hospital.':erTriageAndAdmissionProtocol,
      publicVsPrivateEr:['austria','montenegro'].includes(country.id)?'In an emergency, follow dispatch instructions. Ask in advance which nearby facility can stabilise and transfer patients who need specialist care.':review?'Ask about the nearest equipped emergency department and referral pathway.':th?'Ask which local centre can stabilise a patient and arrange onward transport.':es?'Call 112 for emergencies. For routine care ask your regional health service or insurer.':pt?'For immediate danger use 112. For non-emergency advice on the mainland call SNS 24 on 808 24 24 24. Madeira uses 800 24 24 20 and the Azores 808 24 60 24.':publicVsPrivateEr,
      medevacAndTraumaReadiness:['austria','montenegro'].includes(country.id)?'Ask your insurer which transfers it authorises, who arranges transport and which receiving hospitals are covered.':pt?'For remote or island stays check the nearest emergency service and obtain written confirmation of transport, evacuation and repatriation cover.':medevacAndTraumaReadiness,
      emergencyActionChecklist:review?['Save the emergency number and home address.','Carry a medication list and insurance details.','Confirm the nearest 24-hour facility.']:th?['Medical emergency: 1669. Police: 191. Tourist Police: 1155.', 'Save your location in Thai and list medications and allergies.', 'Check coverage for transfers, scooters and existing conditions.']:pt?['Keep your medication and allergy list accessible.', 'Save 112 and your insurance helpline.', 'Confirm coverage and claim documentation after urgent care.']:emergencyActionChecklist,
    },
    insurance: {
      visaInsuranceMandatory,
      visaRequirementHeadline:review?'Check the current route-specific checklist':th?'Route-specific. Check O-A, Non-O and LTR separately.':pt?'Check the insurance checklist for your route and consular post.':visaRequirementHeadline,
      visaInsuranceDetails:review?'Confirm territory, dates, benefit limits, emergency evacuation and accepted proof before paying.':es?'Check accepted public or private coverage with the consulate. A travel policy alone may be insufficient. Confirm limits and waiting periods.':visaInsuranceDetails,
      publicHealthcareEligibility: country.lifestyle.publicHealthcareAccess,
      publicBuyInTimeline:review?'Confirm eligibility and start date with the relevant authority.':th?'Check eligibility before relying on public care.': pt?'Ask your local health centre to confirm registration before relying on coverage.':isEurope
        ? 'Typically eligible upon receiving physical residency card (or after 3–12 months of continuous registered residence depending on bilateral/regional rules).'
        : isAmericas
        ? 'Available upon temporary/permanent residency approval via monthly social security contribution.'
        : 'Public hospitals accept foreign residents on a subsidized fee-for-service basis; private insurance remains the primary shield.',
      publicMonthlyCostEstimate:review?'Ask for a written assessment.':th?'Request a written estimate. Costs vary by hospital and treatment.': es?'Special agreement basic monthly fee per eligible person under RD 576/2013, art. 6. EUR 60 under 65 or EUR 157 at 65 and above. Check regional additions.':pt?"Confirm cost responsibility with SNS":publicBuyInCost,
      homeCountryCoverageNote:
        'HOME-COUNTRY COVERAGE CHECK: Most domestic public health schemes and private policies (including national systems in your home country) do NOT provide routine coverage once you reside abroad. Verify overseas portability, return-home re-enrollment rules, waiting periods, and any late-enrollment penalties with your home-country insurer or health authority before cancelling domestic cover.',
      preExistingConditionsStrategy:
        'If you have significant pre-existing conditions (such as prior cardiac stents, cancer history, or insulin-dependent diabetes), private insurers commonly exclude those conditions, apply waiting periods, or add a premium loading. Verify whether this destination permits legal foreign residents to enroll in a public healthcare scheme and whether pre-existing conditions are covered. Where public enrollment is unavailable or restricted, compare comprehensive underwriting vs. holding an inpatient policy for new events while budgeting separately for routine specialist care.',
      insuranceTiers,
      ...(!review && !th && AGE_BANDED_INSURANCE_QUOTES[country.id]
        ? { ageBandedQuotes: AGE_BANDED_INSURANCE_QUOTES[country.id] }
        : {}),
      outOfPocketBenchmarks,
    },
    cityMedicalHubs:review||es?cityMedicalHubs.map(h=>({...h,facilitiesSummary:'Confirm the nearest health centre, urgent care hours, insurer network and emergency transport route.'})):pt?cityMedicalHubs.map((hub,i)=>({...hub,facilitiesSummary:[
      'CUF Tejo publishes private tariffs. Check the exact campus and whether your policy includes the clinician.',
      'Confirm the closest year-round urgent care centre and the onward transfer plan before renting.',
      'Ask about appointment language, referrals and after-hours care before committing to a provider.'
    ][i]})):cityMedicalHubs,
  };
}

/**
 * Researched illustrative monthly non-smoker private health insurance bands (ex-USA)
 * for countries where age-banded underwriting is commonly priced against expat visa mandates.
 */
const AGE_BANDED_INSURANCE_QUOTES: Record<string, AgeBandedInsuranceQuote[]> = {
  thailand: [
    {
      age: 'Age 40',
      localInpatientUSD: '$55 – $90 / mo',
      localComprehensiveUSD: '$110 – $165 / mo',
      intlOrOaCompliantUSD: '$140 – $210 / mo',
      note: 'Eligible for DTV / Privilege (not Non-O/O-A); broad insurer choice & lowest underwriting loading.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$85 – $140 / mo',
      localComprehensiveUSD: '$160 – $245 / mo',
      intlOrOaCompliantUSD: '$210 – $320 / mo',
      note: 'Lean headline allowance covers basic inpatient-only local plans; Non-O-A requires 3M THB approved policy.',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$145 – $225 / mo',
      localComprehensiveUSD: '$260 – $410 / mo',
      intlOrOaCompliantUSD: '$340 – $520 / mo',
      note: 'Good window to lock in guaranteed-renewable coverage before 65+ entry cutoffs; deductibles lower premiums.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$260 – $420 / mo',
      localComprehensiveUSD: '$440 – $720 / mo',
      intlOrOaCompliantUSD: '$550 – $900+ / mo',
      note: 'Many Thai insurers cap new enrollments around age 65–70; retirees often pair Non-O with self-insurance.',
    },
  ],
  malaysia: [
    {
      age: 'Age 40',
      localInpatientUSD: '$65 – $120 / mo',
      localComprehensiveUSD: '$120 – $205 / mo',
      intlOrOaCompliantUSD: '$180 – $280 / mo',
      note: 'Local carriers (AIA, Prudential, Allianz MY) offer competitive inpatient cards accepted across top private hospitals.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$115 – $205 / mo',
      localComprehensiveUSD: '$220 – $350 / mo',
      intlOrOaCompliantUSD: '$300 – $480 / mo',
      note: 'MM2H requires valid Malaysian medical insurance; verify renewal-age guarantees before locking in a policy.',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$210 – $350 / mo',
      localComprehensiveUSD: '$400 – $620 / mo',
      intlOrOaCompliantUSD: '$520 – $850 / mo',
      note: 'Premiums step sharply past 60; high-deductible riders paired with low cash hospital fees reduce monthly burn.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$380 – $620 / mo',
      localComprehensiveUSD: '$750 – $1,100 / mo',
      intlOrOaCompliantUSD: '$950 – $1,400+ / mo',
      note: 'Entry age caps commonly apply at 65–70 for domestic cards; confirm exemption/alternative proof rules for MM2H renewals.',
    },
  ],
  philippines: [
    {
      age: 'Age 40',
      localInpatientUSD: '$60 – $115 / mo',
      localComprehensiveUSD: '$120 – $210 / mo',
      intlOrOaCompliantUSD: '$180 – $280 / mo',
      note: 'Newly eligible for SRRV Classic at age 40; Pacific Cross & Maxicare offer broad local hospital networks.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$110 – $195 / mo',
      localComprehensiveUSD: '$220 – $360 / mo',
      intlOrOaCompliantUSD: '$310 – $480 / mo',
      note: 'No strict federal SRRV insurance mandate, though private coverage is vital for tertiary hubs (Manila/Cebu).',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$205 – $350 / mo',
      localComprehensiveUSD: '$400 – $640 / mo',
      intlOrOaCompliantUSD: '$540 – $850 / mo',
      note: 'Check annual benefit caps and emergency medical evacuation coverage if living on secondary islands.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$390 – $650 / mo',
      localComprehensiveUSD: '$750 – $1,150 / mo',
      intlOrOaCompliantUSD: '$950 – $1,400+ / mo',
      note: 'Domestic plans often cap new entry around age 65–70; international insurers vary up to 74–79.',
    },
  ],
  mexico: [
    {
      age: 'Age 40',
      localInpatientUSD: '$75 – $135 / mo',
      localComprehensiveUSD: '$140 – $240 / mo',
      intlOrOaCompliantUSD: '$200 – $320 / mo',
      note: 'Domestic insurers (GNP, AXA MX, Seguros Monterrey) offer high-deductible peso plans far below US rates.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$130 – $235 / mo',
      localComprehensiveUSD: '$240 – $400 / mo',
      intlOrOaCompliantUSD: '$340 – $550 / mo',
      note: 'Note FX risk on peso-denominated deductibles vs. USD international policies; ex-US plans save 40–50%.',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$230 – $400 / mo',
      localComprehensiveUSD: '$430 – $720 / mo',
      intlOrOaCompliantUSD: '$600 – $950 / mo',
      note: 'Local policies catch up steeply after 60 due to medical inflation; lock in coverage before age 65.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$440 – $750 / mo',
      localComprehensiveUSD: '$800 – $1,280 / mo',
      intlOrOaCompliantUSD: '$1,050 – $1,600+ / mo',
      note: 'New domestic enrollments often close at 64–69; IMSS voluntary public buy-in exists with waiting periods.',
    },
  ],
  'costa-rica': [
    {
      age: 'Age 40',
      localInpatientUSD: '$80 – $140 / mo',
      localComprehensiveUSD: '$140 – $245 / mo',
      intlOrOaCompliantUSD: '$210 – $320 / mo',
      note: 'Residency requires mandatory CAJA public enrollment (~7–11% of declared income); private plans are optional add-ons.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$135 – $235 / mo',
      localComprehensiveUSD: '$240 – $405 / mo',
      intlOrOaCompliantUSD: '$350 – $550 / mo',
      note: 'Expats frequently layer INS / MediSmart discount cards on top of CAJA for rapid private clinic access.',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$240 – $410 / mo',
      localComprehensiveUSD: '$430 – $720 / mo',
      intlOrOaCompliantUSD: '$600 – $950 / mo',
      note: 'CAJA covers pre-existing conditions without exclusion, offsetting private age-step premium hikes.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$440 – $760 / mo',
      localComprehensiveUSD: '$800 – $1,280 / mo',
      intlOrOaCompliantUSD: '$1,050 – $1,600+ / mo',
      note: 'Private underwriting caps new entry near 69–75; CAJA remains the primary catastrophic backstop.',
    },
  ],
  panama: [
    {
      age: 'Age 40',
      localInpatientUSD: '$75 – $135 / mo',
      localComprehensiveUSD: '$140 – $240 / mo',
      intlOrOaCompliantUSD: '$200 – $320 / mo',
      note: 'Strong local carriers (ASSA, Mapfre Panama, Bupa Global) cover JCI-accredited Panama City hospitals.',
    },
    {
      age: 'Age 50',
      localInpatientUSD: '$130 – $230 / mo',
      localComprehensiveUSD: '$240 – $400 / mo',
      intlOrOaCompliantUSD: '$340 – $550 / mo',
      note: 'Pensionado residents gain statutory healthcare discounts (15–20% off hospital bills & consultations).',
    },
    {
      age: 'Age 60',
      localInpatientUSD: '$235 – $405 / mo',
      localComprehensiveUSD: '$430 – $720 / mo',
      intlOrOaCompliantUSD: '$600 – $950 / mo',
      note: 'Combine a higher inpatient deductible with affordable outpatient cash tariffs at private clinics.',
    },
    {
      age: 'Age 70',
      localInpatientUSD: '$440 – $750 / mo',
      localComprehensiveUSD: '$800 – $1,280 / mo',
      intlOrOaCompliantUSD: '$1,050 – $1,600+ / mo',
      note: 'Confirm lifetime renewability before age 65; new global policies frequently cap entry at 74–79.',
    },
  ],
};
