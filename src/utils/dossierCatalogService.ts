import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Country } from '../types';
import type {
  DossierAccessMode,
  DossierAdminNotesDoc,
  DossierCurrency,
  DossierPricingTierId,
  DossierProductOverride,
  DossierProductStatus,
  DossierStoreSettings,
  OptionalCurrencyPriceMap,
  ResolvedCurrencyPrice,
  ResolvedDossierProduct,
} from '../types/dossierCatalog';
import {
  DEFAULT_DOSSIER_PRICING_TIERS,
  DEFAULT_DOSSIER_STORE_SETTINGS,
  DOSSIER_ACCESS_MODES,
  DOSSIER_ADMIN_NOTES_COLLECTION,
  DOSSIER_ADMIN_NOTES_DOC_ID,
  DOSSIER_ADMIN_NOTES_PATH,
  DOSSIER_CATALOG_COLLECTION,
  DOSSIER_CURRENCIES,
  DOSSIER_CURRENCY_META,
  DOSSIER_FIELD_LIMITS,
  DOSSIER_PRICING_TIER_IDS,
  DOSSIER_STATUSES,
  DOSSIER_STORE_SETTINGS_COLLECTION,
  DOSSIER_STORE_SETTINGS_DOC_ID,
  DOSSIER_STORE_SETTINGS_PATH,
} from '../data/dossierCatalogDefaults';
import { CANONICAL_EXCHANGE_RATES } from '../data/dossierDataRegistry';
import { getCountryContinentLabel } from './continents';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function roundCurrencyValue(value: number, currency: DossierCurrency): number {
  const digits = DOSSIER_CURRENCY_META[currency].fractionDigits;
  const factor = 10 ** digits;
  return Math.round(clampNumber(value, 0, DOSSIER_FIELD_LIMITS.maxPrice) * factor) / factor;
}

function sanitizeOptionalString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

function sanitizeOptionalPrices(raw: unknown): OptionalCurrencyPriceMap | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const record = raw as Record<string, unknown>;
  const out: OptionalCurrencyPriceMap = {};
  for (const currency of DOSSIER_CURRENCIES) {
    const val = record[currency];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      out[currency] = roundCurrencyValue(val, currency);
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function isEnumValue<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

/**
 * Checks whether a promo configuration is currently enabled and not past `endsAt`.
 */
export function plannedTierPrice(base: number, currency: DossierCurrency, discount: number): number {
  return roundCurrencyValue(base * (1 - discount / 100), currency);
}

export function isPromoCurrentlyActive(
  promo: { enabled?: boolean; endsAt?: string } | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!promo?.enabled) return false;
  if (!promo.endsAt) return true;
  const endMs = Date.parse(promo.endsAt);
  if (Number.isNaN(endMs)) return false;
  return nowMs <= endMs;
}

/**
 * Safely merges a raw Firestore document onto `DEFAULT_DOSSIER_STORE_SETTINGS`.
 */
