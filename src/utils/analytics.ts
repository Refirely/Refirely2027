import { Country, ViewState } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Resolve Google Analytics 4 Measurement ID (G-BF5ZNE0F65)
export const GA_MEASUREMENT_ID: string =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() ||
  (firebaseConfig.measurementId as string | undefined)?.trim() ||
  'G-BF5ZNE0F65';

export const GOOGLE_ADS_ID = 'AW-18574633773';
export const GOOGLE_ADS_SIGNUP_CONVERSION_SEND_TO = 'AW-18574633773/IK3tCK-S9rgdEK3WiZlF';
export const GOOGLE_ADS_SIGNUP_V5_CONVERSION_SEND_TO = 'AW-18574633773/UPbaCMTs4c0dEK3WiZlF';

let isGaInitialized = false;
let lastTrackedPagePath: string | null = null;
const trackedSignupTransactions = new Set<string>();

/**
 * Ensures Google Analytics 4 & Google Ads (gtag.js) are available on window.
 */
export function initGoogleAnalytics(): void {
  if (typeof window === 'undefined' || isGaInitialized) return;
  if (!GA_MEASUREMENT_ID || !GA_MEASUREMENT_ID.startsWith('G-')) {
    return;
  }

  isGaInitialized = true;

  // Ensure dataLayer and gtag function exist
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }

  // Inject the async gtag.js script if not already present in index.html
  const existingScript = document.querySelector(
    `script[src*="googletagmanager.com/gtag/js"]`
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GA_MEASUREMENT_ID
    )}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
    window.gtag('config', GOOGLE_ADS_ID);
  }
}

/**
 * Tracks virtual SPA pageviews across all views and Country Dossiers (deduplicated per route).
 */
export function trackPageView(
  view: ViewState,
  selectedCountry?: Country | null
): void {
  if (typeof window === 'undefined') return;
  initGoogleAnalytics();

  if (!window.gtag || !GA_MEASUREMENT_ID) return;

  const pagePath =
    view === 'country-detail' && selectedCountry
      ? `/country/${encodeURIComponent(selectedCountry.id)}`
      : view === 'dossier-pdf' && selectedCountry
      ? `/dossier/${encodeURIComponent(selectedCountry.id)}`
      : view === 'landing'
      ? '/'
      : view === 'visa-check' && typeof window !== 'undefined' && window.location.pathname.startsWith('/visa-check')
      ? `${window.location.pathname}${window.location.search}`
      : view === 'community'
      ? '/expats'
      : view === 'public-profile'
      ? `${window.location.pathname}${window.location.search || '/expats'}`
      : `/${encodeURIComponent(view)}`;

  // Avoid duplicate page_view hits when state updates (e.g. persona toggle or data hydration) keep the same route
  if (lastTrackedPagePath === pagePath) {
    return;
  }
  lastTrackedPagePath = pagePath;

  const pageTitle = document.title;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'virtual_pageview',
    page_title: pageTitle,
    page_location: window.location.href,
    page_path: pagePath,
    view_name: view,
    country_id: selectedCountry?.id || undefined,
    country_name: selectedCountry?.name || undefined,
  });

  window.gtag('event', 'page_view', {
    page_title: pageTitle,
    page_location: window.location.href,
    page_path: pagePath,
    view_name: view,
    country_id: selectedCountry?.id || undefined,
    country_name: selectedCountry?.name || undefined,
  });
}

/**
 * Fires deduplicated GA4 `sign_up`, Google Ads `conversion` (with unique transaction_id),
 * and GTM `dataLayer` signup events, plus pushes `?signup=success` for URL-based GTM triggers.
 */
export function trackSignupConversion(params: {
  method: 'Google' | 'Email';
  userId?: string;
  source?: string;
  pushSignupSuccessUrl?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  initGoogleAnalytics();

  const rawId = (params.userId || `${params.method}-${Date.now()}`).trim();
  const transactionId = `signup_${rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64)}`;
  const storageKey = `refirely_ads_signup_conv_${transactionId}`;

  if (trackedSignupTransactions.has(transactionId)) return;
  try {
    if (window.sessionStorage.getItem(storageKey) === '1') {
      trackedSignupTransactions.add(transactionId);
      return;
    }
    window.sessionStorage.setItem(storageKey, '1');
  } catch {
    // Ignore restricted storage contexts
  }
  trackedSignupTransactions.add(transactionId);

  const source = params.source || 'web';

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'sign_up', {
      method: params.method,
      signup_source: source,
      transaction_id: transactionId,
    });
    window.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_SIGNUP_CONVERSION_SEND_TO,
      transaction_id: transactionId,
    });
    window.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_SIGNUP_V5_CONVERSION_SEND_TO,
      value: 1.0,
      currency: 'INR',
      transaction_id: transactionId,
    });
  }

  // Push structured event for Google Tag Manager (GTM-N9HJNPS6) triggers
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'sign_up',
    signup_method: params.method,
    signup_source: source,
    transaction_id: transactionId,
  });

  if (params.pushSignupSuccessUrl !== false) {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('signup') !== 'success') {
        url.searchParams.set('signup', 'success');
        window.history.pushState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // Ignore if history push is restricted in iframe
    }
  }
}

/**
 * Tracks custom user interaction events (e.g. Dossier Tab switches, PDF exports, Affiliate clicks).
 */
export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === 'undefined') return;
  initGoogleAnalytics();

  if (!window.gtag || !GA_MEASUREMENT_ID) return;

  window.gtag('event', eventName, params || {});
}
