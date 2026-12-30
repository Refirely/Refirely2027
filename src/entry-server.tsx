import {keys,pilotCountries,matchTopic,topicPath,topicMeta} from './topics'
import {CountryTopic,TopicLinks} from './components/CountryTopic'
import samples from './data/sampleIndex.json';
import {guideSearch} from './data/guideSearch';
import { PricingPage } from './components/PricingPage';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INITIAL_COUNTRIES } from './data/countries';
import { getCountryGastronomyProfile } from './data/countryFoodAndGastronomy';
import { getCountryNomadProfile } from './data/countryNomadProfiles';
import { getCountryHealthcareProfile } from './data/countryHealthcare';
import { getCountryHousingProfile } from './data/countryHousingAndRentals';
import { getCountryFinanceAndTaxProfile } from './data/countryFinancesAndTaxes';
import { getCountryEmergencyHelpProfile } from './data/countryEmergencyHelp';
import { getFaqsForCountry } from './data/countryFaqs';
import {
  PUBLIC_SITE_ORIGIN,
  STATIC_PAGE_SEO,
  FEATURED_VISA_CORRIDORS,
  getCountrySeoCopy,
  type StaticPageSeoConfig,
} from './data/seoRoutes';
import {
  getPassportTypesForCountry,
  HELD_VISA_OPTIONS,
} from './data/visaCheckCatalog';
import {
  evaluateVisaRequirement,
  computeGlobalAccessMatrix,
} from './data/visaCheckEngine';
import { DEFAULT_ACCOUNTS, isPublicMemberAccount } from './data/userAccounts';
import { sanitizePublicBio } from './utils/privacySanitizer';
import { getCountryContinentLabel } from './utils/continents';
import { EMBEDDED_OG_ASSETS } from '../scripts/embeddedOgAssets';
import { FireCalculatorGuideSection } from './components/FireCalculatorGuideSection';
import { CompliancePage } from './components/CompliancePage';
import {
  COMPLIANCE_PAGE_IDS,
  COMPLIANCE_BUSINESS_INFO,
  type CompliancePageId,
} from './data/complianceContent';
import {
  FIRE_CALCULATOR_FAQS,
  FIRE_CALCULATOR_HOWTO_STEPS,
} from './data/fireCalculatorSeoContent';
import type { Country } from './types';

export { EMBEDDED_OG_ASSETS, PUBLIC_SITE_ORIGIN };

export interface PrerenderHeadMetadata {
  canonicalUrl: string;
  title: string;
  description: string;
  ogImage: string;
  ogImageType?: string;
  ogImageWidth?: string;
  ogImageHeight?: string;
  ogImageAlt: string;
  robots?: string;
  jsonLd: Record<string, unknown>;
}

export interface PrerenderRouteEntry {
  urlPath: string; // e.g. '/', '/explore', '/country/portugal', '/visa-check/in-to-pt', '/expat/handle'
  outputRelativeDir: string; // '' for homepage, 'explore', 'country/portugal', etc.
  writeFlatHtml: boolean;
}

export interface RenderResult {
  html: string;
  head: PrerenderHeadMetadata;
}

const FLAGSHIP_HAVEN_IDS = new Set([
  'portugal',
  'spain',
  'costa-rica',
  'panama',
  'malaysia',
  'mexico',
  'greece',
  'italy',
  'france',
  'indonesia',
  'vietnam',
  'japan',
  'united-arab-emirates',
  'ecuador',
  'uruguay',
  'colombia',
  'croatia',
]);

const TOP_RETIREMENT_IDS = [
  'portugal',
  'spain',
  'thailand',
  'costa-rica',
  'panama',
  'malaysia',
  'mexico',
  'greece',
  'italy',
  'vietnam',
  'ecuador',
  'uruguay',
];

const TOP_NOMAD_IDS = [
  'thailand',
  'portugal',
  'spain',
  'indonesia',
  'mexico',
  'colombia',
  'vietnam',
  'malaysia',
  'georgia',
  'croatia',
  'greece',
  'japan',
];

const UNIQUE_COUNTRIES: Country[] = (() => {
  const seen = new Set<string>();
  const list: Country[] = [];
  for (const c of INITIAL_COUNTRIES) {
    const id = c.id.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    list.push(c);
  }
  return list;
})();

const COUNTRY_BY_ID = new Map<string, Country>(
  UNIQUE_COUNTRIES.map(c => [c.id.trim().toLowerCase(), c])
);

const STATIC_VIEWS: StaticPageSeoConfig['view'][] = [
  'visa-check',
  'fire-calculator',
  'explore',
  'pricing',
  'dossiers',
  'compare',
  'scout',
  'digital-passport',
  'community',
  'meetups',
  'become-a-mentor',
  'iq-quiz',
  'dashboard',
  'messages',
  'about',
  'contact',
  'methodology',
  'terms',
  'privacy',
  'refund-policy',
  'delivery-policy',
  'disclaimer',
  'cookie-policy',
];

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fmtUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function fmtFireNestEgg(monthlyUsd: number, swr = 0.04): string {
  return fmtUsd((monthlyUsd * 12) / swr);
}

function SsrShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <a href="/" className="text-xl font-extrabold tracking-tight text-slate-900">
            Re<span className="text-indigo-600">FIRE</span>ly
          </a>
          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
            <a href="/explore" className="hover:text-indigo-600">Explore 209 Countries</a>
            <a href="/dossiers" className="hover:text-indigo-600">Dossiers</a>
            <a href="/fire-calculator" className="hover:text-indigo-600">FIRE Calculator</a>
            <a href="/visa-check" className="hover:text-indigo-600">Visa Check</a>
            <a href="/compare" className="hover:text-indigo-600">Compare</a>
            <a href="/pricing" className="hover:text-indigo-600">Pricing</a>
            <a href="/expats" className="hover:text-indigo-600">Expat Mentors</a>
            <a href="/iq-quiz" className="hover:text-indigo-600">Freedom IQ Quiz</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-900">ReFirely Global Relocation &amp; FIRE Intelligence</p>
            <p className="mt-1">Cost of living, retirement visas, digital nomad pathways, and bilateral visa mobility across {UNIQUE_COUNTRIES.length} countries.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-4">
            <a href="/explore" className="hover:text-indigo-600">Countries</a>
            <a href="/dossiers" className="hover:text-indigo-600">Dossiers</a>
            <a href="/fire-calculator" className="hover:text-indigo-600">FIRE Math</a>
            <a href="/visa-check" className="hover:text-indigo-600">Visa Rules</a>
            <a href="/about" className="hover:text-indigo-600">About</a>
            <a href="/contact" className="hover:text-indigo-600">Contact</a>
            <a href="/methodology" className="hover:text-indigo-600">Methodology</a>
            <a href="/terms" className="hover:text-indigo-600">Terms</a>
            <a href="/privacy" className="hover:text-indigo-600">Privacy</a>
            <a href="/refund-policy" className="hover:text-indigo-600">Refunds</a>
            <a href="/delivery-policy" className="hover:text-indigo-600">Delivery</a>
            <a href="/disclaimer" className="hover:text-indigo-600">Disclaimer</a>
            <a href="/cookie-policy" className="hover:text-indigo-600">Cookies</a>
            <a href="/sitemap.xml" className="hover:text-indigo-600">Sitemap</a>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-6 text-xs text-slate-500">
          {COMPLIANCE_BUSINESS_INFO.businessStructure} · {COMPLIANCE_BUSINESS_INFO.supportEmail}
        </div>
      </footer>
    </div>
  );
}

