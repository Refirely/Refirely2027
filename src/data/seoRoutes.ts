import type { HeldVisaId } from '../types/visaCheck';

export const PUBLIC_SITE_ORIGIN = 'https://refirely.com';

export interface StaticPageSeoConfig {
  view: 'landing' | 'explore' | 'pricing' | 'dossiers' | 'compare' | 'fire-calculator' | 'scout' | 'visa-check' | 'digital-passport' | 'community' | 'meetups' | 'dashboard' | 'messages' | 'become-a-mentor' | 'iq-quiz' | 'terms' | 'privacy' | 'refund-policy' | 'delivery-policy' | 'about' | 'contact' | 'disclaimer' | 'cookie-policy' | 'methodology';
  path: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  ogImageType: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageAlt: string;
  schemaType: 'WebApplication' | 'CollectionPage' | 'WebPage';
  schemaName: string;
}

export const STATIC_PAGE_SEO: Record<StaticPageSeoConfig['view'], StaticPageSeoConfig> = {
  landing: {
    view: 'landing',
    path: '/',
    title: 'Retire Abroad: Compare Costs, Visas & FIRE Plans | ReFirely',
    description:
      'Compare country retirement costs, visa pathways, healthcare and FIRE targets. Explore destination guides and free tools to plan your move abroad.',
    keywords:
      'where can I retire abroad calculator, retire early abroad (FIRE), FIRE calculator by country, where can I retire with 250k, where can I retire with 500k, 4 percent rule retirement countries, top 12 retirement havens 2026, top 12 digital nomad countries 2026, global visa checker 2026, do I need a visa, visa free countries with US B1 B2 visa, visa free countries with Schengen visa, Indian diplomatic official passport visa free countries, MEA bilateral visa waiver agreement, Turkey green passport visa free countries, retire in Thailand from India, Thailand DTV visa for Indians, Founding Thailand Insider expat mentor, Bangkok Phuket Chiang Mai expats, digital nomad cost of living 2026, nomad cash burn calculator, digital nomad runway simulator, geoarbitrage calculator, Portugal D7 passive income visa, Portugal D8 digital nomad visa, Spain Non-Lucrative Visa NLV, Spain digital nomad visa Beckham law, Thailand DTV visa 5 year, Thailand LTR retirement visa, Costa Rica Pensionado visa, Panama Pensionado visa, Malaysia MM2H DE Rantau visa, Greece FIP 7 percent tax retirement, Italy 7 percent flat tax retiree, France long stay visitor visa retirement, Ecuador Jubilado visa, Uruguay Rentista visa, Bali E33G remote worker visa, Croatia digital nomad visa, Colombia digital nomad visa, Scout and Hop sabbatical trip planner, Global Freedom IQ quiz, geoarbitrage quiz challenge, Freedom Scholar badge, verified expat mentors, expat meetups worldwide',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFirely – Retire Abroad, Compare Costs, Visas & FIRE Plans',
    schemaType: 'WebApplication',
    schemaName: 'Retire Abroad: Compare Costs, Visas & FIRE Plans | ReFirely',
  },
  'visa-check': {
    view: 'visa-check',
    path: '/visa-check',
    title: 'Global Visa Requirements Checker by Passport | ReFirely',
    description:
      'Check visa rules for 205+ countries by passport class (Ordinary, Official, Diplomatic, Special) and held U.S. or Schengen visas with official links.',
    keywords:
      'global visa checker 2026, do I need a visa, check visa requirement by nationality and destination, how many countries can I visit visa free, India to Thailand visa requirements, visa free countries with US B1 B2 visa, visa free countries with Schengen visa, Indian diplomatic official passport visa free countries, MEA bilateral visa waiver agreement, diplomatic vs official passport visa rules, Turkey green passport visa free countries, UK visa Ireland exemption, passport mobility explorer, official embassy visa portal, ReFirely visa check',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/visa-check.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFirely Global Visa Check – Passport Mobility, Bilateral Treaties & US/Schengen Visa Exemptions',
    schemaType: 'WebApplication',
    schemaName: 'ReFirely Global Visa Checker & Bilateral Passport Mobility Explorer',
  },
  explore: {
    view: 'explore',
    path: '/explore',
    title: 'Explore Countries to Retire Abroad & Work Remotely | ReFirely',
    description:
      'Filter and rank 209 countries by monthly retirement budget, nomad cash burn, 4% FIRE nest egg, visa income thresholds, fiber speeds, safety & care.',
    keywords:
      'explore retirement havens, best countries to retire abroad 2026, digital nomad countries ranked, filter countries by monthly budget, cheapest countries to retire early, lowest cost of living countries, fiber internet speeds by country, retirement visa income requirements, digital nomad visa directory, retire in Thailand Portugal Spain Malaysia, ReFirely explore',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/explore-directory-card.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Explore 209 Verified Global Retirement & Digital Nomad Havens on ReFirely',
    schemaType: 'CollectionPage',
    schemaName: 'Explore Countries to Retire Abroad & Work Remotely',
  },
  pricing: {
    view: 'pricing',
    path: '/pricing',
    title: 'Pricing & Membership | ReFIREly',
    description: 'Compare free access, proposed monthly and annual memberships, PDF credits and upcoming one-time country dossiers. Paid checkout is not yet available.',
    keywords: 'ReFIREly pricing, retirement membership, relocation dossiers, PDF credits',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/explore-directory-card.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly country research and membership plans',
    schemaType: 'WebPage',
    schemaName: 'Pricing & Membership',
  },
  dossiers: {
    view: 'dossiers',
    path: '/dossiers',
    title: 'Country Relocation & FIRE PDF Dossiers Store | ReFirely',
    description:
      'Browse illustrated relocation and retirement PDF dossiers for 209 countries and territories. Preview sample chapters free and view multi-currency editions.',
    keywords:
      'retirement country dossiers PDF, relocation ebook store, expat country guide PDF, FIRE relocation dossier, Portugal Spain Thailand retirement PDF, ReFirely dossiers',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/explore-directory-card.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFirely Country Relocation & Retirement PDF Dossiers across 209 Countries',
    schemaType: 'CollectionPage',
    schemaName: 'Country Relocation & FIRE PDF Dossiers Store',
  },
  compare: {
    view: 'compare',
    path: '/compare',
    title: 'Compare Retirement & Nomad Countries Side-by-Side | ReFirely',
    description:
      'Compare any of 209 countries side by side on monthly budgets, nomad burn, retirement & DNV visas, fiber internet, apartment rents, taxes & healthcare.',
    keywords:
      'compare countries to retire abroad, side by side cost of living comparison, Portugal vs Spain retirement, Costa Rica vs Panama retirement, Thailand vs Malaysia retirement, Thailand vs Vietnam expat cost of living, Spain vs Portugal digital nomad, compare retirement visas, compare nomad cash burn, ReFirely compare',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/compare-havens.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Side-by-Side Country Comparison Studio across 209 Havens on ReFirely',
    schemaType: 'WebApplication',
    schemaName: 'Side-by-Side Country Comparison Studio (209 Havens)',
  },
  scout: {
    view: 'scout',
    path: '/scout',
    title: 'Scout & Hop Trip & Schengen 90/180 Planner | ReFirely',
    description:
      'Plan multi-stop relocation scouting trips before moving abroad. Track Schengen 90/180-day visa limits, estimate monthly travel burn & map city routes.',
    keywords:
      'scout and hop trip planner, relocation scouting trip, Schengen 90 180 day visa calculator, slow travel itinerary builder, sabbatical budget planner, test drive retirement abroad, Southeast Asia scouting itinerary, Europe slow travel visa tracker, ReFirely scout',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/scout-hop.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Scout & Hop Multi-Country Sabbatical & Schengen 90/180 Trip Planner on ReFirely',
    schemaType: 'WebApplication',
    schemaName: 'Scout & Hop Multi-Country Sabbatical & Visa Route Planner',
  },
  community: {
    view: 'community',
    path: '/expats',
    title: 'Verified Expats, Mentors & Thailand Insiders | ReFirely',
    description:
      'Connect with verified expats, Founding Thailand Insiders, local scouts & agencies. Filter by In Town This Week, coffee/coworking & book 1:1 mentor calls.',
    keywords:
      'verified expats directory, expat mentors and local scouts, Founding Thailand Insider directory, Indian expats in Thailand Bangkok Phuket Chiang Mai, book Thailand relocation mentor call, verified relocation service agencies, expat coffee coworking meetups, early retirees abroad community, digital nomad network, ReFirely expats',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/expats-meetups.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Verified Expats, Mentors, Local Scouts & Founding Thailand Insiders on ReFirely',
    schemaType: 'CollectionPage',
    schemaName: 'Verified Expats, Mentors, Local Scouts & Thailand Insiders Directory',
  },
  meetups: {
    view: 'meetups',
    path: '/meetups',
    title: 'Worldwide Expat, FIRE & Digital Nomad Meetups | ReFirely',
    description:
      'Discover and RSVP to expat coffee socials, scouting dinners, and virtual meetups in Portugal, Spain, Thailand, Costa Rica, Panama, Malaysia & beyond.',
    keywords:
      'expat meetups worldwide, digital nomad meetups, early retiree coffee socials, Bangkok Chiang Mai Phuket expat meetups, Lisbon Valencia expat events, relocation networking, ReFirely meetups',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/meetups.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Worldwide Expat, Early Retiree & Digital Nomad Meetups on ReFirely',
    schemaType: 'CollectionPage',
    schemaName: 'Worldwide Expat, Retiree & Digital Nomad Meetups',
  },
  'fire-calculator': {
    view: 'fire-calculator',
    path: '/fire-calculator',
    title: 'FIRE Calculator for Retiring Abroad | ReFirely',
    description:
      'Estimate your international FIRE portfolio across 209 countries. See 4% rule assumptions, inflation, currency & worked examples plus nomad runway.',
    keywords:
      'FIRE calculator abroad, international FIRE calculator, where can I retire right now calculator, geoarbitrage calculator, 4 percent rule retirement abroad, retire early abroad calculator, FIRE calculator India to Thailand, FIRE number by country, countries close to FIRE retirement, 10 year inflation stress test retirement, digital nomad runway calculator, monthly cash burn simulator, safe withdrawal rate SWR calculator, early retirement overseas, ReFirely FIRE calculator',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/fire-calculator.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'FIRE Calculator Abroad & International Geo-Arbitrage Engine on ReFirely',
    schemaType: 'WebApplication',
    schemaName: 'ReFirely FIRE Calculator Abroad & International Geo-Arbitrage Engine',
  },
  dashboard: {
    view: 'dashboard',
    path: '/dashboard',
    title: 'Member Relocation Dashboard & FIRE Hub | ReFirely',
    description:
      'Track your saved retirement havens, Top 10 Freedom Map matches, relocation checklist, private country research journal, portfolio & expat badges.',
    keywords:
      'expat relocation dashboard, saved retirement countries, relocation checklist tracker, personal FIRE portfolio hub, country research journal, ReFirely member dashboard',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/fire-calculator.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFirely Member Relocation Dashboard & Portfolio Hub',
    schemaType: 'WebApplication',
    schemaName: 'ReFirely Member Relocation Dashboard & Portfolio Hub',
  },
  messages: {
    view: 'messages',
    path: '/messages',
    title: 'Direct Expat Messaging & Connections | ReFirely',
    description:
      'Message verified expats, early retirees, and digital nomads directly on ReFirely to swap neighborhood tips, visa experiences, and scouting advice.',
    keywords: 'expat messaging, connect with expats abroad, relocation peer network, ReFirely messages',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/expats-meetups.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Direct Expat Messaging on ReFirely',
    schemaType: 'WebPage',
    schemaName: 'Direct Expat Messaging & Relocation Connections',
  },
  'digital-passport': {
    view: 'digital-passport',
    path: '/digital-passport',
    title: 'Digital Passport & Travel Stamp Studio | ReFirely',
    description:
      'Create a custom Digital Passport booklet with authentic nationality covers, visa foils, entry & exit immigration stamps, PDF export & shareable cards.',
    keywords:
      'digital passport generator, custom immigration stamps generator, virtual passport booklet, travel stamp collection, expat visa tracker, passport cover by nationality, PDF passport booklet download, ReFirely digital passport',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/visa-passports.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFirely Interactive Digital Passport Booklet & Immigration Stamp Generator',
    schemaType: 'WebApplication',
    schemaName: 'ReFirely Interactive Digital Passport & Immigration Stamp Generator',
  },
  'become-a-mentor': {
    view: 'become-a-mentor',
    path: '/become-a-mentor',
    title: 'Become a Founding Thailand Insider (Expat Mentor) | ReFirely',
    description:
      'Living in Bangkok, Phuket, or Chiang Mai? Apply in 2 minutes to become a Founding Thailand Insider, earn a permanent badge & ₹1,500 per 30-min call.',
    keywords:
      'Thailand expat mentor, Founding Thailand Insider, India to Thailand relocation mentor, Indian expats in Bangkok Sukhumvit Silom Ari, Indian expats in Phuket Bang Tao Rawai, Indian expats in Chiang Mai Nimman, Thailand DTV visa mentor, Thailand LTR Non-O visa guide, FEMA LRS remittances Thailand, earn as expat mentor Thailand, ReFirely become a mentor',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/become-a-mentor.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Become a Founding Thailand Insider (Verified Expat Mentor) on ReFirely',
    schemaType: 'WebPage',
    schemaName: 'Become a Founding Thailand Insider – ReFirely Expat Mentor Application',
  },
  'iq-quiz': {
    view: 'iq-quiz',
    path: '/iq-quiz',
    title: 'Global Freedom IQ Quiz: Test FIRE & Visas | ReFirely',
    description:
      'Take our free 10-question Global Freedom IQ challenge on geoarbitrage, visas, taxes & FIRE in 90 seconds. Earn the Freedom Scholar badge & challenge friends.',
    keywords:
      'global freedom iq quiz, geoarbitrage quiz, fire retirement quiz, digital nomad visa quiz, schengen 90 180 rule quiz, expat tax quiz, freedom scholar badge, refirely quiz, refirely iq challenge',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/global-freedom-iq-challenge.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: "What's Your Global Freedom IQ? – ReFirely 10-Question Geoarbitrage, Visa & FIRE Challenge",
    schemaType: 'WebApplication',
    schemaName: 'ReFirely Global Freedom IQ Interactive Challenge',
  },
  terms: {
    view: 'terms',
    path: '/terms',
    title: 'Terms and Conditions | ReFIREly',
    description:
      'Terms and conditions governing use of ReFIREly, free relocation research tools, member accounts, and planned digital PDF country dossier purchases.',
    keywords: 'ReFIREly terms and conditions, digital dossier license, terms of service',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Terms and Conditions',
    schemaType: 'WebPage',
    schemaName: 'Terms and Conditions',
  },
  privacy: {
    view: 'privacy',
    path: '/privacy',
    title: 'Privacy Policy | ReFIREly',
    description:
      'How ReFIREly collects, uses, stores, and protects personal information across Firebase Authentication, Cloud Firestore, Google services, and planned Razorpay payments.',
    keywords: 'ReFIREly privacy policy, data protection, GDPR, DPDP',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Privacy Policy',
    schemaType: 'WebPage',
    schemaName: 'Privacy Policy',
  },
  'refund-policy': {
    view: 'refund-policy',
    path: '/refund-policy',
    title: 'Refund and Cancellation Policy | ReFIREly',
    description:
      'ReFIREly refund and cancellation policy for digital PDF retirement and relocation dossiers, duplicate payments, failed delivery, and consumer rights.',
    keywords: 'ReFIREly refund policy, cancellation policy, digital PDF downloads',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Refund and Cancellation Policy',
    schemaType: 'WebPage',
    schemaName: 'Refund and Cancellation Policy',
  },
  'delivery-policy': {
    view: 'delivery-policy',
    path: '/delivery-policy',
    title: 'Digital Product Delivery Policy | ReFIREly',
    description:
      'How ReFIREly delivers digital PDF country retirement and relocation dossiers electronically with no physical shipping.',
    keywords: 'ReFIREly digital delivery policy, PDF download delivery',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Digital Product Delivery Policy',
    schemaType: 'WebPage',
    schemaName: 'Digital Product Delivery Policy',
  },
  about: {
    view: 'about',
    path: '/about',
    title: 'About Us | ReFIREly',
    description:
      'Learn about ReFIREly, an independent relocation and retirement research platform operated by V SREE LAKSHMI as an Indian sole proprietorship.',
    keywords: 'about ReFIREly, V SREE LAKSHMI, retirement relocation research platform',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'About ReFIREly',
    schemaType: 'WebPage',
    schemaName: 'About ReFIREly',
  },
  contact: {
    view: 'contact',
    path: '/contact',
    title: 'Contact Us | ReFIREly',
    description:
      'Contact ReFIREly customer support and Grievance Officer V SREE LAKSHMI via email, phone, WhatsApp, or postal mail in Kadapa, Andhra Pradesh, India.',
    keywords: 'contact ReFIREly, customer support, grievance officer, hola@refirely.com',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Contact ReFIREly',
    schemaType: 'WebPage',
    schemaName: 'Contact Us',
  },
  disclaimer: {
    view: 'disclaimer',
    path: '/disclaimer',
    title: 'Financial, Tax, Legal & Immigration Disclaimer | ReFIREly',
    description:
      'Important disclaimer explaining the informational limits of ReFIREly calculators, visa rules, tax summaries, healthcare notes, safety scores, and PDF dossiers.',
    keywords: 'ReFIREly disclaimer, financial disclaimer, immigration disclaimer, tax disclaimer',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Disclaimer',
    schemaType: 'WebPage',
    schemaName: 'Financial, Tax, Legal and Immigration Disclaimer',
  },
  'cookie-policy': {
    view: 'cookie-policy',
    path: '/cookie-policy',
    title: 'Cookie Policy | ReFIREly',
    description:
      'Transparent breakdown of cookies, local storage, session storage, Firebase authentication tokens, Google Analytics 4, GTM, and Google Ads tags used on ReFIREly.',
    keywords: 'ReFIREly cookie policy, analytics cookies, localStorage',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Cookie Policy',
    schemaType: 'WebPage',
    schemaName: 'Cookie Policy',
  },
  methodology: {
    view: 'methodology',
    path: '/methodology',
    title: 'Data Sources and Methodology | ReFIREly',
    description:
      'How ReFIREly compiles country costs, exchange rates, visa requirements, healthcare/safety indicators, and FIRE projections across 209 destinations.',
    keywords: 'ReFIREly methodology, data sources, FIRE calculation methodology',
    ogImage: `${PUBLIC_SITE_ORIGIN}/assets/og/home-hero.jpg`,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ReFIREly Data Sources and Methodology',
    schemaType: 'WebPage',
    schemaName: 'Data Sources and Methodology',
  },
};

