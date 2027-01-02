import countryTopics from '../data/countryTopics.json';
import {articlePath} from '../launch50/Insights';
import {guideSearch} from '../data/guideSearch';
import { Country, Persona } from '../types';
import { AppView } from '../context/AppContext';
let schemaRevision = 0;
import { getCountryNomadProfile } from '../data/countryNomadProfiles';
import {
  PUBLIC_SITE_ORIGIN,
  STATIC_PAGE_SEO,
  findMatchingFeaturedVisaSlug,
  getCountrySeoCopy,
} from '../data/seoRoutes';
import { DEFAULT_ACCOUNTS } from '../data/userAccounts';
import { sanitizePublicBio } from './privacySanitizer';
import {
  FIRE_CALCULATOR_FAQS,
  FIRE_CALCULATOR_HOWTO_STEPS,
} from '../data/fireCalculatorSeoContent';

const PRERENDERED_PROFILE_CANONICAL_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const acc of DEFAULT_ACCOUNTS) {
    if (!acc || acc.id === 'guest') continue;
    const canonicalSlug = (acc.username || acc.id).trim().toLowerCase();
    if (!canonicalSlug) continue;
    if (acc.username) {
      map[acc.username.trim().toLowerCase()] = canonicalSlug;
    }
    if (acc.id) {
      map[acc.id.trim().toLowerCase()] = canonicalSlug;
    }
  }
  return map;
})();

export function resolvePrerenderedProfileSlug(slugOrId?: string | null): string | undefined {
  if (!slugOrId) return undefined;
  const normalized = slugOrId.trim().toLowerCase();
  if (!normalized) return undefined;
  return PRERENDERED_PROFILE_CANONICAL_MAP[normalized];
}

const DEFAULT_TITLE = STATIC_PAGE_SEO.landing.title;
const DEFAULT_DESCRIPTION = STATIC_PAGE_SEO.landing.description;
const DEFAULT_KEYWORDS = STATIC_PAGE_SEO.landing.keywords;

const VALID_VIEWS: AppView[] = [
  'landing',
  'explore',
  'pricing',
  'dossiers',
  'country-detail',
  'dossier-pdf',
  'compare',
  'fire-calculator',
  'scout',
  'visa-check',
  'digital-passport',
  'community',
  'public-profile',
  'meetups',
  'messages',
  'dashboard',
  'become-a-mentor',
  'iq-quiz',
  'terms',
  'privacy',
  'refund-policy',
  'delivery-policy',
  'about',
  'contact',
  'disclaimer',
  'cookie-policy',
  'methodology',
  'admin',
];

/**
 * Returns the clean crawlable path href for a specific country dossier (`/country/<id>`).
 * Backed by build-time pre-rendered static HTML (`dist/country/<id>/index.html`) so
 * WhatsApp, LinkedIn, X/Twitter, Facebook, and Googlebot receive country-specific metadata.
 */
export function getCountryUrl(countryId: string): string {
  return `/country/${encodeURIComponent(countryId)}`;
}

/**
 * Returns the clean shareable path href for a country's dedicated PDF dossier edition page (`/dossier/<id>`).
 */
export function getDossierPdfUrl(countryId: string): string {
  return `/dossier/${encodeURIComponent(countryId)}`;
}

export { PUBLIC_SITE_ORIGIN };

/**
 * Returns the full absolute shareable URL for a specific country dossier
 * anchored to the production domain https://refirely.com.
 */
export function getFullCountryUrl(countryId: string): string {
  return `${PUBLIC_SITE_ORIGIN}/country/${encodeURIComponent(countryId)}`;
}

/**
 * Returns the canonical shareable relative URL for a public expat profile.
 * Pre-rendered public profiles resolve to clean `/expat/<username>` static HTML routes for instant
 * WhatsApp/Instagram previews, while newly created dynamic member profiles resolve to `/?profile=<handle>`.
 */
export function getPublicProfileUrl(profileSlug: string): string {
  const canonicalSlug = resolvePrerenderedProfileSlug(profileSlug);
  if (canonicalSlug) {
    return `/expat/${encodeURIComponent(canonicalSlug)}`;
  }
  return `/?profile=${encodeURIComponent(profileSlug)}`;
}

/**
 * Returns the full absolute shareable URL for a public expat profile on refirely.com.
 */
export function getFullPublicProfileUrl(profileSlug: string): string {
  const canonicalSlug = resolvePrerenderedProfileSlug(profileSlug);
  if (canonicalSlug) {
    return `${PUBLIC_SITE_ORIGIN}/expat/${encodeURIComponent(canonicalSlug)}`;
  }
  return `${PUBLIC_SITE_ORIGIN}/?profile=${encodeURIComponent(profileSlug)}`;
}

/**
 * Returns the clean crawlable path href for an application view (`/visa-check`, `/scout`, etc.)
 * backed by build-time pre-rendered static HTML for social link previews.
 */
export function getViewUrl(view: AppView, countryId?: string, profileSlug?: string): string {
  if (view === 'public-profile' && profileSlug) {
    return getPublicProfileUrl(profileSlug);
  }
  if (view === 'public-profile') {
    return '/expats';
  }
  if (view === 'country-detail' && countryId) {
    return getCountryUrl(countryId);
  }
  if (view === 'dossier-pdf' && countryId) {
    return getDossierPdfUrl(countryId);
  }
  if (view === 'landing') {
    return '/';
  }
  if (view === 'community') {
    return '/expats';
  }
  if (view === 'admin') {
    return '/?view=admin';
  }
  return `/${encodeURIComponent(view)}`;
}

/**
 * Parses the current browser URL (supporting `/?profile=<handle>`, `/expat/<handle>`,
 * `/?country=portugal`, `/country/portugal`, and clean view paths) into target AppView and params.
 */
