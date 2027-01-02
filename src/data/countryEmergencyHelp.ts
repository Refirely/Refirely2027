import ch from '../data/switzerland.json'
import me from '../data/meExplore.json';
import fiveEditions from '../data/fiveEditions.json'
import { Country } from '../types';
import { getCountryHealthcareProfile } from './countryHealthcare';

export type EnglishOperatorStatus =
  | 'Language availability varies'
  | '24/7 Direct English Operators'
  | 'English Transfer / Dedicated Tourist Line'
  | 'Local Language Primary — Use Tourist Line / Hotel';

export interface EmergencyHelplineItem {
  service: 'Poison advice' | 'General emergency' | 'Police' | 'Ambulance & Medical ER' | 'Fire Brigade' | 'Tourist Police (English)' | 'Tourist Assistance' | 'Women & Crisis Helpline';
  number: string;
  englishSupport: string;
  notes: string;
}

export interface DialingInstructions {
  internationalDialCode: string;
  fromLocalMobile: string;
  fromLocalLandline: string;
  fromInternationalRoaming: string;
  voipAndNoSimWarning: string;
}

export interface CountryEmergencyHelpProfile {
  countryId: string;
  countryName: string;
  englishStatus: EnglishOperatorStatus;
  englishOverview: string;
  helplines: EmergencyHelplineItem[];
  dialing: DialingInstructions;
}

export interface EmbassyContactMatch {
  nationality: string;
  destinationCountry: string;
  hasDirectEmbassyRecord: boolean;
  missionName: string;
  cityAndDistrict: string;
  emergencyPhone: string;
  regularPhone?: string;
  consularEmail: string;
  portalUrl: string;
  lostPassportGuidance: string;
  additionalConsulates?: string;
  verificationNote: string;
}

interface CountryNumberSeed {
  code: string; // e.g. '+66'
  police: string;
  ambulance: string;
  fire: string;
  touristLine: string;
  touristNote: string;
  womenCrisis: string;
  englishStatus: EnglishOperatorStatus;
  englishOverview: string;
  roamingNote?: string;
}

const CURATED_EMERGENCY_NUMBERS: Record<string, CountryNumberSeed> = {
  thailand: {
    code: '+66',
    police: '191',
    ambulance: '1669 (National EMS; 1719/1724 = private Bangkok Hospital/BDMS dispatch)',
    fire: '199',
    touristLine: '1155',
    touristNote: '24/7 Royal Thai Tourist Police with English-speaking operators for visitor assistance.',
    womenCrisis: '1300 (Social Help / One-Stop Crisis Center, MSDHS)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 1669 for National EMS public ambulance, 191 for Police, 199 for Fire, and 1155 for 24/7 English-speaking Tourist Police. 1719 and 1724 are private hospital (Bangkok Hospital / BDMS) dispatch lines, not national emergency numbers.',
    roamingNote:
      'Short codes (191, 1155, 1669) may fail on international roaming SIMs or Wi-Fi calling. Use a local Thai voice SIM/eSIM or a landline.',
  },
  portugal: {
    code: '+351',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 for emergencies. For a routine report, contact a local PSP or GNR station.',
    touristNote: 'Call 112 free of charge for police, fire or ambulance. State your location first.',
    womenCrisis: '800 202 148 or SMS 3060 (CIG domestic violence support)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview: 'Call 112 immediately in an emergency. Ask for English if needed. English support cannot be guaranteed.',
  },
  spain: {
    code: '+34',
    police: '112 / 091',
    ambulance: '112',
    fire: '112',
    touristLine: 'Local police station',
    touristNote: 'Ask local police for a theft report and contact your consulate if a passport is lost.',
    womenCrisis: '016 (24/7 Free Confidential Women’s Line — English available)',
    englishStatus: 'Language availability varies',
    englishOverview:
      'Call 112 for urgent assistance. State your town and address first. Ask for an interpreter if needed.',
  },
  france: {
    code: '+33',
    police: '17 / 112',
    ambulance: '15 (SAMU) / 112',
    fire: '18 (Pompiers) / 112',
    touristLine: '112 (English Dispatch) / 114 (SMS Emergency)',
    touristNote: '112 provides English/multilingual relay; Paris Prefecture also maintains multi-language tourist reporting stations.',
    womenCrisis: '3919 (Violences Femmes Info — French/English relay)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      '112 offers the most reliable route to English-speaking operators. 15 connects to SAMU medical physicians and 18 dispatches fire/paramedics (French primary).',
  },
  italy: {
    code: '+39',
    police: '112 / 113',
    ambulance: '112 / 118',
    fire: '112 / 115',
    touristLine: '112 (NUE Multilingual Dispatch)',
    touristNote: '112 operates as Italy’s integrated EU emergency line in major regions with instant English translation support.',
    womenCrisis: '1522 (24/7 Anti-Violence & Stalking Helpline — English available)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 112 anywhere in Italy (reaches Carabinieri/Polizia/118 Medical/Fire); 1522 supports women’s emergencies in English and Italian.',
  },
  greece: {
    code: '+30',
    police: '100 / 112',
    ambulance: '166 / 112',
    fire: '199 / 112',
    touristLine: '1571 (24/7 Hellenic Tourist Police — English)',
    touristNote: '1571 connects directly to English-speaking Tourist Police officers nationwide for crime reporting or lost documents.',
    womenCrisis: '15900 (24/7 SOS Women’s Helpline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for multilingual emergency dispatch or 1571 directly for English-speaking Tourist Police assistance across Athens and the Greek islands.',
  },
  japan: {
    code: '+81',
    police: '110',
    ambulance: '119',
    fire: '119',
    touristLine: '050-3816-2787 (JNTO 24/7 English Visitor Hotline) / #9110 (Non-Emergency Police)',
    touristNote: '110 and 119 provide 3-way English/Chinese/Korean/Spanish interpretation relay in Tokyo, Kyoto, Osaka, and major prefectures.',
    womenCrisis: '#8103 (Heart-San Police Sex-Crime Consultation) / 0120-279-338 (Yorisoi English Counseling)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Speak slowly on 110 (Police) or 119 (Ambulance/Fire) and say "English please" to trigger 3-way interpreter relay; JNTO Visitor Hotline (+81 50-3816-2787) runs 24/7 in English.',
  },
  'south-korea': {
    code: '+82',
    police: '112',
    ambulance: '119',
    fire: '119',
    touristLine: '1330 (24/7 Korea Travel & Police Translation Hotline)',
    touristNote: '1330 operates 24/7 in English, Japanese, and Chinese and conferences you straight into police, medical, or lost-item desks.',
    womenCrisis: '1366 (24/7 Women’s Emergency Hotline — Multilingual Interpretation)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '119 and 112 both offer real-time interpreter dispatch, while 1330 serves as a 24/7 bilingual tourist concierge for emergencies or police reports.',
  },
  vietnam: {
    code: '+84',
    police: '113',
    ambulance: '115 (Public Ambulance; private FMP HCMC = *9999, Hanoi = *1212)',
    fire: '114',
    touristLine: 'No dedicated nationwide Tourist Police — use 113 (Police) or 112 (Search & Rescue)',
    touristNote: 'Vietnam does not operate a separate nationwide Tourist Police hotline. 113, 114, and 115 operators primarily speak Vietnamese.',
    womenCrisis: '111 (National Child Protection Hotline — not a women’s helpline)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      'Official public emergency numbers: 113 (Police), 114 (Fire & Rescue), 115 (Public Ambulance), 112 (Search & Rescue / Natural Disasters). *9999 (HCMC) and *1212 (Hanoi) are private Family Medical Practice ambulance lines, not public emergency numbers.',
  },
  malaysia: {
    code: '+60',
    police: '999',
    ambulance: '999',
    fire: '999 (MERS 999; legacy direct fire line 994)',
    touristLine: '999 (No separate nationwide tourist police short code)',
    touristNote: 'MERS 999 integrates Police, Ambulance, and Fire & Rescue nationwide in English and Malay.',
    womenCrisis: '15999 (Talian Kasih — check current availability)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 999 (MERS 999) for integrated Police, Ambulance, and Fire/Rescue dispatch nationwide. Legacy direct Fire line is 994.',
  },
  indonesia: {
    code: '+62',
    police: '110',
    ambulance: '118 / 119',
    fire: '113',
    touristLine: '112 (General emergency line — not a dedicated Tourist Police number)',
    touristNote: 'Official national numbers: 112 (General emergency), 110 (Police), 118/119 (Ambulance), 113 (Fire), 115 (BASARNAS Search & Rescue).',
    womenCrisis: 'Check official local portal',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      'Use 112 (general emergency), 110 (Police), 118 or 119 (Ambulance), 113 (Fire), or 115 (BASARNAS Search & Rescue). Operators primarily speak Indonesian.',
  },
  philippines: {
    code: '+63',
    police: '911',
    ambulance: '911',
    fire: '911',
    touristLine: '911 (Unified national emergency dispatch)',
    touristNote: 'English is widely spoken by 911 dispatch operators nationwide.',
    womenCrisis: '911',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 911 for Police, Ambulance, and Fire across the Philippines. English is an official language and widely spoken.',
  },
  cambodia: {
    code: '+855',
    police: '117',
    ambulance: '119',
    fire: '118',
    touristLine: 'No separate verified short code — use 117 (Police)',
    touristNote: 'Official TRC Cambodia emergency numbers: 117 (Police), 118 (Fire & Rescue), 119 (Ambulance / Medical).',
    womenCrisis: 'Check official local portal',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      'Official numbers (trc.gov.kh): 117 (Police), 118 (Fire & Rescue), 119 (Ambulance). Dispatch is primarily in Khmer.',
  },
  laos: {
    code: '+856',
    police: '191',
    ambulance: '195',
    fire: '190',
    touristLine: 'Check local official source',
    touristNote: 'Official national short codes: 191 (Police), 190 (Fire), 195 (Ambulance).',
    womenCrisis: 'Check official local portal',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      'Official numbers: 191 (Police), 190 (Fire), 195 (Ambulance). Operators primarily speak Lao.',
  },
  brunei: {
    code: '+673',
    police: '993',
    ambulance: '991',
    fire: '995',
    touristLine: '123 (National Non-Emergency Hotline)',
    touristNote: 'Official Brunei emergency numbers: 991 (Ambulance), 993 (Police), 995 (Fire & Rescue), 998 (Search & Rescue), 123 (Non-Emergency).',
    womenCrisis: '123 (National Non-Emergency Hotline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 991 (Ambulance), 993 (Police), 995 (Fire & Rescue), 998 (Search & Rescue), or 123 (Non-Emergency Hotline). English is widely spoken.',
  },
  'timor-leste': {
    code: '+670',
    police: '112',
    ambulance: '110 (Verify locally)',
    fire: '115',
    touristLine: 'Check official local portal',
    touristNote: '112 (Police), 115 (Fire), 110 (Ambulance/Medical — verify current routing with local authorities).',
    womenCrisis: 'Check official local portal',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      '112 (Police), 115 (Fire), and 110 (Ambulance — check with official local portal). Primary languages are Tetum and Portuguese.',
  },
  myanmar: {
    code: '+95',
    police: '199',
    ambulance: '192',
    fire: '191',
    touristLine: 'No separate verified short code — check embassy advisories',
    touristNote: '199 (Police), 191 (Fire/Natural Disasters), 192 (Ambulance). Multiple governments advise against travel due to armed conflict.',
    womenCrisis: 'Check embassy consular guidance',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      '199 (Police), 191 (Fire/Natural Disasters), 192 (Ambulance). Service reliability may be affected by conflict and infrastructure disruptions.',
  },
  mexico: {
    code: '+52',
    police: '911',
    ambulance: '911 / 065 (Red Cross)',
    fire: '911',
    touristLine: '078 (Ángeles Verdes Roadside & Tourist Help) / 911 English Relay',
    touristNote: 'In major hubs (CDMX, Cancún, Los Cabos, Mérida, Puerto Vallarta), 911 provides English-speaking operators or transfer desks.',
    womenCrisis: '800 911 2511 / 911 (Women’s Violence & Crisis Line)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      '911 connects Police, Ambulance, and Fire nationwide (say "English please" in CDMX/Mérida/Cancún/Vallarta). 078 reaches the Green Angels highway rescue patrol.',
  },
  'costa-rica': {
    code: '+506',
    police: '911',
    ambulance: '911 / 128 (Red Cross)',
    fire: '911 / 118',
    touristLine: '911 (English/Spanish Bilingual Desk)',
    touristNote: 'Costa Rica’s 911 dispatch offers dedicated English-speaking operators across San José, Guanacaste, and Central Valley.',
    womenCrisis: '911 / 800-800-0291 (INAMU Women’s Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '911 handles Police, Fire, and Cruz Roja Ambulance with bilingual English/Spanish dispatchers 24/7.',
  },
  panama: {
    code: '+507',
    police: '104 / 911',
    ambulance: '911',
    fire: '103 / 911',
    touristLine: '104 (National Police) / +507 511-9260 (Tourist Police Panama City)',
    touristNote: '911 connects medical emergencies with basic English support in Panama City and Boquete; 104 reaches National Police directly.',
    womenCrisis: '182 (INAMU Women’s Orientation & Help Line)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 911 for unified emergency medical/rescue dispatch or 104 directly for National Police; Panama City and Boquete hubs have bilingual Tourist Police units.',
  },
  'united-arab-emirates': {
    code: '+971',
    police: '999',
    ambulance: '998',
    fire: '997',
    touristLine: '901 (Non-Emergency Police) / 800-4438 (Dubai Tourist Security English)',
    touristNote: 'All 999 Police, 998 Ambulance, and 901 non-emergency operators speak fluent English 24/7.',
    womenCrisis: '800-111 (Dubai Foundation for Women & Children) / 999',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Instant 24/7 fluent English dispatch across 999 (Police), 998 (Ambulance), 997 (Civil Defence Fire), and 901 (non-emergency police & lost passport certificates).',
  },
  singapore: {
    code: '+65',
    police: '999',
    ambulance: '995 (SCDF)',
    fire: '995 (SCDF)',
    touristLine: '1800-255-0000 (Police Hotline — not a separate Tourist Police force)',
    touristNote: 'Call 999 for police. If speaking is unsafe, send an SMS to 70999. Call 995 for emergency ambulance or fire.',
    womenCrisis: 'Check official gov.sg directory',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Call 999 for police. If speaking is unsafe, send an emergency SMS to 70999. Call 995 for emergency ambulance or fire.',
  },
  india: {
    code: '+91',
    police: '112 / 100',
    ambulance: '108 / 102 / 1066 (Apollo Private ER)',
    fire: '101 / 112',
    touristLine: '1363 / 1800-11-1363 (24/7 Multilingual Ministry of Tourism Helpline)',
    touristNote: '112 ERSS unified emergency operators handle English and Hindi across metros and major states; 1363 supports 12 international languages.',
    womenCrisis: '1091 (Police Women Helpline) / 181 (National Women Helpline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '112 is India’s unified SOS line (Police/Medical/Fire) in English & regional languages, alongside 1091 for Women’s Police and 1363 for multilingual tourist support.',
  },
  'united-kingdom': {
    code: '+44',
    police: '999 / 112',
    ambulance: '999 / 111 (NHS Urgent Advice)',
    fire: '999 / 112',
    touristLine: '101 (Non-Emergency Police Reporting)',
    touristNote: 'Native English 24/7 dispatch on 999/112; dial 101 for lost passports or non-urgent crime reports.',
    womenCrisis: '0808 2000 247 (24/7 National Domestic Abuse Helpline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 999 or 112 for immediate life-threatening emergencies; dial 101 for lost passport police reference numbers and 111 for urgent NHS medical triage.',
  },
  'united-states': {
    code: '+1',
    police: '911',
    ambulance: '911',
    fire: '911',
    touristLine: '311 (City Non-Emergency Services) / 911 Multilingual Relay',
    touristNote: '911 operates natively in English with instant interpreter relay for 200+ languages nationwide.',
    womenCrisis: '988 (Crisis Lifeline) / 800-799-7233 (Domestic Violence Hotline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '911 dispatches Police, Ambulance, and Fire nationwide in English (text-to-911 also works in most metros).',
  },
  canada: {
    code: '+1',
    police: '911',
    ambulance: '911',
    fire: '911',
    touristLine: '311 / Local Police Non-Emergency Line',
    touristNote: '911 operates natively in English and French (with instant third-party translation across provinces).',
    womenCrisis: '988 (Crisis Helpline) / 1-800-363-9010 (Regional Shelter Links)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 911 everywhere across Canada in English or French for Police, Ambulance, and Fire dispatch.',
  },
  australia: {
    code: '+61',
    police: '000 / 112 (Mobile)',
    ambulance: '000 / 112',
    fire: '000 / 112',
    touristLine: '131 444 (Non-Emergency Police Assistance)',
    touristNote: 'Triple Zero (000) connects immediately in English nationwide with free TIS interpreter support.',
    womenCrisis: '1800 737 732 (1800RESPECT 24/7 National Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 000 from any landline or mobile (or 112 on mobile) for Police, Ambulance, and Fire; dial 131 444 for non-urgent police reports.',
  },
  germany: {
    code: '+49',
    police: '110',
    ambulance: '112',
    fire: '112',
    touristLine: '116 117 (24/7 Non-Emergency Medical On-Call Service)',
    touristNote: '110 (Police) and 112 (Ambulance/Fire) operators in Berlin, Munich, Frankfurt, and Hamburg speak solid English.',
    womenCrisis: '116 016 (24/7 Violence Against Women Helpline — 18 languages)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Use 110 for Police and 112 for Fire/Ambulance across Germany; 116 016 offers multilingual crisis counseling including English.',
  },
  netherlands: {
    code: '+31',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '0900-8844 (Non-Emergency Police — English)',
    touristNote: '112 and 0900-8844 police operators across the Netherlands speak fluent English 24/7.',
    womenCrisis: '0800-2000 (Veilig Thuis 24/7 Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for urgent Police, Ambulance, or Fire in fluent English; dial 0900-8844 for non-emergency police reports.',
  },
  georgia: {
    code: '+995',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 (24/7 Multilingual Dispatch — English Option)',
    touristNote: 'Georgia’s unified 112 center routes Police, Ambulance, and Fire with dedicated English-speaking operators in Tbilisi & Batumi.',
    womenCrisis: '116 006 (24/7 Domestic & Crisis Hotline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 anywhere in Georgia; English-speaking dispatchers coordinate patrol police, medical ambulances, and mountain rescue.',
  },
  turkey: {
    code: '+90',
    police: '112 / 155',
    ambulance: '112',
    fire: '112 / 110',
    touristLine: '112 (Unified Emergency with English Desk) / 179 (Tourism Complaint)',
    touristNote: 'Turkey consolidated 155/110 into unified 112 with English operator transfer in Istanbul, Antalya, İzmir & Cappadocia.',
    womenCrisis: '183 (24/7 Social Support & Women’s Crisis Line) / KADES App',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial unified 112 and state "English please"; Istanbul and Antalya also support smartphone KADES emergency panic alert.',
  },
  'sri-lanka': {
    code: '+94',
    police: '119 / 118',
    ambulance: '1990 (Suwa Seriya Free EMS)',
    fire: '110',
    touristLine: '1912 (24/7 Sri Lanka Tourism & Tourist Police Hotline)',
    touristNote: '1912 routes English-speaking travelers directly to Tourism Authority assistance and the Tourist Police division across Colombo, Kandy, Galle & Ella.',
    womenCrisis: '1938 (National Women’s Helpline)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 1990 for free island-wide Suwa Seriya medical ambulance dispatch and 1912 for English-capable Tourist Police support alongside 119 Police.',
  },
  colombia: {
    code: '+57',
    police: '123 / 112',
    ambulance: '123 / 132 (Red Cross) / 125',
    fire: '123 / 119',
    touristLine: '123 (Unified Emergency Dispatch) / 165 (GAULA Anti-Extortion)',
    touristNote: '123 routes Police, Medical, and Fire across Bogotá, Medellín & Cartagena (English availability is strongest in tourist districts and via hotel concierge).',
    womenCrisis: '155 (24/7 National Women’s Orientation & Crisis Line)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      '123 is Colombia’s unified 911-style emergency dispatch (Spanish primary—keep hotel/host or Spanish speaker ready when possible; dial 155 for 24/7 women’s crisis support).',
  },
  'saudi-arabia': {
    code: '+966',
    police: '911 (Major Regions) / 999',
    ambulance: '911 / 997',
    fire: '911 / 998',
    touristLine: '911 (Unified English/Arabic Dispatch in Riyadh, Makkah, Madinah & Eastern Province) / 930 (Tourism)',
    touristNote: 'Unified 911 handles English and Arabic dispatch across major metropolitan regions; 999/997/998 remain active nationwide.',
    womenCrisis: '1919 (24/7 Domestic & Family Protection Helpline)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial unified 911 in Riyadh, Jeddah/Makkah, Madinah, and Eastern Province for bilingual Arabic/English dispatch; keep 999 (Police) and 997 (Ambulance) saved nationwide.',
  },
  qatar: {
    code: '+974',
    police: '999',
    ambulance: '999',
    fire: '999',
    touristLine: '999 (Unified Bilingual English/Arabic Dispatch)',
    touristNote: 'Qatar’s 999 center routes Police, Hamad Medical Ambulance, and Civil Defence in fluent English and Arabic.',
    womenCrisis: '919 (Aman Protection & Social Rehabilitation Hotline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '999 connects Police, Ambulance, and Fire across Doha and Qatar with 24/7 English-speaking dispatchers.',
  },
  oman: {
    code: '+968',
    police: '9999',
    ambulance: '9999',
    fire: '9999',
    touristLine: '9999 (Royal Oman Police Unified English/Arabic Dispatch)',
    touristNote: 'Oman uses a 4-digit unified emergency code (9999) covering Police, EMS, and Civil Defence.',
    womenCrisis: '800 77700 / 9999',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 9999 anywhere in Oman for Royal Oman Police, ambulance, and civil defense with English dispatch availability.',
  },
  bahrain: {
    code: '+973',
    police: '999',
    ambulance: '999',
    fire: '999',
    touristLine: '999 (Unified English/Arabic Dispatch) / 8000 8001 (Traffic/Road)',
    touristNote: '999 operators across Manama and Bahrain communicate fluently in English and Arabic.',
    womenCrisis: '999 / +973 1776 6444 (Supreme Council for Women Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '999 dispatches Police, Medical Ambulance, and Civil Defence across Bahrain with direct English support.',
  },
  kuwait: {
    code: '+965',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 (Unified Emergency Dispatch — English & Arabic)',
    touristNote: '112 serves as Kuwait’s unified Ministry of Interior Police, Ambulance, and Fire helpline.',
    womenCrisis: '112 / 147 (Family & Child Protection Hotline)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 112 nationwide in Kuwait for Police, Ambulance, or Fire; state "English please" for operator routing.',
  },
  china: {
    code: '+86',
    police: '110',
    ambulance: '120',
    fire: '119',
    touristLine: '12345 (City Citizen & Foreigner English Service Hotline in Tier-1 Cities)',
    touristNote: '110/120 primarily operate in Mandarin outside Beijing/Shanghai—use hotel concierge or WeChat translation when possible.',
    womenCrisis: '12338 (Women’s Rights & Legal Assistance Hotline)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      '110 (Police) and 120 (Ambulance) are Mandarin-primary outside central Beijing/Shanghai; keep your address in Chinese characters and use 12345 or your hotel desk.',
  },
  'hong-kong': {
    code: '+852',
    police: '999 / 112 (Mobile)',
    ambulance: '999',
    fire: '999',
    touristLine: '999 (Fluent English/Cantonese/Mandarin Dispatch)',
    touristNote: 'All 999 Police, Fire, and Ambulance operators in Hong Kong speak fluent English 24/7.',
    womenCrisis: '18281 (CEASE Crisis Support) / 2382 0000 (Harmony House)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 999 anywhere in Hong Kong (or 992 for SMS emergency registration) for 24/7 fluent English Police, Fire, and Medical response.',
  },
  taiwan: {
    code: '+886',
    police: '110',
    ambulance: '119',
    fire: '119',
    touristLine: '0800-024-110 (Foreigners Policing) / 0800-011-765 (24/7 English Travel Helpline)',
    touristNote: '0800-024-110 and Taiwan’s 24/7 Foreigner Services Hotline provide fluent English reporting and interpretation.',
    womenCrisis: '113 (24/7 Protection & Domestic Violence Hotline — Multilingual)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 110 (Police) or 119 (Ambulance/Fire) for emergencies, or 1990 / 0800-011-765 for 24/7 English-language assistance across Taiwan.',
  },
  belgium: {
    code: '+32',
    police: '101 / 112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 (Multilingual EU Dispatch — English Available)',
    touristNote: '101 reaches Belgian Police directly, while 112 connects Ambulance, Fire, and Police with English support.',
    womenCrisis: '1712 / 0800 30 030 (24/7 Abuse & Violence Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for Ambulance/Fire and 101 for urgent Police across Brussels, Antwerp, and Ghent in English, Dutch, or French.',
  },
  luxembourg: {
    code: '+352',
    police: '113 / 112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 (CGDIS Multilingual Dispatch) / 113 (Grand Ducal Police)',
    touristNote: '112 and 113 operators in Luxembourg handle English, French, German, and Luxembourgish 24/7.',
    womenCrisis: '2060 1060 / 113',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for Ambulance/Fire and 113 for Police anywhere in Luxembourg with fluent multilingual English operators.',
  },
  sweden: {
    code: '+46',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '114 14 (Non-Emergency Police / Lost Passport Reporting)',
    touristNote: 'SOS Alarm 112 operators across Sweden speak fluent English; use 114 14 for theft reports.',
    womenCrisis: '020-50 50 50 (Kvinnofridslinjen 24/7 Free Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for Police, Ambulance, and Fire in fluent English; dial 114 14 for non-urgent police reports and 1177 for 24/7 nurse advice.',
  },
  norway: {
    code: '+47',
    police: '112',
    ambulance: '113',
    fire: '110',
    touristLine: '02800 (Non-Emergency Police — Fluent English)',
    touristNote: 'Norway splits Fire (110), Police (112), and Ambulance (113), all with fluent English operators.',
    womenCrisis: '116 006 / 112 (24/7 Domestic & Crisis Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Remember 110 (Fire), 112 (Police), and 113 (Medical Ambulance)—operators nationwide speak fluent English.',
  },
  denmark: {
    code: '+45',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '114 (Non-Emergency Police — Fluent English)',
    touristNote: '112 operates 24/7 in fluent English; 114 handles stolen/lost passport police reports.',
    womenCrisis: '1888 (Lev Uden Vold 24/7 Crisis Hotline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for urgent Police, Fire, or Ambulance in English, or 114 for non-urgent police reports (including lost documents).',
  },
  finland: {
    code: '+358',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '112 (ERC Multilingual Dispatch) / 112 Suomi App',
    touristNote: '112 operators across Finland handle English fluently and accept exact GPS coordinates via the 112 Suomi app.',
    womenCrisis: '0800 02400 (Nollalinja 24/7 Domestic Violence Helpline — English)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 112 for Police, Ambulance, and Fire across Finland in fluent English (install 112 Suomi app for automatic GPS pinpointing).',
  },
  kenya: {
    code: '+254',
    police: '999 / 112',
    ambulance: '999 / 112 / 1199 (Kenya Red Cross EMS)',
    fire: '999 / 112',
    touristLine: '999 / +254 20 600 9110 (Kenya Tourism Federation Safety)',
    touristNote: 'English is an official language—999, 112, and 1199 (Red Cross) operate directly in English.',
    womenCrisis: '1195 (National Gender-Based Violence Toll-Free 24/7 Helpline)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '999 and 112 connect nationwide in English alongside 1199 for Kenya Red Cross ambulance dispatch; keep Aga Khan or Nairobi Hospital ER saved in Nairobi.',
  },
  egypt: {
    code: '+20',
    police: '122 / 112',
    ambulance: '123',
    fire: '180',
    touristLine: '126 (Tourist Police English Hotline)',
    touristNote: '126 routes to Egypt’s Tourist & Antiquities Police in Cairo, Giza, Luxor & Red Sea hubs with English support.',
    womenCrisis: '15115 (National Council for Women Hotline)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 126 for English-capable Tourist Police, 123 for Medical Ambulance, and 122 for regular Police across Cairo and resort towns.',
  },
};

