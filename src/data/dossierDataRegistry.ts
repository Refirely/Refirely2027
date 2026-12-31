import ie from '../data/irelandPlan.json';
import {six} from './sixReviews'
import {reviewPlans,reviewSources} from '../data/reviewBudgets';
import { Country } from '../types';

export interface CanonicalExchangeRate {
  rate: number;
  symbol: string;
  code: string;
  name: string;
  /** ISO date when this rate was last recorded or checked. */
  dateChecked: string;
  /** Source name / URL or review flag when not yet verified against a live central bank feed. */
  source: string;
  /** True only when verified against an authoritative FX source. */
  verified: boolean;
}

/**
 * Single centralized FX registry read by the Budget Calculator, web pages, and PDF exports.
 * All rates are flagged verified: false until confirmed against an authoritative live FX feed
 * (e.g., ECB, Federal Reserve H.10, Bank of Thailand, or RBI reference rates).
 */
export const CANONICAL_EXCHANGE_RATES: Record<string, CanonicalExchangeRate> = {
  ireland: {rate:ie.fx,symbol:'€',code:'EUR',name:'Euro',dateChecked:ie.fxDate,source:'ECB',verified:true},
  portugal: { rate: 1/1.0695, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-24', source: 'ECB euro reference rate, EUR 1 = USD 1.0695 (24 Dec 2026)', verified: true },
  spain: { rate: 1/1.0695, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-24', source: 'ECB euro reference rate, EUR 1 = USD 1.0695 (24 Dec 2026)', verified: true },
  thailand: { verified:true, rate: 36.267/1.0695, symbol: '฿', code:'THB', name:'Thai Baht', dateChecked:'2026-12-24', source:'ECB cross rate, rounded by ReFIREly. Free data at www.ecb.europa.eu' },
  'costa-rica': { rate: 520, symbol: '₡', code: 'CRC', name: 'Costa Rican Colón', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  panama: { rate: 1.0, symbol: '$', code: 'USD', name: 'US Dollar', dateChecked: '2026-12-22', source: 'USD legal tender (1:1 peg)', verified: true },
  mexico: { rate: 18.2, symbol: '$', code: 'MXN', name: 'Mexican Peso', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  greece: { rate: 0.9350163627863488, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-24', source: 'ECB reference rates, ReFIREly conversion', verified: true },
  italy: { rate: 0.92, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-22', source: 'Needs live ECB/FX verification', verified: false },
  malaysia: { rate: 4.159046283309959, symbol: 'RM', code: 'MYR', name: 'Malaysian Ringgit', dateChecked: '2026-12-24', source: 'ECB reference rates, ReFIREly conversion', verified: true },
  colombia: { rate: 3386.6, symbol: 'COP $', code: 'COP', name: 'Colombian Peso', dateChecked: '2026-12-25', source: 'Colombian TRM, datos.gov.co', verified: true },
  philippines: { rate: 56.5, symbol: '₱', code: 'PHP', name: 'Philippine Peso', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  vietnam: { rate: 25400, symbol: '₫', code: 'VND', name: 'Vietnamese Dong', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  france: { rate: 0.92, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-22', source: 'Needs live ECB/FX verification', verified: false },
  cyprus: { rate: 0.92, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-22', source: 'Needs live ECB/FX verification', verified: false },
  ecuador: { rate: 1.0, symbol: '$', code: 'USD', name: 'US Dollar', dateChecked: '2026-12-22', source: 'USD legal tender (1:1 peg)', verified: true },
  'united-arab-emirates': { rate: 3.67, symbol: 'AED ', code: 'AED', name: 'UAE Dirham', dateChecked: '2026-12-22', source: 'CBUAE USD peg (~3.6725 AED/USD)', verified: true },
  morocco: { rate: 9.85, symbol: 'DH ', code: 'MAD', name: 'Moroccan Dirham', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  'south-africa': { rate: 17.8, symbol: 'R', code: 'ZAR', name: 'South African Rand', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  fiji: { rate: 2.24, symbol: 'FJ$', code: 'FJD', name: 'Fijian Dollar', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  'st-kitts-and-nevis': { rate: 2.7, symbol: 'EC$', code: 'XCD', name: 'East Caribbean Dollar', dateChecked: '2026-12-22', source: 'ECCB USD peg (2.70 XCD/USD)', verified: true },
  aruba: { rate: 1.79, symbol: 'Afl.', code: 'AWG', name: 'Aruban Florin', dateChecked: '2026-12-22', source: 'CBA USD peg (1.79 AWG/USD)', verified: true },
  'cayman-islands': { rate: 0.83, symbol: 'CI$', code: 'KYD', name: 'Cayman Islands Dollar', dateChecked: '2026-12-22', source: 'CIMA USD peg (~0.8333 KYD/USD)', verified: true },
  jamaica: { rate: 157.0, symbol: 'J$', code: 'JMD', name: 'Jamaican Dollar', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  'saint-lucia': { rate: 2.7, symbol: 'EC$', code: 'XCD', name: 'East Caribbean Dollar', dateChecked: '2026-12-22', source: 'ECCB USD peg (2.70 XCD/USD)', verified: true },
  grenada: { rate: 2.7, symbol: 'EC$', code: 'XCD', name: 'East Caribbean Dollar', dateChecked: '2026-12-22', source: 'ECCB USD peg (2.70 XCD/USD)', verified: true },
  'antigua-and-barbuda': { rate: 2.7, symbol: 'EC$', code: 'XCD', name: 'East Caribbean Dollar', dateChecked: '2026-12-22', source: 'ECCB USD peg (2.70 XCD/USD)', verified: true },
  bermuda: { rate: 1.0, symbol: 'BD$', code: 'BMD', name: 'Bermudian Dollar', dateChecked: '2026-12-22', source: 'BMA USD peg (1.00 BMD/USD)', verified: true },
  seychelles: { rate: 14.2, symbol: 'SR ', code: 'SCR', name: 'Seychellois Rupee', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  serbia: { rate: 108.5, symbol: 'дин ', code: 'RSD', name: 'Serbian Dinar', dateChecked: '2026-12-22', source: 'Needs live FX verification', verified: false },
  slovakia: { rate: 0.92, symbol: '€', code: 'EUR', name: 'Euro', dateChecked: '2026-12-22', source: 'Needs live ECB/FX verification', verified: false },
  india: { rate: 94.5, symbol: '₹', code: 'INR', name: 'Indian Rupee', dateChecked: '2026-12-22', source: 'Needs live RBI/FX verification', verified: false },
  nepal: { rate: 151.2, symbol: 'रू', code: 'NPR', name: 'Nepalese Rupee', dateChecked: '2026-12-22', source: 'Needs live NRB/FX verification (pegged to INR 1.60:1)', verified: false },
};

export interface TravelAdvisoryEntry {
  level: string;
  summary: string;
  borderStatus: string;
  sourceName: string;
  sourceUrl: string;
  dateChecked: string;
  status: 'verified' | 'needs_review';
}

const DEFAULT_ADVISORY_PORTALS =
  'https://www.gov.uk/foreign-travel-advice';

export const GOVERNMENT_TRAVEL_ADVISORIES: Record<string, TravelAdvisoryEntry> = {
  spain:{level:'Pickpocketing and distraction theft',summary:'Keep bags in sight at stations, crowded attractions and outdoor tables. Call 112 for an emergency.',borderStatus:'Check Schengen days and passport requirements before departure.',dateChecked:'2026-12-25',status:'verified',sourceName:'UK FCDO, Spain',sourceUrl:'https://www.gov.uk/foreign-travel-advice/spain/safety-and-security'},
  portugal:{level:'Street crime and nightlife precautions',summary:'Secure valuables on crowded transport and at tram stops. Keep your drink in sight. For immediate danger call 112.',borderStatus:'Check current entry requirements for your passport before departing.',dateChecked:'2026-12-25',status:'verified',sourceName:'UK FCDO, Portugal',sourceUrl:'https://www.gov.uk/foreign-travel-advice/portugal/safety-and-security'},
  thailand: {
    level: 'Regional warnings active — avoid essential-only border & Deep South zones',
    summary:
      'UK FCDO advises against all but essential travel to Pattani, Yala, and Narathiwat provinces, Songkhla districts (Chana, Thepa, Na Thawi, Saba Yoi), the Hat Yai–Padang Besar train line, and within 20 km of the Thailand–Cambodia land border (insurgent violence in the Deep South; armed clashes and unexploded ordnance risk near Cambodia). Security along the Thailand–Myanmar border is volatile and liable to change rapidly due to conflict inside Myanmar.',
    borderStatus:
      'Thailand–Cambodia land border crossings are officially suspended and border temples (Preah Vihear / Khao Phra Wihan, Ta Kwai, Ta Muen Thom) are closed. Check live advisories before any overland transit near Myanmar or Cambodia.',
    sourceName: 'UK FCDO Foreign Travel Advice — Thailand',
    sourceUrl: 'https://www.gov.uk/foreign-travel-advice/thailand',
    dateChecked: '2026-12-22',
    status: 'verified',
  },
};

export function getTravelAdvisoryForCountry(country: Country): TravelAdvisoryEntry {
  return (
    GOVERNMENT_TRAVEL_ADVISORIES[country.id] || {
      level: 'Needs human review — check live advisory before travel',
      summary: `Official conflict, crime, and regional security advisories for ${country.name} change frequently and must be checked directly against your home government's travel advisory portal prior to departure.`,
      borderStatus: `Confirm current entry requirements and land-border crossing status for ${country.name} directly with official immigration authorities.`,
      sourceName: 'UK FCDO Foreign Travel Advice (and your home MFA)',
      sourceUrl: DEFAULT_ADVISORY_PORTALS,
      dateChecked: 'Not live-verified in this build',
      status: 'needs_review',
    }
  );
}

export interface RoadSafetyEntry {
  deathsPer100k?: number;
  year?: number;
  sourceName: string;
  sourceUrl: string;
  status: 'verified' | 'needs_review';
  note: string;
}

export const ROAD_SAFETY_DATA: Record<string, RoadSafetyEntry> = {
  spain:{deathsPer100k:3.7,year:2024,sourceName:'Eurostat tran_sf_roadus, 37 per million divided by 10',sourceUrl:'https://ec.europa.eu/eurostat/databrowser/view/tran_sf_roadus/default/table',status:'verified',note:'National road deaths per 100,000 residents. Local risk varies.'},
  portugal:{deathsPer100k:5.8,year:2024,sourceName:'Eurostat tran_sf_roadus, 58 per million divided by 10',sourceUrl:'https://ec.europa.eu/eurostat/databrowser/view/tran_sf_roadus/default/table',status:'verified',note:'2024 national rate. No neighbourhood inference.'},
  thailand: {
    deathsPer100k: 25.4,
    year: 2021,
    sourceName: 'WHO Global Status Report on Road Safety 2023',
    sourceUrl:
      'https://www.who.int/teams/social-determinants-of-health/safety-and-mobility/global-status-report-on-road-safety-2023',
    status: 'verified',
    note: '25.4 road traffic deaths per 100,000 population (18,218 WHO modelled deaths, 2021 baseline). Motorcyclists account for ~83.8% of fatalities; Thailand’s Fifth National Road Safety Master Plan targets ≤12 per 100,000 by 2027. Always verify valid motorbike licensing and medical-evacuation riders before riding.',
  },
};

export function getRoadSafetyForCountry(country: Country): RoadSafetyEntry {
  return (
    ROAD_SAFETY_DATA[country.id] || {
      sourceName: 'WHO Global Status Report on Road Safety',
      sourceUrl:
        'https://www.who.int/teams/social-determinants-of-health/safety-and-mobility/global-status-report-on-road-safety-2023',
      status: 'needs_review',
      note: `Per-capita road traffic fatality figure for ${country.name} is flagged for human review against the latest WHO Global Status Report on Road Safety before commercial release. No estimate is substituted here.`,
    }
  );
}

const VERIFIED_RIDE_APPS_BY_COUNTRY: Record<string, string> = {
  portugal: 'Uber, Bolt, and licensed municipal taxis',
  spain: 'Uber, Cabify, FreeNow, and licensed municipal taxis',
  thailand: 'Grab, Bolt, inDrive, and licensed metered taxis',
  malaysia: 'Grab, AirAsia Ride, inDrive, and licensed taxis',
  vietnam: 'Grab, Be, Xanh SM, and licensed metered taxis',
  philippines: 'Grab, JoyRide, Angkas, and licensed metered taxis',
  colombia: 'Uber, DiDi, Cabify, and licensed yellow taxis',
  mexico: 'Uber, DiDi, and licensed sitio/radio taxis',
  'costa-rica': 'Uber, DiDi, and licensed red/airport taxis',
  panama: 'Uber, inDrive, and licensed yellow taxis',
  greece: 'Uber Taxi, FreeNow, and licensed metered taxis',
  italy: 'FreeNow, itTaxi, and licensed white metered taxis',
  france: 'Uber, Bolt, G7, and licensed metered taxis',
  'united-arab-emirates': 'Uber, Careem, and RTA/city licensed taxis',
  'south-africa': 'Uber, Bolt, and licensed metered/hotel taxis',
  india: 'Uber, Ola, Rapido, and licensed prepaid/metered taxis',
  ecuador: 'Uber, Cabify, and licensed municipal taxis',
  morocco: 'Careem, inDrive, and licensed petit/grand taxis',
};

export function getLocalRideAppsText(countryId: string): string {
  const apps = VERIFIED_RIDE_APPS_BY_COUNTRY[countryId];
  if (apps) {
    return `${apps} are commonly used; confirm current local app availability and licensing on arrival.`;
  }
  return 'Licensed metered/radio taxis and locally regulated ride-hailing apps are recommended; confirm which apps operate legally in each city on arrival.';
}

export interface DossierLicenseAudit {
  numbeoFlagged: boolean;
  photoLicenseFlagged: boolean;
  notes: string[];
}

/**
 * Checks whether the generated dossier contains data or imagery requiring
 * commercial license verification before paid distribution.
 */
export function getDossierLicenseAudit(country: Country): DossierLicenseAudit {
  const plan=reviewPlans[country.id];
  if(six[country.id] && plan)return {numbeoFlagged:false,photoLicenseFlagged:false,notes:[plan.plan,'Private review. ReFIREly AI illustration. Historical prose and independent market evidence still require clearance.']}
  if(plan)return {numbeoFlagged:false,photoLicenseFlagged:false,notes:[
    plan.plan,
    'Illustrative spending limits, not observed averages or insurance quotes. Replace with local offers. FX: '+(country.id==='colombia'?'Colombian TRM 25 Dec 2026.':'ECB, 24 Dec 2026. Exchange rates available free at www.ecb.europa.eu.'),
    plan.credit+' (crop), Wikimedia Commons, '+plan.licenseName+'. The photograph retains its own licence.'
  ]};
  if(country.id==='thailand') return {numbeoFlagged:false,photoLicenseFlagged:false,notes:[
    'Monthly THB plan for one / two: rent 18,000 / 24,000, food 7,500 / 13,000, services 2,700 / 3,600, health 12,000 / 24,000, meals 1,500 / 3,000 and travel 2,000 / 4,000. Total 43,700 / 71,600 before tax and irregular costs. Get individual quotes.',
    'Exchange rates are available free from www.ecb.europa.eu. ReFIREly calculated and rounded the cross rate. Scores and climate assumptions are editorial.',
    'Railay Beach 5 by kallerna, Wikimedia Commons. Cropped photo remains CC BY-SA 3.0 and is excluded from text restrictions.'
  ]};
  if(country.id==='spain') return {numbeoFlagged:false,photoLicenseFlagged:false,notes:[
    'ReFIREly monthly budgets in EUR for one / two adults: rent 1100 / 1540, groceries 300 / 525, utilities 140 / 180, health 180 / 360, meals out 90 / 180, transport 60 / 120. Total 1870 / 2905 before tax and irregular costs. Replace these allowances with quotes.',
    'Prepared by the author using data extracted from the INE website: www.ine.es. Household Budget Survey (25 Jun 2026), Rental Housing Price Index (11 May 2026) and Urban Indicators table 69302 (21 Oct 2026). CC BY 4.0. Historical rents cover existing primary homes, not new listings.',
    'Alhambra, Granada. Jebulon, Wikimedia Commons, CC0 1.0.'
  ]};
  if(country.id==='portugal') return {numbeoFlagged:false,photoLicenseFlagged:false,notes:[
    'ReFIREly monthly scenarios in EUR, single / couple: rent 1000 / 1400, groceries 280 / 490, utilities 150 / 180, health 150 / 300, meals out 80 / 160 and transport 50 / 100. Totals 1710 / 2630 before periodic costs. Obtain quotes for local services and medical care.',
    'Lisbon by Deensel, Wikimedia Commons (cropped), CC BY 2.0. See cover credit.'
  ]};
  const notes: string[] = [
    'Cost-of-living and rental benchmarks historically incorporated third-party crowd-sourced index references (e.g., Numbeo). Confirm rights separately for the website, personalised PDFs and derivatives under www.numbeo.com/common/terms_of_use.jsp before selling.',
    country.id==='portugal'?'Lisbon by Deensel, Wikimedia Commons (cropped), CC BY 2.0. See the cover credit.':`Hero and destination photographs for ${country.name} must have verified commercial-use rights (license, creator, and attribution) recorded in the asset registry prior to paid publication.`,
  ];
  return {
    numbeoFlagged: true,
    photoLicenseFlagged: country.id!=='portugal',
    notes,
  };
}

/**
 * Scans rendered dossier text for leaked editorial placeholders that MUST block
 * commercial PDF export.
 */
const PLACEHOLDER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'verify exact', regex: /verify\s+exa(?:ct|\.\.\.)?/i },
  { label: 'TODO marker', regex: /\bTODO\b/ },
  { label: 'TBD marker', regex: /\bTBD\b/ },
  { label: 'FIXME marker', regex: /\bFIXME\b/ },
  { label: '[INSERT ...] marker', regex: /\[INSERT\b/i },
  { label: 'placeholder text', regex: /\bplaceholder\b/i },
];

export function findPdfPlaceholders(segments: Array<{ section: string; text: string }>): Array<{
  section: string;
  label: string;
  snippet: string;
}> {
  const hits: Array<{ section: string; label: string; snippet: string }> = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    for (const pat of PLACEHOLDER_PATTERNS) {
      const m = pat.regex.exec(seg.text);
      if (m) {
        const start = Math.max(0, m.index - 25);
        const end = Math.min(seg.text.length, m.index + m[0].length + 25);
        hits.push({
          section: seg.section,
          label: pat.label,
          snippet: seg.text.slice(start, end).replace(/\s+/g, ' ').trim(),
        });
      }
    }
  }
  return hits;
}
