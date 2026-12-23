import type {
  DossierCurrency,
  DossierPricingTierId,
  DossierPricingTierConfig,
  DossierStoreSettings,
  DossierProductStatus,
  DossierAccessMode,
} from '../types/dossierCatalog';

/** Authoritative Firestore document / collection paths. */
export const DOSSIER_STORE_SETTINGS_COLLECTION = 'platformSettings';
export const DOSSIER_STORE_SETTINGS_DOC_ID = 'dossierStore';
export const DOSSIER_STORE_SETTINGS_PATH = `${DOSSIER_STORE_SETTINGS_COLLECTION}/${DOSSIER_STORE_SETTINGS_DOC_ID}`;

export const DOSSIER_CATALOG_COLLECTION = 'dossierCatalog';

export const DOSSIER_ADMIN_NOTES_COLLECTION = 'adminData';
export const DOSSIER_ADMIN_NOTES_DOC_ID = 'dossierNotes';
export const DOSSIER_ADMIN_NOTES_PATH = `${DOSSIER_ADMIN_NOTES_COLLECTION}/${DOSSIER_ADMIN_NOTES_DOC_ID}`;

/**
 * Shared payload bounds synchronized across frontend sanitizers,
 * `firebase-blueprint.json`, and `firestore.rules`.
 */
export const DOSSIER_FIELD_LIMITS = {
  maxPrice: 1_000_000,
  maxSortOrder: 100_000,
  maxTierLabelLength: 60,
  maxTierDescLength: 200,
  maxEditionLabelLength: 80,
  maxBadgeLabelLength: 40,
  maxPromoLabelLength: 80,
  maxUpdatedAtLength: 40,
  maxUpdatedByLength: 150,
  maxAdminNoteLength: 2000,
  maxBatchSize: 400,
} as const;

export const DOSSIER_CURRENCIES: DossierCurrency[] = ['INR', 'USD', 'EUR'];

export const DOSSIER_STATUSES: DossierProductStatus[] = [
  'draft',
  'published',
  'disabled',
];

export const DOSSIER_ACCESS_MODES: DossierAccessMode[] = [
  'public_free',
  'registered_free',
  'paid_premium',
  'preview_only',
];

export const DOSSIER_PRICING_TIER_IDS: DossierPricingTierId[] = [
  'standard',
  'premium',
  'master',
];

export const DOSSIER_CURRENCY_META: Record<
  DossierCurrency,
  { code: DossierCurrency; symbol: string; label: string; locale: string; fractionDigits: number }
> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    locale: 'en-IN',
    fractionDigits: 0,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    locale: 'en-US',
    fractionDigits: 2,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    locale: 'en-IE',
    fractionDigits: 2,
  },
};

export const DOSSIER_STATUS_META: Record<
  DossierProductStatus,
  { label: string; description: string }
> = {
  draft: {
    label: 'Draft',
    description: 'Hidden from the public /dossiers storefront while preparing or reviewing.',
  },
  published: {
    label: 'Published',
    description: 'Visible on the public /dossiers storefront under its active access mode.',
  },
  disabled: {
    label: 'Disabled',
    description: 'Hidden from the public storefront and full dossier downloads are unavailable.',
  },
};

export const DOSSIER_ACCESS_MODE_META: Record<
  DossierAccessMode,
  { label: string; shortLabel: string; description: string }
> = {
  public_free: {
    label: 'Public Free',
    shortLabel: 'Public Free',
    description: 'Anyone can download the full PDF dossier without signing in.',
  },
  registered_free: {
    label: 'Registered Users Free',
    shortLabel: 'Member Free',
    description: 'Signed-in members can download for free; guests get free preview & index PDFs.',
  },
  paid_premium: {
    label: 'Paid Premium',
    shortLabel: 'Paid',
    description: 'Displays tier/custom pricing with free preview & index PDFs (checkout held until Razorpay launches).',
  },
  preview_only: {
    label: 'Preview Only',
    shortLabel: 'Preview Only',
    description: 'Only the free 1-page Contents Index and Illustrated Preview PDFs are available.',
  },
};

/** Editable initial pricing tiers (independent INR, USD, and EUR values). */
export const DEFAULT_DOSSIER_PRICING_TIERS: Record<
  DossierPricingTierId,
  DossierPricingTierConfig
> = {
  standard: {
    id: 'standard',
    label: 'Standard',
    description: 'Complete destination research dossier PDF edition.',
    prices: {
      INR: 999,
      USD: 14.99,
      EUR: 14.99,
    },
  },
  premium: {
    id: 'premium',
    label: 'Premium',
    description: 'Expanded relocation dossier edition with deep-dive planning guides.',
    prices: {
      INR: 1499,
      USD: 24.99,
      EUR: 24.99,
    },
  },
  master: {
    id: 'master',
    label: 'Master',
    description: 'Flagship comprehensive master edition with full advisory appendices.',
    prices: {
      INR: 2499,
      USD: 34.99,
      EUR: 34.99,
    },
  },
};

/**
 * Default global storefront settings.
 * - All 209 countries default to `published` so they appear on `/dossiers` immediately
 *   (individual titles can be moved to `draft` or `disabled` in Admin).
 * - Default access mode is `registered_free` to preserve current live member free PDF access.
 * - `checkoutEnabled` stays `false` until Razorpay verification & server fulfilment launch.
 */
export const DEFAULT_DOSSIER_STORE_SETTINGS: DossierStoreSettings = {
  id: 'dossierStore',
  defaultCurrency: 'INR',
  storefrontEnabled: true,
  checkoutEnabled: false,
  defaultStatus: 'published',
  defaultAccessMode: 'registered_free',
  defaultTierId: 'standard',
  pricingTiers: DEFAULT_DOSSIER_PRICING_TIERS,
  globalPromo: {
    enabled: false,
    makeAllFree: false,
    discountPercent: 0,
  },
  updatedAt: '2026-12-23T00:00:00.000Z',
};
