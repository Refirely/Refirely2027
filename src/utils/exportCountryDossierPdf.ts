import {austriaRoutes} from '../data/atRoutes'
import me from '../data/meExplore.json';
import {plannerSheets} from './plannerSheets';
import {getCountryNomadProfile} from '../data/countryNomadProfiles';
import {fieldNote,pathGraphic,focusLabel,supportsPaths,type Focus} from './readingPaths';
import {reviewPlans,reviewSources} from '../data/reviewBudgets';
import type {ArchiveOutput} from './archiveEdition';
import {getCountryFinanceAndTaxProfile} from '../data/countryFinancesAndTaxes';
import { jsPDF } from 'jspdf';
import jspdfAutoTable, { UserOptions } from 'jspdf-autotable';
import {
  Country,
  CommunityThread,
  ExpatMeetup,
  CountryJournalEntry,
  UserProfile,
  ShortTermVisaOption,
} from '../types';
import { getFaqsForCountry } from '../data/countryFaqs';
import { SHORT_TERM_VISA_DATABASE } from '../data/shortTermVisas';
import { getCountryTravelMobility } from '../data/countryTravelMobility';
import { getCountryHealthcareProfile } from '../data/countryHealthcare';
import { getCountryHousingProfile } from '../data/countryHousingAndRentals';
import { getCountryGastronomyProfile } from '../data/countryFoodAndGastronomy';
import {
  getCountryExpatReceptionProfile,
  getCorridorReceptionNote,
} from '../data/countryExpatReception';
import { getSoloFemaleCountryProfile } from '../data/countrySoloFemaleTravel';
import {
  getCountryEmergencyHelpProfile,
  resolveEmbassyHelpForNationality,
} from '../data/countryEmergencyHelp';
import { getCountryDossierFreshness } from './dossierFreshness';
import { getCountryDossierDetail } from '../data/countryDossierDetails';
import {
  CANONICAL_EXCHANGE_RATES,
  getTravelAdvisoryForCountry,
  getRoadSafetyForCountry,
  getLocalRideAppsText,
  getDossierLicenseAudit,
  findPdfPlaceholders,
} from '../data/dossierDataRegistry';
import {
  loadRequiredScriptFonts,
  getPdfFontForText,
  stripUnsupportedNonLatin,
  hasUnsupportedCjkScript,
} from './pdfScriptFonts';
import {
  BuyerNationalityId,
  getBuyerNationalityDossierBundle,
  getDisplayNationalityName,
} from '../data/buyerNationalityProfiles';
import { generateBrandSvgString } from './exportBrandLogo';
import {
  RenderedVisualAsset,
  renderCountryHeroBanner,
  renderSuitabilityRadarChart,
  renderVisaTimelineAndIncomeChart,
  renderShortTermVisasChart,
  renderHealthcareGaugeTrio,
  renderCashProcedureComparisonChart,
  renderBudgetDonutAndTiersChart,
  renderRentComparisonChart,
  renderFireLongevityChart,
  renderFoodVisualInfographic,
  renderSafetyMetersInfographic,
  renderClimateComboChart,
  renderExpatHubsBarChart,
  renderDemographicsInfographic,
  renderReceptionWarmthBanner,
  renderRoadmapGanttChart,
} from './pdfVisualCharts';

export interface DossierExportOptions {
  includeExecutiveSummary: boolean;
  includePersonalReadinessAndJournal: boolean;
  includeVisaAndLegal: boolean;
  includeShortTermVisas: boolean;
  includeHealthcareAndInsurance?: boolean;
  includeCostAndBudget: boolean;
  includeHousingAndRentals?: boolean;
  includeFIREModeling?: boolean;
  includeFoodAndGastronomy?: boolean;
  includeTravelAndMobility: boolean;
  includeClimateAndTowns: boolean;
  includeDemographicsAndLifestyle: boolean;
  includeDiscreetNightlife: boolean;
  includeRelocationFaqs: boolean;
  includeCommunityAndMeetups: boolean;
  includeEmergencyHelpAndEmbassy?: boolean;
  includeCustomisedForYou?: boolean;
}

export interface DossierExportContext {
  focus?:Focus;
  indexOnly?: (rows:string[][],pages:number)=>void;
  country: Country;
  userProfile?: UserProfile;
  isAuthenticated?: boolean;
  currentUserId?: string;
  journalEntry?: CountryJournalEntry;
  threads: CommunityThread[];
  meetups: ExpatMeetup[];
  options: DossierExportOptions;
  /** When true (default for Admin / Gumroad exports), removes personal name, email, exact timestamp, and all user-personalized content. */
  commercialEdition?: boolean;
  /** Optional buyer nationality profile for Chapter 18D (defaults to 'none' / Global Neutral). */
  buyerNationality?: BuyerNationalityId;
  residence?: import('../data/relocation').Residence;
}

/**
 * Sanitizes text for PDF rendering so emojis do not garble layout while
 * preserving Latin-1 accents and all bundled Noto Sans local scripts
 * (Thai, Devanagari, Arabic, Khmer, Lao, Myanmar, etc.).
 */