export function parseUrlToRoute(countries: Country[]): {
  view: AppView;
  countryId?: string;
  profileSlug?: string;
} {
  if (typeof window === 'undefined') {
    return { view: 'landing' };
  }

  if(articlePath&&window.location.pathname===articlePath)return {view:'guide-article'};
  const params = new URLSearchParams(window.location.search);
  const profileParam = params.get('profile')?.trim();
  const countryParam = params.get('country')?.trim().toLowerCase();
  const rawViewParam = params.get('view')?.trim().toLowerCase();
  const viewParam = (
    rawViewParam === 'expats'
      ? 'community'
      : rawViewParam === 'fire'
      ? 'fire-calculator'
      : rawViewParam === 'quiz' || rawViewParam === 'freedom-iq'
      ? 'iq-quiz'
      : rawViewParam
  ) as AppView | undefined;

  const findMatchingCountry = (slugOrId: string): Country | undefined => {
    const clean = decodeURIComponent(slugOrId).trim().toLowerCase();
    return countries.find(
      c =>
        c.id.toLowerCase() === clean ||
        c.name.toLowerCase() === clean ||
        c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === clean
    );
  };

  // 0a. Check ?profile=<handle-or-id> for shareable public expat profiles
  if (profileParam) {
    return { view: 'public-profile', profileSlug: profileParam };
  }

  // 0b. Check ?p=<slug>, ?sharedPassport=<token> or ?passportShare=<token>
  if (params.has('p') || params.has('sharedPassport') || params.has('passportShare')) {
    return { view: 'digital-passport' };
  }

  // 1. Check ?country=<id>
  if (countryParam) {
    const matched = findMatchingCountry(countryParam);
    if (matched) {
      return { view: 'country-detail', countryId: matched.id };
    }
  }

  // 2. Check clean path /expat/<handle>, /profile/<handle>, /country/<id>, /countries/<id>, /haven/<id>, or /visa-check/<slug>
  const rawPathSegments = window.location.pathname
    .split('/')
    .map(s => s.trim())
    .filter(Boolean);
  const pathSegments = rawPathSegments.map(s => s.toLowerCase());

  if (
    rawPathSegments.length >= 2 &&
    (pathSegments[0] === 'expat' || pathSegments[0] === 'expats' || pathSegments[0] === 'profile')
  ) {
    return { view: 'public-profile', profileSlug: decodeURIComponent(rawPathSegments[1]) };
  }

  if (pathSegments.length >= 2 && (pathSegments[0] === 'dossier' || pathSegments[0] === 'dossiers' || pathSegments[0] === 'pdf')) {
    const matched = findMatchingCountry(pathSegments[1]);
    if (matched) {
      return { view: 'dossier-pdf', countryId: matched.id };
    }
  }

  if (pathSegments.length >= 2 && (pathSegments[0] === 'country' || pathSegments[0] === 'countries' || pathSegments[0] === 'haven')) {
    const matched = findMatchingCountry(pathSegments[1]);
    if (matched) {
      if (pathSegments[2] === 'pdf' || pathSegments[2] === 'dossier' || pathSegments[2] === 'edition') {
        return { view: 'dossier-pdf', countryId: matched.id };
      }
      return { view: 'country-detail', countryId: matched.id };
    }
  }

  if (pathSegments.length >= 2 && (pathSegments[0] === 'visa-check' || pathSegments[0] === 'visa')) {
    return { view: 'visa-check' };
  }

  // 3. Check ?view=<view> (legacy query-param backward compatibility)
  if (viewParam && VALID_VIEWS.includes(viewParam)) {
    return { view: viewParam };
  }

  // 4. Check clean path /explore, /compare, /fire-calculator, /fire, /visa-check, /scout, /expats, /community, /meetups, /dashboard, /messages, /admin
  if (pathSegments.length === 1) {
    const rawSeg = pathSegments[0];
    const seg = (
      rawSeg === 'expats'
        ? 'community'
        : rawSeg === 'visa'
        ? 'visa-check'
        : rawSeg === 'fire'
        ? 'fire-calculator'
        : rawSeg === 'quiz' || rawSeg === 'freedom-iq'
        ? 'iq-quiz'
        : rawSeg
    ) as AppView;
    if (VALID_VIEWS.includes(seg)) {
      return { view: seg };
    }
    // Or if the single path segment matches a country ID directly (e.g. /portugal)
    const matchedCountry = findMatchingCountry(seg);
    if (matchedCountry) {
      return { view: 'country-detail', countryId: matchedCountry.id };
    }
  }

  return { view: 'landing' };
}

