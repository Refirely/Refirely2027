import {guidance,type Residence} from './relocation';
import { Country } from '../types';
import { CANONICAL_EXCHANGE_RATES } from './dossierDataRegistry';

export type BuyerNationalityId = string;

export interface BuyerNationalityOption {
  id: BuyerNationalityId;
  label: string;
  description: string;
}

export const GLOBAL_NEUTRAL_ID: BuyerNationalityId = 'none';
export const UNSET_NATIONALITY_SENTINEL: BuyerNationalityId = '__unset__';

export const BUYER_NATIONALITY_OPTIONS: BuyerNationalityOption[] = [
  {
    id: 'none',
    label: 'Global Neutral (None Selected)',
    description: 'Default shared dossier without home-country tax, remittance, or passport assumptions.',
  },
  {
    id: 'india',
    label: 'India (INR / Indian Passport)',
    description: 'Adds LRS, TCS, Indian tax residency, DTAA check, MEA apostille/legalisation & Indian passport notes inside the Customised chapter only.',
  },
];

export function isIndiaNationality(value?: string | null): boolean {
  const clean = (value || '').trim().toLowerCase();
  return clean === 'india' || clean === 'indian' || clean === 'in';
}

export function isGlobalNeutralOrUnset(value?: string | null): boolean {
  const clean = (value || '').trim().toLowerCase();
  return !clean || clean === 'none' || clean === '__unset__';
}

export function normalizeNationalitySelection(value?: string | null): BuyerNationalityId {
  const clean = (value || '').trim();
  if (!clean || clean.toLowerCase() === 'none' || clean === '__unset__') {
    return 'none';
  }
  if (isIndiaNationality(clean)) {
    return 'india';
  }
  return clean;
}

export function getDisplayNationalityName(value?: string | null): string {
  const clean = (value || '').trim();
  if (!clean || clean.toLowerCase() === 'none' || clean === '__unset__') {
    return '';
  }
  if (isIndiaNationality(clean)) {
    return 'India';
  }
  return clean;
}

export function getUserSavedNationality(userProfile?: {
  passportCountry?:string;
  digitalPassport?:{nationality?:string};
  originCountry?:string;
  residingCountry?:string;
} | null):string {
  // Legacy digital passports were auto-filled from originCountry.
  return userProfile?.passportCountry?.trim()||'';
}

export function buildAllCountryNationalityOptions(
  countries: Array<{ name: string }>
): Array<{ id: string; label: string }> {
  const uniqueNames = new Set<string>();
  for (const c of countries) {
    const trimmed = c?.name?.trim();
    if (trimmed) uniqueNames.add(trimmed);
  }
  const sorted = Array.from(uniqueNames).sort((a, b) => a.localeCompare(b));
  return [
    { id: 'none', label: 'Global Neutral (None Selected)' },
    ...sorted.map(name => ({
      id: isIndiaNationality(name) ? 'india' : name,
      label: name,
    })),
  ];
}