function sanitizePdfText(input: string | undefined | null): string {
  if (!input) return '';
  const normalized = input
    .replace(/€/g, 'EUR ')
    .replace(/£/g, 'GBP ')
    .replace(/฿/g, 'THB ')
    .replace(/₱/g, 'PHP ')
    .replace(/₫/g, 'VND ')
    .replace(/₡/g, 'CRC ')
    .replace(/¥/g, 'JPY ')
    .replace(/₹/g, 'INR ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, ' - ')
    .replace(/–/g, '-')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
    .replace(/✓/g, '[Yes]')
    .replace(/♂/g, 'M')
    .replace(/♀/g, 'F')
    .replace(/→/g, '->')
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
  return stripUnsupportedNonLatin(normalized).replace(/\s+/g, ' ').trim();
}

import {meRoutes} from '../data/meRoutes'
export function getStructuredVisaRows(c: Country) {
 if(c.id==='montenegro')return [
 ['Property','Assessment and title','Check taxable base, ownership share and exemptions before purchase.'],
 ['Remote work','Foreign business','Verify earned income, foreign registration and electronic work.'],
 ['Time limit','Ordinary residence',me.timing],
 ['Work rights','Separate test','Confirm permission for any local employment.'],
 ['Permanent residence','Ordinary five-year test','Check absences and eligible periods. No automatic approval.'],
 ['Pensions','Individual classification','Check source, scheme and treaty treatment.']
 ]
  const ageReq =
    c.id === 'thailand'
      ? 'Age 50+ for Non-O / O-A / O-X / LTR Wealthy Pensioner (under-50s: see DTV / Privilege / LTR-WFT note)'
      : c.id === 'malaysia'
      ? 'Age 25+ (Federal MM2H), Age 21+ (SEZ / Forest City), or Age 30+ (Sarawak S-MM2H); 90-day stay waived at 50+'
      : c.id === 'philippines'
      ? 'Age 40+ (SRRV Classic & Courtesy; higher deposits for ages 40-49 vs. 50+)'
      : 'Any age with qualifying passive pension / investment income';

  const singleIncome =
    c.id === 'portugal'
      ? `EUR 970/mo (~$${c.visa.minimumIncomeUSD.toLocaleString('en-US')} USD, planning estimate)`
      : c.id === 'thailand'
      ? 'Non-O/O-A: 65,000 THB/mo (~$1,800) OR 800k THB deposit. LTR Pensioner: US$80,000/yr passive (or US$40,000/yr + US$250,000 invested in TH)'
      : `$${c.visa.minimumIncomeUSD.toLocaleString('en-US')} USD / month`;
  const coupleIncome =
    c.id === 'portugal'
      ? 'EUR 1,455/month for two adults at 150% of the example baseline (about USD 1,540)'
      : c.id === 'thailand'
      ? 'Non-O/O-A: Separate 800k THB or 65k THB/mo per adult applicant (dependent Non-O option if married to primary visa holder)'
      : c.id === 'spain'
      ? `$${Math.round(c.visa.minimumIncomeUSD * 1.25).toLocaleString('en-US')} USD / mo (+100% IPREM for spouse)`
      : c.id === 'costa-rica' || c.id === 'panama'
      ? `$${c.visa.minimumIncomeUSD.toLocaleString('en-US')} USD / mo (covers spouse)`
      : `$${Math.round(c.visa.minimumIncomeUSD * 1.3).toLocaleString('en-US')} USD / mo (+30% dependent buffer)`;

  const bankBuffer =
    c.id === 'thailand'
      ? 'Non-O/O-A: 800,000 THB (~$22,000-$22,500) in Thai bank. LTR lower tier: $250k TH investment. DTV: 500,000 THB liquid proof'
      : c.id === 'portugal'
      ? 'Annual illustration at 12 months: EUR 11,640 single or EUR 17,460 couple. Confirm the evidence required.'
      : c.id === 'spain'
      ? 'Proof of EUR 28,800/yr savings if applying via lump-sum solvency'
      : c.id === 'philippines'
      ? '$10,000 USD time deposit with $800 pension, or $20,000 deposit'
      : c.id === 'malaysia'
      ? 'RM 150,000 (~$35,000 USD) fixed deposit for Sarawak MM2H'
      : 'Sufficient liquid funds to establish household (~$5,000-$10,000 buffer)';

  const initialDuration =
    c.id === 'panama'
      ? 'Indefinite (Direct Permanent Residency upon approval)'
      : c.id === 'portugal'
      ? 'Check the visa entry period separately from the residence permit expiry date.'
      : c.id === 'spain'
      ? '1 Year (Non-Lucrative Resident Visa)'
      : c.id === 'costa-rica'
      ? '2 Years (Temporary Residency)'
      : c.id === 'france'
      ? '1 Year (VLS-TS Visiteur)'
      : c.id === 'thailand'
      ? '1 Year renewable (or 10 Years with LTR)'
      : '1 to 2 Years renewable';

  const renewalCadence =
    c.id === 'panama'
      ? 'Permanent status; valid for life with biennial entry'
      : c.id === 'portugal'
      ? 'Confirm renewal deadlines and permanent residence criteria with AIMA. Naturalisation is a separate IRN process.'
      : c.id === 'spain' || c.id === 'france' || c.id === 'greece' || c.id === 'italy'
      ? 'Renewable every 2-3 years; eligible for EU Long-Term Permanent Residency after 5 years'
      : c.id === 'costa-rica'
      ? 'Renewable every 2 years; eligible for Permanent Residency after 3 years'
      : c.id === 'thailand'
      ? 'Renewable annually indefinitely at local immigration'
      : 'Renewable every 1-2 years; pathway to PR after 3-5 years';

  const stayRequirement =
    c.id === 'portugal'
      ? 'Check permitted absences, exceptions and advance notification requirements with AIMA before extended travel.'
      : c.id === 'spain'
      ? '183 days per year to maintain residency renewals'
      : c.id === 'panama'
      ? 'Visit Panama at least once every 24 months'
      : c.id === 'costa-rica'
      ? 'At least 1 day per calendar year in Costa Rica'
      : c.id === 'thailand'
      ? 'No min. stay for renewal; TM.30 & 90-day report in-country. Visa-exempt tourist stay: 30 days (cut from 60 Sep 15, 2026)'
      : 'Minimum 3 to 6 months annually to preserve renewal eligibility';

  const workRights =
    c.id === 'portugal'
      ? 'D7 applicants document qualifying passive income. D8 addresses remote work. Check the actual authorisation before accepting employment.'
      : c.visa.allowedToWork
      ? 'Remote digital work, passive investments, and overseas client freelancing permitted'
      : 'Strictly passive income only (pensions, dividends, rental income); local employment prohibited';

  const medicalReq =
    c.id === 'spain'
      ? 'Spanish private policy with zero copays and zero deductibles (Sanitas, Adeslas)'
      : c.id === 'costa-rica'
      ? 'Mandatory enrollment in CAJA universal healthcare upon residency grant'
      : c.id === 'thailand'
      ? 'O-A: 3M THB (~$100k) Thai-compliant policy. LTR: $50k+ ins., Thai SS, or $100k deposit (12+ mos). In-country Non-O: none mandated'
      : 'Comprehensive private medical insurance covering hospitalization & repatriation';

  const backgroundDocs =
    c.id === 'thailand'
      ? 'O-A / LTR: Criminal background check + medical cert. DTV: Criminal record certificate MANDATORY since Aug 31, 2026 (plus 500k THB funds & activity proof)'
      : 'Police clearance and civil records as required by the relevant consulate';

  const plan=reviewPlans[c.id];
  if(plan)return [
   ['Route',c.visa.retirementVisaName,plan.note],
   ...c.visa.keyRequirements.slice(1).map((item,i)=>['Check '+(i+1),'Before application',item]),
   ['Tax residence','Review separately',c.visa.taxStatus],
   ['Longer stays','Confirm renewal terms',c.visa.pathwayToPR]
  ];
  if(c.id==='thailand')return [
    ['Application','Non-Immigrant O-A','For retirement. Confirm the mission handling your residence.'],
    ['Minimum age','50 years','Check the O route or LTR separately.'],
    ['Monthly income','THB 65,000','Bern example. Paris requires EUR 2,000 monthly.'],
    ['Bank alternative','THB 800,000','Bern example. Paris asks for EUR 24,000 in accessible funds over three months.'],
    ['Health cover','USD 100,000 or THB 3 million','Check wording and insurer with the filing post.'],
    ['Documents','Police and medical certificates','Check validity and legalisation before filing.'],
    ['Employment','No work on O-A','Remote activities need separate permission.'],
    ['Deposit extension','THB 800,000 in Thailand','Two months before filing and three after approval. Then keep THB 400,000 or more.'],
    ['Address','Confirm reports with Immigration','Keep filing receipts and check departure requirements.'],
    ['Tax','Count days separately','180 days or more can trigger tax residence.']
  ];
  if(c.id==='spain')return [
    ['Eligibility','Non-working residence','Check the separate EU and family routes first.'],
    ['Main applicant','EUR 2,400 per month','400% of the 2026 monthly IPREM of EUR 600.'],
    ['Each dependent','Add EUR 600 per month','Two adults need EUR 3,000 per month.'],
    ['Means for one year','EUR 28,800 single or EUR 36,000 for two','Prove sufficient funds for the whole period.'],
    ['Initial authorisation','One year','Apply at the consulate for your place of residence.'],
    ['Renewal','Normally two years','Check duration and means under article 64.'],
    ['Effective residence','Over 183 days in the calendar year for renewal','Tax residence has additional tests.'],
    ['Work','No employment or professional activity','Remote workers need another route.'],
    ['Health','Accepted public or equivalent insurance','Confirm full terms before purchase.'],
    ['Long-term status','Normally five years of continuous legal residence','Separate rules apply to citizenship.']
  ];
  return [
    ['Minimum Age Eligibility', ageReq, 'Primary applicant requirement'],
    ['Single Applicant Income', singleIncome, 'Verifiable pension, Social Security, or passive income'],
    ['Couple / Spouse Income', coupleIncome, 'Combined household requirement including spouse'],
    ['Bank Deposit / Reserve Buffer', bankBuffer, 'Held in local or accessible bank account'],
    ['Initial Visa Validity', initialDuration, `Processing time ~${c.visa.processingMonths} months`],
    ['Renewal & PR Timeline', renewalCadence, c.visa.pathwayToPR],
    ['Minimum Physical Stay', stayRequirement, 'Tax warning: >183 days OR habitual dwelling can trigger residency; no visa exempts you'],
    ['Employment & Work Rights', workRights, c.id === 'portugal' ? 'D7 qual.: passive; Art. 83 permit allows work' : c.visa.allowedToWork ? 'Remote work friendly' : 'Passive income only'],
    ['Health Insurance Mandate', medicalReq, c.id==="portugal"?"Individual quote required. Budget reserve only.":`Est. ~$${c.costOfLiving.healthcareMonthlyUSD}/mo private policy`],
    ['Security & Clearances', backgroundDocs, 'Must be translated and apostilled'],
  ];
}

export function getShortTermVisasForCountry(country: Country): ShortTermVisaOption[] {
  const rows:ShortTermVisaOption[] = (
    SHORT_TERM_VISA_DATABASE[country.id] || [
      {
        id: `${country.id}-tourist`,
        name: `${country.name} Standard Tourist Entry Waiver`,
        category: 'Tourist & Scouting Stay',
        duration: '90 Days',
        financialRequirement: 'Proof of onward travel and economic solvency (~$50/day)',
        incomeThresholdUSD: 0,
        allowedActivities: 'Tourism, seasonal scouting, viewing property rentals. No domestic employment.',
        processingMethod: 'Visa waiver stamp on arrival for Western passport holders.',
        processingTime: 'Instant on entry',
        estimatedCost: 'Free ($0)',
        idealFor: 'Retirees exploring local cities and climate before submitting formal residency.',
        keyConditions: ['Return or onward plane ticket required.', 'Valid passport for 6 months.'],
      },
      {
        id: `${country.id}-visitor`,
        name: `${country.name} Temporary Visitor Permit`,
        category: 'Temporary Visitor (VLS)',
        duration: '1 Year Renewable',
        financialRequirement: `Proof of $${country.visa.minimumIncomeUSD.toLocaleString('en-US')} USD/mo self-sufficiency`,
        incomeThresholdUSD: country.visa.minimumIncomeUSD,
        allowedActivities: 'Extended independent living, studying, culture. Work prohibited.',
        processingMethod: 'Consular submission before travel.',
        processingTime: '30 to 60 days',
        estimatedCost: '~$100-$200 USD',
        idealFor: 'Retirees seeking a 12-month trial stay without immediate permanent immigration commitments.',
        keyConditions: ['Comprehensive private health insurance required.'],
      },
    ]
  );
  return country.id==='austria'?austriaRoutes():country.id==='montenegro'?meRoutes():rows
}

let cachedLogoDataUrl: string | null = null;
let cachedIconDataUrl: string | null = null;
let brandAssetsPromise: Promise<{ logoDataUrl: string | null; iconDataUrl: string | null }> | null = null;

function rasterizeSvgToPngDataUrl(svgString: string, width: number, height: number): Promise<string | null> {
  return new Promise(resolve => {
    if (typeof window === 'undefined') {
      resolve(null);
      return;
    }
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function loadImageAsDataUrl(url: string): Promise<string | null> {
  return new Promise(resolve => {
    if (typeof window === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const context = canvas.getContext('2d');
        if (!context) {
          resolve(null);
          return;
        }
        context.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

const FONT_TTF_MAP: Record<string, { regular: string; bold: string; italic?: string }> = {
  Outfit: {
    regular: '/fonts/Outfit-Regular.ttf',
    bold: '/fonts/Outfit-Bold.ttf',
    italic: '/fonts/Figtree-Italic.ttf',
  },
  Figtree: {
    regular: '/fonts/Figtree-Regular.ttf',
    bold: '/fonts/Figtree-Bold.ttf',
    italic: '/fonts/Figtree-Italic.ttf',
  },
  Urbanist: {
    regular: 'https://fonts.gstatic.com/s/urbanist/v18/L0xjDF02iFML4hGCyOCpRdycFsGxSrqDyx4fFg.ttf',
    bold: 'https://fonts.gstatic.com/s/urbanist/v18/L0xjDF02iFML4hGCyOCpRdycFsGxSrqDLBkfFg.ttf',
  },
  'Nunito Sans': {
    regular:
      'https://fonts.gstatic.com/s/nunitosans/v19/pe1mMImSLYBIv1o4X1M8ce2xCx3yop4tQpF_MeTm0lfGWVpNn64CL7U8upHZIbMV51Q42ptCp5F5bxqqtQ1yiU4G1ilntA.ttf',
    bold:
      'https://fonts.gstatic.com/s/nunitosans/v19/pe1mMImSLYBIv1o4X1M8ce2xCx3yop4tQpF_MeTm0lfGWVpNn64CL7U8upHZIbMV51Q42ptCp5F5bxqqtQ1yiU4GMS5ntA.ttf',
  },
  'DM Sans': {
    regular: 'https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxhTg.ttf',
    bold: 'https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwARZthTg.ttf',
  },
  Quicksand: {
    regular: 'https://fonts.gstatic.com/s/quicksand/v37/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkM0o18E.ttf',
    bold: 'https://fonts.gstatic.com/s/quicksand/v37/6xK-dSZaM9iE8KbpRA_LJ3z8mH9BOJvgkBgv18E.ttf',
  },
  Sora: {
    regular: 'https://fonts.gstatic.com/s/sora/v17/xMQOuFFYT72X5wkB_18qmnndmSdSnn-K.ttf',
    bold: 'https://fonts.gstatic.com/s/sora/v17/xMQOuFFYT72X5wkB_18qmnndmSe1mX-K.ttf',
  },
  Manrope: {
    regular: 'https://fonts.gstatic.com/s/manrope/v23/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk79FO_F.ttf',
    bold: 'https://fonts.gstatic.com/s/manrope/v23/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk4aE-_F.ttf',
  },
  'Plus Jakarta Sans': {
    regular: 'https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_qU7NSg.ttf',
    bold: 'https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_TknNSg.ttf',
  },
  Inter: {
    regular: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf',
    bold: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf',
  },
};

export interface ActivePdfTypographyInfo {
  displayFont: string;
  bodyFont: string;
  label: string;
  regularUrl: string;
  boldUrl: string;
  italicUrl: string;
}

export function getActivePdfTypographyInfo(): ActivePdfTypographyInfo {
  let displayFont = 'Outfit';
  let bodyFont = 'Figtree';

  if (typeof window !== 'undefined') {
    try {
      const savedRaw = localStorage.getItem('refirely_typography_theme_v1');
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        const extractPrimaryFont = (cssStr: string | undefined, fallback: string) => {
          if (!cssStr) return fallback;
          const first = cssStr.split(',')[0].replace(/["']/g, '').trim();
          return first || fallback;
        };
        displayFont = extractPrimaryFont(parsed.displayCss, 'Outfit');
        bodyFont = extractPrimaryFont(parsed.bodyCss, 'Figtree');
      }
    } catch {
      // default to Outfit + Figtree
    }
  }

  const displayEntry = FONT_TTF_MAP[displayFont] || FONT_TTF_MAP.Outfit;
  const bodyEntry = FONT_TTF_MAP[bodyFont] || FONT_TTF_MAP.Figtree;

  return {
    displayFont,
    bodyFont,
    label: `${displayFont} + ${bodyFont}`,
    regularUrl: bodyEntry.regular,
    boldUrl: displayEntry.bold,
    italicUrl: bodyEntry.italic || '/fonts/Figtree-Italic.ttf',
  };
}

const fontBase64Cache = new Map<string, string>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  return Buffer.from(buffer).toString('base64');
}

async function fetchFontAsBase64(url: string, fallbackUrl?: string): Promise<string | null> {
  if (fontBase64Cache.has(url)) {
    return fontBase64Cache.get(url)!;
  }
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 1000) throw new Error('Invalid font buffer');
    const b64 = arrayBufferToBase64(buf);
    fontBase64Cache.set(url, b64);
    return b64;
  } catch {
    if (fallbackUrl && fallbackUrl !== url) {
      return fetchFontAsBase64(fallbackUrl);
    }
    return null;
  }
}

export async function preloadPdfTypographyFonts(): Promise<{
  regularB64: string | null;
  boldB64: string | null;
  italicB64: string | null;
  info: ActivePdfTypographyInfo;
}> {
  const info = getActivePdfTypographyInfo();
  const [regularB64, boldB64, italicB64] = await Promise.all([
    fetchFontAsBase64(info.regularUrl, '/fonts/Figtree-Regular.ttf'),
    fetchFontAsBase64(info.boldUrl, '/fonts/Outfit-Bold.ttf'),
    fetchFontAsBase64(info.italicUrl, '/fonts/Figtree-Italic.ttf'),
  ]);
  return { regularB64, boldB64, italicB64, info };
}

export function preloadDossierBrandAssets(): Promise<{
  logoDataUrl: string | null;
  iconDataUrl: string | null;
}> {
  // Also warm up the active TTF font cache in parallel
  if (typeof window !== 'undefined') {
    preloadPdfTypographyFonts().catch(() => {});
  }
  if (cachedLogoDataUrl && cachedIconDataUrl) {
    return Promise.resolve({ logoDataUrl: cachedLogoDataUrl, iconDataUrl: cachedIconDataUrl });
  }
  if (!brandAssetsPromise) {
    brandAssetsPromise = Promise.all([
      rasterizeSvgToPngDataUrl(generateBrandSvgString('horizontal-transparent'), 1200, 410).then(
        res => res || loadImageAsDataUrl('/assets/aistudio/refirely-logo.png')
      ),
      rasterizeSvgToPngDataUrl(generateBrandSvgString('square-emblem'), 256, 256).then(
        res => res || loadImageAsDataUrl('/assets/aistudio/refirely-icon.png')
      ),
    ]).then(([logo, icon]) => {
      cachedLogoDataUrl = logo;
      cachedIconDataUrl = icon;
      return { logoDataUrl: logo, iconDataUrl: icon };
    });
  }
  return brandAssetsPromise;
}

if (typeof window !== 'undefined') {
  preloadDossierBrandAssets();
}

export async function generateCountryDossierPdf(ctx: DossierExportContext, staging?:ArchiveOutput): Promise<void> {
  const M=ctx.country.id==='montenegro'?me.planning:undefined
  if(M)ctx={...ctx,country:{...ctx.country,visa:{...ctx.country.visa,retirementVisaName:me.route,
    keyRequirements:[me.cards['ME-002'].text,me.cards['ME-003'].text,me.cards['ME-004'].text],
    pathwayToPR:'Check qualifying periods, absences and the conditions for permanent residence.',taxStatus:'Check pension source, residence and treaty before estimating net income.'}}}
  const paths=supportsPaths(ctx.country.id);
  const focus=paths?(ctx.focus??'both'):'both';
  const {
    country,
    userProfile,
    isAuthenticated,
    currentUserId,
    journalEntry,
    threads,
    meetups,
    options,
    commercialEdition = false,
    buyerNationality = 'none',
  } = ctx;
  const isSignedInMember = !commercialEdition && Boolean(isAuthenticated && currentUserId !== 'guest');
  const includeHealthcare = options.includeHealthcareAndInsurance ?? true;
  const includeEmergencyHelp = options.includeEmergencyHelpAndEmbassy ?? true;
  const selectedTargetNationality = getDisplayNationalityName(buyerNationality);
  const includeCustomisedForYou =
    Boolean(selectedTargetNationality) && (options.includeCustomisedForYou ?? !commercialEdition);
  const freshness = getCountryDossierFreshness(country.id, country.name, country.lastVerified, staging);
  const verifiedDateFormatted = freshness.lastCollectedDate;
  const [{ logoDataUrl, iconDataUrl }, fontBundle, heroBanner] = await Promise.all([
    preloadDossierBrandAssets(),
    preloadPdfTypographyFonts(),
    renderCountryHeroBanner(country).catch(() => null),
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: `${country.name} Master Retirement & Relocation Dossier`,
    subject: `${country.name} relocation, visa, healthcare, cost-of-living & FIRE guide`,
    author: 'ReFIREly Global Relocation Intelligence',
    creator: 'ReFIREly.com',
  });

  // Register the website's active modern typography (Outfit Bold + Figtree Regular/Italic or active FontThemeStudio preset)
  let customFontLoaded = false;
  const PDF_FONT_FAMILY = 'RefirelyModern';
  try {
    if (fontBundle.regularB64 && fontBundle.boldB64) {
      doc.addFileToVFS('RefirelyModern-Regular.ttf', fontBundle.regularB64);
      doc.addFont('RefirelyModern-Regular.ttf', PDF_FONT_FAMILY, 'normal');

      doc.addFileToVFS('RefirelyModern-Bold.ttf', fontBundle.boldB64);
      doc.addFont('RefirelyModern-Bold.ttf', PDF_FONT_FAMILY, 'bold');

      const italicData = fontBundle.italicB64 || fontBundle.regularB64;
      doc.addFileToVFS('RefirelyModern-Italic.ttf', italicData);
      doc.addFont('RefirelyModern-Italic.ttf', PDF_FONT_FAMILY, 'italic');
      doc.addFont('RefirelyModern-Bold.ttf', PDF_FONT_FAMILY, 'bolditalic');

      customFontLoaded = true;
    }
  } catch (e) {
    console.warn('Custom PDF font registration fallback to standard sans:', e);
  }

  // Transparently upgrade all doc.setFont('helvetica', ...) calls to use our registered modern website font
  const originalSetFont = doc.setFont.bind(doc);
  doc.setFont = ((fontName: string, fontStyle?: string, fontWeight?: string | number) => {
    const targetFont =
      customFontLoaded && (!fontName || fontName.toLowerCase() === 'helvetica')
        ? PDF_FONT_FAMILY
        : fontName;
    return originalSetFont(targetFont, fontStyle, fontWeight);
  }) as typeof doc.setFont;

  if (customFontLoaded) {
    doc.setFont(PDF_FONT_FAMILY, 'normal');
  }

  // Lazy-load any Noto Sans local script fonts required for this country (Thai, Devanagari, Arabic, etc.)
  const dossierDetailForScan = getCountryDossierDetail(country);
  const preflightCorpusSegments = [
    { section: 'Country Overview', text: `${country.name} ${country.region} ${country.language} ${country.tagline} ${country.overview}` },
    { section: 'Visa Profile', text: `${country.visa.retirementVisaName} ${country.visa.pathwayToPR} ${country.visa.taxStatus} ${country.visa.keyRequirements.join(' ')}` },
    { section: 'Lifestyle & Community', text: `${country.lifestyle.healthcareSummary} ${country.lifestyle.publicHealthcareAccess} ${country.lifestyle.expatCommunitySize}` },
    { section: 'Cities', text: country.topCities.map(c => `${c.name} ${c.vibe} ${c.highlight}`).join(' ') },
    { section: 'Key Rules', text: (dossierDetailForScan.keyRuleRows || []).map(r => `${r.topic} ${r.summary} ${r.caveat}`).join(' ') },
    { section: 'Demographics', text: `${country.demographics.datingCultureSummary} ${country.demographics.socialAtmosphere}` },
  ];

  const placeholderHits = findPdfPlaceholders(preflightCorpusSegments);
  if (placeholderHits.length > 0) {
    const summary = placeholderHits
      .slice(0, 5)
      .map(h => `[${h.section}] ${h.label}: "${h.snippet}"`)
      .join('\n');
    throw new Error(
      `PDF export blocked: unresolved editorial placeholder(s) found for ${country.name}.\n${summary}\nPlease resolve these before exporting.`
    );
  }

  const fullScriptSample = preflightCorpusSegments.map(s => s.text).join(' ');
  const loadedScriptIds = await loadRequiredScriptFonts(doc, fullScriptSample);
  if (hasUnsupportedCjkScript(fullScriptSample)) {
    console.warn(
      `[ReFIREly PDF] CJK characters detected in ${country.name} dossier; Noto Sans CJK TTF is not yet bundled in /public/fonts/noto/.`
    );
  }

  // Transparently switch font when rendering strings containing loaded local scripts (e.g., Thai, Devanagari, Arabic)
  const originalDocText = doc.text.bind(doc);
  doc.text = ((text: string | string[], x: number, y: number, options?: any, transform?: any) => {
    const sample = Array.isArray(text) ? text.join(' ') : String(text ?? '');
    const activeBase = customFontLoaded ? PDF_FONT_FAMILY : 'helvetica';
    const scriptFont = getPdfFontForText(sample, activeBase, loadedScriptIds);
    const prevFont = doc.getFont();
    if (scriptFont !== activeBase && prevFont?.fontName !== scriptFont) {
      originalSetFont(scriptFont, prevFont?.fontStyle || 'normal');
      const out = originalDocText(text as any, x, y, options, transform);
      originalSetFont(prevFont.fontName, prevFont.fontStyle || 'normal');
      return out;
    }
    return originalDocText(text as any, x, y, options, transform);
  }) as typeof doc.text;

  // Helper to round sharp corners of any drawn rectangle using white exterior Bezier corner fillets
  // plus a crisp outer rounded border stroke. Handles multi-page table breaks flawlessly.
  const applyRoundedTableFrame = (
    d: jsPDF,
    x: number,
    y: number,
    w: number,
    h: number,
    radius = 2.6,
    borderRgb: [number, number, number] = [203, 213, 225]
  ) => {
    if (w < 6 || h < 6) return;
    const r = Math.min(radius, w / 2 - 0.5, h / 2 - 0.5);
    const k = 0.5522847498;
    const b = 0.25; // tiny outer bleed so zero sharp pixel fringe shows

    const drawMaskTriangle = (
      startX: number,
      startY: number,
      segments: Array<number[]>
    ) => {
      d.setFillColor(255, 255, 255);
      d.lines(segments, startX, startY, [1, 1], 'F', true);
    };

    // Top-left exterior corner fillet
    drawMaskTriangle(x - b, y - b, [
      [r + b, 0],
      [0, b],
      [-r * k, 0, -r, r - r * k, -r, r],
      [-b, 0],
    ]);
    // Top-right exterior corner fillet
    drawMaskTriangle(x + w + b, y - b, [
      [-(r + b), 0],
      [0, b],
      [r * k, 0, r, r - r * k, r, r],
      [b, 0],
    ]);
    // Bottom-right exterior corner fillet
    drawMaskTriangle(x + w + b, y + h + b, [
      [-(r + b), 0],
      [0, -b],
      [r * k, 0, r, -(r - r * k), r, -r],
      [b, 0],
    ]);
    // Bottom-left exterior corner fillet
    drawMaskTriangle(x - b, y + h + b, [
      [r + b, 0],
      [0, -b],
      [-r * k, 0, -r, -(r - r * k), -r, -r],
      [-b, 0],
    ]);

    // Crisp outer rounded border sealing all 4 corners smoothly
    d.setDrawColor(borderRgb[0], borderRgb[1], borderRgb[2]);
    d.setLineWidth(0.32);
    d.roundedRect(x, y, w, h, r, r, 'S');
  };

  // Wrapper around jspdfAutoTable so every table across the entire PDF uses the active modern font,
  // softer modern spacing, hairline inner dividers, and clean rounded corners on every page slice.
  const autoTable = (d: jsPDF, tableOptions: UserOptions) => {
    const activeFont = customFontLoaded ? PDF_FONT_FAMILY : 'helvetica';
    const userDidDrawCell = tableOptions.didDrawCell;
    const sliceBounds = new Map<
      number,
      { minX: number; minY: number; maxX: number; maxY: number }
    >();
    const rawHeadFill = tableOptions.headStyles?.fillColor;
    const borderRgb: [number, number, number] =
      Array.isArray(rawHeadFill) && rawHeadFill.length === 3
        ? [
            Math.min(220, Math.round(rawHeadFill[0] * 0.25 + 190)),
            Math.min(225, Math.round(rawHeadFill[1] * 0.25 + 190)),
            Math.min(235, Math.round(rawHeadFill[2] * 0.25 + 190)),
          ]
        : [203, 213, 225];

    const res = jspdfAutoTable(d, {
      ...tableOptions,
      tableLineWidth: 0,
      alternateRowStyles: {
        fillColor: [248, 250, 252],
        ...(tableOptions.alternateRowStyles || {}),
      },
      styles: {
        font: activeFont,
        lineColor: [226, 232, 240],
        lineWidth: 0.16,
        ...(tableOptions.styles || {}),
      },
      headStyles: {
        font: activeFont,
        fontStyle: 'bold',
        lineWidth: 0,
        cellPadding: tableOptions.headStyles?.cellPadding ?? 2.2,
        ...(tableOptions.headStyles || {}),
      },
      bodyStyles: {
        font: activeFont,
        ...(tableOptions.bodyStyles || {}),
      },
      didParseCell: data => {
        if (loadedScriptIds.size > 0) {
          const cellText = Array.isArray(data.cell.text) ? data.cell.text.join(' ') : String(data.cell.text ?? '');
          const cellFont = getPdfFontForText(cellText, activeFont, loadedScriptIds);
          if (cellFont !== activeFont) {
            data.cell.styles.font = cellFont;
          }
        }
        if (tableOptions.didParseCell) tableOptions.didParseCell(data);
      },
      didDrawCell: data => {
        const absPage =
          (data.doc as any)?.internal?.getCurrentPageInfo?.()?.pageNumber ||
          d.getNumberOfPages();
        const b = sliceBounds.get(absPage) || {
          minX: Infinity,
          minY: Infinity,
          maxX: -Infinity,
          maxY: -Infinity,
        };
        b.minX = Math.min(b.minX, data.cell.x);
        b.minY = Math.min(b.minY, data.cell.y);
        b.maxX = Math.max(b.maxX, data.cell.x + data.cell.width);
        b.maxY = Math.max(b.maxY, data.cell.y + data.cell.height);
        sliceBounds.set(absPage, b);
        if (userDidDrawCell) userDidDrawCell(data);
      },
    });

    // Apply smooth rounded outer mask & border to every rendered slice of this table
    if (sliceBounds.size > 0) {
      const currentPageInfo = (d as any).internal.getCurrentPageInfo?.();
      const restorePageNum = currentPageInfo?.pageNumber || d.getNumberOfPages();
      sliceBounds.forEach((b, pNum) => {
        d.setPage(pNum);
        applyRoundedTableFrame(
          d,
          b.minX,
          b.minY,
          b.maxX - b.minX,
          b.maxY - b.minY,
          2.6,
          borderRgb
        );
      });
      d.setPage(restorePageNum);
    }

    return res;
  };

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let currentY = 20;

  // Multi-Colored Luminous Design Theme Palette (Teal / Emerald / Indigo / Violet / Amber / Rose)
  const BRAND_NAVY: [number, number, number] = [15, 23, 42]; // #0f172a Slate/Indigo Dark
  const TEAL_600: [number, number, number] = [13, 148, 136]; // #0d9488
  const EMERALD_700: [number, number, number] = [4, 120, 87]; // #047857
  const INDIGO_600: [number, number, number] = [79, 70, 229]; // #4f46e5
  const INDIGO_900: [number, number, number] = [30, 27, 75]; // #1e1b4b
  const VIOLET_600: [number, number, number] = [124, 58, 237]; // #7c3aed
  const AMBER_600: [number, number, number] = [217, 119, 6]; // #d97706
  const SAFFRON: [number, number, number] = [234, 88, 12]; // #ea580c
  const ROSE_600: [number, number, number] = [225, 29, 72]; // #e11d48

  const SLATE_900: [number, number, number] = [15, 23, 42];
  const SLATE_700: [number, number, number] = [51, 65, 85];
  const SLATE_600: [number, number, number] = [71, 85, 105];
  const SLATE_300: [number, number, number] = [203, 213, 225];
  const SLATE_200: [number, number, number] = [226, 232, 240];

  // Soft Luminous Card Fills
  const TEAL_LIGHT: [number, number, number] = [240, 253, 250]; // #f0fdfa
  const INDIGO_LIGHT: [number, number, number] = [238, 242, 255]; // #eef2ff
  const VIOLET_LIGHT: [number, number, number] = [245, 243, 255]; // #f5f3ff
  const AMBER_LIGHT: [number, number, number] = [255, 251, 235]; // #fffbeb
  const ORANGE_LIGHT: [number, number, number] = [255, 247, 237]; // #fff7ed
  const ROSE_LIGHT: [number, number, number] = [255, 241, 242]; // #fff1f2

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const tzOffsetMin = -now.getTimezoneOffset();
  const tzSign = tzOffsetMin >= 0 ? '+' : '-';
  const tzAbs = Math.abs(tzOffsetMin);
  const tzHours = Math.floor(tzAbs / 60);
  const tzMins = tzAbs % 60;
  const tzLabel = tzMins === 0 ? `GMT${tzSign}${tzHours}` : `GMT${tzSign}${tzHours}:${String(tzMins).padStart(2, '0')}`;
  const timeFormatted = `${now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })} ${tzLabel}`;
  const documentControlId = commercialEdition
    ? `REF-DOS-${country.code.toUpperCase()}-2026`
    : `REF-DOS-${country.code.toUpperCase()}-${now.getFullYear()}-${Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase()}`;

  // Country-specific terminology helpers (prevents wrong-country template text across 200+ destinations)
  const getLocalTaxIdLabel = (c: Country): string => {
    const map: Record<string, string> = {
      portugal: 'NIF (Número de Identificação Fiscal)',
      spain: 'NIE (Número de Identidad de Extranjero)',
      mexico: 'RFC (Registro Federal de Contribuyentes)',
      italy: 'Codice Fiscale',
      greece: 'AFM (Greek Tax Number)',
      france: 'Numéro Fiscal (SPI)',
      thailand: 'Thai TIN (Tax Identification Number)',
      panama: 'RUC / Tax ID',
      'costa-rica': 'DIMEX / Tax ID',
      colombia: 'NIT (Tax ID)',
    };
    return map[c.id] || 'local tax ID';
  };
  const getResidenceCardLabel = (c: Country): string => {
    const map: Record<string, string> = {
      portugal: 'Título de Residência (AIMA residence card)',
      spain: 'TIE (Tarjeta de Identidad de Extranjero)',
      france: 'Titre de Séjour',
      italy: 'Permesso di Soggiorno',
      greece: 'Greek Residence Permit Card',
      mexico: 'Residente Temporal / Permanente Card',
      panama: 'Carné de Residente (SENAMA/Immigration card)',
      'costa-rica': 'DIMEX Residency Card',
    };
    return map[c.id] || 'local residence permit card';
  };
  const getAddressRegistrationLabel = (c: Country): string => {
    const map: Record<string, string> = {
      portugal: 'Junta de Freguesia (Atestado de Residência)',
      spain: 'Empadronamiento at the local Ayuntamiento',
      italy: 'Anagrafe (municipal residency office)',
      germany: 'Anmeldung (Bürgeramt)',
      france: 'Mairie / proof of domicile registration',
      thailand: 'TM.30 landlord address notification (Thai Immigration Bureau)',
    };
    return map[c.id] || 'local address registration office';
  };
  const getEveningStrollLabel = (c: Country): string => {
    if (c.id === 'portugal' || c.id === 'brazil') return 'passeio';
    if (['spain', 'mexico', 'colombia', 'costa-rica', 'panama', 'ecuador', 'argentina', 'uruguay', 'chile'].includes(c.id)) {
      return 'paseo';
    }
    return 'evening stroll';
  };
  const getProStrategicValue = (proText: string): string => {
    const l = proText.toLowerCase();
    if (l.includes('safe') || l.includes('peace')) return 'Supports daily walking confidence, lower stress, and favorable personal-security planning.';
    if (l.includes('english')) return 'Reduces early-settlement friction with doctors, bankers, landlords, and daily services.';
    if (l.includes('citizenship') || l.includes('residency') || l.includes('pr')) return 'Provides a structured legal horizon for long-term settlement planning (confirm rules locally).';
    if (l.includes('sun') || l.includes('climate') || l.includes('weather')) {
      return country.climate.averageTempC < 20
        ? 'Encourages outdoor activity, social connection, and lower winter heating costs.'
        : 'Encourages year-round outdoor activity and daylight; budget for air conditioning in hot months.';
    }
    if (l.includes('health') || l.includes('hospital') || l.includes('medical')) return 'Protects retirement budgets against severe out-of-pocket medical events.';
    if (l.includes('cost') || l.includes('tax') || l.includes('dollar') || l.includes('discount')) return 'Extends portfolio runway by reducing recurring fixed household outlays.';
    if (l.includes('rail') || l.includes('train') || l.includes('walk') || l.includes('transit')) return 'Lowers or removes car-ownership expenses while simplifying regional travel.';
    return 'Directly supports long-term livability and day-to-day relocation satisfaction.';
  };
  const getConMitigationProtocol = (conText: string): string => {
    const l = conText.toLowerCase();
    if (l.includes('nationality') || l.includes('citizenship') || l.includes('lei orgânica')) {
      return 'Mitigation: Verify exact residency clock, filing dates, and language requirements with a licensed local immigration lawyer.';
    }
    if (l.includes('rent') || l.includes('housing') || l.includes('market') || l.includes('price')) {
      return 'Mitigation: Scout secondary coastal or inland hubs outside peak tourist cores and sign a 30–60 day trial stay before a 12-month lease.';
    }
    if (l.includes('bureaucracy') || l.includes('aima') || l.includes('paperwork') || l.includes('visa') || l.includes('delay')) {
      return 'Mitigation: Pre-assemble legalized or apostilled records early, keep digital backups, and consider a licensed local immigration specialist.';
    }
    if (l.includes('language')) {
      return 'Mitigation: Start conversational tutoring 6 months before departure and use certified translators for tax/legal appointments.';
    }
    if (l.includes('heat') || l.includes('rain') || l.includes('humid') || l.includes('winter') || l.includes('climate')) {
      return 'Mitigation: Visit during the toughest weather month first and prioritize HVAC, dehumidifiers, or insulated construction.';
    }
    if (l.includes('health') || l.includes('insurance') || l.includes('hospital')) {
      return 'Mitigation: Maintain private supplemental coverage for fast specialist access alongside public/national registration.';
    }
    return 'Mitigation: Stress-test this risk during a 30–60 day scouting trip and maintain a dedicated contingency reserve.';
  };
  const parseAndValidateMeetupDate = (dateStr: string): { isUpcoming: boolean; displayDate: string } => {
    const cleaned = dateStr.replace(/^[A-Za-z]+,\s*/, '').trim();
    const parsed = new Date(cleaned);
    if (Number.isNaN(parsed.getTime())) {
      return { isUpcoming: false, displayDate: dateStr };
    }
    const trueWeekday = parsed.toLocaleDateString('en-US', { weekday: 'long' });
    const formatted = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const endOfDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59);
    return {
      isUpcoming: endOfDay.getTime() >= now.getTime(),
      displayDate: `${trueWeekday}, ${formatted}`,
    };
  };
  const renderedChapters: Array<{ num: string; title: string; desc: string; startPage: number }> = [];

  // Multi-Colored 4-Segment Ribbon Bar Helper (Teal -> Indigo -> Violet -> Amber)
  const drawMultiColorRibbon = (x: number, y: number, w: number, h: number) => {
    const segW = w / 4;
    doc.setFillColor(...TEAL_600);
    doc.rect(x, y, segW, h, 'F');
    doc.setFillColor(...INDIGO_600);
    doc.rect(x + segW, y, segW, h, 'F');
    doc.setFillColor(...VIOLET_600);
    doc.rect(x + segW * 2, y, segW, h, 'F');
    doc.setFillColor(...AMBER_600);
    doc.rect(x + segW * 3, y, segW, h, 'F');
  };

  // Helper to ensure vertical space within a chapter, adding a page if needed
  const ensureSpace = (neededMm: number) => {
    if (currentY + neededMm > pageHeight - 22) {
      doc.addPage();
      currentY = 24;
    }
  };

  // Helper to start a dedicated new page for a chapter
  const startNewChapterPage = () => {
    const last=renderedChapters[renderedChapters.length-1];
    if(paths && last)fieldNote(doc,last.num,Math.max(currentY,(doc as any).lastAutoTable?.finalY||0));
    doc.addPage();
    currentY = 24;
  };

  // Chapter Header Banner with Multi-Colored Theme Accents (Zero Sharp-Corner Leakage)
  const drawChapterHeader = (
    chapterNum: string,
    title: string,
    subtitle?: string,
    accentColor: [number, number, number] = INDIGO_600,
    bgColor: [number, number, number] = INDIGO_LIGHT,
    trackInToc = true
  ) => {
    if (trackInToc) {
      renderedChapters.push({
        num: chapterNum,
        title,
        desc: subtitle || '',
        startPage: doc.getNumberOfPages(),
      });
    }
    const titleText = sanitizePdfText(`${chapterNum}. ${title}`);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.2);
    const titleLines = doc.splitTextToSize(titleText, contentWidth - 13);

    const subLines = subtitle
      ? (() => {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.4);
          return doc.splitTextToSize(sanitizePdfText(subtitle), contentWidth - 13);
        })()
      : [];

    const bannerH = Math.max(
      subtitle ? 16.0 : 11.2,
      6.0 + titleLines.length * 4.4 + (subLines.length > 0 ? 1.4 + subLines.length * 3.3 : 0) + 2.4
    );

    doc.setFillColor(...bgColor);
    doc.rect(margin,currentY,contentWidth,bannerH,'F');
    doc.setFillColor(...accentColor);
    doc.rect(margin,currentY,1.4,bannerH,'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.2);
    doc.setTextColor(...SLATE_900);
    doc.text(titleLines, margin + 5, currentY + 6.9);

    if (subLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(...SLATE_600);
      doc.text(subLines, margin + 5, currentY + 6.9 + titleLines.length * 4.4 + 0.8);
    }
    currentY += bannerH + 3.6;
  };

  // Helper to draw formatted paragraphs
  const drawParagraph = (
    text: string,
    fontSize = 9.2,
    color: [number, number, number] = SLATE_700,
    indent = 0
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(sanitizePdfText(text), contentWidth - indent);
    const lineHeight = fontSize * 0.43;
    ensureSpace(lines.length * lineHeight + 3.5);
    doc.text(lines, margin + indent, currentY);
    currentY += lines.length * lineHeight + 3.5;
  };

  // Helper to draw structured callout cards with inset rounded accents
  const drawCalloutBox = (
    title: string,
    bodyText: string,
    borderColor: [number, number, number] = INDIGO_600,
    bgColor: [number, number, number] = INDIGO_LIGHT
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const lines = doc.splitTextToSize(sanitizePdfText(bodyText), contentWidth - 14);
    const boxHeight = lines.length * 3.9 + 14.5;
    ensureSpace(boxHeight + 4);

    // 1. Rounded fill
    doc.setFillColor(...bgColor);
    doc.roundedRect(margin, currentY, contentWidth, boxHeight, 3, 3, 'F');

    // 2. Inset top accent strip (rounded, safely inside the 3mm corner radius)
    doc.setFillColor(...borderColor);
    doc.roundedRect(margin + 6, currentY + 1.2, contentWidth - 12, 1.2, 0.6, 0.6, 'F');

    // 3. Clean outer stroke drawn on top
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, currentY, contentWidth, boxHeight, 3, 3, 'D');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.0);
    doc.setTextColor(...SLATE_900);
    doc.text(sanitizePdfText(title), margin + 6, currentY + 7.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...SLATE_700);
    doc.text(lines, margin + 6, currentY + 12.2);

    currentY += boxHeight + 4.5;
  };

  // Helper to embed a high-DPI Canvas chart, gauge, infographic, or hero photograph cleanly
  let visualAssetCounter = 0;
  const embedVisual = (
    asset: RenderedVisualAsset | null,
    marginTop = 0.5,
    marginBottom = 4.5,
    maxHeightMm?: number
  ) => {
    if (!asset?.dataUrl) return;
    let drawW = contentWidth;
    let drawH = drawW / Math.max(0.5, asset.aspectRatio);
    if (maxHeightMm && drawH > maxHeightMm) {
      drawH = maxHeightMm;
      drawW = drawH * asset.aspectRatio;
    }
    ensureSpace(drawH + marginTop + marginBottom);
    const drawX = margin + (contentWidth - drawW) / 2;
    const fmt = asset.format ?? 'PNG';
    visualAssetCounter += 1;
    doc.addImage(
      asset.dataUrl,
      fmt,
      drawX,
      currentY + marginTop,
      drawW,
      drawH,
      `dossier-visual-${visualAssetCounter}`,
      fmt === 'PNG' ? 'SLOW' : 'FAST'
    );
    currentY += marginTop + drawH + marginBottom;
  };

  // Pre-fetch rich domain datasets for this country
  const hc = getCountryHealthcareProfile(country);
  const mobility = getCountryTravelMobility(country);
  const faqs = getFaqsForCountry(country);
  const shortVisas = getShortTermVisasForCountry(country);
  const housing = getCountryHousingProfile(country);
  const food = getCountryGastronomyProfile(country);
  const reception = getCountryExpatReceptionProfile(country);
  const soloFemale = getSoloFemaleCountryProfile(country);
  const emergencyHelp = getCountryEmergencyHelpProfile(country);
  const effectiveViewerCountry = ctx.residence?.current||'';
  const effectiveNationality = selectedTargetNationality;
  const embassyContact =
    effectiveNationality && (Boolean(selectedTargetNationality) || isSignedInMember)
      ? resolveEmbassyHelpForNationality(country, effectiveNationality)
      : null;
  const currencyInfo = M?{rate:1/me.fx,code:'EUR',symbol:'€',name:'Euro',dateChecked:'31 Dec 2026',source:'ECB',verified:true}:CANONICAL_EXCHANGE_RATES[country.id] || {
    rate: 1.0,
    symbol: country.currencySymbol || '$',
    code: country.currency || 'USD',
    name: 'Local Currency',
    dateChecked: verifiedDateFormatted,
    source: 'Needs live FX verification',
    verified: false,
  };

  // =========================================================================
  // PAGE 1: DEDICATED PRESTIGE COVER PAGE (MULTI-COLORED LUMINOUS EDITION)
  // =========================================================================
  const centerX = pageWidth / 2;

  // Top Full-Width Multi-Color Brand Ribbon (Teal -> Indigo -> Violet -> Amber)
  drawMultiColorRibbon(0, 0, pageWidth, 4.5);

  // --- SECTION A: OFFICIAL WEBSITE LOGO & BRAND IDENTITY (y = 17mm to 44mm) ---
  if (logoDataUrl) {
    const logoW = 60;
    const logoH = 20.5;
    doc.addImage(logoDataUrl, 'PNG', centerX - logoW / 2, 16.5, logoW, logoH, 'refirely-brand-logo', 'SLOW');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(...BRAND_NAVY);
    doc.text('Re', centerX - 11.5, 30, { align: 'right' });
    doc.setTextColor(...SAFFRON);
    doc.text('FIRE', centerX, 30, { align: 'center' });
    doc.setTextColor(...TEAL_600);
    doc.text('ly', centerX + 11.5, 30, { align: 'left' });
  }

  doc.setFont('helvetica','bold');
  doc.setFontSize(9);
  doc.setTextColor(...TEAL_600);
  doc.text(paths?focusLabel[focus].toUpperCase()+'    /    MASTER DOSSIER':'RETIREMENT ABROAD    /    MASTER DOSSIER',centerX,42,{align:'center'});
  doc.setFont('times','bold');
  doc.setFontSize(42);
  const destination = sanitizePdfText(country.name);
  doc.setFontSize(Math.min(42,42*(contentWidth-12)/Math.max(1,doc.getTextWidth(destination))));
  doc.setTextColor(...BRAND_NAVY);
  doc.text(destination,centerX,58,{align:'center'});
  doc.setFont('helvetica','bold');
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_600);
  doc.text(sanitizePdfText([country.region,country.capital,country.currency,freshness.editionVersion].join('   /   ')),centerX,66,{align:'center'});

  // Country Tagline
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.4);
  doc.setTextColor(...VIOLET_600);
  const coverTaglines = doc
    .splitTextToSize(sanitizePdfText(`"${country.tagline}"`), contentWidth - 22)
    .slice(0, 1);
  doc.text(coverTaglines, centerX, 73.8, { align: 'center' });

  // --- SECTION B2: DESTINATION HERO PHOTOGRAPH BANNER (y = 77mm to 129mm) ---
  const kpiGap = 4;
  const kpiTotalW = contentWidth - 16; // 166mm
  const kpiStartX = margin + 8;
  const heroDrawH = heroBanner ? Math.min(52, kpiTotalW / heroBanner.aspectRatio) : 0;
  if (heroBanner?.dataUrl) {
    const heroFmt = heroBanner.format ?? 'JPEG';
    doc.addImage(
      heroBanner.dataUrl,
      heroFmt,
      kpiStartX,
      77.5,
      kpiTotalW,
      heroDrawH,
      'refirely-hero-banner',
      heroFmt === 'PNG' ? 'SLOW' : 'FAST'
    );
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...SLATE_700);
    const coverOverviewLines = doc
      .splitTextToSize(sanitizePdfText(country.overview), contentWidth - 22)
      .slice(0, 3);
    doc.text(coverOverviewLines, centerX, 86, { align: 'center' });
  }

  // --- SECTION C: 4-PILLAR MULTI-COLORED KEY BENCHMARK CARDS (y = 133mm to 156mm) ---
  if(country.id==='portugal'&&heroBanner){
    doc.setFont('helvetica','normal');doc.setFontSize(6.5);doc.setTextColor(45,63,80);
    doc.textWithLink('Lisbon by Deensel (cropped) | Wikimedia Commons',26,77.5+heroDrawH+3,{url:'https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg'});
    doc.textWithLink('CC BY 2.0 | creativecommons.org/licenses/by/2.0/',109,77.5+heroDrawH+3,{url:'https://creativecommons.org/licenses/by/2.0/'});
  }
  const photoPlan=reviewPlans[country.id];
  if(photoPlan&&heroBanner){
    doc.setFont('helvetica','normal');doc.setFontSize(6.5);doc.setTextColor(45,63,80);
    doc.textWithLink(photoPlan.credit+' (crop) | Commons',26,77.5+heroDrawH+3,{url:photoPlan.image});
    doc.textWithLink(photoPlan.licenseName+' | creativecommons.org',117,77.5+heroDrawH+3,{url:photoPlan.license});
  }
  if(country.id==='thailand'&&heroBanner){
    doc.setFont('helvetica','normal');doc.setFontSize(6.5);doc.setTextColor(45,63,80);
    doc.textWithLink('Railay Beach 5 by kallerna (crop) | Wikimedia Commons',26,77.5+heroDrawH+3,{url:'https://commons.wikimedia.org/wiki/File:Railay_Beach_5.jpg'});
    doc.textWithLink('CC BY-SA 3.0 | creativecommons.org/licenses/by-sa/3.0/',109,77.5+heroDrawH+3,{url:'https://creativecommons.org/licenses/by-sa/3.0/'});
  }
  const kpiCardsY = heroBanner ? 77.5 + heroDrawH + 4.5 : 112;
  const kpiCardH = 22.5;
  const kpiCardW = (kpiTotalW - kpiGap * 3) / 4; // 38.5mm

  const coverKpis: Array<{
    label: string;
    value: string;
    sub: string;
    accent: [number, number, number];
    bg: [number, number, number];
  }> = [
    {
      label: 'MONTHLY BUDGET',
      value: `$${country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString('en-US')} / $${country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString('en-US')}`,
      sub: 'Single / Couple (USD)',
      accent: TEAL_600,
      bg: TEAL_LIGHT,
    },
    {
      label: 'PRIMARY VISA',
      value:
        country.id === 'portugal'
          ? `EUR 970 (~$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}) / mo`
          : M?me.floor:reviewPlans[country.id]?.visa ?? `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')} / mo`,
      sub:
        country.id === 'portugal'
          ? 'D7 Passive Income'
          : sanitizePdfText(country.visa.retirementVisaName).split('(')[0].trim().slice(0, 26),
      accent: INDIGO_600,
      bg: INDIGO_LIGHT,
    },
    {
      label: 'HEALTH & SAFETY',
      value: `${country.lifestyle.healthcareScore} / ${country.lifestyle.safetyScore} (of 100)`,
      sub: `ER: ${hc.emergencyServices.emergencyNumberPrimary} | budget ~$${country.costOfLiving.healthcareMonthlyUSD}/mo`,
      accent: VIOLET_600,
      bg: VIOLET_LIGHT,
    },
    {
      label: country.id==='spain'?'COASTAL SCENARIO':'ANNUAL CLIMATE',
      value: country.id==='spain'?'Mediterranean':`${country.climate.annualSunnyDays} Sunny Days`,
      sub: country.id==='spain'?'Conditions vary by region':`Avg. ${country.climate.averageTempC}C Year-Round`,
      accent: AMBER_600,
      bg: AMBER_LIGHT,
    },
  ];

  const remotePlan=paths && focus!=='retiree'?getCountryNomadProfile(country):undefined;
  const amount=(value:number)=>'$'+value.toLocaleString('en-US');
  if(remotePlan){
    const remoteOnly=focus==='nomad';
    Object.assign(coverKpis[0],{label:remoteOnly?'MONTHLY SPEND':'MONTHLY PLANS',
      value:(remoteOnly?'':amount(country.costOfLiving.monthlyBudgetSingleUSD)+' / ')+amount(remotePlan.monthlyNomadBurnUSD),
      sub:remoteOnly?'Remote worker (USD)':'Retiree / Nomad (USD)'});
    Object.assign(coverKpis[1],{label:'SIX-MONTH RUNWAY',value:amount(remotePlan.sixMonthRunwayUSD),sub:'Remote work (USD)'});
  }
  coverKpis.forEach((kpi, idx) => {
    const cardX = kpiStartX + idx * (kpiCardW + kpiGap);
    doc.setFillColor(...kpi.bg);
    doc.roundedRect(cardX, kpiCardsY, kpiCardW, kpiCardH, 2.5, 2.5, 'F');
    doc.setFillColor(...kpi.accent);
    doc.roundedRect(cardX + 4, kpiCardsY + 1.1, kpiCardW - 8, 1.2, 0.6, 0.6, 'F');
    doc.setDrawColor(...kpi.accent);
    doc.setLineWidth(0.3);
    doc.roundedRect(cardX, kpiCardsY, kpiCardW, kpiCardH, 2.5, 2.5, 'D');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...kpi.accent);
    doc.text(kpi.label, cardX + kpiCardW / 2, kpiCardsY + 6.8, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...BRAND_NAVY);
    doc.text(kpi.value, cardX + kpiCardW / 2, kpiCardsY + 13.0, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.3);
    doc.setTextColor(...SLATE_600);
    doc.text(kpi.sub, cardX + kpiCardW / 2, kpiCardsY + 18.6, { align: 'center' });
  });

  // --- SECTION D: SOVEREIGN, HEALTHCARE & RETIREMENT SPECIFICATION MATRIX ---
  const specCardY = kpiCardsY + kpiCardH + 4.5;
  const specCardHeight = 47;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(kpiStartX, specCardY, kpiTotalW, specCardHeight, 3, 3, 'F');

  doc.setFillColor(...INDIGO_LIGHT);
  doc.roundedRect(kpiStartX + 1.5, specCardY + 1.5, kpiTotalW - 3, 7.0, 2, 2, 'F');

  doc.setDrawColor(...INDIGO_600);
  doc.setLineWidth(0.35);
  doc.roundedRect(kpiStartX, specCardY, kpiTotalW, specCardHeight, 3, 3, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...INDIGO_900);
  doc.text(
    paths?'AT A GLANCE    /    HOUSING, HEALTH AND FINANCES':'CORE COUNTRY, HEALTHCARE, FINANCIAL & RETIREMENT SPECIFICATION MATRIX',
    kpiStartX + 6,
    specCardY + 6.2
  );

  const singleFireCore = country.costOfLiving.monthlyBudgetSingleUSD * 12 * 25;
  const coupleFireCore = country.costOfLiving.monthlyBudgetCoupleUSD * 12 * 25;
  const coverPeriodicSingleYr = M?0:(country.region === 'Americas' ? 850 : 1400) + 450 + 1200 + 600;
  const coverPeriodicCoupleYr = M?0:(country.region === 'Americas' ? 1700 : 2800) + 800 + 1800 + 1100;
  const singleFireTarget = Math.round((country.costOfLiving.monthlyBudgetSingleUSD * 12 + coverPeriodicSingleYr) * 25);
  const coupleFireTarget = Math.round((country.costOfLiving.monthlyBudgetCoupleUSD * 12 + coverPeriodicCoupleYr) * 25);

  const leftSpecs: Array<[string, string]> = [
    ['Official Language:', `${country.language.split('(')[0].trim()} (English: ${country.lifestyle.englishProficiency})`],
    [
      'Single 4% Loaded Est.:',
      country.id === 'thailand'
        ? `$${singleFireTarget.toLocaleString('en-US')} (optional deposit separate)`
        : `$${singleFireTarget.toLocaleString('en-US')} (core: $${singleFireCore.toLocaleString('en-US')})`,
    ],
    ['1-Bed Center (est.):', `$${country.costOfLiving.rent1BedCenterUSD.toLocaleString('en-US')} USD / mo (estimate)`],
    ['Public Health System:', hc.routineCare.publicSystemName],
    [
      'Foreign Residents:',
      country.id === 'portugal'
        ? 'See AIMA migration reports'
        : country.lifestyle.expatCommunitySize,
    ],
  ];

  const rightSpecs: Array<[string, string]> = [
    [['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)?'Health reserve:':'Private Health (Est.):', `~$${country.costOfLiving.healthcareMonthlyUSD}/mo (Ed. Score: ${hc.overallScore}/100)`],
    ['Couple 4% Loaded Est.:', `$${coupleFireTarget.toLocaleString('en-US')} (core: $${coupleFireCore.toLocaleString('en-US')})`],
    ['1-Bed Outside Center:', `$${country.costOfLiving.rent1BedOutsideUSD.toLocaleString('en-US')} USD / mo (estimate)`],
    ['Emergency Dispatch:', `Dial ${hc.emergencyServices.emergencyNumberPrimary} (Ed. Score: ${hc.emergencyServices.responseReliabilityScore}/100)`],
    [
      'Key Expat Hubs:',
      country.topCities
        .slice(0, 3)
        .map(t => t.name.split('(')[0].replace(' & Silver Coast', '').replace(' & Estoril', '').trim())
        .join(', '),
    ],
  ];

  if(remotePlan){
    leftSpecs[1]=['Furnished rent:',amount(remotePlan.furnishedShortTermRentUSD)+' / month'];
    rightSpecs[1]=['Desk membership:',amount(remotePlan.coworkingMonthlyUSD)+' / month'];
    if(focus==='nomad'){
      leftSpecs[2]=['Remote work route:',remotePlan.remoteWorkVisaName];
      rightSpecs[2]=['Annual spending:',amount(remotePlan.monthlyNomadBurnUSD*12)+' before moving costs'];
    }
  }
  const drawFittedCoverValue = (text: string, x: number, y: number, maxW: number) => {
    const clean = sanitizePdfText(text);
    doc.setFontSize(6.2);
    const wrapped = doc.splitTextToSize(clean, maxW);
    if (wrapped.length === 1) {
      doc.text(wrapped[0], x, y);
      return;
    }
    // Step down slightly and render up to 2 clean wrapped lines (no "..." truncation!)
    doc.setFontSize(5.4);
    const wrappedSmall = doc.splitTextToSize(clean, maxW).slice(0, 2);
    doc.text(wrappedSmall, x, y - 1.1, { lineHeightFactor: 1.05 });
  };

  leftSpecs.forEach(([label, val], idx) => {
    const rowY = specCardY + 14.2 + idx * 7.0;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(...INDIGO_900);
    doc.text(sanitizePdfText(label), kpiStartX + 4.5, rowY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_700);
    drawFittedCoverValue(val, kpiStartX + 33.5, rowY, 49.0);
  });

  rightSpecs.forEach(([label, val], idx) => {
    const rowY = specCardY + 14.2 + idx * 7.0;
    const col2X = kpiStartX + kpiTotalW / 2 + 1.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(...TEAL_600);
    doc.text(sanitizePdfText(label), col2X, rowY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_700);
    drawFittedCoverValue(val, col2X + 29.0, rowY, 50.0);
  });

  // --- SECTION E: DOCUMENT PROVENANCE, DOWNLOAD AUDIT & LICENSE CARD ---
  const metaCardY = specCardY + specCardHeight + 4.5;
  const metaCardHeight = 42;
  doc.setFillColor(...TEAL_LIGHT);
  doc.roundedRect(kpiStartX, metaCardY, kpiTotalW, metaCardHeight, 3, 3, 'F');

  doc.setDrawColor(...TEAL_600);
  doc.setLineWidth(0.35);
  doc.roundedRect(kpiStartX, metaCardY, kpiTotalW, metaCardHeight, 3, 3, 'D');

  if (iconDataUrl) {
    doc.addImage(iconDataUrl, 'PNG', kpiStartX + 6, metaCardY + 2.8, 5.2, 5.2, 'refirely-header-icon', 'SLOW');
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRAND_NAVY);
  doc.text(
    commercialEdition
      ? 'EDITION DETAILS, DATA SOURCES & PUBLICATION INFORMATION'
      : 'DOCUMENT PROVENANCE, DOWNLOAD AUDIT & LICENSING CERTIFICATE',
    kpiStartX + (iconDataUrl ? 13.2 : 6),
    metaCardY + 6.6
  );

  doc.setDrawColor(...SLATE_300);
  doc.setLineWidth(0.3);
  doc.line(kpiStartX + 6, metaCardY + 9.4, kpiStartX + kpiTotalW - 6, metaCardY + 9.4);

  const recipientName = commercialEdition ? '' : userProfile?.name || 'Valued ReFIREly Member';
  const leftMeta: Array<[string, string]> = commercialEdition
    ? [
        ['Document Ref ID:', documentControlId],
        ['Edition Version:', freshness.editionVersion+' · Updated '+freshness.updated],
        ['Last verification:', verifiedDateFormatted],
        ['FX Rate & Date:', `1 USD = ${Number(currencyInfo.rate.toFixed(5))} ${currencyInfo.code} (${currencyInfo.dateChecked})`],
      ]
    : [
        ['Document Control ID:', documentControlId],
        ['Last verification:', verifiedDateFormatted],
        ['FX Rate & Date:', `1 USD = ${Number(currencyInfo.rate.toFixed(5))} ${currencyInfo.code} (${currencyInfo.dateChecked})`],
        ['Prepared For:', `${recipientName} (${dateFormatted})`],
      ];

  // Note: Publication Volume is dynamically stamped on Page 1 once all pages are built
  const rightMeta: Array<[string, string]> = [
    ['Publication Volume:', ''], // Populated dynamically at end of generation
    ['Publisher:', 'ReFIREly.com'],
    ['Permitted Usage:', commercialEdition ? 'Single-Buyer Digital Edition' : 'Personal Non-Commercial Planning'],
    [
      'Primary Sources:',
      country.id === 'portugal'
        ? 'AIMA, Financas, EU, GPI, WHO (see Ch. 19C)'
        : country.id==='spain'?'BOE, INE, Eurostat (see Ch. 19C)': M||reviewPlans[country.id]?'Planning inputs and sources (Ch. 19C)':'Official Ministries, GPI, WHO (see Ch. 19C)',
    ],
  ];

  leftMeta.forEach(([label, val], idx) => {
    const rowY = metaCardY + 15.8 + idx * 6.9;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...SLATE_700);
    doc.text(sanitizePdfText(label), kpiStartX + 5.5, rowY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_600);
    drawFittedCoverValue(val, kpiStartX + 34, rowY, 46.5);
  });

  rightMeta.forEach(([label, val], idx) => {
    const rowY = metaCardY + 15.8 + idx * 6.9;
    const col2X = kpiStartX + kpiTotalW / 2 + 1.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...SLATE_700);
    doc.text(sanitizePdfText(label), col2X, rowY);

    if (val) {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...SLATE_600);
      drawFittedCoverValue(val, col2X + 30.5, rowY, 47);
    }
  });

  // --- SECTION F: CLEAN BOTTOM COLOPHON INSIDE FRAME ---
  drawMultiColorRibbon(centerX - 35, 255.5, 70, 0.9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(...INDIGO_600);
  doc.text(
    sanitizePdfText(`Edition updated ${freshness.updated}  |  General information only - not legal, tax, medical, or financial advice.`),
    centerX,
    261.8,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.7);
  doc.setTextColor(...SLATE_600);
  doc.text(
    commercialEdition
      ? '(c) 2026 ReFIREly Global Relocation Intelligence (ReFIREly.com). All rights reserved. Unauthorized redistribution prohibited.'
      : '(c) 2026 ReFIREly Global Relocation Intelligence (ReFIREly.com). All rights reserved. Commercial resale prohibited.',
    centerX,
    266.8,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.1);
  doc.setTextColor(...SLATE_600);
  doc.text(
    country.id === 'portugal'
      ? 'Independent publication; not affiliated with the Portuguese government, AIMA, or any consulate.'
      : 'Independent publication; not affiliated with any government, immigration agency, or consulate.',
    centerX,
    271.5,
    { align: 'center' }
  );

  // =========================================================================
  // PAGE 2: RESERVED FOR LIVE AUTO-GENERATED TABLE OF CONTENTS
  // Populated dynamically after all chapters render so page numbers & counts
  // are guaranteed 100% accurate for every country and chapter selection.
  // =========================================================================
  startNewChapterPage();
  const tocPageNumber = doc.getNumberOfPages();
  if(paths){
    startNewChapterPage();
    drawChapterHeader('00',focus==='both'?'Retirement or remote work?':focusLabel[focus]+' planning guide',
      country.name+'   /   '+(focus==='both'?'Compare a long-term home with a furnished stay and workspace.':'Use the figures below to test your spending plan.'),TEAL_600,TEAL_LIGHT);
    pathGraphic(doc,country,focus,false);
  }

  // =========================================================================
  // PAGE 3 & 4: CHAPTER 01 & 01B - EXECUTIVE COUNTRY PROFILE, RADAR & SWOT
  // =========================================================================
  if (options.includeExecutiveSummary) {
    startNewChapterPage();

    drawChapterHeader(
      '01',
      'Executive Country Profile, 8-KPI Scorecard & Radar Telemetry',
      `Holistic macroeconomic, geopolitical, and 6-axis suitability evaluation for retirees in ${country.name}`,
      TEAL_600,
      TEAL_LIGHT
    );

    drawParagraph(country.overview, 9.2, SLATE_900);

    // 8-KPI Executive Matrix
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Single Budget',
        'Couple Budget',
        'Min Visa Income',
        'Healthcare Score',
        'Safety Index',
        'Walkability',
        'Annual Sun',
        'Avg Temp',
      ]],
      body: [[
        `$${country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString('en-US')}/mo`,
        `$${country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString('en-US')}/mo`,
        M?me.floor:reviewPlans[country.id]?.visa ?? `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo`,
        `${country.lifestyle.healthcareScore}/100`,
        `${country.lifestyle.safetyScore}/100`,
        `${country.lifestyle.walkabilityScore}/100`,
        country.id==='spain'?'Coastal estimate':`${country.climate.annualSunnyDays} days`,
        `${country.climate.averageTempC}C (${Math.round((country.climate.averageTempC * 9) / 5 + 32)}F)`,
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: INDIGO_900,
        textColor: [255, 255, 255],
        fontSize: 7.4,
        fontStyle: 'bold',
        halign: 'center',
      },
      bodyStyles: {
        fontSize: 8.2,
        fontStyle: 'bold',
        textColor: TEAL_600,
        halign: 'center',
        fillColor: [255, 255, 255],
      },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // 6-Axis Multi-Dimensional Performance Radar Telemetry (from CountryRadarComparison)
    const affordabilityScore = Math.max(
      20,
      Math.min(99, Math.round(115 - (country.costOfLiving.monthlyBudgetSingleUSD / 4200) * 80))
    );
    const visaEaseScore = Math.max(25, Math.min(98, (6 - country.visa.difficultyRating) * 19));
    const climateScore = Math.max(
      40,
      Math.min(98, Math.round((country.climate.annualSunnyDays / 350) * 95))
    );
    const englishScore =
      country.lifestyle.englishProficiency === 'Very High'
        ? 95
        : country.lifestyle.englishProficiency === 'High'
        ? 82
        : country.lifestyle.englishProficiency === 'Moderate'
        ? 68
        : 52;

    embedVisual(
      renderSuitabilityRadarChart(country.name, [
        { label: 'Affordability', score: affordabilityScore, benchmark: 68, color: '#0d9488' },
        { label: 'Healthcare', score: country.lifestyle.healthcareScore, benchmark: 74, color: '#4f46e5' },
        { label: 'Safety', score: country.lifestyle.safetyScore, benchmark: 76, color: '#7c3aed' },
        { label: 'Visa Ease', score: visaEaseScore, benchmark: 70, color: '#059669' },
        { label: 'Climate', score: climateScore, benchmark: 72, color: '#d97706' },
        { label: 'English/Social', score: englishScore, benchmark: 71, color: '#e11d48' },
      ]),
      1,
      5
    );

    const radarRows = [
      [
        '1. Cost & Affordability Index',
        `${affordabilityScore} / 100`,
        '68 / 100',
        `${affordabilityScore >= 68 ? '+' : ''}${affordabilityScore - 68} pts`,
        `Scored from single baseline ($${country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString('en-US')}/mo vs. $4,200 scale). Couple baseline $${country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString('en-US')}/mo ${
          country.costOfLiving.monthlyBudgetCoupleUSD === 2850
            ? 'matches'
            : country.costOfLiving.monthlyBudgetCoupleUSD < 2850
            ? 'is below'
            : 'exceeds'
        } $2,850 ReFIREly comparison threshold.`,
      ],
      [
        '2. Healthcare & Clinical Quality',
        `${country.lifestyle.healthcareScore} / 100`,
        '74 / 100',
        `${country.lifestyle.healthcareScore >= 74 ? '+' : ''}${country.lifestyle.healthcareScore - 74} pts`,
        `${hc.headlineVerdict}; health budget ~$${country.costOfLiving.healthcareMonthlyUSD}/mo`,
      ],
      [
        '3. Personal Safety & Peace Index',
        `${country.lifestyle.safetyScore} / 100`,
        '76 / 100',
        `${country.lifestyle.safetyScore >= 76 ? '+' : ''}${country.lifestyle.safetyScore - 76} pts`,
        `Walkability ${country.lifestyle.walkabilityScore}/100; Solo Female Safety ${mobility.soloFemale.femaleSafetyScore}/100`,
      ],
      [
        '4. Visa Accessibility & Solvency Ease',
        `${visaEaseScore} / 100`,
        '70 / 100',
        `${visaEaseScore >= 70 ? '+' : ''}${visaEaseScore - 70} pts`,
        M?me.timing:reviewPlans[country.id]?.note ?? `${country.visa.retirementVisaName} (${country.visa.difficultyRating}/5 difficulty; ~$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo req.)`,
      ],
      [
        '5. Climate & Sunshine Comfort',
        `${climateScore} / 100`,
        '72 / 100',
        `${climateScore >= 72 ? '+' : ''}${climateScore - 72} pts`,
        country.id==='spain'?'Indicative coastal model. Check the local climate, especially inland heat.':`${country.climate.annualSunnyDays} sunny days/yr; ${country.climate.category} (${country.climate.averageTempC}C avg)`,
      ],
      [
        '6. English & Social Integration',
        `${englishScore} / 100`,
        '71 / 100',
        `${englishScore >= 71 ? '+' : ''}${englishScore - 71} pts`,
        `English proficiency: ${country.lifestyle.englishProficiency}; Expat network: ${country.lifestyle.expatCommunitySize}`,
      ],
    ];

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Multi-Dimensional Radar Axis',
        `${country.name} (Editorial)`,
        'Global Benchmark',
        'Net Delta',
        'Empirical Performance Interpretation',
      ]],
      body: radarRows.map(r => r.map(c => sanitizePdfText(c))),
      theme: 'striped',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 23, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 25, halign: 'center', textColor: SLATE_600 },
        3: { cellWidth: 18, halign: 'center', fontStyle: 'bold', textColor: INDIGO_600 },
        4: { cellWidth: contentWidth - 112, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.1 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'COMPOSITE RETIREE SUITABILITY VERDICT',
      `${country.name} achieves a composite suitability score of ${Math.round(
        (affordabilityScore +
          country.lifestyle.healthcareScore +
          country.lifestyle.safetyScore +
          visaEaseScore +
          climateScore +
          englishScore) /
          6
      )}/100 across our 6 axes (ReFIREly editorial index; cover badge shows the 3-Axis Lifestyle Index averaging Health, Safety & Walkability only: ${Math.round(
        (country.lifestyle.healthcareScore +
          country.lifestyle.safetyScore +
          country.lifestyle.walkabilityScore) /
          3
      )}/100; see Ch. 19C). Strongest comparative advantages lie in ${
        affordabilityScore >= 80
          ? 'exceptional cost-of-living purchasing power'
          : 'high clinical infrastructure and lifestyle quality'
      }, paired with ${country.id === 'thailand' ? 'a large international community' : `an established ${country.lifestyle.expatCommunitySize.toLowerCase()} expat community`}.`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    // PAGE 4: CHAPTER 01B - STRATEGIC ADVANTAGES, WATCH-OUTS & PERSONAL READINESS
    startNewChapterPage();

    drawChapterHeader(
      '01B',
      'Strategic SWOT Assessment, Advantages & Watch-Outs',
      `Key lifestyle advantages, systemic trade-offs, mitigation protocols, and personal readiness for ${country.name}`,
      EMERALD_700,
      TEAL_LIGHT
    );

    const prosBody = country.pros.map((p, idx) => [
      `+ ${idx + 1}`,
      sanitizePdfText(p),
      sanitizePdfText(getProStrategicValue(p)),
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['#', `Key Retirement Advantages (Pros) of ${country.name}`, 'Strategic Value to Retiree']],
      body: prosBody,
      theme: 'striped',
      headStyles: { fillColor: EMERALD_700, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', fontStyle: 'bold', textColor: EMERALD_700 },
        1: { cellWidth: 96, fontStyle: 'bold', textColor: SLATE_900 },
        2: { cellWidth: contentWidth - 106, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.1 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    const consBody = country.cons.map((c, idx) => [
      `- ${idx + 1}`,
      sanitizePdfText(c),
      sanitizePdfText(getConMitigationProtocol(c)),
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['#', `Practical Trade-Offs & Considerations (Cons) in ${country.name}`, 'Actionable Risk Mitigation Protocol']],
      body: consBody,
      theme: 'striped',
      headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', fontStyle: 'bold', textColor: AMBER_600 },
        1: { cellWidth: 96, fontStyle: 'bold', textColor: SLATE_900 },
        2: { cellWidth: contentWidth - 106, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.1 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    if (!commercialEdition && options.includePersonalReadinessAndJournal && (journalEntry || isAuthenticated)) {
      const readinessRows: string[][] = [
        ['Member Profile', sanitizePdfText(`${recipientName} (${userProfile?.email || 'Active Session'})`)],
        [
          'Country Journal Interest Level',
          sanitizePdfText(journalEntry?.interestLevel || 'High Priority Shortlist Candidate'),
        ],
        [
          'Target Scouting & Relocation Window',
          sanitizePdfText(
            `${journalEntry?.scoutingTimeline || 'Next 6-12 Months'} | Visited Previously: ${
              journalEntry?.visitedBefore ? 'Yes' : 'Planned Scouting Trip'
            }`
          ),
        ],
        [
          'Confidential Personal Notes',
          sanitizePdfText(
            journalEntry?.privateNotes ||
              `Compare ${country.topCities[0]?.name || country.capital} vs. ${
                country.topCities[1]?.name || 'provincial hubs'
              } during initial scouting stay; verify ${country.visa.retirementVisaName} document checklist.`
          ),
        ],
      ];

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Personal Readiness & Journal Dimension', 'Member Record & Confidential Planning Notes']],
        body: readinessRows,
        theme: 'grid',
        headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 52, fontStyle: 'bold', fillColor: VIOLET_LIGHT, textColor: SLATE_900 },
          1: { cellWidth: contentWidth - 52, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.8, cellPadding: 2.1 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;
    }

    drawCalloutBox(
      'MACROECONOMIC & GEOPOLITICAL STABILITY ASSESSMENT',
      `${country.name} maintains strong institutional frameworks for foreign retirees. Private property leases and bank deposits are protected under statutory civil law, while bilateral double-taxation treaties and territorial/special tax regimes shield foreign retirees from duplicative taxation when structured properly with a cross-border CPA.`,
      VIOLET_600,
      VIOLET_LIGHT
    );
  }

  // =========================================================================
  // PAGE 5 & 6: CHAPTER 02 & 02B - CONSULAR ARCHITECTURE & LONG-TERM VISA RULES
  // =========================================================================
  if (options.includeVisaAndLegal) {
    startNewChapterPage();

    drawChapterHeader(
      '02',
      'Consular Architecture & Long-Term Visa Pathways',
      M||reviewPlans[country.id]?'Confirm route conditions, costs and processing time with the issuing authority.':`Official legal requirements, statutory income thresholds, and procedural stages for ${country.name}`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    if(!M&&!reviewPlans[country.id])embedVisual(renderVisaTimelineAndIncomeChart(country), 0.5, 4.5);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Primary Retirement Visa',
        M||reviewPlans[country.id]?'Financial test':'Min. Passive Income',
        'Processing Time',
        'Work Permitted',
        'Consular Difficulty',
      ]],
      body: [[
        sanitizePdfText(country.visa.retirementVisaName),
        M?me.floor:reviewPlans[country.id]?.visa ?? `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')} USD / month`,
        M?me.timing:`~${country.visa.processingMonths} months`,
        M?'Check local authorisation':country.id === 'portugal'
          ? 'Permit Allows (Art. 83)*'
          : country.visa.allowedToWork
          ? 'Yes (Remote / Overseas)'
          : 'No (Strict Passive Only)',
        M?me.floor:`${country.visa.difficultyRating} / 5 (${
          country.visa.difficultyRating <= 2
            ? 'Accessible'
            : country.visa.difficultyRating === 3
            ? 'Moderate'
            : 'Stringent'
        })`,
      ]],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 8.2, halign: 'center' },
      bodyStyles: { fontSize: 8.2, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      body: [
        ['Permanent Residency & Citizenship Timeline', sanitizePdfText(country.visa.pathwayToPR)],
        ['Foreign Pension & Overseas Income Tax Regime', sanitizePdfText(country.visa.taxStatus)],
        [
          'Mandatory Consular Qualification Checklist',
          sanitizePdfText(country.visa.keyRequirements.map((r, i) => `[${i + 1}] ${r}`).join('\n')),
        ],
      ],
      theme: 'grid',
      columnStyles: {
        0: { cellWidth: 56, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: INDIGO_900 },
        1: { cellWidth: contentWidth - 56, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.9, cellPadding: 2.4 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    if (country.id === 'portugal') {
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Visa Track', 'Target Applicant', '2026 Planning Example', 'Evidence to confirm']],
        body: [
          [
            'D7 Passive Income',
            'Retirees & passive income holders',
            `2027 example: EUR 970/mo (~$${country.visa.minimumIncomeUSD.toLocaleString('en-US')} USD) single (+50% per additional adult, +30% per child). Verify the current amount with your consulate.`,
            'Confirm income evidence, savings, family additions and any permitted reductions with the consular office handling your case.',
          ],
          [
            'D8 Digital Nomad',
            'Remote employees & freelancers (non-PT clients)',
            'EUR 3,880/mo (about USD 4,107) minimum average over the previous three months at four times the 2027 reference.',
            'Document the remote work relationship and income source. Check the route, length of stay and tax treatment separately.',
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.3 },
        bodyStyles: { fontSize: 6.9, cellPadding: 1.8 },
        columnStyles: {
          0: { cellWidth: 28, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 34 },
          2: { cellWidth: 53, fontStyle: 'bold', textColor: INDIGO_600 },
          3: { cellWidth: contentWidth - 115, textColor: SLATE_700 },
        },
      });
      currentY = (doc as any).lastAutoTable.finalY + 4.5;
    }

    drawCalloutBox(
      'CONSULAR SUBMISSION & APOSTILLE TIMING ADVISORY',
      `Confirm which police and civil records your consulate requires. Check the issuing authority, validity window, translation and legalisation rules before requesting documents.`,
      AMBER_600,
      AMBER_LIGHT
    );

    // PAGE 6: CHAPTER 02B - 10-POINT CONSULAR ELIGIBILITY MATRIX
    startNewChapterPage();

    drawChapterHeader(
      '02B',
      M||reviewPlans[country.id]?'Consular Eligibility & In-Country Settlement Matrix':'10-Point Consular Eligibility & In-Country Settlement Matrix',
      M||reviewPlans[country.id]?'Confirm dependant rules, evidence dates and permitted activities before applying.':`Detailed statutory benchmarks, spouse/dependent multipliers, and compliance rules for ${country.name}`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    const visaRows = getStructuredVisaRows(country).map(row => row.map(cell => sanitizePdfText(cell)));
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Consular Dimension', 'Statutory Requirement & Threshold', 'Practical Implementation Advice']],
      body: visaRows,
      theme: 'striped',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 44, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 68, fontStyle: 'bold', textColor: INDIGO_600 },
        2: { cellWidth: contentWidth - 112, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.2 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'PATHWAY FROM TEMPORARY RESIDENCY TO PERMANENT RESIDENCY & CITIZENSHIP',
      country.id === 'portugal'
        ? 'Keep dated records of applications, permits, renewals and absences. Confirm how time counts for your specific route before making long-term commitments. A residence visa, permanent residence and nationality are different legal decisions.'
        : `Upon visa approval, confirm in-country registration, reporting, and renewal procedures directly with ${country.name}'s immigration authority. Do not assume temporary retirement or long-stay permits lead to permanent residency or citizenship—verify eligibility and required stay days under current statutory law.`,
      TEAL_600,
      TEAL_LIGHT
    );

    const pdfDossierDetail = getCountryDossierDetail(country);
    if (pdfDossierDetail.keyRuleRows && pdfDossierDetail.keyRuleRows.length > 0) {
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[`${country.name} Key Rule / Pathway`, 'Rule & Eligibility Summary', 'Important Planning Caveat']],
        body: pdfDossierDetail.keyRuleRows.map(r => [
          sanitizePdfText(r.refNum ? `${r.topic} [${r.refNum}]` : r.topic),
          sanitizePdfText(r.summary),
          sanitizePdfText(r.caveat),
        ]),
        theme: 'grid',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.4 },
        columnStyles: {
          0: { cellWidth: 40, fontStyle: 'bold', fillColor: TEAL_LIGHT, textColor: SLATE_900 },
          1: { cellWidth: 74, textColor: SLATE_700 },
          2: { cellWidth: contentWidth - 114, textColor: INDIGO_900, fontStyle: 'bold' },
        },
        bodyStyles: { fontSize: 6.9, cellPadding: 1.55 },
      });
      currentY = (doc as any).lastAutoTable.finalY + 4;
    }

    if (country.id === 'portugal') {
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Post-Arrival Step (Portugal)', 'Statutory Window / Rule', 'Official Portal & Practical Note']],
        body: [
          [
            'Driving Licence Exchange (IMT)',
            'Recognition and exchange deadlines depend on issuing country, licence and residence status.',
            'https://www.imt-ip.pt/ - Confirm the applicable agreement and deadline before driving as a resident.',
          ],
          [
            'Emergency & Health Triage',
            '112 emergency. Mainland SNS 24: 808 24 24 24. See 19C for islands.',
            'https://www.sns24.gov.pt  — Non-urgent guidance, e-prescriptions, and electronic medical certificates for driving applications.',
          ],
          [
            'Schengen / ETIAS Entry',
            'For eligible short visits, count up to 90 days across Schengen in a rolling 180 days. Check passport and visa rules.',
            'https://travel-europe.europa.eu/etias - Check the start date, fee and exemptions directly with the EU before applying.',
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 7.4 },
        columnStyles: {
          0: { cellWidth: 42, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 66, textColor: SLATE_700 },
          2: { cellWidth: contentWidth - 108, textColor: INDIGO_600 },
        },
        bodyStyles: { fontSize: 7.0, cellPadding: 1.8 },
      });
      currentY = (doc as any).lastAutoTable.finalY + 4;
    }
  }

  // =========================================================================
  // PAGE 7: CHAPTER 03 - SHORT-STAY, SCOUTING & DIGITAL NOMAD VISAS
  // =========================================================================
  if (options.includeShortTermVisas) {
    startNewChapterPage();

    drawChapterHeader(
      '03',
      'Short-Stay, Trial Scouting & Digital Nomad Entry Pathways',
      `Tourist waivers, seasonal snowbird stays, and flexible remote work permits in ${country.name}`,
      AMBER_600,
      AMBER_LIGHT
    );

    embedVisual(renderShortTermVisasChart(country.name, shortVisas), 0.5, 4.5);

    const shortVisaBody = shortVisas.map(v => [
      sanitizePdfText(`${v.name}\n[${v.category}]`),
      sanitizePdfText(v.duration),
      sanitizePdfText(v.financialRequirement),
      sanitizePdfText(`${v.processingMethod}\nTime: ${v.processingTime}\nFee: ${v.estimatedCost}`),
      sanitizePdfText(
        `Ideal For: ${v.idealFor}\nActivities: ${v.allowedActivities}\nConditions: ${v.keyConditions.join('; ')}`
      ),
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Short-Stay / Trial Pathway',
        'Max Duration',
        'Financial Solvency',
        'Processing & Cost',
        'Ideal Retiree Profile, Activities & Conditions',
      ]],
      body: shortVisaBody,
      theme: 'grid',
      headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 38, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 22, halign: 'center', fontStyle: 'bold', textColor: AMBER_600 },
        2: { cellWidth: 34, textColor: SLATE_700 },
        3: { cellWidth: 32, textColor: SLATE_700 },
        4: { cellWidth: contentWidth - 126, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.4, cellPadding: 2.1 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // 3 Decision-Aid Frameworks from ShortTermVisaOptions
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Trial Stay Strategy', 'Recommended Entry Pathway', 'Tax & Legal Advantage for Retirees']],
      body: [
        [
          '1. 30-to-90 Day Scouting Trip',
          country.id==='spain'?'Visa exemption or Schengen visa, by passport':'Tourist Entry Waiver / e-Visa',
          M||reviewPlans[country.id]?'Check passport-specific limits. A short stay can have tax consequences.':country.id==='spain'?'Check your passport and count Schengen days across all member states. Tax residence requires a separate assessment.':'Zero local tax residency triggered; test neighborhoods, hospitals, and rental apartments firsthand before committing.',
        ],
        [
          '2. Semi-Retired / Consulting Income',
          'Digital Nomad / Remote Work Visa',
          reviewPlans[country.id]||country.id==='spain'?'Check permission for your contracts, employer and social security coverage before working.':'Legally continue earning overseas consulting, business, or remote employment income while living in-country.',
        ],
        [
          reviewPlans[country.id]||country.id==='spain'?'3. Repeat winter visits':'3. Seasonal Snowbird (Under 6 Mos/Yr)',
          country.id==='spain'?'Count 90 days in every rolling 180-day period.':'Temporary Visitor / Multiple-Entry Permit',
          M||reviewPlans[country.id]?'Count permitted days and tax residence separately. Confirm each re-entry with immigration.':country.id==='spain'?'Visitor days and tax residence are separate tests. A multiple-entry visa does not reset your Schengen allowance.':'Enjoy peak sunny weather months in-country while remaining below the 183-day domestic tax residency threshold.',
        ],
      ],
      theme: 'striped',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 44, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 46, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: contentWidth - 90, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2 },
    });
  }

  // =========================================================================
  // PAGES 8, 9, 10 & 11: CHAPTERS 04, 05, 06 & 06B - HEALTHCARE, EMERGENCY & INSURANCE
  // =========================================================================
  if (includeHealthcare) {
    // PAGE 8: CHAPTER 04 - HEALTHCARE INFRASTRUCTURE & ROUTINE CARE
    startNewChapterPage();

    drawChapterHeader(
      '04',
      'Healthcare Infrastructure, Routine Care & Pharmacy Protocol',
      `Public vs. private clinical networks, doctor wait times, hospital groups, and prescription rules in ${country.name}`,
      TEAL_600,
      TEAL_LIGHT
    );

    embedVisual(renderHealthcareGaugeTrio(country.name, hc), 0.5, 4.5);

    drawParagraph(hc.routineCare.executiveSummary, 9.0, SLATE_900);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Overall Healthcare Score',
        'Routine Care Ease Score',
        'Private GP Wait Time',
        'Private Specialist Wait',
        'Public System Name',
      ]],
      body: [[
        `${hc.overallScore} / 100`,
        `${hc.routineCare.easeScore} / 100 (${hc.routineCare.easeVerdict})`,
        sanitizePdfText(hc.routineCare.gpWaitTimePrivate),
        sanitizePdfText(hc.routineCare.specialistWaitTimePrivate),
        sanitizePdfText(hc.routineCare.publicSystemName),
      ]],
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.5, halign: 'center' },
      bodyStyles: { fontSize: 7.6, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Clinical Care Dimension', 'Operational Standard & Retiree Access Guidance']],
      body: [
        ['Public Healthcare System Overview', sanitizePdfText(hc.routineCare.publicSystemOverview)],
        ['Public Queue & Wait Time Reality', sanitizePdfText(hc.routineCare.publicWaitTimeNote)],
        ['Private Concierge System Overview', sanitizePdfText(hc.routineCare.privateSystemOverview)],
        ['English-Speaking Doctors & Staff', sanitizePdfText(hc.routineCare.englishSpeakingStaff)],
        [
          'Hospital networks',
          sanitizePdfText(hc.routineCare.topHospitalNetworks.map((h, i) => `(${i + 1}) ${h}`).join('   |   ')),
        ],
        ['Pharmacies & Prescription Pricing', sanitizePdfText(hc.routineCare.pharmacyAndPrescriptions)],
        [
          'Prescription Transition Checklist',
          sanitizePdfText(
            hc.routineCare.prescriptionRulesChecklist.map((step, i) => `[Step ${i + 1}] ${step}`).join('\n')
          ),
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold', fillColor: TEAL_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.1 },
    });

    // PAGE 9: CHAPTER 05 - EMERGENCY MEDICAL SERVICES, ER TRIAGE & MEDEVAC
    startNewChapterPage();

    drawChapterHeader(
      '05',
      'Emergency Medical Services, ER Triage & Medevac Readiness',
      `Emergency dispatch numbers, ambulance response, ER admission deposits, and trauma protocols in ${country.name}`,
      ROSE_600,
      ROSE_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Emergency Dispatch Number',
        'Response Reliability Score',
        'Operational Dispatch Verdict',
        'Operator & Dispatch Note',
      ]],
      body: [[
        `Dial ${ sanitizePdfText(hc.emergencyServices.emergencyNumberPrimary) }`,
        `${hc.emergencyServices.responseReliabilityScore} / 100`,
        sanitizePdfText(hc.emergencyServices.responseVerdict),
        sanitizePdfText(hc.emergencyServices.emergencyNumberNote),
      ]],
      theme: 'grid',
      headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.8, halign: 'center' },
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold', halign: 'center', textColor: ROSE_600 },
        1: { cellWidth: 28, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
        2: { cellWidth: 48, fontStyle: 'bold', textColor: SLATE_900 },
        3: { cellWidth: contentWidth - 110, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.2 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Emergency & Trauma Protocol', 'Field Guidance & Hospital Admission Standard']],
      body: [
        ['Ambulance Dispatch Strategy', sanitizePdfText(hc.emergencyServices.ambulanceGuidance)],
        [
          'ER Triage & Admission Deposit / GOP Rules',
          sanitizePdfText(hc.emergencyServices.erTriageAndAdmissionProtocol),
        ],
        ['When to Choose Public vs. Private ER', sanitizePdfText(hc.emergencyServices.publicVsPrivateEr)],
        ['Trauma Centers & Medevac Readiness', sanitizePdfText(hc.emergencyServices.medevacAndTraumaReadiness)],
        [
          'Mandatory 4-Point Emergency Preparedness Checklist',
          sanitizePdfText(
            hc.emergencyServices.emergencyActionChecklist.map((item, i) => `[${i + 1}] ${item}`).join('\n')
          ),
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 50, fontStyle: 'bold', fillColor: ROSE_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 50, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.7, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'CRITICAL ER ADMISSION RULE FOR EXPAT RETIREES',
      ['spain','portugal'].includes(country.id)?'Call 112 for immediate danger. Confirm planned private admission terms directly with the facility.':country.region === 'Europe'
        ? `Public hospital emergency rooms in ${country.name} stabilize life-threatening emergencies regardless of payment status. For private hospitals, always carry your private insurance card and a major credit card (EUR 500–2,000 available limit is generally prudent) for elective or inpatient admissions pending your insurer's Guarantee of Payment (GOP).`
        : `Always carry your private insurance policy card alongside a dedicated Visa or Mastercard with sufficient available credit (typically $2,500–$5,000 USD depending on hospital tier). While life-threatening emergencies are stabilized immediately, private hospitals in many non-European destinations may request a card authorization prior to inpatient surgical admission while awaiting your insurer's Guarantee of Payment (GOP).`,
      ROSE_600,
      ROSE_LIGHT
    );

    // PAGE 10: CHAPTER 06 - EXPAT HEALTH INSURANCE TIERS & PRE-EXISTING STRATEGY
    startNewChapterPage();

    drawChapterHeader(
      '06',
      'Expat Health Insurance Tiers, Consular Rules & Pre-Existing Strategy',
      ['portugal','spain','thailand','malaysia','colombia','greece'].includes(country.id)?"Check the plan, age at entry, renewal conditions and exclusions before applying.":`Consular insurance compliance, age-banded monthly premiums, home-country portability, and chronic care strategy`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      body: [
        [
          `Consular Visa Mandate (${hc.insurance.visaRequirementHeadline})`,
          sanitizePdfText(hc.insurance.visaInsuranceDetails),
        ],
        [
          'Public Healthcare Eligibility & Enrollment',
          sanitizePdfText(
            `${hc.insurance.publicHealthcareEligibility} | Enrollment Timing: ${hc.insurance.publicBuyInTimeline} | Est. Cost: ${hc.insurance.publicMonthlyCostEstimate}`
          ),
        ],
        [
          'Pre-Existing Conditions Strategy',
          sanitizePdfText(hc.insurance.preExistingConditionsStrategy),
        ],
        [
          'Home-Country Coverage & Portability Check',
          sanitizePdfText(hc.insurance.homeCountryCoverageNote),
        ],
      ],
      theme: 'grid',
      columnStyles: {
        0: { cellWidth: 52, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: INDIGO_900 },
        1: { cellWidth: contentWidth - 52, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.5, cellPadding: 2.1 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // 3-Tier Age-Banded Insurance Matrix
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Coverage Tier & Providers',
        'Single (55-64)',
        'Single (65-74)',
        'Couple (Age 60)',
        'Coverage Scope & Pre-Existing Condition Rules',
      ]],
      body: hc.insurance.insuranceTiers.map(tier => [
        sanitizePdfText(`${tier.tierName}\nProviders: ${tier.providerExamples}`),
        sanitizePdfText(tier.singleAge55to64MonthlyUSD),
        sanitizePdfText(tier.singleAge65to74MonthlyUSD),
        sanitizePdfText(tier.coupleAge60MonthlyUSD),
        sanitizePdfText(`${tier.coverageHighlights}\nPre-Existing Rule: ${tier.preExistingConditionsRule}`),
      ]),
      theme: 'striped',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.6 },
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 23, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 23, halign: 'center', fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: 24, halign: 'center', fontStyle: 'bold', textColor: VIOLET_600 },
        4: { cellWidth: contentWidth - 110, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.3, cellPadding: 2 },
    });

    if (hc.insurance.ageBandedQuotes && hc.insurance.ageBandedQuotes.length > 0) {
      currentY = (doc as any).lastAutoTable.finalY + 4;
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          'Age Band',
          'Local Inpatient',
          'Local Comprehensive',
          'Intl / Visa-Compliant',
          'Underwriting Note (Illustrative)',
        ]],
        body: hc.insurance.ageBandedQuotes.map(q => [
          sanitizePdfText(q.age),
          sanitizePdfText(q.localInpatientUSD),
          sanitizePdfText(q.localComprehensiveUSD),
          sanitizePdfText(q.intlOrOaCompliantUSD),
          sanitizePdfText(q.note),
        ]),
        theme: 'grid',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.2 },
        columnStyles: {
          0: { cellWidth: 16, halign: 'center', fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 28, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
          2: { cellWidth: 32, halign: 'center', fontStyle: 'bold', textColor: INDIGO_600 },
          3: { cellWidth: 28, halign: 'center', fontStyle: 'bold', textColor: VIOLET_600 },
          4: { cellWidth: contentWidth - 104, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 6.7, cellPadding: 1.4 },
      });
    }

    // PAGE 11: CHAPTER 06B - OUT-OF-POCKET CASH TARIFFS & REGIONAL CITY MEDICAL HUBS
    startNewChapterPage();

    drawChapterHeader(
      '06B',
      'Private Out-of-Pocket Cash Tariffs & Regional Medical Hubs',
      country.id==='thailand'?'Ask for a hospital quote':country.id==='spain'?'Private care pricing depends on the exact service. Ask for a written estimate.':country.id==='portugal'?'CUF Tejo, Lisbon. Selected self-pay prices published 1 February 2026. Confirm current fees including extras.':`Self-pay private procedure benchmarks and hospital infrastructure across ${country.name}'s top expat cities`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    if(!['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)) embedVisual(renderCashProcedureComparisonChart(country.name, hc), 0.5, 4.5);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Medical Procedure / Diagnostic Service', country.id==='thailand'?'Ask for a hospital quote':country.id==='spain'?'Private care pricing depends on the exact service. Ask for a written estimate.':country.id==='spain'?'Pricing':country.id==='portugal'?'CUF Tejo (EUR)':'Private Self-Pay Cash Tariff (USD)', 'Clinical Context & Notes']],
      body: hc.insurance.outOfPocketBenchmarks.map(item => [
        sanitizePdfText(item.procedure),
        sanitizePdfText(item.privateCashPriceUSD),
        sanitizePdfText(item.notes),
      ]),
      theme: 'striped',
      headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 58, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 42, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: contentWidth - 100, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.2 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 6;

    // Regional City Medical Hub Classification Table
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['City / Expat Hub', 'Medical Infrastructure Classification', 'Hospital & Specialist Capabilities Summary']],
      body: hc.cityMedicalHubs.map(hub => [
        sanitizePdfText(hub.cityName),
        sanitizePdfText(hub.tierLabel),
        sanitizePdfText(hub.facilitiesSummary),
      ]),
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 36, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 46, fontStyle: 'bold', textColor: INDIGO_600 },
        2: { cellWidth: contentWidth - 82, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      ['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)?'COMPARING QUOTES':'HIGH-DEDUCTIBLE + SELF-PAY OPTIMIZATION STRATEGY',
      ['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)?'Compare the annual premium plus expected co-payments with the cost of paying directly. Check exclusions, waiting periods, annual caps and renewal conditions. Budget separately for uncovered care.':`Because private GP consultations (${hc.insurance.outOfPocketBenchmarks[0]?.privateCashPriceUSD}) and specialist visits (${hc.insurance.outOfPocketBenchmarks[1]?.privateCashPriceUSD}) are highly affordable in ${country.name}, many savvy expat retirees select an inpatient hospital policy with a $1,500–$2,500 annual deductible (cutting monthly insurance premiums by 35%–45%) and pay cash out-of-pocket for routine clinic checkups and dental cleanings.`,
      TEAL_600,
      TEAL_LIGHT
    );
  }

  // =========================================================================
  // PAGES 12, 13, 14 & 15: CHAPTERS 07, 07B, 08 & 09 - COST OF LIVING, BUDGET CALC, REAL ESTATE & FIRE
  // =========================================================================
  if (options.includeCostAndBudget) {
    // PAGE 12: CHAPTER 07 - COST OF LIVING & DUAL-CURRENCY ITEMIZED TELEMETRY
    startNewChapterPage();

    drawChapterHeader(
      '07',
      paths?'Long-term household costs in two currencies':'Monthly living costs in two currencies',
      `Illustrative monthly and annual budgets in USD and ${currencyInfo.code} (${Number(currencyInfo.rate.toFixed(5))} ${currencyInfo.code}/USD) for ${country.name}`,
      AMBER_600,
      AMBER_LIGHT
    );

    embedVisual(renderBudgetDonutAndTiersChart(country), 0.5, 4.5);

    const col = country.costOfLiving;
    const singleMo = M?M.single.core:col.monthlyBudgetSingleUSD;
    const coupleMo = M?M.couple.core:col.monthlyBudgetCoupleUSD;
    const toLocalStr = (usd: number) =>
      `${Math.round(usd * currencyInfo.rate).toLocaleString('en-US')} ${currencyInfo.code}`;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Expense Category',
        'Monthly (USD / Local)',
        country.id==='thailand'?'Annual USD / key':'Annualized (USD)',
        'Benchmark Context & Notes',
      ]],
      body: country.id==='thailand' ? [
        ['Single adult', '$1,289 (43,700 THB)', '$15,468', 'Monthly spending plan. Replace each limit with local quotes.'],
        ['Two adults', '$2,111 (71,600 THB)', '$25,332', 'Excludes tax, relocation, emergencies and irregular expenses.'],
        ['Housing', '18,000 / 24,000 THB', 'Single / pair', 'Search ceilings on an annual lease.'],
        ['Food at home', '7,500 / 13,000 THB', 'Single / pair', 'Four shopping rounds including restocking.'],
        ['Household services', '2,700 / 3,600 THB', 'Single / pair', 'Power, water, internet and phone. Check the meter rate.'],
        ['Healthcare reserve', '12,000 / 24,000 THB', 'Single / pair', 'Not a premium quote. Budget separately for exclusions.'],
        ['Meals out', '1,500 / 3,000 THB', 'Single / pair', 'Ten meals per adult at THB 150.'],
        ['Local transport', '2,000 / 4,000 THB', 'Single / pair', 'Check routes before committing to a lease.'],
        ['Annual plan in THB', '524,400 / 859,200', 'Single / pair', 'USD annual totals use rounded monthly conversions. ECB rates available free at www.ecb.europa.eu.']
      ] : [

        [
          'Total Baseline Living Budget (Single Retiree)',
          `$${singleMo.toLocaleString('en-US')} (${toLocalStr(singleMo)})`,
          `$${(singleMo * 12).toLocaleString('en-US')} / yr`,
          M||reviewPlans[country.id]?'ReFIREly spending plan, not a market average. See chapter 19C for local inputs.':country.id==='spain'?'Planning scenario in EUR 1,870. Replace rent and health reserves with personal quotes.':'All-inclusive: 1-bed rent, utilities, groceries, dining, transit & health insurance',
        ],
        [
          'Total Baseline Living Budget (Retired Couple)',
          `$${coupleMo.toLocaleString('en-US')} (${toLocalStr(coupleMo)})`,
          `$${(coupleMo * 12).toLocaleString('en-US')} / yr`,
          M||reviewPlans[country.id]?'Two adults sharing housing. Health reserves are not insurance quotes.':'Shared 1-2 bedroom residence with combined household groceries, dining & insurance',
        ],
        [
          'Central rent scenario (50 m2)',
          `$${col.rent1BedCenterUSD.toLocaleString('en-US')} (${toLocalStr(col.rent1BedCenterUSD)})`,
          `$${(col.rent1BedCenterUSD * 12).toLocaleString('en-US')} / yr`,
          `Planning allowance for central housing. Prime ${country.capital} neighborhoods run higher (see Ch. 08)`,
        ],
        [
          'Apartment Rent (1-Bed Outer Suburbs / Provincial)',
          `$${col.rent1BedOutsideUSD.toLocaleString('en-US')} (${toLocalStr(col.rent1BedOutsideUSD)})`,
          `$${(col.rent1BedOutsideUSD * 12).toLocaleString('en-US')} / yr`,
          'Quieter residential district or charming inland town (25-35% rent savings)',
        ],
        [
          'Spacious 2-3 Bed Villa / Upscale Penthouse',
          `$${Math.round(col.rent1BedCenterUSD * 1.55).toLocaleString('en-US')} (${toLocalStr(col.rent1BedCenterUSD * 1.55)})`,
          `$${(Math.round(col.rent1BedCenterUSD * 1.55) * 12).toLocaleString('en-US')} / yr`,
          'Detached villa with garden/terrace or luxury sea-view condominium',
        ],
        [
          'Utilities (Power, Water, Gas, A/C + 500Mbps Fiber)',
          `$${col.utilitiesMonthlyUSD.toLocaleString('en-US')} (${toLocalStr(col.utilitiesMonthlyUSD)})`,
          `$${(col.utilitiesMonthlyUSD * 12).toLocaleString('en-US')} / yr`,
          country.id==='portugal'?'ERSE 2026 table 5-16: EUR 446 per year for electricity alone at 1,900 kWh and 3.45 kVA, regulated example.':'Standard 85m2 apartment utilities plus high-speed fiber internet & mobile eSIM',
        ],
        [
          'Fresh Markets & Local Groceries (Single / Couple)',
          `$${(reviewPlans[country.id]?.groceries ?? Math.round(col.groceriesIndex * 7.5))} / $${Math.round((reviewPlans[country.id]?.groceries ?? col.groceriesIndex * 7.5) * 1.75)}`,
          `$${((reviewPlans[country.id]?.groceries ?? Math.round(col.groceriesIndex * 7.5)) * 12).toLocaleString('en-US')} / yr (Single)`,
          `Household grocery allowance. Adjust to your diet.`,
        ],
        [
          ['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)?'Health spending reserve':'Comprehensive Private Health Insurance',
          `$${col.healthcareMonthlyUSD.toLocaleString('en-US')} (${toLocalStr(col.healthcareMonthlyUSD)})`,
          `$${(col.healthcareMonthlyUSD * 12).toLocaleString('en-US')} / yr`,
          ['spain','portugal','thailand','malaysia','colombia','greece'].includes(country.id)?'Planning allowance only. Request a written insurance quote.':`Healthcare Score ${country.lifestyle.healthcareScore}/100; private hospital & specialist coverage`,
        ],
        [
          'Casual Restaurant Dining (Per Meal Benchmark)',
          `$${col.mealInexpensiveUSD.toFixed(2)} (${toLocalStr(col.mealInexpensiveUSD)})`,
          `~$${Math.round(col.mealInexpensiveUSD * 104).toLocaleString('en-US')} / yr (2x/wk)`,
          'Everyday local lunch or casual neighborhood eatery',
        ],
      ],
      theme: 'striped',
      headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 56, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 40, fontStyle: 'bold', textColor: AMBER_600 },
        2: { cellWidth: 28, fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 124, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.5, cellPadding: 2 },
    });

    if(focus!=='nomad'){
    // PAGE 13: CHAPTER 07B - ANNUAL RETIREMENT BUDGET CALCULATOR & PERIODIC OVERHEADS
    startNewChapterPage();

    drawChapterHeader(
      '07B',
      'Annual retirement budget and periodic costs',
      `Plan for occasional bills, one-time moving costs and a cash reserve.`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    // Compute the 3 lifestyle configurations from AnnualRetirementBudgetCalculator
    const calcBaseGroceries = (reviewPlans[country.id]?.groceries ?? Math.round(col.groceriesIndex * 7.5));
    const coastalSingleMo =
      col.rent1BedOutsideUSD +
      calcBaseGroceries +
      Math.round(col.mealInexpensiveUSD * 10 + 60) +
      (col.utilitiesMonthlyUSD + 40) +
      col.healthcareMonthlyUSD +
      55 +
      110;
    const centerCoupleMo =
      Math.round(col.rent1BedCenterUSD * 1.15) +
      Math.round(calcBaseGroceries * 1.75) +
      Math.round(col.mealInexpensiveUSD * 18 + 120) +
      Math.round(col.utilitiesMonthlyUSD * 1.3 + 40) +
      Math.round(col.healthcareMonthlyUSD * 1.85) +
      95 +
      180;
    const luxuryVillaCoupleMo =
      Math.round(col.rent1BedCenterUSD * 1.55) +
      Math.round(calcBaseGroceries * 1.75 * 1.35) +
      Math.round(col.mealInexpensiveUSD * 36 + 120) +
      Math.round(col.utilitiesMonthlyUSD * 1.3 + 40) +
      Math.round(col.healthcareMonthlyUSD * 1.85 * 1.55) +
      (country.region === 'Europe' ? 380 : 260) +
      (country.region === 'Southeast Asia' || country.region === 'Americas' ? 140 : 280) +
      180;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Budget Calculator Configuration',
        'Monthly Core Outlay',
        'Annualized Core Living',
        'Included Housing, Dining, Transit & Healthcare Profile',
      ]],
      body: [
        [
          'Profile A: Single — Coastal / Suburban Value',
          `$${coastalSingleMo.toLocaleString('en-US')} / mo`,
          `$${(coastalSingleMo * 12).toLocaleString('en-US')} / yr`,
          '1-Bed outside center, local produce markets, moderate dining (10x/mo), public transit, standard private health.',
        ],
        [
          'Profile B: Couple — Walkable City Center',
          `$${centerCoupleMo.toLocaleString('en-US')} / mo`,
          `$${(centerCoupleMo * 12).toLocaleString('en-US')} / yr`,
          'Spacious center apartment, local groceries, 18 restaurant meals/mo, public transit + ride-share, couple health policy.',
        ],
        [
          'Profile C: Couple — Upscale Villa & Car',
          `$${luxuryVillaCoupleMo.toLocaleString('en-US')} / mo`,
          `$${(luxuryVillaCoupleMo * 12).toLocaleString('en-US')} / yr`,
          '2-3 Bed Villa, imported specialty groceries, frequent dining (36x/mo), private car ownership, premium global health + housekeeping.',
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 30, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 32, fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 110, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.2 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // Annual Periodic & One-Time Overheads Table (from AnnualRetirementBudgetCalculator)
    const annualFlightsSingle = M?M.single.periodic[0]:country.region === 'Americas' ? 850 : 1400;
    const annualFlightsCouple = M?M.couple.periodic[0]:annualFlightsSingle * 2;
    const annualVisaLegalSingle = M?M.single.periodic[1]:450;
    const annualVisaLegalCouple = M?M.couple.periodic[1]:800;
    const annualSetupSingle = M?M.single.periodic[3]+M.single.margin:1200;
    const annualSetupCouple = M?M.couple.periodic[3]+M.couple.margin:1800;
    const annualMedBufferSingle = M?M.single.periodic[2]:600;
    const annualMedBufferCouple = M?M.couple.periodic[2]:1100;
    const totalOverheadsSingle =
      annualFlightsSingle + annualVisaLegalSingle + annualSetupSingle + annualMedBufferSingle;
    const totalOverheadsCouple =
      annualFlightsCouple + annualVisaLegalCouple + annualSetupCouple + annualMedBufferCouple;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Annual Periodic & Contingency Reserve Item',
        'Single Annual Reserve',
        'Couple Annual Reserve',
        'Financial Planning Purpose',
      ]],
      body: [
        [
          '1. Annual Return Home Visits & Regional Flights',
          `$${annualFlightsSingle.toLocaleString('en-US')} / yr`,
          `$${annualFlightsCouple.toLocaleString('en-US')} / yr`,
          'Round-trip international airfare to visit family plus regional holiday travel.',
        ],
        [
          '2. Visa Renewals, Legal & Cross-Border CPA Fees',
          `$${annualVisaLegalSingle.toLocaleString('en-US')} / yr`,
          `$${annualVisaLegalCouple.toLocaleString('en-US')} / yr`,
          'Biometric residency card renewals, apostilles, and dual-country tax filings.',
        ],
        [
          M?'3. Contingency and optional planning margin':'3. Home Furnishing, Appliances & Tech Replacement',
          `$${annualSetupSingle.toLocaleString('en-US')} / yr`,
          `$${annualSetupCouple.toLocaleString('en-US')} / yr`,
          M?'Planning buffer included in the headline. Not a market quote.':'Amortized household setup, dehumidifiers/air purifiers, laptops, and home upkeep.',
        ],
        [
          '4. Out-of-Pocket Dental, Vision & Deductible Buffer',
          `$${annualMedBufferSingle.toLocaleString('en-US')} / yr`,
          `$${annualMedBufferCouple.toLocaleString('en-US')} / yr`,
          'Covers policy deductibles, dental crowns, prescription eyewear, and pharmacy copays.',
        ],
        [
          'TOTAL ANNUAL PERIODIC OVERHEAD RESERVE',
          `$${totalOverheadsSingle.toLocaleString('en-US')} / yr`,
          `$${totalOverheadsCouple.toLocaleString('en-US')} / yr`,
          `Add ~$${Math.round(totalOverheadsSingle / 12)}/mo (Single) or ~$${Math.round(totalOverheadsCouple / 12)}/mo (Couple) to core budget.`,
        ],
      ],
      theme: 'striped',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 58, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 30, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 30, fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 118, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.5, cellPadding: 2 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // Complete Budget & FIRE Reconciliation Bridge (ties Cover/Ch 07 baseline to realistic burn, SWR, setup & cash reserve)
    const coreSingleMo = M?M.single.core:col.monthlyBudgetSingleUSD;
    const coreCoupleMo = M?M.couple.core:col.monthlyBudgetCoupleUSD;
    const periodicSingleMo = Math.round(totalOverheadsSingle / 12);
    const periodicCoupleMo = Math.round(totalOverheadsCouple / 12);
    const totalRealisticSingleMo = coreSingleMo + periodicSingleMo;
    const totalRealisticCoupleMo = coreCoupleMo + periodicCoupleMo;
    const swrRealisticSingle = totalRealisticSingleMo * 12 * 25;
    const swrRealisticCouple = totalRealisticCoupleMo * 12 * 25;
    const oneTimeRelocSingle = Math.round(
      col.rent1BedCenterUSD * 3 + (country.region === 'Americas' ? 950 : 1450) + 1250 + 900
    );
    const oneTimeRelocCouple = Math.round(
      col.rent1BedCenterUSD * 3 + (country.region === 'Americas' ? 1900 : 2900) + 1850 + 1350
    );
    const emergencySingle = coreSingleMo * 6;
    const emergencyCouple = coreCoupleMo * 6;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Budget & FIRE Reconciliation Bridge',
        'Single',
        'Couple',
        'How This Connects to Cover & Ch. 07 Totals',
      ]],
      body: [
        [
          'Core Monthly Baseline (Cover / Ch. 07)',
          `$${coreSingleMo.toLocaleString('en-US')} / mo`,
          `$${coreCoupleMo.toLocaleString('en-US')} / mo`,
          'Ongoing day-to-day living (rent, groceries, dining, utilities, local transit, basic health).',
        ],
        [
          'Periodic Contingency Reserve (/ 12 mo)',
          `+$${periodicSingleMo.toLocaleString('en-US')} / mo`,
          `+$${periodicCoupleMo.toLocaleString('en-US')} / mo`,
          'Annual return flights, visa renewals/CPA, furnishing replacement, and medical deductibles.',
        ],
        [
          'Total Realistic Monthly Equivalent',
          `$${totalRealisticSingleMo.toLocaleString('en-US')} / mo`,
          `$${totalRealisticCoupleMo.toLocaleString('en-US')} / mo`,
          'Fully loaded ongoing burn rate to stress-test pension or portfolio withdrawals.',
        ],
        [
          '4.0% SWR Portfolio Target (x 300)',
          `$${swrRealisticSingle.toLocaleString('en-US')}`,
          `$${swrRealisticCouple.toLocaleString('en-US')}`,
          'Capital needed at 4.0% safe withdrawal rate (before taxes/Social Security offsets).',
        ],
        [
          'Est. One-Time Relocation Setup',
          `$${oneTimeRelocSingle.toLocaleString('en-US')}`,
          `$${oneTimeRelocCouple.toLocaleString('en-US')}`,
          'Separate one-time cash: move-in deposits/1st mo, one-way flights, legal/apostilles, starter items.',
        ],
        [
          'Liquid Emergency Reserve (6x Core)',
          `$${emergencySingle.toLocaleString('en-US')}`,
          `$${emergencyCouple.toLocaleString('en-US')}`,
          'Held in cash/short-term instruments outside equities for unexpected moves or medical events.',
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 56, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 28, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 28, fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 112, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.1, cellPadding: 1.8 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 3.5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.6);
    doc.setTextColor(...SLATE_600);
    const reconNote = doc.splitTextToSize(
      `Reconciliation Note: Headline Cover and Ch. 07 figures ($${coreSingleMo.toLocaleString('en-US')}/mo single; $${coreCoupleMo.toLocaleString('en-US')}/mo couple) are illustrative household spending plans. Profiles A–C above model alternative lifestyle tiers (suburban value, city center, upscale villa). One-time relocation setup and the 6-month liquid cash reserve are kept separate from ongoing monthly burn.`,
      contentWidth
    );
    doc.text(reconNote, margin, currentY);
    currentY += reconNote.length * 3.1 + 2;

    }
    const finance=getCountryFinanceAndTaxProfile(country);
    startNewChapterPage();
    const drawFinanceTable=(heading:string, rows:string[][])=>{
      autoTable(doc,{
        startY:currentY,margin:{left:margin,right:margin,top:23,bottom:23},
        head:[['Topic',heading]],
        body:rows.map(row=>row.map(value=>sanitizePdfText(value))),
        theme:'striped',rowPageBreak:'avoid',
        headStyles:{fillColor:TEAL_600},columnStyles:{0:{cellWidth:45,fontStyle:'bold',textColor:INDIGO_900}},
        bodyStyles:{fontSize:8.5,cellPadding:2.4}
      });
      currentY=(doc as any).lastAutoTable.finalY+5;
    };
    drawChapterHeader('07C','Tax residence and income',
      'Check whether your pension, investments and transfers are taxable with a qualified adviser.',
      TEAL_600,TEAL_LIGHT);
    drawFinanceTable(country.name+'  /  Tax planning',[
      ['Tax residence',finance.headlineSummary],
      ...finance.taxRulesMatrix.map(rule=>[rule.category,rule.applicableRateOrVerdict+' — '+rule.detailedExplanation]),
      ['Incoming transfers',finance.inboundRemittanceExplanation],
      ['Local tax ID',finance.localTaxIdName],
      ['Reporting',finance.centralBankReportingThreshold]
    ]);
    startNewChapterPage();
    drawChapterHeader('07D','Bank accounts and transfers',
      'Confirm current terms with the bank. Compare the amount you receive after fees and conversion.',
      TEAL_600,TEAL_LIGHT);
    drawFinanceTable('Opening an account',finance.accountOpeningChecklist.map((step,i)=>['Step '+(i+1),step]));
    drawFinanceTable('Banking options',[
      ...finance.banks.map(bank=>[bank.name,bank.expatOnboardingEase+'. '+bank.bestForRetirees]),
      ['Deposit protection',finance.depositInsuranceLimit]
    ]);
    drawFinanceTable('Example transfer of USD 3,000',finance.remittanceChannels.map(channel=>[
      channel.channelName,channel.typicalCostOn3000USD+' — '+channel.idealUseCase
    ]));

    // PAGE 14: CHAPTER 08 - HOUSING & RENTAL MARKET, NEIGHBORHOOD TIERS & EXPAT ENCLAVES
    if (options.includeHousingAndRentals !== false) {
      startNewChapterPage();

      drawChapterHeader(
        '08',
        'Housing & Rental Market, Neighborhood Tiers & Expat Enclaves',
        `Planning ranges (see Ch. 19C sources). Safety & walkability ratings are editorial estimates - not official crime statistics.`,
        VIOLET_600,
        VIOLET_LIGHT
      );

      embedVisual(renderRentComparisonChart(country, housing), 0.5, 3.0, 44);

      // Market Velocity & Metrics Overview Table
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Rental Market Parameter', 'Planning assumptions', 'Retiree Budget & Search Impact']],
        body: [
          [
            'Market Velocity & Competition',
            sanitizePdfText(housing.marketTrends.marketVelocity),
            'Indicates how rapidly quality expat apartments lease; prepare initial deposits early.',
          ],
          [
            'Inventory & Turnover Speed',
            sanitizePdfText(housing.marketTrends.inventoryAvailability),
            'Window available to inspect, conduct due diligence, and submit lease offer.',
          ],
          [
            'Annual Rental Price Trajectory',
            sanitizePdfText(housing.marketTrends.yearOverYearRentChange),
            'Benchmark for statutory lease renewal caps and multi-year budget planning.',
          ],
          [
            'Expat Lease Turnover Pressure',
            sanitizePdfText(housing.marketTrends.keyNomadOrTourismPressure),
            'Cyclical availability patterns driven by digital nomads, retirees, and local students.',
          ],
          [
            'Central rent scenario',
            `$${housing.avgNationalRent1BedCenterUSD.toLocaleString('en-US')} USD / month`,
            `Planning scenario only. Prime central ${country.capital} neighborhoods run higher (see table below).`,
          ],
          [
            'Lower rent scenario',
            `$${housing.avgNationalRent1BedOutsideUSD.toLocaleString('en-US')} USD / month`,
            `Provincial and suburban baseline offering tranquil walkability and lower overhead.`,
          ],
        ],
        theme: 'grid',
        headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 7.3 },
        columnStyles: {
          0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 44, fontStyle: 'bold', textColor: TEAL_600 },
          2: { cellWidth: contentWidth - 90, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 6.75, cellPadding: 1.3 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 3.0;

      // Safe Expat Neighborhoods Deep-Dive Matrix
      const safeNeighs = housing.safeExpatNeighborhoods.slice(0, 5);
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          'Neighborhood & Hub',
          'District Character',
          '1-Bed / 2-Bed Rent',
          'Safety & Walk',
          'Vibe, Transit & Target Persona',
        ]],
        body: safeNeighs.map((n: any) => [
          sanitizePdfText(`${n.name}\n[${n.city}]`),
          sanitizePdfText(n.districtType),
          `1-Bed: $${n.avgRent1BedUSD.toLocaleString('en-US')}\n2-Bed: $${n.avgRent2BedUSD.toLocaleString('en-US')}`,
          `Safety: ${n.safetyRating}/100\nWalk: ${n.walkabilityScore}/100`,
          sanitizePdfText(`${n.vibeAndHighlights}\nTransit: ${n.transitAccess}\nBest For: ${n.bestFor}`),
        ]),
        theme: 'striped',
        headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.1 },
        columnStyles: {
          0: { cellWidth: 32, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 30, textColor: INDIGO_600, fontStyle: 'bold' },
          2: { cellWidth: 30, textColor: TEAL_600, fontStyle: 'bold' },
          3: { cellWidth: 26, textColor: SLATE_700 },
          4: { cellWidth: contentWidth - 118, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 6.45, cellPadding: 1.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 3.0;

      const pdfSafetyRatings = safeNeighs.map((n: any) => Number(n.safetyRating)).filter((n: number) => !isNaN(n));
      const pdfMinSafety = pdfSafetyRatings.length ? Math.min(...pdfSafetyRatings) : country.lifestyle.safetyScore;
      const pdfMaxSafety = pdfSafetyRatings.length ? Math.max(...pdfSafetyRatings) : country.lifestyle.safetyScore;
      const pdfSafetyRange = pdfMinSafety === pdfMaxSafety ? `${pdfMinSafety}/100` : `${pdfMinSafety}-${pdfMaxSafety}/100`;

      drawCalloutBox(
        'EXPAT NEIGHBORHOOD SELECTION & SAFETY METHODOLOGY',
        sanitizePdfText(
          `${housing.marketTrends.outlookSummary} Methodology note: District safety ratings (${pdfSafetyRange}) are subjective editorial estimates of curated residential expat districts with security presence and active foot traffic - NOT official police statistics. ${country.name}'s national index (${country.lifestyle.safetyScore}/100) blends nationwide road fatalities, petty crime, regional advisories, and rural/urban disparities.`
        ),
        VIOLET_600,
        VIOLET_LIGHT
      );

      // PAGE 15: CHAPTER 08B - RENTAL LEGAL FRAMEWORK, BROKER FEES, MUST-CHECK CLAUSES & CAUTION ZONES
      startNewChapterPage();

      drawChapterHeader(
        '08B',
        'Rental Legal Framework, Broker Fees, Must-Check Clauses & Caution Zones',
        `Statutory tenant rights, deposit caps, broker commissions, and areas to exercise caution in ${country.name}`,
        INDIGO_600,
        INDIGO_LIGHT
      );

      // Broker Commissions & Statutory Legal Framework
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Legal / Regulatory Dimension', 'Statutory Mandate & Market Practice in ' + country.name]],
        body: [
          [
            'Broker Fee Responsibility',
            `${sanitizePdfText(housing.brokerAndFees.whoPaysBrokerFee)} | Standard: ${sanitizePdfText(
              housing.brokerAndFees.typicalBrokerCommission
            )}`,
          ],
          ['Guarantor & Tenant Requirements', sanitizePdfText(housing.brokerAndFees.guarantorRequirements)],
          ['Statutory Tenant Protections', sanitizePdfText(housing.legalRules.tenantProtectionsAndRentCaps)],
          [
            'Security Deposit Requirement',
            sanitizePdfText(housing.brokerAndFees.securityDepositRequirement),
          ],
          ['Deposit Return & Inventory Check', sanitizePdfText(housing.legalRules.inventoryAndDepositReturn)],
          ['Tax Registration Mandate', sanitizePdfText(housing.legalRules.registrationRequirement)],
          ['Lease Duration & Early Termination', sanitizePdfText(housing.legalRules.earlyTerminationNotice)],
        ],
        theme: 'grid',
        headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
        columnStyles: {
          0: { cellWidth: 48, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: INDIGO_900 },
          1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.2, cellPadding: 1.55 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 3.0;

      // 6 Must-Check Lease Clauses
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['#', 'Must-Check Lease Clause / Contract Safeguard']],
        body: housing.mustCheckClausesChecklist.slice(0, 6).map((clause: string, idx: number) => [
          `0${idx + 1}`,
          sanitizePdfText(clause),
        ]),
        theme: 'striped',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.3 },
        columnStyles: {
          0: { cellWidth: 10, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
          1: { cellWidth: contentWidth - 10, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.1, cellPadding: 1.45 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 3.0;

      // Caution Zones / Districts to Avoid
      const cautionDistricts = housing.areasToAvoidOrCaution.slice(0, 3);
      if (cautionDistricts.length > 0) {
        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          head: [['Caution District & City', 'Risk Category & Severity', 'Field Assessment & Retiree Precautions']],
          body: cautionDistricts.map((c: any) => [
            sanitizePdfText(`${c.districtName}\n[${c.city}]`),
            sanitizePdfText(`${c.riskCategory}\n[${c.severity}]`),
            sanitizePdfText(`${c.reason}\nAdvice: ${c.actionableSafetyAdvice}`),
          ]),
          theme: 'grid',
          headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.6 },
          columnStyles: {
            0: { cellWidth: 34, fontStyle: 'bold', textColor: SLATE_900 },
            1: { cellWidth: 40, fontStyle: 'bold', textColor: ROSE_600 },
            2: { cellWidth: contentWidth - 74, textColor: SLATE_700 },
          },
          bodyStyles: { fontSize: 7.1, cellPadding: 1.7 },
        });

        currentY = (doc as any).lastAutoTable.finalY + 4;
      }

      drawCalloutBox(
        'LEASE & ADDRESS REGISTRATION FOR IMMIGRATION COMPLIANCE',
        `Confirm local lease and address-registration requirements in ${country.name} (${housing.legalRules.registrationRequirement}). In many jurisdictions, proof of a properly executed lease or landlord registration receipt is required for visa filing, renewals, or banking.`,
        INDIGO_600,
        INDIGO_LIGHT
      );
    }

    // PAGE 16: CHAPTER 09 - FIRE FINANCIAL MODELING, SWR SENSITIVITY & GEO-ARBITRAGE
    if (focus!=='nomad' && options.includeFIREModeling !== false) {
      startNewChapterPage();

      drawChapterHeader(
        '09',
        paths?'Retirement and FIRE | Savings and withdrawal scenarios':'FIRE Financial Modeling, SWR Sensitivity & Geo-Arbitrage Economics',
        `Safe Withdrawal Rate (4.0% Standard vs. 3.5% Conservative) nest egg targets and US/UK domestic arbitrage savings`,
        EMERALD_700,
        TEAL_LIGHT
      );

      embedVisual(renderFireLongevityChart(country), 0.5, 4.5);

      const leanSingle = Math.round(singleMo * 0.8);
      const luxSingle = Math.round(singleMo * 1.5);
      const leanCouple = Math.round(coupleMo * 0.8);
      const luxCouple = Math.round(coupleMo * 1.5);

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          'Lifestyle Tier Mode',
          'Single Monthly / Annual',
          'Single 4% SWR / 3.5% SWR',
          'Couple Monthly / Annual',
          'Couple 4% SWR / 3.5% SWR',
        ]],
        body: [
          [
            'Lean FIRE (Frugal / Provincial 0.8x)',
            `$${leanSingle.toLocaleString('en-US')}/mo ($${(leanSingle * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(leanSingle * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((leanSingle * 12) / 0.035).toLocaleString('en-US')}`,
            `$${leanCouple.toLocaleString('en-US')}/mo ($${(leanCouple * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(leanCouple * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((leanCouple * 12) / 0.035).toLocaleString('en-US')}`,
          ],
          [
            'Comfortable Core Baseline (1.0x, excl. periodic)',
            `$${singleMo.toLocaleString('en-US')}/mo ($${(singleMo * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(singleMo * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((singleMo * 12) / 0.035).toLocaleString('en-US')}`,
            `$${coupleMo.toLocaleString('en-US')}/mo ($${(coupleMo * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(coupleMo * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((coupleMo * 12) / 0.035).toLocaleString('en-US')}`,
          ],
          [
            'Fully Loaded Target* (Core + Periodic, matches Cover)',
            `$${Math.round(((M?M.single.target:singleMo) * 12 + coverPeriodicSingleYr) / 12).toLocaleString('en-US')}/mo ($${((M?M.single.target:singleMo) * 12 + coverPeriodicSingleYr).toLocaleString('en-US')}/yr)`,
            `4%: $${singleFireTarget.toLocaleString('en-US')}\n3.5%: $${Math.round(((M?M.single.target:singleMo) * 12 + coverPeriodicSingleYr) / 0.035).toLocaleString('en-US')}`,
            `$${Math.round(((M?M.couple.target:coupleMo) * 12 + coverPeriodicCoupleYr) / 12).toLocaleString('en-US')}/mo ($${((M?M.couple.target:coupleMo) * 12 + coverPeriodicCoupleYr).toLocaleString('en-US')}/yr)`,
            `4%: $${coupleFireTarget.toLocaleString('en-US')}\n3.5%: $${Math.round(((M?M.couple.target:coupleMo) * 12 + coverPeriodicCoupleYr) / 0.035).toLocaleString('en-US')}`,
          ],
          [
            'Luxury / Fat FIRE Tier (1.50x Core)',
            `$${luxSingle.toLocaleString('en-US')}/mo ($${(luxSingle * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(luxSingle * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((luxSingle * 12) / 0.035).toLocaleString('en-US')}`,
            `$${luxCouple.toLocaleString('en-US')}/mo ($${(luxCouple * 12).toLocaleString('en-US')}/yr)`,
            `4%: $${(luxCouple * 12 * 25).toLocaleString('en-US')}\n3.5%: $${Math.round((luxCouple * 12) / 0.035).toLocaleString('en-US')}`,
          ],
        ],
        theme: 'grid',
        headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.4 },
        columnStyles: {
          0: { cellWidth: 38, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 34, textColor: SLATE_700 },
          2: { cellWidth: 38, fontStyle: 'bold', textColor: TEAL_600 },
          3: { cellWidth: 34, textColor: SLATE_700 },
          4: { cellWidth: contentWidth - 144, fontStyle: 'bold', textColor: INDIGO_600 },
        },
        bodyStyles: { fontSize: 7.4, cellPadding: 2.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 2.5;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.5);
      doc.setTextColor(...SLATE_600);
      doc.text(
        paths?'*Loaded totals include periodic costs (07B). The 4% and 3.5% withdrawal rates are illustrations, not guarantees.':'*Recommended Planning Headline: Fully Loaded Target includes annualized periodic reserves (Ch. 07B). 4.0% and 3.5% withdrawal rates are planning assumptions, not guaranteed safe outcomes.',
        margin,
        currentY
      );
      currentY += 4.5;

      const chapter9Detail = getCountryDossierDetail(country);
      if (chapter9Detail.fireReconciliation || (!paths && chapter9Detail.nomadBudgetBreakdown)) {
        const parts: string[] = [];
        if (chapter9Detail.fireReconciliation) {
          const fr = chapter9Detail.fireReconciliation;
          parts.push(
            `${fr.title}: ${fr.coreLabel} = ${fr.coreValue} -> ${fr.loadedLabel} = ${fr.loadedValue}${
              fr.adjustedLabel && fr.adjustedValue ? ` -> ${fr.adjustedLabel} = ${fr.adjustedValue}` : ''
            } | ${fr.conservativeLabel} = ${fr.conservativeValue}.${fr.refNum ? ` [${fr.refNum}]` : ''}`
          );
        }
        if (!paths && chapter9Detail.nomadBudgetBreakdown) {
          const nb = chapter9Detail.nomadBudgetBreakdown;
          parts.push(
            `${nb.title} ($${nb.totalMonthlyUSD.toLocaleString('en-US')}/mo; 6-mo runway $${nb.sixMonthRunwayUSD.toLocaleString('en-US')}): ${nb.items
              .map(i => `$${i.amountUSD} ${i.label.toLowerCase()}`)
              .join(' + ')}.`
          );
        }
        drawCalloutBox(
          `${country.name.toUpperCase()} RECONCILIATION & BUDGET BREAKDOWN`,
          sanitizePdfText(parts.join(' ')),
          TEAL_600,
          TEAL_LIGHT
        );
      }

      const domesticUSCouple = 5400;
      const domesticUSNestEgg = domesticUSCouple * 12 * 25;
      const havenCoupleNestEgg = coupleMo * 12 * 25;
      const nestEggDifference = domesticUSNestEgg - havenCoupleNestEgg;
      const percentSaved = Math.round((nestEggDifference / domesticUSNestEgg) * 100);

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          'Comparison Benchmark',
          'US / UK Domestic Metro',
          `${country.name} Haven Advantage`,
          'Net Geo-Arbitrage Savings',
        ]],
        body: [
          [
            'Monthly Couple Living Outlay',
            `$${domesticUSCouple.toLocaleString('en-US')} USD / month`,
            `$${coupleMo.toLocaleString('en-US')} USD / month`,
            `Save $${(domesticUSCouple - coupleMo).toLocaleString('en-US')}/mo (-${Math.round(
              ((domesticUSCouple - coupleMo) / domesticUSCouple) * 100
            )}%)`,
          ],
          [
            '4% Rule Target FIRE Nest Egg',
            `$${domesticUSNestEgg.toLocaleString('en-US')} USD`,
            `$${havenCoupleNestEgg.toLocaleString('en-US')} USD`,
            `Save $${nestEggDifference.toLocaleString('en-US')} USD (${percentSaved}% Less Capital Needed)`,
          ],
          [
            'Years to Financial Independence',
            'Illustrative US metro baseline (~age 65-67)',
            'Potentially years earlier (savings-rate dependent)',
            'Lower fixed overhead reduces withdrawal pressure',
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: EMERALD_700, textColor: [255, 255, 255], fontSize: 8 },
        columnStyles: {
          0: { fontStyle: 'bold', textColor: SLATE_900 },
          3: { fontStyle: 'bold', textColor: EMERALD_700 },
        },
        bodyStyles: { fontSize: 7.8, cellPadding: 2.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;

      drawCalloutBox(
        'PORTFOLIO LONGEVITY & SEQUENCE-OF-RETURNS CONTEXT',
        `By relocating to ${country.name}, a couple with a $1,000,000 USD portfolio faces an illustrative withdrawal rate of ${((coupleMo * 12) / 10000).toFixed(2)}% annually ($${(coupleMo * 12).toLocaleString('en-US')}/yr) rather than 6.48% ($64,800/yr) in a typical US metro. Lower fixed costs can materially reduce sequence-of-returns stress before Social Security or state pensions begin, though market, currency, and inflation risks are never eliminated.`,
        EMERALD_700,
        TEAL_LIGHT
      );
    }

    // =========================================================================
    if(paths && focus!=='retiree'){
      startNewChapterPage();
      drawChapterHeader('09B','Digital Nomad | Work, housing and cash runway',
        country.name+'   /   Plan for a month of remote work before signing a longer lease.',INDIGO_600,INDIGO_LIGHT);
      pathGraphic(doc,country,focus,true);
    }
    // PAGES 17, 18 & 19: CHAPTERS 10, 10B & 10C - FOOD & GASTRONOMY
    // =========================================================================
    if (options.includeFoodAndGastronomy !== false) {
      // PAGE 17: CHAPTER 10 - GASTRONOMY HERITAGE & DAILY ROUTINE MEALS
      startNewChapterPage();

      drawChapterHeader(
        '10',
        'Food & Gastronomy Heritage: Daily Routine Meals & Dining Rhythms',
        `Cuisine philosophy, routine daily meal schedules, and market grocery culture in ${country.name}`,
        AMBER_600,
        AMBER_LIGHT
      );

      drawParagraph(
        `${food.cuisineHeadline}. ${food.culinaryTraditionsOverview}`,
        8.8,
        SLATE_900
      );

      // Daily Meal Routines Table
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Daily Meal & Typical Window', 'Authentic Local Foods & Beverages', 'Cultural Significance & Expat Notes']],
        body: food.routines.map(r => [
          sanitizePdfText(`${r.mealName}\n[${r.timing}]`),
          sanitizePdfText(r.typicalFoods.map(f => `- ${f}`).join('\n')),
          sanitizePdfText(r.culturalImportance),
        ]),
        theme: 'striped',
        headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 7.8 },
        columnStyles: {
          0: { cellWidth: 38, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 54, textColor: SLATE_700 },
          2: { cellWidth: contentWidth - 92, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.2, cellPadding: 2.1 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 4.5;

      // Market & Grocery Infrastructure Table
      const mg = food.marketAndGroceryCulture;
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Grocery & Market Dimension', 'Local Reality & Expat Grocery Guidance']],
        body: [
          ['Open-Air Fresh Produce Markets', sanitizePdfText(mg.freshMarketsOverview)],
          ['Primary Supermarket Chains', sanitizePdfText(mg.supermarketChains.join('   |   '))],
          ['Imported Western Goods Availability', sanitizePdfText(mg.importedWesternGoodsAvailability)],
        ],
        theme: 'grid',
        headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.8 },
        columnStyles: {
          0: { cellWidth: 48, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: INDIGO_900 },
          1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.4, cellPadding: 2.1 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 4;

      drawCalloutBox(
        'SACRED DAILY MEAL PROTOCOL & LOCAL DINING CULTURE',
        `Meals in ${country.name} are deeply social. Lunch is typically the primary warm meal, while dinner is enjoyed later in the evening. Taking time for a proper sit-down lunch is one of the quickest ways to build relationships with local merchants and neighbors.`,
        AMBER_600,
        AMBER_LIGHT
      );

      // PAGE 18: CHAPTER 10B - SIGNATURE NATIONAL DISHES & AUTHENTIC TASTING GUIDE
      startNewChapterPage();

      drawChapterHeader(
        '10B',
        'Signature National Dishes & Authentic Regional Tasting Guide',
        `Iconic dishes, local names, flavor profiles, vegetarian adaptations, and where to order in ${country.name}`,
        ROSE_600,
        ROSE_LIGHT
      );

      // National Dishes Catalog
      const dishes = food.nationalDishes.slice(0, 5);
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          'Dish & Local Name',
          'Category & Description',
          'Flavor & History',
          'Veg Alternative & Price',
          'Where to Taste',
        ]],
        body: dishes.map(d => [
          sanitizePdfText(`${d.name}\n("${d.localName}")`),
          sanitizePdfText(`${d.category}\n\n${d.description}`),
          sanitizePdfText(`${d.flavorProfile}\n\nTradition: ${d.traditionOrHistory}`),
          sanitizePdfText(
            `Veg Friendly: ${d.vegetarianFriendly ? 'Yes' : 'No'}${
              d.vegetarianAlternative ? `\nAlt: ${d.vegetarianAlternative}` : ''
            }\n\nCost: ~$${d.typicalCostUSD} USD (${d.typicalCostLocalCurrency})`
          ),
          sanitizePdfText(d.bestAuthenticPlaces.map(p => `- ${p}`).join('\n')),
        ]),
        theme: 'striped',
        headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.6 },
        columnStyles: {
          0: { cellWidth: 32, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 40, textColor: SLATE_700 },
          2: { cellWidth: 42, textColor: SLATE_700 },
          3: { cellWidth: 30, textColor: TEAL_600, fontStyle: 'bold' },
          4: { cellWidth: contentWidth - 144, textColor: SLATE_600 },
        },
        bodyStyles: { fontSize: 6.9, cellPadding: 2.0 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 4.5;

      drawCalloutBox(
        'RECOGNIZING AUTHENTIC FAMILY-RUN DINERS VS. TOURIST TRAPS',
        `To experience authentic ${country.name} gastronomy, look for bistros with short chalkboard menus handwritten in the local language, filled with locals at 1:30 PM (lunch) or 9:00 PM (dinner). Avoid establishments with multi-language laminated picture menus stationed outside historic monuments.`,
        ROSE_600,
        ROSE_LIGHT
      );

      // PAGE 19: CHAPTER 10C - EXPAT DINING HURDLES, DIETARY NEEDS, COSTS & WATER HYGIENE
      startNewChapterPage();

      drawChapterHeader(
        '10C',
        'Expat Dining Hurdles, Dietary Needs, Dining Costs & Water Hygiene',
        `Overcoming ordering barriers, vegan friendliness ratings, eating out price tiers, and water safety in ${country.name}`,
        TEAL_600,
        TEAL_LIGHT
      );

      embedVisual(renderFoodVisualInfographic(country.name, food), 0.5, 3.0, 42);

      // Expat Dining Hurdles
      const hurdles = food.expatHurdles.slice(0, 3);
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Dining Hurdle & Category', 'What Confuses Expats', 'Local Etiquette & Workaround Solution']],
        body: hurdles.map(h => [
          sanitizePdfText(`${h.title}\n[${h.category}]`),
          sanitizePdfText(h.description),
          sanitizePdfText(h.workaroundTip),
        ]),
        theme: 'grid',
        headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.2 },
        columnStyles: {
          0: { cellWidth: 38, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 54, textColor: SLATE_700 },
          2: { cellWidth: contentWidth - 92, textColor: TEAL_600 },
        },
        bodyStyles: { fontSize: 6.55, cellPadding: 1.25 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 2.8;

      // Dietary Restrictions & Vegetarian Friendliness
      const diet = food.dietaryRestrictions;
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Dietary Dimension', 'Score / Status', 'Actionable Dining Guidance for Expats']],
        body: [
          [
            'Vegetarian Friendliness Index',
            `${diet.vegetarianRating}`,
            sanitizePdfText(diet.summary),
          ],
          [
            'Vegan Friendliness Index',
            `${diet.veganRating}`,
            `Vegan options are widely available in ${country.capital} and university towns; provincial menus require clarifying phrases.`,
          ],
          [
            'Essential Local Dietary Phrases',
            'Card / App Backup',
            sanitizePdfText(diet.helpfulLocalPhrases.map((p: any) => `${p.phrase} ("${p.english}")`).join('   |   ')),
          ],
          [
            'Staple Naturally Vegetarian Dishes',
            'Readily Available',
            sanitizePdfText(diet.stapleVegDishes.join(', ')),
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.2 },
        columnStyles: {
          0: { cellWidth: 44, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 32, fontStyle: 'bold', textColor: TEAL_600 },
          2: { cellWidth: contentWidth - 76, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 6.55, cellPadding: 1.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 2.8;

      // Dining Costs & Tap Water / Inspection Hygiene Matrix
      const cnH = food.costsAndHygiene;
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Expense Tier / Hygiene Factor', 'Cost (USD) / Rating', 'Benchmark Details & Safety Telemetry']],
        body: [
          [
            'Street Food / Local Market Bite',
            `~$${cnH.streetFoodOrMarketMealUSD.toFixed(2)} USD`,
            'Freshly made local on-the-go specialty from bakeries or market stands.',
          ],
          [
            'Casual Neighborhood Bistro / Lunch Special',
            `~$${cnH.casualRestaurantMealUSD.toFixed(2)} USD`,
            'Complete sit-down daily lunch special with beverage and coffee.',
          ],
          [
            'Mid-Range Dinner for Two (with Wine)',
            `~$${cnH.midRangeDinnerForTwoUSD.toFixed(2)} USD`,
            '3-course evening meal at reputable neighborhood restaurant.',
          ],
          [
            'Local Draft Beer or Glass of Regional Wine',
            `~$${cnH.localBeerOrWineGlassUSD.toFixed(2)} USD`,
            'Locally produced draft lager, craft beer, or regional house wine.',
          ],
          [
            'Espresso / Specialty Cafe Coffee',
            `~$${cnH.specialtyCoffeeUSD.toFixed(2)} USD`,
            'Traditional espresso at standing counter or sit-down cafe.',
          ],
          [
            'Tap Water Safety & Drinking Recommendation',
            sanitizePdfText(cnH.waterSafety),
            sanitizePdfText(cnH.waterDetails),
          ],
          [
            'Restaurant & Market Hygiene Inspection Score',
            `${cnH.eatingOutHygieneScore} / 100 Quality Score`,
            sanitizePdfText(cnH.hygieneGuidance),
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.2 },
        columnStyles: {
          0: { cellWidth: 54, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 34, fontStyle: 'bold', textColor: TEAL_600 },
          2: { cellWidth: contentWidth - 88, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 6.55, cellPadding: 1.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 2.8;

      drawCalloutBox(
        'GROCERIES VS. DINING OUT & EXPAT WATER PROTOCOL',
        `${cnH.groceriesVsDiningOutVerdict} Produce Advice: ${cnH.produceWashingAdvice}`,
        TEAL_600,
        TEAL_LIGHT
      );
    }
  }

  // =========================================================================
  // PAGES 20, 21, 22, 23 & 24: CHAPTERS 11, 11B, 12, 13 & 13B - TRAVEL, ACTIVITIES, TRANSIT & SAFETY PERSONAS
  // =========================================================================
  if (options.includeTravelAndMobility) {
    // PAGE 20: CHAPTER 11 - FAMOUS RETIREMENT ACTIVITIES & LEISURE (PART 1)
    startNewChapterPage();

    drawChapterHeader(
      '11',
      'Travel, Famous Leisure Pursuits & Senior Activities (Part 1)',
      `Signature hobbies, outdoor recreation, and how retirees spend their days in ${country.name}`,
      AMBER_600,
      AMBER_LIGHT
    );

    drawParagraph(
      `${mobility.activitiesHeadline}. Retirement in ${country.name} offers a fulfilling calendar of outdoor, culinary, cultural, and volunteer activities tailored to varied physical intensities.`,
      9.0,
      SLATE_900
    );

    const halfActCount = Math.ceil(mobility.retireeActivities.length / 2);
    const actGroup1 = mobility.retireeActivities.slice(0, halfActCount);
    const actGroup2 = mobility.retireeActivities.slice(halfActCount);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Leisure Activity & Category',
        'Intensity Level',
        'Top Locations',
        'Activity Overview & Why Retirees Love It',
      ]],
      body: actGroup1.map(act => [
        sanitizePdfText(`${act.title}\n[${act.category}]`),
        sanitizePdfText(act.intensity),
        sanitizePdfText(act.popularLocations),
        sanitizePdfText(`${act.description}\nWhy Retirees Love It: ${act.whyRetireesLoveIt}`),
      ]),
      theme: 'striped',
      headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 24, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 32, textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 96, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 6.7, cellPadding: 1.35 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 3.0;

    // Compact combined Leisure Activities Part 2 + Weekly Rhythm onto the same page
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      body: actGroup2.map(act => [
        sanitizePdfText(`${act.title}\n[${act.category}]`),
        sanitizePdfText(act.intensity),
        sanitizePdfText(act.popularLocations),
        sanitizePdfText(`${act.description}\nWhy Retirees Love It: ${act.whyRetireesLoveIt}`),
      ]),
      theme: 'striped',
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 24, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 32, textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 96, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 6.7, cellPadding: 1.35 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 3.8;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Day of Week', 'Morning Active Routine', 'Afternoon Social & Learning', 'Evening Culture & Dining']],
      body: [
        [
          'Monday - Wednesday',
          'Coastal promenade walk, morning golf, or lap swimming',
          'Host-language class, book club, or charity volunteering',
          'Al fresco sunset drinks and dinner with expat circle',
        ],
        [
          'Thursday - Friday',
          'Open-air farmers market & artisan bakery visit',
          'Museum lecture, photography walk, or marina sailing',
          'Live music, regional wine tasting, or neighborhood bistro',
        ],
        [
          'Saturday - Sunday',
          'Scenic regional rail excursion or nature trail hike',
          'Beach club social, botanical gardens, or family brunch',
          `Relaxed plaza stroll (${getEveningStrollLabel(country)}) and evening hospitality`,
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.3 },
      bodyStyles: { fontSize: 7.1, cellPadding: 1.55 },
    });

    // PAGE 22: CHAPTER 12 - DOMESTIC TRANSIT INFRASTRUCTURE & INTER-CITY MOBILITY
    startNewChapterPage();

    drawChapterHeader(
      '12',
      'Domestic Transit Infrastructure & Inter-City Mobility',
      `Trains, intercity coaches, highway driving, ride-hailing apps, and domestic flights/ferries in ${country.name}`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Mobility Dimension', 'Empirical Rating & Infrastructure Details']],
      body: [
        [
          'Overall Public Transit & Mobility Score',
          `Score: ${mobility.domesticTransit.publicTransitScore} / 100 | Walkability Score: ${country.lifestyle.walkabilityScore} / 100`,
        ],
        ['National Rail & Passenger Train Network', sanitizePdfText(mobility.domesticTransit.trainNetwork)],
        ['Inter-City Express Buses & Coaches', sanitizePdfText(mobility.domesticTransit.intercityBuses)],
        ['Highways, Car Rental & Driving Rules', sanitizePdfText(mobility.domesticTransit.carRentalAndRoads)],
        [
          'Ride-Hailing Apps & Licensed Taxis',
          sanitizePdfText(mobility.domesticTransit.rideHailingAndTaxis.join('   |   ')),
        ],
        ['Domestic Flights & Ferry Connections', sanitizePdfText(mobility.domesticTransit.domesticAirAndFerries)],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 52, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: INDIGO_900 },
        1: { cellWidth: contentWidth - 52, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.4 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'DRIVER LICENSE CONVERSION & SENIOR TRANSIT DISCOUNTS',
      country.id==='spain'?'Check licence validity and exchange rules with the DGT before driving.':country.id==='portugal'?'Check IMT recognition rules for your licence and residence status before driving. Confirm senior fare eligibility directly with the transport operator.':`Most foreign retirees can drive legally in ${country.name} for their first 90 to 180 days using their home driver's license paired with an International Driving Permit (IDP). Once residency is granted, check bilateral license exchange deadlines early. Seniors aged 60–65+ frequently qualify for 25%–50% discounts on national rail and municipal metro passes.`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    // PAGE 23: CHAPTER 13 - TRAVELER PERSONA PROFILES: COUPLES & SOLO TRAVELERS
    startNewChapterPage();

    drawChapterHeader(
      '13',
      'Traveler Persona Profiles: Couples & Solo Retirees',
      `Dedicated safety ratings, romantic escapes, solo dining culture, and social integration in ${country.name}`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    // Couples Deep-Dive Table
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        `1. Retiring & Traveling as a Couple in ${country.name}`,
        `Safety: ${mobility.couples.safetyRating}/100 (${mobility.couples.safetyVerdict}) | Movement: ${mobility.couples.easeOfMovement}`,
      ]],
      body: [
        ['Executive Couple Assessment', sanitizePdfText(mobility.couples.summary)],
        ['Couple-Friendly Social Vibe', sanitizePdfText(mobility.couples.coupleFriendlyVibe)],
        ['Top Recommended Destinations', sanitizePdfText(mobility.couples.recommendedDestinations.join('   |   '))],
        ['Signature Romantic Escapes', sanitizePdfText(mobility.couples.romanticEscapes.join('   |   '))],
        ['Scenic Road Trips & Rail Routes', sanitizePdfText(mobility.couples.scenicRoadTrips.join('   |   '))],
        ['Preferred Transport Options', sanitizePdfText(mobility.couples.transportOptions.join('   |   '))],
        ['Couple Safety & Practical Advice', sanitizePdfText(mobility.couples.safetyAdvice.join('   |   '))],
      ],
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold', fillColor: TEAL_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.4, cellPadding: 1.9 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // Solo Retiree Deep-Dive Table
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        `2. Retiring & Traveling Solo in ${country.name}`,
        `Safety: ${mobility.solo.safetyRating}/100 | Social Ease Score: ${mobility.solo.socialEaseRating}/100`,
      ]],
      body: [
        ['Executive Solo Assessment', sanitizePdfText(mobility.solo.summary)],
        ['Solo Dining & Cafe Culture', sanitizePdfText(mobility.solo.solitaryDiningAndCafeCulture)],
        ['Meeting Fellow Expats & Retirees', sanitizePdfText(mobility.solo.meetingOtherRetirees)],
        ['Best Hubs for Solo Retirees', sanitizePdfText(mobility.solo.recommendedDestinations.join('   |   '))],
        ['Solo Navigation & Transit Tips', sanitizePdfText(mobility.solo.solitaryNavigationTips.join('   |   '))],
        ['Solo Safety Precautions', sanitizePdfText(mobility.solo.safetyAdvice.join('   |   '))],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.4, cellPadding: 1.9 },
    });

    // PAGE 24: CHAPTER 13B - SOLO FEMALE TRAVELERS: NIGHT WALKABILITY & RIDESHARE SAFETY
    startNewChapterPage();

    drawChapterHeader(
      '13B',
      'Solo Female Travelers: Night Walkability & Rideshare Safety',
      `Gender-calibrated safety scores, ${soloFemale.rideshareApps.slice(0, 3).map(a => a.appName.split(' ')[0]).join('/')} reliability, and evening movement rules in ${country.name}`,
      ROSE_600,
      ROSE_LIGHT
    );

    embedVisual(
      renderSafetyMetersInfographic(
        country,
        mobility.couples.safetyRating,
        mobility.solo.safetyRating,
        soloFemale
      ),
      0.5,
      4.5
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Solo Female Score',
        'Night Walkability',
        'Night Walkability Verdict',
        'Rideshare Reliability',
      ]],
      body: [[
        `${soloFemale.soloFemaleSafetyScore} / 100`,
        `${soloFemale.nightWalkabilityScore} / 100`,
        sanitizePdfText(soloFemale.nightWalkabilityVerdict),
        sanitizePdfText(soloFemale.rideshareReliabilityVerdict),
      ]],
      theme: 'grid',
      headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.5, halign: 'center' },
      bodyStyles: { fontSize: 7.8, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    drawCalloutBox(
      'AFTER DARK   /   LOCAL CONDITIONS',
      `${soloFemale.realityHeadline}. ${soloFemale.whyGenericScoresMissTheMark}  Night Walkability: ${soloFemale.nightWalkabilityDetail}`,
      ROSE_600,
      ROSE_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Rideshare App / Transport', 'Safety Tier', `Solo Female Guidance in ${country.name}`]],
      body: soloFemale.rideshareApps.map(app => [
        sanitizePdfText(app.appName),
        sanitizePdfText(app.reliability),
        sanitizePdfText(app.guidance),
      ]),
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 42, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: 34, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: contentWidth - 76, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.2, cellPadding: 2.0 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Evening Rideshare Safety Habit & Local Etiquette', 'Practical Guidance']],
      body: [
        ['Rideshare Overview', sanitizePdfText(soloFemale.rideshareDetail)],
        ['Rideshare precautions', sanitizePdfText(soloFemale.rideshareSafetyHabits.map((h, i) => `[${i + 1}] ${h}`).join('\n'))],
        ['Street Harassment Level', sanitizePdfText(soloFemale.streetHarassmentLevel)],
        ['Cultural Dress & Etiquette', sanitizePdfText(soloFemale.culturalDressAndEtiquette)],
        ['Women Expat Networks', sanitizePdfText(soloFemale.femaleExpatCommunities)],
      ],
      theme: 'striped',
      headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 46, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.1, cellPadding: 1.8 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    // 1.9 Government Travel Advisory & Road Safety (no invented metrics)
    const advisory = getTravelAdvisoryForCountry(country);
    const roadSafety = getRoadSafetyForCountry(country);
    ensureSpace(38);
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Travel Advisory & Road Safety Check', 'Current Status / Data', 'Date Checked & Source']],
      body: [
        [
          'Government Travel Advisory',
          sanitizePdfText(`${advisory.level}. ${advisory.summary}`),
          sanitizePdfText(`${advisory.dateChecked} | ${advisory.sourceName} (${advisory.sourceUrl})`),
        ],
        [
          'Border Crossings & Regional Alerts',
          sanitizePdfText(advisory.borderStatus),
          sanitizePdfText(`Confirm live prior to departure`),
        ],
        [
          'Road Traffic Safety (per 100k)',
          roadSafety.status === 'verified' && roadSafety.deathsPer100k !== undefined
            ? `${roadSafety.deathsPer100k} deaths / 100,000 (${roadSafety.year ?? 'latest'})`
            : sanitizePdfText(roadSafety.note),
          sanitizePdfText(`${roadSafety.sourceName} (${roadSafety.sourceUrl})`),
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.2 },
      columnStyles: {
        0: { cellWidth: 44, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: 82, textColor: SLATE_700 },
        2: { cellWidth: contentWidth - 126, textColor: INDIGO_600 },
      },
      bodyStyles: { fontSize: 6.7, cellPadding: 1.6 },
    });

    // PAGE 25: CHAPTER 13C - VETTED SAFE NEIGHBORHOODS & WHAT TO DO / AVOID
    startNewChapterPage();

    drawChapterHeader(
      '13C',
      'Solo Female Travelers: Vetted Neighborhoods & What to Avoid',
      `Curated neighborhoods, transit lighting notes, daily habits, and caution areas in ${country.name} (editorial estimates)`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['City & Neighborhood', 'Safety Tier', 'Why Vetted, Transit Lighting & Evening Caution']],
      body: soloFemale.vettedNeighborhoods.map(n => [
        sanitizePdfText(`${n.neighborhood}\n(${n.city})`),
        sanitizePdfText(n.safetyTier),
        sanitizePdfText(`${n.whyVetted}\nLighting/Transit: ${n.transitAndLighting}\nEvening Note: ${n.eveningCaution}`),
      ]),
      theme: 'grid',
      headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 42, fontStyle: 'bold', fillColor: VIOLET_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: 32, fontStyle: 'bold', textColor: EMERALD_700 },
        2: { cellWidth: contentWidth - 74, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.0, cellPadding: 1.9 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    const doVsAvoidRows = soloFemale.whatToDoAndConscious.map((item, idx) => [
      sanitizePdfText(`[DO] ${item}`),
      sanitizePdfText(soloFemale.whatToAvoid[idx] ? `[AVOID] ${soloFemale.whatToAvoid[idx]}` : ''),
    ]);
    if (soloFemale.whatToAvoid.length > soloFemale.whatToDoAndConscious.length) {
      for (let i = soloFemale.whatToDoAndConscious.length; i < soloFemale.whatToAvoid.length; i++) {
        doVsAvoidRows.push(['', sanitizePdfText(`[AVOID] ${soloFemale.whatToAvoid[i]}`)]);
      }
    }

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        `What to Do & Stay Conscious Of (${country.name})`,
        `What to Avoid (${country.name})`,
      ]],
      body: doVsAvoidRows,
      theme: 'striped',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: contentWidth / 2, textColor: EMERALD_700 },
        1: { cellWidth: contentWidth / 2, textColor: ROSE_600 },
      },
      bodyStyles: { fontSize: 7.1, cellPadding: 2.0 },
    });
  }

  // =========================================================================
  // PAGES 25 & 26: CHAPTERS 14 & 15 - CLIMATE METEOROLOGY & PREMIER EXPAT TOWNS
  // =========================================================================
  if (options.includeClimateAndTowns) {
    // PAGE 25: CHAPTER 14 - CLIMATE METEOROLOGY & 3-SEASON BREAKDOWN
    startNewChapterPage();

    drawChapterHeader(
      '14',
      'Climate Meteorology, Weather Cycles & Seasonal Breakdown',
      `Annual sunshine telemetry, humidity, temperature rhythms, and 3-season living guide for ${country.name}`,
      AMBER_600,
      AMBER_LIGHT
    );

    embedVisual(renderClimateComboChart(country), 0.5, 4.5);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Climatic Parameter', 'Empirical Measurement', 'Seasonal Lifestyle & Housing Impact']],
      body: [
        ['Climate Classification', sanitizePdfText(country.climate.category), 'Determines home insulation, heating/cooling needs, and outdoor lifestyle.'],
        country.id==='spain'?['Climate model','Illustrative coastal inputs','These are planning inputs. Check AEMET station normals for your town.']:['Annual Sunny Days', `${country.climate.annualSunnyDays} Sunny Days / year`, 'Supports year-round walking, golf, terrace dining, and active longevity.'],
        [
          'Average Annual Temperature',
          `${country.climate.averageTempC}C (${Math.round((country.climate.averageTempC * 9) / 5 + 32)}F)`,
          'Mild annual thermal profile without severe sub-zero winter freezes.',
        ],
        ['Average Relative Humidity', `${country.climate.humidityPercent}% ambient humidity`, 'Comfortable respiratory climate; coastal breezes moderate summer warmth.'],
        ['Optimal Peak Weather Months', sanitizePdfText(country.climate.bestMonths), 'Ideal window for outdoor travel, visiting family, and initial scouting stays.'],
        ['Rainy / Wet Season Window', sanitizePdfText(country.climate.rainyMonths), 'Seasonal rainfall that keeps landscapes lush and reservoirs replenished.'],
      ],
      theme: 'grid',
      headStyles: { fillColor: AMBER_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 44, fontStyle: 'bold', textColor: AMBER_600 },
        2: { cellWidth: contentWidth - 90, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    // 3-Season Breakdown Matrix
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Seasonal Phase', 'Expected Conditions', 'Retiree Comfort & Home Preparation Tips']],
      body: [
        [
          '1. Summer Peak Season',
          `Warm, sun-drenched days (~${country.climate.averageTempC + 6}C / ${Math.round(
            ((country.climate.averageTempC + 6) * 9) / 5 + 32
          )}F) with lively coastal tourism.`,
          'Ensure bedroom split-unit A/C; schedule outdoor exercise before 10 AM or after 6 PM.',
        ],
        [
          country.climate.averageTempC < 20 ? '2. Winter Low / Mild Season' : '2. Cooler / Dry Season',
          country.climate.averageTempC < 20
            ? `Crisp evenings and mild afternoons (~${Math.max(8, country.climate.averageTempC - 6)}C / ${Math.round(
                (Math.max(8, country.climate.averageTempC - 6) * 9) / 5 + 32
              )}F).`
            : `Warm, generally lower-humidity days (~${Math.max(18, country.climate.averageTempC - 3)}C / ${Math.round(
                (Math.max(18, country.climate.averageTempC - 3) * 9) / 5 + 32
              )}F).`,
          country.climate.averageTempC < 20
            ? 'Older masonry homes can feel cool indoors - check insulation and heating options.'
            : 'Peak comfortable outdoor season; prioritize cross-ventilation, shade, and reliable A/C for warmer afternoons.',
        ],
        [
          '3. Wet / Green Season',
          `Concentrated during ${sanitizePdfText(country.climate.rainyMonths)} (${country.climate.humidityPercent}% avg humidity).`,
          'Use a quiet bedroom dehumidifier in coastal towns and pack waterproof walking footwear.',
        ],
      ],
      theme: 'striped',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 64, textColor: SLATE_700 },
        2: { cellWidth: contentWidth - 104, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.2 },
    });

    // PAGE 26: CHAPTER 15 - PREMIER EXPAT TOWNS & REGIONAL MICRO-MARKETS
    startNewChapterPage();

    drawChapterHeader(
      '15',
      `Premier Expat Towns & Retirement Hubs in ${country.name}`,
      `In-depth comparison of the top ${country.topCities.length} retirement micro-markets, monthly costs, and local atmosphere`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    embedVisual(renderExpatHubsBarChart(country), 0.5, 4.5);

    const citiesBody = country.topCities.map((city, idx) => [
      `Hub #${idx + 1}: ${sanitizePdfText(city.name)}`,
      `$${city.monthlyCostUSD.toLocaleString('en-US')} / mo\n($${(city.monthlyCostUSD * 12).toLocaleString('en-US')} / yr)`,
      sanitizePdfText(city.vibe),
      sanitizePdfText(city.highlight),
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Expat Town / Hub', 'Est. Monthly / Annual', 'Local Vibe & Character', 'Key Retiree Highlights & Appeal']],
      body: citiesBody,
      theme: 'striped',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 38, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 34, fontStyle: 'bold', textColor: TEAL_600 },
        2: { cellWidth: 42, fontStyle: 'bold', textColor: INDIGO_600 },
        3: { cellWidth: contentWidth - 114, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.5 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'CAPITAL METROPOLIS VS. COASTAL & PROVINCIAL HAVENS',
      `Living in or near ${country.capital} provides immediate proximity to flagship international airports, embassies, and JCI tertiary university hospitals. Conversely, secondary hubs like ${
        country.topCities[1]?.name || country.topCities[0]?.name || 'coastal towns'
      } offer relaxed walkability, lower rental overhead, and tight-knit expat social clubs. Split your scouting trip across at least two hubs.`,
      INDIGO_600,
      INDIGO_LIGHT
    );
  }

  // =========================================================================
  // PAGES 27 & 28: CHAPTERS 16 & 16B - DEMOGRAPHICS & NIGHTLIFE (ALWAYS DISPLAYED)
  // =========================================================================
  if (options.includeDemographicsAndLifestyle) {
    // PAGE 27: CHAPTER 16 - DEMOGRAPHICS, SOCIAL DYNAMICS & DATING CULTURE
    startNewChapterPage();

    drawChapterHeader(
      '16',
      'Demographics, Social Integration & Dating Culture',
      ['portugal','spain'].includes(country.id)?"Eurostat, 1 January 2025. Median age: demo_pjanind. ReFIREly ratios from demo_pjan. Social ratings are editorial.":`Population metrics, gender ratios, dating culture, and social atmosphere in ${country.name}`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    embedVisual(renderDemographicsInfographic(country), 0.5, 4.5);

    const demo = country.demographics;
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Median National Age', 'Females per 100 Males', 'Youth Ratio (<30)', 'Dating Openness Index']],
      body: [[
        `${demo.medianAge} years old`,
        `${demo.femalesPer100Males.toFixed(1)} F : 100 M (${(demo.femalesPer100Males / 100).toFixed(2)}:1)`,
        `${demo.youngPopulationPercent}% under age 30`,
        `${demo.datingRating} / 5 (${demo.datingRating >= 4 ? 'Very Welcoming' : 'Traditional / Respectful'})`,
      ]],
      theme: 'grid',
      headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 8, halign: 'center' },
      bodyStyles: { fontSize: 8.2, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    const socialRows: string[][] = [
      ['Dating Culture & Romantic Dynamics', sanitizePdfText(demo.datingCultureSummary)],
      ['Everyday Social Integration & Community', sanitizePdfText(demo.socialAtmosphere)],
      [
        'Language & Expat Network Density',
        `Official Language: ${sanitizePdfText(country.language)} | English Proficiency: ${
          country.lifestyle.englishProficiency
        } | Expat Network: ${country.lifestyle.expatCommunitySize}`,
      ],
      [
        'Friendship Building & Senior Circles',
        `Retirees integrate most naturally through morning cafe routines, municipal walking groups, tennis/padel clubs, and volunteer organizations in ${country.name}.`,
      ],
      [
        'Cross-Cultural Etiquette Protocols',
        `Observe local greeting customs, dress codes at religious or civic sites, and regional dining etiquette in ${country.name}. Confirm local expectations with residents on arrival.`,
      ],
    ];

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Social & Demographic Dimension', 'In-Depth Societal Telemetry & Expat Guidance']],
      body: socialRows,
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 50, fontStyle: 'bold', fillColor: VIOLET_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 50, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.8, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'EXPAT SOCIAL INTEGRATION & LANGUAGE IMMERSION',
      `While English is spoken in tourist hubs and private medical clinics (${country.lifestyle.englishProficiency} proficiency rating), investing in 60 hours of local language classes during your first 6 months opens doors to deep neighborly friendships, fair contractor pricing, and seamless civic settlement.`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    // PAGE 28: CHAPTER 16B - EVENING DINING, CULTURAL VENUES & NIGHTTIME SAFETY
    startNewChapterPage();

    drawChapterHeader(
      '16B',
      'Evening Dining, Cultural Venues & Nighttime Safety',
      `Evening entertainment, cultural venues, local licensing rules, and nighttime transport in ${country.name}`,
      ROSE_600,
      ROSE_LIGHT
    );

    const ae = country.adultEntertainment;
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Evening Lifestyle Dimension', 'Local Overview & Regulatory Standard']],
      body: [
        [
          'Evening & Cultural Vibrancy',
          `${sanitizePdfText(ae.nightlifeVibrancy)} (Editorial Evening Vibrancy Rating: ${ae.nightlifeScore}/5)`,
        ],
        ['Regulatory Framework & Legal Status', sanitizePdfText(`${ae.legalStatus} - ${ae.overview}`)],
        ['Primary Entertainment & Cultural Districts', sanitizePdfText(ae.topVenuesOrDistricts.join('   |   '))],
        ['Evening Transit & Safe Movement', sanitizePdfText(getLocalRideAppsText(country.id))],
        ['Evening Scams & Nighttime Safety Guidance', sanitizePdfText(ae.safetyGuidance)],
      ],
      theme: 'grid',
      headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 50, fontStyle: 'bold', fillColor: ROSE_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 50, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.7, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 5;

    drawCalloutBox(
      'RESPECTFUL & LAWFUL EVENING CONDUCT ABROAD',
      `Entertainment venues in ${country.name} operate under local statutory age, closing-hour, and licensing controls. Stick to licensed, well-lit establishments, verify metered fares or in-app quotes before late-night rides, and avoid unregulated street venues.`,
      ROSE_600,
      ROSE_LIGHT
    );
  }

  // =========================================================================
  // PAGES 29, 30 & 31: CHAPTERS 17, 17B & 17C - PRE-RETIREMENT HURDLES & COMPLETE FAQ KNOWLEDGE BASE
  // =========================================================================
  if (options.includeRelocationFaqs) {
    // PAGE 29: CHAPTER 17 - 4-PILLAR PRE-DEPARTURE READINESS CHECKLIST & FAQS (PART 1)
    startNewChapterPage();

    drawChapterHeader(
      '17',
      'Pre-Departure Readiness & Relocation Hurdles FAQ (Part 1)',
      `4-Pillar Pre-Departure Checklist plus step-by-step banking and tax residency guides for ${country.name}`,
      TEAL_600,
      TEAL_LIGHT
    );

    // 4-Pillar Readiness Checklist from CountryFaqHurdles
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Pre-Departure Readiness Pillar', 'Mandatory Action Protocol Before Leaving Home']],
      body: [
        [
          '1. Banking & Cross-Border Capital',
          'Check whether a local tax identifier is required. Compare transfer fees and confirm which accounts you can keep after relocating.',
        ],
        [
          '2. Tax Residence',
          country.id==='portugal' ? 'Check both Article 16 tests. More than 183 days in a relevant 12-month period or a home indicating habitual residence can qualify. Review pension and treaty rules.' : 'Check the local day count, residence ties and applicable treaties before moving. Ask about pensions and capital gains.',
        ],
        [
          '3. Healthcare & Insurance Bridge',
          `Secure consular-compliant health insurance (${hc.insurance.visaRequirementHeadline}) and verify local medicine import limits and documentation.`,
        ],
        [
          '4. Housing Lease & Scouting Rule',
          `Never sign a long-term lease sight-unseen. Book a 30-60 day temporary apartment first to inspect neighborhoods and register your official lease for visa biometrics.`,
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold', fillColor: TEAL_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.4, cellPadding: 1.9 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    const faqsGroup1 = faqs.slice(0, 2);
    const faqsGroup2 = faqs.slice(2, 4);
    const faqsGroup3 = faqs.slice(4);

    const renderFaqTables = (faqList: typeof faqs, startIndex: number) => {
      faqList.forEach((faq, idx) => {
        const qNum = startIndex + idx + 1;
        const faqRows = [
          [
            `Q${qNum}: ${sanitizePdfText(faq.question)}`,
            `Category: ${sanitizePdfText(faq.categoryLabel)} | Severity: ${faq.hurdleSeverity} | Timeline: ${sanitizePdfText(
              faq.estimatedResolutionTime
            )}`,
          ],
          ['Executive Summary', sanitizePdfText(faq.shortSummary)],
          ['Detailed Legal & Practical Guidance', sanitizePdfText(faq.detailedAnswer)],
          [
            'Actionable Step-by-Step Checklist',
            sanitizePdfText(faq.actionableChecklist.map((step, sIdx) => `[Step ${sIdx + 1}] ${step}`).join('   |   ')),
          ],
          ['Key Government Agencies & Forms', sanitizePdfText(faq.keyAgenciesOrForms.join(', '))],
        ];

        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          body: faqRows,
          theme: 'grid',
          columnStyles: {
            0: { cellWidth: 48, fontStyle: 'bold', fillColor: INDIGO_LIGHT, textColor: SLATE_900 },
            1: { cellWidth: contentWidth - 48, textColor: SLATE_700 },
          },
          bodyStyles: { fontSize: 7.3, cellPadding: 1.85 },
          didParseCell: data => {
            if (data.row.index === 0) {
              data.cell.styles.fillColor = INDIGO_900;
              data.cell.styles.textColor = [255, 255, 255];
              data.cell.styles.fontStyle = 'bold';
            }
          },
        });

        currentY = (doc as any).lastAutoTable.finalY + 4;
      });
    };

    renderFaqTables(faqsGroup1, 0);

    // PAGE 30: CHAPTER 17B - RELOCATION HURDLES & FAQ KNOWLEDGE BASE (PART 2)
    startNewChapterPage();

    drawChapterHeader(
      '17B',
      'Relocation Hurdles & FAQ Knowledge Base (Part 2)',
      `Continuing step-by-step guidance on healthcare transitions, insurance, and consular compliance in ${country.name}`,
      INDIGO_600,
      INDIGO_LIGHT
    );

    renderFaqTables(faqsGroup2, 2);

    // Flow remaining FAQs cleanly below Part 2 if space allows (prevents sparse orphan page)
    if (faqsGroup3.length > 0) {
      ensureSpace(45);
      renderFaqTables(faqsGroup3, 4);
    }
  }

  // =========================================================================
  // PAGE 32: CHAPTER 18 - COMMUNITY INSIGHTS, MENTORS & MEETUPS
  // =========================================================================
  if (options.includeCommunityAndMeetups) {
    startNewChapterPage();

    drawChapterHeader(
      '18',
      commercialEdition
        ? `Expat Community & Local Relocation Network in ${country.name}`
        : 'Expat Community Network, Example Mentors & Meetup Circles',
      commercialEdition
        ? `How to connect with verified residents, municipal groups, and live events in ${country.name}`
        : `Illustrative community snapshot and live member meetup format in ${country.name} (check refirely.com for live schedules)`,
      AMBER_600,
      AMBER_LIGHT
    );

    if (commercialEdition) {
      drawCalloutBox(
        'LIVE COMMUNITY & LOCAL MEETUPS DIRECTORY',
        `To keep this reference edition accurate and free of stale event dates or illustrative profiles, live mentor introductions, peer Q&A threads, and upcoming local meetup calendars are maintained online:\n\n• Expat Mentors & Community: https://refirely.com/expats\n• Upcoming Expat Meetups: https://refirely.com/meetups`,
        INDIGO_600,
        INDIGO_LIGHT
      );

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Community Channel', 'Where to Look / Hub', 'Practical Value for New Arrivals']],
        body: [
          [
            'Municipal Language Classes',
            country.id === 'portugal'
              ? 'PLA (Português Língua de Acolhimento) / Instituto Camões'
              : `Local adult education centers in ${country.capital} & major hubs`,
            'Low-cost or subsidized group classes; fastest way to meet long-term international neighbors and satisfy residency language milestones.',
          ],
          [
            'Sports, Walking & Hobby Clubs',
            country.topCities.slice(0, 2).map(t => t.name.split('(')[0].trim()).join(' · ') || country.capital,
            'Coastal walking clubs, tennis/padel leagues, golf associations, and book groups provide immediate routine friendships.',
          ],
          [
            'Women & Solo-Retiree Circles',
            country.id === 'portugal'
              ? 'Girl Gone International (Lisbon / Porto) · Algarve Ladies Network'
              : `International women's & newcomer associations in ${country.name}`,
            'Community-shared recommendations for English-speaking doctors, reliable contractors, and residential streets.',
          ],
          [
            'Civic & Volunteer Networks',
            `Neighborhood associations & cultural charities in ${country.name}`,
            'Deepest path to integrating beyond expat bubbles and earning local goodwill.',
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.8 },
        columnStyles: {
          0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 52, fontStyle: 'bold', textColor: INDIGO_600 },
          2: { cellWidth: contentWidth - 98, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.4, cellPadding: 2.2 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;

      drawCalloutBox(
        'DUE DILIGENCE WHEN USING ONLINE EXPAT GROUPS',
        `Social media forums are invaluable for neighborhood impressions and day-to-day tips, but treat anonymous legal, tax, or visa-timeline anecdotes with caution. Always cross-check statutory thresholds, tax rules, and appointment backlogs against the official government sources listed in Chapter 19C.`,
        AMBER_600,
        AMBER_LIGHT
      );
    } else {
      const localExpats = [
        [
          country.id === 'portugal'
            ? 'Arthur Sterling (Example Profile)'
            : country.id === 'thailand'
            ? 'David Chen (Example Profile)'
            : country.id === 'spain'
            ? 'Elena Rostova (Example Profile)'
            : 'Michael Thorne (Example Profile)',
          country.id === 'portugal' ? 'Matosinhos (Porto)' : country.topCities[0]?.name || country.capital,
          country.id === 'portugal' ? 'Recent D7 resident' : 'Illustrative sample',
          `Example mentor topics: rental leases, immigration appointments, and private healthcare in ${country.name}.`,
        ],
        [
          country.id === 'portugal'
            ? "Margaret O'Connor (Example Profile)"
            : country.id === 'thailand'
            ? 'Frank Gallagher (Example Profile)'
            : country.id === 'spain'
            ? 'Carlos Mendonza (Example Profile)'
            : 'Claire Dupont (Example Profile)',
          country.topCities[1]?.name || country.capital,
          'Illustrative sample',
          `Example mentor topics: daily living expenses, language classes, and expat social groups in ${country.name}.`,
        ],
      ];

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Example Mentor Profile', 'Location Hub', 'Status', 'Sample Mentorship Topics']],
        body: localExpats.map(r => r.map(c => sanitizePdfText(c))),
        theme: 'grid',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
          1: { cellWidth: 32, fontStyle: 'bold', textColor: INDIGO_600 },
          2: { cellWidth: 28 },
          3: { cellWidth: contentWidth - 106, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.5, cellPadding: 2.0 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;

      const upcomingMeetups = meetups
        .map(m => ({ ...m, validated: parseAndValidateMeetupDate(m.date) }))
        .filter(m => m.validated.isUpcoming);

      if (upcomingMeetups.length > 0) {
        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          head: [['Upcoming Meetup', 'Location & Venue', 'Date & Time', 'Host & RSVPs (Example)']],
          body: upcomingMeetups.map(m => [
            sanitizePdfText(`${m.title} (${m.category})`),
            sanitizePdfText(`${m.city} - ${m.location}`),
            sanitizePdfText(`${m.validated.displayDate} at ${m.time}`),
            sanitizePdfText(`${m.hostName} (${m.attendeesCount} listed)`),
          ]),
          theme: 'striped',
          headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 8 },
          bodyStyles: { fontSize: 7.5, cellPadding: 2.0 },
        });
        currentY = (doc as any).lastAutoTable.finalY + 5;
      } else {
        drawCalloutBox(
          `UPCOMING ${country.name.toUpperCase()} MEETUPS`,
          `No upcoming scheduled meetups for ${country.name} as of ${dateFormatted} (past events are automatically filtered out). Visit https://refirely.com/meetups for live community gatherings and newly posted dates.`,
          INDIGO_600,
          INDIGO_LIGHT
        );
      }

      if (threads.length > 0) {
        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          head: [['Example Community Thread', 'Topic & Author (Illustrative)', 'Likes', 'Sample Peer Discussion']],
          body: threads.map(t => [
            sanitizePdfText(t.title),
            sanitizePdfText(`${t.category}\nBy ${t.authorName} (${t.authorLocation})`),
            `${t.upvotes}`,
            sanitizePdfText(
              `${t.content}${
                t.comments.length > 0
                  ? `\nReply (${t.comments[0].authorName}): "${t.comments[0].text}"`
                  : ''
              }`
            ),
          ]),
          theme: 'grid',
          headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 8 },
          columnStyles: {
            0: { cellWidth: 44, fontStyle: 'bold', textColor: SLATE_900 },
            1: { cellWidth: 34, textColor: INDIGO_600 },
            2: { cellWidth: 14, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
            3: { cellWidth: contentWidth - 92, textColor: SLATE_700 },
          },
          bodyStyles: { fontSize: 7.4, cellPadding: 2 },
        });
      }
    }

    // PAGE 33: CHAPTER 18B - LOCAL RECEPTION, FOREIGNER SENTIMENT & CORRIDOR SOCIAL CLIMATE
    startNewChapterPage();

    drawChapterHeader(
      '18B',
      'Local Reception, Foreigner Sentiment & Social Climate',
      `How locals in ${country.name} receive foreign nationals & documented friction points`,
      TEAL_600,
      TEAL_LIGHT
    );

    embedVisual(renderReceptionWarmthBanner(country.name, reception), 0.5, 4.5);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Overall Local Reception Climate', 'Social Openness Index', 'Urban vs. Rural Contrast']],
      body: [[
        sanitizePdfText(reception.sentiment),
        `${reception.warmthScore} / 100`,
        sanitizePdfText(reception.urbanRuralGap),
      ]],
      theme: 'grid',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 8, halign: 'center' },
      bodyStyles: { fontSize: 8.2, fontStyle: 'bold', halign: 'center', textColor: SLATE_900 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    drawParagraph(`${reception.headline}. ${reception.generalAttitude}`, 8.8, SLATE_700);

    const maxRows = Math.max(
      reception.whereLocalsAreWelcoming.length,
      reception.currentFrictionAndSensitivities.length
    );
    const receptionComparisonBody: string[][] = [];
    for (let i = 0; i < maxRows; i++) {
      receptionComparisonBody.push([
        sanitizePdfText(reception.whereLocalsAreWelcoming[i] || ''),
        sanitizePdfText(reception.currentFrictionAndSensitivities[i] || ''),
      ]);
    }

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[
        'Where Locals Are Welcoming & Hospitable',
        'Friction Points, Protests & Local Sensitivities',
      ]],
      body: receptionComparisonBody,
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.9 },
      columnStyles: {
        0: { cellWidth: contentWidth / 2, fillColor: TEAL_LIGHT, textColor: SLATE_700 },
        1: { cellWidth: contentWidth / 2, fillColor: AMBER_LIGHT, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.7, cellPadding: 2.3 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Priority', `Practical Ways to Earn Local Goodwill in ${country.name}`]],
      body: reception.goodwillTips.map((tip, idx) => [
        `TIP 0${idx + 1}`,
        sanitizePdfText(tip),
      ]),
      theme: 'striped',
      headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 20, halign: 'center', fontStyle: 'bold', textColor: INDIGO_600 },
        1: { cellWidth: contentWidth - 20, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.6, cellPadding: 2.0 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    drawParagraph(
      commercialEdition
        ? 'Editorial Note: Social climate guidance reflects broad documented trends (housing-cost protests, overtourism pressure, urban-rural differences, and visa enforcement) rather than individual behavior. Visit https://refirely.com/visa-check for interactive nationality-specific visa & corridor tools.'
        : 'Editorial Note: Social climate guidance reflects broad documented trends (housing-cost protests, overtourism pressure, urban-rural differences, and visa enforcement) rather than individual behavior. Personalized origin-corridor notes are included when you select the "Customised for You" chapter.',
      7.4,
      SLATE_600
    );
  }

  // =========================================================================
  // PAGE 35: CHAPTER 18C - EMERGENCY HELPLINES & DIALING PROTOCOL (UNIVERSAL)
  // =========================================================================
  if (includeEmergencyHelp) {
    startNewChapterPage();

    drawChapterHeader(
      '18C',
      'Emergency Helplines & Dialing Protocol',
      `Police, ambulance, fire & tourist police numbers, English operator coverage & dialing rules for ${country.name}`,
      ROSE_600,
      ROSE_LIGHT
    );

    drawCalloutBox(
      sanitizePdfText(`ENGLISH DISPATCH STATUS: ${emergencyHelp.englishStatus.toUpperCase()} (IDD ${emergencyHelp.dialing.internationalDialCode})`),
      emergencyHelp.englishOverview,
      INDIGO_600,
      INDIGO_LIGHT
    );

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Service', 'Dial Number', 'English Support', 'Operational Guidance & Usage']],
      body: emergencyHelp.helplines.map(line => [
        sanitizePdfText(line.service),
        sanitizePdfText(line.number),
        sanitizePdfText(line.englishSupport),
        sanitizePdfText(line.notes),
      ]),
      theme: 'grid',
      headStyles: { fillColor: ROSE_600, textColor: [255, 255, 255], fontSize: 7.4 },
      columnStyles: {
        0: { cellWidth: 36, fontStyle: 'bold', fillColor: ROSE_LIGHT, textColor: SLATE_900 },
        1: { cellWidth: 34, fontStyle: 'bold', textColor: INDIGO_900 },
        2: { cellWidth: 32, fontStyle: 'bold', textColor: TEAL_600 },
        3: { cellWidth: contentWidth - 102, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.0, cellPadding: 1.8 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Dialing Scenario', `Technical Calling Protocol (${emergencyHelp.dialing.internationalDialCode})`]],
      body: [
        ['From Local Mobile / eSIM', sanitizePdfText(emergencyHelp.dialing.fromLocalMobile)],
        ['From Hotel / Landline', sanitizePdfText(emergencyHelp.dialing.fromLocalLandline)],
        ['International Roaming', sanitizePdfText(emergencyHelp.dialing.fromInternationalRoaming)],
        ['VoIP / No-SIM Warning', sanitizePdfText(emergencyHelp.dialing.voipAndNoSimWarning)],
      ],
      theme: 'striped',
      headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.4 },
      columnStyles: {
        0: { cellWidth: 42, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: contentWidth - 42, textColor: SLATE_700 },
      },
      bodyStyles: { fontSize: 7.0, cellPadding: 1.8 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 4.5;

    drawCalloutBox(
      'CONSULAR & EMBASSY CONTACTS NOTE',
      commercialEdition
        ? `Because embassy addresses, distress lines, and bilateral corridors depend on your citizenship, verify your home country's diplomatic mission in ${country.name} via your Foreign Ministry portal before departure. Interactive destination & consular tools are available at https://refirely.com/country/${country.id}.`
        : `Because embassy addresses, distress lines, and bilateral corridors depend on your citizenship, verify your home country's diplomatic mission in ${country.name} via your Foreign Ministry portal before departure. Signed-in ReFIREly members can include their exact embassy & nationality brief by selecting the "Customised for You" chapter.`,
      TEAL_600,
      TEAL_LIGHT
    );
  }

  // =========================================================================
  // OPTIONAL CHAPTER 18D: CUSTOMISED FOR YOU (NATIONALITY, EMBASSY & CORRIDOR)
  // Fully selectable/unselectable by user; excluded by default in Gumroad/Admin mode.
  // =========================================================================
  if (includeCustomisedForYou) {
    startNewChapterPage();

    const buyerBundle = getBuyerNationalityDossierBundle(country, buyerNationality,ctx.residence);

    drawChapterHeader(
      '18D',
      buyerBundle
        ? `Customised for You: ${buyerBundle.headline}`
        : selectedTargetNationality
        ? `Customised for You: ${selectedTargetNationality} → ${country.name} Brief`
        : 'Customised for You: Embassy & Nationality Brief',
      buyerBundle
        ? `${buyerBundle.nationalityLabel} — synchronized verbatim with the website Customised for You tab`
        : selectedTargetNationality
        ? `Consular contacts, lost-passport protocol & host-country reception tailored for ${selectedTargetNationality} citizens in ${country.name}`
        : `Nationality-specific consular contacts, lost-passport protocol & residence-corridor insights for ${country.name}`,
      VIOLET_600,
      VIOLET_LIGHT
    );

    if (!buyerBundle && selectedTargetNationality) {
      drawCalloutBox(
        `NATIONALITY BRIEF SCOPE — ${selectedTargetNationality.toUpperCase()}`,
        `This chapter includes official ${selectedTargetNationality} Embassy/Consular contact guidance and ${country.name} host-country reception notes for travelers from ${selectedTargetNationality}. A full home-country tax, remittance, and document-legalisation brief for ${selectedTargetNationality} has not been added yet.`,
        INDIGO_600,
        INDIGO_LIGHT
      );
    }

    if (buyerBundle) {
      drawCalloutBox(
        'BUYER NATIONALITY PROFILE SCOPE & REVIEW NOTICE',
        buyerBundle.disclaimer,
        AMBER_600,
        AMBER_LIGHT
      );

      if (buyerBundle.currencySnapshot) {
        const snap = buyerBundle.currencySnapshot;
        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          head: [['Budget Benchmark', 'USD', 'Local Currency', `INR (1 USD = INR ${snap.inrPerUsd}, ${snap.dateChecked})`]],
          body: [
            ['Single Monthly Budget', `$${snap.singleMonthlyUSD.toLocaleString('en-US')}`, sanitizePdfText(snap.localMonthlySingle), sanitizePdfText(snap.singleMonthlyINR)],
            ['Couple Monthly Budget', `$${snap.coupleMonthlyUSD.toLocaleString('en-US')}`, sanitizePdfText(snap.localMonthlyCouple), sanitizePdfText(snap.coupleMonthlyINR)],
            ['Core 25x Single Corpus', `$${snap.singleFireCoreUSD.toLocaleString('en-US')}`, '-', sanitizePdfText(snap.singleFireCoreINR)],
          ],
          theme: 'grid',
          headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.4 },
          bodyStyles: { fontSize: 7.3, cellPadding: 1.8 },
        });
        currentY = (doc as any).lastAutoTable.finalY + 4.5;
      }

      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Section', `${buyerBundle.nationalityLabel} Rules & ${country.name} Notes`, 'Status & Source']],
        body: buyerBundle.rows.map(row => [
          sanitizePdfText(country.id === 'thailand' ? row.title : `${row.code.toUpperCase()}. ${row.category}\n${row.title}`),
          sanitizePdfText(row.summary),
          sanitizePdfText(`${row.status === 'verified' ? 'Verified' : country.id === 'thailand' ? 'Check your circumstances' : 'Needs human review'}\n${row.sourceLabel || ''}\n${row.sourceUrl || ''}`),
        ]),
        theme: 'grid',
        headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 7.2 },
        columnStyles: {
          0: { cellWidth: 42, fontStyle: 'bold', fillColor: VIOLET_LIGHT, textColor: SLATE_900 },
          1: { cellWidth: 96, textColor: SLATE_700 },
          2: { cellWidth: contentWidth - 138, textColor: INDIGO_600 },
        },
        bodyStyles: { fontSize: 6.4, cellPadding: 1.5, overflow: 'linebreak' },
        didDrawCell: data => {
          if (data.section === 'body' && data.column.index === 2) {
            const url = buyerBundle.rows[data.row.index]?.sourceUrl;
            if (url && url.startsWith('http')) {
              doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url });
            }
          }
        },
      });
      currentY = (doc as any).lastAutoTable.finalY + 4.5;
    }

    if (!commercialEdition && (effectiveNationality || effectiveViewerCountry)) {
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [['Personalization Profile', 'Selected Value']],
        body: [
          ['Passport / Nationality', sanitizePdfText(effectiveNationality || 'Not specified in Digital Passport')],
          ['Current residence', sanitizePdfText(effectiveViewerCountry || 'Not specified')],
          ['Destination Country', sanitizePdfText(`${country.name} (${country.code})`)],
        ],
        theme: 'grid',
        headStyles: { fillColor: VIOLET_600, textColor: [255, 255, 255], fontSize: 7.6 },
        columnStyles: {
          0: { cellWidth: 52, fontStyle: 'bold', fillColor: VIOLET_LIGHT, textColor: SLATE_900 },
          1: { cellWidth: contentWidth - 52, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.4, cellPadding: 2.0 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;
    }

    if (embassyContact) {
      autoTable(doc, {
        startY: currentY,
        margin: { left: margin, right: margin },
        head: [[
          `Official Consular Desk (${sanitizePdfText(embassyContact.nationality)} Citizens in ${country.name})`,
          'Consular contacts and lost-passport guidance',
        ]],
        body: [
          ['Diplomatic Mission', sanitizePdfText(embassyContact.missionName)],
          ['Chancery Location', sanitizePdfText(embassyContact.cityAndDistrict)],
          ['Emergency contact', sanitizePdfText(embassyContact.emergencyPhone)],
          ...(embassyContact.regularPhone ? [['Switchboard / Regular', sanitizePdfText(embassyContact.regularPhone)]] : []),
          ['Consular Email ID', sanitizePdfText(embassyContact.consularEmail)],
          ['Official Website Portal', sanitizePdfText(embassyContact.portalUrl)],
          ...(embassyContact.additionalConsulates ? [['Additional Consulates', sanitizePdfText(embassyContact.additionalConsulates)]] : []),
          ['Lost Passport Steps', sanitizePdfText(embassyContact.lostPassportGuidance)],
        ],
        theme: 'grid',
        headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 7.5 },
        columnStyles: {
          0: { cellWidth: 44, fontStyle: 'bold', fillColor: TEAL_LIGHT, textColor: SLATE_900 },
          1: { cellWidth: contentWidth - 44, textColor: SLATE_700 },
        },
        bodyStyles: { fontSize: 7.2, cellPadding: 2.0 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 5;
    } else {
      drawCalloutBox(
        `PERSONALIZE YOUR ${country.name.toUpperCase()} EMBASSY & CONSULAR DESK`,
        `Save your Nationality inside your ReFIREly Digital Passport (and sign in) before exporting to automatically embed your nearest Embassy's official portal URL, 24/7 emergency distress line, consular email, and lost-passport Emergency Certificate steps.`,
        INDIGO_600,
        INDIGO_LIGHT
      );
    }


  }

  // =========================================================================
  // CHAPTER 19: UNIFIED 12-MONTH MASTER RELOCATION EXECUTION ROADMAP
  // =========================================================================
  startNewChapterPage();

  drawChapterHeader(
    '19',
    '12-Month Master Relocation Execution Roadmap',
    `Complete T-12 to Year 1 timeline covering scouting, consular filing, biometrics, and settlement in ${country.name}`,
    TEAL_600,
    TEAL_LIGHT
  );

  embedVisual(renderRoadmapGanttChart(country.name), 0.5, 3.5, 42);

  const roadmapAllSteps = [
    [
      'T-12 to T-9 Months',
      'Initial Scouting & Financial Audit',
      `Complete 30-to-60 day in-person scouting trip across ${
        country.topCities[0]?.name || country.capital
      } and secondary hubs. Consult cross-border CPA on 183-day tax residency, foreign assets, and pension treaties.`,
    ],
    [
      'T-8 to T-7 Months',
      'Vital Records & Document Procurement',
      `Order certified long-form birth and marriage certificates. Verify passport has at least 24 months validity remaining beyond planned move date.`,
    ],
    [
      'T-6 Months',
      'Tax ID Setup & Banking Architecture',
      `Apply remotely or via legal power of attorney for ${getLocalTaxIdLabel(country)} and open an in-country bank account in ${country.currency} with initial seed deposit.`,
    ],
    [
      'T-5 to T-4 Months',
      'Police Clearance, Apostilles & Insurance',
      `Check police clearance, translation and legalisation requirements for your jurisdiction. Purchase consular-compliant health policy (${hc.insurance.visaRequirementHeadline}).`,
    ],
    [
      'T-3 to T-2 Months',
      'Consular Submission & Lease Registration',
      `Engage sworn certified translator for all documents. Submit formal ${country.visa.retirementVisaName} dossier at regional consulate. Secure registered residential lease.`,
    ],
    [
      'T-1 Month to Departure',
      'Visa Stamp, Medical & Logistics',
      `Collect passport with visa entry vignette. Ask your doctor for generic medicine names and check import limits. Set up 2FA hardware keys for banking.`,
    ],
    [
      'Month 1 In-Country',
      'Biometrics & Municipal Registration',
      `Attend in-country immigration appointment for ${getResidenceCardLabel(country)}. Register address at ${getAddressRegistrationLabel(country)}. Get local fiber/SIM.`,
    ],
    [
      'Months 2 to 3 In-Country',
      'Healthcare Enrollment & Community',
      `Enroll in ${hc.routineCare.publicSystemName} or activate local private hospital app. Establish relationship with English-speaking GP. Join local expat clubs.`,
    ],
    [
      'Months 6 to 12 In-Country',
      'Driver License Exchange & Renewal Prep',
      `Complete statutory driver's license exchange before foreign permit window closes. File first annual tax return with bilingual CPA and verify Year 1 residency renewal rules.`,
    ],
  ];

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [['Timeline Phase', 'Strategic Milestone', 'Concrete Actionable Steps']],
    body: roadmapAllSteps.map(r => r.map(c => sanitizePdfText(c))),
    theme: 'striped',
    headStyles: { fillColor: INDIGO_600, textColor: [255, 255, 255], fontSize: 7.4 },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold', textColor: TEAL_600 },
      1: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
      2: { cellWidth: contentWidth - 78, textColor: SLATE_700 },
    },
    bodyStyles: { fontSize: 6.75, cellPadding: 1.5 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3.8;

  drawCalloutBox(
    'CRITICAL PATH & YEAR 1 MANDATES',
    `Work backwards from the application date using each document’s validity period. Verify local driving licence exchange deadlines with the transport authority.`,
    AMBER_600,
    AMBER_LIGHT
  );

  // =========================================================================
  if(paths){
    plannerSheets(doc,currencyInfo.code,(title,first)=>{
      startNewChapterPage();
      drawChapterHeader('19B',first?'Interactive relocation worksheets':title,
        first?title:country.name+'   /   Personal planning workbook',TEAL_600,TEAL_LIGHT,first);
      currentY=271;
    });
  }
  // CHAPTER 19C: OFFICIAL SOURCES, DATA METHODOLOGY & REVIEW LOG
  // =========================================================================
  startNewChapterPage();

  drawChapterHeader(
    '19C',
    'Official Sources, Data Methodology & Reference Links',
    `Primary government registries, international indexes, and review schedule behind this ${country.name} dossier`,
    INDIGO_600,
    INDIGO_LIGHT
  );

  const officialSourcesRows: Array<[string, string, string, string]> =
    getCountryDossierDetail(country).references.map(ref => [
      `[${ref.num}] ${ref.domain}`,
      ref.title,
      ref.url,
      ref.accessed,
    ]);

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [['Ref & Topic / Domain', 'Statute, Document & Supported Claim', 'Direct Official Link (Clickable)', 'Accessed']],
    body: officialSourcesRows.map(r => r.map(c => sanitizePdfText(c))),
    theme: 'striped',
    headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 6.8 },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: 'bold', textColor: SLATE_900 },
      1: { cellWidth: 74, textColor: SLATE_700 },
      2: { cellWidth: contentWidth - 127, fontStyle: 'bold', textColor: INDIGO_600 },
      3: { cellWidth: 17, halign: 'center', textColor: SLATE_600 },
    },
    bodyStyles: { fontSize: 6.1, cellPadding: 1.3 },
    didDrawCell: data => {
      if (data.section === 'body' && data.column.index === 2) {
        const rawUrl = officialSourcesRows[data.row.index]?.[2];
        if (rawUrl && rawUrl.startsWith('http')) {
          doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url: rawUrl });
        }
      }
    },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3.5;

  // Exact Editorial Scoring Inputs, Formulas & Weights Table (applies to ALL 209 countries)
  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [['Editorial Score / Index', 'Exact Calculation Formula & Inputs', 'Weight']],
    body: [
      [
        'Affordability Axis (0–100)',
        'clamp(20, 99, round(115 - (singleMonthlyBudgetUSD / 4200) * 80))',
        '1/6 of Ch. 01',
      ],
      [
        'Visa Ease Axis (0–100)',
        'clamp(25, 98, (6 - visaDifficultyRating_1to5) * 19)',
        '1/6 of Ch. 01',
      ],
      [
        'Climate Comfort Axis (0–100)',
        'clamp(40, 98, round((annualSunnyDays / 350) * 95))',
        '1/6 of Ch. 01',
      ],
      [
        'English / Social Axis (0–100)',
        'Very High = 95 | High = 82 | Moderate = 68 | Basic/Low = 52',
        '1/6 of Ch. 01',
      ],
      [
        'Healthcare, Safety & Walkability',
        'ReFIREly editorial baselines (0–100) informed by WHO, GPI & urban survey tiers; NOT official stats.',
        'Each 1/3 Cover',
      ],
      [
        'Cover 3-Axis vs. Ch. 01 6-Axis',
        'Cover = round((Health + Safety + Walk) / 3) | Ch. 01 = round((Afford + Health + Safety + Visa + Climate + English) / 6)',
        'Equal weights',
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: TEAL_600, textColor: [255, 255, 255], fontSize: 6.8 },
    columnStyles: {
      0: { cellWidth: 44, fontStyle: 'bold', textColor: SLATE_900 },
      1: { cellWidth: contentWidth - 66, textColor: SLATE_700 },
      2: { cellWidth: 22, halign: 'center', fontStyle: 'bold', textColor: INDIGO_600 },
    },
    bodyStyles: { fontSize: 6.1, cellPadding: 1.25 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3.5;

  const licenseAudit = getDossierLicenseAudit(country);
  drawCalloutBox(
    'EDITION '+freshness.editionVersion+', FX REFERENCE & METHODOLOGY DISCLAIMER',
    `FX reference: 1 USD = ${Number(currencyInfo.rate.toFixed(5))} ${currencyInfo.code} (date recorded: ${currencyInfo.dateChecked}; source: ${currencyInfo.source}). Update policy: quarterly benchmark reviews plus ad-hoc editions on major statutory changes. All 0-100 ratings are ReFIREly editorial estimates - not government-issued rankings.${
      country.id === 'portugal'
        ? ' Note: Portugal legislation links route to Diario da Republica; cite exact diploma numbers shown above to pull consolidated statutory text.'
        : ''
    }`,
    TEAL_600,
    TEAL_LIGHT
  );

  drawCalloutBox(
    'COMMERCIAL DATA & MEDIA LICENSING REVIEW',
    licenseAudit.notes.join(' '),
    AMBER_600,
    AMBER_LIGHT
  );

  // =========================================================================
  // PAGE 35: CHAPTER 20 - DOCUMENT GOVERNANCE, LEGAL DISCLAIMER & COPYRIGHT
  // =========================================================================
  startNewChapterPage();

  drawChapterHeader(
    '20',
    'Document Governance, Legal Disclaimer & Exclusive Copyright',
    `Official terms of use, legal notices, intellectual property protection, and edition reference details`,
    INDIGO_900,
    INDIGO_LIGHT
  );

  drawCalloutBox(
    'GLOBAL AUDIENCE SCOPE & HOME-COUNTRY RULES',
    `This dossier separates destination-country facts from home-country tax, remittance, and consular rules. Readers of every nationality should confirm home-country tax residency, foreign-asset reporting, health-insurance portability, and document legalization requirements with a licensed cross-border advisor in their country of citizenship or residence.`,
    TEAL_600,
    TEAL_LIGHT
  );

  drawCalloutBox(
    'LEGAL, TAX, HEALTHCARE & IMMIGRATION DISCLAIMER',
    `This Master Country Relocation Dossier is published by ReFIREly (ReFIREly.com) for informational, educational, and personal planning purposes only. It does not constitute formal legal, financial, tax, medical, or immigration advice, nor does it establish an attorney-client, physician-patient, or fiduciary relationship.

Immigration legislation, visa income thresholds, double taxation treaties, and healthcare policies are subject to sovereign statutory revision by the government of ${country.name}. Prospective expatriates and retirees are strongly advised to retain licensed immigration attorneys, certified public accountants (CPAs), and qualified healthcare brokers prior to executing contracts or submitting official visa petitions.`,
    INDIGO_600,
    INDIGO_LIGHT
  );

  drawCalloutBox(
    'PROPRIETARY INTELLECTUAL PROPERTY & COPYRIGHT NOTICE',
    commercialEdition
      ? `(c) 2026 ReFIREly Global Relocation Intelligence (ReFIREly.com). Rights reserved in original material. Third-party licences remain in force.

ReFIREly claims rights in its original writing, layout and selection of material. Third-party works remain subject to their own terms. See the applicable photograph credit and licence on the cover.

SINGLE-BUYER DIGITAL LICENSE:
This dossier is licensed for personal relocation planning to the buyer who obtained it via ReFIREly.com or an authorized digital storefront. Unauthorized reproduction, resale, syndication, redistribution, or public web hosting without prior written consent from ReFIREly is strictly prohibited.`
      : `(c) 2026 ReFIREly Global Relocation Intelligence (ReFIREly.com). Rights reserved in original material. Third-party licences remain in force.

ReFIREly claims rights in its original writing, layout and selection of material. Third-party works remain subject to their own terms. See the applicable photograph credit and licence on the cover.

STRICT PROHIBITION ON COMMERCIAL RESALE AND REDISTRIBUTION:
This dossier is licensed exclusively to the individual member who downloaded it for personal, non-commercial relocation evaluation. Any unauthorized reproduction, resale, syndication, commercial redistribution, or public web hosting without prior written consent from ReFIREly is strictly prohibited.`,
    AMBER_600,
    AMBER_LIGHT
  );

  const totalPages = doc.getNumberOfPages();
  const totalSections = renderedChapters.length;

  // Edition Reference & Authenticity Metadata
  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [['Reference Dimension', 'Edition Record & Publication Metadata']],
    body: commercialEdition
      ? [
          ['Publication Title', sanitizePdfText(`ReFIREly Master Country Relocation & FIRE Dossier - ${country.name}`)],
          ['Edition Version', freshness.editionVersion+' · Updated '+freshness.updated],
          ['Update Policy', 'Quarterly FX/rent review + ad-hoc editions on major law reforms'],
          ['Publication Volume', `${totalPages}-Page Master Edition (${totalSections} Sections)`],
          ['Document Reference', documentControlId],
          ['ReFIREly Live Tools', 'https://refirely.com/explore  |  https://refirely.com/expats'],
          ['Data Reviewed Date', sanitizePdfText(verifiedDateFormatted)],
          ['Edition Format', includeCustomisedForYou ? 'Master with nationality brief' : 'Master reference edition'],
          ['License Classification', 'Single-Buyer Digital Edition'],
        ]
      : [
          ['Publication Title', sanitizePdfText(`ReFIREly Master Country Relocation & FIRE Dossier - ${country.name}`)],
          ['Edition Version', freshness.editionVersion+' · Updated '+freshness.updated],
          ['Update Policy', 'Quarterly FX/rent review + ad-hoc editions on major law reforms'],
          ['Publication Volume', `${totalPages}-Page Master Edition (${totalSections} Sections)`],
          ['Document Control ID', documentControlId],
          ['ReFIREly Live Tools', 'https://refirely.com/explore  |  https://refirely.com/expats'],
          ['Timestamp of Issuance', sanitizePdfText(`${dateFormatted} at ${timeFormatted}`)],
          ['Licensed Recipient', sanitizePdfText(recipientName)],
          ['License Classification', 'Single Individual Planning License (Non-Commercial)'],
        ],
    theme: 'grid',
    headStyles: { fillColor: INDIGO_900, textColor: [255, 255, 255], fontSize: 7.8 },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: 'bold', textColor: SLATE_900 },
      1: { cellWidth: contentWidth - 50, fontStyle: 'bold', textColor: INDIGO_600 },
    },
    bodyStyles: { fontSize: 7.5, cellPadding: 1.9 },
    didDrawCell: data => {
      if (data.section === 'body' && data.column.index === 1 && data.row.index === 5) {
        doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url: 'https://refirely.com/explore' });
      }
    },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // Official ReFIREly Brand Sign-Off on Final Governance Page
  if (currentY + 24 < pageHeight - 16) {
    if (logoDataUrl) {
      const signLogoW = 46;
      const signLogoH = 15.7;
      doc.addImage(logoDataUrl, 'PNG', centerX - signLogoW / 2, currentY, signLogoW, signLogoH, 'refirely-brand-logo', 'SLOW');
      currentY += signLogoH + 4.5;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...INDIGO_900);
    doc.text(
      'INDEPENDENT PROPRIETARY PUBLICATION OF REFIRELY GLOBAL RELOCATION INTELLIGENCE (REFIRELY.COM)',
      centerX,
      currentY,
      { align: 'center' }
    );
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.5);
    doc.setTextColor(...SLATE_600);
    doc.text(
      country.id === 'portugal'
        ? 'Independent publication; not affiliated with the Portuguese government, AIMA, or any consulate.'
        : 'Independent publication; not affiliated with any government, immigration agency, or consulate.',
      centerX,
      currentY + 4.8,
      { align: 'center' }
    );
  }

  // =========================================================================
  // RENDER LIVE, EXACT AUTO-GENERATED TABLE OF CONTENTS ON PAGE 2
  // =========================================================================
  doc.setPage(tocPageNumber);
  currentY = 24;
  drawChapterHeader(
    'TOC',
    'Contents',
    `${totalSections} sections   /   ${totalPages} pages     Select a section to open it. Use the running title to return here.`,
    INDIGO_600,
    INDIGO_LIGHT,
    false
  );

  const tocRows = renderedChapters.map((ch, idx) => {
    const nextStart = renderedChapters[idx + 1]?.startPage ?? totalPages + 1;
    const endPage = Math.max(ch.startPage, nextStart - 1);
    const pageLabel = endPage > ch.startPage ? `${ch.startPage}-${endPage}` : `${ch.startPage}`;
    return [ch.num, ch.title, pageLabel, ch.desc];
  });

  if(ctx.indexOnly) return ctx.indexOnly(tocRows,totalPages);
  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    head: [['No.', 'Section', 'Pages']],
    body: tocRows.map(row=>row.slice(0,3)),
    theme:'striped',
    headStyles:{fillColor:BRAND_NAVY,fontSize:9,cellPadding:1.6},
    alternateRowStyles:{fillColor:[241,247,248]},
    bodyStyles:{fontSize:9.1,cellPadding:0.93,textColor:SLATE_900},
    columnStyles:{
      0:{cellWidth:16,fontStyle:'bold',textColor:[0,105,100]},
      2:{cellWidth:20,fontStyle:'bold',textColor:INDIGO_600}
    },
    didDrawCell: ({section,row,cell})=>{
      if(section==='body') doc.link(cell.x,cell.y,cell.width,cell.height,{pageNumber:renderedChapters[row.index].startPage});
    }
  });

  currentY = (doc as any).lastAutoTable.finalY + 3.0;
  if (currentY + 35 < pageHeight - 16) {
    drawCalloutBox(
      'EDITORIAL & REFERENCE NOTE',
      `See Chapter 19C for official government portals, statutory citations, and our exchange-rate & scoring methodology. Because visa fees, income thresholds, and tax regulations are subject to sovereign change, always confirm final filing requirements with the relevant consular or tax authority prior to relocating.`,
      TEAL_600,
      TEAL_LIGHT
    );
  }

  // Stamp exact totalPages & section count onto Page 1's Provenance Card ("Publication Volume")
  doc.setPage(1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(...INDIGO_600);
  doc.text(
    sanitizePdfText(`${totalPages}-Page Edition (${totalSections} Sections)`),
    kpiStartX + kpiTotalW / 2 + 32,
    metaCardY + 15.8
  );

  // =========================================================================
  // RUNNING HEADERS & FOOTERS (SKIPPING DEDICATED COVER PAGE 1)
  // =========================================================================
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);

    // Top Multi-Color Brand Ribbon (Teal -> Indigo -> Violet -> Amber)
    drawMultiColorRibbon(0, 0, pageWidth, 1.2);
    if(p>2) doc.link(margin,3,78,10,{pageNumber:tocPageNumber});

    // Official ReFIREly Icon in Running Header
    if (iconDataUrl) {
      doc.addImage(iconDataUrl, 'PNG', margin, 5, 4.5, 4.5, 'refirely-header-icon', 'SLOW');
    }

    // Running Header — width-guarded so left and right never overlap on any country
    const headerLeftX = margin + (iconDataUrl ? 6 : 0);
    const headerLeftText = sanitizePdfText(`ReFIREly  |  ${country.name} Master Dossier`);
    const headerRightText = sanitizePdfText(`${country.region}  |  Health ${hc.overallScore}/100  |  Edition ${freshness.editionVersion}`);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...INDIGO_900);
    const leftMaxW = contentWidth * 0.50;
    const fittedLeft = doc.getTextWidth(headerLeftText) > leftMaxW
      ? sanitizePdfText(`${country.name} Master Dossier`)
      : headerLeftText;
    doc.text(fittedLeft, headerLeftX, 8.6);
    const leftActualEnd = headerLeftX + doc.getTextWidth(fittedLeft);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(...SLATE_600);
    const availableRightW = pageWidth - margin - leftActualEnd - 8;
    const rightCandidates = [
      headerRightText,
      sanitizePdfText(`${country.region}  |  Edition ${freshness.editionVersion}`),
      sanitizePdfText(country.region),
    ];
    let fittedRight = rightCandidates[rightCandidates.length - 1];
    for (const candidate of rightCandidates) {
      if (doc.getTextWidth(candidate) <= availableRightW) {
        fittedRight = candidate;
        break;
      }
    }
    if (availableRightW > 14) {
      doc.text(fittedRight, pageWidth - margin, 8.6, { align: 'right' });
    }

    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.35);
    doc.line(margin, 11.5, pageWidth - margin, 11.5);

    // Running Footer on Pages 2..totalPages (width-guarded against Page X of Y)
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.35);
    doc.line(margin, pageHeight - 11.5, pageWidth - margin, pageHeight - 11.5);

    // Bottom Multi-Color Accent Line


    const pageCountText = `Page ${p} of ${totalPages}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.0);
    const pageCountW = doc.getTextWidth(pageCountText);
    doc.setTextColor(...INDIGO_600);
    doc.text(pageCountText, pageWidth - margin, pageHeight - 6.8, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    doc.setTextColor(...SLATE_600);
    const footerMaxW = contentWidth - pageCountW - 8;
    const footerFull = sanitizePdfText(
      commercialEdition
        ? `(c) 2026 ReFIREly.com  |  ${country.name} (${totalPages}p)  |  Updated ${freshness.updated}`
        : `(c) 2026 ReFIREly.com  |  ${country.name} (${totalPages}p)  |  Issued ${dateFormatted}`
    );
    const footerShort = sanitizePdfText(`(c) 2026 ReFIREly.com  |  ${country.name}`);
    doc.text(doc.getTextWidth(footerFull) <= footerMaxW ? footerFull : footerShort, margin, pageHeight - 6.8);
  }

  const safeSlug = country.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if(staging)return staging.capture(doc.output('arraybuffer'),doc.getNumberOfPages());
  doc.save(`ReFIREly-${safeSlug}-${totalPages}p-${paths?focus:"Master"}-Dossier-${freshness.editionVersion}.pdf`);
}
