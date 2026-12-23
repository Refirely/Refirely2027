import type { Country } from './index';

export type DossierCurrency = 'INR' | 'USD' | 'EUR';

export type DossierProductStatus = 'draft' | 'published' | 'disabled';

export type DossierAccessMode =
  | 'public_free'
  | 'registered_free'
  | 'paid_premium'
  | 'preview_only';

export type DossierPricingTierId = 'standard' | 'premium' | 'master';

export type DossierTierSelection = DossierPricingTierId | 'custom';

export interface CurrencyPriceMap {
  INR: number;
  USD: number;
  EUR: number;
}

export interface OptionalCurrencyPriceMap {
  INR?: number;
  USD?: number;
  EUR?: number;
}

export interface DossierPricingTierConfig {
  id: DossierPricingTierId;
  label: string;
  description: string;
  prices: CurrencyPriceMap;
}

export interface DossierGlobalPromoConfig {
  enabled: boolean;
  label?: string;
  /** Optional percentage discount (0–100) applied to paid base prices when makeAllFree is false. */
  discountPercent?: number;
  /** When true (and enabled), effective price in all currencies becomes 0 (FREE). */
  makeAllFree?: boolean;
  /** Optional ISO date/timestamp after which the promo automatically stops applying. */
  endsAt?: string;
}

export interface DossierCountryPromoConfig {
  enabled: boolean;
  label?: string;
  /** Optional explicit override price per currency (0 renders as FREE without erasing base price). */
  overridePrices?: OptionalCurrencyPriceMap;
  /** Optional ISO date/timestamp after which the promo automatically stops applying. */
  endsAt?: string;
}

/**
 * Global storefront settings stored at `platformSettings/dossierStore`.
 * Readable by all visitors; writable strictly by administrators.
 */
export interface DossierStoreSettings {
  id: 'dossierStore';
  defaultCurrency: DossierCurrency;
  storefrontEnabled: boolean;
  /** Hard safety switch: stays false until Razorpay verification & server fulfilment launch. */
  checkoutEnabled: boolean;
  defaultStatus: DossierProductStatus;
  defaultAccessMode: DossierAccessMode;
  defaultTierId: DossierPricingTierId;
  pricingTiers: Record<DossierPricingTierId, DossierPricingTierConfig>;
  globalPromo: DossierGlobalPromoConfig;
  updatedAt: string;
  updatedBy?: string;
}

/**
 * Sparse per-country commercial override stored at `dossierCatalog/{countryId}`.
 * Never duplicates editorial country data (name, overview, visas, costs, photos).
 */
export interface DossierProductOverride {
  countryId: string;
  status?: DossierProductStatus;
  accessMode?: DossierAccessMode;
  tierId?: DossierTierSelection;
  /** Independent per-currency base prices (0 allowed explicitly). */
  pricing?: OptionalCurrencyPriceMap;
  promo?: DossierCountryPromoConfig;
  featured?: boolean;
  sortOrder?: number;
  editionLabel?: string;
  badge?: string;
  updatedAt: string;
  updatedBy?: string;
}

/**
 * Admin-only internal notes stored separately at `adminData/dossierNotes`
 * so private operational notes are never exposed in public storefront reads.
 */
export interface DossierAdminNotesDoc {
  id: 'dossierNotes';
  notesByCountryId: Record<string, string>;
  updatedAt: string;
  updatedBy?: string;
}

export interface ResolvedCurrencyPrice {
  base: number;
  effective: number;
  isFree: boolean;
  hasPromoDiscount: boolean;
  promoLabel?: string;
}

/**
 * Joined view model combining a live `Country` record from `INITIAL_COUNTRIES`
 * with global store settings and optional sparse per-country override.
 */
export interface ResolvedDossierProduct {
  countryId: string;
  country: Country;
  continentLabel: string;
  hasOverride: boolean;
  status: DossierProductStatus;
  accessMode: DossierAccessMode;
  tierId: DossierTierSelection;
  featured: boolean;
  sortOrder: number;
  editionLabel: string;
  badge?: string;
  prices: Record<DossierCurrency, ResolvedCurrencyPrice>;
  activePromoLabel?: string;
  isVisibleOnStorefront: boolean;
  isCheckoutReady: boolean;
  /** Data completeness indicators for Admin management table. */
  completeness: {
    hasImage: boolean;
    hasVerifiedDate: boolean;
    hasSources: boolean;
    hasVerifiedFx: boolean;
  };
  updatedAt?: string;
  updatedBy?: string;
}
