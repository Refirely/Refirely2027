import type { Country } from '../types';

export interface DossierReference {
  num: number;
  domain: string;
  title: string;
  url: string;
  accessed: string;
}

export interface AgeEligibilityItem {
  program: string;
  detail: string;
  refNum?: number;
}

export interface AgeEligibilityNotice {
  title: string;
  body: string;
  tone: 'amber' | 'indigo';
  refNum?: number;
}

export interface AgeEligibilityGuide {
  eyebrow: string;
  headline: string;
  badgeText: string;
  notEligibleTitle?: string;
  notEligibleItems?: AgeEligibilityItem[];
  eligibleTitle: string;
  eligibleItems: AgeEligibilityItem[];
  notices?: AgeEligibilityNotice[];
}

export interface FireReconciliationData {
  title: string;
  badgeText: string;
  coreLabel: string;
  coreValue: string;
  loadedLabel: string;
  loadedValue: string;
  adjustedLabel?: string;
  adjustedValue?: string;
  conservativeLabel: string;
  conservativeValue: string;
  footnote: string;
  refNum?: number;
}

export interface NomadBudgetBreakdownData {
  title: string;
  badgeText: string;
  totalMonthlyUSD: number;
  sixMonthRunwayUSD: number;
  items: Array<{ label: string; amountUSD: number }>;
  note: string;
}

export interface DossierKeyRuleRow {
  topic: string;
  summary: string;
  caveat: string;
  refNum?: number;
}

export interface CountryDossierDetail {
  references: DossierReference[];
  ageEligibilityGuide?: AgeEligibilityGuide;
  fireReconciliation?: FireReconciliationData;
  nomadBudgetBreakdown?: NomadBudgetBreakdownData;
  keyRuleRows?: DossierKeyRuleRow[];
}

const ACCESSED_DATE = '2026-12-22';