export function mergeDossierStoreSettings(
  raw: Partial<DossierStoreSettings> | null | undefined
): DossierStoreSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_DOSSIER_STORE_SETTINGS,
      pricingTiers: {
        standard: {
          ...DEFAULT_DOSSIER_PRICING_TIERS.standard,
          prices: { ...DEFAULT_DOSSIER_PRICING_TIERS.standard.prices },
        },
        premium: {
          ...DEFAULT_DOSSIER_PRICING_TIERS.premium,
          prices: { ...DEFAULT_DOSSIER_PRICING_TIERS.premium.prices },
        },
        master: {
          ...DEFAULT_DOSSIER_PRICING_TIERS.master,
          prices: { ...DEFAULT_DOSSIER_PRICING_TIERS.master.prices },
        },
      },
      globalPromo: { ...DEFAULT_DOSSIER_STORE_SETTINGS.globalPromo },
    };
  }

  const tiers = {} as DossierStoreSettings['pricingTiers'];
  for (const tierId of DOSSIER_PRICING_TIER_IDS) {
    const def = DEFAULT_DOSSIER_PRICING_TIERS[tierId];
    const incoming = raw.pricingTiers?.[tierId];
    tiers[tierId] = {
      id: tierId,
      label:
        sanitizeOptionalString(incoming?.label, DOSSIER_FIELD_LIMITS.maxTierLabelLength) ??
        def.label,
      description:
        sanitizeOptionalString(incoming?.description, DOSSIER_FIELD_LIMITS.maxTierDescLength) ??
        def.description,
      prices: {
        INR:
          typeof incoming?.prices?.INR === 'number' && incoming.prices.INR >= 0
            ? roundCurrencyValue(incoming.prices.INR, 'INR')
            : def.prices.INR,
        USD:
          typeof incoming?.prices?.USD === 'number' && incoming.prices.USD >= 0
            ? roundCurrencyValue(incoming.prices.USD, 'USD')
            : def.prices.USD,
        EUR:
          typeof incoming?.prices?.EUR === 'number' && incoming.prices.EUR >= 0
            ? roundCurrencyValue(incoming.prices.EUR, 'EUR')
            : def.prices.EUR,
      },
    };
  }

  const globalPromoLabel = sanitizeOptionalString(
    raw.globalPromo?.label,
    DOSSIER_FIELD_LIMITS.maxPromoLabelLength
  );
  const globalPromoEndsAt = sanitizeOptionalString(
    raw.globalPromo?.endsAt,
    DOSSIER_FIELD_LIMITS.maxUpdatedAtLength
  );
  const discountPercent =
    typeof raw.globalPromo?.discountPercent === 'number' &&
    Number.isFinite(raw.globalPromo.discountPercent)
      ? Math.round(clampNumber(raw.globalPromo.discountPercent, 0, 100) * 100) / 100
      : 0;

  return {
    id: 'dossierStore',
    defaultCurrency: isEnumValue<DossierCurrency>(raw.defaultCurrency, DOSSIER_CURRENCIES)
      ? raw.defaultCurrency
      : DEFAULT_DOSSIER_STORE_SETTINGS.defaultCurrency,
    storefrontEnabled:
      typeof raw.storefrontEnabled === 'boolean'
        ? raw.storefrontEnabled
        : DEFAULT_DOSSIER_STORE_SETTINGS.storefrontEnabled,
    checkoutEnabled:
      typeof raw.checkoutEnabled === 'boolean'
        ? raw.checkoutEnabled
        : DEFAULT_DOSSIER_STORE_SETTINGS.checkoutEnabled,
    defaultStatus: isEnumValue<DossierProductStatus>(raw.defaultStatus, DOSSIER_STATUSES)
      ? raw.defaultStatus
      : DEFAULT_DOSSIER_STORE_SETTINGS.defaultStatus,
    defaultAccessMode: isEnumValue<DossierAccessMode>(raw.defaultAccessMode, DOSSIER_ACCESS_MODES)
      ? raw.defaultAccessMode
      : DEFAULT_DOSSIER_STORE_SETTINGS.defaultAccessMode,
    defaultTierId: isEnumValue<DossierPricingTierId>(raw.defaultTierId, DOSSIER_PRICING_TIER_IDS)
      ? raw.defaultTierId
      : DEFAULT_DOSSIER_STORE_SETTINGS.defaultTierId,
    pricingTiers: tiers,
    globalPromo: {
      enabled: Boolean(raw.globalPromo?.enabled),
      makeAllFree: Boolean(raw.globalPromo?.makeAllFree),
      discountPercent,
      ...(globalPromoLabel ? { label: globalPromoLabel } : {}),
      ...(globalPromoEndsAt ? { endsAt: globalPromoEndsAt } : {}),
    },
    updatedAt:
      sanitizeOptionalString(raw.updatedAt, DOSSIER_FIELD_LIMITS.maxUpdatedAtLength) ??
      DEFAULT_DOSSIER_STORE_SETTINGS.updatedAt,
    ...(sanitizeOptionalString(raw.updatedBy, DOSSIER_FIELD_LIMITS.maxUpdatedByLength)
      ? {
          updatedBy: sanitizeOptionalString(
            raw.updatedBy,
            DOSSIER_FIELD_LIMITS.maxUpdatedByLength
          ),
        }
      : {}),
  };
}

/**
 * Formats a currency price for display, rendering explicit `0` as `'FREE'`.
 */
export function formatDossierPrice(amount: number, currency: DossierCurrency): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'FREE';
  }
  const meta = DOSSIER_CURRENCY_META[currency];
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.005;
  const fractionDigits = currency === 'INR' || isWhole ? 0 : meta.fractionDigits;
  return `${meta.symbol}${amount.toLocaleString(meta.locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: meta.fractionDigits,
  })}`;
}

/**
 * Resolves a single `Country` + global settings + optional sparse override
 * into a ready-to-render `ResolvedDossierProduct`.
 */
