import {releases} from './countryResearch';
import history from '../data/editionHistory.json';
const editions:Record<string,{hash:string,updated:string,revision:number}>=history;
export interface CountryDossierFreshness {
  editionVersion: string;
  updated: string;
  lastCollectedDate: string;
  lastCollectedShort: string;
  auditCycle: string;
  updatePolicy: string;
  primaryAuthority: string;
  latestRegulatoryHighlight: string;
}

export const DOSSIER_EDITION_VERSION = 'v2.4';
export const DOSSIER_UPDATE_POLICY =
  'Quarterly benchmark review (FX, rents, living costs) plus ad-hoc editions following major statutory immigration or tax reforms.';
export const DOSSIER_DEFAULT_LAST_UPDATED = 'December 22, 2026';
export const DOSSIER_DEFAULT_LAST_UPDATED_SHORT = 'Dec 22, 2026';

const LONG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatIsoDateForDisplay(iso?: string): { long: string; short: string } {
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [yearStr, monthStr, dayStr] = iso.split('-');
    const year = Number(yearStr);
    const monthIdx = Number(monthStr) - 1;
    const day = Number(dayStr);
    if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
      return {
        long: `${LONG_MONTHS[monthIdx]} ${day}, ${year}`,
        short: `${SHORT_MONTHS[monthIdx]} ${day}, ${year}`,
      };
    }
  }
  return {
    long: "Not recorded",
    short: "Not recorded",
  };
}

const COUNTRY_REGULATORY_UPDATES: Record<
  string,
  {
    primaryAuthority: string;
    latestRegulatoryHighlight: string;
  }
> = {
  portugal: {
    primaryAuthority: 'AIMA (RMA 2025 & Declaração de Alojamento), Diário da República (Lei Orgânica n.º 1/2026, Lei n.º 23/2007 Art. 83, Portaria n.º 1563/2007) & Autoridade Tributária',
    latestRegulatoryHighlight:
      'Organic Law No. 1/2026 (eff. May 19, 2026) applies new naturalization periods (7 yrs EU/CPLP; 10 yrs non-EU) to applications submitted after entry into force, while pending applications retain the prior wording—confirm timeline calculation with a Portuguese immigration lawyer. D7 statutory baseline (Portaria n.º 1563/2007): €920/mo (+50% spouse, +30% child) is a legal floor, not a universal approval guarantee. IFICI (NHR 2.0) excludes pensions; IRS brackets per OE 2026 & Decreto-Lei n.º 212/2026.',
  },
  spain: {
    primaryAuthority: 'Ministerio de Inclusión, Seguridad Social y Migraciones & Extranjería',
    latestRegulatoryHighlight:
      'Reflects the official termination of Spain’s Real Estate Golden Visa (April 2025), current 400% IPREM Non-Lucrative Visa solvency thresholds (~€2,400+/mo single), and Ley de Startups Digital Nomad Visa (200% SMI income threshold with 15% flat tax option).',
  },
  greece: {
    primaryAuthority: 'Hellenic Ministry of Migration and Asylum (Law 5038/2023 & 2026 Decrees)',
    latestRegulatoryHighlight:
      'Reflects the updated Financially Independent Person (FIP) Visa minimum passive income threshold of €3,500/month (+20% for spouse), tiered Golden Visa property minimums (€400,000 / €800,000, or €250,000 for qualifying commercial conversions), and the 7% flat foreign pension tax regime.',
  },
  italy: {
    primaryAuthority: 'Ministero degli Affari Esteri & Agenzia delle Entrate',
    latestRegulatoryHighlight:
      'Reflects 2026 consular enforcement for the Elective Residence Visa (€32,000/yr single, €38,000/yr couple with registered Agenzia delle Entrate lease), the active Italy Digital Nomad / Remote Worker Visa decree, and the 7% flat foreign pension tax for southern municipalities under 20,000 residents.',
  },
  thailand: {
    primaryAuthority: 'Thai Ministry of Foreign Affairs (mfa.go.th), BOI (ltr.boi.go.th) & Revenue Department (rd.go.th)',
    latestRegulatoryHighlight:
      'Visa-exempt tourist entry dropped from 60 to 30 days on Sep 15, 2026 (Royal Gazette Aug 31, 2026) for US, UK, EU, China, India, and most eligible passports. DTV targets remote workers & approved activities (not retirement) and requires a criminal record certificate since Aug 31, 2026. LTR Wealthy Pensioner (age 50+) requires US$80,000/yr passive income, or US$40,000/yr + US$250,000 invested in Thailand (plus US$50k insurance / Thai SS / US$100k deposit). Proposed tax relief on remitted foreign income was not yet law as of Oct 28, 2026.',
  },
  malaysia: {
    primaryAuthority: 'Ministry of Tourism, Arts and Culture (motac.gov.my) & InvestSarawak (investsarawak.gov.my)',
    latestRegulatoryHighlight:
      'Reflects the Federal 3-Tier MM2H framework (age 25+, property within 12 mo, 10-yr no-sell: Silver US$150k FD + RM600k property, Gold US$500k + RM1M, Platinum US$1M + RM2M), the separate Sarawak MM2H program (age 30+, RM500k FD, RM10k/mo solo or RM15k couple / RM100k–RM200k liquid assets, 30 days/yr stay), and MDEC DE Rantau Nomad Pass.',
  },
  finland: {
    primaryAuthority: 'Finnish Immigration Service (Migri) — Jan 8, 2026 Reform',
    latestRegulatoryHighlight:
      'Reflects Finland’s January 8, 2026 Permanent Residence reform extending the standard P-Permit requirement from 4 years to 6 years (with 4-year fast tracks for €40,000+ annual income or C1 language) and the 8-year general citizenship baseline (reduced to 5 years with verified Finnish/Swedish language proficiency).',
  },
  'costa-rica': {
    primaryAuthority: 'Dirección General de Migración y Extranjería (DGME)',
    latestRegulatoryHighlight:
      'Reflects Law 9996 Inversionista threshold ($150,000 real estate/investment), Pensionado lifetime pension threshold ($1,000/mo), Rentista ($2,500/mo for 24 months), and Law 10008 Digital Nomad Visa ($3,000/mo single, tax-exempt).',
  },
  panama: {
    primaryAuthority: 'Servicio Nacional de Migración de Panamá',
    latestRegulatoryHighlight:
      'Reflects Panama’s Pensionado Visa ($1,000/mo lifetime pension granting immediate Permanent Residency and statutory senior discounts), Friendly Nations Visa ($200,000 real estate/CD deposit), and Qualified Investor permanent residency.',
  },
  mexico: {
    primaryAuthority: 'Instituto Nacional de Migración (INM) & SRE Consular Formula',
    latestRegulatoryHighlight:
      'Reflects 2026 UMA-indexed consular financial solvency thresholds for Temporary Resident Visas (1 year renewable up to 4 years, followed by automatic conversion to Permanent Residency) and immediate Permanent Residency for retirees with higher pension/savings.',
  },
  france: {
    primaryAuthority: 'Ministère de l’Intérieur (ANEF) & France-Visas',
    latestRegulatoryHighlight:
      'Reflects 2026 SMIC-indexed VLS-TS Visiteur solvency thresholds, mandatory French language proficiency increases (A2 for 4-year multi-year cards, B1 for 10-year Carte de Résident, and B2 for French naturalization under the 2024–2026 Immigration Law), and US-France tax treaty pension credits.',
  },
  cyprus: {
    primaryAuthority: 'Civil Registry and Migration Department (CRMD)',
    latestRegulatoryHighlight:
      'Reflects Category F and Regulation 6(2) Fast-Track Permanent Residency (€300,000+ new property + €50,000 annual foreign income), GeSY universal healthcare access for permanent residents, and the 5% flat foreign pension tax rate.',
  },
};