function setMetaTag(attr: 'name' | 'property' | 'itemprop', key: string, content: string) {
  let element = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function updateAlternateLinks(url: string) {
  const targets: Array<{ id: string; hreflang: string }> = [
    { id: 'hreflang-en', hreflang: 'en' },
    { id: 'hreflang-default', hreflang: 'x-default' },
  ];
  for (const t of targets) {
    let el =
      (document.getElementById(t.id) as HTMLLinkElement | null) ||
      (document.querySelector(`link[rel="alternate"][hreflang="${t.hreflang}"]`) as HTMLLinkElement | null);
    if (!el) {
      el = document.createElement('link');
      el.id = t.id;
      el.rel = 'alternate';
      el.hreflang = t.hreflang;
      document.head.appendChild(el);
    }
    el.href = url;
  }
}

async function updateStructuredDataJsonLd(
  origin: string,
  currentView: AppView,
  selectedCountry?: Country | null,
  allCountries?: Country[]
) {
  const revision = ++schemaRevision;
  document.getElementById('schema-jsonld')?.remove();
  let scriptEl = document.getElementById('dynamic-seo-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'dynamic-seo-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  if (currentView === 'dossier-pdf' && selectedCountry) {
    scriptEl.textContent=JSON.stringify(guideSearch(selectedCountry.id,selectedCountry.name,origin).jsonLd);
    return;
  }
  if (currentView === 'country-detail' && selectedCountry) {
    scriptEl.textContent = '{}';
    const {getCountryGastronomyProfile} = await import('../data/countryFoodAndGastronomy');
    if (revision !== schemaRevision || !scriptEl.isConnected) return;
    const countryUrl = `${origin}/country/${encodeURIComponent(selectedCountry.id)}`;
    const singleBudget = selectedCountry.costOfLiving.monthlyBudgetSingleUSD;
    const coupleBudget = selectedCountry.costOfLiving.monthlyBudgetCoupleUSD;
    const visaName = selectedCountry.visa.retirementVisaName;
    const minIncome = selectedCountry.visa.minimumIncomeUSD;
    const foodProfile = getCountryGastronomyProfile(selectedCountry);
    const nomadProfile = getCountryNomadProfile(selectedCountry);

    const isThailand = selectedCountry.id === 'thailand';
    const faqEntities: Record<string, unknown>[] = [
      {
        '@type': 'Question',
        name: `What is the monthly cash burn and internet speed for digital nomads in ${selectedCountry.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: selectedCountry.id==='austria'?'Test the connection at the exact address and confirm work permission before travel.':`Digital nomads and remote creators in ${selectedCountry.name} have an estimated all-in monthly living burn of $${nomadProfile.monthlyNomadBurnUSD.toLocaleString()} USD/month ($${nomadProfile.sixMonthRunwayUSD.toLocaleString()} USD for a 6-month runway). This includes a turnkey 1-month furnished stay (~$${nomadProfile.furnishedShortTermRentUSD.toLocaleString()}/mo), coworking membership (~$${nomadProfile.coworkingMonthlyUSD}/mo), and daily dining. Verified fiber broadband speeds average ${nomadProfile.verifiedInternetMbps} Mbps (${nomadProfile.internetReliability}) across top hubs like ${nomadProfile.topNomadCities.join(', ')}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Does ${selectedCountry.name} offer a Digital Nomad Visa or remote work permit?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `For remote workers, ${selectedCountry.name} offers the ${nomadProfile.remoteWorkVisaName} (${nomadProfile.remoteWorkVisaStay}). ${nomadProfile.remoteWorkVisaIncomeUSD === null ? 'Check work authorisation' : nomadProfile.remoteWorkVisaIncomeUSD > 0 ? `Applicants typically need ~$${nomadProfile.remoteWorkVisaIncomeUSD.toLocaleString()} USD/month in verified remote earnings.` : 'Entry operates on liquid savings solvency or standard remote-friendly visitor rules.'} ${nomadProfile.remoteWorkVisaDetails}`,
        },
      },
      {
        '@type': 'Question',
        name: `How much does it cost to retire long-term in ${selectedCountry.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `A single retiree in ${selectedCountry.name} on a 12-month residential lease typically spends around $${singleBudget.toLocaleString()} USD per month, while a retired couple averages $${coupleBudget.toLocaleString()} USD per month (requiring a 4% SWR FIRE nest egg of ~$${(coupleBudget * 12 * 25).toLocaleString()} USD). A 1-bedroom apartment in ${selectedCountry.capital} or prime city center averages $${selectedCountry.costOfLiving.rent1BedCenterUSD.toLocaleString()}/month.`,
        },
      },
      {
        '@type': 'Question',
        name: `What are apartment rental costs and safe areas for expats in ${selectedCountry.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `In ${selectedCountry.name}, 1-bedroom long-term apartments in prime walkable districts average $${selectedCountry.costOfLiving.rent1BedCenterUSD.toLocaleString()}/month, while short-term furnished nomad stays average $${nomadProfile.furnishedShortTermRentUSD.toLocaleString()}/month. ReFirely provides verified neighborhood rent breakdowns, walkability scores, and safe expat districts.`,
        },
      },
      {
        '@type': 'Question',
        name: `What is the food and dining culture like in ${selectedCountry.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Dining in ${selectedCountry.name} is known for ${foodProfile.cuisineHeadline.toLowerCase()}. Signature national dishes include ${foodProfile.nationalDishes.map(d => `${d.name} (${d.localName})`).slice(0, 3).join(', ')}. Casual dining averages $${foodProfile.costsAndHygiene.casualRestaurantMealUSD} USD per meal, while street food or bakery snacks cost around $${foodProfile.costsAndHygiene.streetFoodOrMarketMealUSD} USD. Tap water status: ${foodProfile.costsAndHygiene.waterSafety}. Vegetarian/vegan friendliness: ${foodProfile.dietaryRestrictions.vegetarianRating}.`,
        },
      },
      {
        '@type': 'Question',
        name: `What are the retirement visa requirements for ${selectedCountry.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: selectedCountry.id==='austria'?selectedCountry.visa.keyRequirements.join(' '):`${selectedCountry.name} offers the ${visaName}, which requires a minimum passive income or pension of approximately $${minIncome.toLocaleString()} USD per month. Processing takes roughly ${selectedCountry.visa.processingMonths} months. Pathway to permanent residency: ${selectedCountry.visa.pathwayToPR}.`,
        },
      },
    ];

    if (isThailand) {
      faqEntities.push(
        {
          '@type': 'Question',
          name: 'Can I book a 1:1 relocation reality check call with a verified Indian expat mentor in Thailand?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. On ReFirely, you can browse LinkedIn and residency-verified Founding Thailand Insiders living in Bangkok (Sukhumvit, Silom, Ari), Phuket (Bang Tao, Rawai, Kamala), and Chiang Mai (Nimman, Old City), and book a 30-minute Reality Check video call for ₹1,999 covering DTV/LTR/Non-O visas, condo leases, hospitals, Indian groceries, and FEMA/LRS remittances.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which Thailand long-stay visas are most popular for Indian FIRE retirees and remote workers?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Remote workers and younger FIRE explorers commonly use Thailand’s 5-year Destination Thailand Visa (DTV) with 180-day stays per entry, while long-term retirees and affluent families evaluate the 10-year Long-Term Resident (LTR) Visa, Non-Immigrant O / O-A Retirement Visa (50+), or Thailand Privilege (Elite) residency.',
          },
        }
      );
    }

    const graphNodes: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'ReFirely Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Explore Retirement & Nomad Havens',
            item: `${origin}/explore`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${selectedCountry.name} Retirement & Digital Nomad Guide`,
            item: countryUrl,
          },
        ],
      },
      {
        '@type': 'Place',
        name: `${selectedCountry.name} Retirement (FIRE) & Digital Nomad Haven`,
        description: selectedCountry.overview || selectedCountry.tagline,
        url: countryUrl,
        containedInPlace: {
          '@type': 'Place',
          name: selectedCountry.region,
        },
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Monthly Cost of Living (Single Retiree USD)',
            value: singleBudget,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Monthly Cost of Living (Retiree Couple USD)',
            value: coupleBudget,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Monthly Digital Nomad Cash Burn (Turnkey Stay + Coworking USD)',
            value: nomadProfile.monthlyNomadBurnUSD,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: '6-Month Digital Nomad Runway Burn (USD)',
            value: nomadProfile.sixMonthRunwayUSD,
            unitText: 'USD/6 months',
          },
          {
            '@type': 'PropertyValue',
            name: 'Short-Term Furnished 1-Month Rent (Nomad USD)',
            value: nomadProfile.furnishedShortTermRentUSD,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Average 1-Bed Apartment Rent (City Center Long-Term Lease USD)',
            value: selectedCountry.costOfLiving.rent1BedCenterUSD,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Average 1-Bed Apartment Rent (Outside Center Long-Term Lease USD)',
            value: selectedCountry.costOfLiving.rent1BedOutsideUSD,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Verified Fiber Internet Speed (Mbps)',
            value: selectedCountry.id==='austria'?'Check address':nomadProfile.verifiedInternetMbps,
            unitText: selectedCountry.id==='austria'?undefined:'Mbps',
          },
          {
            '@type': 'PropertyValue',
            name: 'Coworking Hub Density & Monthly Desk Cost',
            value: `${nomadProfile.coworkingDensity} (~$${nomadProfile.coworkingMonthlyUSD}/mo)`,
          },
          {
            '@type': 'PropertyValue',
            name: 'Digital Nomad / Remote Work Visa Pathway',
            value: nomadProfile.remoteWorkVisaName,
          },
          {
            '@type': 'PropertyValue',
            name: 'Primary Passive Retirement Visa Pathway',
            value: visaName,
          },
          {
            '@type': 'PropertyValue',
            name: 'Minimum Monthly Retirement Visa Income Requirement (USD)',
            value: minIncome,
            unitText: 'USD/month',
          },
          {
            '@type': 'PropertyValue',
            name: 'Healthcare Quality Score',
            value: `${selectedCountry.lifestyle.healthcareScore}/100`,
          },
          {
            '@type': 'PropertyValue',
            name: 'Safety Index Score',
            value: `${selectedCountry.lifestyle.safetyScore}/100`,
          },
          {
            '@type': 'PropertyValue',
            name: 'Female-to-Male Demographic Ratio',
            value: `${selectedCountry.demographics.femalesPer100Males.toFixed(1)}:100`,
          },
          {
            '@type': 'PropertyValue',
            name: 'National Cuisine Headline',
            value: foodProfile.cuisineHeadline,
          },
          {
            '@type': 'PropertyValue',
            name: 'Casual Restaurant Meal Cost (USD)',
            value: foodProfile.costsAndHygiene.casualRestaurantMealUSD,
            unitText: 'USD/meal',
          },
          {
            '@type': 'PropertyValue',
            name: 'Drinking Tap Water Safety',
            value: foodProfile.costsAndHygiene.waterSafety,
          },
          {
            '@type': 'PropertyValue',
            name: 'Vegetarian & Vegan Dining Ease',
            value: foodProfile.dietaryRestrictions.vegetarianRating,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqEntities,
      },
    ];

    if (isThailand) {
      graphNodes.push({
        '@type': 'Service',
        name: 'Founding Thailand Insider – 30-Minute Relocation Reality Check Call',
        serviceType: 'Expat Relocation Mentorship (India to Thailand Corridor)',
        provider: {
          '@type': 'Organization',
          name: 'ReFirely',
          url: `${origin}/`,
        },
        areaServed: ['Bangkok', 'Phuket', 'Chiang Mai', 'Thailand'],
        description:
          'Book a private 30-minute video consultation with a LinkedIn and residency-verified Indian expat living in Thailand covering DTV/LTR/Non-O visas, condos, hospitals, schools, and FEMA/LRS remittances.',
        offers: {
          '@type': 'Offer',
          price: '1999',
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          url: countryUrl,
        },
      });
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': graphNodes,
    };

    scriptEl.textContent = JSON.stringify(jsonLd);
  } else if (currentView === 'visa-check') {
    const visaCheckUrl = `${origin}/visa-check`;
    const visaJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'ReFirely Home',
              item: `${origin}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Global Visa Checker & Passport Mobility Explorer',
              item: visaCheckUrl,
            },
          ],
        },
        {
          '@type': 'WebApplication',
          name: 'ReFirely Global Visa Checker & Bilateral Passport Mobility Tool',
          url: visaCheckUrl,
          applicationCategory: 'TravelApplication',
          operatingSystem: 'All',
          description: STATIC_PAGE_SEO['visa-check'].description,
          image: STATIC_PAGE_SEO['visa-check'].ogImage,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Which countries can I visit visa-free with a valid U.S. B1/B2 or Schengen visa?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A valid multiple-entry U.S. visa (B1/B2, H1B, F1, or Green Card) or Schengen visa unlocks visa-free, Visa on Arrival, or fast e-Visa entry to over 35 destinations—including Mexico (up to 180 days), Costa Rica (US/Canada visa), Panama, Dominican Republic, Serbia, Montenegro, Albania, Bosnia & Herzegovina, Georgia (90 days), Cyprus (multi-entry Schengen), UAE 14-day VoA (for Indian citizens), Philippines 14-day visa-free (for Indian citizens), Saudi Arabia VoA/e-Visa (with used visa), and Türkiye e-Visa.',
              },
            },
            {
              '@type': 'Question',
              name: 'Do diplomatic and official passport holders have different visa-free countries?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Many nations sign Bilateral Visa Waiver Agreements (BVWA) strictly by booklet class. For example, India’s Ministry of External Affairs maintains separate lists for Diplomatic-Only treaties (34 countries including Portugal, Spain, France, Germany, Italy, Japan, and Malta) versus dual-class Diplomatic & Official/Service agreements, while Türkiye’s Special (Green) passport provides Schengen visa-free access.',
              },
            },
            {
              '@type': 'Question',
              name: 'What other third-country visas unlock visa-free travel besides U.S. and Schengen visas?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Valid visas or residence permits from the United Kingdom (unlocks Ireland BIVS/SSVWP, Mexico, Balkans, UAE VoA for Indians, Saudi VoA, Georgia), Canada (Mexico, Costa Rica, Panama, Dominican Republic, Peru, Georgia), Japan and Australia/New Zealand (Mexico, Panama, Philippines, Taiwan TAC, Singapore 96h VFTF), GCC Residence Permits (Georgia, Oman, Bahrain, Saudi Arabia, Azerbaijan), and the APEC Business Travel Card (19 Asia-Pacific economies) all provide valuable exemptions.',
              },
            },
            {
              '@type': 'Question',
              name: 'Where should I verify the latest official visa rules before flying?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Always verify final entry requirements, transit visa rules, and bilateral agreement applicability directly on the destination country’s official Ministry of Foreign Affairs, Immigration Department, or Embassy website prior to booking flights.',
              },
            },
          ],
        },
      ],
    };
    scriptEl.textContent = JSON.stringify(visaJsonLd);
  } else if (currentView === 'fire-calculator') {
    const cfg = STATIC_PAGE_SEO['fire-calculator'];
    const fullUrl = `${origin}${cfg.path}`;
    const fireJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'ReFirely Home',
              item: `${origin}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: cfg.schemaName,
              item: fullUrl,
            },
          ],
        },
        {
          '@type': 'WebApplication',
          name: cfg.schemaName,
          url: fullUrl,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
          description: cfg.description,
          image: cfg.ogImage,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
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
        },
        {
          '@type': 'FAQPage',
          mainEntity: FIRE_CALCULATOR_FAQS.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ],
    };
    scriptEl.textContent = JSON.stringify(fireJsonLd);
  } else if (
    currentView === 'scout' ||
    currentView === 'community' ||
    currentView === 'meetups' ||
    currentView === 'compare' ||
    currentView === 'digital-passport' ||
    currentView === 'dashboard' ||
    currentView === 'become-a-mentor' ||
    currentView === 'iq-quiz'
  ) {
    const cfg = STATIC_PAGE_SEO[currentView];
    const fullUrl = `${origin}${cfg.path}`;
    const viewGraph: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'ReFirely Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: cfg.schemaName,
            item: fullUrl,
          },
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
                currentView === 'scout' || currentView === 'digital-passport'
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

    if (currentView === 'become-a-mentor') {
      viewGraph.push(
        {
          '@type': 'Service',
          name: 'Founding Thailand Insider – Verified Expat Mentor Program',
          serviceType: 'Expat Relocation Mentorship Platform',
          provider: {
            '@type': 'Organization',
            name: 'ReFirely',
            url: `${origin}/`,
          },
          areaServed: ['Bangkok', 'Phuket', 'Chiang Mai', 'Pattaya', 'Hua Hin', 'Koh Samui', 'Thailand'],
          description: cfg.description,
          offers: {
            '@type': 'Offer',
            price: '1999',
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            url: fullUrl,
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Who qualifies to become a Founding Thailand Insider on ReFirely?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Indian expats who have lived in Thailand (Bangkok, Phuket, Chiang Mai, Pattaya, Hua Hin, or Koh Samui) for at least 6 months on a valid visa such as DTV, LTR, Thailand Privilege (Elite), Non-Immigrant O/O-A, or BOI/Work Permit can apply after signing in to ReFirely.',
              },
            },
            {
              '@type': 'Question',
              name: 'How much do Founding Thailand Insiders earn per mentorship call?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Approved Founding Thailand Insiders earn ₹1,500 (75% payout split via Indian UPI or Wise) for every ₹1,999 30-minute Reality Check video consultation, alongside a permanent Founding Thailand Insider medallion badge and featured directory visibility.',
              },
            },
            {
              '@type': 'Question',
              name: 'Is my residency proof or WhatsApp number ever displayed publicly?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. Your legal name, email, private WhatsApp number, residency proof document, payout preference, and admin notes are strictly private for ReFirely verification and never appear on public profiles or mentor cards.',
              },
            },
          ],
        }
      );
    } else if (currentView === 'community') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How can I filter verified expats, mentors, and Thailand Insiders on ReFirely?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Use the ReFirely Expats Directory role filters to browse Explorers (Planning Move), Expat Mentors / Local Scouts, Verified Service Agencies, and the dedicated India → Thailand Insiders filter, or filter by live social signals such as In Town This Week and Open to Coffee/Coworking.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do 30-minute Reality Check calls with Founding Thailand Insiders work?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Select any LinkedIn and residency-verified Founding Thailand Insider card and click Book 30-Min Reality Check Call (₹1,999) to submit your move timeline and top 2 questions. ReFirely coordinates the session securely without exposing private contact details.',
            },
          },
        ],
      });
    } else if (currentView === 'digital-passport') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What can I create with ReFirely Digital Passport Studio?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'You can design an interactive Digital Passport booklet with authentic nationality covers, custom visa foils, entry and exit immigration stamps from your travels, shareable travel cards, and printable PDF passport booklet exports.',
            },
          },
        ],
      });
    } else if (currentView === 'scout') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does the Scout & Hop Schengen 90/180-day tracker work?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Add European and non-Schengen stops to your multi-country scouting itinerary and ReFirely automatically totals your rolling Schengen stay days against the 90 days in any 180-day period limit while projecting your monthly travel cash burn.',
            },
          },
        ],
      });
    } else if (currentView === 'compare') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Which metrics can I compare side by side across 209 countries on ReFirely?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ReFirely Compare lets you benchmark up to multiple countries side by side on solo and couple monthly FIRE budgets, 4% SWR nest eggs, turnkey digital nomad burn, retirement and DNV visa thresholds, fiber internet speeds, apartment rents, healthcare, safety, and tax regimes.',
            },
          },
        ],
      });
    } else if (currentView === 'meetups') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How do I join expat coffee socials and relocation meetups?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Browse upcoming in-person and virtual expat, FIRE, and digital nomad meetups across Portugal, Spain, Thailand, Costa Rica, Panama, Malaysia, and beyond, then RSVP in one click with your free ReFirely account.',
            },
          },
        ],
      });
    } else if (currentView === 'iq-quiz') {
      viewGraph.push({
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the ReFirely Global Freedom IQ 10-question quiz?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Global Freedom IQ is a rapid 90-second, 10-question interactive quiz generated live from ReFirely’s 209-country dataset covering cost-of-living geoarbitrage, retirement and digital nomad visas (DTV, D7, NLV), territorial and flat tax regimes, healthcare/safety scores, and Schengen 90/180-day rules.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do I earn the Freedom Scholar badge and challenge friends?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Score 80 or higher out of 100 on Global Freedom IQ while signed in to unlock the permanent Freedom Scholar profile badge. After finishing, download a privacy-first 1:1 or 9:16 scorecard PNG or share your personalized challenge link on WhatsApp and Instagram.',
            },
          },
        ],
      });
    }

    const viewJsonLd = {
      '@context': 'https://schema.org',
      '@graph': viewGraph,
    };
    scriptEl.textContent = JSON.stringify(viewJsonLd);
  } else if (allCountries && allCountries.length > 0) {
    const itemListJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Global Retirement (FIRE) & Digital Nomad Havens Directory | ReFirely',
      description: DEFAULT_DESCRIPTION,
      numberOfItems: allCountries.length,
      itemListElement: allCountries.map((c, idx) => {
        const np = getCountryNomadProfile(c);
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: `${c.name} Retirement (FIRE) & Digital Nomad Guide`,
          description: `${c.tagline} Retiree couple budget: $${c.costOfLiving.monthlyBudgetCoupleUSD}/mo (${c.visa.retirementVisaName}). Digital Nomad cash burn: $${np.monthlyNomadBurnUSD}/mo, ${np.countryId==='austria'?'check broadband at address':np.verifiedInternetMbps+' Mbps fiber'}, Remote Visa: ${np.remoteWorkVisaName}.`,
          url: `${origin}/country/${encodeURIComponent(c.id)}`,
        };
      }),
    };
    scriptEl.textContent = JSON.stringify(itemListJsonLd);
  }
}