export interface FeaturedVisaCorridor {
  slug: string;
  originCode: string;
  destinationCode: string;
  passportTypeId?: string;
  heldVisas?: HeldVisaId[];
  priority: string;
}

export const FEATURED_VISA_CORRIDORS: FeaturedVisaCorridor[] = [
  // Popular ordinary passport travel, Top 12 Retirement Haven & Top 12 Nomad corridors
  { slug: 'in-to-th', originCode: 'IN', destinationCode: 'TH', priority: '0.95' },
  { slug: 'in-to-pt', originCode: 'IN', destinationCode: 'PT', priority: '0.85' },
  { slug: 'in-to-ae', originCode: 'IN', destinationCode: 'AE', priority: '0.85' },
  { slug: 'in-to-sg', originCode: 'IN', destinationCode: 'SG', priority: '0.9' },
  { slug: 'in-to-jp', originCode: 'IN', destinationCode: 'JP', priority: '0.85' },
  { slug: 'in-to-gb', originCode: 'IN', destinationCode: 'GB', priority: '0.85' },
  { slug: 'in-to-us', originCode: 'IN', destinationCode: 'US', priority: '0.85' },
  { slug: 'in-to-ca', originCode: 'IN', destinationCode: 'CA', priority: '0.85' },
  { slug: 'in-to-au', originCode: 'IN', destinationCode: 'AU', priority: '0.85' },
  { slug: 'in-to-de', originCode: 'IN', destinationCode: 'DE', priority: '0.85' },
  { slug: 'in-to-fr', originCode: 'IN', destinationCode: 'FR', priority: '0.85' },
  { slug: 'in-to-ch', originCode: 'IN', destinationCode: 'CH', priority: '0.85' },
  { slug: 'in-to-es', originCode: 'IN', destinationCode: 'ES', priority: '0.85' },
  { slug: 'in-to-vn', originCode: 'IN', destinationCode: 'VN', priority: '0.9' },
  { slug: 'in-to-my', originCode: 'IN', destinationCode: 'MY', priority: '0.9' },
  { slug: 'in-to-id', originCode: 'IN', destinationCode: 'ID', priority: '0.9' },
  { slug: 'in-to-lk', originCode: 'IN', destinationCode: 'LK', priority: '0.85' },
  { slug: 'in-to-mv', originCode: 'IN', destinationCode: 'MV', priority: '0.85' },
  { slug: 'in-to-tr', originCode: 'IN', destinationCode: 'TR', priority: '0.85' },
  { slug: 'in-to-ge', originCode: 'IN', destinationCode: 'GE', priority: '0.85' },
  { slug: 'in-to-cr', originCode: 'IN', destinationCode: 'CR', priority: '0.85' },
  { slug: 'in-to-pa', originCode: 'IN', destinationCode: 'PA', priority: '0.85' },
  { slug: 'in-to-gr', originCode: 'IN', destinationCode: 'GR', priority: '0.85' },
  { slug: 'in-to-it', originCode: 'IN', destinationCode: 'IT', priority: '0.85' },
  { slug: 'us-to-pt', originCode: 'US', destinationCode: 'PT', priority: '0.9' },
  { slug: 'us-to-es', originCode: 'US', destinationCode: 'ES', priority: '0.9' },
  { slug: 'us-to-th', originCode: 'US', destinationCode: 'TH', priority: '0.9' },
  { slug: 'us-to-mx', originCode: 'US', destinationCode: 'MX', priority: '0.9' },
  { slug: 'us-to-jp', originCode: 'US', destinationCode: 'JP', priority: '0.85' },
  { slug: 'us-to-gb', originCode: 'US', destinationCode: 'GB', priority: '0.85' },
  { slug: 'us-to-au', originCode: 'US', destinationCode: 'AU', priority: '0.85' },
  { slug: 'us-to-de', originCode: 'US', destinationCode: 'DE', priority: '0.85' },
  { slug: 'us-to-cr', originCode: 'US', destinationCode: 'CR', priority: '0.9' },
  { slug: 'us-to-pa', originCode: 'US', destinationCode: 'PA', priority: '0.9' },
  { slug: 'us-to-my', originCode: 'US', destinationCode: 'MY', priority: '0.9' },
  { slug: 'us-to-gr', originCode: 'US', destinationCode: 'GR', priority: '0.9' },
  { slug: 'us-to-it', originCode: 'US', destinationCode: 'IT', priority: '0.9' },
  { slug: 'us-to-fr', originCode: 'US', destinationCode: 'FR', priority: '0.9' },
  { slug: 'us-to-ec', originCode: 'US', destinationCode: 'EC', priority: '0.85' },
  { slug: 'us-to-uy', originCode: 'US', destinationCode: 'UY', priority: '0.85' },
  { slug: 'us-to-id', originCode: 'US', destinationCode: 'ID', priority: '0.9' },
  { slug: 'us-to-co', originCode: 'US', destinationCode: 'CO', priority: '0.85' },
  { slug: 'us-to-hr', originCode: 'US', destinationCode: 'HR', priority: '0.85' },
  { slug: 'us-to-vn', originCode: 'US', destinationCode: 'VN', priority: '0.85' },
  { slug: 'us-to-ae', originCode: 'US', destinationCode: 'AE', priority: '0.85' },
  { slug: 'gb-to-pt', originCode: 'GB', destinationCode: 'PT', priority: '0.85' },
  { slug: 'gb-to-es', originCode: 'GB', destinationCode: 'ES', priority: '0.85' },
  { slug: 'gb-to-th', originCode: 'GB', destinationCode: 'TH', priority: '0.85' },
  { slug: 'gb-to-cr', originCode: 'GB', destinationCode: 'CR', priority: '0.85' },
  { slug: 'gb-to-my', originCode: 'GB', destinationCode: 'MY', priority: '0.85' },
  { slug: 'gb-to-au', originCode: 'GB', destinationCode: 'AU', priority: '0.85' },
  { slug: 'gb-to-jp', originCode: 'GB', destinationCode: 'JP', priority: '0.85' },
  { slug: 'ca-to-pt', originCode: 'CA', destinationCode: 'PT', priority: '0.85' },
  { slug: 'ca-to-mx', originCode: 'CA', destinationCode: 'MX', priority: '0.85' },
  { slug: 'ca-to-cr', originCode: 'CA', destinationCode: 'CR', priority: '0.85' },
  { slug: 'ca-to-th', originCode: 'CA', destinationCode: 'TH', priority: '0.85' },
  { slug: 'au-to-id', originCode: 'AU', destinationCode: 'ID', priority: '0.85' },
  { slug: 'au-to-th', originCode: 'AU', destinationCode: 'TH', priority: '0.85' },
  { slug: 'au-to-jp', originCode: 'AU', destinationCode: 'JP', priority: '0.85' },
  { slug: 'sg-to-th', originCode: 'SG', destinationCode: 'TH', priority: '0.85' },
  { slug: 'sg-to-jp', originCode: 'SG', destinationCode: 'JP', priority: '0.85' },
  { slug: 'ph-to-jp', originCode: 'PH', destinationCode: 'JP', priority: '0.85' },
  { slug: 'ph-to-th', originCode: 'PH', destinationCode: 'TH', priority: '0.85' },
  // High-intent US B1/B2 & Schengen third-country visa exemption corridors
  { slug: 'in-to-mx-us-visa', originCode: 'IN', destinationCode: 'MX', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-cr-us-visa', originCode: 'IN', destinationCode: 'CR', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-pa-us-visa', originCode: 'IN', destinationCode: 'PA', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-co-us-visa', originCode: 'IN', destinationCode: 'CO', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-ae-us-visa', originCode: 'IN', destinationCode: 'AE', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-ph-us-visa', originCode: 'IN', destinationCode: 'PH', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'in-to-ge-schengen-visa', originCode: 'IN', destinationCode: 'GE', heldVisas: ['schengen_visa'], priority: '0.9' },
  { slug: 'in-to-cy-schengen-visa', originCode: 'IN', destinationCode: 'CY', heldVisas: ['schengen_visa'], priority: '0.9' },
  { slug: 'in-to-rs-schengen-visa', originCode: 'IN', destinationCode: 'RS', heldVisas: ['schengen_visa'], priority: '0.9' },
  { slug: 'in-to-tr-us-visa', originCode: 'IN', destinationCode: 'TR', heldVisas: ['us_visa'], priority: '0.9' },
  { slug: 'ph-to-mx-us-visa', originCode: 'PH', destinationCode: 'MX', heldVisas: ['us_visa'], priority: '0.85' },
  { slug: 'cn-to-mx-us-visa', originCode: 'CN', destinationCode: 'MX', heldVisas: ['us_visa'], priority: '0.85' },
  // Diplomatic, Official & Special Passport Bilateral Visa Waiver Agreement (BVWA) corridors
  { slug: 'in-to-pt-diplomatic', originCode: 'IN', destinationCode: 'PT', passportTypeId: 'in_diplomatic', priority: '0.9' },
  { slug: 'in-to-pt-official', originCode: 'IN', destinationCode: 'PT', passportTypeId: 'in_official', priority: '0.9' },
  { slug: 'in-to-de-diplomatic', originCode: 'IN', destinationCode: 'DE', passportTypeId: 'in_diplomatic', priority: '0.85' },
  { slug: 'in-to-fr-diplomatic', originCode: 'IN', destinationCode: 'FR', passportTypeId: 'in_diplomatic', priority: '0.85' },
  { slug: 'in-to-jp-diplomatic', originCode: 'IN', destinationCode: 'JP', passportTypeId: 'in_diplomatic', priority: '0.85' },
  { slug: 'in-to-sg-official', originCode: 'IN', destinationCode: 'SG', passportTypeId: 'in_official', priority: '0.85' },
  { slug: 'in-to-ae-official', originCode: 'IN', destinationCode: 'AE', passportTypeId: 'in_official', priority: '0.85' },
  { slug: 'tr-to-de-special', originCode: 'TR', destinationCode: 'DE', passportTypeId: 'tr_special', priority: '0.85' },
  { slug: 'cn-to-fr-diplomatic', originCode: 'CN', destinationCode: 'FR', passportTypeId: 'cn_diplomatic', priority: '0.85' },
];

export function findFeaturedVisaCorridorBySlug(slug: string): FeaturedVisaCorridor | undefined {
  const clean = slug.trim().toLowerCase();
  return FEATURED_VISA_CORRIDORS.find(c => c.slug === clean);
}

export function findMatchingFeaturedVisaSlug(params: {
  originCode: string;
  destinationCode: string;
  passportTypeId?: string;
  isDefaultPassport?: boolean;
  heldVisas?: string[];
}): string | undefined {
  const origin = params.originCode.toUpperCase();
  const dest = params.destinationCode.toUpperCase();
  const visasKey = [...(params.heldVisas || [])].sort().join(',');
  const passport = params.isDefaultPassport ? '' : (params.passportTypeId || '');

  const match = FEATURED_VISA_CORRIDORS.find(c => {
    if (c.originCode !== origin || c.destinationCode !== dest) return false;
    const cVisasKey = [...(c.heldVisas || [])].sort().join(',');
    const cPassport = c.passportTypeId || '';
    return cVisasKey === visasKey && cPassport === passport;
  });
  return match?.slug;
}

export function getCountrySeoCopy(params: {
  id: string;
  name: string;
  singleBudget: string;
  coupleBudget: string;
  visaName: string;
  nomadBurn: string;
  fiberMbps: number;
}): { title: string; description: string } {
  const { id, name, singleBudget, coupleBudget, visaName, nomadBurn, fiberMbps } = params;

  switch (id.toLowerCase()) {
    case 'portugal':
      return {
        title: 'Retire in Portugal: Costs, D7 Visa & Taxes | ReFirely',
        description:
          'Explore Portugal retirement budgets for singles and couples, D7 & D8 visa routes, healthcare, taxes and city comparisons with source links and updated data.',
      };
    case 'spain':
      return {
        title: 'Retire in Spain: Costs, Visas & Taxes | ReFirely',
        description:
          'Explore Spain retirement budgets for singles and couples, Non-Lucrative & Digital Nomad visas, healthcare, taxes and city comparisons with updated data.',
      };
    case 'thailand':
      return {
        title: 'Retire in Thailand: Costs, Visas & Retirement Guide | ReFirely',
        description:
          'Explore Thailand retirement budgets, DTV, LTR & Non-O visas, healthcare, taxes, fiber speeds and verified Founding Thailand Insider mentors.',
      };
    default:
      return {
        title: `Retire in ${name}: $${singleBudget}/mo, Visas & Costs | ReFirely`,
        description: `Explore ${name} retirement budgets ($${singleBudget}/mo solo, $${coupleBudget} couple), ${visaName}, healthcare, taxes, $${nomadBurn}/mo nomad burn & ${fiberMbps} Mbps fiber.`,
      };
  }
}

