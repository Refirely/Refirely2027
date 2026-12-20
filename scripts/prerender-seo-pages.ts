import fs from 'fs';
import path from 'path';
import { INITIAL_COUNTRIES } from '../src/data/countries';
import { COUNTRY_LANDMARK_PHOTOS } from '../src/data/countryLandmarkPhotos';
import { getCountryGastronomyProfile } from '../src/data/countryFoodAndGastronomy';
import { getCountryNomadProfile } from '../src/data/countryNomadProfiles';
import {
  PUBLIC_SITE_ORIGIN,
  STATIC_PAGE_SEO,
  FEATURED_VISA_CORRIDORS,
  type StaticPageSeoConfig,
} from '../src/data/seoRoutes';
import {
  getPassportTypesForCountry,
  HELD_VISA_OPTIONS,
} from '../src/data/visaCheckCatalog';
import {
  evaluateVisaRequirement,
  computeGlobalAccessMatrix,
} from '../src/data/visaCheckEngine';
import { DEFAULT_ACCOUNTS } from '../src/data/userAccounts';
import { sanitizePublicBio } from '../src/utils/privacySanitizer';
import { EMBEDDED_OG_ASSETS } from './embeddedOgAssets';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

interface RenderPageSeoInput {
  outputRelativeDir: string; // e.g. 'visa-check' or 'country/portugal' or 'visa-check/in-to-pt'
  canonicalUrl: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  ogImageType?: string;
  ogImageWidth?: string;
  ogImageHeight?: string;
  ogImageAlt: string;
  robots?: string;
  jsonLd: Record<string, unknown>;
}

function replaceMetaContent(
  html: string,
  attr: 'name' | 'property' | 'itemprop',
  key: string,
  content: string
): string {
  const escaped = escapeHtmlAttr(content);
  const regex = new RegExp(
    `(<meta\\s+[^>]*${attr}="${key}"[^>]*content=")([^"]*)("[^>]*>)`,
    'gi'
  );
  return html.replace(regex, (_match, prefix: string, _oldVal: string, suffix: string) => `${prefix}${escaped}${suffix}`);
}

function injectPageMetadata(templateHtml: string, page: RenderPageSeoInput): string {
  let html = templateHtml;

  const safeTitle = escapeHtmlAttr(page.title);
  const safeUrl = escapeHtmlAttr(page.canonicalUrl);
  const safeImage = escapeHtmlAttr(page.ogImage);

  // 1. Replace <title> (callback prevents $1/$2 in prices like "$1,950" from being treated as regex backreferences)
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);

  // 2. Replace primary SEO meta tags
  html = replaceMetaContent(html, 'name', 'title', page.title);
  html = replaceMetaContent(html, 'name', 'description', page.description);
  html = replaceMetaContent(html, 'name', 'keywords', page.keywords);
  if (page.robots) {
    html = replaceMetaContent(html, 'name', 'robots', page.robots);
    html = replaceMetaContent(html, 'name', 'googlebot', page.robots);
    html = replaceMetaContent(html, 'name', 'bingbot', page.robots);
  }

  // 3. Replace canonical, hreflang, and image_src links
  html = html.replace(
    /(<link\s+rel="canonical"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="alternate"[^>]*hreflang="en"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="alternate"[^>]*hreflang="x-default"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="image_src"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeImage}${p3}`
  );

  // 4. Remove the secondary homepage emblem og:image block so WhatsApp/LinkedIn/Twitter strictly use this page's primary og:image
  html = html.replace(
    /<!-- Secondary OpenGraph Image:[\s\S]*?(?=<meta property="og:logo")/i,
    () => ''
  );

  // 5. Replace Schema.org microdata (itemprop)
  html = replaceMetaContent(html, 'itemprop', 'name', page.title);
  html = replaceMetaContent(html, 'itemprop', 'description', page.description);
  html = html.replace(
    /(<meta\s+itemprop="image"\s+content=")([^"]*)("[^>]*>)/gi,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeImage}${p3}`
  );

  // 6. Replace OpenGraph tags
  html = replaceMetaContent(html, 'property', 'og:url', page.canonicalUrl);
  html = replaceMetaContent(html, 'property', 'og:title', page.title);
  html = replaceMetaContent(html, 'property', 'og:description', page.description);
  html = html.replace(
    /(<meta\s+property="og:image"[^>]*content=")([^"]*)("[^>]*>)/gi,
    (_m, p1: string, _p2: string, p3: string) => `${p1}${safeImage}${p3}`
  );
  html = replaceMetaContent(html, 'property', 'og:image:url', page.ogImage);
  html = replaceMetaContent(html, 'property', 'og:image:secure_url', page.ogImage);
  html = replaceMetaContent(html, 'property', 'og:image:type', page.ogImageType || 'image/jpeg');
  html = replaceMetaContent(html, 'property', 'og:image:width', page.ogImageWidth || '1200');
  html = replaceMetaContent(html, 'property', 'og:image:height', page.ogImageHeight || '630');
  html = replaceMetaContent(html, 'property', 'og:image:alt', page.ogImageAlt);

  // 7. Replace Twitter / X tags
  html = replaceMetaContent(html, 'name', 'twitter:url', page.canonicalUrl);
  html = replaceMetaContent(html, 'name', 'twitter:title', page.title);
  html = replaceMetaContent(html, 'name', 'twitter:description', page.description);
  html = replaceMetaContent(html, 'name', 'twitter:image', page.ogImage);
  html = replaceMetaContent(html, 'name', 'twitter:image:alt', page.ogImageAlt);

  // 8. Replace Schema.org JSON-LD script block with page-specific structured data
  const jsonLdString = JSON.stringify(page.jsonLd, null, 2).replace(/<\/script>/gi, '<\\/script>');
  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+id="schema-jsonld">[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json" id="schema-jsonld">\n${jsonLdString}\n    </script>`
  );

  return html;
}