export const COUNTRY_DOSSIER_DETAILS: Record<string, CountryDossierDetail> = {
  thailand: {
    references: [
      {
        num: 1,
        domain: 'Visa Exemption (2026)',
        title: 'Royal Gazette (pub. Aug 31, 2026, eff. Sep 15, 2026): Visa-exempt tourist stay cut from 60 to 30 days (extendable once +30 days)',
        url: 'https://www.thaievisa.go.th',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'LTR Wealthy Pensioner',
        title: 'Thailand BOI Long-Term Resident (LTR) Visa — age 50+, US$80k/yr passive or US$40k/yr + US$250k TH investment',
        url: 'https://ltr.boi.go.th',
        accessed: ACCESSED_DATE,
      },
      {
        num: 3,
        domain: 'DTV Remote Work Visa',
        title: 'Thai e-Visa Portal (DTV) — remote work / soft-power activities; criminal record certificate required since Aug 31, 2026',
        url: 'https://www.thaievisa.go.th',
        accessed: ACCESSED_DATE,
      },
      {
        num: 4,
        domain: 'Foreign-Income Tax Rule',
        title: 'Thai Revenue Department Orders P.161/2566 & P.162/2566 (remitted foreign income; draft relief NOT yet law as of Oct 28, 2026)',
        url: 'https://www.rd.go.th',
        accessed: ACCESSED_DATE,
      },
      {
        num: 5,
        domain: 'Embassy / O-A Rules',
        title: 'Royal Thai Embassy official visa guidelines — Non-O, O-A (3M THB insurance), and 800,000 THB deposit thresholds',
        url: 'https://www.thaiembassy.org',
        accessed: ACCESSED_DATE,
      },
      {
        num: 6,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 7,
        domain: 'FX Rate (Bank of Thailand)',
        title: 'Bank of Thailand daily weighted-average interbank exchange rate (~34.197 THB/USD on Dec 21, 2026)',
        url: 'https://www.bot.or.th/en/statistics/exchange-rate.html',
        accessed: ACCESSED_DATE,
      },
      {
        num: 8,
        domain: 'Government Travel Advisory',
        title: 'UK FCDO Foreign Travel Advice — Thailand (Deep South, Cambodia 20km border, Myanmar border)',
        url: 'https://www.gov.uk/foreign-travel-advice/thailand',
        accessed: ACCESSED_DATE,
      },
      {
        num: 9,
        domain: 'Road Safety (WHO 2023)',
        title: 'WHO Global Status Report on Road Safety 2023 — Thailand (25.4 deaths / 100,000; 83.8% motorcycles)',
        url: 'https://www.who.int/teams/social-determinants-of-health/safety-and-mobility/global-status-report-on-road-safety-2023',
        accessed: ACCESSED_DATE,
      },
      {
        num: 10,
        domain: 'Living Costs & Rents (Review Flag)',
        title: 'Numbeo Thailand crowd-sourced index (requires commercial licence before paid redistribution)',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Thailand',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility & 2026 Rule Check',
      headline: 'Under-50 FIRE Guide: What Is & Isn’t Possible Before Age 50',
      badgeText: 'Updated Dec 2026',
      notEligibleTitle: 'Not Eligible Under Age 50',
      notEligibleItems: [
        {
          program: 'Non-O (Retirement), Non-O-A & Non-O-X',
          detail: 'Strictly age 50+ only. Financial thresholds (800,000 THB deposit or 65,000 THB/mo income) do not waive the age floor.',
          refNum: 5,
        },
        {
          program: 'LTR Wealthy Pensioner (10-yr)',
          detail: 'Age 50+ only. Requires US$80,000/yr passive/personal income, OR US$40,000/yr + US$250,000 invested in Thailand (bonds, FDI, or property), plus US$50,000+ health insurance / Thai SS / US$100,000 deposit held 12+ months.',
          refNum: 2,
        },
      ],
      eligibleTitle: 'Viable Pathways Before Age 50',
      eligibleItems: [
        {
          program: 'DTV (5-yr Multi-Entry, 180+180 days/entry)',
          detail: 'Primarily for remote workers and approved soft-power activities — NOT a retirement visa. Requires 500,000 THB proof of funds and, since August 31, 2026, a criminal record certificate.',
          refNum: 3,
        },
        {
          program: 'LTR Work-From-Thailand Professionals',
          detail: 'For remote employees of qualifying overseas firms (US$80k/yr income, or US$40k/yr + Master’s/IP/Series A funding).',
          refNum: 2,
        },
        {
          program: 'Thailand Privilege (5–20 yrs)',
          detail: 'Paid residency membership program with no age 50 floor.',
          refNum: 5,
        },
        {
          program: 'Other Non-Retirement Routes',
          detail: 'Marriage Non-O (Thai spouse), Education / soft-power enrollment, or Business / Work Permit (Non-B).',
          refNum: 5,
        },
      ],
      notices: [
        {
          title: 'Short-Stay Visa Exemption Rule (Effective Sept 15, 2026)',
          body: 'Under the Royal Gazette notice published August 31, 2026, Thailand reduced visa-exempt tourist stays from 60 days back down to 30 days for eligible passports (including US, UK, EU, China, India, and most ASEAN/bilateral travelers). A single 30-day in-country extension is available for 1,900 THB.',
          tone: 'amber',
          refNum: 1,
        },
        {
          title: 'Remitted Foreign-Income Tax Relief Status',
          body: 'Thai tax residents (180+ days/yr) remain taxable on remitted foreign-sourced income under Revenue Dept. Order P.161/2566 (pre-2024 income grandfathered under P.162/2566). Proposed relief for remitted income was NOT yet law as of October 28, 2026 — plan conservatively with a Thai tax advisor.',
          tone: 'indigo',
          refNum: 4,
        },
      ],
    },
    fireReconciliation: {
      title: 'Single Retiree FIRE Reconciliation (Thailand)',
      badgeText: 'Incl. 800k THB Deposit',
      coreLabel: 'Core baseline ($1,350/mo × 12 × 25)',
      coreValue: '$405,000',
      loadedLabel: 'Fully loaded (+$3,650/yr periodic extras)*',
      loadedValue: '$496,250',
      adjustedLabel: '+ Locked 800,000 THB deposit (≈$23,400 @ 34.2 THB/USD)',
      adjustedValue: '~$519,650 (4.0% SWR)',
      conservativeLabel: 'Conservative 3.5% SWR (+≈$23,400 deposit)',
      conservativeValue: '~$590,543 (~$591k)',
      footnote: '*Periodic extras = $1,400 flights + $450 visa/admin + $1,200 insurance/health buffer + $600 home/misc ($3,650/yr). Deposit converted at Bank of Thailand Dec 21, 2026 rate (~34.2 THB/USD). Rounded targets: ~$520,000 (4.0%) or ~$591,000 (3.5%). Withdrawal rates are planning assumptions, not guaranteed safe outcomes.',
      refNum: 7,
    },
    nomadBudgetBreakdown: {
      title: 'Itemized Nomad Budget vs. Retiree Baseline',
      badgeText: '$1,520/mo (+$170)',
      totalMonthlyUSD: 1520,
      sixMonthRunwayUSD: 9120,
      items: [
        { label: 'Short-term condo', amountUSD: 620 },
        { label: 'Coworking desk', amountUSD: 110 },
        { label: 'Food & dining', amountUSD: 380 },
        { label: 'Utilities & 5G SIM', amountUSD: 85 },
        { label: 'Local transport', amountUSD: 95 },
        { label: 'Travel/health ins.', amountUSD: 55 },
        { label: 'Visa-run buffer', amountUSD: 55 },
        { label: 'Personal & misc', amountUSD: 120 },
      ],
      note: 'Reflects furnished flexible leases and coworking, placing nomad burn $170/mo above the $1,350/mo long-lease single retiree baseline.',
    },
    keyRuleRows: [
      {
        topic: 'Under-50 FIRE Pathways',
        summary: 'Non-O, O-A, O-X, and LTR Wealthy Pensioner are age 50+ ONLY. Under-50 options: DTV (5-yr), LTR Work-From-Thailand, Thailand Privilege (paid 5-20 yr), Education, Marriage Non-O, Business.',
        caveat: 'Confirm your income/activity matches the visa category before relocating.',
        refNum: 5,
      },
      {
        topic: 'DTV Scope & Police Cert.',
        summary: '5-year multi-entry (180+180 days/entry) for remote workers and approved soft-power activities. Requires 500,000 THB proof of funds.',
        caveat: 'NOT a retirement visa. Criminal record certificate mandatory since Aug 31, 2026.',
        refNum: 3,
      },
      {
        topic: 'LTR Wealthy Pensioner',
        summary: 'Age 50+. Requires US$80,000/yr passive income, OR US$40,000/yr + US$250,000 invested in Thailand (bonds/FDI/property).',
        caveat: 'Also requires $50k+ health insurance, Thai SS, or $100k deposit held 12+ mos.',
        refNum: 2,
      },
      {
        topic: 'Visa-Exempt Entry (All Eligible)',
        summary: '30 days visa-free entry on arrival for US, UK, EU, China, India, and most eligible nationalities (extendable once +30 days, 1,900 THB).',
        caveat: 'Cut from 60 to 30 days on Sept 15, 2026 (Royal Gazette Aug 31, 2026).',
        refNum: 1,
      },
      {
        topic: 'Remitted-Income Tax Relief',
        summary: 'Tax residents (180+ days/yr) are subject to tax on remitted foreign income under Order P.161/2566 (pre-2024 income grandfathered under P.162/2566).',
        caveat: 'Proposed relief for remitted income was NOT yet law as of Oct 28, 2026.',
        refNum: 4,
      },
    ],
  },

  portugal: {
    references: [
      {
        num: 1,
        domain: 'Population on 1 January 2025',
        title: 'Eurostat demo_pjan and demo_pjanind. Under-30 share and sex ratio calculated by ReFIREly. CC BY 4.0.',
        url: 'https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table',
        accessed: '2026-12-25',
      },
      {
        num: 2,
        domain: 'Nationality by residence',
        title: 'General residence route: 7 years for EU or Portuguese-speaking-country nationals, 10 otherwise. Confirm transitional rules.',
        url: 'https://www.gov.pt/servicos/pedir-a-nacionalidade-portuguesa',
        accessed: '2026-12-25',
      },
      {
        num: 3,
        domain: 'D7/D8 Means of Subsistence',
        title: "2026 general minimum wage reference. Check income evidence separately with the consulate.",
        url: "https://www.pordata.pt/pt/estatisticas/salarios-e-pensoes/salarios/salario-minimo-nacional",
        accessed: '2026-12-25',
      },
      {
        num: 4,
        domain: 'Remote work residence',
        title: 'New Delhi DR residence checklist. Temporary stay applications use a different checklist.',
        url: 'https://www.vfsglobal.com/one-pager/portugal/india/english/pdf/CHECKLIST-FOR-DR-New.pdf',
        accessed: '2026-12-25',
      },
      {
        num: 5,
        domain: 'IRS residence and rates',
        title: "Portuguese IRS Code, Articles 15, 16 and 68. Check your tax year and the applicable treaty.",
        url: "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/Cod_download/Documents/CIRS.pdf",
        accessed: '2026-12-25',
      },
      {
        num: 6,
        domain: 'Lease Deposit & Advance Caps',
        title: 'Civil Code Art. 1076, amended by Law 24-D/2022. Written advance up to two months. Security up to two rents.',
        url: 'https://informador.pt/',
        accessed: '2026-12-25',
      },
      {
        num: 7,
        domain: 'Senior insurance example',
        title: 'Multicare 60+. Entry ages and terms apply only to this product. Get a personalised quote.',
        url: 'https://multicare.pt/proteger/saude-individual-e-familiar/multicare-60-mais',
        accessed: '2026-12-25',
      },
      {
        num: 8,
        domain: 'Driving Licence Exchange (IMT)',
        title: 'Check recognition and exchange deadlines with IMT for your issuing jurisdiction and residence status.',
        url: 'https://aminhacartadeconducao.imt-ip.pt/',
        accessed: 'Recheck',
      },
      {
        num: 9,
        domain: 'Public Health & SNS 24',
        title: 'Emergency 112. Non-urgent advice: mainland 808 24 24 24, Madeira 800 24 24 20, Azores 808 24 60 24.',
        url: 'https://www.gov.uk/foreign-travel-advice/portugal/health',
        accessed: '2026-12-25',
      },
      {
        num: 10,
        domain: 'Hospital fees',
        title: 'CUF Tejo, Lisbon. Self-pay medical specialist visit EUR 104 to 125. Price list published 1 February 2026.',
        url: 'https://www.cuf.pt/media/50900/download?inline',
        accessed: '2026-12-25',
      },
      {
        num: 11,
        domain: 'Budget context',
        title: 'ISEG Lisbon student examples for food and transit. Retirement spending limits are independent assumptions.',
        url: 'https://www.iseg.ulisboa.pt/en/live-iseg/living-in-lisbon/',
        accessed: '2026-12-25',
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Check the income route before relying on age',
      badgeText: 'Consular review',
      eligibleTitle: 'Evidence depends on your route',
      eligibleItems: [
        {
          program: 'D7 Passive Income Visa',
          detail: 'Ask the consulate to assess regular own income and financial means. Meeting a wage benchmark alone does not establish eligibility.',
          refNum: 3,
        },
        {
          program: 'D8 Digital Nomad Visa',
          detail: 'New Delhi residence checklist: prove remote activity, fiscal residence and prior three-month average monthly income at least four times the Portuguese minimum wage.',
          refNum: 4,
        },
      ],
    },
  },

  malaysia: {
    references: [
      {
        num: 1,
        domain: 'Federal MM2H Portal',
        title: 'Immigration Department of Malaysia (JIM) — Federal MM2H Silver (age 25+), Gold, Platinum & SEZ/Forest City (age 21+) rules',
        url: 'https://www.imi.gov.my',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 3,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Malaysia crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Malaysia',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility & Tiered Stay Check',
      headline: 'Under-50 Rules: Lower Age Floors, Stricter Stay & Deposit Rules',
      badgeText: 'Age-Tiered',
      eligibleTitle: 'Viable Pathways Under Age 50',
      eligibleItems: [
        {
          program: 'Federal MM2H (Silver / Gold / Platinum — Age 25+)',
          detail: 'Open from age 25. Requires fixed deposits of US$150k (Silver, 5-yr), US$500k (Gold, 15-yr), or US$1M (Platinum, 20-yr) plus mandatory property purchase (RM 600k / 1M / 2M).',
          refNum: 1,
        },
        {
          program: 'MM2H SEZ / Forest City Tier (Age 21+)',
          detail: 'Age 21–49 requires a US$65,000 fixed deposit (drops to US$32,000 at age 50+) plus qualifying developer property inside the zone (min. RM 500,000).',
          refNum: 1,
        },
        {
          program: 'Sarawak S-MM2H (Separate State Scheme — Age 30+)',
          detail: 'Open from age 30 (optional property purchase). Requires RM 500,000 fixed deposit + offshore income proof (RM 10,000/mo) and 30 days/yr minimum stay.',
          refNum: 1,
        },
      ],
      notices: [
        {
          title: 'Key Difference at Age 50+ vs. Under 50',
          body: 'Federal MM2H applicants aged 25–49 (or 21–49 for SEZ) must fulfill a mandatory cumulative stay of 90 days per year in Malaysia. That 90-day stay mandate is waived once the principal applicant turns 50.',
          tone: 'amber',
          refNum: 1,
        },
      ],
    },
    keyRuleRows: [
      {
        topic: 'Federal MM2H Age Tiers',
        summary: 'Silver/Gold/Platinum open at age 25+ (US$150k/$500k/$1M FD + RM 600k/1M/2M property). SEZ/Forest City open at age 21+ (US$65k FD under 50 / US$32k at 50+).',
        caveat: 'Under-50 applicants must stay 90 days/yr cumulatively; waived at age 50+.',
        refNum: 1,
      },
      {
        topic: 'Sarawak S-MM2H (State Scheme)',
        summary: 'Independent East Malaysia scheme open from age 30+ with RM 500k FD, offshore income proof (RM 10k/mo), and 30 days/yr stay.',
        caveat: 'Property purchase optional; separate from Peninsular Malaysia rules.',
        refNum: 1,
      },
    ],
  },

  philippines: {
    references: [
      {
        num: 1,
        domain: 'SRRV Retirement Program',
        title: 'Philippine Retirement Authority (PRA) — restructured SRRV Classic & Courtesy (minimum age lowered from 50 to 40; Smile phased out)',
        url: 'https://www.pra.gov.ph',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 3,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Philippines crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Philippines',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility & Deposit Tier Check',
      headline: 'SRRV Age Floor Lowered to 40 (Higher Deposits for Ages 40–49)',
      badgeText: 'Age-Tiered (40+)',
      notEligibleTitle: 'Not Eligible Under Age 40',
      notEligibleItems: [
        {
          program: 'SRRV Classic & SRRV Courtesy',
          detail: 'Although PRA lowered the SRRV age floor from 50 to 40, applicants under age 40 remain ineligible for SRRV and must use tourist extensions (up to 36 months) or investor/work permits.',
          refNum: 1,
        },
      ],
      eligibleTitle: 'SRRV Deposit Tiers by Age Band (Ages 40–49 vs. 50+)',
      eligibleItems: [
        {
          program: 'SRRV Classic (Age 50+)',
          detail: 'US$15,000 deposit with qualifying lifetime pension (US$800/mo single / US$1,000/mo couple), or US$30,000 deposit without pension.',
          refNum: 1,
        },
        {
          program: 'SRRV Classic (Ages 40–49)',
          detail: 'US$25,000 deposit with qualifying lifetime pension, or US$50,000 deposit without pension. Legacy SRRV Smile and Human Touch tiers have been phased out for new filings.',
          refNum: 1,
        },
        {
          program: 'SRRV Courtesy (Eligible Former Citizens / Diplomats / Military)',
          detail: 'Age 50+: US$1,500 deposit. Ages 40–49: US$3,000 (pensioner / former Filipino) or US$6,000 (non-pensioner).',
          refNum: 1,
        },
      ],
      notices: [
        {
          title: 'Verify Current PRA Processing Fees & Deposit Rules',
          body: 'Budget US$1,500 application fee (principal) + US$300 per dependent plus annual PRA membership fees (~US$360/yr for Classic covering principal + up to 2 dependents). Always verify circular updates directly with PRA before wiring funds.',
          tone: 'amber',
          refNum: 1,
        },
      ],
    },
    keyRuleRows: [
      {
        topic: 'SRRV Restructured Age Floor',
        summary: 'Minimum age lowered to 40 (was 50). Active tracks: SRRV Classic & SRRV Courtesy. Legacy SRRV Smile / Human Touch phased out.',
        caveat: 'Ages 40-49 face higher time deposits ($25k/$50k) than 50+ ($15k/$30k).',
        refNum: 1,
      },
      {
        topic: 'Under-40 Options',
        summary: 'Standard tourist visa extensions allow stays up to 36 consecutive months without leaving for many visa-exempt nationalities.',
        caveat: 'No SRRV eligibility below age 40.',
        refNum: 1,
      },
    ],
  },

  indonesia: {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Indonesia crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Indonesia',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-55 Guide: Retirement KITAS (55+) & Silver Hair (60+) vs. Second Home Visa',
      badgeText: 'Age-Gated (55+/60+)',
      notEligibleTitle: 'Not Eligible Under Age 55 / 60',
      notEligibleItems: [
        {
          program: 'Standard Retirement KITAS (Age 55+)',
          detail: 'Strictly age 55+ only; requires US$1,500/mo pension/income proof, health insurance, local lease, and domestic helper statement.',
        },
        {
          program: 'Silver Hair Visa — E33E (Age 60+)',
          detail: 'Strictly age 60+ only; 5-year multi-entry permit tied to a ~US$50,000 state-owned Indonesian bank deposit.',
        },
      ],
      eligibleTitle: 'Viable Pathways Under Age 55',
      eligibleItems: [
        {
          program: 'Second Home Visa (5–10 yrs — No Senior Age Floor)',
          detail: 'Available to adults under 55 willing to hold a large state-owned bank deposit (~IDR 2 billion / ~US$130,000+).',
        },
        {
          program: 'Remote Worker / Investor KITAS',
          detail: 'Under-55s without Second Home capital generally use remote-worker or PT PMA investor residency pathways.',
        },
      ],
    },
  },

  cambodia: {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Cambodia crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Cambodia',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'ER Retirement Extension Requires Age 55+',
      badgeText: 'Age-Gated (55+)',
      notEligibleTitle: 'Not Eligible Under Age 55',
      notEligibleItems: [
        {
          program: 'ER (Extension of Stay — Retired)',
          detail: 'Requires age 55+ (official retirement status, no local employment). Under-55s generally cannot renew under ER.',
        },
      ],
      eligibleTitle: 'Under-55 Alternatives',
      eligibleItems: [
        {
          program: 'EB (Business / Employment) or EG (Job Seeker) Extensions',
          detail: 'Requires entering on an ordinary E-class visa and meeting sponsorship / work-permit documentation.',
        },
      ],
    },
  },

  spain: {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Household expenditure',
        title: 'INE Household Budget Survey, 2025 final results (CC BY 4.0)',
        url: 'https://www.ine.es/dyngs/Prensa/en/EPF2025.htm',
        accessed: '2026-12-25',
      },
      {"num": 3, "domain": "Residency", "title": "RD 1155/2024, articles 61 to 64 and 183", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099", "accessed": "2026-12-25"},
      {"num": 4, "domain": "Tax residence", "title": "Law 35/2006, article 9", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764", "accessed": "2026-12-25"},
      {"num": 5, "domain": "Healthcare", "title": "RD 576/2013, articles 3 and 6", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2013-8190", "accessed": "2026-12-25"},
      {"num": 6, "domain": "Rentals", "title": "INE Rental Housing Price Index 2024", "url": "https://www.ine.es/dyngs/Prensa/en/IPVA2024.htm", "accessed": "2026-12-25"},
      {"num": 7, "domain": "Housing", "title": "Urban Leases Act", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003", "accessed": "2026-12-25"},
      {"num": 8, "domain": "Cash declarations", "title": "Law 10/2010, article 34", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2010-6737", "accessed": "2026-12-25"},
      {"num": 9, "domain": "Demography", "title": "Eurostat demo_pjan and demo_pjanind, January 2025", "url": "https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table", "accessed": "2026-12-25"},
      {"num": 10, "domain": "Telework", "title": "Law 14/2013, articles 74 bis to quinquies", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2013-10074", "accessed": "2026-12-25"},
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-50 Eligibility: Open from Age 18+ (No Senior Age Floor)',
      badgeText: 'Open Age 18+',
      eligibleTitle: 'Available to Adults of Any Age (18+)',
      eligibleItems: [
        {
          program: 'Non-Lucrative Visa (NLV)',
          detail: 'No senior age floor. Check funds at 400% IPREM plus 100% for each dependent and accepted health coverage. This route bars work.',
        },
        {
          program: 'Spain Digital Nomad Visa',
          detail: 'Check professional experience, company history, overseas contracts, financial means and social security coverage before applying.',
        },
      ],
    },
  },

  panama: {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Panama crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Panama',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-50 Eligibility: Pensionado Has No Senior Age Floor',
      badgeText: 'Open Age 18+',
      eligibleTitle: 'Available to Adults of Any Age (18+)',
      eligibleItems: [
        {
          program: 'Panama Pensionado Visa',
          detail: 'Despite the name, Panama law has no senior minimum age — any adult age 18+ with a guaranteed lifetime pension of US$1,000+/mo qualifies.',
        },
      ],
    },
  },

  'costa-rica': {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Costa Rica crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Costa+Rica',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-50 Eligibility: Pensionado & Rentista Have No Age Floor',
      badgeText: 'Open Age 18+',
      eligibleTitle: 'Available to Adults of Any Age (18+)',
      eligibleItems: [
        {
          program: 'Pensionado Visa',
          detail: 'No senior minimum age — requires a certified lifetime pension of at least US$1,000/month regardless of chronological age.',
        },
        {
          program: 'Rentista Visa',
          detail: 'For under-50s without a lifetime pension, proving US$2,500/mo stable income for 2 years (or US$60,000 bank deposit) provides residency.',
        },
      ],
    },
  },

  mexico: {
    references: [
      {
        num: 1,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Mexico crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Mexico',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-50 Eligibility: No Senior Age Floor for Temporary Residency',
      badgeText: 'Open Age 18+',
      eligibleTitle: 'Available to Adults of Any Age (18+)',
      eligibleItems: [
        {
          program: 'Residente Temporal (Economic Solvency)',
          detail: 'Mexico has no age-gated retirement visa. Adults of any age meeting consular monthly income or investment/savings balance thresholds qualify.',
        },
      ],
    },
  },

  colombia: {
    references: [
      {
        num: 1,
        domain: 'Pensionado Visa Rule',
        title: 'Cancillería de Colombia — Migrant Pensionado Visa (no senior age floor; 3× monthly legal minimum wage lifetime pension)',
        url: 'https://www.cancilleria.gov.co',
        accessed: ACCESSED_DATE,
      },
      {
        num: 2,
        domain: 'Safety & Global Peace Index',
        title: 'Institute for Economics & Peace — Global Peace Index interactive map',
        url: 'https://www.visionofhumanity.org/maps/#/',
        accessed: ACCESSED_DATE,
      },
      {
        num: 3,
        domain: 'Living Costs & Rents',
        title: 'Numbeo Colombia crowd-sourced urban cost & rental index',
        url: 'https://www.numbeo.com/cost-of-living/country_result.jsp?country=Colombia',
        accessed: ACCESSED_DATE,
      },
    ],
    ageEligibilityGuide: {
      eyebrow: 'Age Eligibility Check',
      headline: 'Under-50 Eligibility: Pensionado Open to Any Adult with Lifetime Pension',
      badgeText: 'Open Age 18+',
      eligibleTitle: 'Available to Adults of Any Age (18+)',
      eligibleItems: [
        {
          program: 'Migrant Pensionado Visa',
          detail: 'No senior minimum age — requires a certified lifetime pension equal to 3× Colombia’s legal minimum monthly wage.',
          refNum: 1,
        },
        {
          program: 'Rentista / Digital Nomad Visa',
          detail: 'Under-50s without a lifetime pension can apply via Rentista (passive/investment income) or Colombia’s Digital Nomad Visa.',
          refNum: 1,
        },
      ],
    },
  },
};

export function getCountryDossierDetail(country: Country): CountryDossierDetail {
  const curated = COUNTRY_DOSSIER_DETAILS[country.id];
  if (curated) {
    return curated;
  }

  const baseRefs: DossierReference[] = [];
  if (country.sources && country.sources.length > 0) {
    country.sources.forEach((src, idx) => {
      baseRefs.push({
        num: idx + 1,
        domain: 'Official Country Source',
        title: src.label,
        url: src.url,
        accessed: country.lastVerified || ACCESSED_DATE,
      });
    });
  } else {
    baseRefs.push({
      num: 1,
      domain: 'Immigration & Visa Rules',
      title: `${country.name} official immigration / consular checklist (${country.visa.retirementVisaName})`,
      url: 'https://refirely.com/explore',
      accessed: country.lastVerified || ACCESSED_DATE,
    });
  }

  baseRefs.push(
    {
      num: baseRefs.length + 1,
      domain: 'Safety & Global Peace Index',
      title: 'Institute for Economics & Peace — Global Peace Index interactive map',
      url: 'https://www.visionofhumanity.org/maps/#/',
      accessed: ACCESSED_DATE,
    },
    {
      num: baseRefs.length + 2,
      domain: 'Living Costs & Rents',
      title: `Numbeo ${country.name} crowd-sourced urban cost & rental index`,
      url: `https://www.numbeo.com/cost-of-living/country_result.jsp?country=${encodeURIComponent(country.name)}`,
      accessed: ACCESSED_DATE,
    }
  );

  return {
    references: baseRefs,
  };
}