const DIALING_CODES_BY_REGION_OR_ID: Record<string, string> = {
  portugal: '+351',
  spain: '+34',
  thailand: '+66',
  'costa-rica': '+506',
  panama: '+507',
  mexico: '+52',
  greece: '+30',
  italy: '+39',
  malaysia: '+60',
  colombia: '+57',
  philippines: '+63',
  vietnam: '+84',
  france: '+33',
  cyprus: '+357',
  ecuador: '+593',
  malta: '+356',
  belize: '+501',
  croatia: '+385',
  uruguay: '+598',
  indonesia: '+62',
  'dominican-republic': '+1 809 / +1 829',
  slovenia: '+386',
  chile: '+56',
  ireland: '+353',
  turkey: '+90',
  cambodia: '+855',
  argentina: '+54',
  albania: '+355',
  guatemala: '+502',
  taiwan: '+886',
  montenegro: '+382',
  bulgaria: '+359',
  hungary: '+36',
  austria: '+43',
  switzerland: '+41',
  peru: '+51',
  brazil: '+55',
  nicaragua: '+505',
  paraguay: '+595',
  honduras: '+504',
  'sri-lanka': '+94',
  japan: '+81',
  'south-korea': '+82',
  laos: '+856',
  mauritius: '+230',
  'czech-republic': '+420',
  georgia: '+995',
  andorra: '+376',
  romania: '+40',
  poland: '+48',
  estonia: '+372',
  australia: '+61',
  'new-zealand': '+64',
  singapore: '+65',
  india: '+91',
  nepal: '+977',
  barbados: '+1 246',
  bahamas: '+1 242',
  curacao: '+599',
  'el-salvador': '+503',
  'united-arab-emirates': '+971',
  morocco: '+212',
  'south-africa': '+27',
  fiji: '+679',
  'st-kitts-and-nevis': '+1 869',
  aruba: '+297',
  'cayman-islands': '+1 345',
  jamaica: '+1 876',
  'saint-lucia': '+1 758',
  grenada: '+1 473',
  'antigua-and-barbuda': '+1 268',
  bermuda: '+1 441',
  seychelles: '+248',
  serbia: '+381',
  slovakia: '+421',
  monaco: '+377',
  'united-kingdom': '+44',
  germany: '+49',
  netherlands: '+31',
  belgium: '+32',
  latvia: '+371',
  lithuania: '+370',
  'north-macedonia': '+389',
  'bosnia-and-herzegovina': '+387',
  armenia: '+374',
  tunisia: '+216',
  namibia: '+264',
  vanuatu: '+678',
  maldives: '+960',
  'turks-and-caicos': '+1 649',
  dominica: '+1 767',
  oman: '+968',
  'cape-verde': '+238',
  luxembourg: '+352',
  canada: '+1',
  jordan: '+962',
  kenya: '+254',
  tanzania: '+255',
  'french-polynesia': '+689',
  finland: '+358',
  'puerto-rico': '+1 787 / +1 939',
  'us-virgin-islands': '+1 340',
  bonaire: '+599',
  'sint-maarten': '+1 721',
  anguilla: '+1 264',
  'british-virgin-islands': '+1 284',
  martinique: '+596',
  guadeloupe: '+590',
  'trinidad-and-tobago': '+1 868',
  gibraltar: '+350',
  'san-marino': '+378',
  liechtenstein: '+423',
  sweden: '+46',
  denmark: '+45',
  norway: '+47',
  iceland: '+354',
  'hong-kong': '+852',
  samoa: '+685',
  'cook-islands': '+682',
  bahrain: '+973',
  moldova: '+373',
  kosovo: '+383',
  ukraine: '+380',
  belarus: '+375',
  russia: '+7',
  azerbaijan: '+994',
  'vatican-city': '+379',
  jersey: '+44',
  guernsey: '+44',
  'isle-of-man': '+44',
  'faroe-islands': '+298',
  'united-states': '+1',
  bolivia: '+591',
  guyana: '+592',
  suriname: '+597',
  venezuela: '+58',
  'french-guiana': '+594',
  'saint-vincent-and-the-grenadines': '+1 784',
  cuba: '+53',
  haiti: '+509',
  'st-barts': '+590',
  montserrat: '+1 664',
  greenland: '+299',
  brunei: '+673',
  'timor-leste': '+670',
  myanmar: '+95',
  'christmas-island': '+61',
  qatar: '+974',
  'saudi-arabia': '+966',
  kuwait: '+965',
  china: '+86',
  macau: '+853',
  kazakhstan: '+7',
  uzbekistan: '+998',
  kyrgyzstan: '+996',
  bhutan: '+975',
  mongolia: '+976',
  botswana: '+267',
  rwanda: '+250',
  ghana: '+233',
  senegal: '+221',
  egypt: '+20',
  zambia: '+260',
  gambia: '+220',
  uganda: '+256',
  madagascar: '+261',
  reunion: '+262',
  palau: '+680',
  tonga: '+676',
  guam: '+1 671',
  'northern-mariana-islands': '+1 670',
  'new-caledonia': '+687',
  'norfolk-island': '+672',
  'cote-divoire': '+225',
  benin: '+229',
  togo: '+228',
  'sao-tome-and-principe': '+239',
  malawi: '+265',
  eswatini: '+268',
  lesotho: '+266',
  algeria: '+213',
  angola: '+244',
  gabon: '+241',
  'republic-of-the-congo': '+242',
  cameroon: '+237',
  comoros: '+269',
  djibouti: '+253',
  'equatorial-guinea': '+240',
  ethiopia: '+251',
  guinea: '+224',
  'guinea-bissau': '+245',
  liberia: '+231',
  mauritania: '+222',
  'sierra-leone': '+232',
  zimbabwe: '+263',
  mozambique: '+258',
  tajikistan: '+992',
  turkmenistan: '+993',
  micronesia: '+691',
  'marshall-islands': '+692',
  'solomon-islands': '+677',
  kiribati: '+686',
  tuvalu: '+688',
  nauru: '+674',
  niue: '+683',
  'american-samoa': '+1 684',
  'falkland-islands': '+500',
  'saint-helena': '+290',
  'saint-pierre-and-miquelon': '+508',
};