export function updatePageSeo(
  currentView: AppView,
  selectedCountry?: Country | null,
  allCountries?: Country[],
  currentPersona: Persona = 'retiree'
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const origin = PUBLIC_SITE_ORIGIN;
  const defaultOgImage = STATIC_PAGE_SEO.landing.ogImage;
  const iconUrl = `${origin}/assets/aistudio/refirely-icon.png`;

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let keywords = DEFAULT_KEYWORDS;
  let canonicalUrl = `${origin}/`;
  let activeImage = defaultOgImage;
  let activeImageAlt = STATIC_PAGE_SEO.landing.ogImageAlt;

  let ogUrl = canonicalUrl;
  let activeImageType = 'image/jpeg';
  let activeImageWidth = '1200';
  let activeImageHeight = '630';

  if (currentView === 'country-detail' && selectedCountry) {
    const singleBudget = selectedCountry.costOfLiving.monthlyBudgetSingleUSD.toLocaleString();
    const coupleBudget = selectedCountry.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString();
    const visaName = selectedCountry.visa.retirementVisaName;
    const nomadProfile = getCountryNomadProfile(selectedCountry);
    const nomadBurn = nomadProfile.monthlyNomadBurnUSD.toLocaleString();
    const fiberMbps = nomadProfile.verifiedInternetMbps;
    const dnvName = nomadProfile.remoteWorkVisaName;

    const isThailand = selectedCountry.id === 'thailand';
    if (currentPersona === 'nomad') {
      title = `${selectedCountry.name} Nomad Guide: $${nomadBurn}/mo, ${selectedCountry.id==='austria'?'Work rights':fiberMbps+'Mbps'} | ReFirely`;
      description = `Work remotely in ${selectedCountry.name}: $${nomadBurn}/mo nomad burn, ${selectedCountry.id==='austria'?'check broadband at address':fiberMbps+' Mbps fiber'}, ${dnvName}, $${singleBudget}/mo retiree cost & safety data.`;
    } else {
      const seoCopy = getCountrySeoCopy({
        id: selectedCountry.id,
        name: selectedCountry.name,
        singleBudget,
        coupleBudget,
        visaName,
        nomadBurn,
        fiberMbps,
      });
      title = seoCopy.title;
      description = seoCopy.description;
    }

    const thailandKeywords = isThailand
      ? ', retire in Thailand from India, Thailand DTV visa for Indians, Thailand LTR retirement visa, Indian expats in Bangkok Phuket Chiang Mai, Founding Thailand Insider mentor, Bangkok Sukhumvit condo rent, FEMA LRS remittances Thailand'
      : '';
    keywords = `digital nomad ${selectedCountry.name}, ${selectedCountry.name} monthly cash burn, ${selectedCountry.name} digital nomad visa, ${dnvName}, ${selectedCountry.name} internet speed Mbps, coworking in ${selectedCountry.name}, retire in ${selectedCountry.name}, ${selectedCountry.name} retirement visa, ${visaName}, ${selectedCountry.name} cost of living, ${selectedCountry.name} housing rent costs, ${selectedCountry.name} furnished apartment rent, ${selectedCountry.name} food and gastronomy, ${selectedCountry.name} expat healthcare, ReFirely ${selectedCountry.name}${thailandKeywords}`;
    canonicalUrl = `${origin}/country/${encodeURIComponent(selectedCountry.id)}`;
    ogUrl = canonicalUrl;
    activeImage = `${origin}/assets/og/countries/${encodeURIComponent(selectedCountry.id)}.jpg`;
    activeImageType = 'image/jpeg';
    activeImageWidth = '1200';
    activeImageHeight = '630';
    activeImageAlt = isThailand
      ? 'Thailand Retirement (FIRE), DTV/LTR Visas & Verified Founding Thailand Insiders – ReFirely'
      : `${selectedCountry.name} Retirement (FIRE) & Digital Nomad Guide – ReFirely`;
  } else if (currentView === 'dossier-pdf' && selectedCountry) {
    const guide=guideSearch(selectedCountry.id,selectedCountry.name,origin);
    title=guide.title;
    description=guide.description;
    keywords = `${selectedCountry.name} PDF dossier, ${selectedCountry.name} retirement guide download, ${selectedCountry.name} relocation ebook, ReFirely ${selectedCountry.name} dossier`;
    canonicalUrl = `${origin}/dossier/${encodeURIComponent(selectedCountry.id)}`;
    ogUrl = canonicalUrl;
    activeImage = `${origin}/assets/og/countries/${encodeURIComponent(selectedCountry.id)}.jpg`;
    activeImageType = 'image/jpeg';
    activeImageWidth = '1200';
    activeImageHeight = '630';
    activeImageAlt = selectedCountry.name + ' relocation guide | ReFIREly';
  } else if (currentView === 'public-profile') {
    // Public profile SEO is managed directly by updatePublicProfileSeo once the member resolves
    return;
  } else if (
    currentView !== 'landing' &&
    currentView !== 'admin' &&
    currentView !== 'country-detail' &&
    currentView !== 'dossier-pdf'
  ) {
    const cfg = STATIC_PAGE_SEO[currentView];
    if (cfg) {
      title = cfg.title;
      description = cfg.description;
      keywords = cfg.keywords;
      canonicalUrl = `${origin}${cfg.path}`;
      ogUrl = canonicalUrl;
      activeImage = cfg.ogImage;
      activeImageType = cfg.ogImageType;
      activeImageWidth = cfg.ogImageWidth;
      activeImageHeight = cfg.ogImageHeight;
      activeImageAlt = cfg.ogImageAlt;

      if (currentView === 'explore') {
        const countLabel = allCountries && allCountries.length > 0 ? `${allCountries.length}` : '209';
        if (currentPersona === 'nomad') {
          title = `Explore ${countLabel} Digital Nomad Havens: Burn & Visas | ReFirely`;
          description = `Filter ${countLabel} countries by monthly nomad cash burn, 6-month runway, Digital Nomad Visa rules, fiber speeds, coworking hubs & FIRE budgets.`;
        } else {
          title = STATIC_PAGE_SEO.explore.title;
          description = `Filter and rank ${countLabel} countries by monthly retirement budget, nomad cash burn, 4% FIRE nest egg, visa income thresholds, fiber speeds & safety.`;
        }
      } else if (currentView === 'iq-quiz') {
        const challengeRaw = new URLSearchParams(window.location.search).get('challenge');
        const challengeNum = challengeRaw !== null ? Number(challengeRaw) : NaN;
        if (challengeRaw !== null && Number.isFinite(challengeNum) && challengeNum >= 0 && challengeNum <= 100) {
          const cleanScore = Math.round(challengeNum);
          title = `Beat ${cleanScore}/100 on Global Freedom IQ! | ReFirely`;
          description = `Your friend scored ${cleanScore}/100 on ReFirely's 90-second Global Freedom IQ quiz on geoarbitrage, visas & FIRE. Take the 10-question challenge now!`;
          ogUrl = `${origin}/iq-quiz?challenge=${cleanScore}`;
          activeImageAlt = `Global Freedom IQ Challenge: Beat ${cleanScore}/100 Score on ReFirely`;
        }
      }
    }
  }

  // Country data may refresh after a topic has already been selected.
  const path = window.location.pathname
  const key = path.slice('/country/'.length)
  const topic = currentView === 'country-detail' && selectedCountry &&
    path.startsWith('/country/' + selectedCountry.id + '/') && Object.hasOwn(countryTopics, key)
    ? countryTopics[key as keyof typeof countryTopics] : undefined
  if (topic) {
    title = topic[0]
    description = topic[1]
    ogUrl = canonicalUrl = origin + path
  }

  document.title = title;

  setMetaTag('name', 'title', title);
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'keywords', keywords);

  // Protect crawl equity: keep private/auth views noindex, public views fully indexable
  const isPrivateView = currentView === 'admin' || currentView === 'messages' || currentView === 'dashboard';
  const robotsValue = isPrivateView
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  setMetaTag('name', 'robots', robotsValue);
  setMetaTag('name', 'googlebot', robotsValue);

  // Schema.org Microdata sync
  setMetaTag('itemprop', 'name', title);
  setMetaTag('itemprop', 'description', description);
  setMetaTag('itemprop', 'image', activeImage);

  // OpenGraph tags
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:site_name', 'ReFirely');
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', ogUrl);
  setMetaTag('property', 'og:image', activeImage);
  setMetaTag('property', 'og:image:url', activeImage);
  setMetaTag('property', 'og:image:secure_url', activeImage);
  setMetaTag('property', 'og:image:type', activeImageType);
  setMetaTag('property', 'og:image:width', activeImageWidth);
  setMetaTag('property', 'og:image:height', activeImageHeight);
  setMetaTag('property', 'og:image:alt', activeImageAlt);
  setMetaTag('property', 'og:logo', iconUrl);

  // Twitter Card tags
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:url', ogUrl);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', activeImage);
  setMetaTag('name', 'twitter:image:alt', activeImageAlt);

  // Update canonical and hreflang alternate links
  let canonicalEl = document.getElementById('canonical-link') as HTMLLinkElement | null;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.id = 'canonical-link';
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonicalUrl;
  updateAlternateLinks(canonicalUrl);

  // Update dynamic multi-colored SVG favicon in browser tab
  updateMultiColoredFavicon(currentView);

  if (topic) {
    ++schemaRevision
    document.getElementById('schema-jsonld')?.remove()
    const script = document.getElementById('dynamic-seo-jsonld') || document.createElement('script')
    script.id = 'dynamic-seo-jsonld'
    script.setAttribute('type','application/ld+json')
    script.textContent = topic[3]
    if (!script.isConnected) document.head.appendChild(script)
    return
  }

  // Update Schema.org JSON-LD Structured Data
  void updateStructuredDataJsonLd(origin, currentView, selectedCountry, allCountries)
    .catch(() => { /* A failed optional schema chunk must not interrupt navigation. */ });
}