export function resolveDossierProduct(
  country: Country,
  settings: DossierStoreSettings = DEFAULT_DOSSIER_STORE_SETTINGS,
  override?: DossierProductOverride,
  nowMs: number = Date.now()
): ResolvedDossierProduct {
  const safeSettings = mergeDossierStoreSettings(settings);
  const status: DossierProductStatus =
    override?.status && isEnumValue<DossierProductStatus>(override.status, DOSSIER_STATUSES)
      ? override.status
      : safeSettings.defaultStatus;

  const accessMode: DossierAccessMode =
    override?.accessMode &&
    isEnumValue<DossierAccessMode>(override.accessMode, DOSSIER_ACCESS_MODES)
      ? override.accessMode
      : safeSettings.defaultAccessMode;

  const tierId =
    override?.tierId &&
    (override.tierId === 'custom' ||
      isEnumValue<DossierPricingTierId>(override.tierId, DOSSIER_PRICING_TIER_IDS))
      ? override.tierId
      : safeSettings.defaultTierId;

  const tierFallbackId: DossierPricingTierId =
    tierId === 'custom' ? safeSettings.defaultTierId : tierId;
  const tierBasePrices = safeSettings.pricingTiers[tierFallbackId].prices;

  const countryPromoActive = isPromoCurrentlyActive(override?.promo, nowMs);
  const globalPromoActive = isPromoCurrentlyActive(safeSettings.globalPromo, nowMs);
  const activePromoLabel = countryPromoActive
    ? override?.promo?.label
    : globalPromoActive
    ? safeSettings.globalPromo.label
    : undefined;

  const prices = {} as Record<DossierCurrency, ResolvedCurrencyPrice>;

  for (const currency of DOSSIER_CURRENCIES) {
    const customBase = override?.pricing?.[currency];
    const base =
      typeof customBase === 'number' && Number.isFinite(customBase) && customBase >= 0
        ? roundCurrencyValue(customBase, currency)
        : tierBasePrices[currency];

    let effective = base;
    let promoLabel: string | undefined;

    if (accessMode === 'public_free' || accessMode === 'registered_free') {
      effective = 0;
    } else if (countryPromoActive && override?.promo?.overridePrices) {
      const overrideVal = override.promo.overridePrices[currency];
      if (typeof overrideVal === 'number' && Number.isFinite(overrideVal) && overrideVal >= 0) {
        effective = roundCurrencyValue(overrideVal, currency);
        promoLabel = override.promo.label;
      }
    } else if (globalPromoActive) {
      if (safeSettings.globalPromo.makeAllFree) {
        effective = 0;
        promoLabel = safeSettings.globalPromo.label;
      } else if ((safeSettings.globalPromo.discountPercent ?? 0) > 0) {
        effective = plannedTierPrice(base, currency, safeSettings.globalPromo.discountPercent ?? 0);
        promoLabel = safeSettings.globalPromo.label;
      }
    }

    const isFree = effective <= 0;
    const hasPromoDiscount = effective < base && base > 0 && Boolean(
      (countryPromoActive && override?.promo?.overridePrices?.[currency] !== undefined) ||
        (globalPromoActive &&
          (safeSettings.globalPromo.makeAllFree ||
            (safeSettings.globalPromo.discountPercent ?? 0) > 0))
    );

    prices[currency] = {
      base,
      effective,
      isFree,
      hasPromoDiscount,
      ...(promoLabel ? { promoLabel } : {}),
    };
  }

  const tierLabel =
    tierId === 'custom'
      ? 'Custom Edition'
      : `${safeSettings.pricingTiers[tierId].label} Edition`;

  const fxEntry = CANONICAL_EXCHANGE_RATES[country.id];

  return {
    countryId: country.id,
    country,
    continentLabel: getCountryContinentLabel(country),
    hasOverride: Boolean(override),
    status,
    accessMode,
    tierId,
    featured: Boolean(override?.featured),
    sortOrder:
      typeof override?.sortOrder === 'number' && Number.isFinite(override.sortOrder)
        ? override.sortOrder
        : 1000,
    editionLabel:
      sanitizeOptionalString(override?.editionLabel, DOSSIER_FIELD_LIMITS.maxEditionLabelLength) ??
      tierLabel,
    ...(sanitizeOptionalString(override?.badge, DOSSIER_FIELD_LIMITS.maxBadgeLabelLength)
      ? {
          badge: sanitizeOptionalString(
            override?.badge,
            DOSSIER_FIELD_LIMITS.maxBadgeLabelLength
          ),
        }
      : {}),
    prices,
    ...(activePromoLabel ? { activePromoLabel } : {}),
    isVisibleOnStorefront: status === 'published',
    isCheckoutReady: safeSettings.checkoutEnabled && accessMode === 'paid_premium',
    completeness: {
      hasImage: Boolean(country.imageUrl),
      hasVerifiedDate: Boolean(country.lastVerified),
      hasSources: Array.isArray(country.sources) && country.sources.length > 0,
      hasVerifiedFx: Boolean(fxEntry?.verified),
    },
    ...(override?.updatedAt ? { updatedAt: override.updatedAt } : {}),
    ...(override?.updatedBy ? { updatedBy: override.updatedBy } : {}),
  };
}