function buildStaticViewJsonLd(cfg: StaticPageSeoConfig): Record<string, unknown> {
  const fullUrl = `${PUBLIC_SITE_ORIGIN}${cfg.path}`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ReFirely Home', item: `${PUBLIC_SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: cfg.schemaName, item: fullUrl },
      ],
    },
    {
      '@type': cfg.schemaType,
      name: cfg.schemaName,
      url: fullUrl,
      description: cfg.description,
      image: cfg.ogImage,
      ...(cfg.schemaType === 'WebApplication'
        ? {
            applicationCategory:
              cfg.view === 'visa-check' || cfg.view === 'scout' || cfg.view === 'digital-passport'
                ? 'TravelApplication'
                : 'FinanceApplication',
            operatingSystem: 'All',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          }
        : {}),
    },
  ];

  if (cfg.view === 'visa-check') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Which countries can I visit visa-free with a valid U.S. B1/B2 or Schengen visa?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A valid multiple-entry U.S. visa (B1/B2, H1B, F1, or Green Card) or Schengen visa unlocks visa-free, Visa on Arrival, or expedited e-Visa access to 35+ destinations—including Mexico, Costa Rica, Panama, Dominican Republic, Serbia, Montenegro, Albania, Bosnia & Herzegovina, Georgia, Cyprus, UAE 14-day VoA and Philippines 14-day visa-free (for Indian citizens), Saudi Arabia VoA/e-Visa, and Türkiye e-Visa.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do diplomatic and official passport holders have different visa-free countries?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Bilateral Visa Waiver Agreements (BVWA) apply strictly by booklet class—for example separating diplomatic-only treaties from dual-class diplomatic and official/service agreements.',
          },
        },
      ],
    });
  }

  if (cfg.view === 'fire-calculator') {
    graph.push({
      '@type': 'HowTo',
      name: 'How to Calculate Your International FIRE Portfolio Target',
      description:
        'Four-step methodology for estimating your required retirement nest egg, inflation resilience, and digital nomad runway across 209 countries.',
      step: FIRE_CALCULATOR_HOWTO_STEPS.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.name,
        text: s.text,
        url: `${fullUrl}#how-fire-calculator-works`,
      })),
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: FIRE_CALCULATOR_FAQS.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  if (cfg.view === 'become-a-mentor') {
    graph.push({
      '@type': 'Service',
      name: 'Founding Thailand Insider – Verified Expat Mentor Program',
      serviceType: 'Expat Relocation Mentorship Platform',
      provider: { '@type': 'Organization', name: 'ReFirely', url: `${PUBLIC_SITE_ORIGIN}/` },
      areaServed: ['Bangkok', 'Phuket', 'Chiang Mai', 'Pattaya', 'Hua Hin', 'Koh Samui', 'Thailand'],
      description: cfg.description,
      offers: {
        '@type': 'Offer',
        price: '1999',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        url: fullUrl,
      },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function renderLandingPage(): RenderResult {
  const cfg = STATIC_PAGE_SEO.landing;
  const topRetirement = TOP_RETIREMENT_IDS.map(id => COUNTRY_BY_ID.get(id)).filter((c): c is Country => Boolean(c));
  const topNomad = TOP_NOMAD_IDS.map(id => COUNTRY_BY_ID.get(id)).filter((c): c is Country => Boolean(c));

  const regions = new Map<string, Country[]>();
  for (const country of UNIQUE_COUNTRIES) {
    const existing = regions.get(country.region) || [];
    existing.push(country);
    regions.set(country.region, existing);
  }

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'ReFirely',
        url: `${PUBLIC_SITE_ORIGIN}/`,
        description: cfg.description,
      },
      {
        '@type': 'Organization',
        name: 'ReFirely',
        url: `${PUBLIC_SITE_ORIGIN}/`,
        logo: `${PUBLIC_SITE_ORIGIN}/assets/aistudio/refirely-icon.png`,
      },
      {
        '@type': 'ItemList',
        name: 'Global Retirement (FIRE) & Digital Nomad Havens Directory | ReFirely',
        description: cfg.description,
        numberOfItems: UNIQUE_COUNTRIES.length,
        itemListElement: UNIQUE_COUNTRIES.map((c, idx) => {
          const np = getCountryNomadProfile(c);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            name: `${c.name} Retirement (FIRE) & Digital Nomad Guide`,
            description: `${c.tagline} Couple budget: ${fmtUsd(c.costOfLiving.monthlyBudgetCoupleUSD)}/mo (${c.visa.retirementVisaName}). Nomad burn: ${fmtUsd(np.monthlyNomadBurnUSD)}/mo, ${np.verifiedInternetMbps} Mbps fiber.`,
            url: `${PUBLIC_SITE_ORIGIN}/country/${encodeURIComponent(c.id)}`,
          };
        }),
      },
    ],
  };

  const html = renderToString(
    <SsrShell>
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Global Relocation, FIRE &amp; Visa Mobility Intelligence
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Retire Early Abroad, Work Remotely &amp; Check Visas Across {UNIQUE_COUNTRIES.length} Countries
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
          Compare monthly cost of living, 4% Safe Withdrawal Rate (FIRE) nest eggs, passive retirement visas,
          digital nomad cash burn, fiber internet speeds, healthcare systems, and diplomatic/official bilateral
          visa waivers across {UNIQUE_COUNTRIES.length} destinations worldwide.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <a href="/explore" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-white">Explore {UNIQUE_COUNTRIES.length} Countries</a>
          <a href="/fire-calculator" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800">Calculate FIRE Nest Egg</a>
          <a href="/visa-check" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800">Check Visa Rules</a>
          <a href="/expats" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800">Connect with Expat Mentors</a>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-slate-900">Top {topRetirement.length} Global Retirement (FIRE) Havens</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Solo / Mo</th>
                <th className="px-4 py-3">Couple / Mo</th>
                <th className="px-4 py-3">4% FIRE (Solo)</th>
                <th className="px-4 py-3">Primary Visa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topRetirement.map(c => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold">
                    <a href={`/country/${encodeURIComponent(c.id)}`} className="text-indigo-700 hover:underline">
                      {c.flag} {c.name}
                    </a>
                  </td>
                  <td className="px-4 py-3">{fmtUsd(c.costOfLiving.monthlyBudgetSingleUSD)}</td>
                  <td className="px-4 py-3">{fmtUsd(c.costOfLiving.monthlyBudgetCoupleUSD)}</td>
                  <td className="px-4 py-3">{fmtFireNestEgg(c.costOfLiving.monthlyBudgetSingleUSD)}</td>
                  <td className="px-4 py-3 text-slate-600">{c.visa.retirementVisaName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-slate-900">Top {topNomad.length} Digital Nomad Countries</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Nomad Burn / Mo</th>
                <th className="px-4 py-3">Fiber Speed</th>
                <th className="px-4 py-3">Remote Work Visa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topNomad.map(c => {
                const np = getCountryNomadProfile(c);
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold">
                      <a href={`/country/${encodeURIComponent(c.id)}`} className="text-indigo-700 hover:underline">
                        {c.flag} {c.name}
                      </a>
                    </td>
                    <td className="px-4 py-3">{fmtUsd(np.monthlyNomadBurnUSD)}</td>
                    <td className="px-4 py-3">{np.verifiedInternetMbps} Mbps</td>
                    <td className="px-4 py-3 text-slate-600">{np.remoteWorkVisaName}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-slate-900">All {UNIQUE_COUNTRIES.length} Country Guides by Region</h2>
        <div className="mt-4 space-y-6">
          {Array.from(regions.entries()).map(([region, countries]) => (
            <div key={region} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-bold text-slate-900">{region} ({countries.length})</h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {countries.map(c => (
                  <li key={c.id}>
                    <a href={`/country/${encodeURIComponent(c.id)}`} className="text-indigo-700 hover:underline">
                      {c.flag} {c.name} ({fmtUsd(c.costOfLiving.monthlyBudgetSingleUSD)}/mo)
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </SsrShell>
  );

  return {
    html,
    head: {
      canonicalUrl: `${PUBLIC_SITE_ORIGIN}/`,
      title: cfg.title,
      description: cfg.description,
      ogImage: cfg.ogImage,
      ogImageType: cfg.ogImageType,
      ogImageWidth: cfg.ogImageWidth,
      ogImageHeight: cfg.ogImageHeight,
      ogImageAlt: cfg.ogImageAlt,
      jsonLd,
    },
  };
}

function renderCountryPage(country: Country): RenderResult {
  const id = country.id.trim();
  const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/country/${encodeURIComponent(id)}`;
  const singleBudget = country.costOfLiving.monthlyBudgetSingleUSD;
  const coupleBudget = country.costOfLiving.monthlyBudgetCoupleUSD;
  const singleFire = fmtFireNestEgg(singleBudget);
  const coupleFire = fmtFireNestEgg(coupleBudget);
  const visaName = country.visa.retirementVisaName;
  const nomad = getCountryNomadProfile(country);
  const healthcare = getCountryHealthcareProfile(country);
  const housing = getCountryHousingProfile(country);
  const finance = getCountryFinanceAndTaxProfile(country);
  const food = getCountryGastronomyProfile(country);
  const emergency = getCountryEmergencyHelpProfile(country);
  const faqs = getFaqsForCountry(country);

  const isThailand = id === 'thailand';
  const { title, description } = getCountrySeoCopy({
    id,
    name: country.name,
    singleBudget: Math.round(singleBudget).toLocaleString('en-US'),
    coupleBudget: Math.round(coupleBudget).toLocaleString('en-US'),
    visaName,
    nomadBurn: Math.round(nomad.monthlyNomadBurnUSD).toLocaleString('en-US'),
    fiberMbps: nomad.verifiedInternetMbps,
  });

  const ogImage = `${PUBLIC_SITE_ORIGIN}/assets/og/countries/${encodeURIComponent(country.id)}.jpg`;

  const lastVerifiedDate = country.lastVerified || '2026-12-22';
  const visibleFaqs = faqs.slice(0, 8);
  const faqEntities: Record<string, unknown>[] = visibleFaqs.map(f => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: f.detailedAnswer || f.shortSummary,
    },
  }));

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ReFirely Home', item: `${PUBLIC_SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Explore 209 Countries', item: `${PUBLIC_SITE_ORIGIN}/explore` },
        { '@type': 'ListItem', position: 3, name: `${country.name} Retirement & Nomad Guide`, item: canonicalUrl },
      ],
    },
    {
      '@type': 'Article',
      headline: `${country.name} Retirement (FIRE) & Digital Nomad Guide`,
      description,
      url: canonicalUrl,
      image: ogImage,
      dateModified: lastVerifiedDate,
      publisher: {
        '@type': 'Organization',
        name: 'ReFirely',
        url: `${PUBLIC_SITE_ORIGIN}/`,
      },
      about: {
        '@type': 'Place',
        name: country.name,
        containedInPlace: { '@type': 'Place', name: country.region },
      },
    },
    {
      '@type': 'WebPage',
      name: `${country.name} Relocation & Cost of Living Guide`,
      url: canonicalUrl,
      dateModified: lastVerifiedDate,
      description,
    },
    {
      '@type': 'Place',
      name: `${country.name} Retirement (FIRE) & Digital Nomad Guide`,
      description: country.overview || country.tagline,
      url: canonicalUrl,
      image: ogImage,
      containedInPlace: { '@type': 'Place', name: country.region },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Monthly Cost of Living (Single Retiree USD)', value: singleBudget, unitText: 'USD/month' },
        { '@type': 'PropertyValue', name: 'Monthly Cost of Living (Retiree Couple USD)', value: coupleBudget, unitText: 'USD/month' },
        { '@type': 'PropertyValue', name: 'Required 4% SWR FIRE Nest Egg (Single USD)', value: Math.round((singleBudget * 12) / 0.04), unitText: 'USD' },
        { '@type': 'PropertyValue', name: 'Required 4% SWR FIRE Nest Egg (Couple USD)', value: Math.round((coupleBudget * 12) / 0.04), unitText: 'USD' },
        { '@type': 'PropertyValue', name: 'Monthly Digital Nomad Cash Burn (USD)', value: nomad.monthlyNomadBurnUSD, unitText: 'USD/month' },
        { '@type': 'PropertyValue', name: 'Estimated Broadband Speed (Mbps)', value: nomad.verifiedInternetMbps, unitText: 'Mbps' },
        { '@type': 'PropertyValue', name: 'Primary Long-Stay / Retirement Visa Pathway', value: visaName },
        { '@type': 'PropertyValue', name: 'Digital Nomad / Remote Work Visa Pathway', value: nomad.remoteWorkVisaName },
        { '@type': 'PropertyValue', name: 'Healthcare Estimate Index (internal methodology)', value: `${country.lifestyle.healthcareScore}/100` },
        { '@type': 'PropertyValue', name: 'Safety Estimate Index (internal methodology)', value: `${country.lifestyle.safetyScore}/100` },
        { '@type': 'PropertyValue', name: 'Drinking Tap Water Safety', value: food.costsAndHygiene.waterSafety },
      ],
    },
    ...(faqEntities.length > 0
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
        ]
      : []),
  ];

  if (isThailand) {
    graph.push({
      '@type': 'Service',
      name: 'Founding Thailand Insider – 30-Minute Relocation Reality Check Call',
      serviceType: 'Expat Relocation Mentorship (India to Thailand Corridor)',
      provider: { '@type': 'Organization', name: 'ReFirely', url: `${PUBLIC_SITE_ORIGIN}/` },
      areaServed: ['Bangkok', 'Phuket', 'Chiang Mai', 'Thailand'],
      description:
        'Book a private 30-minute video consultation with a LinkedIn and residency-verified Indian expat living in Thailand covering DTV/LTR/Non-O visas, condos, hospitals, schools, and FEMA/LRS remittances.',
      offers: {
        '@type': 'Offer',
        price: '1999',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
      },
    });
  }

  const regionalPeers = UNIQUE_COUNTRIES.filter(c => c.region === country.region && c.id !== country.id).slice(0, 8);
  const emergencyNumbers = emergency.helplines.map(h => `${h.service}: ${h.number}`).join(' · ');

  const html = renderToString(
    <SsrShell>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <a href="/" className="hover:text-indigo-600">Home</a>
        <span className="mx-2">/</span>
        <a href="/explore" className="hover:text-indigo-600">Explore {UNIQUE_COUNTRIES.length} Countries</a>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">{country.name}</span>
      </nav>

      {Object.hasOwn(samples,country.id)&&<p className="mt-4"><a className="text-indigo-700 underline" href={'/dossier/'+country.id+'#inside-guide'}>Read six free pages of the {country.name} Master guide</a></p>}
      <article className="mt-4 space-y-8">
        {country.safetyAdvisory && (
          <div role="alert" className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-5 text-amber-950">
            <p className="text-sm font-extrabold uppercase tracking-wide text-amber-900">
              Official Travel Advisory: {country.safetyAdvisory.level}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{country.safetyAdvisory.summary}</p>
            {country.safetyAdvisory.links.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                {country.safetyAdvisory.links.map(link => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-amber-900 underline">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {country.region} · Capital: {country.capital} · {country.currency} ({country.currencySymbol}) · Last verified: {lastVerifiedDate}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {country.flag} Retire Early &amp; Live in {country.name}: Costs, Visas &amp; Guide
          </h1>
          <p className="mt-2 text-lg font-medium text-slate-700">{country.tagline}</p>
          {pilotCountries.includes(id)&&<TopicLinks id={id}/>}
          <p className="mt-4 max-w-4xl text-base leading-relaxed text-slate-600">{country.overview}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <dt className="text-xs uppercase text-slate-500">Solo / Month</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{fmtUsd(singleBudget)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Couple / Month</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{fmtUsd(coupleBudget)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">4% FIRE (Solo)</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{singleFire}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Nomad Burn / Mo</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{fmtUsd(nomad.monthlyNomadBurnUSD)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Fiber Speed</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{nomad.verifiedInternetMbps} Mbps</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-500">Safety / Health</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">
                {country.lifestyle.safetyScore} / {country.lifestyle.healthcareScore}
              </dd>
            </div>
          </dl>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">Cost of Living &amp; Monthly Budget Breakdown</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Expense Category</th>
                  <th className="px-4 py-2.5">Estimated Cost (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr><td className="px-4 py-2.5">Monthly Budget — Single Retiree</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(singleBudget)}/mo ({singleFire} at 4% SWR)</td></tr>
                <tr><td className="px-4 py-2.5">Monthly Budget — Retiree Couple</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(coupleBudget)}/mo ({coupleFire} at 4% SWR)</td></tr>
                <tr><td className="px-4 py-2.5">Digital Nomad All-In Burn (Turnkey + Coworking)</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(nomad.monthlyNomadBurnUSD)}/mo ({fmtUsd(nomad.sixMonthRunwayUSD)} 6-mo runway)</td></tr>
                <tr><td className="px-4 py-2.5">1-Bedroom Apartment (City Center, Long-Term)</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(country.costOfLiving.rent1BedCenterUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">1-Bedroom Apartment (Outside Center)</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(country.costOfLiving.rent1BedOutsideUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">Furnished Short-Term Nomad Stay</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(nomad.furnishedShortTermRentUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">Coworking Membership</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(nomad.coworkingMonthlyUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">Monthly Utilities</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(country.costOfLiving.utilitiesMonthlyUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">Estimated Healthcare Allowance</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(country.costOfLiving.healthcareMonthlyUSD)}/mo</td></tr>
                <tr><td className="px-4 py-2.5">Inexpensive Local Meal</td><td className="px-4 py-2.5 font-semibold">{fmtUsd(country.costOfLiving.mealInexpensiveUSD)}</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">{country.visaSectionTitle || 'Retirement Visa Pathway'}</h2>
            <p className="mt-2 text-base font-semibold text-indigo-700">{visaName}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              <li><strong>Minimum Income:</strong> {country.visa.minimumIncomeUSD > 0 ? `${fmtUsd(country.visa.minimumIncomeUSD)}/month` : 'No fixed minimum / check official rules'}</li>
              <li><strong>Processing Time:</strong> {country.visa.processingMonths === 1 ? 'about 1 month' : `about ${country.visa.processingMonths} months`}</li>
              <li><strong>Pathway to PR:</strong> {country.visa.pathwayToPR}</li>
              <li><strong>Tax Status:</strong> {country.visa.taxStatus}</li>
              <li><strong>Allowed to Work:</strong> {country.visa.allowedToWork ? 'Yes (subject to visa terms)' : 'No (passive/retirement only)'}</li>
            </ul>
            {country.visa.keyRequirements.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-900">Key Requirements</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {country.visa.keyRequirements.map((req, idx) => <li key={idx}>{req}</li>)}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">Digital Nomad &amp; Remote Work Visa</h2>
            <p className="mt-2 text-base font-semibold text-indigo-700">{nomad.remoteWorkVisaName}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              <li><strong>Stay &amp; Renewal:</strong> {nomad.remoteWorkVisaStay}</li>
              <li><strong>Income Requirement:</strong> {nomad.remoteWorkVisaIncomeUSD > 0 ? `${fmtUsd(nomad.remoteWorkVisaIncomeUSD)}/month` : 'Savings or standard remote-friendly stay'}</li>
              <li><strong>Internet Reliability:</strong> {nomad.internetReliability} ({nomad.verifiedInternetMbps} Mbps median)</li>
              <li><strong>Coworking Density:</strong> {nomad.coworkingDensity}</li>
              <li><strong>Top Nomad Hubs:</strong> {nomad.topNomadCities.join(', ')}</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{nomad.remoteWorkVisaDetails}</p>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">Healthcare &amp; Emergency Numbers</h2>
            <p className="mt-2 text-sm text-slate-700">
              <strong>Healthcare Score:</strong> {healthcare.overallScore}/100 · {healthcare.headlineVerdict}
            </p>
            <p className="mt-2 text-sm text-slate-600">{country.lifestyle.healthcareSummary}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              <li><strong>Public System:</strong> {healthcare.routineCare.publicSystemName}</li>
              <li><strong>Private GP Wait:</strong> {healthcare.routineCare.gpWaitTimePrivate}</li>
              <li><strong>Primary Emergency Line:</strong> {healthcare.emergencyServices.emergencyNumberPrimary} — {healthcare.emergencyServices.emergencyNumberNote}</li>
              {emergencyNumbers && <li><strong>Helplines:</strong> {emergencyNumbers}</li>}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">Banking, Taxes &amp; Lifestyle</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              <li><strong>Tax Regime:</strong> {finance.taxRegimeClassification}</li>
              <li><strong>Inbound Remittances:</strong> {finance.inboundRemittanceTaxedVerdict}</li>
              <li><strong>Local Tax ID:</strong> {finance.localTaxIdName}</li>
              <li><strong>Official Language:</strong> {country.language} (English: {country.lifestyle.englishProficiency})</li>
              <li><strong>Climate:</strong> {country.climate.category}, {country.climate.averageTempC}°C avg, {country.climate.annualSunnyDays} sunny days/yr</li>
              <li><strong>Best Months:</strong> {country.climate.bestMonths}</li>
              <li><strong>Walkability / Safety:</strong> {country.lifestyle.walkabilityScore}/100 walkability · {country.lifestyle.safetyScore}/100 safety (internal estimate)</li>
              {country.plugTypes && <li><strong>Power Plug Types:</strong> {country.plugTypes}</li>}
              {country.transportApps && country.transportApps.length > 0 && (
                <li><strong>Ride-Hailing Apps:</strong> {country.transportApps.join(', ')}</li>
              )}
              {country.exchangeRateNote && <li><strong>Exchange Rate Note:</strong> {country.exchangeRateNote}</li>}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">Top Cities &amp; Safe Expat Neighborhoods in {country.name}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {country.topCities.map(city => (
              <div key={city.name} className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold text-slate-900">{city.name}</h3>
                <p className="text-xs font-medium text-indigo-700">{city.vibe} · ~{fmtUsd(city.monthlyCostUSD)}/mo</p>
                <p className="mt-2 text-sm text-slate-600">{city.highlight}</p>
              </div>
            ))}
          </div>
          {housing.safeExpatNeighborhoods.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-2">Neighborhood</th>
                    <th className="px-4 py-2">City</th>
                    <th className="px-4 py-2">1-Bed Rent</th>
                    <th className="px-4 py-2">Safety</th>
                    <th className="px-4 py-2">Best For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {housing.safeExpatNeighborhoods.slice(0, 6).map(n => (
                    <tr key={`${n.city}-${n.name}`}>
                      <td className="px-4 py-2 font-semibold">{n.name}</td>
                      <td className="px-4 py-2">{n.city}</td>
                      <td className="px-4 py-2">{fmtUsd(n.avgRent1BedUSD)}/mo</td>
                      <td className="px-4 py-2">{n.safetyRating}/100</td>
                      <td className="px-4 py-2 text-slate-600">{n.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">Food, Dining &amp; Tap Water Safety</h2>
          <p className="mt-2 text-sm text-slate-700">
            <strong>Cuisine:</strong> {food.cuisineHeadline} · <strong>Tap Water:</strong> {food.costsAndHygiene.waterSafety} ·{' '}
            <strong>Vegetarian Ease:</strong> {food.dietaryRestrictions.vegetarianRating} ·{' '}
            <strong>Casual Meal:</strong> {fmtUsd(food.costsAndHygiene.casualRestaurantMealUSD)}
          </p>
          {food.nationalDishes.length > 0 && (
            <ul className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
              {food.nationalDishes.slice(0, 6).map(dish => (
                <li key={dish.name} className="rounded-lg bg-slate-50 px-3 py-2">
                  <strong className="text-slate-900">{dish.name}</strong> ({dish.localName})
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6">
            <h2 className="text-xl font-bold text-slate-900">Key Advantages</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {country.pros.map((pro, i) => <li key={i}>{pro}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
            <h2 className="text-xl font-bold text-slate-900">Trade-Offs &amp; Risks</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {country.cons.map((con, i) => <li key={i}>{con}</li>)}
            </ul>
          </div>
        </section>

        {isThailand && (
          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6">
            <h2 className="text-xl font-bold text-slate-900">Founding Thailand Insider Mentors</h2>
            <p className="mt-2 text-sm text-slate-700">
              Connect with verified Indian expats living in Bangkok, Phuket, and Chiang Mai for a 30-minute
              relocation reality check call covering DTV, LTR, and Non-O visas, condos, hospitals, and FEMA/LRS remittances.
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
              <a href="/expats" className="text-indigo-700 hover:underline">Browse Expat Mentors →</a>
              <a href="/become-a-mentor" className="text-indigo-700 hover:underline">Apply as a Founding Insider →</a>
            </div>
          </section>
        )}

        {country.localLaws && country.localLaws.length > 0 && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6">
            <h2 className="text-xl font-bold text-slate-900">Important Local Laws &amp; Customs Rules</h2>
            <ul className="mt-3 space-y-3 text-sm text-slate-700">
              {country.localLaws.map(law => (
                <li key={law.title}>
                  <strong className="text-slate-900">{law.title}:</strong> {law.summary}{' '}
                  {law.sourceUrl && (
                    <a href={law.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">
                      Official source
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {visibleFaqs.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-bold text-slate-900">Frequently Asked Questions About {country.name}</h2>
            <div className="mt-4 space-y-4">
              {visibleFaqs.map(faq => (
                <div key={faq.id} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                  <h3 className="text-base font-semibold text-slate-900">{faq.question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{faq.detailedAnswer || faq.shortSummary}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Verification, Official Sources &amp; Disclaimer</h2>
            <span className="font-semibold text-slate-800">Last verified: {lastVerifiedDate}</span>
          </div>
          {country.sources && country.sources.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {country.sources.map(src => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-indigo-700 hover:underline">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-slate-600">
              Official government source list pending individual review — verify visa, tax, and entry rules with the relevant embassy or immigration authority.
            </p>
          )}
          <p className="mt-3 text-xs text-slate-600">
            General information, not legal, tax or medical advice. Safety, healthcare, and walkability scores are internal ReFirely reference estimates and are not official government rankings.
          </p>
        </section>

        {regionalPeers.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">More Destinations in {country.region}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {regionalPeers.map(peer => (
                <li key={peer.id}>
                  <a href={`/country/${encodeURIComponent(peer.id)}`} className="text-indigo-700 hover:underline">
                    {peer.flag} {peer.name} ({fmtUsd(peer.costOfLiving.monthlyBudgetSingleUSD)}/mo)
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </SsrShell>
  );

  return {
    html,
    head: {
      canonicalUrl,
      title,
      description,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageAlt: isThailand
        ? 'Thailand Retirement (FIRE), DTV/LTR Visas & Verified Founding Thailand Insiders – ReFirely'
        : `${country.name} Retirement (FIRE) & Digital Nomad Guide – ReFirely`,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    },
  };
}

function renderStaticViewPage(viewKey: StaticPageSeoConfig['view']): RenderResult {
  const cfg = STATIC_PAGE_SEO[viewKey];
  const isPrivateView = viewKey === 'dashboard' || viewKey === 'messages';
  const isComplianceView = COMPLIANCE_PAGE_IDS.includes(viewKey as CompliancePageId);
  const canonicalUrl = `${PUBLIC_SITE_ORIGIN}${cfg.path}`;

  const html = renderToString(
    viewKey === 'pricing' ? <SsrShell><PricingPage /></SsrShell> : isComplianceView ? (
      <CompliancePage pageId={viewKey as CompliancePageId} />
    ) : (
    <SsrShell>
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{cfg.schemaName}</h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">{cfg.description}</p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <a href="/explore" className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Explore {UNIQUE_COUNTRIES.length} Countries</a>
          <a href="/fire-calculator" className="rounded-lg border border-slate-300 px-4 py-2 text-slate-800">FIRE Calculator</a>
          <a href="/visa-check" className="rounded-lg border border-slate-300 px-4 py-2 text-slate-800">Visa Checker</a>
        </div>
      </section>

      {viewKey === 'explore' && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">Complete Directory of {UNIQUE_COUNTRIES.length} Countries</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Country</th>
                  <th className="px-3 py-2">Region</th>
                  <th className="px-3 py-2">Solo / Mo</th>
                  <th className="px-3 py-2">Couple / Mo</th>
                  <th className="px-3 py-2">Retirement Visa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {UNIQUE_COUNTRIES.map(c => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 font-semibold">
                      <a href={`/country/${encodeURIComponent(c.id)}`} className="text-indigo-700 hover:underline">
                        {c.flag} {c.name}
                      </a>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{c.region}</td>
                    <td className="px-3 py-2">{fmtUsd(c.costOfLiving.monthlyBudgetSingleUSD)}</td>
                    <td className="px-3 py-2">{fmtUsd(c.costOfLiving.monthlyBudgetCoupleUSD)}</td>
                    <td className="px-3 py-2 text-slate-600">{c.visa.retirementVisaName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {viewKey === 'dossiers' && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Country Relocation &amp; FIRE PDF Dossiers ({UNIQUE_COUNTRIES.length} Editions)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Free 6-page previews and 1-page indexes are available immediately for every destination. Signed-in members currently unlock full PDF editions free. Paid checkout is coming soon. <a href="/pricing">Compare memberships</a>. See the <a href="/delivery-policy">digital delivery</a> and <a href="/refund-policy">refund policies</a>.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Country Edition</th>
                  <th className="px-3 py-2">Continent</th>
                  <th className="px-3 py-2">Primary Visa</th>
                  <th className="px-3 py-2">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {UNIQUE_COUNTRIES.map(c => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 font-semibold">
                      <a href={`/dossier/${encodeURIComponent(c.id)}`} className="text-indigo-700 hover:underline">
                        {c.flag} {c.name} Dossier
                      </a>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{getCountryContinentLabel(c)}</td>
                    <td className="px-3 py-2 text-slate-600">{c.visa.retirementVisaName}</td>
                    <td className="px-3 py-2 text-emerald-700 font-medium">Free Member Edition</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {viewKey === 'visa-check' && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-900">Featured Bilateral Visa Corridors</h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_VISA_CORRIDORS.map(corridor => (
              <li key={corridor.slug}>
                <a href={`/visa-check/${encodeURIComponent(corridor.slug)}`} className="text-indigo-700 hover:underline">
                  {corridor.originCode} → {corridor.destinationCode} ({corridor.slug})
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {viewKey === 'fire-calculator' && (
        <div className="mt-8">
          <FireCalculatorGuideSection countries={UNIQUE_COUNTRIES} compactHeader />
        </div>
      )}
    </SsrShell>
    )
  );

  return {
    html,
    head: {
      canonicalUrl,
      title: cfg.title,
      description: cfg.description,
      ogImage: cfg.ogImage,
      ogImageType: cfg.ogImageType,
      ogImageWidth: cfg.ogImageWidth,
      ogImageHeight: cfg.ogImageHeight,
      ogImageAlt: cfg.ogImageAlt,
      robots: isPrivateView ? 'noindex, follow' : undefined,
      jsonLd: buildStaticViewJsonLd(cfg),
    },
  };
}

function renderVisaCorridorPage(slug: string): RenderResult | null {
  const corridor = FEATURED_VISA_CORRIDORS.find(c => c.slug === slug);
  if (!corridor) return null;

  const originPassports = getPassportTypesForCountry(corridor.originCode);
  const passportObj =
    (corridor.passportTypeId && originPassports.find(p => p.id === corridor.passportTypeId)) ||
    originPassports[0];
  const heldVisas = corridor.heldVisas || [];

  const verdict = evaluateVisaRequirement({
    originCode: corridor.originCode,
    destinationCode: corridor.destinationCode,
    passportTypeId: passportObj.id,
    purpose: 'tourism',
    heldVisas,
  });

  const accessMatrix = computeGlobalAccessMatrix(corridor.originCode, passportObj.id, heldVisas, 'tourism');
  const accessibleCount = accessMatrix.filter(item => item.status !== 'visa_required').length;
  const visaFreeCount = accessMatrix.filter(
    item =>
      item.status === 'freedom_of_movement' ||
      item.status === 'visa_free' ||
      item.status === 'visa_free_conditional'
  ).length;

  const heldLabels = heldVisas
    .map(id => HELD_VISA_OPTIONS.find(v => v.id === id)?.shortLabel)
    .filter((v): v is string => Boolean(v));
  const visaSuffix = heldLabels.length > 0 ? ` with ${heldLabels.join(' & ')}` : '';
  const isOrdinary = passportObj.category === 'ordinary';
  const passportSuffix = isOrdinary ? '' : ` (${passportObj.label})`;
  const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/visa-check/${corridor.slug}`;

  const title = `${verdict.origin.name}${passportSuffix} to ${verdict.destination.name} Visa${visaSuffix} | ReFirely`;
  const description = `${verdict.headline}. ${verdict.origin.name}${passportSuffix}${visaSuffix} access: ${accessibleCount} countries (${visaFreeCount} visa-free). Official ${verdict.destination.name} portal & rules.`;
  const ogImage = isOrdinary
    ? `${PUBLIC_SITE_ORIGIN}/assets/og/visa-check.jpg`
    : `${PUBLIC_SITE_ORIGIN}/assets/og/visa-passports.jpg`;

  const destinationCountry = UNIQUE_COUNTRIES.find(
    c => c.code.toUpperCase() === verdict.destination.code.toUpperCase() || c.name.toLowerCase() === verdict.destination.name.toLowerCase()
  );

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ReFirely Home', item: `${PUBLIC_SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Global Visa Check', item: `${PUBLIC_SITE_ORIGIN}/visa-check` },
          { '@type': 'ListItem', position: 3, name: `${verdict.origin.name} to ${verdict.destination.name} Visa Rules`, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `Do ${verdict.origin.name} (${passportObj.label}) holders need a visa for ${verdict.destination.name}${visaSuffix}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${verdict.headline}. ${verdict.verdictSummary} Holders of this profile have streamlined access to ${accessibleCount} destinations worldwide (${visaFreeCount} visa-free).`,
            },
          },
        ],
      },
    ],
  };

  const html = renderToString(
    <SsrShell>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <a href="/" className="hover:text-indigo-600">Home</a>
        <span className="mx-2">/</span>
        <a href="/visa-check" className="hover:text-indigo-600">Global Visa Check</a>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">{verdict.origin.name} to {verdict.destination.name}</span>
      </nav>
      <article className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {verdict.origin.name}{passportSuffix} to {verdict.destination.name} Visa Rules{visaSuffix}
        </h1>
        <p className="mt-3 text-xl font-bold text-indigo-700">{verdict.headline}</p>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">{verdict.verdictSummary}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-slate-500">Passport Booklet</dt>
            <dd className="mt-1 font-bold text-slate-900">{passportObj.label}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Accessible Countries</dt>
            <dd className="mt-1 font-bold text-slate-900">{accessibleCount}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Visa-Free Count</dt>
            <dd className="mt-1 font-bold text-slate-900">{visaFreeCount}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <a href="/visa-check" className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Open Interactive Visa Checker</a>
          {destinationCountry && (
            <a href={`/country/${encodeURIComponent(destinationCountry.id)}`} className="rounded-lg border border-slate-300 px-4 py-2 text-slate-800">
              View {destinationCountry.name} Relocation Guide
            </a>
          )}
        </div>
      </article>
    </SsrShell>
  );

  return {
    html,
    head: {
      canonicalUrl,
      title,
      description,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageAlt: `${verdict.origin.name} to ${verdict.destination.name} Visa Check (${passportObj.label}) – ReFirely`,
      jsonLd,
    },
  };
}

function renderExpatProfilePage(slugOrId: string): RenderResult | null {
  const lower = slugOrId.trim().toLowerCase();
  const member = DEFAULT_ACCOUNTS.find(
    acc =>
      acc &&
      acc.id !== 'guest' &&
      ((acc.username && acc.username.trim().toLowerCase() === lower) || acc.id.trim().toLowerCase() === lower)
  );
  if (!member) return null;

  const profile = member.profile;
  const canonicalHandle = (member.username || member.id).trim().toLowerCase();
  const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/expat/${encodeURIComponent(canonicalHandle)}`;
  const ogImage = `${PUBLIC_SITE_ORIGIN}/assets/og/profiles/${encodeURIComponent(canonicalHandle)}.jpg`;
  const insider = profile.thailandInsiderProfile;
  const isApprovedInsider = Boolean(
    insider && (insider.verificationStatus === 'approved' || profile.isVerifiedMentor)
  );
  const residence =
    isApprovedInsider && insider
      ? `${insider.thailandNeighborhood}, ${insider.thailandCity}, Thailand`
      : profile.residingCountry || profile.originCountry || 'Global Haven';
  const targetHaven = profile.targetCountry || residence;
  const roleLabel = isApprovedInsider
    ? 'Founding Thailand Insider & Expat Mentor'
    : profile.communityRole === 'agency'
      ? 'Verified Service Agency'
      : profile.communityRole === 'mentor'
        ? 'Expat Mentor & Local Scout'
        : 'FIRE Explorer';
  const displayName = isApprovedInsider && insider?.displayName ? insider.displayName : profile.name;
  const visitedCount = profile.travelHistory?.length || 0;
  const langCount = profile.languagesKnown?.length || 0;
  const safeBioSnippet = sanitizePublicBio(
    (isApprovedInsider && insider?.shortBio) || profile.bio || profile.aboutMe
  );
  const bioSuffix = safeBioSnippet
    ? ` “${safeBioSnippet.slice(0, 95)}${safeBioSnippet.length > 95 ? '...' : ''}”`
    : '';

  const title =
    isApprovedInsider && insider
      ? `${displayName} – Founding Thailand Insider (${insider.thailandCity}) | ReFirely`
      : `${displayName} – ${roleLabel} (${residence}) | ReFirely`;
  const description =
    isApprovedInsider && insider
      ? `Connect with ${displayName}, a verified Founding Thailand Insider in ${insider.thailandNeighborhood}, ${insider.thailandCity} (from ${insider.originCityIndia}, ${insider.visaType}). Book a 30-min Thailand relocation reality check call on ReFirely.`
      : `Connect with ${displayName} (${roleLabel}) in ${residence} on ReFirely: ${visitedCount} countries visited, ${langCount} languages spoken. Target haven: ${targetHaven}.${bioSuffix}`;

  const knownLanguages =
    isApprovedInsider && insider?.languagesSpoken?.length
      ? Array.from(new Set([...(profile.languagesKnown || []).map(l => l.language), ...insider.languagesSpoken]))
      : (profile.languagesKnown || []).map(l => l.language);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonicalUrl,
    name: title,
    description,
    mainEntity: {
      '@type': 'Person',
      name: displayName,
      identifier: canonicalHandle,
      jobTitle: roleLabel,
      description: safeBioSnippet || description,
      image: ogImage,
      homeLocation: { '@type': 'Place', name: residence },
      knowsLanguage: knownLanguages,
    },
  };

  const html = renderToString(
    <SsrShell>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <a href="/" className="hover:text-indigo-600">Home</a>
        <span className="mx-2">/</span>
        <a href="/expats" className="hover:text-indigo-600">Expat Mentors &amp; Community</a>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">{displayName}</span>
      </nav>
      <article className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{roleLabel}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{displayName}</h1>
        <p className="mt-1 text-base text-slate-600">Based in {residence} · Target haven: {targetHaven}</p>
        {safeBioSnippet && <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-700">{safeBioSnippet}</p>}
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-slate-500">Countries Visited</dt>
            <dd className="mt-1 font-bold text-slate-900">{visitedCount}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Languages</dt>
            <dd className="mt-1 font-bold text-slate-900">{knownLanguages.join(', ') || 'English'}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Community</dt>
            <dd className="mt-1 font-bold text-slate-900">
              <a href="/expats" className="text-indigo-700 hover:underline">View Directory</a>
            </dd>
          </div>
        </dl>
      </article>
    </SsrShell>
  );

  return {
    html,
    head: {
      canonicalUrl,
      title,
      description,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageAlt: `${displayName} – ${roleLabel} (${residence}) on ReFirely`,
      jsonLd,
    },
  };
}

export function render(url: string): RenderResult {
  const cleanPath = (url.split('?')[0].split('#')[0] || '/').replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    return renderLandingPage();
  }

  const dossier = cleanPath.match(/^\/dossier\/([^/]+)$/i);
  if (dossier) {
    const country = COUNTRY_BY_ID.get(decodeURIComponent(dossier[1]).toLowerCase());
    if (country) {
      const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/dossier/${encodeURIComponent(country.id)}`;
      const {title,description,image,jsonLd,live}=guideSearch(country.id,country.name,PUBLIC_SITE_ORIGIN);
      return {
        html: renderToString(
          <SsrShell>
            <article className="space-y-4 rounded-2xl bg-white p-6">
              <h1 className="text-3xl font-black">{country.name} Retirement &amp; Relocation Dossier</h1>
              <p>{country.tagline}</p>
              <p>{description}</p>
              {live && samples[country.id as keyof typeof samples] ? <p>Preview six pages and download the chapter index for free. The {samples[country.id as keyof typeof samples].pages}-page {country.name} Master PDF covers retirement and remote work.{samples[country.id as keyof typeof samples].worksheets?' Includes five fillable worksheets.':''}</p> : <p>Explore the country guide for local information and compare your shortlist.</p>}
              <a href="/dossiers">Browse dossiers</a> · <a href={'/country/'+encodeURIComponent(country.id)}>{country.name} country guide</a> · <a href="/pricing">Compare membership plans</a>
            </article>
          </SsrShell>
        ),
        head: {
          title, description, canonicalUrl,
          ogImage: image, ogImageAlt: country.name + " relocation guide | ReFIREly",
          jsonLd,
        },
      };
    }
  }

  // Country routes: /country/<id>
  const topic=matchTopic(cleanPath)
  if(topic){
    const country=COUNTRY_BY_ID.get(topic.id)
    if(country){
      const meta=topicMeta(topic.id,country.name,topic.key)
      const html=renderToString(<SsrShell>
        <a href={'/country/'+topic.id}>{country.name} overview</a>
        <h1 className="text-3xl font-bold">{meta.heading}</h1>
        <TopicLinks id={topic.id} active={topic.key}/>
        <CountryTopic country={country} topic={topic.key}/>
        <a href={'/dossier/'+topic.id}>Explore the {country.name} Master dossier</a>
      </SsrShell>)
      return {html,head:{...meta,ogImage:PUBLIC_SITE_ORIGIN+'/assets/og/countries/'+topic.id+'.jpg',ogImageWidth:'1200',ogImageHeight:'630',ogImageType:'image/jpeg',ogImageAlt:meta.heading}}
    }
  }
  const countryMatch = cleanPath.match(/^\/country\/([^/]+)$/i);
  if (countryMatch) {
    const id = decodeURIComponent(countryMatch[1]).trim().toLowerCase();
    const country = COUNTRY_BY_ID.get(id);
    if (country) {
      return renderCountryPage(country);
    }
  }

  // Visa Check corridor routes: /visa-check/<slug>
  const visaMatch = cleanPath.match(/^\/visa-check\/([^/]+)$/i);
  if (visaMatch) {
    const rendered = renderVisaCorridorPage(decodeURIComponent(visaMatch[1]));
    if (rendered) return rendered;
  }

  // Public member profiles: /expat/<handle>
  const expatMatch = cleanPath.match(/^\/expat\/([^/]+)$/i);
  if (expatMatch) {
    const rendered = renderExpatProfilePage(decodeURIComponent(expatMatch[1]));
    if (rendered) return rendered;
  }

  // Alias routes
  if (cleanPath === '/community') return renderStaticViewPage('community');
  if (cleanPath === '/fire') return renderStaticViewPage('fire-calculator');
  if (cleanPath === '/quiz') return renderStaticViewPage('iq-quiz');

  // Static feature pages
  for (const viewKey of STATIC_VIEWS) {
    const cfg = STATIC_PAGE_SEO[viewKey];
    if (cleanPath === cfg.path) {
      return renderStaticViewPage(viewKey);
    }
  }

  return renderLandingPage();
}

export function getPrerenderRoutes(): PrerenderRouteEntry[] {
  const routes: PrerenderRouteEntry[] = [
    { urlPath: '/', outputRelativeDir: '', writeFlatHtml: false },
  ];

  for (const viewKey of STATIC_VIEWS) {
    const cfg = STATIC_PAGE_SEO[viewKey];
    const cleanDir = cfg.path.replace(/^\/+/, '');
    routes.push({ urlPath: cfg.path, outputRelativeDir: cleanDir, writeFlatHtml: true });

    if (viewKey === 'community') {
      routes.push({ urlPath: '/community', outputRelativeDir: 'community', writeFlatHtml: true });
    }
    if (viewKey === 'fire-calculator') {
      routes.push({ urlPath: '/fire', outputRelativeDir: 'fire', writeFlatHtml: true });
    }
    if (viewKey === 'iq-quiz') {
      routes.push({ urlPath: '/quiz', outputRelativeDir: 'quiz', writeFlatHtml: true });
    }
  }

  for (const corridor of FEATURED_VISA_CORRIDORS) {
    routes.push({
      urlPath: `/visa-check/${corridor.slug}`,
      outputRelativeDir: `visa-check/${corridor.slug}`,
      writeFlatHtml: true,
    });
  }

  for (const country of UNIQUE_COUNTRIES) {
    if(pilotCountries.includes(country.id))for(const k of keys){
      const urlPath=topicPath(country.id,k)
      routes.push({urlPath,outputRelativeDir:urlPath.slice(1),writeFlatHtml:true})
    }
    routes.push({
      urlPath: `/dossier/${country.id}`,
      outputRelativeDir: `dossier/${country.id}`,
      writeFlatHtml: true,
    });
    routes.push({
      urlPath: `/country/${country.id}`,
      outputRelativeDir: `country/${country.id}`,
      writeFlatHtml: true,
    });
  }

  const publicMembers = DEFAULT_ACCOUNTS.filter(acc => acc && acc.id !== 'guest');
  for (const member of publicMembers) {
    const canonicalHandle = (member.username || member.id).trim().toLowerCase();
    if (!canonicalHandle) continue;
    routes.push({
      urlPath: `/expat/${canonicalHandle}`,
      outputRelativeDir: `expat/${canonicalHandle}`,
      writeFlatHtml: true,
    });
    const idSlug = member.id.trim().toLowerCase();
    if (idSlug && idSlug !== canonicalHandle) {
      routes.push({
        urlPath: `/expat/${idSlug}`,
        outputRelativeDir: `expat/${idSlug}`,
        writeFlatHtml: true,
      });
    }
  }

  return routes;
}

export function generateSitemapXml(todayDate: string): string {
  const entries = [
    { loc: `${PUBLIC_SITE_ORIGIN}/`, lastmod: todayDate, changefreq: 'weekly', priority: '1.0' },
    { loc: `${PUBLIC_SITE_ORIGIN}/visa-check`, lastmod: todayDate, changefreq: 'weekly', priority: '0.95' },
    { loc: `${PUBLIC_SITE_ORIGIN}/fire-calculator`, lastmod: todayDate, changefreq: 'weekly', priority: '0.95' },
    { loc: `${PUBLIC_SITE_ORIGIN}/explore`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/dossiers`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/pricing`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/compare`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/scout`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/expats`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/become-a-mentor`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/digital-passport`, lastmod: todayDate, changefreq: 'weekly', priority: '0.85' },
    { loc: `${PUBLIC_SITE_ORIGIN}/iq-quiz`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${PUBLIC_SITE_ORIGIN}/meetups`, lastmod: todayDate, changefreq: 'weekly', priority: '0.85' },
    { loc: `${PUBLIC_SITE_ORIGIN}/about`, lastmod: todayDate, changefreq: 'monthly', priority: '0.7' },
    { loc: `${PUBLIC_SITE_ORIGIN}/contact`, lastmod: todayDate, changefreq: 'monthly', priority: '0.75' },
    { loc: `${PUBLIC_SITE_ORIGIN}/methodology`, lastmod: todayDate, changefreq: 'monthly', priority: '0.7' },
    { loc: `${PUBLIC_SITE_ORIGIN}/terms`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${PUBLIC_SITE_ORIGIN}/privacy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${PUBLIC_SITE_ORIGIN}/refund-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${PUBLIC_SITE_ORIGIN}/delivery-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${PUBLIC_SITE_ORIGIN}/disclaimer`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${PUBLIC_SITE_ORIGIN}/cookie-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.5' },
  ];

  for (const corridor of FEATURED_VISA_CORRIDORS) {
    entries.push({
      loc: `${PUBLIC_SITE_ORIGIN}/visa-check/${encodeURIComponent(corridor.slug)}`,
      lastmod: todayDate,
      changefreq: 'weekly',
      priority: corridor.priority,
    });
  }

  for (const country of UNIQUE_COUNTRIES) {
    const isThailand = country.id === 'thailand';
    const isFlagship = FLAGSHIP_HAVEN_IDS.has(country.id);
    const verifiedLastMod =
      country.lastVerified && /^\d{4}-\d{2}-\d{2}$/.test(country.lastVerified)
        ? country.lastVerified
        : todayDate;
    if(pilotCountries.includes(country.id))for(const k of keys){
      entries.push({loc:PUBLIC_SITE_ORIGIN+topicPath(country.id,k),lastmod:verifiedLastMod,changefreq:'monthly',priority:'0.7'})
    }
    entries.push({
      loc: `${PUBLIC_SITE_ORIGIN}/dossier/${encodeURIComponent(country.id)}`,
      lastmod: verifiedLastMod,
      changefreq: 'monthly',
      priority: '0.7',
    });
    entries.push({
      loc: `${PUBLIC_SITE_ORIGIN}/country/${encodeURIComponent(country.id)}`,
      lastmod: verifiedLastMod,
      changefreq: isThailand || isFlagship ? 'weekly' : 'monthly',
      priority: isThailand ? '0.95' : isFlagship ? '0.9' : '0.8',
    });
  }

  const publicMembers = DEFAULT_ACCOUNTS.filter(isPublicMemberAccount);
  for (const member of publicMembers) {
    const slug = (member.username || member.id).trim().toLowerCase();
    if (!slug) continue;
    entries.push({
      loc: `${PUBLIC_SITE_ORIGIN}/expat/${encodeURIComponent(slug)}`,
      lastmod: todayDate,
      changefreq: 'weekly',
      priority: '0.85',
    });
  }

  // Do not advertise a new modification date on every build.
  const urlBlocks = [...new Set(entries.map(entry => entry.loc))]
    .map(loc => `  <url><loc>${escapeXml(loc)}</loc></url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlocks}
</urlset>
`;
}