export function getCountryEmergencyHelpProfile(country: Country): CountryEmergencyHelpProfile {

  const edition = fiveEditions[country.id as keyof typeof fiveEditions]
  if (edition) {
    const notes = 'Give the town, street, nearest landmark and a callback number.'
    const englishSupport = 'Language availability varies'
    return {
      countryId: country.id, countryName: country.name, englishStatus: englishSupport,
      englishOverview: 'Save your address in the local language. Ask a bystander to translate if necessary.',
      helplines: [
        {service:'Ambulance & Medical ER',number:edition.emergency,notes,englishSupport},
        {service:'Police',number:edition.police,notes,englishSupport},
        {service:'Fire Brigade',number:edition.fire,notes,englishSupport}
      ],
      dialing:{internationalDialCode:edition.code,fromLocalMobile:'Use the short number directly.',fromLocalLandline:'If calling from a hotel, ask reception for an outside line.',fromInternationalRoaming:'If the call fails, ask someone with a local phone to call immediately.',voipAndNoSimWarning:'Use the phone dialler. Do not rely on messaging apps for emergency calls.'}
    }
  }
  if(country.id==='switzerland') {
    const line=(service:EmergencyHelplineItem['service'],number:number,notes:string)=>({service,number:String(number),englishSupport:'Language availability varies',notes})
    return {
      countryId:country.id,countryName:country.name,englishStatus:'Language availability varies',
      englishOverview:'Give the municipality, exact location, incident, number of people affected and callback number. Ask for language assistance if needed.',
      helplines:[
        line('Police',ch.contacts.Police,'Report immediate danger. Ask for a report reference for a stolen passport.'),
        line('Ambulance & Medical ER',ch.contacts.Ambulance,'Describe breathing and consciousness, injuries and access. Follow dispatch instructions.'),
        line('Fire Brigade',ch.contacts.Fire,'Call from safety and describe the location and hazards.'),
        line('General emergency',ch.contacts.Emergency,'Use when unsure which service to call. For routine document assistance contact your consulate.'),
        line('Poison advice',ch.contacts.Poison,'Keep packaging and exposure details available. In immediate danger call 144.')
      ],
      dialing:{internationalDialCode:'+41',fromLocalMobile:'Dial the short number directly in Switzerland. A data-only eSIM may lack voice service.',fromLocalLandline:'Check hotel outside-line rules. Give the full address, entrance and room.',fromInternationalRoaming:'If a call fails, ask someone nearby to call immediately and stay available for a callback.',voipAndNoSimWarning:'Use a phone dialler. Do not rely on messaging apps to reach emergency services.'}
    }
  }
  if(country.id==='austria') return {
    countryId:country.id,countryName:country.name,englishStatus:'Language availability varies',
    englishOverview:'If you need several services or cannot identify the right dispatcher, start with 112. Save the direct numbers below for a single emergency. Give your location first.',
    helplines:[
      {service:'General emergency',number:'112',englishSupport:'Language availability varies',notes:'Visitors and residents can call 112 in an emergency, including when several services are needed. Ask for English if needed. For routine travel questions, use your accommodation or tourist information office.'},
      {service:'Police',number:'133',englishSupport:'Language availability varies',notes:'Report immediate danger or a crime. For a missing passport ask for the report reference.'},
      {service:'Fire Brigade',number:'122',englishSupport:'Language availability varies',notes:'Give the address, access point and any known hazards. Call from a safe place.'},
      {service:'Ambulance & Medical ER',number:'144',englishSupport:'Language availability varies',notes:'Give the municipality, street and nearest landmark first. Describe what happened, how many people need help and whether they are conscious and breathing. If you are in a hotel, give the room and entrance. Ask someone to meet the ambulance if safe. Stay on the line and follow the dispatcher’s instructions.'},
    ],
    dialing:{internationalDialCode:'+43',fromLocalMobile:'Dial the local short number directly without a country prefix. If a call disconnects, call again and repeat your location first. Save the written address of your accommodation and a nearby landmark on your phone before setting out.',fromLocalLandline:'Check whether a hotel or office phone needs an outside line.',fromInternationalRoaming:'If your roaming phone cannot connect, ask someone nearby to call from a local phone immediately. Give the caller your location and the type of help needed.',voipAndNoSimWarning:'Use the phone dialler. Do not count on a messaging app to reach dispatch.'}
  }
  if(country.id==='montenegro') return {
    countryId:country.id,countryName:country.name,englishStatus:'Language availability varies',
    englishOverview:'If you need several services or cannot identify the right dispatcher, start with 112. Save the direct numbers below for a single emergency. Give your location first.',
    helplines:[
      {service:'General emergency',number:'112',englishSupport:'English supported',notes:'Visitors and residents can call 112 in an emergency, including when several services are needed. Ask for English if needed. For routine travel questions, use your accommodation or tourist information office.'},
      {service:'Police',number:'122',englishSupport:'Language availability varies',notes:'Report immediate danger or a crime. For a missing passport ask for the report reference.'},
      {service:'Fire Brigade',number:'123',englishSupport:'Language availability varies',notes:'Give the address, access point and any known hazards. Call from a safe place.'},
      {service:'Ambulance & Medical ER',number:'124',englishSupport:'Language availability varies',notes:'Give the municipality, street and nearest landmark first. Describe what happened, how many people need help and whether they are conscious and breathing. If you are in a hotel, give the room and entrance. Ask someone to meet the ambulance if safe. Stay on the line and follow the dispatcher’s instructions.'},
    ],
    dialing:{internationalDialCode:'+382',fromLocalMobile:'Dial the local short number directly without a country prefix. If a call disconnects, call again and repeat your location first. Save the written address of your accommodation and a nearby landmark on your phone before setting out.',fromLocalLandline:'Check whether a hotel or office phone needs an outside line.',fromInternationalRoaming:'If your roaming phone cannot connect, ask someone nearby to call from a local phone immediately. Give the caller your location and the type of help needed.',voipAndNoSimWarning:'Use the phone dialler. Do not count on a messaging app to reach dispatch.'}
  }
  // US State Department Paraguay travel advisory and UK FCDO Chile getting help.
  // Keep Paraguay medical and fire references informational until local coverage is confirmed.
  if (country.id === 'paraguay' || country.id === 'chile') {
    const py = country.id === 'paraguay';
    const englishSupport = 'Language availability varies';
    const notes = 'Give your exact location, a landmark and a callback number.';
    const helplines: EmergencyHelplineItem[] = [
      {service:'Police',number:py?'911':'133',notes,englishSupport}
    ];
    if (!py) helplines.push(
      {service:'Ambulance & Medical ER',number:'131',notes,englishSupport},
      {service:'Fire Brigade',number:'132',notes,englishSupport}
    );
    return {
      countryId:country.id, countryName:country.name, englishStatus:englishSupport,
      englishOverview:py
        ? 'Police 911. US consular guidance lists ambulance 141 and fire 132. Confirm local coverage and save the nearest emergency department’s number.'
        : 'Police 133, ambulance 131, fire 132. Give your location and ask for the service you need.',
      helplines,
      dialing:{
        internationalDialCode:py?'+595':'+56',
        fromLocalMobile:'Use the local short number without a country code.',
        fromLocalLandline:'Ask reception if an outside line is required.',
        fromInternationalRoaming:'If the call fails, ask someone with a local phone to call immediately.',
        voipAndNoSimWarning:'Use a local phone dialler. Do not rely on messaging apps.'
      }
    };
  }
  const curated = CURATED_EMERGENCY_NUMBERS[country.id.toLowerCase()];
  const hc = getCountryHealthcareProfile(country);
  const dialCode = DIALING_CODES_BY_REGION_OR_ID[country.id.toLowerCase()] || '+CountryCode';
  const isEurope = country.region.toLowerCase().includes('europe');
  const isAmericas = country.region.toLowerCase().includes('americas') || country.region.toLowerCase().includes('caribbean');

  if (curated) {
    return {
      countryId: country.id,
      countryName: country.name,
      englishStatus: curated.englishStatus,
      englishOverview: curated.englishOverview,
      helplines: [
        {
          service: 'Police',
          number: curated.police,
          englishSupport: curated.englishStatus === '24/7 Direct English Operators' ? 'English Available' : 'Transfer / Local Primary',
          notes: 'For immediate physical danger, burglary, assault, or official theft/lost-passport reports.',
        },
        {
          service: 'Ambulance & Medical ER',
          number: curated.ambulance,
          englishSupport: hc.routineCare.englishSpeakingStaff,
          notes: hc.emergencyServices.emergencyNumberNote,
        },
        {
          service: 'Fire Brigade',
          number: curated.fire,
          englishSupport: curated.englishStatus === '24/7 Direct English Operators' ? 'English Available' : 'Local Dispatch',
          notes: 'Fire rescue, gas leaks, building entrapment, and hazardous incidents.',
        },
        {
          service: 'Tourist Police (English)',
          number: curated.touristLine,
          englishSupport: 'Dedicated English / Multilingual Help',
          notes: curated.touristNote,
        },
        {
          service: 'Women & Crisis Helpline',
          number: curated.womenCrisis,
          englishSupport: 'Confidential Support',
          notes: '24/7 crisis intervention, domestic/gender-based safety, or urgent victim counseling.',
        },
      ],
      dialing: {
        internationalDialCode: curated.code,
        fromLocalMobile: country.id === 'thailand'
          ? 'Dial 191 for police or 1669 for emergency medical help. State your exact address, nearest landmark and callback number.'
          : (() => {
          const p = curated.police.split('/')[0].trim();
          const a = curated.ambulance.split('/')[0].trim();
          const dialStr = p === a ? p : `${p} or ${a}`;
          return `Dial ${dialStr} directly without adding ${curated.code}. On most GSM networks, universal emergency numbers connect even without call balance (keep an active local/roaming eSIM if unlocked).`;
        })(),
        fromLocalLandline: ['thailand','greece','malaysia','colombia','italy','france','ecuador','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id)
          ? 'Ask reception to help place the call. Give the hotel name, street address and room number. Do not assume dispatch can see your location.'
          : `Dial the short emergency code directly with zero trunk or city area prefix. Hotel front-desk landlines automatically transmit your exact street address to municipal dispatch.`,
        fromInternationalRoaming:
          curated.roamingNote ||
          `Some 3-digit domestic short codes (such as ${curated.police.split('/')[0].trim()}) can occasionally fail on foreign roaming SIMs or Wi-Fi calling. Keep a local eSIM/SIM with voice capability or dial full ${curated.code} non-short tourist/Embassy lines if roaming.`,
        voipAndNoSimWarning:
          `CRITICAL: WhatsApp, Skype, FaceTime, and Google Voice CANNOT place calls to short emergency codes (${Array.from(new Set([curated.police.split('/')[0].trim(), '112', '911'])).join('/')}). Always use regular cellular voice or a hotel landline.`,
      },
    };
  }

  // Fallback for countries without curated verified emergency numbers
  const fallbackPolice = isEurope ? '112' : isAmericas ? '911' : 'Check official local source';
  const fallbackAmbulance = hc.emergencyServices.emergencyNumberPrimary || fallbackPolice;
  const fallbackFire = isEurope ? '112' : isAmericas ? '911' : 'Check official local source';
  const highEnglish = country.lifestyle.englishProficiency === 'High';

  return {
    countryId: country.id,
    countryName: country.name,
    englishStatus: highEnglish
      ? '24/7 Direct English Operators'
      : isEurope
      ? 'English Transfer / Dedicated Tourist Line'
      : 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview: highEnglish
      ? `Emergency dispatch in ${country.name} supports fluent English communication across major urban hubs.`
      : `${country.language} is the primary dispatch language on local lines. In ${country.capital}, ask hotel reception or say "English please" for interpreter transfer when available.`,
    helplines: [
      {
        service: 'Police',
        number: fallbackPolice,
        englishSupport: highEnglish ? 'English Available' : 'Local Primary (English in Capital Hubs)',
        notes: `Primary law enforcement line in ${country.name}; ask for stamped police report (*denuncia*/case number) if passport is lost.`,
      },
      {
        service: 'Ambulance & Medical ER',
        number: fallbackAmbulance,
        englishSupport: hc.routineCare.englishSpeakingStaff,
        notes: hc.emergencyServices.emergencyNumberNote,
      },
      {
        service: 'Fire Brigade',
        number: fallbackFire,
        englishSupport: highEnglish ? 'English Available' : 'Local Dispatch',
        notes: 'Fire rescue and hazardous incident emergency dispatch.',
      },
      {
        service: 'Tourist Assistance',
        number: isEurope ? '112 (EU Emergency Line)' : 'Check official local source',
        englishSupport: isEurope ? 'Multilingual EU Relay' : 'Check with local embassy or tourism board',
        notes: `Verify whether ${country.name} operates a dedicated tourist police hotline before traveling.`,
      },
    ],
    dialing: {
      internationalDialCode: dialCode,
      fromLocalMobile: (() => {
        const p = fallbackPolice.split('/')[0].trim();
        const a = fallbackAmbulance.split('/')[0].trim();
        const dialStr = p === a ? p : `${p} or ${a}`;
        return `Dial ${dialStr} directly without any country code prefix.`;
      })(),
      fromLocalLandline: `Dial the local short emergency number directly with no area code; landlines pinpoint your municipal address faster.`,
      fromInternationalRoaming: `International roaming SIMs occasionally drop 3-digit domestic codes. Carry a local voice-enabled SIM or save your Embassy's full ${dialCode} phone number for backup.`,
      voipAndNoSimWarning:
        'App-only VoIP services (WhatsApp, Google Voice, FaceTime) cannot dial short emergency codes. Always use cellular voice or a landline.',
    },
  };
}

// =========================================================================
// VERIFIED NATIONALITY -> DESTINATION EMBASSY & CONSULAR EMERGENCY MATRIX
// Only verified official diplomatic mission locations, portal URLs & real
// official emergency/consular contacts are included. Unlisted pairs fall back
// transparently to the official Ministry of Foreign Affairs 24/7 portal.
// =========================================================================

interface CuratedEmbassySeed {
  missionName: string;
  cityAndDistrict: string;
  emergencyPhone: string;
  regularPhone?: string;
  consularEmail: string;
  portalUrl: string;
  additionalConsulates?: string;
}

const CURATED_EMBASSIES: Record<string, Record<string, CuratedEmbassySeed>> = {
  brazil:{
    thailand: {
      missionName: 'Embassy of Brazil in Bangkok',
      cityAndDistrict: 'Bangkok. Check the official mission page for appointments and location.',
      emergencyPhone: 'Local emergencies in Thailand: 191 police, 1669 medical. For consular emergencies consult the mission page.',
      consularEmail: 'Use the consular contact information on the official mission page.',
      portalUrl: 'https://www.gov.br/mre/pt-br/embaixada-bangkok',
    },
    portugal:{missionName:'Consulate-General of Brazil in Lisbon',cityAndDistrict:'Lisbon. Check which consulate serves your address.',
    emergencyPhone:'Confirm the current emergency line on the consular portal',consularEmail:'Use the official consulate contact page',
    portalUrl:'https://www.gov.br/pt-br/servicos/obter-passaporte-brasileiro-no-exterior'}},

  india: {
    thailand: {
      missionName: 'Embassy of India, Bangkok',
      cityAndDistrict: '46, Prasarnmitr, Sukhumvit Soi 23, Watthana, Bangkok 10110',
      emergencyPhone: '+66 61 881 9218 (Indian nationals in distress after hours or on holidays only)',
      regularPhone: '+66 2 258 0300–0306 (Switchboard)',
      consularEmail: 'cons.bangkok@mea.gov.in',
      portalUrl: 'https://embassyofindiabangkok.gov.in',
      additionalConsulates: 'Consulate of India in Chiang Mai (Nimmanhaemin / Chiang Mai Province)',
    },
    'sri-lanka': {
      missionName: 'High Commission of India, Colombo',
      cityAndDistrict: '36–38, Galle Road, Colombo 03, Sri Lanka',
      emergencyPhone: '+94 77 372 7832 / +94 77 122 9026 (After-Hours Emergency & WhatsApp)',
      regularPhone: '+94 11 232 7587 / +94 11 242 1605 / +94 11 242 2788 (24/7 Switchboard)',
      consularEmail: 'cons.colombo@mea.gov.in / cons2.colombo@mea.gov.in',
      portalUrl: 'https://hcicolombo.gov.in',
      additionalConsulates: 'Consulates General in Jaffna (+94 21 222 0504, cons.jaffna@mea.gov.in) & Hambantota (+94 47 222 2500); Assistant High Commission in Kandy (+94 81 222 2652)',
    },
    colombia: {
      missionName: 'Embassy of India, Bogotá',
      cityAndDistrict: 'Calle 116 # 7-15, Int. 2, Oficina 301, Torre Cusezar, Santa Bárbara, Bogotá D.C.',
      emergencyPhone: '+57 314 293 3554 (Indian nationals in emergencies)',
      regularPhone: '+57 601 637 3259 / +57 601 637 3280',
      consularEmail: 'consular.bogota@mea.gov.in',
      portalUrl: 'https://www.eoibogota.gov.in/page/contact-us/',
    },
    ecuador: {
      missionName: 'Embassy of India, Bogotá (Concurrently Accredited to Ecuador)',
      cityAndDistrict: 'Calle 116 # 7-15, Int. 2, Oficina 301, Santa Bárbara, Bogotá D.C., Colombia (Quito covered remotely)',
      emergencyPhone: '+57 315 665 9184 / +57 314 293 3554 (24/7 Accredited Emergency Mobile)',
      regularPhone: '+57 601 637 3259 / +57 601 637 3280',
      consularEmail: 'consular.bogota@mea.gov.in / pcc.bogota@mea.gov.in',
      portalUrl: 'https://www.eoibogota.gov.in',
    },
    portugal: {
      missionName: 'Embassy of India, Lisbon',
      cityAndDistrict: 'Rua Pero da Covilhã 16, Restelo, 1400-297 Lisbon',
      emergencyPhone: '+351 911 991 939 (MEA emergency contact)',
      regularPhone: '+351 213 041 104 or +351 213 041 092',
      consularEmail: 'cons.lisbon@mea.gov.in',
      portalUrl: 'https://www.mea.gov.in/indian-mission?178/Portugal',
    },
    spain: {
      missionName: 'Embassy of India, Madrid',
      cityAndDistrict: 'Avenida de Pío XII, 30–32, 28016 Madrid',
      emergencyPhone: '+34 650 339 008 (Emergency Only — Lost Passport / Distress)',
      regularPhone: '+34 913 098 870',
      consularEmail: 'passport.madrid@mea.gov.in / cons.madrid@mea.gov.in',
      portalUrl: 'https://www.eoimadrid.gov.in',
      additionalConsulates: 'Honorary Consulate General in Barcelona',
    },
    andorra: {
      missionName: 'Embassy of India, Madrid (Concurrently Accredited to Andorra)',
      cityAndDistrict: 'Avenida de Pío XII, 30–32, 28016 Madrid, Spain',
      emergencyPhone: '+34 650 339 008 (24/7 Accredited Emergency Mobile)',
      regularPhone: '+34 913 098 870',
      consularEmail: 'cons.madrid@mea.gov.in / hoc.madrid@mea.gov.in',
      portalUrl: 'https://www.eoimadrid.gov.in',
    },
    'united-arab-emirates': {
      missionName: 'Embassy of India, Abu Dhabi & Consulate General, Dubai',
      cityAndDistrict: 'Plot No. 10, Sector W-59/02, Diplomatic Area, Abu Dhabi / Al Hamriya Diplomatic Enclave, Bur Dubai',
      emergencyPhone: '800-46342 (24/7 UAE Toll-Free PBSK) / +971 50 899 5583 (Abu Dhabi 24/7 Emergency)',
      regularPhone: '+971 54 309 0571 (24/7 WhatsApp Helpline) / +971 2 449 2700',
      consularEmail: 'ca.abudhabi@mea.gov.in / ec.dubai@mea.gov.in / passport.dubai@mea.gov.in',
      portalUrl: 'https://www.indembassyuae.gov.in',
      additionalConsulates: 'Consulate General of India, Dubai (https://www.cgidubai.gov.in — Detention: +971 50 943 3111, Women: +971 50 455 9594)',
    },
    singapore: {
      missionName: 'High Commission of India, Singapore',
      cityAndDistrict: '31 Grange Road, Orchard Area, Singapore 239702',
      emergencyPhone: '+65 9172 9803 (Emergency / WhatsApp Consular Support)',
      regularPhone: '+65 6238 2537 / +65 6238 2518',
      consularEmail: 'cons.singapore@mea.gov.in / passport.singapore@mea.gov.in',
      portalUrl: 'https://hcisingapore.gov.in',
    },
    malaysia: {
      missionName: 'High Commission of India, Kuala Lumpur',
      cityAndDistrict: 'Level 1, Wisma HRIH Lotus, No. 442, Jalan Pahang, Setapak, 53000 Kuala Lumpur',
      emergencyPhone: '+60 12 203 6900 (After-Hours Urgent Consular Line)',
      regularPhone: '+60 3 4024 0990',
      consularEmail: 'cons.kl@mea.gov.in / hoc.kl@mea.gov.in',
      portalUrl: 'https://www.hcikl.gov.in',
    },
    vietnam: {
      missionName: 'Embassy of India, Hanoi & Consulate General, Ho Chi Minh City',
      cityAndDistrict: '58–60 Tran Hung Dao, Hoan Kiem, Hanoi / 214 Vo Thi Sau, District 3, HCMC',
      emergencyPhone: '+84 913 089 165 (Hanoi Emergency/WhatsApp) / +84 917 180 776 (HCMC Emergency)',
      regularPhone: '+84 24 3824 4989 (Hanoi) / +84 28 3744 2400 (HCMC)',
      consularEmail: 'cons.hanoi@mea.gov.in / cons.hcmc@mea.gov.in',
      portalUrl: 'https://www.indembassyhanoi.gov.in',
    },
    philippines: {
      missionName: 'Embassy of India, Manila (Consular Wing in BGC Taguig)',
      cityAndDistrict: 'Chancery: 2190 Paraiso St, Dasmariñas Village, Makati / Consular Wing: Unit 2702, One World Place, 32nd St, BGC, Taguig 1634',
      emergencyPhone: '+63 917 108 6301 / +63 947 783 6524 (Distress Emergency Mobile)',
      regularPhone: '+63 2 8784 6342 / +63 2 8563 4592',
      consularEmail: 'cons.manila@mea.gov.in / sscons.manila@mea.gov.in',
      portalUrl: 'https://www.eoimanila.gov.in',
    },
    cambodia: {
      missionName: 'Embassy of India, Phnom Penh',
      cityAndDistrict: 'No. 50, Street No. 214, Samdech Pan Ave, Daun Penh, Phnom Penh',
      emergencyPhone: '+855 92 881 676 (24/7 Emergency Mobile)',
      regularPhone: '+855 23 210 912 / +855 23 210 913',
      consularEmail: 'cons.phnompenh@mea.gov.in',
      portalUrl: 'https://www.embindpp.gov.in',
    },
    laos: {
      missionName: 'Embassy of India, Vientiane',
      cityAndDistrict: 'No. 704, Unit 29, Ban Saphanthong Neua, Sisattanak District, Vientiane',
      emergencyPhone: '+856 20 5553 6568 (After-Hours Emergency Mobile)',
      consularEmail: 'cons.vientianne@mea.gov.in',
      portalUrl: 'https://www.indianembassylaos.gov.in',
    },
    indonesia: {
      missionName: 'Embassy of India, Jakarta & Consulate General, Bali',
      cityAndDistrict: 'Gama Tower, Jl. HR Rasuna Said Kav. C22, South Jakarta 12940 / Jl. Raya Puputan No. 163, Renon, Denpasar, Bali',
      emergencyPhone: '+62 816 774 883 (Jakarta Emergency) / +62 811 399 0996 (Bali Emergency)',
      regularPhone: '+62 21 525 6094 (Jakarta) / +62 361 259 502 (Bali)',
      consularEmail: 'cons.jakarta@mea.gov.in / cons.bali@mea.gov.in',
      portalUrl: 'https://www.indianembassyjakarta.gov.in',
      additionalConsulates: 'Consulate General of India, Denpasar, Bali (https://www.cgibali.gov.in — Emergency: +62 813 5384 6936)',
    },
    japan: {
      missionName: 'Embassy of India, Tokyo',
      cityAndDistrict: '2-2-11 Kudan-Minami, Chiyoda-ku, Tokyo 102-0074',
      emergencyPhone: '+81 80 3301 5242 (Emergency Crisis Helpline)',
      regularPhone: '+81 80 7109 4857 (Consular Working Hours) / +81 3 3262 2391',
      consularEmail: 'cons.tokyo@mea.gov.in',
      portalUrl: 'https://www.indembassy-tokyo.gov.in',
      additionalConsulates: 'Consulate General of India, Osaka-Kobe (+81 6 6261 7299)',
    },
    'south-korea': {
      missionName: 'Embassy of India, Seoul',
      cityAndDistrict: '101–102, Dokseodang-ro, Hannam-dong, Yongsan-gu, Seoul 04419',
      emergencyPhone: '+82 10 9356 4188 (After-Hours Emergency Distress Mobile)',
      regularPhone: '+82 2 792 4257 / +82 2 798 4257',
      consularEmail: 'cons.seoul@mea.gov.in / cons1.seoul@mea.gov.in',
      portalUrl: 'https://www.indembassyseoul.gov.in',
    },
    taiwan: {
      missionName: 'India Taipei Association (Taipei)',
      cityAndDistrict: 'Suite 1708, 17F, No. 333, Sec. 1, Keelung Road, Xinyi District, Taipei 110208',
      emergencyPhone: '+886 963 572 079 (24/7 Emergency — Loss of Passport / Distress)',
      regularPhone: '+886 2 2757 6112',
      consularEmail: 'cons.ita@mea.gov.in / secycons1.ita@mea.gov.in',
      portalUrl: 'https://www.india.org.tw',
    },
    nepal: {
      missionName: 'Embassy of India, Kathmandu',
      cityAndDistrict: '336 Kapurdhara Marg, Lainchaur, P.O. Box 292, Kathmandu 44600',
      emergencyPhone: '+977 98511 07021 / +977 98511 07022 (24/7 Emergency & WhatsApp)',
      regularPhone: '+977 1 441 1751',
      consularEmail: 'cons.kathmandu@mea.gov.in / hoc.kathmandu@mea.gov.in',
      portalUrl: 'https://www.indembkathmandu.gov.in',
      additionalConsulates: 'Consulate General of India, Birgunj',
    },
    'united-kingdom': {
      missionName: 'High Commission of India, London',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      regularPhone: '+44 20 7836 9147 (Public Response Unit)',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
      additionalConsulates: 'Consulates General in Birmingham & Edinburgh',
    },
    ireland: {
      missionName: 'Embassy of India, Dublin',
      cityAndDistrict: '69 Merrion Road, Ballsbridge, Dublin 4',
      emergencyPhone: '+353 89 942 3734 (24/7 Emergency Mobile)',
      consularEmail: 'cons.dublin@mea.gov.in / sscons.dublin@mea.gov.in',
      portalUrl: 'https://www.indianembassydublin.gov.in',
    },
    'united-states': {
      missionName: 'Embassy of India, Washington D.C.',
      cityAndDistrict: '2107 Massachusetts Ave NW, Washington, DC 20008',
      emergencyPhone: '+1 202 550 9931 (Emergency Distress & WhatsApp)',
      regularPhone: '+1 202 939 7000 (Main Switchboard)',
      consularEmail: 'cons6.washington@mea.gov.in / cons1.washington@mea.gov.in / hoc.washington@mea.gov.in',
      portalUrl: 'https://www.indianembassyusa.gov.in',
      additionalConsulates: 'Consulates General in New York (https://www.indiainnewyork.gov.in, +1 917 815 7066), San Francisco, Chicago, Houston, Atlanta & Seattle',
    },
    bermuda: {
      missionName: 'Embassy of India, Washington D.C. (Accredited to Bermuda)',
      cityAndDistrict: '2107 Massachusetts Ave NW, Washington, DC 20008, USA (Regional coordination also via CGI New York)',
      emergencyPhone: '+1 202 550 9931 (Emergency Mobile) / +1 202 939 7000',
      consularEmail: 'hoc.washington@mea.gov.in / cons6.washington@mea.gov.in',
      portalUrl: 'https://www.indianembassyusa.gov.in',
    },
    canada: {
      missionName: 'High Commission of India, Ottawa',
      cityAndDistrict: '10 Springfield Road, Ottawa, ON K1M 1C9',
      emergencyPhone: '+1 613 899 4622 (24/7 Emergency Distress Helpline)',
      consularEmail: 'cons.ottawa@mea.gov.in / oci.ottawa@mea.gov.in',
      portalUrl: 'https://www.hciottawa.gov.in',
      additionalConsulates: 'Consulates General in Toronto & Vancouver',
    },
    australia: {
      missionName: 'High Commission of India, Canberra',
      cityAndDistrict: '15 Tench Street, Kingston, ACT 2604',
      emergencyPhone: '+61 432 585 493 (24/7 Emergency Mobile — SMS/Voicemail First)',
      consularEmail: 'cons.canberra@mea.gov.in / ppt.canberra@mea.gov.in',
      portalUrl: 'https://www.hcicanberra.gov.in',
      additionalConsulates: 'Consulates General in Sydney, Melbourne, Perth & Brisbane',
    },
    'new-zealand': {
      missionName: 'High Commission of India, Wellington',
      cityAndDistrict: '72 Pipitea Street, Thorndon, Wellington 6011',
      emergencyPhone: '+64 21 539 817 (24/7 Emergency Mobile — Send SMS Summary First)',
      consularEmail: 'passport.wellington@mea.gov.in / cons.wellington@mea.gov.in',
      portalUrl: 'https://www.hciwellington.gov.in',
    },
    fiji: {
      missionName: 'High Commission of India, Suva',
      cityAndDistrict: 'LICI Building, Levels 5 & 7, Butt Street, Suva',
      emergencyPhone: '+679 992 1474 (Consular Emergency Mobile)',
      consularEmail: 'cons.suva@mea.gov.in',
      portalUrl: 'https://www.indiainfiji.gov.in',
    },
    mauritius: {
      missionName: 'High Commission of India, Port Louis',
      cityAndDistrict: 'Plot No. 65-C, Ebène Cybercity, Mauritius',
      emergencyPhone: '+230 5251 0582 (Consular Attaché Duty) / +230 460 6600',
      consularEmail: 'cc.portlouis@mea.gov.in / hoc.portlouis@mea.gov.in',
      portalUrl: 'https://www.hcimauritius.gov.in',
    },
    seychelles: {
      missionName: 'High Commission of India, Victoria (Mahé)',
      cityAndDistrict: '3rd Floor, Maison Esplanade, Francis Rachel St, Victoria, Mahé',
      emergencyPhone: '+248 281 5777 (Emergency Consular Mobile)',
      consularEmail: 'cons.mahe@mea.gov.in',
      portalUrl: 'https://www.hciseychelles.gov.in',
    },
    morocco: {
      missionName: 'Embassy of India, Rabat',
      cityAndDistrict: '#88, Rue Ouled Tidrarine, Souissi, Rabat',
      emergencyPhone: '+212 667 453 380 (After-Hours Distress Line)',
      regularPhone: '+212 537 635 801 / +212 537 635 802',
      consularEmail: 'cons.rabat@mea.gov.in',
      portalUrl: 'https://www.indianembassyrabat.gov.in',
    },
    'south-africa': {
      missionName: 'High Commission of India, Pretoria',
      cityAndDistrict: '852 Francis Baard Street, Arcadia 0083, Pretoria',
      emergencyPhone: '+27 82 867 6851 / +27 72 750 9167 (Emergency Consular Line)',
      regularPhone: '+27 12 342 5392–5395',
      consularEmail: 'cons.pretoria@mea.gov.in / sscons.pretoria@mea.gov.in',
      portalUrl: 'https://www.hcipretoria.gov.in',
      additionalConsulates: 'Consulates General in Johannesburg, Durban & Cape Town',
    },
    germany: {
      missionName: 'Embassy of India, Berlin',
      cityAndDistrict: 'Tiergartenstraße 17, 10785 Berlin',
      emergencyPhone: '+49 151 7212 0983 (After-Hours Emergency — Lost Passport / Distress)',
      consularEmail: 'cons.berlin@mea.gov.in',
      portalUrl: 'https://indianembassyberlin.gov.in',
      additionalConsulates: 'Consulates General in Frankfurt, Munich & Hamburg',
    },
    france: {
      missionName: 'Embassy of India, Paris',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      regularPhone: '+33 1 40 50 70 70',
      consularEmail: 'passport.paris@mea.gov.in / cons.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    italy: {
      missionName: 'Embassy of India, Rome',
      cityAndDistrict: 'Via XX Settembre 5, 00187 Rome',
      emergencyPhone: '+39 331 614 2085 (24/7 Emergency Mobile)',
      consularEmail: 'cons.rome@mea.gov.in',
      portalUrl: 'https://www.indianembassyrome.gov.in',
      additionalConsulates: 'Consulate General of India, Milan',
    },
    greece: {
      missionName: 'Embassy of India, Athens',
      cityAndDistrict: 'No. 3, Kleanthous Street, 10674 Athens',
      emergencyPhone: '+30 694 355 6770 (24/7 Emergency Call Service)',
      consularEmail: 'cons.athens@mea.gov.in / passport.athens@mea.gov.in',
      portalUrl: 'https://www.indiaingreece.gov.in',
    },
    cyprus: {
      missionName: 'High Commission of India, Nicosia',
      cityAndDistrict: 'No. 3, Indira Gandhi Street, Montparnasse Hill, Engomi 2413, Nicosia',
      emergencyPhone: '+357 99 613 791 (Emergency Mobile & WhatsApp)',
      consularEmail: 'cons.nicosia@mea.gov.in',
      portalUrl: 'https://www.hcinicosia.gov.in',
    },
    malta: {
      missionName: 'High Commission of India, Valletta',
      cityAndDistrict: 'No. 29, Triq Galanton Vassallo, Santa Venera SVR 1901, Malta',
      emergencyPhone: '+356 7980 7520 (24/7 Emergency Helpline & WhatsApp)',
      consularEmail: 'cons.valletta@mea.gov.in / sscons.valletta@mea.gov.in',
      portalUrl: 'https://hcimalta.gov.in',
    },
    austria: {
      missionName: 'Embassy of India, Vienna',
      cityAndDistrict: 'Kärntner Ring 2, 1010 Vienna',
      emergencyPhone: '+43 676 8943 748801 (After-Hours Mobile) / +43 1 505 8666',
      consularEmail: 'cons1.vienna@mea.gov.in / passport.vienna@mea.gov.in',
      portalUrl: 'https://eoivienna.gov.in',
    },
    montenegro: {
      missionName: 'Embassy of India, Vienna (Concurrently Accredited to Montenegro)',
      cityAndDistrict: 'Kärntner Ring 2, 1010 Vienna, Austria (Podgorica covered remotely)',
      emergencyPhone: '+43 676 8943 748801 / +43 1 505 8666',
      consularEmail: 'cons1.vienna@mea.gov.in / emb.vienna@mea.gov.in',
      portalUrl: 'https://eoivienna.gov.in',
    },
    switzerland: {
      missionName: 'Embassy of India, Berne',
      cityAndDistrict: 'Kirchenfeldstrasse 28, CH-3005 Berne',
      emergencyPhone: '+41 76 699 6224 (After-Hours Emergency Mobile)',
      consularEmail: 'passport.berne@mea.gov.in / cons.berne@mea.gov.in',
      portalUrl: 'https://www.indembassybern.gov.in',
      additionalConsulates: 'Consulate General of India, Geneva',
    },
    netherlands: {
      missionName: 'Embassy of India, The Hague',
      cityAndDistrict: 'Buitenrustweg 2, 2517 KD / Oranjestraat 12, 2514 JB The Hague',
      emergencyPhone: '+31 6 4374 3800 (After-Hours Emergency Only)',
      regularPhone: '+31 970 1022 3495',
      consularEmail: 'cons.thehague@mea.gov.in / attcons.thehague@mea.gov.in',
      portalUrl: 'https://www.indianembassynetherlands.gov.in',
    },
    croatia: {
      missionName: 'Embassy of India, Zagreb',
      cityAndDistrict: 'Bijenik 152b, 10000 Zagreb',
      emergencyPhone: '+385 99 545 9062 / +385 1 487 3240',
      consularEmail: 'cons.zagreb@mea.gov.in',
      portalUrl: 'https://www.indianembassyzagreb.gov.in',
    },
    slovenia: {
      missionName: 'Embassy of India, Ljubljana',
      cityAndDistrict: 'Železna cesta 16, 1000 Ljubljana',
      emergencyPhone: '+386 30 650 551 / +386 30 313 103',
      consularEmail: 'cons.ljubljana@mea.gov.in',
      portalUrl: 'https://www.eoiljubljana.gov.in',
    },
    albania: {
      missionName: 'Embassy of India, Tirana',
      cityAndDistrict: 'Building No. 14, Memo Bejko Street, Unit No. 2, Tirana 1010',
      emergencyPhone: '+355 68 605 4787 (24/7 Emergency Helpline)',
      consularEmail: 'cons.tirana@mea.gov.in',
      portalUrl: 'https://indembtirana.gov.in',
    },
    bulgaria: {
      missionName: 'Embassy of India, Sofia',
      cityAndDistrict: '4 Alfred Nobel Street, Geo Milev, 1113 Sofia',
      emergencyPhone: '+359 87 688 6165 (After-Hours Emergency Line)',
      consularEmail: 'cons.sofia@mea.gov.in / cons1.sofia@mea.gov.in',
      portalUrl: 'https://www.indembsofia.gov.in',
    },
    hungary: {
      missionName: 'Embassy of India, Budapest',
      cityAndDistrict: 'Búzavirág utca 14, H-1025 Budapest',
      emergencyPhone: '+36 30 515 4192 (After-Hours Emergency Line)',
      consularEmail: 'cons.budapest@mea.gov.in',
      portalUrl: 'https://www.eoibudapest.gov.in',
    },
    'czech-republic': {
      missionName: 'Embassy of India, Prague',
      cityAndDistrict: 'Milady Horákové 60/93, 170 00 Praha 7 (Holešovice)',
      emergencyPhone: '+420 702 125 338 (After-Hours Emergency — Lost Passport / Distress)',
      consularEmail: 'cons1.prague@mea.gov.in',
      portalUrl: 'https://www.eoiprague.gov.in',
    },
    romania: {
      missionName: 'Embassy of India, Bucharest',
      cityAndDistrict: '86 Strada Grigore Alexandrescu, Sector 1, Bucharest 010627',
      emergencyPhone: '+40 731 347 727 (24/7 Emergency Helpline)',
      consularEmail: 'cons1.bucharest@mea.gov.in',
      portalUrl: 'https://www.eoibucharest.gov.in',
    },
    poland: {
      missionName: 'Embassy of India, Warsaw',
      cityAndDistrict: '2 Myśliwiecka Street, 00-459 Warsaw',
      emergencyPhone: '+48 606 700 105 (Distress Emergency Mobile)',
      consularEmail: 'cons.warsaw@mea.gov.in / ppt.warsaw@mea.gov.in',
      portalUrl: 'https://www.indianembassywarsaw.gov.in',
    },
    estonia: {
      missionName: 'Embassy of India, Tallinn',
      cityAndDistrict: '5th Floor, 5 Tornimäe Street, Tallinn 10145',
      emergencyPhone: '+372 5631 3997 (Emergency Consular Mobile)',
      consularEmail: 'cons.tallinn@mea.gov.in',
      portalUrl: 'https://www.indembassytallinn.gov.in',
    },
    serbia: {
      missionName: 'Embassy of India, Belgrade',
      cityAndDistrict: '41 Bulevar Kneza Aleksandra Karađorđevića, 11040 Belgrade',
      emergencyPhone: '+381 62 672 038 (24/7 Emergency Helpline)',
      consularEmail: 'cons.belgrade@mea.gov.in',
      portalUrl: 'https://www.eoibelgrade.gov.in',
    },
    slovakia: {
      missionName: 'Embassy of India, Bratislava',
      cityAndDistrict: 'Dunajská 4, 7th Floor, 811 08 Bratislava',
      emergencyPhone: '+421 952 598 819 (Emergency Consular Mobile)',
      consularEmail: 'cons.bratislava@mea.gov.in',
      portalUrl: 'https://www.eoibratislava.gov.in',
    },
    georgia: {
      missionName: 'Embassy of India, Tbilisi',
      cityAndDistrict: '03 Irakli Gamkrelidze Street, Tbilisi 0178',
      emergencyPhone: '+995 591 036 713 (Emergency Consular Helpline)',
      consularEmail: 'cons.tbilisi@mea.gov.in',
      portalUrl: 'https://www.eoitbilisi.gov.in',
    },
    turkey: {
      missionName: 'Embassy of India, Ankara & Consulate General, Istanbul',
      cityAndDistrict: '77 Cinnah Caddesi, Çankaya 06680, Ankara / Cumhuriyet Cad. No. 42, Elmadağ 34367, Istanbul',
      emergencyPhone: '+90 535 490 4071 (Ankara After-Hours Emergency)',
      consularEmail: 'cons2.ankara@mea.gov.in',
      portalUrl: 'https://www.indembassyankara.gov.in',
      additionalConsulates: 'Consulate General of India, Istanbul (https://www.cgiistanbul.gov.in — Antalya/Aegean coast consular jurisdiction falls under Ankara)',
    },
    mexico: {
      missionName: 'Embassy of India, Mexico City',
      cityAndDistrict: 'Musset 325, Polanco, Miguel Hidalgo, 11550 Ciudad de México',
      emergencyPhone: '+52 55 4847 7539 (24/7 Emergency Mobile & WhatsApp)',
      regularPhone: '+52 55 5531 1050 (Switchboard)',
      consularEmail: 'cons.mexico@mea.gov.in',
      portalUrl: 'https://www.indiainmexico.gov.in',
    },
    belize: {
      missionName: 'Embassy of India, Mexico City (Concurrently Accredited to Belize)',
      cityAndDistrict: 'Musset 325, Polanco, 11550 Ciudad de México, Mexico (Belize covered concurrently)',
      emergencyPhone: '+52 55 4847 7539 (24/7 Accredited Emergency Mobile)',
      regularPhone: '+52 55 5531 1050',
      consularEmail: 'cons.mexico@mea.gov.in',
      portalUrl: 'https://www.indiainmexico.gov.in',
    },
    panama: {
      missionName: 'Embassy of India, Panama City',
      cityAndDistrict: '10325 Avenida Federico Boyd, Bella Vista, Panama City',
      emergencyPhone: '+507 6221 3065 / +507 6212 0635 (Emergency Mobile)',
      regularPhone: '+507 264 2416 / +507 264 3043',
      consularEmail: 'cons.panama@mea.gov.in / hoc.panama@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    'costa-rica': {
      missionName: 'Embassy of India, Panama City (Accredited to Costa Rica)',
      cityAndDistrict: '10325 Avenida Federico Boyd, Bella Vista, Panama City (Local Hon. Consulate in San José: 440-1000)',
      emergencyPhone: '+507 6221 3065 / +507 6212 0635 (Embassy Emergency)',
      regularPhone: '+506 2288 2307 (Honorary Consulate San José)',
      consularEmail: 'cons.panama@mea.gov.in / hoc.panama@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    nicaragua: {
      missionName: 'Embassy of India, Panama City (Concurrently Accredited to Nicaragua)',
      cityAndDistrict: '10325 Avenida Federico Boyd, Bella Vista, Panama City, Panama',
      emergencyPhone: '+507 6221 3065 / +507 6212 0635',
      consularEmail: 'cons.panama@mea.gov.in / hoc.panama@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    aruba: {
      missionName: 'Embassy of India, Panama City (Consular Jurisdiction for Dutch Caribbean / Aruba)',
      cityAndDistrict: 'Consular Services: Panama City (Bilateral Kingdom Desk: Embassy of India, The Hague)',
      emergencyPhone: '+507 6221 3065 (Panama Consular Emergency) / +31 6 4374 3800 (The Hague)',
      consularEmail: 'cons.panama@mea.gov.in / cons.thehague@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    curacao: {
      missionName: 'Embassy of India, Panama City (Consular Jurisdiction for Curaçao)',
      cityAndDistrict: 'Consular Services: Panama City (Bilateral Kingdom Desk: Embassy of India, The Hague)',
      emergencyPhone: '+507 6221 3065 (Panama Consular Emergency) / +31 6 4374 3800 (The Hague)',
      consularEmail: 'cons.panama@mea.gov.in / cons.thehague@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    guatemala: {
      missionName: 'Embassy of India, Guatemala City',
      cityAndDistrict: '3 Avenida 17-59, Zona 14, Guatemala City 01014',
      emergencyPhone: '+502 3061 6690 (Indian Nationals Emergency Line)',
      regularPhone: '+502 2247 1666',
      consularEmail: 'cons.guatemala@mea.gov.in',
      portalUrl: 'https://indemguatemala.gov.in',
    },
    'el-salvador': {
      missionName: 'Embassy of India, Guatemala City (Concurrently Accredited to El Salvador)',
      cityAndDistrict: '3 Avenida 17-59, Zona 14, Guatemala City 01014, Guatemala',
      emergencyPhone: '+502 3061 6690 (Accredited Emergency Mobile)',
      regularPhone: '+502 2247 1666',
      consularEmail: 'cons.guatemala@mea.gov.in',
      portalUrl: 'https://indemguatemala.gov.in',
    },
    honduras: {
      missionName: 'Embassy of India, Guatemala City (Concurrently Accredited to Honduras)',
      cityAndDistrict: '3 Avenida 17-59, Zona 14, Guatemala City 01014, Guatemala',
      emergencyPhone: '+502 3061 6690 (Accredited Emergency Mobile)',
      regularPhone: '+502 2247 1666',
      consularEmail: 'cons.guatemala@mea.gov.in',
      portalUrl: 'https://indemguatemala.gov.in',
    },
    'dominican-republic': {
      missionName: 'Embassy of India, Santo Domingo',
      cityAndDistrict: 'Capitán Eugenio de Marchena No. 6, La Esperilla, D.N., Santo Domingo',
      emergencyPhone: '+1 849 205 5761 (24/7 Emergency Cell & WhatsApp)',
      regularPhone: '+1 829 893 4233',
      consularEmail: 'cons.sdomingo@mea.gov.in / hoc.sdomingo@mea.gov.in',
      portalUrl: 'https://eoisantodomingo.gov.in',
    },
    peru: {
      missionName: 'Embassy of India, Lima',
      cityAndDistrict: 'Av. Salaverry 3006, San Isidro, Lima 15076',
      emergencyPhone: '+51 943 510 962 (Emergency Consular Mobile)',
      consularEmail: 'cons.lima@mea.gov.in',
      portalUrl: 'https://eoilima.gov.in',
    },
    chile: {
      missionName: 'Embassy of India, Santiago',
      cityAndDistrict: 'Alcántara 971, Las Condes, Santiago',
      emergencyPhone: '+56 9 3215 4035 (24/7 Emergency Helpline & WhatsApp)',
      consularEmail: 'cons.santiago@mea.gov.in / cons1.santiago@mea.gov.in',
      portalUrl: 'https://www.indianembassysantiago.gov.in',
    },
    brazil: {
      missionName: 'Embassy of India, Brasília',
      cityAndDistrict: 'SES 805, Lote 24, Asa Sul, Brasília – DF 70452-901',
      emergencyPhone: '+55 61 98139 1127 (24/7 Emergency Helpline)',
      consularEmail: 'cons.brasilia@mea.gov.in',
      portalUrl: 'https://www.eoibrasilia.gov.in',
      additionalConsulates: 'Consulate General of India, São Paulo',
    },
    argentina: {
      missionName: 'Embassy of India, Buenos Aires',
      cityAndDistrict: 'Torre Madero, 19th Fl, Av. Eduardo Madero 942, C1106ACW Buenos Aires',
      emergencyPhone: '+54 9 11 6330 5703 (Emergency Mobile)',
      regularPhone: '+54 11 4393 4001',
      consularEmail: 'cons.buenos@mea.gov.in',
      portalUrl: 'https://www.indembarg.gov.in',
    },
    uruguay: {
      missionName: 'Embassy of India, Buenos Aires (Concurrently Accredited to Uruguay)',
      cityAndDistrict: 'Torre Madero, 19th Fl, Av. Eduardo Madero 942, Buenos Aires, Argentina',
      emergencyPhone: '+54 9 11 6330 5703 (Emergency Mobile) / +54 11 4393 4001',
      consularEmail: 'cons.buenos@mea.gov.in / hoc.buenos@mea.gov.in',
      portalUrl: 'https://www.indembarg.gov.in',
    },
    paraguay: {
      missionName: 'Embassy of India, Asunción',
      cityAndDistrict: 'Av. General Bernardino Caballero 249, San Roque, Asunción',
      emergencyPhone: '+595 981 373 282 (24/7 Emergency Contact)',
      consularEmail: 'cons.asuncion@mea.gov.in / hoc.asuncion@mea.gov.in',
      portalUrl: 'https://www.eoiasuncion.gov.in',
    },
    jamaica: {
      missionName: 'High Commission of India, Kingston',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976 (Emergency Mobile)',
      regularPhone: '+1 876 927 3114 / +1 876 927 4270',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    bahamas: {
      missionName: 'High Commission of India, Kingston (Accredited to The Bahamas)',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976',
      regularPhone: '+1 876 927 3114',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    'cayman-islands': {
      missionName: 'High Commission of India, Kingston (Accredited to Cayman Islands)',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976',
      regularPhone: '+1 876 927 3114',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    barbados: {
      missionName: 'Embassy of India, Paramaribo (Accredited to Barbados)',
      cityAndDistrict: 'Dr. Sophie Redmondstraat 239, Paramaribo, Suriname (Local Hon. Consulate in Holetown, Barbados)',
      emergencyPhone: '+597 723 0004 (24/7 Paramaribo Emergency) / +1 246 422 1326 (Hon. Consulate)',
      consularEmail: 'consular.paramaribo@mea.gov.in',
      portalUrl: 'https://indembassysuriname.gov.in',
    },
    'saint-lucia': {
      missionName: 'Embassy of India, Paramaribo (Concurrently Accredited to Saint Lucia)',
      cityAndDistrict: 'Dr. Sophie Redmondstraat 239, P.O. Box 1329, Paramaribo, Suriname',
      emergencyPhone: '+597 723 0004 (24/7 Consular Emergency)',
      regularPhone: '+597 498 344 / +597 531 448',
      consularEmail: 'consular.paramaribo@mea.gov.in',
      portalUrl: 'https://indembassysuriname.gov.in',
    },
    grenada: {
      missionName: 'High Commission of India, Port of Spain (Accredited to Grenada)',
      cityAndDistrict: '#6 Victoria Avenue, Port of Spain, Trinidad & Tobago',
      emergencyPhone: '+1 868 268 3309 (Emergency Consular Mobile)',
      regularPhone: '+1 868 235 7600',
      consularEmail: 'cons.pospain@mea.gov.in / cons2.pospain@mea.gov.in',
      portalUrl: 'https://www.hcipos.gov.in',
    },
    'st-kitts-and-nevis': {
      missionName: 'High Commission of India, Georgetown (Accredited to St. Kitts & Nevis)',
      cityAndDistrict: '307 Church & Peter Rose Streets, Queenstown, Georgetown, Guyana',
      emergencyPhone: '+592 623 0704 (Emergency Mobile & WhatsApp)',
      regularPhone: '+592 226 3996 / +592 226 8965',
      consularEmail: 'cons.georgetown@mea.gov.in',
      portalUrl: 'https://www.hcigeorgetown.gov.in',
    },
    'antigua-and-barbuda': {
      missionName: 'High Commission of India, Georgetown (Accredited to Antigua & Barbuda)',
      cityAndDistrict: '307 Church & Peter Rose Streets, Queenstown, Georgetown, Guyana',
      emergencyPhone: '+592 623 0704 (Emergency Mobile & WhatsApp)',
      regularPhone: '+592 226 3996 / +592 226 8965',
      consularEmail: 'cons.georgetown@mea.gov.in',
      portalUrl: 'https://www.hcigeorgetown.gov.in',
    },
    belgium: {
      missionName: 'Embassy of India, Brussels',
      cityAndDistrict: '217 Chaussée de Vleurgat, 1050 Brussels',
      emergencyPhone: '+32 476 74 85 75 (Passports) / +32 477 77 29 49 (Visa & OCI Emergency)',
      consularEmail: 'cons.brussels@mea.gov.in / cons2.brussels@mea.gov.in',
      portalUrl: 'https://www.indianembassybrussels.gov.in',
    },
    luxembourg: {
      missionName: 'Embassy of India, Brussels (Concurrently Accredited to Luxembourg)',
      cityAndDistrict: '217 Chaussée de Vleurgat, 1050 Brussels, Belgium',
      emergencyPhone: '+32 476 74 85 75 / +32 477 77 29 49',
      consularEmail: 'cons.brussels@mea.gov.in / cons2.brussels@mea.gov.in',
      portalUrl: 'https://www.indianembassybrussels.gov.in',
    },
    monaco: {
      missionName: 'Embassy of India, Paris (Concurrently Accredited to Monaco)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      regularPhone: '+33 1 40 50 70 70',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    'san-marino': {
      missionName: 'Embassy of India, Rome (Concurrently Accredited to San Marino)',
      cityAndDistrict: 'Via XX Settembre 5, 00187 Rome, Italy',
      emergencyPhone: '+39 331 614 2085 (24/7 Emergency Mobile)',
      consularEmail: 'cons.rome@mea.gov.in',
      portalUrl: 'https://www.indianembassyrome.gov.in',
    },
    'vatican-city': {
      missionName: 'Embassy of India, Rome (Accredited Consular Jurisdiction)',
      cityAndDistrict: 'Via XX Settembre 5, 00187 Rome, Italy',
      emergencyPhone: '+39 331 614 2085 (24/7 Emergency Mobile)',
      consularEmail: 'cons.rome@mea.gov.in',
      portalUrl: 'https://www.indianembassyrome.gov.in',
    },
    liechtenstein: {
      missionName: 'Embassy of India, Berne (Concurrently Accredited to Liechtenstein)',
      cityAndDistrict: 'Kirchenfeldstrasse 28, CH-3005 Berne, Switzerland',
      emergencyPhone: '+41 76 699 6224 (After-Hours Emergency Mobile)',
      consularEmail: 'cons.berne@mea.gov.in / passport.berne@mea.gov.in',
      portalUrl: 'https://www.indembassybern.gov.in',
    },
    latvia: {
      missionName: 'Embassy of India, Riga (Baltic Mission Desk)',
      cityAndDistrict: 'Riga, Latvia (Regional Baltic Consular Coordination)',
      emergencyPhone: '+371 2914 0073 (24/7 Emergency Consular Line)',
      consularEmail: 'cons.riga@mea.gov.in',
      portalUrl: 'https://www.eoiriga.gov.in',
    },
    lithuania: {
      missionName: 'Embassy of India, Vilnius',
      cityAndDistrict: 'Gedimino pr. 12, Vilnius LT-01103',
      emergencyPhone: '+370 5 264 0364 (Mission Switchboard & Consular Emergency)',
      consularEmail: 'cons.vilnius@mea.gov.in',
      portalUrl: 'https://www.eoivilnius.gov.in',
    },
    'north-macedonia': {
      missionName: 'Embassy of India, Sofia (Concurrently Accredited to North Macedonia)',
      cityAndDistrict: '4 Alfred Nobel Street, Geo Milev, 1113 Sofia, Bulgaria',
      emergencyPhone: '+359 87 688 6165 (After-Hours Emergency Line)',
      consularEmail: 'cons.sofia@mea.gov.in',
      portalUrl: 'https://www.indembsofia.gov.in',
    },
    'bosnia-and-herzegovina': {
      missionName: 'Embassy of India, Budapest (Concurrently Accredited to Bosnia & Herzegovina)',
      cityAndDistrict: 'Búzavirág utca 14, H-1025 Budapest, Hungary',
      emergencyPhone: '+36 30 515 4192 (After-Hours Emergency Line)',
      consularEmail: 'cons.budapest@mea.gov.in',
      portalUrl: 'https://www.eoibudapest.gov.in',
    },
    armenia: {
      missionName: 'Embassy of India, Yerevan',
      cityAndDistrict: '50/2 India Street, Yerevan 0015',
      emergencyPhone: '+374 55 009 118 (24/7 Consular Emergency Mobile)',
      consularEmail: 'cons.yerevan@mea.gov.in',
      portalUrl: 'https://www.eoiyerevan.gov.in',
    },
    finland: {
      missionName: 'Embassy of India, Helsinki',
      cityAndDistrict: 'Kulosaarentie 32, 00570 Helsinki',
      emergencyPhone: '+358 44 757 9259 (Emergency Consular Mobile)',
      regularPhone: '+358 9 2289 9119',
      consularEmail: 'cons.helsinki@mea.gov.in',
      portalUrl: 'https://www.indembhelsinki.gov.in',
    },
    sweden: {
      missionName: 'Embassy of India, Stockholm',
      cityAndDistrict: 'Adolf Fredriks Kyrkogata 13, 111 37 Stockholm',
      emergencyPhone: '+46 73 484 4992 (After-Hours Emergency Mobile)',
      regularPhone: '+46 8 6843 2100',
      consularEmail: 'cons.stockholm@mea.gov.in',
      portalUrl: 'https://www.indembassysweden.gov.in',
    },
    denmark: {
      missionName: 'Embassy of India, Copenhagen',
      cityAndDistrict: 'Vangehusvej 15, 2100 Copenhagen',
      emergencyPhone: '+45 61 59 88 16 (Emergency Consular Helpline)',
      consularEmail: 'cons.copenhagen@mea.gov.in',
      portalUrl: 'https://www.indianembassycopenhagen.gov.in',
    },
    norway: {
      missionName: 'Embassy of India, Oslo',
      cityAndDistrict: 'Niels Juels Gate 30, 0272 Oslo',
      emergencyPhone: '+47 9734 6211 (Emergency Consular Mobile)',
      consularEmail: 'cons.oslo@mea.gov.in',
      portalUrl: 'https://www.indianembassyoslo.gov.in',
    },
    iceland: {
      missionName: 'Embassy of India, Reykjavik',
      cityAndDistrict: 'Túngata 7, 101 Reykjavik',
      emergencyPhone: '+354 768 9955 / +354 534 9955 (Emergency Consular Line)',
      consularEmail: 'cons.reykjavik@mea.gov.in',
      portalUrl: 'https://indianembassyreykjavik.gov.in',
    },
    moldova: {
      missionName: 'Embassy of India, Bucharest (Concurrently Accredited to Moldova)',
      cityAndDistrict: '86 Strada Grigore Alexandrescu, Sector 1, Bucharest, Romania',
      emergencyPhone: '+40 731 347 727 (24/7 Emergency Helpline)',
      regularPhone: '+40 21 539 8070',
      consularEmail: 'cons1.bucharest@mea.gov.in',
      portalUrl: 'https://www.eoibucharest.gov.in',
    },
    kosovo: {
      missionName: 'Embassy of India, Belgrade (Regional Diplomatic Jurisdiction)',
      cityAndDistrict: '41 Bulevar Kneza Aleksandra Karađorđevića, 11040 Belgrade, Serbia',
      emergencyPhone: '+381 62 672 038 (24/7 Emergency Helpline)',
      consularEmail: 'cons.belgrade@mea.gov.in',
      portalUrl: 'https://www.eoibelgrade.gov.in',
    },
    ukraine: {
      missionName: 'Embassy of India, Kyiv',
      cityAndDistrict: '20-B Maksym Berlynskyi Street, Kyiv 01901',
      emergencyPhone: '+380 93 355 9958 (24/7 Consular Emergency Helpline)',
      consularEmail: 'cons.kyiv@mea.gov.in',
      portalUrl: 'https://www.eoiukraine.gov.in',
    },
    belarus: {
      missionName: 'Embassy of India, Minsk',
      cityAndDistrict: '63 Sobinava Street, Minsk 220040',
      emergencyPhone: '+375 29 388 1115 (Emergency Consular Mobile)',
      consularEmail: 'cons.minsk@mea.gov.in',
      portalUrl: 'https://www.eoiminsk.gov.in',
    },
    russia: {
      missionName: 'Embassy of India, Moscow',
      cityAndDistrict: '6–8 Ulitsa Vorontsovo Polye, Moscow',
      emergencyPhone: '+7 495 917 4835 / +7 495 981 0093 (Emergency Consular Line)',
      consularEmail: 'cons.moscow@mea.gov.in',
      portalUrl: 'https://www.indianembassy-moscow.gov.in',
      additionalConsulates: 'Consulates General of India in St. Petersburg & Vladivostok',
    },
    azerbaijan: {
      missionName: 'Embassy of India, Baku',
      cityAndDistrict: '6A Olimpia Street, Narimanov District, Baku AZ1072',
      emergencyPhone: '+994 51 207 1621 (24/7 Consular Emergency Mobile)',
      consularEmail: 'cons.baku@mea.gov.in / passport.baku@mea.gov.in',
      portalUrl: 'https://www.indianembassybaku.gov.in',
    },
    jersey: {
      missionName: 'High Commission of India, London (Channel Islands Jurisdiction)',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA, UK',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      regularPhone: '+44 20 7836 9147',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
    },
    guernsey: {
      missionName: 'High Commission of India, London (Channel Islands Jurisdiction)',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA, UK',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      regularPhone: '+44 20 7836 9147',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
    },
    'isle-of-man': {
      missionName: 'Consulate General of India, Birmingham (under High Commission London)',
      cityAndDistrict: '20 Augusta Street, Jewellery Quarter, Birmingham B18 6JL, UK',
      emergencyPhone: '+44 7768 765 035 (UK Out-of-Hours Consular Emergency)',
      consularEmail: 'cons1.birmingham@mea.gov.in / inf.birmingham@mea.gov.in',
      portalUrl: 'https://www.cgibirmingham.gov.in',
    },
    gibraltar: {
      missionName: 'High Commission of India, London (UK Overseas Territory)',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA, UK',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      regularPhone: '+44 20 7836 9147',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
    },
    'faroe-islands': {
      missionName: 'Embassy of India, Copenhagen (Accredited to Denmark & Faroe Islands)',
      cityAndDistrict: 'Vangehusvej 15, 2100 Copenhagen, Denmark',
      emergencyPhone: '+45 61 59 88 16 (Emergency Consular Helpline)',
      consularEmail: 'cons.copenhagen@mea.gov.in',
      portalUrl: 'https://www.indianembassycopenhagen.gov.in',
    },
    'trinidad-and-tobago': {
      missionName: 'High Commission of India, Port of Spain',
      cityAndDistrict: '#6 Victoria Avenue, Port of Spain',
      emergencyPhone: '+1 868 268 3309 / +1 868 291 3099 (Emergency Consular Mobile)',
      consularEmail: 'cons.pospain@mea.gov.in',
      portalUrl: 'https://www.hcipos.gov.in',
    },
    dominica: {
      missionName: 'High Commission of India, Port of Spain (Concurrently Accredited to Dominica)',
      cityAndDistrict: '#6 Victoria Avenue, Port of Spain, Trinidad & Tobago',
      emergencyPhone: '+1 868 268 3309 / +1 868 291 3099',
      consularEmail: 'cons.pospain@mea.gov.in',
      portalUrl: 'https://www.hcipos.gov.in',
    },
    montserrat: {
      missionName: 'High Commission of India, Port of Spain (Eastern Caribbean Jurisdiction)',
      cityAndDistrict: '#6 Victoria Avenue, Port of Spain, Trinidad & Tobago',
      emergencyPhone: '+1 868 268 3309 / +1 868 291 3099',
      consularEmail: 'cons.pospain@mea.gov.in',
      portalUrl: 'https://www.hcipos.gov.in',
    },
    guyana: {
      missionName: 'High Commission of India, Georgetown',
      cityAndDistrict: '307 Church & Peter Rose Streets, Queenstown, Georgetown',
      emergencyPhone: '+592 623 0704 (Emergency Consular Mobile & WhatsApp)',
      regularPhone: '+592 226 3996 / +592 226 8965',
      consularEmail: 'cons.georgetown@mea.gov.in',
      portalUrl: 'https://www.hcigeorgetown.gov.in',
    },
    suriname: {
      missionName: 'Embassy of India, Paramaribo',
      cityAndDistrict: 'Dr. Sophie Redmondstraat 239, Paramaribo',
      emergencyPhone: '+597 723 0004 (24/7 Consular Emergency)',
      consularEmail: 'consular.paramaribo@mea.gov.in',
      portalUrl: 'https://indembassysuriname.gov.in',
    },
    'saint-vincent-and-the-grenadines': {
      missionName: 'Embassy of India, Paramaribo (Accredited to Saint Vincent & the Grenadines)',
      cityAndDistrict: 'Dr. Sophie Redmondstraat 239, Paramaribo, Suriname',
      emergencyPhone: '+597 723 0004 (24/7 Consular Emergency)',
      consularEmail: 'consular.paramaribo@mea.gov.in',
      portalUrl: 'https://indembassysuriname.gov.in',
    },
    cuba: {
      missionName: 'Embassy of India, Havana',
      cityAndDistrict: 'Calle 21 No. 202, esquina a K, Vedado, Havana',
      emergencyPhone: '+53 5213 1818 (Emergency Consular Mobile)',
      consularEmail: 'cons.havana@mea.gov.in / hoc.havana@mea.gov.in',
      portalUrl: 'https://www.eoihavana.gov.in',
    },
    haiti: {
      missionName: 'Embassy of India, Santo Domingo (Concurrently Accredited to Haiti)',
      cityAndDistrict: 'Capitán Eugenio de Marchena No. 6, La Esperilla, Santo Domingo, DR',
      emergencyPhone: '+1 849 205 5761 (24/7 Emergency Cell & WhatsApp)',
      consularEmail: 'cons.sdomingo@mea.gov.in',
      portalUrl: 'https://eoisantodomingo.gov.in',
    },
    bolivia: {
      missionName: 'Embassy of India, La Paz',
      cityAndDistrict: 'La Paz Consular Mission',
      emergencyPhone: '+591 6429 3491 (Emergency Consular Mobile)',
      consularEmail: 'cons.lapaz@mea.gov.in',
      portalUrl: 'https://www.eoilapaz.gov.in',
    },
    venezuela: {
      missionName: 'Embassy of India, Caracas',
      cityAndDistrict: 'Quinta Tagore, Avenida San Carlos, La Floresta, Caracas 1060',
      emergencyPhone: '+58 412 958 4288 (24/7 Consular Distress Mobile)',
      consularEmail: 'cons.caracas@mea.gov.in',
      portalUrl: 'https://www.eoicaracas.gov.in',
    },
    'turks-and-caicos': {
      missionName: 'High Commission of India, Kingston (Accredited to Turks & Caicos)',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976 (Emergency Mobile)',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    anguilla: {
      missionName: 'High Commission of India, Kingston (Caribbean Jurisdiction)',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976 (Emergency Mobile)',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    'british-virgin-islands': {
      missionName: 'High Commission of India, Kingston (Caribbean Jurisdiction)',
      cityAndDistrict: '5 Earls Court, Acadia, Kingston 8, Jamaica',
      emergencyPhone: '+1 876 279 8976 (Emergency Mobile)',
      consularEmail: 'consoffice.kingston@mea.gov.in / cons.kingston@mea.gov.in',
      portalUrl: 'https://www.hcikingston.gov.in',
    },
    'puerto-rico': {
      missionName: 'Consulate General of India, Atlanta (Puerto Rico Consular Jurisdiction)',
      cityAndDistrict: '5549 Glenridge Drive NE, Atlanta, GA 30342, USA',
      emergencyPhone: '+1 404 910 7919 (Consular Emergency Mobile)',
      consularEmail: 'cons.atlanta@mea.gov.in',
      portalUrl: 'https://www.indiainatlanta.gov.in',
    },
    'us-virgin-islands': {
      missionName: 'Consulate General of India, Atlanta (USVI Consular Jurisdiction)',
      cityAndDistrict: '5549 Glenridge Drive NE, Atlanta, GA 30342, USA',
      emergencyPhone: '+1 404 910 7919 (Consular Emergency Mobile)',
      consularEmail: 'cons.atlanta@mea.gov.in',
      portalUrl: 'https://www.indiainatlanta.gov.in',
    },
    bonaire: {
      missionName: 'Embassy of India, Panama City (Dutch Caribbean Jurisdiction)',
      cityAndDistrict: '10325 Av. Federico Boyd, Panama City (Kingdom Desk: The Hague)',
      emergencyPhone: '+507 6221 3065 (Panama Emergency) / +31 6 4374 3800 (The Hague)',
      consularEmail: 'cons.panama@mea.gov.in / cons.thehague@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    'sint-maarten': {
      missionName: 'Embassy of India, Panama City (Dutch Caribbean Jurisdiction)',
      cityAndDistrict: '10325 Av. Federico Boyd, Panama City (Kingdom Desk: The Hague)',
      emergencyPhone: '+507 6221 3065 (Panama Emergency) / +31 6 4374 3800 (The Hague)',
      consularEmail: 'cons.panama@mea.gov.in / cons.thehague@mea.gov.in',
      portalUrl: 'https://indianembassypanama.gov.in',
    },
    martinique: {
      missionName: 'Embassy of India, Paris (French Overseas Territories Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    guadeloupe: {
      missionName: 'Embassy of India, Paris (French Overseas Territories Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    'french-guiana': {
      missionName: 'Embassy of India, Paris (French Overseas Territories Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    'st-barts': {
      missionName: 'Embassy of India, Paris (French Overseas Collectivities Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    'saint-pierre-and-miquelon': {
      missionName: 'Embassy of India, Paris (French Overseas Collectivities Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    greenland: {
      missionName: 'Embassy of India, Copenhagen (Danish Kingdom Territory Jurisdiction)',
      cityAndDistrict: 'Vangehusvej 15, 2100 Copenhagen, Denmark',
      emergencyPhone: '+45 61 59 88 16 (Emergency Consular Helpline)',
      consularEmail: 'cons.copenhagen@mea.gov.in',
      portalUrl: 'https://www.indianembassycopenhagen.gov.in',
    },
    'falkland-islands': {
      missionName: 'High Commission of India, London (UK Overseas Territory)',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA, UK',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
    },
    'saint-helena': {
      missionName: 'High Commission of India, London (UK Overseas Territory)',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA, UK',
      emergencyPhone: '+44 7768 765 035 (Out-of-Hours Genuine Emergencies)',
      consularEmail: 'inf.london@mea.gov.in / hcoffice.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
    },
    oman: {
      missionName: 'Embassy of India, Muscat',
      cityAndDistrict: 'Jamiat Al-Dowal Al-Arabiya Street, Diplomatic Area, Al Khuwair, Muscat',
      emergencyPhone: '+968 8007 1234 (24/7 Toll-Free) / +968 9828 2270 (WhatsApp) / +968 2469 5981',
      consularEmail: 'cons.muscat@mea.gov.in',
      portalUrl: 'https://www.indemb-oman.gov.in',
    },
    jordan: {
      missionName: 'Embassy of India, Amman',
      cityAndDistrict: 'No. 24, Al-Hidhab Street, Abdoun, Amman 11183',
      emergencyPhone: '+962 77 042 2276 (24/7 Consular Distress Helpline)',
      consularEmail: 'cons.amman@mea.gov.in',
      portalUrl: 'https://indembassy-amman.gov.in',
    },
    bahrain: {
      missionName: 'Embassy of India, Manama',
      cityAndDistrict: 'Building 1090, Road No. 2819, Block 428, Al Seef District, Manama',
      emergencyPhone: '+973 3941 8071 (24/7 Consular Distress Helpline)',
      consularEmail: 'passport.bahrain@mea.gov.in',
      portalUrl: 'https://www.eoibahrain.gov.in',
    },
    qatar: {
      missionName: 'Embassy of India, Doha',
      cityAndDistrict: 'Villa No. 86 & 90, Street No. 941, Al Eithra Street, Zone 63, Onaiza, Doha',
      emergencyPhone: '+974 5564 7502 / +974 5509 7295 (24/7 Consular Distress)',
      consularEmail: 'cons.doha@mea.gov.in',
      portalUrl: 'https://www.indianembassyqatar.gov.in',
    },
    'saudi-arabia': {
      missionName: 'Embassy of India, Riyadh & Consulate General, Jeddah',
      cityAndDistrict: 'B-1, Diplomatic Quarter, P.O. Box 94387, Riyadh 11693',
      emergencyPhone: '800 247 1234 (Toll-Free) / +966 11 488 4697 / +966 54 212 6748 (WhatsApp)',
      consularEmail: 'cw.riyadh@mea.gov.in',
      portalUrl: 'https://www.eoiriyadh.gov.in',
      additionalConsulates: 'Consulate General of India, Jeddah (https://www.cgijeddah.gov.in)',
    },
    kuwait: {
      missionName: 'Embassy of India, Kuwait City',
      cityAndDistrict: 'Diplomatic Enclave, Arabian Gulf Street, Safat 13015, Kuwait City',
      emergencyPhone: '+965 6550 1946 (Emergency Mobile) / +965 2256 2151',
      consularEmail: 'community.kuwait@mea.gov.in',
      portalUrl: 'https://www.indembkwt.gov.in',
    },
    maldives: {
      missionName: 'High Commission of India, Malé',
      cityAndDistrict: 'H. Athireege Aage, Ameeru Ahmed Magu, Henveiru, Malé 20066',
      emergencyPhone: '+960 736 1452 (24/7 Consular Emergency Helpline)',
      consularEmail: 'welfare.male@mea.gov.in',
      portalUrl: 'https://www.hcimale.gov.in',
    },
    bhutan: {
      missionName: 'Embassy of India, Thimphu',
      cityAndDistrict: 'India House Estate, Jungshina, Thimphu 11001',
      emergencyPhone: '+975 1712 8429 / +975 2 322 162',
      consularEmail: 'cons.thimphu@mea.gov.in',
      portalUrl: 'https://www.indembthimphu.gov.in',
    },
    brunei: {
      missionName: 'High Commission of India, Bandar Seri Begawan',
      cityAndDistrict: 'Baitussyifa, Simpang 40-22, Jalan Sungai Akar, BC 3915',
      emergencyPhone: '+673 719 3064 (Consular Emergency Mobile)',
      consularEmail: 'cons.brunei@mea.gov.in',
      portalUrl: 'https://www.hcindiabrunei.gov.in',
    },
    'timor-leste': {
      missionName: 'Embassy of India, Dili',
      cityAndDistrict: 'Dili Diplomatic Mission, Timor-Leste',
      emergencyPhone: '+670 7375 8777 (Consular Emergency Mobile)',
      consularEmail: 'amb.dili@mea.gov.in / amboffice.dili@mea.gov.in',
      portalUrl: 'https://www.indembassydili.gov.in',
    },
    myanmar: {
      missionName: 'Embassy of India, Yangon',
      cityAndDistrict: '545–547, Merchant Street, Kyauktada Township, Yangon',
      emergencyPhone: '+95 9 541 9602 (24/7 Emergency Helpline)',
      consularEmail: 'cons.yangon@mea.gov.in',
      portalUrl: 'https://embassyofindiayangon.gov.in',
      additionalConsulates: 'Consulates General of India in Mandalay & Sittwe',
    },
    china: {
      missionName: 'Embassy of India, Beijing',
      cityAndDistrict: 'No. 1, Liangmaqiao North Street, Chaoyang District, Beijing 100600',
      emergencyPhone: '+86 10 8531 2500 (24/7 Mission Control)',
      consularEmail: 'cons.beijing@mea.gov.in',
      portalUrl: 'https://www.eoibeijing.gov.in',
      additionalConsulates: 'Consulates General of India in Shanghai & Guangzhou',
    },
    'hong-kong': {
      missionName: 'Consulate General of India, Hong Kong & Macau',
      cityAndDistrict: 'Unit D, 16/F United Centre, 95 Queensway, Admiralty, Hong Kong',
      emergencyPhone: '+852 9077 1083 (24/7 Emergency Distress Helpline)',
      consularEmail: 'consular.hongkong@mea.gov.in',
      portalUrl: 'https://www.cgihk.gov.in',
    },
    macau: {
      missionName: 'Consulate General of India, Hong Kong & Macau',
      cityAndDistrict: 'Unit D, 16/F United Centre, 95 Queensway, Admiralty, Hong Kong',
      emergencyPhone: '+852 9077 1083 (24/7 Emergency Distress Helpline)',
      consularEmail: 'consular.hongkong@mea.gov.in',
      portalUrl: 'https://www.cgihk.gov.in',
    },
    kazakhstan: {
      missionName: 'Embassy of India, Astana',
      cityAndDistrict: '6/2, Kabanbay Batyr Avenue, Diplomatic Town, Astana 010000',
      emergencyPhone: '+7 701 220 7606 (24/7 Emergency Mobile)',
      consularEmail: 'cons.astana@mea.gov.in',
      portalUrl: 'https://www.indembastana.gov.in',
    },
    uzbekistan: {
      missionName: 'Embassy of India, Tashkent',
      cityAndDistrict: '15–16 Kara-Bulak (Kuev) Street, Mirzo Ulugbek District, Tashkent',
      emergencyPhone: '+998 93 387 5242 (24/7 Emergency Mobile)',
      consularEmail: 'cons.tashkent@mea.gov.in',
      portalUrl: 'https://www.eoitashkent.gov.in',
    },
    kyrgyzstan: {
      missionName: 'Embassy of India, Bishkek',
      cityAndDistrict: '100-A Mahatma Gandhi Avenue, Bishkek 720010',
      emergencyPhone: '+996 555 710 041 / +996 55 500 5538 (24/7 Emergency)',
      consularEmail: 'cons.bishkek@mea.gov.in',
      portalUrl: 'https://www.indembbishkek.gov.in',
    },
    tajikistan: {
      missionName: 'Embassy of India, Dushanbe',
      cityAndDistrict: '45 Bukhoro Street, Dushanbe 734025',
      emergencyPhone: '+992 93 545 5010 / +992 93 571 0262 (Emergency Mobile)',
      consularEmail: 'cons.dushanbe@mea.gov.in',
      portalUrl: 'https://www.eoidushanbe.gov.in',
    },
    turkmenistan: {
      missionName: 'Embassy of India, Ashgabat',
      cityAndDistrict: '1938 (Y. Mammedov) Street, Building 17A, Ashgabat',
      emergencyPhone: '+993 63 485 437 (Emergency Consular Mobile)',
      consularEmail: 'cons.ashgabat@mea.gov.in',
      portalUrl: 'https://www.eoiashgabat.gov.in',
    },
    mongolia: {
      missionName: 'Embassy of India, Ulaanbaatar',
      cityAndDistrict: 'Zaluuchuud Avenue 10, P.O. Box 691, Ulaanbaatar 14200',
      emergencyPhone: '+976 9461 6020 (Emergency Consular Mobile)',
      consularEmail: 'reception.ulaan@mea.gov.in',
      portalUrl: 'https://eoimongolia.gov.in',
    },
    'christmas-island': {
      missionName: 'High Commission of India, Canberra (Australian External Territory)',
      cityAndDistrict: '15 Tench Street, Kingston, ACT 2604, Australia',
      emergencyPhone: '+61 432 585 493 (24/7 Emergency Mobile — SMS/Voicemail First)',
      consularEmail: 'ppt.canberra@mea.gov.in / cons.canberra@mea.gov.in',
      portalUrl: 'https://www.hcicanberra.gov.in',
    },
    tunisia: {
      missionName: 'Embassy of India, Tunis',
      cityAndDistrict: '4, Rue Didon, Notre-Dame, 1002 Tunis',
      emergencyPhone: '+216 9784 9355 / +216 5656 5841 (Emergency Consular Line)',
      consularEmail: 'cons.tunis@mea.gov.in',
      portalUrl: 'https://www.embassyofindiatunis.gov.in',
    },
    namibia: {
      missionName: 'High Commission of India, Windhoek',
      cityAndDistrict: '97 Nelson Mandela Avenue, Klein Windhoek, Windhoek',
      emergencyPhone: '+264 81 145 5697 (Emergency Consular Mobile)',
      consularEmail: 'cons.windhoek@mea.gov.in',
      portalUrl: 'https://www.hciwindhoek.gov.in',
    },
    'cape-verde': {
      missionName: 'Embassy of India, Praia (Cabo Verde)',
      cityAndDistrict: 'Praia Diplomatic Mission, Cabo Verde',
      emergencyPhone: '+238 957 5056 (Emergency Consular Mobile)',
      consularEmail: 'cons.praia@mea.gov.in',
      portalUrl: 'https://www.eoipraia.gov.in',
    },
    kenya: {
      missionName: 'High Commission of India, Nairobi',
      cityAndDistrict: 'Jeevan Bharati Building, Harambee Avenue, Nairobi',
      emergencyPhone: '+254 734 916 532 (24/7 Emergency Distress Helpline)',
      consularEmail: 'cons.nairobi@mea.gov.in',
      portalUrl: 'https://www.hcinairobi.gov.in',
    },
    tanzania: {
      missionName: 'High Commission of India, Dar es Salaam',
      cityAndDistrict: '82 Kinondoni Road, Dar es Salaam',
      emergencyPhone: '+255 783 344 840 (24/7 Consular Distress Mobile)',
      consularEmail: 'cons.daressalaam@mea.gov.in',
      portalUrl: 'https://www.hcindiatz.gov.in',
      additionalConsulates: 'Consulate General of India, Zanzibar',
    },
    botswana: {
      missionName: 'High Commission of India, Gaborone',
      cityAndDistrict: 'Plot 5375, President’s Drive, Gaborone',
      emergencyPhone: '+267 77 050 299 (Emergency Consular Mobile)',
      consularEmail: 'cons.gaborone@mea.gov.in',
      portalUrl: 'https://www.hcigaborone.gov.in',
    },
    rwanda: {
      missionName: 'High Commission of India, Kigali',
      cityAndDistrict: 'KN 27 Street, Kiyovu, Kigali',
      emergencyPhone: '+250 737 310 020 (Emergency Consular Helpline)',
      consularEmail: 'cons.kigali@mea.gov.in',
      portalUrl: 'https://www.hcikigali.gov.in',
    },
    ghana: {
      missionName: 'High Commission of India, Accra',
      cityAndDistrict: 'No. 9, Ridge Road, Roman Ridge, Accra',
      emergencyPhone: '+233 263 009 485 (Emergency Consular Mobile)',
      consularEmail: 'cons.accra@mea.gov.in',
      portalUrl: 'https://www.hciaccra.gov.in',
    },
    senegal: {
      missionName: 'Embassy of India, Dakar',
      cityAndDistrict: '5 Avenue Carde, Dakar',
      emergencyPhone: '+221 77 529 5091 / +221 78 760 4699 (Emergency Mobile)',
      consularEmail: 'cons.dakar@mea.gov.in',
      portalUrl: 'https://www.embassyofindiadakar.gov.in',
    },
    gambia: {
      missionName: 'Embassy of India, Dakar (Concurrently Accredited to The Gambia)',
      cityAndDistrict: '5 Avenue Carde, Dakar, Senegal',
      emergencyPhone: '+221 77 529 5091 / +221 78 760 4699',
      consularEmail: 'cons.dakar@mea.gov.in',
      portalUrl: 'https://www.embassyofindiadakar.gov.in',
    },
    'guinea-bissau': {
      missionName: 'Embassy of India, Dakar (Concurrently Accredited to Guinea-Bissau)',
      cityAndDistrict: '5 Avenue Carde, Dakar, Senegal',
      emergencyPhone: '+221 77 529 5091 / +221 78 760 4699',
      consularEmail: 'cons.dakar@mea.gov.in',
      portalUrl: 'https://www.embassyofindiadakar.gov.in',
    },
    egypt: {
      missionName: 'Embassy of India, Cairo',
      cityAndDistrict: '5 Aziz Abaza Street, Zamalek, Cairo',
      emergencyPhone: '+20 121 129 9905 (24/7 Consular Distress Helpline)',
      consularEmail: 'cons.cairo@mea.gov.in',
      portalUrl: 'https://www.eoicairo.gov.in',
    },
    zambia: {
      missionName: 'High Commission of India, Lusaka',
      cityAndDistrict: 'No. 1, Pandit Nehru Road, Longacres, Lusaka',
      emergencyPhone: '+260 978 777 048 (Emergency Consular Mobile)',
      consularEmail: 'cons.lusaka@mea.gov.in',
      portalUrl: 'https://www.hcizambia.gov.in',
    },
    uganda: {
      missionName: 'High Commission of India, Kampala',
      cityAndDistrict: 'Plot 11, Kyadondo Road, Nakasero, Kampala',
      emergencyPhone: '+256 700 542 440 (24/7 Emergency Consular Mobile)',
      consularEmail: 'cons.kampala@mea.gov.in',
      portalUrl: 'https://hcikampala.gov.in',
    },
    madagascar: {
      missionName: 'Embassy of India, Antananarivo',
      cityAndDistrict: '4 Rue Ratsimilaho, Ambatonakanga, Antananarivo 101',
      emergencyPhone: '+261 33 318 0001 (Emergency Consular Helpline)',
      consularEmail: 'cons.aanarivo@mea.gov.in',
      portalUrl: 'https://www.eoiantananarivo.gov.in',
    },
    comoros: {
      missionName: 'Embassy of India, Antananarivo (Concurrently Accredited to Comoros)',
      cityAndDistrict: '4 Rue Ratsimilaho, Ambatonakanga, Antananarivo 101, Madagascar',
      emergencyPhone: '+261 33 318 0001 (Emergency Consular Helpline)',
      consularEmail: 'cons.aanarivo@mea.gov.in',
      portalUrl: 'https://www.eoiantananarivo.gov.in',
    },
    reunion: {
      missionName: 'Consulate General of India, Saint-Denis (Réunion Island)',
      cityAndDistrict: '266 Rue Maréchal Leclerc, 97400 Saint-Denis, Réunion',
      emergencyPhone: '+262 693 839 839 (24/7 Consular Distress Mobile)',
      consularEmail: 'cons.reunion@mea.gov.in',
      portalUrl: 'https://www.cgireunion.gov.in',
    },
    'cote-divoire': {
      missionName: 'Embassy of India, Abidjan',
      cityAndDistrict: 'Cocody Deux-Plateaux, Vallon, Abidjan',
      emergencyPhone: '+225 05 86 75 75 74 (Emergency Consular Helpline)',
      consularEmail: 'amb.abidjan@mea.gov.in / hoc.abidjan@mea.gov.in',
      portalUrl: 'https://www.eoiabidjan.gov.in',
    },
    benin: {
      missionName: 'High Commission of India, Abuja (Concurrently Accredited to Benin)',
      cityAndDistrict: '364 Cadastral Zone, Central Business District, Abuja, Nigeria',
      emergencyPhone: '+234 902 139 6918 / +234 902 139 6919',
      consularEmail: 'cons.abuja@mea.gov.in',
      portalUrl: 'https://hciabuja.gov.in',
    },
    togo: {
      missionName: 'Embassy of India, Lomé',
      cityAndDistrict: 'Quartier Administratif, Lomé',
      emergencyPhone: '+228 9169 9175 (Emergency Consular Mobile)',
      consularEmail: 'cons.lome@mea.gov.in',
      portalUrl: 'https://www.embassyofindialome.gov.in',
    },
    'sao-tome-and-principe': {
      missionName: 'Embassy of India, São Tomé',
      cityAndDistrict: 'Avenida 12 de Julho, São Tomé',
      emergencyPhone: '+239 222 1184 / +239 222 1189',
      consularEmail: 'cons.saotome@mea.gov.in',
      portalUrl: 'https://www.eoisaotome.gov.in',
    },
    malawi: {
      missionName: 'High Commission of India, Lilongwe',
      cityAndDistrict: 'Area 9, Plot 55, Lilongwe',
      emergencyPhone: '+265 990 109 853 (Emergency Consular Mobile)',
      consularEmail: 'cons.malawi@mea.gov.in',
      portalUrl: 'https://www.hcililongwe.gov.in',
    },
    eswatini: {
      missionName: 'High Commission of India, Mbabane',
      cityAndDistrict: '2nd Floor, Development House, Swazi Plaza, Mbabane',
      emergencyPhone: '+268 7906 8168 (SMS Summary First — Emergency Mobile)',
      consularEmail: 'cons.mbabane@mea.gov.in',
      portalUrl: 'https://www.hcimbabane.gov.in',
    },
    lesotho: {
      missionName: 'High Commission of India, Pretoria (Concurrently Accredited to Lesotho)',
      cityAndDistrict: '852 Francis Baard Street, Arcadia 0083, Pretoria, South Africa',
      emergencyPhone: '+27 72 750 9167 / +27 82 867 6851',
      consularEmail: 'cons.pretoria@mea.gov.in',
      portalUrl: 'https://www.hcipretoria.gov.in',
    },
    algeria: {
      missionName: 'Embassy of India, Algiers',
      cityAndDistrict: '14 Rue Des Abassides, El Biar, Algiers 16030',
      emergencyPhone: '+213 671 999 040 (24/7 Emergency Consular Line)',
      consularEmail: 'cons.algiers@mea.gov.in',
      portalUrl: 'https://www.indianembassyalgiers.gov.in',
    },
    angola: {
      missionName: 'Embassy of India, Luanda',
      cityAndDistrict: 'Rua Ho Chi Minh, No. 32, Bairro Alvalade, Luanda',
      emergencyPhone: '+244 931 192 916 (Emergency Consular Mobile)',
      consularEmail: 'cons.luanda@mea.gov.in',
      portalUrl: 'https://www.indembangola.gov.in',
    },
    gabon: {
      missionName: 'High Commission of India, Libreville',
      cityAndDistrict: 'Quartier Batterie IV, Libreville',
      emergencyPhone: '+241 77 61 41 84 (Emergency Consular Mobile)',
      consularEmail: 'cons.libreville@mea.gov.in',
      portalUrl: 'https://www.hcilibreville.gov.in',
    },
    'republic-of-the-congo': {
      missionName: 'Embassy of India, Brazzaville',
      cityAndDistrict: 'Brazzaville Diplomatic Quarter, Republic of the Congo',
      emergencyPhone: '+242 05 203 3305 (Emergency Consular Line)',
      consularEmail: 'cons.brazzaville@mea.gov.in',
      portalUrl: 'https://www.eoibrazzaville.gov.in',
    },
    cameroon: {
      missionName: 'High Commission of India, Yaoundé',
      cityAndDistrict: 'Bastos Diplomatic Quarter, Yaoundé',
      emergencyPhone: '+237 672 22 92 74 (Emergency Consular Mobile)',
      consularEmail: 'cons.yaounde@mea.gov.in',
      portalUrl: 'https://hciyaounde.gov.in',
    },
    djibouti: {
      missionName: 'Embassy of India, Djibouti',
      cityAndDistrict: 'Plateau du Serpent, Djibouti',
      emergencyPhone: '+253 77 24 18 26 (Emergency Consular Mobile)',
      consularEmail: 'amb.djibouti@mea.gov.in / com.djibouti@mea.gov.in',
      portalUrl: 'https://www.eoidjibouti.gov.in',
    },
    'equatorial-guinea': {
      missionName: 'Embassy of India, Malabo',
      cityAndDistrict: 'Malabo II Diplomatic Zone, Malabo',
      emergencyPhone: '+240 555 469 573 (Emergency Consular Mobile)',
      consularEmail: 'cons.malabo@mea.gov.in',
      portalUrl: 'https://www.eoimalabo.gov.in',
    },
    ethiopia: {
      missionName: 'Embassy of India, Addis Ababa',
      cityAndDistrict: 'Kebena (Arada Sub-City, Woreda 06), Addis Ababa',
      emergencyPhone: '+251 911 506 852 (24/7 Consular Distress Mobile)',
      consularEmail: 'cons.addisababa@mea.gov.in',
      portalUrl: 'https://www.eoiaddisababa.gov.in',
    },
    guinea: {
      missionName: 'Embassy of India, Conakry',
      cityAndDistrict: 'Quartier Camayenne, Commune de Dixinn, Conakry',
      emergencyPhone: '+224 629 00 64 84 (Emergency Consular Mobile)',
      consularEmail: 'hoc.conakry@mea.gov.in',
      portalUrl: 'https://www.eoiconakry.gov.in',
    },
    liberia: {
      missionName: 'Embassy of India, Monrovia',
      cityAndDistrict: 'Tubman Boulevard, Congo Town, Monrovia',
      emergencyPhone: '+231 77 570 3527 (Emergency Consular Mobile)',
      consularEmail: 'cons.monrovia@mea.gov.in',
      portalUrl: 'https://www.indianembassymonrovia.gov.in',
    },
    mauritania: {
      missionName: 'Embassy of India, Nouakchott',
      cityAndDistrict: 'Tevragh-Zeina, Nouakchott',
      emergencyPhone: '+222 47 15 50 76 (Emergency Consular Mobile)',
      consularEmail: 'cons.nouakchott@mea.gov.in',
      portalUrl: 'https://www.eoinouakchott.gov.in',
    },
    'sierra-leone': {
      missionName: 'High Commission of India, Freetown',
      cityAndDistrict: 'Hill Station, Freetown',
      emergencyPhone: '+232 78 777 770 (Emergency Consular Mobile)',
      consularEmail: 'cons.freetown@mea.gov.in',
      portalUrl: 'https://www.hcifreetown.gov.in',
    },
    zimbabwe: {
      missionName: 'Embassy of India, Harare',
      cityAndDistrict: '12 Natal Road, Belgravia, Harare',
      emergencyPhone: '+263 772 821 979 (Emergency Consular Helpline)',
      consularEmail: 'cons.harare@mea.gov.in',
      portalUrl: 'https://www.indemb-harare.gov.in',
    },
    mozambique: {
      missionName: 'High Commission of India, Maputo',
      cityAndDistrict: 'Av. Kenneth Kaunda 167, Sommerschield, Maputo',
      emergencyPhone: '+258 87 008 7401 (Emergency Consular Helpline)',
      consularEmail: 'cons.maputo@mea.gov.in',
      portalUrl: 'https://www.hcimaputo.gov.in',
    },
    tonga: {
      missionName: 'High Commission of India, Suva (Concurrently Accredited to Tonga)',
      cityAndDistrict: 'LICI Building, Levels 5 & 7, Butt Street, Suva, Fiji',
      emergencyPhone: '+679 992 1474 (Consular Emergency Mobile)',
      consularEmail: 'cons.suva@mea.gov.in',
      portalUrl: 'https://www.indiainfiji.gov.in',
    },
    kiribati: {
      missionName: 'High Commission of India, Suva (Concurrently Accredited to Kiribati)',
      cityAndDistrict: 'LICI Building, Levels 5 & 7, Butt Street, Suva, Fiji',
      emergencyPhone: '+679 992 1474 (Consular Emergency Mobile)',
      consularEmail: 'cons.suva@mea.gov.in',
      portalUrl: 'https://www.indiainfiji.gov.in',
    },
    tuvalu: {
      missionName: 'High Commission of India, Suva (Concurrently Accredited to Tuvalu)',
      cityAndDistrict: 'LICI Building, Levels 5 & 7, Butt Street, Suva, Fiji',
      emergencyPhone: '+679 992 1474 (Consular Emergency Mobile)',
      consularEmail: 'cons.suva@mea.gov.in',
      portalUrl: 'https://www.indiainfiji.gov.in',
    },
    vanuatu: {
      missionName: 'High Commission of India, Wellington (Accredited to Vanuatu)',
      cityAndDistrict: '72 Pipitea Street, Thorndon, Wellington 6011, New Zealand',
      emergencyPhone: '+64 21 539 817 (24/7 Emergency Mobile — Send SMS Summary First)',
      consularEmail: 'cons.wellington@mea.gov.in / passport.wellington@mea.gov.in',
      portalUrl: 'https://www.hciwellington.gov.in',
    },
    samoa: {
      missionName: 'High Commission of India, Wellington (Concurrently Accredited to Samoa)',
      cityAndDistrict: '72 Pipitea Street, Thorndon, Wellington 6011, New Zealand',
      emergencyPhone: '+64 21 539 817 (24/7 Emergency Mobile — Send SMS Summary First)',
      consularEmail: 'cons.wellington@mea.gov.in / passport.wellington@mea.gov.in',
      portalUrl: 'https://www.hciwellington.gov.in',
    },
    'cook-islands': {
      missionName: 'High Commission of India, Wellington (Concurrently Accredited to Cook Islands)',
      cityAndDistrict: '72 Pipitea Street, Thorndon, Wellington 6011, New Zealand',
      emergencyPhone: '+64 21 539 817 (24/7 Emergency Mobile — Send SMS Summary First)',
      consularEmail: 'cons.wellington@mea.gov.in / passport.wellington@mea.gov.in',
      portalUrl: 'https://www.hciwellington.gov.in',
    },
    niue: {
      missionName: 'High Commission of India, Wellington (Concurrently Accredited to Niue)',
      cityAndDistrict: '72 Pipitea Street, Thorndon, Wellington 6011, New Zealand',
      emergencyPhone: '+64 21 539 817 (24/7 Emergency Mobile — Send SMS Summary First)',
      consularEmail: 'cons.wellington@mea.gov.in / passport.wellington@mea.gov.in',
      portalUrl: 'https://www.hciwellington.gov.in',
    },
    nauru: {
      missionName: 'High Commission of India, Canberra (Concurrently Accredited to Nauru)',
      cityAndDistrict: '15 Tench Street, Kingston, ACT 2604, Australia',
      emergencyPhone: '+61 432 585 493 (24/7 Emergency Mobile — SMS/Voicemail First)',
      consularEmail: 'ppt.canberra@mea.gov.in / cons.canberra@mea.gov.in',
      portalUrl: 'https://www.hcicanberra.gov.in',
    },
    'norfolk-island': {
      missionName: 'High Commission of India, Canberra (Australian External Territory)',
      cityAndDistrict: '15 Tench Street, Kingston, ACT 2604, Australia',
      emergencyPhone: '+61 432 585 493 (24/7 Emergency Mobile — SMS/Voicemail First)',
      consularEmail: 'ppt.canberra@mea.gov.in / cons.canberra@mea.gov.in',
      portalUrl: 'https://www.hcicanberra.gov.in',
    },
    'solomon-islands': {
      missionName: 'High Commission of India, Port Moresby (Accredited to Solomon Islands)',
      cityAndDistrict: 'Section 7, Lot 30, Lawes Road, Granville, Port Moresby, PNG',
      emergencyPhone: '+675 7749 5332 (Emergency Consular Mobile)',
      consularEmail: 'cons.pmoresby@mea.gov.in',
      portalUrl: 'https://www.hcipom.gov.in',
    },
    palau: {
      missionName: 'Embassy of India, Manila (Concurrently Accredited to Palau)',
      cityAndDistrict: '2190 Paraiso St, Makati / Consular Wing BGC Taguig, Manila, Philippines',
      emergencyPhone: '+63 917 108 6301 / +63 947 783 6524',
      consularEmail: 'cons.manila@mea.gov.in',
      portalUrl: 'https://www.eoimanila.gov.in',
    },
    micronesia: {
      missionName: 'Embassy of India, Manila (Concurrently Accredited to Micronesia)',
      cityAndDistrict: '2190 Paraiso St, Makati / Consular Wing BGC Taguig, Manila, Philippines',
      emergencyPhone: '+63 917 108 6301 / +63 947 783 6524',
      consularEmail: 'cons.manila@mea.gov.in',
      portalUrl: 'https://www.eoimanila.gov.in',
    },
    'marshall-islands': {
      missionName: 'Embassy of India, Tokyo (Concurrently Accredited to Marshall Islands)',
      cityAndDistrict: '2-2-11 Kudan-Minami, Chiyoda-ku, Tokyo 102-0074, Japan',
      emergencyPhone: '+81 80 3301 5242 (Emergency Crisis Helpline)',
      consularEmail: 'cons.tokyo@mea.gov.in',
      portalUrl: 'https://www.indembassy-tokyo.gov.in',
    },
    guam: {
      missionName: 'Consulate General of India, San Francisco (Pacific US Territory Jurisdiction)',
      cityAndDistrict: '540 Arguello Boulevard, San Francisco, CA 94118, USA',
      emergencyPhone: '+1 415 483 6629 / +1 415 939 2286 (Emergency Distress Mobile)',
      consularEmail: 'cons.sf@mea.gov.in',
      portalUrl: 'https://www.cgisf.gov.in',
    },
    'northern-mariana-islands': {
      missionName: 'Consulate General of India, San Francisco (Pacific US Territory Jurisdiction)',
      cityAndDistrict: '540 Arguello Boulevard, San Francisco, CA 94118, USA',
      emergencyPhone: '+1 415 483 6629 / +1 415 939 2286 (Emergency Distress Mobile)',
      consularEmail: 'cons.sf@mea.gov.in',
      portalUrl: 'https://www.cgisf.gov.in',
    },
    'american-samoa': {
      missionName: 'Embassy of India, Washington D.C. & CGI San Francisco (US Territory)',
      cityAndDistrict: '540 Arguello Blvd, San Francisco / 2107 Massachusetts Ave NW, Washington DC',
      emergencyPhone: '+1 415 483 6629 (CGI SF) / +1 202 550 9931 (Washington DC)',
      consularEmail: 'cons.sf@mea.gov.in / cons6.washington@mea.gov.in',
      portalUrl: 'https://www.cgisf.gov.in',
    },
    'french-polynesia': {
      missionName: 'Embassy of India, Paris (French Overseas Collectivities Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    'new-caledonia': {
      missionName: 'Embassy of India, Paris (French Overseas Collectivities Jurisdiction)',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris, France',
      emergencyPhone: '+33 6 48 34 00 63 (After-Hours Distress / Lost Passport)',
      consularEmail: 'cons.paris@mea.gov.in / passport.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
  },

  'united-states': {
    thailand: {
      missionName: 'U.S. Embassy Bangkok (American Citizen Services)',
      cityAndDistrict: '95 Wireless Road (Witthayu), Pathum Wan, Bangkok 10330',
      emergencyPhone: '+66 2 205 4000 (24/7 Duty Officer)',
      consularEmail: 'acsbkk@state.gov',
      portalUrl: 'https://th.usembassy.gov',
      additionalConsulates: 'U.S. Consulate General Chiang Mai (+66 53 107 700, acschn@state.gov)',
    },
    'sri-lanka': {
      missionName: 'U.S. Embassy Colombo',
      cityAndDistrict: '210 Galle Road, Colombo 03, Sri Lanka',
      emergencyPhone: '+94 11 202 8500 (24/7 Duty Officer)',
      consularEmail: 'ColomboACS@state.gov',
      portalUrl: 'https://lk.usembassy.gov',
    },
    colombia: {
      missionName: 'U.S. Embassy Bogotá',
      cityAndDistrict: 'Calle 24 Bis No. 48-50, Bogotá D.C., Colombia',
      emergencyPhone: '+57 601 275 2000 (24/7 Emergency Duty Officer)',
      consularEmail: 'ACSBogota@state.gov',
      portalUrl: 'https://co.usembassy.gov',
    },
    portugal: {
      missionName: 'U.S. Embassy Lisbon (American Citizen Services)',
      cityAndDistrict: 'Avenida das Forças Armadas, 1600-081 Lisbon',
      emergencyPhone: '+351 21 727 3300 (24/7 Duty Officer)',
      consularEmail: 'conslisbon@state.gov',
      portalUrl: 'https://pt.usembassy.gov',
      additionalConsulates: 'U.S. Consulate Ponta Delgada, Azores',
    },
    spain: {
      missionName: 'U.S. Embassy Madrid & Consulate General Barcelona',
      cityAndDistrict: 'Calle de Serrano 75, 28006 Madrid / Paseo Reina Elisenda de Montcada 23, Barcelona',
      emergencyPhone: '+34 91 587 2200 (Madrid 24/7) / +34 93 280 2227 (Barcelona)',
      consularEmail: 'askacs@state.gov / BarcelonaACS@state.gov',
      portalUrl: 'https://es.usembassy.gov',
    },
    italy: {
      missionName: 'U.S. Embassy Rome',
      cityAndDistrict: 'Via Vittorio Veneto 121, 00187 Rome',
      emergencyPhone: '+39 06 46741 (24/7 Switchboard & Duty Officer)',
      consularEmail: 'RomeACS@state.gov',
      portalUrl: 'https://it.usembassy.gov',
      additionalConsulates: 'Consulates General in Milan, Florence & Naples',
    },
    greece: {
      missionName: 'U.S. Embassy Athens',
      cityAndDistrict: '91 Vasilissis Sofias Ave, 10160 Athens',
      emergencyPhone: '+30 210 721 2951 (24/7 Duty Officer)',
      consularEmail: 'AthensAmericanCitizenServices@state.gov',
      portalUrl: 'https://gr.usembassy.gov',
    },
    georgia: {
      missionName: 'U.S. Embassy Tbilisi',
      cityAndDistrict: '29 Georgian-American Friendship Ave, Didi Dighomi, Tbilisi 0131',
      emergencyPhone: '+995 32 227 7000 (24/7 Duty Officer)',
      consularEmail: 'AskConsulTbilisi@state.gov',
      portalUrl: 'https://ge.usembassy.gov',
    },
    mexico: {
      missionName: 'U.S. Embassy Mexico City',
      cityAndDistrict: 'Paseo de la Reforma 305, Cuauhtémoc, 06500 Ciudad de México',
      emergencyPhone: '+52 55 8526 2561 (From Mexico) / +1 844 528 6611 (From US)',
      consularEmail: 'MexicoCityACS@state.gov',
      portalUrl: 'https://mx.usembassy.gov',
      additionalConsulates: 'Consulates in Guadalajara, Mérida, Monterrey, Tijuana, Puerto Vallarta & Los Cabos',
    },
    'costa-rica': {
      missionName: 'U.S. Embassy San José',
      cityAndDistrict: 'Calle 98, Vía 104, Pavas, San José',
      emergencyPhone: '+506 2519 2000 (24/7 Emergency Duty)',
      consularEmail: 'ACSSanJose@state.gov',
      portalUrl: 'https://cr.usembassy.gov',
    },
    panama: {
      missionName: 'U.S. Embassy Panama City',
      cityAndDistrict: 'Building 783, Demetrio Basilio Lakas Ave, Clayton, Panama City',
      emergencyPhone: '+507 317 5000 (24/7 Duty Officer)',
      consularEmail: 'Panama-ACS@state.gov',
      portalUrl: 'https://pa.usembassy.gov',
    },
    japan: {
      missionName: 'U.S. Embassy Tokyo',
      cityAndDistrict: '1-10-5 Akasaka, Minato-ku, Tokyo 107-8420',
      emergencyPhone: '+81 3 3224 5000 (24/7 Emergency Duty)',
      consularEmail: 'TokyoACS@state.gov',
      portalUrl: 'https://jp.usembassy.gov',
      additionalConsulates: 'Consulates in Osaka-Kobe, Fukuoka, Sapporo & Naha',
    },
    'south-korea': {
      missionName: 'U.S. Embassy Seoul',
      cityAndDistrict: '188 Sejong-daero, Jongno-gu, Seoul 03141',
      emergencyPhone: '+82 2 397 4114 (24/7 Duty Officer)',
      consularEmail: 'seoulinfoACS@state.gov',
      portalUrl: 'https://kr.usembassy.gov',
    },
    malaysia: {
      missionName: 'U.S. Embassy Kuala Lumpur',
      cityAndDistrict: '376 Jalan Tun Razak, 50400 Kuala Lumpur',
      emergencyPhone: '+60 3 2168 5000 (24/7 Duty Officer)',
      consularEmail: 'KLACS@state.gov',
      portalUrl: 'https://my.usembassy.gov',
    },
    indonesia: {
      missionName: 'U.S. Embassy Jakarta',
      cityAndDistrict: 'Jl. Medan Merdeka Selatan No. 3–5, Jakarta 10110',
      emergencyPhone: '+62 21 5083 1000 (Press 0 for 24/7 Duty Officer)',
      consularEmail: 'JakartaACS@state.gov',
      portalUrl: 'https://id.usembassy.gov',
      additionalConsulates: 'Consulate General Surabaya & Consular Agency Bali',
    },
    vietnam: {
      missionName: 'U.S. Embassy Hanoi & Consulate General Ho Chi Minh City',
      cityAndDistrict: '7 Lang Ha, Ba Dinh, Hanoi / 4 Le Duan, District 1, HCMC',
      emergencyPhone: '+84 24 3850 5000 (Hanoi) / +84 28 3520 4200 (HCMC)',
      consularEmail: 'acshanoi@state.gov / acshcmc@state.gov',
      portalUrl: 'https://vn.usembassy.gov',
    },
    'united-arab-emirates': {
      missionName: 'U.S. Embassy Abu Dhabi & Consulate General Dubai',
      cityAndDistrict: 'Embassies District, Plot 38, Abu Dhabi / Al Seef St, Bur Dubai',
      emergencyPhone: '+971 2 414 2200 (Abu Dhabi) / +971 4 309 4000 (Dubai)',
      consularEmail: 'ACSAbuDhabi@state.gov / DubaiACS@state.gov',
      portalUrl: 'https://ae.usembassy.gov',
    },
    singapore: {
      missionName: 'U.S. Embassy Singapore',
      cityAndDistrict: '27 Napier Road, Tanglin, Singapore 258508',
      emergencyPhone: '+65 6476 9100 (24/7 Duty Officer)',
      consularEmail: 'singaporeacs@state.gov',
      portalUrl: 'https://sg.usembassy.gov',
    },
    india: {
      missionName: 'U.S. Embassy New Delhi',
      cityAndDistrict: 'Shantipath, Chanakyapuri, New Delhi 110021',
      emergencyPhone: '+91 11 2419 8000 (24/7 Duty Officer)',
      consularEmail: 'acsnd@state.gov',
      portalUrl: 'https://in.usembassy.gov',
      additionalConsulates: 'Consulates General in Mumbai, Hyderabad, Kolkata & Chennai',
    },
  },

  'united-kingdom': {
    thailand: {
      missionName: 'British Embassy Bangkok',
      cityAndDistrict: 'AIA Sathorn Tower, 11/1 South Sathorn Road, Bangkok 10120',
      emergencyPhone: '+66 2 305 8333 / +44 20 7008 5000 (24/7 FCDO Consular Help)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/thailand/british-embassy-bangkok',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-bangkok',
    },
    'sri-lanka': {
      missionName: 'British High Commission Colombo',
      cityAndDistrict: '389 Bauddhaloka Mawatha, Colombo 07, Sri Lanka',
      emergencyPhone: '+94 11 539 0639 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/sri-lanka/british-high-commission-colombo',
      portalUrl: 'https://www.gov.uk/world/organisations/british-high-commission-colombo',
    },
    colombia: {
      missionName: 'British Embassy Bogotá',
      cityAndDistrict: 'Carrera 9 No. 76-49, Edificio ING Barings, Piso 9, Bogotá',
      emergencyPhone: '+57 601 326 8300 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/colombia/british-embassy-bogota',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-bogota',
    },
    portugal: {
      missionName: 'British Embassy Lisbon & Vice-Consulate Portimão',
      cityAndDistrict: 'Rua de São Bernardo 33, 1249-082 Lisbon',
      emergencyPhone: '+351 21 392 4000 (24/7 Consular Help)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/portugal/british-embassy-lisbon',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-lisbon',
    },
    spain: {
      missionName: 'British Embassy Madrid & Consulates (Barcelona / Málaga / Alicante)',
      cityAndDistrict: 'Torre Emperador Castellana, Paseo de la Castellana 259D, 28046 Madrid',
      emergencyPhone: '+34 917 146 300 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/spain/british-embassy-madrid',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-madrid',
    },
    japan: {
      missionName: 'British Embassy Tokyo',
      cityAndDistrict: 'No. 1 Ichiban-cho, Chiyoda-ku, Tokyo 102-8381',
      emergencyPhone: '+81 3 5211 1100 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/japan/british-embassy-tokyo',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-tokyo',
    },
    vietnam: {
      missionName: 'British Embassy Hanoi & Consulate General Ho Chi Minh City',
      cityAndDistrict: 'Central Building, 31 Hai Ba Trung, Hanoi',
      emergencyPhone: '+84 24 3936 0500 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/vietnam/british-embassy-hanoi',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-hanoi',
    },
    mexico: {
      missionName: 'British Embassy Mexico City',
      cityAndDistrict: 'Paseo de la Reforma 350, Piso 20, Juárez, Ciudad de México',
      emergencyPhone: '+52 55 1670 3200 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/mexico/british-embassy-mexico-city',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-mexico-city',
    },
    'costa-rica': {
      missionName: 'British Embassy San José',
      cityAndDistrict: 'Centro Colón, Paseo Colón, San José',
      emergencyPhone: '+506 2258 2025 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/costa-rica/british-embassy-san-jose',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-san-jose',
    },
    panama: {
      missionName: 'British Embassy Panama City',
      cityAndDistrict: 'Torre de las Américas, Torre A, Piso 7, Punta Pacífica, Panama City',
      emergencyPhone: '+507 297 6550 / +44 20 7008 5000 (24/7 FCDO Support)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/panama/british-embassy-panama-city',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-panama-city',
    },
    'united-arab-emirates': {
      missionName: 'British Embassy Abu Dhabi & British Embassy Dubai',
      cityAndDistrict: 'Al Khaleej Al Arabi St (Abu Dhabi) / Al Seef Road, Bur Dubai (Dubai)',
      emergencyPhone: '+971 4 309 4444 (Dubai 24/7) / +971 2 610 1100 (Abu Dhabi)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/united-arab-emirates/british-embassy-dubai',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-dubai',
    },
    singapore: {
      missionName: 'British High Commission Singapore',
      cityAndDistrict: '100 Tanglin Road, Singapore 247919',
      emergencyPhone: '+65 6424 4200 (24/7 Consular Duty)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/singapore/british-high-commission-singapore',
      portalUrl: 'https://www.gov.uk/world/organisations/british-high-commission-singapore',
    },
    india: {
      missionName: 'British High Commission New Delhi',
      cityAndDistrict: 'Shantipath, Chanakyapuri, New Delhi 110021',
      emergencyPhone: '+91 11 2419 2100 / +44 20 7008 5000 (24/7 Consular Line)',
      consularEmail: 'https://www.contact.service.csd.fcdo.gov.uk/posts/india/british-high-commission-new-delhi',
      portalUrl: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
      additionalConsulates: 'Deputy High Commissions in Mumbai, Bengaluru, Chennai & Kolkata',
    },
  },

  canada: {
    thailand: {
      missionName: 'Embassy of Canada, Bangkok',
      cityAndDistrict: '990 Abdulrahim Place, 15th Fl, Rama IV Road, Silom, Bangkok 10500',
      emergencyPhone: '+66 2 646 4300 / +1 613 996 8885 (24/7 Global Affairs SOS)',
      consularEmail: 'bangkok-consul@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/thailand-thailande/bangkok.aspx',
    },
    'sri-lanka': {
      missionName: 'High Commission of Canada, Colombo',
      cityAndDistrict: 'No. 6, Srimath R.G. Senanayake Mawatha, Colombo 07, Sri Lanka',
      emergencyPhone: '+94 11 522 6232 / +1 613 996 8885 (24/7 Global Affairs SOS)',
      consularEmail: 'clmbocs@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/sri_lanka/colombo.aspx',
    },
    colombia: {
      missionName: 'Embassy of Canada, Bogotá',
      cityAndDistrict: 'Carrera 7, No. 114-33, Piso 14, Bogotá D.C., Colombia',
      emergencyPhone: '+57 601 657 9800 / +1 613 996 8885 (24/7 Global Affairs SOS)',
      consularEmail: 'bgotaconsular@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/colombia-colombie/bogota.aspx',
    },
    mexico: {
      missionName: 'Embassy of Canada, Mexico City',
      cityAndDistrict: 'Schiller 529, Polanco, 11560 Ciudad de México',
      emergencyPhone: '+52 55 5724 7900 / +1 613 996 8885 (24/7 Emergency Watch)',
      consularEmail: 'mxico-cs@international.gc.ca',
      portalUrl: 'https://travel.gc.ca/assistance/embassies-consulates/mexico',
    },
    portugal: {
      missionName: 'Embassy of Canada, Lisbon',
      cityAndDistrict: 'Avenida da Liberdade 198–200, 3rd Fl, 1269-121 Lisbon',
      emergencyPhone: '+351 21 316 4600 / +1 613 996 8885 (24/7 Ottawa Emergency)',
      consularEmail: 'lsbon-cs@international.gc.ca',
      portalUrl: 'https://travel.gc.ca/assistance/embassies-consulates/portugal',
    },
    spain: {
      missionName: 'Embassy of Canada, Madrid',
      cityAndDistrict: 'Torre Emperador Castellana, Paseo de la Castellana 259D, Madrid',
      emergencyPhone: '+34 91 382 8400 / +1 613 996 8885 (24/7 Emergency Watch)',
      consularEmail: 'espana.consulaire-consular@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/spain-espagne/madrid.aspx',
    },
    japan: {
      missionName: 'Embassy of Canada, Tokyo',
      cityAndDistrict: '7-3-38 Akasaka, Minato-ku, Tokyo 107-8503',
      emergencyPhone: '+81 3 5412 6200 / +1 613 996 8885 (24/7 Emergency Watch)',
      consularEmail: 'tokyo-consul@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/japan-japon/tokyo.aspx',
    },
    singapore: {
      missionName: 'High Commission of Canada, Singapore',
      cityAndDistrict: 'One George Street, #11-01, Singapore 049145',
      emergencyPhone: '+65 6855 2000 / +1 613 996 8885 (24/7 Emergency Watch)',
      consularEmail: 'singapore-consular@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/singapore-singapour/singapore-singapour.aspx',
    },
    india: {
      missionName: 'High Commission of Canada, New Delhi',
      cityAndDistrict: '7/8 Shantipath, Chanakyapuri, New Delhi 110021',
      emergencyPhone: '+91 11 4178 2000 / +1 613 996 8885 (24/7 Emergency Watch)',
      consularEmail: 'india.consular@international.gc.ca',
      portalUrl: 'https://www.international.gc.ca/country-pays/india-inde/new_delhi.aspx',
    },
  },

  australia: {
    thailand: {
      missionName: 'Australian Embassy Bangkok & Consulate-General Phuket',
      cityAndDistrict: '181 Wireless Road, Lumphini, Pathum Wan, Bangkok 10330',
      emergencyPhone: '+66 2 344 6300 / +61 2 6261 3305 (24/7 Consular Emergency Centre)',
      consularEmail: 'consular.bangkok@dfat.gov.au',
      portalUrl: 'https://thailand.embassy.gov.au',
    },
    'sri-lanka': {
      missionName: 'Australian High Commission, Colombo',
      cityAndDistrict: '21 Srimath R.G. Senanayake Mawatha, Colombo 07, Sri Lanka',
      emergencyPhone: '+94 11 246 3200 / +61 2 6261 3305 (24/7 Consular Emergency Centre)',
      consularEmail: 'consular.colombo@dfat.gov.au',
      portalUrl: 'https://srilanka.embassy.gov.au',
    },
    colombia: {
      missionName: 'Australian Embassy, Bogotá',
      cityAndDistrict: 'Edificio Tierra Firme, Av. Carrera 9 No. 115-06, Of. 2003, Bogotá',
      emergencyPhone: '+57 601 657 8030 / +61 2 6261 3305 (24/7 Consular Emergency Centre)',
      consularEmail: 'Consular.Bogota@dfat.gov.au',
      portalUrl: 'https://colombia.embassy.gov.au',
    },
    indonesia: {
      missionName: 'Australian Embassy Jakarta & Consulate-General Bali',
      cityAndDistrict: 'Jl. Patra Kuningan Raya (Jakarta) / Jl. Tantular 32, Renon, Denpasar, Bali',
      emergencyPhone: '+62 361 2000 100 (Bali) / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'bali.congen@dfat.gov.au',
      portalUrl: 'https://bali.consulate.gov.au',
    },
    portugal: {
      missionName: 'Australian Embassy Lisbon',
      cityAndDistrict: 'Avenida da Liberdade 200, 2nd Fl, 1250-147 Lisbon',
      emergencyPhone: '+351 21 310 1500 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'austemb.lisbon@dfat.gov.au',
      portalUrl: 'https://portugal.embassy.gov.au',
    },
    spain: {
      missionName: 'Australian Embassy Madrid',
      cityAndDistrict: 'Torre Emperador Castellana, Paseo de la Castellana 259D, 28046 Madrid',
      emergencyPhone: '+34 91 353 6600 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'consular.madrid@dfat.gov.au / madr.passports@dfat.gov.au',
      portalUrl: 'https://spain.embassy.gov.au',
    },
    mexico: {
      missionName: 'Australian Embassy Mexico City',
      cityAndDistrict: 'Rubén Darío 55, Polanco, 11580 Ciudad de México',
      emergencyPhone: '+52 55 1101 2200 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'consularpassports.mexico@dfat.gov.au',
      portalUrl: 'https://mexico.embassy.gov.au',
    },
    japan: {
      missionName: 'Australian Embassy Tokyo',
      cityAndDistrict: '2-1-14 Mita, Minato-ku, Tokyo 108-8361',
      emergencyPhone: '+81 3 5232 4111 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'consular.tokyo@dfat.gov.au',
      portalUrl: 'https://japan.embassy.gov.au',
    },
    malaysia: {
      missionName: 'Australian High Commission Kuala Lumpur',
      cityAndDistrict: '6 Jalan Yap Kwan Seng, 50450 Kuala Lumpur',
      emergencyPhone: '+60 3 2146 5555 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'ahckl.consular@dfat.gov.au',
      portalUrl: 'https://malaysia.highcommission.gov.au',
    },
    singapore: {
      missionName: 'Australian High Commission Singapore',
      cityAndDistrict: '25 Napier Road, Singapore 258507',
      emergencyPhone: '+65 6836 4100 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'enquiries.singapore@dfat.gov.au',
      portalUrl: 'https://singapore.highcommission.gov.au',
    },
    india: {
      missionName: 'Australian High Commission New Delhi',
      cityAndDistrict: '1/50G Shantipath, Chanakyapuri, New Delhi 110021',
      emergencyPhone: '+91 11 4139 9900 / +61 2 6261 3305 (24/7 CEC)',
      consularEmail: 'ahc.newdelhi@dfat.gov.au',
      portalUrl: 'https://india.embassy.gov.au',
    },
  },
};

const OFFICIAL_NATIONAL_CONSULAR_PORTALS: Record<
  string,
  {
    authority: string;
    global24hHotline: string;
    portalUrl: string;
    lostPassportNote: string;
  }
> = {
  india: {
    authority: 'Ministry of External Affairs (MADAD / Passport Seva Consular Portal)',
    global24hHotline: '+91 11 2301 2113 / Pravasi Bharatiya Sahayata Kendra (PBSK) 1800-11-3090',
    portalUrl: 'https://www.mea.gov.in/indian-missions-abroad.htm',
    lostPassportNote:
      'File a local police FIR/loss report first, then submit an Emergency Certificate (EC) or re-issue request through the nearest Indian Mission & Global Passport Seva Portal.',
  },
  'united-states': {
    authority: 'U.S. Department of State — Overseas Citizens Services (OCS)',
    global24hHotline: '+1 202 501 4444 (Global 24/7 Emergency Duty Officer)',
    portalUrl: 'https://www.usembassy.gov',
    lostPassportNote:
      'Complete Form DS-11 + DS-64 (Lost/Stolen Passport Statement), attach a local police report and passport photo, and book an emergency ACS slot for an Emergency Limited-Validity Passport.',
  },
  'united-kingdom': {
    authority: 'UK Foreign, Commonwealth & Development Office (FCDO)',
    global24hHotline: '+44 20 7008 5000 (24/7 Global Consular Assistance)',
    portalUrl: 'https://www.gov.uk/world/embassies',
    lostPassportNote:
      'Report theft to local police, cancel the lost passport online at gov.uk, and apply online for an Emergency Travel Document (ETD) to return home or travel onward.',
  },
  canada: {
    authority: 'Global Affairs Canada — Emergency Watch and Response Centre',
    global24hHotline: '+1 613 996 8885 (24/7 Collect Calls Accepted Worldwide)',
    portalUrl: 'https://travel.gc.ca/assistance/embassies-consulates',
    lostPassportNote:
      'Obtain a local police report, contact sos@international.gc.ca or +1-613-996-8885, and present citizenship proof + guarantor details for an urgent Emergency Travel Document.',
  },
  australia: {
    authority: 'DFAT Consular Emergency Centre (Smartraveller)',
    global24hHotline: '+61 2 6261 3305 / 1300 555 135 (24/7 Consular Emergency Centre)',
    portalUrl: 'https://www.dfat.gov.au/about-us/our-locations/missions/our-embassies-and-consulates-overseas',
    lostPassportNote:
      'Report passport loss immediately on passports.gov.au and file a police report; the nearest Australian Embassy issues Emergency Passports typically within 2–3 business days.',
  },
  singapore: {
    authority: 'Ministry of Foreign Affairs (MFA) Singapore — 24-Hour Duty Office',
    global24hHotline: '+65 6379 8800 / +65 6379 8855 (24/7 Duty Office)',
    portalUrl: 'https://www.mfa.gov.sg/Overseas-Mission/Find-A-Singapore-Overseas-Mission',
    lostPassportNote:
      'Submit a Document of Identity (DOI) online via ICA/MFA e-Services with a local police report to fly back to Singapore urgently.',
  },
  germany: {
    authority: 'German Federal Foreign Office (Auswärtiges Amt)',
    global24hHotline: '+49 30 5000 2000 (24/7 Crisis Response Center)',
    portalUrl: 'https://www.auswaertiges-amt.de/en/about-us/auslandsvertretungen',
    lostPassportNote:
      'Present a local police report (*Polizeibericht*) and biometric photo at the nearest German mission for a same-day *Reiseausweis als Passersatz* (emergency travel document).',
  },
};

function normalizeCountrySlug(name: string): string {
  const s = name.trim().toLowerCase();
  if (s === 'indian' || s === 'bharat') return 'india';
  if (
    s === 'usa' ||
    s === 'u.s.' ||
    s === 'u.s.a.' ||
    s === 'america' ||
    s === 'american' ||
    s === 'united states of america'
  ) {
    return 'united-states';
  }
  if (
    s === 'uk' ||
    s === 'u.k.' ||
    s === 'britain' ||
    s === 'british' ||
    s === 'england' ||
    s === 'great britain'
  ) {
    return 'united-kingdom';
  }
  if (s === 'canadian') return 'canada';
  if (s === 'australian') return 'australia';
  if (s === 'singaporean') return 'singapore';
  if (s === 'german') return 'germany';
  if (s === 'uae' || s === 'dubai' || s === 'emirati') return 'united-arab-emirates';
  if (s === 'sri lankan') return 'sri-lanka';
  if (s === 'colombian') return 'colombia';
  if (s === 'thai') return 'thailand';
  if (s === 'portuguese') return 'portugal';
  if (s === 'spanish') return 'spain';
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function resolveEmbassyHelpForNationality(
  destinationCountry: Country,
  userNationality: string
): EmbassyContactMatch | null {
  const cleanNationality = userNationality.trim();
  if (!cleanNationality) return null;

  const natSlug = normalizeCountrySlug(cleanNationality);
  const destSlug = destinationCountry.id.toLowerCase();

  // Domestic match: user is inside their own country of citizenship
  if (natSlug === destSlug) {
    return {
      nationality: cleanNationality,
      destinationCountry: destinationCountry.name,
      hasDirectEmbassyRecord: false,
      missionName: `Domestic Passport & Citizen Services (${destinationCountry.name})`,
      cityAndDistrict: `${destinationCountry.capital} & Regional Municipal Passport Offices`,
      emergencyPhone: 'See local Police / 112 / 911 / National Helpline above',
      consularEmail: 'Use official domestic Interior / Passport Ministry portal',
      portalUrl: OFFICIAL_NATIONAL_CONSULAR_PORTALS[natSlug]?.portalUrl || 'https://www.passportindex.org',
      lostPassportGuidance: `Because ${destinationCountry.name} matches your listed nationality, embassies inside ${destinationCountry.name} represent foreign governments. Report lost/stolen documents to local police and replace via domestic municipal/passport authorities.`,
      verificationNote: 'Showing domestic citizen guidance because your profile nationality matches this destination.',
    };
  }

  const directMatch = CURATED_EMBASSIES[natSlug]?.[destSlug];
  const natPortal = OFFICIAL_NATIONAL_CONSULAR_PORTALS[natSlug];

  if (directMatch) {
    return {
      nationality: cleanNationality,
      destinationCountry: destinationCountry.name,
      hasDirectEmbassyRecord: true,
      missionName: directMatch.missionName,
      cityAndDistrict: directMatch.cityAndDistrict,
      emergencyPhone: directMatch.emergencyPhone,
      regularPhone: directMatch.regularPhone,
      consularEmail: directMatch.consularEmail,
      portalUrl: directMatch.portalUrl,
      additionalConsulates: directMatch.additionalConsulates,
      lostPassportGuidance:
        natPortal?.lostPassportNote ||
        `Report the loss to local police and keep the report number. Confirm the secure application procedure directly with the consulate before sharing documents.`,
      verificationNote: natSlug==='brazil' && destSlug==='portugal' ? 'Select the post serving your address through e-consular. The Lisbon duty number was not independently verified. For local emergencies dial 112.' :
        'Always verify current holiday hours and after-hours duty extensions on the official mission website above before heading to the chancery.',
    };
  }

  if (natPortal) {
    return {
      nationality: cleanNationality,
      destinationCountry: destinationCountry.name,
      hasDirectEmbassyRecord: false,
      missionName: `${cleanNationality} Diplomatic Mission / Consular Desk for ${destinationCountry.name}`,
      cityAndDistrict: `Look up active chancery or accredited regional embassy via official ${cleanNationality} mission directory (${destinationCountry.capital} or nearest regional hub).`,
      emergencyPhone: natPortal.global24hHotline,
      consularEmail: 'Listed per accredited mission on official Foreign Ministry directory below',
      portalUrl: natPortal.portalUrl,
      lostPassportGuidance: natPortal.lostPassportNote,
      verificationNote: `Showing ${cleanNationality}'s official 24/7 Global Consular Emergency Duty line and Mission Finder—if no resident embassy exists in ${destinationCountry.name}, an adjacent regional embassy provides remote emergency travel certificates.`,
    };
  }

  return {
    nationality: cleanNationality,
    destinationCountry: destinationCountry.name,
    hasDirectEmbassyRecord: false,
    missionName: `No confirmed mission record for ${cleanNationality} in ${destinationCountry.name}`,
    cityAndDistrict: 'Check for a resident or regional mission with your foreign ministry',
    emergencyPhone: `Use ${cleanNationality}'s 24/7 Ministry of Foreign Affairs Consular Duty Desk (or local Tourist Police to coordinate diplomatic referral)`,
    consularEmail: `Check your national Ministry of Foreign Affairs mission locator for ${destinationCountry.name}'s consular desk email`,
    portalUrl: `https://www.embassypages.com`,
    lostPassportGuidance: `Obtain an official stamped Police Report in ${destinationCountry.name} immediately, prepare digital passport/ID scans and 2 passport photos, and contact ${cleanNationality}'s Ministry of Foreign Affairs for an Emergency Travel Document.`,
    verificationNote: `Verify exact street address and live duty phone via ${cleanNationality}'s official government Foreign Ministry portal prior to departure.`,
  };
}