/**
 * Resolves every country in `countries` (all 209+ entries from `INITIAL_COUNTRIES`)
 * against global defaults and sparse per-country overrides without duplicating country data.
 */
export function resolveAllDossierProducts(
  countries: Country[],
  settings: DossierStoreSettings = DEFAULT_DOSSIER_STORE_SETTINGS,
  overridesByCountryId: Record<string, DossierProductOverride> = {},
  nowMs: number = Date.now()
): ResolvedDossierProduct[] {
  const safeSettings = mergeDossierStoreSettings(settings);
  return countries.map(country =>
    resolveDossierProduct(country, safeSettings, overridesByCountryId[country.id], nowMs)
  );
}

/**
 * Sanitizes global storefront settings to strictly match `firebase-blueprint.json`
 * and `firestore.rules` before writing to Firestore.
 */
export function sanitizeStoreSettingsForFirestore(
  settings: DossierStoreSettings,
  updatedBy?: string
): DossierStoreSettings {
  const merged = mergeDossierStoreSettings(settings);
  const nowIso = new Date().toISOString();
  const safeUpdatedBy = sanitizeOptionalString(
    updatedBy ?? merged.updatedBy,
    DOSSIER_FIELD_LIMITS.maxUpdatedByLength
  );
  return {
    id: 'dossierStore',
    defaultCurrency: merged.defaultCurrency,
    storefrontEnabled: merged.storefrontEnabled,
    checkoutEnabled: merged.checkoutEnabled,
    defaultStatus: merged.defaultStatus,
    defaultAccessMode: merged.defaultAccessMode,
    defaultTierId: merged.defaultTierId,
    pricingTiers: merged.pricingTiers,
    globalPromo: merged.globalPromo,
    updatedAt: nowIso,
    ...(safeUpdatedBy ? { updatedBy: safeUpdatedBy } : {}),
  };
}

/**
 * Sanitizes a sparse per-country override to strictly match `firebase-blueprint.json`
 * and `firestore.rules` before writing to Firestore.
 */