export function updatePublicProfileSeo(memberAccount: { id: string; username?: string; profile: import('../types').UserProfile }) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const profile = memberAccount.profile;
  const origin = PUBLIC_SITE_ORIGIN;
  const rawSlug = memberAccount.username || memberAccount.id;
  const prerenderedSlug =
    resolvePrerenderedProfileSlug(rawSlug) || resolvePrerenderedProfileSlug(memberAccount.id);
  const shareUrl = getFullPublicProfileUrl(prerenderedSlug || rawSlug);
  const httpsAvatar =
    profile.avatarUrl && profile.avatarUrl.startsWith('https://') ? profile.avatarUrl : '';
  const ogImage = prerenderedSlug
    ? `${origin}/assets/og/profiles/${encodeURIComponent(prerenderedSlug)}.jpg`
    : httpsAvatar || `${origin}/assets/og/expats-meetups.jpg`;
  const usesMergedSocialCard = Boolean(prerenderedSlug || !httpsAvatar);
  const logoUrl = `${origin}/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg`;

  const visitedCount = profile.travelHistory?.length || 0;
  const langCount = profile.languagesKnown?.length || 0;
  const badgeCount = profile.badges?.length || 0;
  const insider = profile.thailandInsiderProfile;
  // Strictly expose Thailand Insider details in public SEO ONLY after Admin approval (never pending or private fields)
  const isApprovedInsider = Boolean(
    insider && (insider.verificationStatus === 'approved' || profile.isVerifiedMentor)
  );
  const residence = isApprovedInsider && insider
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
  const activeSignals: string[] = [];
  if (profile.socialToggles?.inTownThisWeek) activeSignals.push('In Town This Week');
  if (profile.socialToggles?.openToCoffeeCoworking) activeSignals.push('Open to Coffee/Coworking');
  if (profile.socialToggles?.openToDatingPartner) activeSignals.push('Open to Partner for the Journey');
  const signalSuffix = activeSignals.length > 0 ? ` · ${activeSignals.join(' & ')}` : '';

  const displayName = isApprovedInsider && insider?.displayName ? insider.displayName : profile.name;
  const title = isApprovedInsider && insider
    ? `${displayName} – Founding Thailand Insider (${insider.thailandCity}) | ReFirely`
    : `${displayName} – ${roleLabel} (${residence}) | ReFirely`;
  const badgeSuffix = badgeCount > 0 ? `, ${badgeCount} verified badges` : '';
  const safeBioSnippet = sanitizePublicBio(
    (isApprovedInsider && insider?.shortBio) || profile.bio || profile.aboutMe
  );
  const bioSuffix = safeBioSnippet ? ` “${safeBioSnippet.slice(0, 95)}${safeBioSnippet.length > 95 ? '...' : ''}”` : '';
  const description = isApprovedInsider && insider
    ? `Connect with ${displayName}, a verified Founding Thailand Insider in ${insider.thailandNeighborhood}, ${insider.thailandCity} (from ${insider.originCityIndia}, ${insider.visaType}). Book a 30-min Thailand relocation reality check call on ReFirely.`
    : `Connect with ${displayName} (${roleLabel}) in ${residence} on ReFirely: ${visitedCount} countries visited, ${langCount} languages spoken${badgeSuffix}${signalSuffix}. Target haven: ${targetHaven}.${bioSuffix}`;
  const keywords = isApprovedInsider && insider
    ? `${displayName} ReFirely, Founding Thailand Insider, ${insider.thailandCity} expat mentor, ${insider.thailandNeighborhood} expat, Indian expats in ${insider.thailandCity}, ${insider.visaType}, ${(insider.expertiseTopics || []).slice(0, 3).join(', ')}, ReFirely expat mentor`
    : `${displayName} ReFirely, ${roleLabel}, expat in ${residence}, FIRE community profile, ReFirely verified expat`;

  const robotsValue = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  document.title = title;
  setMetaTag('name', 'title', title);
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'keywords', keywords);
  setMetaTag('name', 'robots', robotsValue);
  setMetaTag('name', 'googlebot', robotsValue);
  setMetaTag('itemprop', 'name', title);
  setMetaTag('itemprop', 'description', description);
  setMetaTag('itemprop', 'image', ogImage);
  setMetaTag('property', 'og:type', 'profile');
  setMetaTag('property', 'og:site_name', 'ReFirely');
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', shareUrl);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('property', 'og:image:url', ogImage);
  setMetaTag('property', 'og:image:secure_url', ogImage);
  setMetaTag('property', 'og:image:type', 'image/jpeg');
  if (usesMergedSocialCard) {
    setMetaTag('property', 'og:image:width', '1200');
    setMetaTag('property', 'og:image:height', '630');
  }
  setMetaTag('property', 'og:image:alt', `${displayName} – ${roleLabel} (${residence}) on ReFirely`);
  setMetaTag('property', 'og:logo', logoUrl);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:url', shareUrl);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', ogImage);
  setMetaTag('name', 'twitter:image:alt', `${displayName} – ${roleLabel} (${residence}) on ReFirely`);

  let canonicalEl = document.getElementById('canonical-link') as HTMLLinkElement | null;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.id = 'canonical-link';
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = shareUrl;
  updateAlternateLinks(shareUrl);

  // Inject ProfilePage Schema.org JSON-LD for rich social and search indexing
  document.getElementById('schema-jsonld')?.remove();
  let scriptEl = document.getElementById('dynamic-seo-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'dynamic-seo-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  const knownLanguages = isApprovedInsider && insider?.languagesSpoken?.length
    ? Array.from(new Set([...(profile.languagesKnown || []).map(l => l.language), ...insider.languagesSpoken]))
    : (profile.languagesKnown || []).map(l => l.language);

  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: shareUrl,
    name: title,
    description,
    mainEntity: {
      '@type': 'Person',
      name: displayName,
      identifier: memberAccount.username || memberAccount.id,
      jobTitle: roleLabel,
      description: safeBioSnippet || description,
      image: httpsAvatar || ogImage,
      homeLocation: {
        '@type': 'Place',
        name: residence,
      },
      knowsLanguage: knownLanguages,
      ...(isApprovedInsider && insider?.expertiseTopics?.length
        ? { knowsAbout: insider.expertiseTopics }
        : {}),
      ...(badgeCount > 0
        ? { award: (profile.badges || []).map(b => (typeof b === 'string' ? b : b.id)) }
        : {}),
      ...(isApprovedInsider
        ? {
            makesOffer: {
              '@type': 'Offer',
              name: '30-Minute Thailand Relocation Reality Check Call',
              price: '1999',
              priceCurrency: 'INR',
              url: shareUrl,
            },
          }
        : {}),
    },
  };
  scriptEl.textContent = JSON.stringify(profileJsonLd);
}

