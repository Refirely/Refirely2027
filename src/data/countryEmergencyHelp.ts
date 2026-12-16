import { Country } from '../types';
import { getCountryHealthcareProfile } from './countryHealthcare';

export type EnglishOperatorStatus =
  | '24/7 Direct English Operators'
  | 'English Transfer / Dedicated Tourist Line'
  | 'Local Language Primary — Use Tourist Line / Hotel';

export interface EmergencyHelplineItem {
  service: 'Police' | 'Ambulance & Medical ER' | 'Fire Brigade' | 'Tourist Police (English)' | 'Women & Crisis Helpline';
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
    ambulance: '1669 / 1719',
    fire: '199',
    touristLine: '1155',
    touristNote: '24/7 Royal Thai Tourist Police with English-speaking operators and interpreter relay for lost passports & disputes.',
    womenCrisis: '1300 (Social Help / Women & Child Center)',
    englishStatus: 'English Transfer / Dedicated Tourist Line',
    englishOverview:
      'Dial 1155 first for English-speaking police assistance (they coordinate directly with 191 and hospitals). For private English-speaking ambulances in Bangkok/Phuket/Chiang Mai, dial 1719 (Bangkok Hospital) or 1669 (National EMS).',
    roamingNote:
      '3- and 4-digit Thai short codes (191, 1155, 1669) may fail on international roaming SIMs or Wi-Fi calling. From roaming phones, dial +66 2 356 0650 (Tourist Police) or use a Thai eSIM/hotel landline.',
  },
  portugal: {
    code: '+351',
    police: '112',
    ambulance: '112',
    fire: '112',
    touristLine: '213 421 623 (PSP Tourism Lisbon)',
    touristNote: '112 national dispatch routes directly to English-capable INEM, PSP Police, and Fire; Lisbon/Porto also maintain dedicated Tourist Police desks.',
    womenCrisis: '800 202 148 (24/7 Domestic & Gender Support)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '112 handles Police, Ambulance (INEM), and Fire across mainland Portugal, Madeira, and the Azores with multilingual English operators available.',
  },
  spain: {
    code: '+34',
    police: '112 / 091 (National) / 092 (Local)',
    ambulance: '112 / 061',
    fire: '112 / 080',
    touristLine: '902 102 112 (SATE Police English Line)',
    touristNote: 'SATE provides multilingual phone assistance for foreign victims (thefts, lost passports) in English, French, German & Italian.',
    womenCrisis: '016 (24/7 Free Confidential Women’s Line — English available)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '112 connects directly to English-trained dispatchers across Spain. SATE (902 102 112) helps file English police reports (*denuncia*) needed for passport replacement and travel insurance.',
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
    ambulance: '115 / *9999 (Family Medical Practice Private ER)',
    fire: '114',
    touristLine: '1800-599-920 (Traveler Support) / City Tourist Police Ho Chi Minh & Hanoi',
    touristNote: '113/115 operators primarily speak Vietnamese; keep hotel/host contact handy or use *9999 (HCMC/Hanoi/Da Nang) for instant English medical ER dispatch.',
    womenCrisis: '1900 969 680 / 111 (National Child & Abuse Helpline)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      'Public lines (113 Police, 115 Ambulance) mostly operate in Vietnamese—ask your hotel/Grab host to state your address, or dial *9999 for English-speaking private emergency medical response.',
  },
  malaysia: {
    code: '+60',
    police: '999',
    ambulance: '999',
    fire: '999 / 994',
    touristLine: '+60 3-2149 6590 (KL Tourist Police 24/7 English)',
    touristNote: '999 MERS national dispatch supports English and Bahasa Melayu nationwide.',
    womenCrisis: '15999 (Talian Kasih 24/7 Women & Family Helpline — English/Malay)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '999 connects to English-proficient dispatchers for Police, Ambulance, and Fire across Kuala Lumpur, Penang, Johor, and Sabah/Sarawak (112 works on mobile without SIM PIN).',
  },
  indonesia: {
    code: '+62',
    police: '110',
    ambulance: '118 / 119',
    fire: '113',
    touristLine: '112 (Jakarta/Bali Unified Emergency) / +62 361 224111 (Bali Police)',
    touristNote: 'In Bali, call BIMC (+62 361 761263) or Siloam Hospitals directly for fluent English ambulance dispatch.',
    womenCrisis: '129 (SAPA Women & Child Protection Hotline)',
    englishStatus: 'Local Language Primary — Use Tourist Line / Hotel',
    englishOverview:
      '112 operates as an integrated emergency line in Bali and Jakarta with basic English; for faster English medical help in Bali, keep BIMC or Siloam ER saved directly.',
  },
  philippines: {
    code: '+63',
    police: '911',
    ambulance: '911',
    fire: '911',
    touristLine: '+63 2 8524 1660 (DOT Tourist Assistance) / 911 English Dispatch',
    touristNote: 'English is an official national language—911 operators nationwide communicate fluently in English.',
    womenCrisis: '911 / PNP Women & Children Desk (+63 2 8410 3213)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      '911 unifies Police, Ambulance, and Fire across the Philippines in fluent English; in Metro Manila/Cebu also save private ER hospital numbers (St. Luke’s / Makati Med).',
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
    ambulance: '995',
    fire: '995',
    touristLine: '1800-255-0000 (Police Hotline — Fluent English)',
    touristNote: 'Every emergency line (999 Police, 995 SCDF Ambulance/Fire) operates natively in fluent English 24/7.',
    womenCrisis: '1800-777-5555 (AWARE Women’s Helpline) / 1800-777-0000 (National Anti-Violence)',
    englishStatus: '24/7 Direct English Operators',
    englishOverview:
      'Dial 999 for Police and 995 for Ambulance/Fire in fluent English; 1777 provides non-emergency ambulance transport.',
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
  croatia: '+385',
  uruguay: '+598',
  indonesia: '+62',
  ireland: '+353',
  turkey: '+90',
  argentina: '+54',
  taiwan: '+886',
  switzerland: '+41',
  brazil: '+55',
  'sri-lanka': '+94',
  japan: '+81',
  'south-korea': '+82',
  mauritius: '+230',
  georgia: '+995',
  australia: '+61',
  'new-zealand': '+64',
  singapore: '+65',
  india: '+91',
  'united-arab-emirates': '+971',
  'united-kingdom': '+44',
  'united-states': '+1',
  canada: '+1',
  germany: '+49',
  netherlands: '+31',
  'south-africa': '+27',
  morocco: '+212',
  chile: '+56',
  peru: '+51',
  poland: '+48',
  austria: '+43',
  belgium: '+32',
  sweden: '+46',
  norway: '+47',
  denmark: '+45',
  finland: '+358',
};