export function getCountryDossierFreshness(
  countryId: string,
  countryName?: string,
  lastVerifiedIso?: string
): CountryDossierFreshness {
  const formatted = formatIsoDateForDisplay(lastVerifiedIso);
  const entry=editions[countryId];
  const live=releases.get(countryId);
  const editionVersion=live?.version??(entry ? 'v2.'+(4+entry.revision) : 'Draft');
  const updated=live ? formatIsoDateForDisplay(live.date).long : entry?.updated ? formatIsoDateForDisplay(entry.updated).long : formatted.long;
  const specific = COUNTRY_REGULATORY_UPDATES[countryId];
  if (specific) {
    return {
      editionVersion, updated,
      lastCollectedDate: formatted.long,
      lastCollectedShort: formatted.short,
      auditCycle: `Edition ${editionVersion} · Updated ${updated}`,
      updatePolicy: DOSSIER_UPDATE_POLICY,
      primaryAuthority: specific.primaryAuthority,
      latestRegulatoryHighlight: specific.latestRegulatoryHighlight,
    };
  }

  return {
    editionVersion, updated,
    lastCollectedDate: formatted.long,
    lastCollectedShort: formatted.short,
    auditCycle: `Edition ${editionVersion} · Updated ${updated}`,
    updatePolicy: DOSSIER_UPDATE_POLICY,
    primaryAuthority: `${countryName || 'National'} Immigration Directorate, Consular Schedules & Bilateral Tax Treaties`,
    latestRegulatoryHighlight: !lastVerifiedIso ? "Check the latest immigration, taxation and residence rules with the relevant authorities." : `Reviewed on ${formatted.long} against ${
      countryName || 'national'
    } consular visa solvency schedules, minimum-wage formulas, permanent residency & naturalization statutes, and Q4 2026 expat cost-of-living benchmarks.`,
  };
}