function writePrerenderedHtml(distDir: string, relativeDir: string, html: string) {
  const cleanRelative = relativeDir.replace(/^\/+|\/+$/g, '');
  const targetDir = path.join(distDir, cleanRelative);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');

  // Also emit dist/<route>.html so GitHub Pages serves extensionless paths like /explore and
  // /expat/elena.rostova directly with HTTP 200 OK instead of a 301 trailing-slash redirect
  // that clashes with og:url and prevents WhatsApp/Instagram crawlers from rendering previews.
  if (cleanRelative) {
    const flatHtmlPath = path.join(distDir, `${cleanRelative}.html`);
    fs.mkdirSync(path.dirname(flatHtmlPath), { recursive: true });
    fs.writeFileSync(flatHtmlPath, html, 'utf8');
  }
}

function buildStaticViewJsonLd(cfg: StaticPageSeoConfig): Record<string, unknown> {
  const fullUrl = `${PUBLIC_SITE_ORIGIN}${cfg.path}`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'ReFirely Home',
          item: `${PUBLIC_SITE_ORIGIN}/`,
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
            applicationCategory: cfg.view === 'visa-check' ? 'TravelApplication' : 'FinanceApplication',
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
            text: 'A valid multiple-entry U.S. visa (B1/B2, H1B, F1, or Green Card) or Schengen visa unlocks visa-free, Visa on Arrival, or expedited e-Visa access to 35+ destinations—including Mexico (up to 180 days), Costa Rica, Panama, Dominican Republic, Serbia, Montenegro, Albania, Bosnia & Herzegovina, Georgia (90 days), Cyprus, UAE 14-day VoA and Philippines 14-day visa-free (for Indian citizens), Saudi Arabia VoA/e-Visa, and Türkiye e-Visa.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do diplomatic and official passport holders have different visa-free countries?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Many nations negotiate Bilateral Visa Waiver Agreements (BVWA) strictly by booklet class. For example, India’s Ministry of External Affairs separates Diplomatic-Only treaties (34 countries including Portugal, Spain, France, Germany, Italy, Japan, and Malta) from dual-class Diplomatic & Official agreements, while Türkiye’s Special (Green) passport grants Schengen visa-free access.',
          },
        },
      ],
    });
  }

  if (cfg.view === 'fire-calculator') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does international geo-arbitrage reduce my FIRE number?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Your FIRE nest egg equals Annual Living Expenses divided by your Safe Withdrawal Rate (e.g., 25x at 4% SWR). Relocating from a $4,800/month domestic base ($1.44M nest egg) to a $2,400/month overseas haven ($720k nest egg) cuts required capital by 50% and can shave 5 to 12 years off your retirement timeline.',
          },
        },
        {
          '@type': 'Question',
          name: 'What Safe Withdrawal Rate (SWR) should early retirees abroad use?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Standard 30-year FIRE models use 4.0% SWR (25x annual expenses). Early retirees planning a 40-to-50-year horizon abroad often stress-test at 3.5% SWR (28.6x) or 3.25% SWR to account for currency shifts, healthcare inflation, and sequence-of-returns risk.',
          },
        },
        {
          '@type': 'Question',
          name: 'How is Digital Nomad cash runway calculated?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Digital Nomad runway divides your liquid cash buffer by your net monthly cash burn (short-term furnished stay, coworking, and living costs minus any monthly remote work or freelance income).',
          },
        },
      ],
    });
  }

  if (cfg.view === 'become-a-mentor') {
    graph.push(
      {
        '@type': 'Service',
        name: 'Founding Thailand Insider – Verified Expat Mentor Program',
        serviceType: 'Expat Relocation Mentorship Platform',
        provider: {
          '@type': 'Organization',
          name: 'ReFirely',
          url: `${PUBLIC_SITE_ORIGIN}/`,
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
  }

  if (cfg.view === 'community') {
    graph.push({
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
  }

  if (cfg.view === 'digital-passport') {
    graph.push({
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
  }

  if (cfg.view === 'scout') {
    graph.push({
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
  }

  if (cfg.view === 'compare') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Which metrics can I compare side by side across 209 countries on ReFirely?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ReFirely Compare lets you benchmark countries side by side on solo and couple monthly FIRE budgets, 4% SWR nest eggs, turnkey digital nomad burn, retirement and DNV visa thresholds, fiber internet speeds, apartment rents, healthcare, safety, and tax regimes.',
          },
        },
      ],
    });
  }

  if (cfg.view === 'meetups') {
    graph.push({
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
  }

  if (cfg.view === 'iq-quiz') {
    graph.push({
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

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function ensureEmbeddedOgAssets(distDir: string) {
  for (const [relPath, base64Data] of Object.entries(EMBEDDED_OG_ASSETS)) {
    const destPath = path.join(distDir, relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, Buffer.from(base64Data, 'base64'));
  }
}

function main() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const rootIndexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(rootIndexPath)) {
    throw new Error('dist/index.html not found. Run vite build before prerender-seo-pages.ts.');
  }

  ensureEmbeddedOgAssets(distDir);

  const templateHtml = fs.readFileSync(rootIndexPath, 'utf8');
  let generatedCount = 0;

  // 1. Prerender all primary feature pages (/visa-check, /fire-calculator, /explore, /compare, /scout, /digital-passport, /expats, /community, /meetups, /become-a-mentor, /dashboard, /messages)
  const staticViews: StaticPageSeoConfig['view'][] = [
    'visa-check',
    'fire-calculator',
    'explore',
    'compare',
    'scout',
    'digital-passport',
    'community',
    'meetups',
    'become-a-mentor',
    'iq-quiz',
    'dashboard',
    'messages',
  ];

  for (const viewKey of staticViews) {
    const cfg = STATIC_PAGE_SEO[viewKey];
    const cleanDir = cfg.path.replace(/^\/+/, '');
    const isPrivateView = viewKey === 'dashboard' || viewKey === 'messages';
    const pageHtml = injectPageMetadata(templateHtml, {
      outputRelativeDir: cleanDir,
      canonicalUrl: `${PUBLIC_SITE_ORIGIN}${cfg.path}`,
      title: cfg.title,
      description: cfg.description,
      keywords: cfg.keywords,
      ogImage: cfg.ogImage,
      ogImageType: cfg.ogImageType,
      ogImageWidth: cfg.ogImageWidth,
      ogImageHeight: cfg.ogImageHeight,
      ogImageAlt: cfg.ogImageAlt,
      robots: isPrivateView ? 'noindex, follow' : undefined,
      jsonLd: buildStaticViewJsonLd(cfg),
    });
    writePrerenderedHtml(distDir, cleanDir, pageHtml);
    generatedCount++;

    // Also mirror /community -> same SEO as /expats (with canonical pointing to /expats)
    if (viewKey === 'community') {
      writePrerenderedHtml(distDir, 'community', pageHtml);
      generatedCount++;
    }
    // Also mirror /fire -> same SEO as /fire-calculator (with canonical pointing to /fire-calculator)
    if (viewKey === 'fire-calculator') {
      writePrerenderedHtml(distDir, 'fire', pageHtml);
      generatedCount++;
    }
    // Also mirror /quiz -> same SEO as /iq-quiz (with canonical pointing to /iq-quiz)
    if (viewKey === 'iq-quiz') {
      writePrerenderedHtml(distDir, 'quiz', pageHtml);
      generatedCount++;
    }
  }

  // 2. Prerender all featured Visa Check corridor pages (/visa-check/<slug>) with live verdict + exact accessible countries count!
  for (const corridor of FEATURED_VISA_CORRIDORS) {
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

    const accessMatrix = computeGlobalAccessMatrix(
      corridor.originCode,
      passportObj.id,
      heldVisas,
      'tourism'
    );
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
    const keywords = `${verdict.origin.name} to ${verdict.destination.name} visa, ${verdict.origin.name} ${passportObj.label} ${verdict.destination.name}, ${verdict.destination.name} visa requirements 2026${visaSuffix ? `, ${verdict.destination.name} visa free${visaSuffix}` : ''}, ReFirely visa check`;
    const ogImage = isOrdinary
      ? `${PUBLIC_SITE_ORIGIN}/assets/og/visa-check.jpg`
      : `${PUBLIC_SITE_ORIGIN}/assets/og/visa-passports.jpg`;

    const corridorJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'ReFirely Home', item: `${PUBLIC_SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Global Visa Check', item: `${PUBLIC_SITE_ORIGIN}/visa-check` },
            {
              '@type': 'ListItem',
              position: 3,
              name: `${verdict.origin.name} to ${verdict.destination.name} Visa Rules`,
              item: canonicalUrl,
            },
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
                text: `${verdict.headline}. ${verdict.verdictSummary} Holders of this profile have streamlined access to ${accessibleCount} destinations worldwide (${visaFreeCount} visa-free). Always confirm final entry rules on the official ${verdict.destination.name} immigration or embassy portal.`,
              },
            },
          ],
        },
      ],
    };

    const pageHtml = injectPageMetadata(templateHtml, {
      outputRelativeDir: `visa-check/${corridor.slug}`,
      canonicalUrl,
      title,
      description,
      keywords,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageAlt: `${verdict.origin.name} to ${verdict.destination.name} Visa Check (${passportObj.label}) – ReFirely`,
      jsonLd: corridorJsonLd,
    });
    writePrerenderedHtml(distDir, `visa-check/${corridor.slug}`, pageHtml);
    generatedCount++;
  }

  // 3. Prerender all 209 Country Dossier pages (/country/<id>)
  const seenCountryIds = new Set<string>();
  for (const country of INITIAL_COUNTRIES) {
    const id = country.id.trim();
    if (!id || seenCountryIds.has(id)) continue;
    seenCountryIds.add(id);

    const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/country/${encodeURIComponent(id)}`;
    const singleBudget = country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString();
    const coupleBudget = country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString();
    const fireNestEggSingle = Math.round((country.costOfLiving.monthlyBudgetSingleUSD * 12) / 0.04).toLocaleString();
    const fireNestEggCouple = Math.round((country.costOfLiving.monthlyBudgetCoupleUSD * 12) / 0.04).toLocaleString();
    const visaName = country.visa.retirementVisaName;
    const nomadProfile = getCountryNomadProfile(country);
    const nomadBurn = nomadProfile.monthlyNomadBurnUSD.toLocaleString();
    const fiberMbps = nomadProfile.verifiedInternetMbps;
    const dnvName = nomadProfile.remoteWorkVisaName;
    const foodProfile = getCountryGastronomyProfile(country);

    const isThailand = id === 'thailand';
    const title = isThailand
      ? `Retire in Thailand: $${singleBudget}/mo, DTV/LTR & Mentors | ReFirely`
      : `Retire in ${country.name}: $${singleBudget}/mo Cost & Visas | ReFirely`;
    const description = isThailand
      ? `Retire or move to Thailand: $${singleBudget}/mo solo ($${coupleBudget} couple), DTV/LTR/Non-O visas, ${fiberMbps} Mbps fiber & verified Founding Thailand Insider mentors.`
      : `Retire early or live in ${country.name}: $${singleBudget}/mo solo ($${coupleBudget} couple), ${visaName}, $${nomadBurn}/mo nomad burn & ${fiberMbps} Mbps fiber.`;
    const thailandExtraKeywords = isThailand
      ? ', retire in Thailand from India, Thailand DTV visa for Indians, Thailand LTR retirement visa, Indian expats in Bangkok Phuket Chiang Mai, Founding Thailand Insider mentor, Bangkok Sukhumvit condo rent, FEMA LRS remittances Thailand'
      : '';
    const keywords = `retire in ${country.name}, ${country.name} retirement visa, ${visaName}, digital nomad ${country.name}, ${dnvName}, ${country.name} cost of living, ${country.name} monthly cash burn, ${country.name} internet speed Mbps, ${country.name} apartment rent, ${country.name} expat healthcare, ReFirely ${country.name}${thailandExtraKeywords}`;
    const landmarkPhoto = COUNTRY_LANDMARK_PHOTOS[country.id]?.photoUrl;
    const ogImage =
      landmarkPhoto && landmarkPhoto.startsWith('https://')
        ? landmarkPhoto
        : country.imageUrl && country.imageUrl.startsWith('https://')
          ? country.imageUrl
          : `${PUBLIC_SITE_ORIGIN}/assets/og/explore-directory-card.jpg`;

    const countryFaqEntities: Record<string, unknown>[] = [
      {
        '@type': 'Question',
        name: `How much does it cost to retire or live as a digital nomad in ${country.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `A single retiree in ${country.name} spends roughly $${singleBudget}/month (requiring a $${fireNestEggSingle} FIRE nest egg at a 4% Safe Withdrawal Rate), while a retired couple spends about $${coupleBudget}/month ($${fireNestEggCouple} FIRE nest egg). Digital nomads living in turnkey furnished accommodations with coworking spend approximately $${nomadBurn}/month with ${fiberMbps} Mbps average fiber internet.`,
        },
      },
      {
        '@type': 'Question',
        name: `What retirement and digital nomad visas are available for ${country.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Retirees relocating to ${country.name} typically use the ${visaName}${country.visa.minimumIncomeUSD > 0 ? ` (minimum passive income ~$${country.visa.minimumIncomeUSD.toLocaleString()}/month)` : ''}, while remote workers and creators use the ${dnvName} (${nomadProfile.remoteWorkVisaStay}).`,
        },
      },
    ];

    if (isThailand) {
      countryFaqEntities.push(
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

    const countryGraph: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ReFirely Home', item: `${PUBLIC_SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Explore 209 Countries', item: `${PUBLIC_SITE_ORIGIN}/explore` },
          { '@type': 'ListItem', position: 3, name: `${country.name} Retirement & Nomad Guide`, item: canonicalUrl },
        ],
      },
      {
        '@type': 'Place',
        name: `${country.name} Retirement (FIRE) & Digital Nomad Haven`,
        description: country.overview || country.tagline,
        url: canonicalUrl,
        image: ogImage,
        containedInPlace: {
          '@type': 'Place',
          name: country.region,
        },
        additionalProperty: [
          { '@type': 'PropertyValue', name: 'Monthly Cost of Living (Single Retiree USD)', value: country.costOfLiving.monthlyBudgetSingleUSD, unitText: 'USD/month' },
          { '@type': 'PropertyValue', name: 'Monthly Cost of Living (Retiree Couple USD)', value: country.costOfLiving.monthlyBudgetCoupleUSD, unitText: 'USD/month' },
          { '@type': 'PropertyValue', name: 'Required 4% SWR FIRE Nest Egg (Single USD)', value: Math.round((country.costOfLiving.monthlyBudgetSingleUSD * 12) / 0.04), unitText: 'USD' },
          { '@type': 'PropertyValue', name: 'Required 4% SWR FIRE Nest Egg (Couple USD)', value: Math.round((country.costOfLiving.monthlyBudgetCoupleUSD * 12) / 0.04), unitText: 'USD' },
          { '@type': 'PropertyValue', name: 'Monthly Digital Nomad Cash Burn (USD)', value: nomadProfile.monthlyNomadBurnUSD, unitText: 'USD/month' },
          { '@type': 'PropertyValue', name: 'Verified Fiber Internet Speed (Mbps)', value: fiberMbps, unitText: 'Mbps' },
          { '@type': 'PropertyValue', name: 'Primary Passive Retirement Visa Pathway', value: visaName },
          { '@type': 'PropertyValue', name: 'Digital Nomad / Remote Work Visa Pathway', value: dnvName },
          { '@type': 'PropertyValue', name: 'Healthcare Quality Score', value: `${country.lifestyle.healthcareScore}/100` },
          { '@type': 'PropertyValue', name: 'Safety Index Score', value: `${country.lifestyle.safetyScore}/100` },
          { '@type': 'PropertyValue', name: 'Drinking Tap Water Safety', value: foodProfile.costsAndHygiene.waterSafety },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: countryFaqEntities,
      },
    ];

    if (isThailand) {
      countryGraph.push({
        '@type': 'Service',
        name: 'Founding Thailand Insider – 30-Minute Relocation Reality Check Call',
        serviceType: 'Expat Relocation Mentorship (India to Thailand Corridor)',
        provider: {
          '@type': 'Organization',
          name: 'ReFirely',
          url: `${PUBLIC_SITE_ORIGIN}/`,
        },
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

    const countryJsonLd = {
      '@context': 'https://schema.org',
      '@graph': countryGraph,
    };

    const hasCustomHttpsImage = Boolean((landmarkPhoto && landmarkPhoto.startsWith('https://')) || (country.imageUrl && country.imageUrl.startsWith('https://')));
    const pageHtml = injectPageMetadata(templateHtml, {
      outputRelativeDir: `country/${id}`,
      canonicalUrl,
      title,
      description,
      keywords,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: hasCustomHttpsImage ? '1000' : '1200',
      ogImageHeight: hasCustomHttpsImage ? '667' : '630',
      ogImageAlt: isThailand
        ? 'Thailand Retirement (FIRE), DTV/LTR Visas & Verified Founding Thailand Insiders – ReFirely'
        : `${country.name} Retirement (FIRE) & Digital Nomad Guide – ReFirely`,
      jsonLd: countryJsonLd,
    });
    writePrerenderedHtml(distDir, `country/${id}`, pageHtml);
    generatedCount++;
  }

  // 4. Prerender all Expat Profile pages (/expat/<username> and /expat/<id> alias) for all non-guest accounts
  const publicMembers = DEFAULT_ACCOUNTS.filter(acc => acc && acc.id !== 'guest');
  let profilePrerenderCount = 0;

  for (const member of publicMembers) {
    const profile = member.profile;
    const canonicalHandle = (member.username || member.id).trim().toLowerCase();
    if (!canonicalHandle) continue;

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
    const keywords = `${displayName} ReFirely, ${roleLabel}, expat in ${residence}, ${targetHaven} retirement, FIRE community profile, ReFirely verified expat`;

    const knownLanguages =
      isApprovedInsider && insider?.languagesSpoken?.length
        ? Array.from(new Set([...(profile.languagesKnown || []).map(l => l.language), ...insider.languagesSpoken]))
        : (profile.languagesKnown || []).map(l => l.language);

    const profileJsonLd: Record<string, unknown> = {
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
        homeLocation: {
          '@type': 'Place',
          name: residence,
        },
        knowsLanguage: knownLanguages,
      },
    };

    const profileHtml = injectPageMetadata(templateHtml, {
      outputRelativeDir: `expat/${canonicalHandle}`,
      canonicalUrl,
      title,
      description,
      keywords,
      ogImage,
      ogImageType: 'image/jpeg',
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageAlt: `${displayName} – ${roleLabel} (${residence}) on ReFirely`,
      jsonLd: profileJsonLd,
    });

    writePrerenderedHtml(distDir, `expat/${canonicalHandle}`, profileHtml);
    generatedCount++;
    profilePrerenderCount++;

    const idSlug = member.id.trim().toLowerCase();
    if (idSlug && idSlug !== canonicalHandle) {
      writePrerenderedHtml(distDir, `expat/${idSlug}`, profileHtml);
      generatedCount++;
    }
  }

  // 5. Write dist/404.html SPA fallback for GitHub Pages (preserves clean URLs for any dynamic/unlisted path)
  fs.writeFileSync(path.join(distDir, '404.html'), templateHtml, 'utf8');

  console.log(
    `Prerendered ${generatedCount} static SEO HTML pages (primary views, ${FEATURED_VISA_CORRIDORS.length} Visa Check corridors, ${seenCountryIds.size} country dossiers, ${profilePrerenderCount} public member profiles) + 404.html fallback.`
  );
}

main();