export function sanitizeOverrideForFirestore(
  override: DossierProductOverride,
  updatedBy?: string
): DossierProductOverride {
  if (!VALID_ID_REGEX.test(override.countryId)) {
    throw new Error(`Invalid countryId for dossier catalog override: ${override.countryId}`);
  }
  const nowIso = new Date().toISOString();
  const pricing = sanitizeOptionalPrices(override.pricing);
  const promoOverridePrices = sanitizeOptionalPrices(override.promo?.overridePrices);
  const promoLabel = sanitizeOptionalString(
    override.promo?.label,
    DOSSIER_FIELD_LIMITS.maxPromoLabelLength
  );
  const promoEndsAt = sanitizeOptionalString(
    override.promo?.endsAt,
    DOSSIER_FIELD_LIMITS.maxUpdatedAtLength
  );
  const editionLabel = sanitizeOptionalString(
    override.editionLabel,
    DOSSIER_FIELD_LIMITS.maxEditionLabelLength
  );
  const badge = sanitizeOptionalString(
    override.badge,
    DOSSIER_FIELD_LIMITS.maxBadgeLabelLength
  );
  const safeUpdatedBy = sanitizeOptionalString(
    updatedBy ?? override.updatedBy,
    DOSSIER_FIELD_LIMITS.maxUpdatedByLength
  );

  const sanitized: DossierProductOverride = {
    countryId: override.countryId,
    updatedAt: nowIso,
    ...(safeUpdatedBy ? { updatedBy: safeUpdatedBy } : {}),
  };

  if (override.status && isEnumValue<DossierProductStatus>(override.status, DOSSIER_STATUSES)) {
    sanitized.status = override.status;
  }
  if (
    override.accessMode &&
    isEnumValue<DossierAccessMode>(override.accessMode, DOSSIER_ACCESS_MODES)
  ) {
    sanitized.accessMode = override.accessMode;
  }
  if (
    override.tierId &&
    (override.tierId === 'custom' ||
      isEnumValue<DossierPricingTierId>(override.tierId, DOSSIER_PRICING_TIER_IDS))
  ) {
    sanitized.tierId = override.tierId;
  }
  if (pricing) {
    sanitized.pricing = pricing;
  }
  if (override.promo) {
    sanitized.promo = {
      enabled: Boolean(override.promo.enabled),
      ...(promoLabel ? { label: promoLabel } : {}),
      ...(promoOverridePrices ? { overridePrices: promoOverridePrices } : {}),
      ...(promoEndsAt ? { endsAt: promoEndsAt } : {}),
    };
  }
  if (typeof override.featured === 'boolean') {
    sanitized.featured = override.featured;
  }
  if (typeof override.sortOrder === 'number' && Number.isFinite(override.sortOrder)) {
    sanitized.sortOrder = Math.round(
      clampNumber(override.sortOrder, 0, DOSSIER_FIELD_LIMITS.maxSortOrder)
    );
  }
  if (editionLabel) {
    sanitized.editionLabel = editionLabel;
  }
  if (badge) {
    sanitized.badge = badge;
  }

  return sanitized;
}

// ---------------------------------------------------------------------------
// Firestore persistence helpers (call only from client runtime when needed)
// ---------------------------------------------------------------------------

export async function fetchDossierStoreSettings(): Promise<DossierStoreSettings> {
  try {
    const snap = await getDoc(
      doc(db, DOSSIER_STORE_SETTINGS_COLLECTION, DOSSIER_STORE_SETTINGS_DOC_ID)
    );
    if (!snap.exists()) return mergeDossierStoreSettings(null);
    return mergeDossierStoreSettings(snap.data() as Partial<DossierStoreSettings>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, DOSSIER_STORE_SETTINGS_PATH);
    return mergeDossierStoreSettings(null);
  }
}

export function subscribeDossierStoreSettings(
  onData: (settings: DossierStoreSettings) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const ref = doc(db, DOSSIER_STORE_SETTINGS_COLLECTION, DOSSIER_STORE_SETTINGS_DOC_ID);
  return onSnapshot(
    ref,
    snap => {
      if (!snap.exists()) {
        onData(mergeDossierStoreSettings(null));
        return;
      }
      onData(mergeDossierStoreSettings(snap.data() as Partial<DossierStoreSettings>));
    },
    error => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, DOSSIER_STORE_SETTINGS_PATH);
      }
    }
  );
}

export async function saveDossierStoreSettings(
  settings: DossierStoreSettings,
  updatedBy?: string
): Promise<DossierStoreSettings> {
  const payload = sanitizeStoreSettingsForFirestore(settings, updatedBy);
  try {
    await setDoc(
      doc(db, DOSSIER_STORE_SETTINGS_COLLECTION, DOSSIER_STORE_SETTINGS_DOC_ID),
      payload
    );
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, DOSSIER_STORE_SETTINGS_PATH);
    throw error;
  }
}

export async function fetchDossierCatalogOverrides(): Promise<
  Record<string, DossierProductOverride>
> {
  try {
    const snap = await getDocs(collection(db, DOSSIER_CATALOG_COLLECTION));
    const map: Record<string, DossierProductOverride> = {};
    snap.forEach(docSnap => {
      const data = docSnap.data() as DossierProductOverride;
      if (data && typeof data.countryId === 'string') {
        map[data.countryId] = data;
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, DOSSIER_CATALOG_COLLECTION);
    return {};
  }
}

export function subscribeDossierCatalogOverrides(
  onData: (overrides: Record<string, DossierProductOverride>) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const colRef = collection(db, DOSSIER_CATALOG_COLLECTION);
  return onSnapshot(
    colRef,
    snap => {
      const map: Record<string, DossierProductOverride> = {};
      snap.forEach(docSnap => {
        const data = docSnap.data() as DossierProductOverride;
        if (data && typeof data.countryId === 'string') {
          map[data.countryId] = data;
        }
      });
      onData(map);
    },
    error => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, DOSSIER_CATALOG_COLLECTION);
      }
    }
  );
}