export function updateVisaCheckRouteSeo(params: {
  originName: string;
  originCode: string;
  destinationName: string;
  destinationCode: string;
  passportLabel: string;
  passportTypeId?: string;
  isDefaultPassport?: boolean;
  statusHeadline: string;
  heldVisasLabels: string[];
  heldVisasIds?: string[];
  totalAccessibleCountries?: number;
  visaFreeCountries?: number;
}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const origin = PUBLIC_SITE_ORIGIN;
  const matchedSlug = findMatchingFeaturedVisaSlug({
    originCode: params.originCode,
    destinationCode: params.destinationCode,
    passportTypeId: params.passportTypeId,
    isDefaultPassport: params.isDefaultPassport,
    heldVisas: params.heldVisasIds,
  });

  let routeUrl: string;
  if (matchedSlug) {
    routeUrl = `${origin}/visa-check/${matchedSlug}`;
  } else {
    const urlParams = new URLSearchParams();
    urlParams.set('from', params.originCode);
    urlParams.set('to', params.destinationCode);
    if (params.passportTypeId && !params.isDefaultPassport) {
      urlParams.set('passport', params.passportTypeId);
    }
    if (params.heldVisasIds && params.heldVisasIds.length > 0) {
      urlParams.set('visas', params.heldVisasIds.join(','));
    }
    routeUrl = `${origin}/visa-check?${urlParams.toString()}`;
  }

  const visaSuffix =
    params.heldVisasLabels.length > 0 ? ` with ${params.heldVisasLabels.join(' & ')}` : '';
  const passportSuffix = params.isDefaultPassport ? '' : ` (${params.passportLabel})`;
  const accessSummary =
    typeof params.totalAccessibleCountries === 'number'
      ? ` ${params.originName} (${params.passportLabel})${visaSuffix} holders can access ${params.totalAccessibleCountries} countries${typeof params.visaFreeCountries === 'number' ? ` (${params.visaFreeCountries} visa-free)` : ''}.`
      : '';
  const title = `${params.originName}${passportSuffix} to ${params.destinationName} Visa${visaSuffix} | ReFirely`;
  const description = `${params.statusHeadline}.${accessSummary} Check official ${params.destinationName} entry rules, bilateral treaties & embassy links.`;
  const keywords = `${params.originName} to ${params.destinationName} visa requirements, do ${params.originName} citizens need visa for ${params.destinationName}, ${params.originName} ${params.passportLabel} ${params.destinationName} visa, ${params.destinationName} visa checker 2026${visaSuffix ? `, ${params.destinationName} visa free${visaSuffix}` : ''}, ReFirely visa check`;
  const ogImage = params.isDefaultPassport
    ? `${origin}/assets/og/visa-check.jpg`
    : `${origin}/assets/og/visa-passports.jpg`;

  document.title = title;
  setMetaTag('name', 'title', title);
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'keywords', keywords);
  setMetaTag('itemprop', 'name', title);
  setMetaTag('itemprop', 'description', description);
  setMetaTag('itemprop', 'image', ogImage);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', routeUrl);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('property', 'og:image:url', ogImage);
  setMetaTag('property', 'og:image:secure_url', ogImage);
  setMetaTag('property', 'og:image:type', 'image/jpeg');
  setMetaTag('property', 'og:image:width', '1200');
  setMetaTag('property', 'og:image:height', '630');
  setMetaTag('property', 'og:image:alt', `${params.originName} to ${params.destinationName} Visa Check – ReFirely`);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:url', routeUrl);
  setMetaTag('name', 'twitter:image', ogImage);
  setMetaTag('name', 'twitter:image:alt', `${params.originName} to ${params.destinationName} Visa Check – ReFirely`);

  let canonicalEl = document.getElementById('canonical-link') as HTMLLinkElement | null;
  if (canonicalEl) {
    canonicalEl.href = routeUrl;
  }
  updateAlternateLinks(routeUrl);

  // Inject route-specific BreadcrumbList & FAQPage Schema.org JSON-LD for rich snippets
  document.getElementById('schema-jsonld')?.remove();
  let scriptEl = document.getElementById('dynamic-seo-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'dynamic-seo-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  const routeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'ReFirely Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Global Visa Check',
            item: `${origin}/visa-check`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${params.originName} to ${params.destinationName} Visa Rules`,
            item: routeUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `Do ${params.originName} (${params.passportLabel}) holders need a visa to travel to ${params.destinationName}${visaSuffix}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${params.statusHeadline}.${accessSummary} Always verify the latest entry conditions, stay limits, and bilateral visa waiver terms directly on the official ${params.destinationName} Ministry of Foreign Affairs or Embassy portal.`,
            },
          },
        ],
      },
    ],
  };
  scriptEl.textContent = JSON.stringify(routeJsonLd);
}

const VIEW_RING_PALETTES: Record<AppView, [string, string, string, string]> = {
  landing: ['#14b8a6', '#6366f1', '#d946ef', '#f59e0b'],
  explore: ['#10b981', '#06b6d4', '#6366f1', '#f97316'],
  pricing: ['#0d9488', '#4f46e5', '#f59e0b', '#0f172a'],
  dossiers: ['#0d9488', '#4f46e5', '#f59e0b', '#0f172a'],
  'country-detail': ['#f59e0b', '#f43f5e', '#8b5cf6', '#14b8a6'],
  'dossier-pdf': ['#0d9488', '#4f46e5', '#f59e0b', '#0f172a'],
  compare: ['#6366f1', '#a855f7', '#ec4899', '#14b8a6'],
  'fire-calculator': ['#f59e0b', '#ea580c', '#10b981', '#6366f1'],
  scout: ['#14b8a6', '#6366f1', '#f59e0b', '#10b981'],
  'visa-check': ['#0d9488', '#4f46e5', '#f59e0b', '#10b981'],
  'digital-passport': ['#4f46e5', '#f59e0b', '#14b8a6', '#e11d48'],
  community: ['#14b8a6', '#3b82f6', '#8b5cf6', '#f59e0b'],
  'public-profile': ['#0d9488', '#4f46e5', '#f59e0b', '#10b981'],
  meetups: ['#f97316', '#ec4899', '#6366f1', '#10b981'],
  messages: ['#06b6d4', '#6366f1', '#d946ef', '#f43f5e'],
  dashboard: ['#10b981', '#6366f1', '#f59e0b', '#f43f5e'],
  'become-a-mentor': ['#f59e0b', '#10b981', '#0d9488', '#eab308'],
  'iq-quiz': ['#6366f1', '#8b5cf6', '#14b8a6', '#f59e0b'],
  terms: ['#14b8a6', '#4f46e5', '#f59e0b', '#334155'],
  privacy: ['#0d9488', '#4f46e5', '#6366f1', '#0f172a'],
  'refund-policy': ['#14b8a6', '#4f46e5', '#f59e0b', '#475569'],
  'delivery-policy': ['#06b6d4', '#4f46e5', '#10b981', '#0f172a'],
  about: ['#14b8a6', '#4f46e5', '#f59e0b', '#6366f1'],
  contact: ['#0d9488', '#4f46e5', '#10b981', '#f59e0b'],
  disclaimer: ['#f59e0b', '#4f46e5', '#334155', '#14b8a6'],
  'cookie-policy': ['#6366f1', '#0d9488', '#f59e0b', '#334155'],
  methodology: ['#0d9488', '#4f46e5', '#06b6d4', '#f59e0b'],
  admin: ['#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'],
};

function updateMultiColoredFavicon(_view: AppView) {
  if (typeof document === 'undefined') return;
  let linkEl = document.getElementById('dynamic-favicon') as HTMLLinkElement | null;
  if (!linkEl) {
    linkEl = document.createElement('link');
    linkEl.id = 'dynamic-favicon';
    linkEl.rel = 'icon';
    document.head.appendChild(linkEl);
  }
  linkEl.type = 'image/png';
  linkEl.href = '/favicon.png';
}