export interface NationalitySectionRow {
  category: string;
  code: string;
  title: string;
  summary: string;
  status: 'verified' | 'needs_review';
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface DestinationNationalityOverride {
  visaEntryRule: string;
  whereToApplyInHomeCountry: string;
  documentLegalisation: string;
  dtaaStatus: string;
  dtaaNote: string;
  cityCostComparison?: string;
  sourceLabel?: string;
  sourceUrl?: string;
  status: 'verified' | 'needs_review';
}

/**
 * Formats an INR amount using standard Indian lakh/crore notation
 * alongside rounded whole rupees.
 */
export function formatInrLakhCrore(inrAmount: number): string {
  const rounded = Math.round(inrAmount);
  if (rounded >= 10_000_000) {
    return `₹${(rounded / 10_000_000).toFixed(2)} crore`;
  }
  if (rounded >= 100_000) {
    return `₹${(rounded / 100_000).toFixed(2)} lakh`;
  }
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function getInrPerUsdInfo() {
  const entry = CANONICAL_EXCHANGE_RATES.india;
  return {
    rate: entry?.rate ?? 94.5,
    dateChecked: entry?.dateChecked ?? '2026-12-22',
    source: entry?.source ?? 'Needs live RBI/FX verification',
    verified: entry?.verified ?? false,
  };
}

/**
 * Destination-specific Indian passport & document overrides.
 * Only include facts confirmed from official portals or explicitly provided
 * verified briefs — leave all unverified treaties/rules flagged for review.
 */
const INDIA_DESTINATION_OVERRIDES: Record<string, DestinationNationalityOverride> = {
  thailand: {
    visaEntryRule:
      'Indian ordinary passport holders receive 30 days visa-free entry (reduced from 60 days effective 15 September 2026 per updated brief). Confirm live stay rules & return-ticket/funds proof before departure.',
    whereToApplyInHomeCountry:
      'Royal Thai Embassy (New Delhi) or Royal Thai Consulates-General (Mumbai, Kolkata, Chennai), or via the official Thai e-Visa portal.',
    documentLegalisation:
      'Thailand is NOT a member of the Hague Apostille Convention. Indian civil/police documents generally require MEA (Ministry of External Affairs) attestation followed by legalisation at the Royal Thai Embassy/Consulate in India (confirm exact document list before filing).',
    dtaaStatus: 'India–Thailand DTAA exists (needs clause-by-clause review)',
    dtaaNote:
      'Verify current treatment of pensions, bank interest, dividends, capital gains, and rental income under the India–Thailand DTAA and Thailand’s remitted-income tax rules with a cross-border Chartered Accountant before moving funds.',
    sourceLabel: 'Official Thai e-Visa / MEA Apostille & Attestation',
    sourceUrl: 'https://www.thaievisa.go.th/',
    status: 'needs_review',
  },
  portugal: {
    visaEntryRule:
      'Indian ordinary passport holders require a Schengen/national visa prior to entry (long-stay D7/D8 applications must be filed before travel).',
    whereToApplyInHomeCountry:
      'Embassy of Portugal in New Delhi / designated VFS Global Portugal Visa Application Centres in India.',
    documentLegalisation:
      'Portugal is a Hague Apostille Convention member. Indian civil documents and PCC typically require a Hague Apostille from the Ministry of External Affairs (MEA), India, plus certified translation where requested.',
    dtaaStatus: 'India–Portugal DTAA exists (needs clause-by-clause review)',
    dtaaNote:
      'Verify current pension, dividend, interest, capital gains, and rental income articles under the India–Portugal DTAA with a licensed cross-border CA/tax lawyer.',
    sourceLabel: 'MEA Apostille Portal & Portugal Embassy India',
    sourceUrl: 'https://www.mea.gov.in/apostille-menu.htm',
    status: 'needs_review',
  },
};

export interface BuyerNationalityDossierBundle {
  nationalityId: BuyerNationalityId;
  nationalityLabel: string;
  headline: string;
  disclaimer: string;
  currencySnapshot?: {
    inrPerUsd: number;
    dateChecked: string;
    fxVerified: boolean;
    singleMonthlyUSD: number;
    singleMonthlyINR: string;
    coupleMonthlyUSD: number;
    coupleMonthlyINR: string;
    singleFireCoreUSD: number;
    singleFireCoreINR: string;
    localCode: string;
    localMonthlySingle: string;
    localMonthlyCouple: string;
  };
  rows: NationalitySectionRow[];
}

/**
 * Single source of truth consumed by BOTH the website "Customised for You" tab
 * and PDF Chapter 18D. Never returns India content when nationalityId is 'none'.
 */
export function getBuyerNationalityDossierBundle(
  country: Country,
  nationalityId: BuyerNationalityId = 'none', residence?:Residence
): BuyerNationalityDossierBundle | null {
  if (isGlobalNeutralOrUnset(nationalityId)) {
    return null;
  }

  const label=getDisplayNationalityName(nationalityId);
  const shared=guidance(country,label,residence);
  if (country.id === 'thailand') {
    const rows = shared.map(row => {
      if (row.code === 'stay' && (label === 'India' || label === 'Brazil')) {
        const days = label === 'Brazil' ? 90 : 30;
        return {...row, status: 'verified' as const,
          summary: `Ordinary passport holders from ${label} may qualify for up to ${days} days for tourism under the rules effective 15 September 2026. Check the admission stamp. Long stays and work require separate permission.`,
          sourceLabel: 'Royal Thai Embassy, Bern', sourceUrl: 'https://www.thaiembassy.ch/Content/Embassy/188.html'};
      }
      return row;
    });
    if (label === 'India' || label === 'Brazil') {
      const [code, perEuro] = label === 'India' ? ['INR', 99.3505] as const : ['BRL', 6.0418] as const;
      const convert = (thb: number) => `${code} ${Math.round(thb * perEuro / 36.267).toLocaleString('en-US')}`;
      rows.push({code:'budget', category:'Budget', title:'Monthly illustration', status:'verified',
        summary:`Single THB 43,700 (about ${convert(43700)}). Couple THB 71,600 (about ${convert(71600)}). ReFIREly rounded conversions using free ECB rates for 24 Dec 2026. EUR 1 = THB 36.267 = ${code} ${perEuro}. Check bank fees separately.`,
        sourceLabel:'ECB free exchange rates', sourceUrl:'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml'});
    }
    if (label === 'India') {
      rows.push({code:'transfer',category:'India',title:'Before sending funds',status:'needs_review',
        summary:'Ask your bank which LRS limits, tax collection rules and account designations apply given your FEMA residence. Check the tax treaty separately for private pensions, public pensions and investment income with a cross-border adviser.',
        sourceLabel:'Reserve Bank of India',sourceUrl:'https://www.rbi.org.in/'});
    }
    return {nationalityId: isIndiaNationality(nationalityId) ? 'india' : nationalityId, nationalityLabel:label,
      headline:label+' passport in Thailand',
      disclaimer:'Confirm your travel purpose and legal residence with the Thai mission handling your application. Passport nationality alone does not determine tax residence or eligibility for a treaty benefit.',rows};
  }
  if (isIndiaNationality(nationalityId)) {
    const inr = getInrPerUsdInfo();
    const localFx = CANONICAL_EXCHANGE_RATES[country.id];
    const localRate = localFx?.rate;
    const localCode = localFx?.code ?? country.currency;
    const localSymbol = localFx?.symbol ?? '';

    const singleMonthlyUSD = country.costOfLiving.monthlyBudgetSingleUSD;
    const coupleMonthlyUSD = country.costOfLiving.monthlyBudgetCoupleUSD;
    const singleFireCoreUSD = singleMonthlyUSD * 12 * 25;

    const destOverride = INDIA_DESTINATION_OVERRIDES[country.id];

    const rows: NationalitySectionRow[] = [
      {
        category: 'Currency',
        code: 'a',
        title: 'INR (Lakh / Crore) Conversion Benchmark',
        summary: `Using 1 USD = ₹${inr.rate} INR (date recorded: ${inr.dateChecked}; ${
          inr.verified ? 'verified' : 'Needs live RBI/FX verification'
        }). Single monthly budget ~$${singleMonthlyUSD.toLocaleString('en-US')} (~${formatInrLakhCrore(
          singleMonthlyUSD * inr.rate
        )}); couple ~$${coupleMonthlyUSD.toLocaleString('en-US')} (~${formatInrLakhCrore(
          coupleMonthlyUSD * inr.rate
        )}). Core 25x single corpus ~$${singleFireCoreUSD.toLocaleString('en-US')} (~${formatInrLakhCrore(
          singleFireCoreUSD * inr.rate
        )}).`,
        status: inr.verified ? 'verified' : 'needs_review',
        sourceLabel: 'Reserve Bank of India (RBI) Reference Rates',
        sourceUrl: 'https://www.rbi.org.in/',
      },
      {
        category: 'Money Transfer',
        code: 'b',
        title: 'Outward Remittances (LRS for Residents vs. NRO/NRE for NRIs)',
        summary:
          'Under the RBI Liberalised Remittance Scheme (LRS), resident individuals may remit up to USD 250,000 per financial year for permitted current/capital account purposes — meaning large retirement corpora often require remittances across more than one financial year. Once status changes to NRI, different FEMA rules apply (including separate NRO repatriation limits and Form 15CA/15CB documentation; NRE/FCNR balances follow separate repatriation terms). Confirm current limits with your Authorised Dealer bank.',
        status: 'needs_review',
        sourceLabel: 'RBI Master Direction – LRS',
        sourceUrl: 'https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx',
      },
      {
        category: 'Remittance Tax',
        code: 'c',
        title: 'TCS on Foreign Remittances (Check Latest Finance Act)',
        summary:
          'As reported for FY 2026–27 (verify against the latest Finance Act / CBDT circular before remitting): no TCS applies up to ₹10 lakh per person per financial year; 20% TCS applies above ₹10 lakh for investment and maintenance remittances, while overseas tour packages follow separate treatment. TCS is not an extra final tax — it can generally be claimed as credit/refund in the Indian income tax return.',
        status: 'needs_review',
        sourceLabel: 'Income Tax Department of India',
        sourceUrl: 'https://incometaxindia.gov.in/',
      },
      {
        category: 'Home Tax Residency',
        code: 'd',
        title: 'Indian Tax Residency Rules & RNOR Status',
        summary:
          'Key physical-presence tests to review in your departure year: (1) 182-day test in a financial year; (2) 60-day plus 365-days-in-4-preceding-years test (important in the year of leaving India); (3) 120-day rule for qualifying visiting Indian citizens/PIOs with Indian-sourced income above statutory thresholds; and (4) RNOR (Resident but Not Ordinarily Resident) transitional status. Confirm exact section wording against the Income-tax Act, 2025 with a Chartered Accountant.',
        status: 'needs_review',
        sourceLabel: 'Income Tax Department – Residency & Act Text',
        sourceUrl: 'https://incometaxindia.gov.in/',
      },
      {
        category: 'Tax Treaty (DTAA)',
        code: 'e',
        title: `India–${country.name} Double Taxation Avoidance Agreement`,
        summary: destOverride
          ? `${destOverride.dtaaStatus}. ${destOverride.dtaaNote}`
          : `Whether an active India–${country.name} DTAA exists and how it allocates taxing rights for pensions, interest, dividends, capital gains, and rental income has NOT been live-verified in this build. Check the official Income Tax Department DTAA portal and consult a cross-border CA before relying on treaty relief.`,
        status: 'needs_review',
        sourceLabel: 'Income Tax Department – DTAA Portal',
        sourceUrl: 'https://incometaxindia.gov.in/pages/international-taxation/dtaa.aspx',
      },
      {
        category: 'Documents',
        code: 'f',
        title: `Apostille vs. Embassy Legalisation (${country.name})`,
        summary: destOverride
          ? destOverride.documentLegalisation
          : `Confirm whether ${country.name} is a party to the Hague Apostille Convention. Hague members accept an MEA Apostille on Indian civil/PCC records; non-Hague destinations require MEA attestation followed by legalisation at ${country.name}'s embassy/consulate in India.`,
        status: destOverride ? 'needs_review' : 'needs_review',
        sourceLabel: 'MEA India – Apostille & Attestation',
        sourceUrl: 'https://www.mea.gov.in/apostille-menu.htm',
      },
      {
        category: 'Passport & Visa',
        code: 'g',
        title: `Entry & Long-Stay Filing for Indian Passport Holders (${country.name})`,
        summary: destOverride
          ? `${destOverride.visaEntryRule} ${residence?.current && residence.current!=='India'?'Ask the consulate serving your legal residence in '+residence.current+' about filing there.':'For applications from India: '+destOverride.whereToApplyInHomeCountry}`
          : `Entry, visa-on-arrival, and long-stay filing rules for Indian ordinary passport holders visiting ${country.name} are flagged for human review against ${country.name}'s official embassy in India and the Ministry of External Affairs prior to travel.`,
        status: 'needs_review',
        sourceLabel: destOverride?.sourceLabel ?? 'MEA India – Consular / Embassy Directory',
        sourceUrl: destOverride?.sourceUrl ?? 'https://www.mea.gov.in/',
      },
      {
        category: 'Home-Country Matters',
        code: 'h',
        title: 'Indian Health Cover, Accounts & City Cost Benchmarks',
        summary:
          'Domestic Indian health insurance policies rarely cover routine living abroad — check policy territorial limits, renewal rules, and waiting periods if you return. Review NRI account redesignation (resident savings → NRO/NRE), EPF/PPF/NPS, and mutual-fund KYC compliance before becoming non-resident. Indian metro cost-of-living comparisons are omitted here until sourced from a licensed, dated dataset (Needs human review).',
        status: 'needs_review',
        sourceLabel: 'RBI FEMA FAQ & IRDAI',
        sourceUrl: 'https://www.rbi.org.in/',
      },
    ];

    return {
      nationalityId: 'india',
      nationalityLabel: 'India (Indian Passport / INR)',
      headline: `Customised India Buyer Brief for ${country.name}`,
      disclaimer:
        'Shown only because India is selected in Customised for You (never applied by default). Verify all tax, FEMA/LRS, TCS, DTAA, visa, and Income-tax Act, 2025 provisions with a licensed Indian Chartered Accountant and official portals before moving funds.',
      currencySnapshot: {
        inrPerUsd: inr.rate,
        dateChecked: inr.dateChecked,
        fxVerified: inr.verified,
        singleMonthlyUSD,
        singleMonthlyINR: formatInrLakhCrore(singleMonthlyUSD * inr.rate),
        coupleMonthlyUSD,
        coupleMonthlyINR: formatInrLakhCrore(coupleMonthlyUSD * inr.rate),
        singleFireCoreUSD,
        singleFireCoreINR: formatInrLakhCrore(singleFireCoreUSD * inr.rate),
        localCode,
        localMonthlySingle: !localRate?'Rate unavailable': `${localSymbol}${Math.round(singleMonthlyUSD * (localRate||0)).toLocaleString('en-US')} ${localCode}`,
        localMonthlyCouple: !localRate?'Rate unavailable': `${localSymbol}${Math.round(coupleMonthlyUSD * (localRate||0)).toLocaleString('en-US')} ${localCode}`,
      },
      rows:[...shared,...rows],
    };
  }

  return {nationalityId,nationalityLabel:label,headline:label+' passport in '+country.name,
    disclaimer:'Partial coverage. Verify rules with the relevant authorities before travel or a transfer. Your passport alone does not establish tax residence.',
    rows:shared};
}