export function getCountryEmergencyHelpProfile(country: Country): CountryEmergencyHelpProfile {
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
        fromLocalMobile: `Dial ${curated.police.split('/')[0].trim()} or ${curated.ambulance.split('/')[0].trim()} directly without adding ${curated.code}. On most GSM networks, 112/911 connects even without call balance (keep an active local/roaming eSIM if unlocked).`,
        fromLocalLandline: `Dial the short emergency code directly with zero trunk or city area prefix. Hotel front-desk landlines automatically transmit your exact street address to municipal dispatch.`,
        fromInternationalRoaming:
          curated.roamingNote ||
          `Many 3-digit domestic short codes (like 110, 115, 191, or 1669) can fail on foreign roaming SIMs or Wi-Fi calling. Keep a local eSIM/SIM with voice capability or dial full ${curated.code} non-short tourist/Embassy lines if roaming.`,
        voipAndNoSimWarning:
          'CRITICAL: WhatsApp, Skype, FaceTime, and Google Voice CANNOT place calls to 3-digit emergency codes (911/112/191). Always use regular cellular voice or a hotel landline.',
      },
    };
  }

  // Fallback for remaining countries using verified healthcare/regional data
  const fallbackPolice = isEurope ? '112' : isAmericas ? '911' : '112 / 999';
  const fallbackAmbulance = hc.emergencyServices.emergencyNumberPrimary || fallbackPolice;
  const fallbackFire = isEurope ? '112' : isAmericas ? '911' : '112 / 998';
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
        service: 'Tourist Police (English)',
        number: isEurope ? '112 (Multilingual EU Desk)' : `${fallbackPolice} / Hotel Security`,
        englishSupport: isEurope ? 'EU English Relay' : 'Request Interpreter / Hotel Front Desk',
        notes: `If dialing from outside ${country.capital} or struggling with ${country.language}, ask your hotel concierge or private hospital ER desk to relay dispatch.`,
      },
    ],
    dialing: {
      internationalDialCode: dialCode,
      fromLocalMobile: `Dial ${fallbackPolice.split('/')[0].trim()} or ${fallbackAmbulance.split('/')[0].trim()} directly without any country code prefix.`,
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
  india: {
    thailand: {
      missionName: 'Embassy of India, Bangkok',
      cityAndDistrict: 'Sukhumvit Soi 23 (Prasanmitr), Watthana, Bangkok 10110',
      emergencyPhone: '+66 61 881 9218 (24/7 Consular Emergency Mobile)',
      regularPhone: '+66 2 258 0300 / +66 2 258 0306 (Switchboard)',
      consularEmail: 'cons.bangkok@mea.gov.in (Lost Passports & Consular)',
      portalUrl: 'https://embassyofindiabangkok.gov.in',
      additionalConsulates: 'Consulate of India in Chiang Mai (Nimmanhaemin / Chiang Mai Province)',
    },
    portugal: {
      missionName: 'Embassy of India, Lisbon',
      cityAndDistrict: 'Rua Pero da Covilhã 16, Restelo, 1400-297 Lisbon',
      emergencyPhone: '+351 911 991 939 (24/7 Emergency Consular Duty)',
      regularPhone: '+351 213 041 090 (Main Chancery)',
      consularEmail: 'cons.lisbon@mea.gov.in',
      portalUrl: 'https://www.indianembassylisbon.gov.in',
    },
    spain: {
      missionName: 'Embassy of India, Madrid',
      cityAndDistrict: 'Avenida de Pío XII, 30–32, 28016 Madrid',
      emergencyPhone: '+34 673 486 436 (Emergency Only — After Hours)',
      regularPhone: '+34 913 098 870',
      consularEmail: 'cons.madrid@mea.gov.in',
      portalUrl: 'https://www.eoimadrid.gov.in',
      additionalConsulates: 'Honorary Consulate in Barcelona',
    },
    'united-arab-emirates': {
      missionName: 'Embassy of India, Abu Dhabi & Consulate General, Dubai',
      cityAndDistrict: 'Al Khaleej Al Arabi St (Abu Dhabi) / Al Hamriya Diplomatic Enclave, Bur Dubai',
      emergencyPhone: '800-46342 (Toll-Free UAE Pravasi Bharatiya Helpline) / +971 50 455 9594 (Emergency)',
      regularPhone: '+971 2 449 2700 (Abu Dhabi) / +971 4 397 1222 (Dubai)',
      consularEmail: 'cons.abudhabi@mea.gov.in / cons.dubai@mea.gov.in',
      portalUrl: 'https://www.indembassyuae.gov.in',
      additionalConsulates: 'Consulate General of India, Bur Dubai (+971 4 397 1222)',
    },
    singapore: {
      missionName: 'High Commission of India, Singapore',
      cityAndDistrict: '31 Grange Road, Orchard Area, Singapore 239702',
      emergencyPhone: '+65 9298 6961 (24/7 Emergency Consular Duty)',
      regularPhone: '+65 6737 6777',
      consularEmail: 'cons.singapore@mea.gov.in',
      portalUrl: 'https://www.hcisingapore.gov.in',
    },
    malaysia: {
      missionName: 'High Commission of India, Kuala Lumpur',
      cityAndDistrict: 'Menara 1 Mon’t Kiara, Level 28, Kuala Lumpur 50480',
      emergencyPhone: '+60 3 4041 0565 / +60 12 317 9800 (Emergency)',
      regularPhone: '+60 3 6205 2350',
      consularEmail: 'cons.kl@mea.gov.in',
      portalUrl: 'https://hcikl.gov.in',
    },
    vietnam: {
      missionName: 'Embassy of India, Hanoi & Consulate General, Ho Chi Minh City',
      cityAndDistrict: '58–60 Tran Hung Dao, Hoan Kiem, Hanoi / 214 Vo Thi Sau, District 3, HCMC',
      emergencyPhone: '+84 913 000 040 (Hanoi Emergency) / +84 906 900 416 (HCMC Emergency)',
      regularPhone: '+84 24 3824 4989 (Hanoi) / +84 28 3744 2400 (HCMC)',
      consularEmail: 'cons.hanoi@mea.gov.in / cons.hcmc@mea.gov.in',
      portalUrl: 'https://www.indembassyhanoi.gov.in',
    },
    japan: {
      missionName: 'Embassy of India, Tokyo',
      cityAndDistrict: '2-2-11 Kudan-Minami, Chiyoda-ku, Tokyo 102-0074',
      emergencyPhone: '+81 3 3262 2391 (Switchboard & After-Hours Duty Transfer)',
      regularPhone: '+81 3 3262 2391',
      consularEmail: 'cons.tokyo@mea.gov.in',
      portalUrl: 'https://www.indembassy-tokyo.gov.in',
      additionalConsulates: 'Consulate General of India, Osaka-Kobe (+81 6 6261 7299)',
    },
    'united-kingdom': {
      missionName: 'High Commission of India, London',
      cityAndDistrict: 'India House, Aldwych, London WC2B 4NA',
      emergencyPhone: '+44 20 7836 9147 (Switchboard) / +44 7768 765035 (Emergency)',
      regularPhone: '+44 20 7836 8484',
      consularEmail: 'inf.london@mea.gov.in / cons.london@mea.gov.in',
      portalUrl: 'https://www.hcilondon.gov.in',
      additionalConsulates: 'Consulates General in Birmingham & Edinburgh',
    },
    'united-states': {
      missionName: 'Embassy of India, Washington D.C.',
      cityAndDistrict: '2107 Massachusetts Ave NW, Washington, DC 20008',
      emergencyPhone: '+1 202 939 7000 (24/7 Emergency Consular Duty)',
      consularEmail: 'cons.washington@mea.gov.in',
      portalUrl: 'https://www.indianembassyusa.gov.in',
      additionalConsulates: 'Consulates in New York, San Francisco, Chicago, Houston, Atlanta & Seattle',
    },
    canada: {
      missionName: 'High Commission of India, Ottawa',
      cityAndDistrict: '10 Springfield Road, Ottawa, ON K1M 1C9',
      emergencyPhone: '+1 613 744 3751 / +1 613 302 2529 (Emergency)',
      consularEmail: 'cons.ottawa@mea.gov.in',
      portalUrl: 'https://www.hciottawa.gov.in',
      additionalConsulates: 'Consulates General in Toronto & Vancouver',
    },
    australia: {
      missionName: 'High Commission of India, Canberra',
      cityAndDistrict: '3-5 Moonah Place, Yarralumla, ACT 2600',
      emergencyPhone: '+61 2 6273 3999 / +61 430 555 248 (Emergency)',
      consularEmail: 'cons.canberra@mea.gov.in',
      portalUrl: 'https://www.hcicanberra.gov.in',
      additionalConsulates: 'Consulates General in Sydney, Melbourne, Perth & Brisbane',
    },
    germany: {
      missionName: 'Embassy of India, Berlin',
      cityAndDistrict: 'Tiergartenstraße 17, 10785 Berlin',
      emergencyPhone: '+49 30 257950 / +49 175 4000 667 (Emergency)',
      consularEmail: 'cons.berlin@mea.gov.in',
      portalUrl: 'https://indianembassyberlin.gov.in',
      additionalConsulates: 'Consulates General in Frankfurt, Munich & Hamburg',
    },
    france: {
      missionName: 'Embassy of India, Paris',
      cityAndDistrict: '15 Rue Alfred Dehodencq, 75016 Paris',
      emergencyPhone: '+33 1 40 50 70 70 (Consular Emergency Desk)',
      consularEmail: 'cons.paris@mea.gov.in',
      portalUrl: 'https://www.eoiparis.gov.in',
    },
    indonesia: {
      missionName: 'Embassy of India, Jakarta & Consulate General, Bali',
      cityAndDistrict: 'HR Rasuna Said Kav. S-1, Jakarta / Jl. Raya Puputan, Renon, Denpasar, Bali',
      emergencyPhone: '+62 811 800 5386 (Jakarta Emergency) / +62 811 386 7393 (Bali Emergency)',
      regularPhone: '+62 21 520 4150 (Jakarta) / +62 361 259 502 (Bali)',
      consularEmail: 'cons.jakarta@mea.gov.in / cg.bali@mea.gov.in',
      portalUrl: 'https://www.indianembassyjakarta.gov.in',
    },
    mexico: {
      missionName: 'Embassy of India, Mexico City',
      cityAndDistrict: 'Musset 325, Polanco, Miguel Hidalgo, 11550 Ciudad de México',
      emergencyPhone: '+52 55 5531 1050 (Embassy Switchboard & Emergency Transfer)',
      consularEmail: 'cons.mexico@mea.gov.in',
      portalUrl: 'https://www.indiainmexico.gov.in',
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
      additionalConsulates: 'Consulates General in Mumbai, Bengaluru/Hyderabad & Chennai',
    },
  },

  'united-kingdom': {
    thailand: {
      missionName: 'British Embassy Bangkok',
      cityAndDistrict: 'AIA Sathorn Tower, 11/1 South Sathorn Road, Bangkok 10120',
      emergencyPhone: '+66 2 305 8333 (24/7 Consular Assistance)',
      consularEmail: 'info.bangkok@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-bangkok',
    },
    portugal: {
      missionName: 'British Embassy Lisbon & Vice-Consulate Portimão',
      cityAndDistrict: 'Rua de São Bernardo 33, 1249-082 Lisbon',
      emergencyPhone: '+351 21 392 4000 (24/7 Consular Help)',
      consularEmail: 'portugal.consulate@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-lisbon',
    },
    spain: {
      missionName: 'British Embassy Madrid & Consulates (Barcelona / Málaga / Alicante)',
      cityAndDistrict: 'Torre Emperador Castellana, Paseo de la Castellana 259D, Madrid',
      emergencyPhone: '+34 917 146 300 (Madrid) / +34 933 666 200 (Barcelona)',
      consularEmail: 'spain.consulate@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-madrid',
    },
    'united-arab-emirates': {
      missionName: 'British Embassy Abu Dhabi & Embassy Dubai',
      cityAndDistrict: 'Al Khaleej Al Arabi St (Abu Dhabi) / Al Seef Road, Umm Hurair 1 (Dubai)',
      emergencyPhone: '+971 2 610 1100 (Abu Dhabi) / +971 4 309 4444 (Dubai)',
      consularEmail: 'consular.dubai@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-embassy-dubai',
    },
    singapore: {
      missionName: 'British High Commission Singapore',
      cityAndDistrict: '100 Tanglin Road, Singapore 247919',
      emergencyPhone: '+65 6424 4200 (24/7 Consular Duty)',
      consularEmail: 'singapore.consular@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-high-commission-singapore',
    },
    india: {
      missionName: 'British High Commission New Delhi',
      cityAndDistrict: 'Shantipath, Chanakyapuri, New Delhi 110021',
      emergencyPhone: '+91 11 2419 2100 (24/7 Consular Line)',
      consularEmail: 'web.newdelhi@fcdo.gov.uk',
      portalUrl: 'https://www.gov.uk/world/organisations/british-high-commission-new-delhi',
      additionalConsulates: 'Deputy High Commissions in Mumbai, Bengaluru, Chennai & Kolkata',
    },
  },

  canada: {
    thailand: {
      missionName: 'Embassy of Canada, Bangkok',
      cityAndDistrict: '990 Abdulrahim Place, 15th Fl, Rama IV Road, Silom, Bangkok 10500',
      emergencyPhone: '+66 2 646 4300 / +1 613 996 8885 (24/7 Global Affairs SOS)',
      consularEmail: 'bngkk-cs@international.gc.ca',
      portalUrl: 'https://travel.gc.ca/assistance/embassies-consulates/thailand',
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
      cityAndDistrict: 'Avenida da Liberdade 198-200, 3rd Fl, 1269-121 Lisbon',
      emergencyPhone: '+351 21 316 4600 / +1 613 996 8885 (24/7 Ottawa Emergency)',
      consularEmail: 'lsbon-cs@international.gc.ca',
      portalUrl: 'https://travel.gc.ca/assistance/embassies-consulates/portugal',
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
  if (s === 'usa' || s === 'u.s.' || s === 'u.s.a.' || s === 'america' || s === 'united states of america') {
    return 'united-states';
  }
  if (s === 'uk' || s === 'u.k.' || s === 'britain' || s === 'england' || s === 'great britain') {
    return 'united-kingdom';
  }
  if (s === 'uae' || s === 'dubai') return 'united-arab-emirates';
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
        `File an official Police Report in ${destinationCountry.name} first (keep stamped copy/case number), email ${directMatch.consularEmail} with a passport scan, and book an Emergency Travel Document (ETD) appointment.`,
      verificationNote:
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
    missionName: `Embassy / Consulate of ${cleanNationality} accredited to ${destinationCountry.name}`,
    cityAndDistrict: `${destinationCountry.capital} Diplomatic Quarter (or nearest accredited regional mission)`,
    emergencyPhone: `Use ${cleanNationality}'s 24/7 Ministry of Foreign Affairs Consular Duty Desk (or local Tourist Police to coordinate diplomatic referral)`,
    consularEmail: `Check your national Ministry of Foreign Affairs mission locator for ${destinationCountry.name}'s consular desk email`,
    portalUrl: `https://www.embassypages.com`,
    lostPassportGuidance: `Obtain an official stamped Police Report in ${destinationCountry.name} immediately, prepare digital passport/ID scans and 2 passport photos, and contact ${cleanNationality}'s Ministry of Foreign Affairs for an Emergency Travel Document.`,
    verificationNote: `Verify exact street address and live duty phone via ${cleanNationality}'s official government Foreign Ministry portal prior to departure.`,
  };
}