export async function saveDossierCatalogOverride(
  override: DossierProductOverride,
  updatedBy?: string
): Promise<DossierProductOverride> {
  const payload = sanitizeOverrideForFirestore(override, updatedBy);
  const path = `${DOSSIER_CATALOG_COLLECTION}/${payload.countryId}`;
  try {
    await setDoc(doc(db, DOSSIER_CATALOG_COLLECTION, payload.countryId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function deleteDossierCatalogOverride(countryId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(countryId)) {
    throw new Error(`Invalid countryId: ${countryId}`);
  }
  const path = `${DOSSIER_CATALOG_COLLECTION}/${countryId}`;
  try {
    await deleteDoc(doc(db, DOSSIER_CATALOG_COLLECTION, countryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

/**
 * Chunked Firestore batch writer (up to 400 docs/batch) for bulk Admin edits.
 */
export async function batchSaveDossierCatalogOverrides(
  overrides: DossierProductOverride[],
  updatedBy?: string
): Promise<DossierProductOverride[]> {
  if (overrides.length === 0) return [];
  const sanitized = overrides.map(o => sanitizeOverrideForFirestore(o, updatedBy));
  try {
    for (let i = 0; i < sanitized.length; i += DOSSIER_FIELD_LIMITS.maxBatchSize) {
      const chunk = sanitized.slice(i, i + DOSSIER_FIELD_LIMITS.maxBatchSize);
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.set(doc(db, DOSSIER_CATALOG_COLLECTION, item.countryId), item);
      }
      await batch.commit();
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, DOSSIER_CATALOG_COLLECTION);
    throw error;
  }
}

/**
 * Chunked Firestore batch deleter for resetting multiple countries to global defaults.
 */
export async function batchDeleteDossierCatalogOverrides(countryIds: string[]): Promise<void> {
  if (countryIds.length === 0) return;
  const validIds = countryIds.filter(id => VALID_ID_REGEX.test(id));
  try {
    for (let i = 0; i < validIds.length; i += DOSSIER_FIELD_LIMITS.maxBatchSize) {
      const chunk = validIds.slice(i, i + DOSSIER_FIELD_LIMITS.maxBatchSize);
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, DOSSIER_CATALOG_COLLECTION, id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, DOSSIER_CATALOG_COLLECTION);
    throw error;
  }
}

/**
 * Admin-only operational notes stored separately from public `dossierCatalog`.
 */
export function subscribeDossierAdminNotes(
  onData: (notesByCountryId: Record<string, string>) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const ref = doc(db, DOSSIER_ADMIN_NOTES_COLLECTION, DOSSIER_ADMIN_NOTES_DOC_ID);
  return onSnapshot(
    ref,
    snap => {
      if (!snap.exists()) {
        onData({});
        return;
      }
      const data = snap.data() as Partial<DossierAdminNotesDoc>;
      onData(
        data?.notesByCountryId && typeof data.notesByCountryId === 'object'
          ? data.notesByCountryId
          : {}
      );
    },
    error => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, DOSSIER_ADMIN_NOTES_PATH);
      }
    }
  );
}

export async function saveDossierAdminNotes(
  notesByCountryId: Record<string, string>,
  updatedBy?: string
): Promise<void> {
  const cleanNotes: Record<string, string> = {};
  for (const [countryId, note] of Object.entries(notesByCountryId)) {
    if (!VALID_ID_REGEX.test(countryId)) continue;
    const trimmed = sanitizeOptionalString(note, DOSSIER_FIELD_LIMITS.maxAdminNoteLength);
    if (trimmed) {
      cleanNotes[countryId] = trimmed;
    }
  }
  const safeUpdatedBy = sanitizeOptionalString(
    updatedBy,
    DOSSIER_FIELD_LIMITS.maxUpdatedByLength
  );
  const payload: DossierAdminNotesDoc = {
    id: 'dossierNotes',
    notesByCountryId: cleanNotes,
    updatedAt: new Date().toISOString(),
    ...(safeUpdatedBy ? { updatedBy: safeUpdatedBy } : {}),
  };
  try {
    await setDoc(
      doc(db, DOSSIER_ADMIN_NOTES_COLLECTION, DOSSIER_ADMIN_NOTES_DOC_ID),
      payload
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, DOSSIER_ADMIN_NOTES_PATH);
    throw error;
  }
}
