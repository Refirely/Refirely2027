import {PilotOperations} from './PilotOperations';
import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Coins,
  Eye,
  Filter,
  Globe2,
  Lock,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings2,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Country } from '../types';
import type {
  DossierAccessMode,
  DossierCurrency,
  DossierPricingTierId,
  DossierProductOverride,
  DossierProductStatus,
  DossierStoreSettings,
  DossierTierSelection,
  ResolvedDossierProduct,
} from '../types/dossierCatalog';
import {
  DEFAULT_DOSSIER_PRICING_TIERS,
  DOSSIER_ACCESS_MODES,
  DOSSIER_ACCESS_MODE_META,
  DOSSIER_CURRENCIES,
  DOSSIER_CURRENCY_META,
  DOSSIER_FIELD_LIMITS,
  DOSSIER_PRICING_TIER_IDS,
  DOSSIER_STATUSES,
  DOSSIER_STATUS_META,
} from '../data/dossierCatalogDefaults';
import {
  batchDeleteDossierCatalogOverrides,
  batchSaveDossierCatalogOverrides,
  deleteDossierCatalogOverride,
  formatDossierPrice,
  mergeDossierStoreSettings,
  resolveAllDossierProducts,
  saveDossierAdminNotes,
  saveDossierCatalogOverride,
  saveDossierStoreSettings,
  subscribeDossierAdminNotes,
  subscribeDossierCatalogOverrides,
  subscribeDossierStoreSettings,
} from '../utils/dossierCatalogService';
import { CountryFlag } from './CountryFlag';

interface AdminDossierManagerModuleProps {
  onOpenPdfModal?: (country: Country) => void;
}

type ManagerSubTab = 'catalog' | 'settings';
type CatalogSortBy = 'name-asc' | 'downloads-desc' | 'price-asc' | 'price-desc' | 'featured';

function parseOptionalPriceInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return num;
}

function getStatusBadgeClass(status: DossierProductStatus): string {
  switch (status) {
    case 'published':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'draft':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'disabled':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function getAccessBadgeClass(mode: DossierAccessMode): string {
  switch (mode) {
    case 'public_free':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'registered_free':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'paid_premium':
      return 'bg-slate-900 text-amber-200 border-slate-800';
    case 'preview_only':
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export const AdminDossierManagerModule: React.FC<AdminDossierManagerModuleProps> = ({
  onOpenPdfModal,
}) => {
  const { countries, dossierDownloads, firebaseUser, navigateToDossierPdf } = useApp();

  // Live Firestore state
  const [settings, setSettings] = useState<DossierStoreSettings>(
    mergeDossierStoreSettings(null)
  );
  const [settingsDraft, setSettingsDraft] = useState<DossierStoreSettings>(
    mergeDossierStoreSettings(null)
  );
  const [overrides, setOverrides] = useState<Record<string, DossierProductOverride>>({});
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Navigation & filters
  const [subTab, setSubTab] = useState<ManagerSubTab>('catalog');
  const [displayCurrency, setDisplayCurrency] = useState<DossierCurrency>('INR');
  const [searchTerm, setSearchTerm] = useState('');
  const [continentFilter, setContinentFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | DossierProductStatus>('all');
  const [accessFilter, setAccessFilter] = useState<'all' | DossierAccessMode>('all');
  const [tierFilter, setTierFilter] = useState<'all' | DossierTierSelection>('all');
  const [overrideOnly, setOverrideOnly] = useState<boolean>(false);
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<CatalogSortBy>('featured');

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<'' | DossierProductStatus>('');
  const [bulkAccess, setBulkAccess] = useState<'' | DossierAccessMode>('');
  const [bulkTier, setBulkTier] = useState<'' | DossierPricingTierId>('');
  const [bulkPromoAction, setBulkPromoAction] = useState<'' | 'make-free' | 'clear'>('');
  const [bulkPromoLabel, setBulkPromoLabel] = useState<string>('Limited-Time Free Offer');

  // Individual editor state
  const [editingProduct, setEditingProduct] = useState<ResolvedDossierProduct | null>(null);
  const [editStatus, setEditStatus] = useState<DossierProductStatus>('published');
  const [editAccessMode, setEditAccessMode] = useState<DossierAccessMode>('registered_free');
  const [editTierId, setEditTierId] = useState<DossierTierSelection>('standard');
  const [editPriceINR, setEditPriceINR] = useState('');
  const [editPriceUSD, setEditPriceUSD] = useState('');
  const [editPriceEUR, setEditPriceEUR] = useState('');
  const [editPromoEnabled, setEditPromoEnabled] = useState(false);
  const [editPromoLabel, setEditPromoLabel] = useState('');
  const [editPromoINR, setEditPromoINR] = useState('');
  const [editPromoUSD, setEditPromoUSD] = useState('');
  const [editPromoEUR, setEditPromoEUR] = useState('');
  const [editPromoEndsAt, setEditPromoEndsAt] = useState('');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSortOrder, setEditSortOrder] = useState('1000');
  const [editEditionLabel, setEditEditionLabel] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editAdminNote, setEditAdminNote] = useState('');

  const adminEmail = firebaseUser?.email || 'admin';

  // Live subscriptions
  useEffect(() => {
    let settingsReady = false;
    let catalogReady = false;
    const markReady = () => {
      if (settingsReady && catalogReady) setIsLoading(false);
    };

    const unsubSettings = subscribeDossierStoreSettings(
      next => {
        setSettings(next);
        setSettingsDraft(next);
        setDisplayCurrency(next.defaultCurrency);
        settingsReady = true;
        markReady();
      },
      err => {
        console.warn('Dossier settings listener error:', err);
        settingsReady = true;
        markReady();
        setBanner({
          type: 'error',
          message:
            'Could not load live storefront settings from Firestore. Showing safe built-in defaults.',
        });
      }
    );

    const unsubCatalog = subscribeDossierCatalogOverrides(
      next => {
        setOverrides(next);
        catalogReady = true;
        markReady();
      },
      err => {
        console.warn('Dossier catalog listener error:', err);
        catalogReady = true;
        markReady();
        setBanner({
          type: 'error',
          message:
            'Could not load per-country dossier overrides from Firestore. Check your admin sign-in and deployed rules.',
        });
      }
    );

    let unsubNotes: (() => void) | undefined;
    if (firebaseUser?.uid) {
      unsubNotes = subscribeDossierAdminNotes(
        next => setAdminNotes(next),
        err => console.warn('Dossier admin notes listener error:', err)
      );
    }

    return () => {
      unsubSettings();
      unsubCatalog();
      if (unsubNotes) unsubNotes();
    };
  }, [firebaseUser?.uid]);

  // Download counts per countryId
  const downloadCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of dossierDownloads) {
      map[d.countryId] = (map[d.countryId] || 0) + 1;
    }
    return map;
  }, [dossierDownloads]);

  // Resolve all 209+ countries
  const resolvedProducts = useMemo(
    () => resolveAllDossierProducts(countries, settings, overrides),
    [countries, settings, overrides]
  );

  // Unique continents list
  const continents = useMemo(() => {
    const set = new Set<string>();
    for (const p of resolvedProducts) {
      if (p.continentLabel) set.add(p.continentLabel);
    }
    return ['All', ...Array.from(set).sort()];
  }, [resolvedProducts]);

  // KPI metrics
  const metrics = useMemo(() => {
    let published = 0;
    let draft = 0;
    let disabled = 0;
    let paid = 0;
    let free = 0;
    let previewOnly = 0;
    let featured = 0;
    let customized = 0;
    for (const p of resolvedProducts) {
      if (p.status === 'published') published += 1;
      else if (p.status === 'draft') draft += 1;
      else disabled += 1;

      if (p.accessMode === 'paid_premium') paid += 1;
      else if (p.accessMode === 'preview_only') previewOnly += 1;
      else free += 1;

      if (p.featured) featured += 1;
      if (p.hasOverride) customized += 1;
    }
    return {
      total: resolvedProducts.length,
      published,
      draft,
      disabled,
      paid,
      free,
      previewOnly,
      featured,
      customized,
    };
  }, [resolvedProducts]);

  // Filtered + sorted rows
  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = resolvedProducts.filter(p => {
      if (q) {
        const hit =
          p.country.name.toLowerCase().includes(q) ||
          p.countryId.toLowerCase().includes(q) ||
          p.country.code.toLowerCase().includes(q) ||
          p.continentLabel.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (continentFilter !== 'All' && p.continentLabel !== continentFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (accessFilter !== 'all' && p.accessMode !== accessFilter) return false;
      if (tierFilter !== 'all' && p.tierId !== tierFilter) return false;
      if (overrideOnly && !p.hasOverride) return false;
      if (featuredOnly && !p.featured) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'downloads-desc') {
        const diff = (downloadCounts[b.countryId] || 0) - (downloadCounts[a.countryId] || 0);
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'price-asc') {
        const diff = a.prices[displayCurrency].effective - b.prices[displayCurrency].effective;
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'price-desc') {
        const diff = b.prices[displayCurrency].effective - a.prices[displayCurrency].effective;
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      return a.country.name.localeCompare(b.country.name);
    });

    return list;
  }, [
    resolvedProducts,
    searchTerm,
    continentFilter,
    statusFilter,
    accessFilter,
    tierFilter,
    overrideOnly,
    featuredOnly,
    sortBy,
    downloadCounts,
    displayCurrency,
  ]);

  const allFilteredSelected =
    filteredProducts.length > 0 && filteredProducts.every(p => selectedIds.has(p.countryId));

  const toggleSelectAllFiltered = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filteredProducts.forEach(p => next.delete(p.countryId));
      } else {
        filteredProducts.forEach(p => next.add(p.countryId));
      }
      return next;
    });
  };

  const toggleRowSelection = (countryId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(countryId)) next.delete(countryId);
      else next.add(countryId);
      return next;
    });
  };

  // Open individual editor
  const openEditor = (product: ResolvedDossierProduct) => {
    const existing = overrides[product.countryId];
    setEditingProduct(product);
    setEditStatus(product.status);
    setEditAccessMode(product.accessMode);
    setEditTierId(product.tierId);
    setEditPriceINR(
      existing?.pricing?.INR !== undefined ? String(existing.pricing.INR) : ''
    );
    setEditPriceUSD(
      existing?.pricing?.USD !== undefined ? String(existing.pricing.USD) : ''
    );
    setEditPriceEUR(
      existing?.pricing?.EUR !== undefined ? String(existing.pricing.EUR) : ''
    );
    setEditPromoEnabled(Boolean(existing?.promo?.enabled));
    setEditPromoLabel(existing?.promo?.label || '');
    setEditPromoINR(
      existing?.promo?.overridePrices?.INR !== undefined
        ? String(existing.promo.overridePrices.INR)
        : ''
    );
    setEditPromoUSD(
      existing?.promo?.overridePrices?.USD !== undefined
        ? String(existing.promo.overridePrices.USD)
        : ''
    );
    setEditPromoEUR(
      existing?.promo?.overridePrices?.EUR !== undefined
        ? String(existing.promo.overridePrices.EUR)
        : ''
    );
    setEditPromoEndsAt(existing?.promo?.endsAt ? existing.promo.endsAt.slice(0, 10) : '');
    setEditFeatured(product.featured);
    setEditSortOrder(String(existing?.sortOrder ?? 1000));
    setEditEditionLabel(existing?.editionLabel || '');
    setEditBadge(existing?.badge || '');
    setEditAdminNote(adminNotes[product.countryId] || '');
  };

  // Save individual override (+ optional admin note)
  const handleSaveIndividual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    setBanner(null);

    const parsedINR = parseOptionalPriceInput(editPriceINR);
    const parsedUSD = parseOptionalPriceInput(editPriceUSD);
    const parsedEUR = parseOptionalPriceInput(editPriceEUR);
    const hasCustomPrices =
      parsedINR !== undefined || parsedUSD !== undefined || parsedEUR !== undefined;

    const promoINR = parseOptionalPriceInput(editPromoINR);
    const promoUSD = parseOptionalPriceInput(editPromoUSD);
    const promoEUR = parseOptionalPriceInput(editPromoEUR);
    const hasPromoOverrides =
      promoINR !== undefined || promoUSD !== undefined || promoEUR !== undefined;

    const nextOverride: DossierProductOverride = {
      countryId: editingProduct.countryId,
      status: editStatus,
      accessMode: editAccessMode,
      tierId: hasCustomPrices && editTierId !== 'custom' ? 'custom' : editTierId,
      ...(hasCustomPrices
        ? {
            pricing: {
              ...(parsedINR !== undefined ? { INR: parsedINR } : {}),
              ...(parsedUSD !== undefined ? { USD: parsedUSD } : {}),
              ...(parsedEUR !== undefined ? { EUR: parsedEUR } : {}),
            },
          }
        : {}),
      ...(editPromoEnabled || editPromoLabel.trim() || hasPromoOverrides || editPromoEndsAt
        ? {
            promo: {
              enabled: editPromoEnabled,
              ...(editPromoLabel.trim() ? { label: editPromoLabel.trim() } : {}),
              ...(hasPromoOverrides
                ? {
                    overridePrices: {
                      ...(promoINR !== undefined ? { INR: promoINR } : {}),
                      ...(promoUSD !== undefined ? { USD: promoUSD } : {}),
                      ...(promoEUR !== undefined ? { EUR: promoEUR } : {}),
                    },
                  }
                : {}),
              ...(editPromoEndsAt
                ? { endsAt: `${editPromoEndsAt}T23:59:59.000Z` }
                : {}),
            },
          }
        : {}),
      featured: editFeatured,
      ...(editSortOrder.trim() && Number.isFinite(Number(editSortOrder))
        ? { sortOrder: Number(editSortOrder) }
        : {}),
      ...(editEditionLabel.trim() ? { editionLabel: editEditionLabel.trim() } : {}),
      ...(editBadge.trim() ? { badge: editBadge.trim() } : {}),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveDossierCatalogOverride(nextOverride, adminEmail);

      const prevNote = adminNotes[editingProduct.countryId] || '';
      const trimmedNote = editAdminNote.trim();
      if (trimmedNote !== prevNote) {
        const nextNotes = { ...adminNotes };
        if (trimmedNote) nextNotes[editingProduct.countryId] = trimmedNote;
        else delete nextNotes[editingProduct.countryId];
        await saveDossierAdminNotes(nextNotes, adminEmail);
      }

      setBanner({
        type: 'success',
        message: `Saved commercial settings for ${editingProduct.country.name}. Changes are synced to Firestore.`,
      });
      setEditingProduct(null);
    } catch (err) {
      console.error('Failed to save dossier override:', err);
      setBanner({
        type: 'error',
        message: `Could not save settings for ${editingProduct.country.name}. Verify your admin sign-in and Firestore rules.`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset single country to global defaults
  const handleResetIndividual = async (countryId: string, countryName: string) => {
    setIsSaving(true);
    setBanner(null);
    try {
      await deleteDossierCatalogOverride(countryId);
      setBanner({
        type: 'success',
        message: `Reset ${countryName} to global storefront defaults.`,
      });
      setEditingProduct(null);
    } catch (err) {
      console.error('Failed to reset dossier override:', err);
      setBanner({
        type: 'error',
        message: `Could not reset ${countryName}. Please try again.`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Quick toggle featured directly from table row
  const handleQuickToggleFeatured = async (product: ResolvedDossierProduct) => {
    setIsSaving(true);
    setBanner(null);
    const existing = overrides[product.countryId];
    const next: DossierProductOverride = {
      ...(existing || { countryId: product.countryId, updatedAt: new Date().toISOString() }),
      countryId: product.countryId,
      featured: !product.featured,
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveDossierCatalogOverride(next, adminEmail);
      setBanner({
        type: 'success',
        message: `${product.country.name} ${next.featured ? 'marked as Featured' : 'removed from Featured'}.`,
      });
    } catch {
      setBanner({
        type: 'error',
        message: `Could not update Featured flag for ${product.country.name}.`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Apply bulk action to selected rows
  const handleApplyBulk = async () => {
    if (selectedIds.size === 0) return;
    if (!bulkStatus && !bulkAccess && !bulkTier && !bulkPromoAction) {
      setBanner({
        type: 'info',
        message: 'Choose at least one bulk change (Status, Access Mode, Tier, or Promo) first.',
      });
      return;
    }

    setIsSaving(true);
    setBanner(null);
    const nowIso = new Date().toISOString();
    const batchItems: DossierProductOverride[] = [];

    selectedIds.forEach(countryId => {
      const existing = overrides[countryId];
      const next: DossierProductOverride = {
        ...(existing || { countryId, updatedAt: nowIso }),
        countryId,
        updatedAt: nowIso,
      };
      if (bulkStatus) next.status = bulkStatus;
      if (bulkAccess) next.accessMode = bulkAccess;
      if (bulkTier) {
        next.tierId = bulkTier;
        delete next.pricing;
      }
      if (bulkPromoAction === 'make-free') {
        next.promo = {
          enabled: true,
          label: bulkPromoLabel.trim() || 'Limited-Time Free Offer',
          overridePrices: { INR: 0, USD: 0, EUR: 0 },
        };
      } else if (bulkPromoAction === 'clear') {
        delete next.promo;
      }
      batchItems.push(next);
    });

    try {
      await batchSaveDossierCatalogOverrides(batchItems, adminEmail);
      setBanner({
        type: 'success',
        message: `Updated ${batchItems.length} dossier product${batchItems.length === 1 ? '' : 's'} in Firestore.`,
      });
      setSelectedIds(new Set());
      setBulkStatus('');
      setBulkAccess('');
      setBulkTier('');
      setBulkPromoAction('');
    } catch (err) {
      console.error('Bulk dossier update failed:', err);
      setBanner({
        type: 'error',
        message: 'Bulk update failed. Verify your admin sign-in and Firestore rules.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Bulk reset to global defaults
  const handleBulkReset = async () => {
    const idsToReset = Array.from(selectedIds).filter(id => Boolean(overrides[id]));
    if (idsToReset.length === 0) {
      setBanner({
        type: 'info',
        message: 'None of the selected countries have custom overrides to reset.',
      });
      return;
    }
    setIsSaving(true);
    setBanner(null);
    try {
      await batchDeleteDossierCatalogOverrides(idsToReset);
      setBanner({
        type: 'success',
        message: `Reset ${idsToReset.length} countr${idsToReset.length === 1 ? 'y' : 'ies'} to global defaults.`,
      });
      setSelectedIds(new Set());
    } catch (err) {
      console.error('Bulk reset failed:', err);
      setBanner({
        type: 'error',
        message: 'Bulk reset failed. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Save global storefront settings & editable pricing tiers
  const handleSaveGlobalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setBanner(null);
    try {
      const saved = await saveDossierStoreSettings(settingsDraft, adminEmail);
      setSettings(saved);
      setSettingsDraft(saved);
      setDisplayCurrency(saved.defaultCurrency);
      setBanner({
        type: 'success',
        message: 'Global dossier storefront settings and pricing tiers saved to Firestore.',
      });
    } catch (err) {
      console.error('Failed to save global dossier settings:', err);
      setBanner({
        type: 'error',
        message: 'Could not save global settings. Verify your admin sign-in and Firestore rules.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateTierField = (
    tierId: DossierPricingTierId,
    field: 'label' | 'description',
    value: string
  ) => {
    setSettingsDraft(prev => ({
      ...prev,
      pricingTiers: {
        ...prev.pricingTiers,
        [tierId]: {
          ...prev.pricingTiers[tierId],
          [field]: value,
        },
      },
    }));
  };

  const updateTierPrice = (
    tierId: DossierPricingTierId,
    currency: DossierCurrency,
    raw: string
  ) => {
    const val = raw.trim() === '' ? 0 : Number(raw);
    if (!Number.isFinite(val) || val < 0) return;
    setSettingsDraft(prev => ({
      ...prev,
      pricingTiers: {
        ...prev.pricingTiers,
        [tierId]: {
          ...prev.pricingTiers[tierId],
          prices: {
            ...prev.pricingTiers[tierId].prices,
            [currency]: val,
          },
        },
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>Dossier Commercial Manager</span>
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Lock className="w-3 h-3" />
              {settings.checkoutEnabled ? 'Checkout Flag ON' : 'Checkout HOLD (Pre-Razorpay)'}
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            Manage visibility, access modes, independent INR/USD/EUR pricing, tiers, and promos
            for all {metrics.total} countries and territories from one live registry. Editorial
            country data is reused automatically with zero duplication.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('catalog')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
              subTab === 'catalog'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>Products ({metrics.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
              subTab === 'settings'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Global &amp; Tiers</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : banner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{banner.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <aside className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-950">
        <strong>Storefront preview · Payments unavailable</strong>
        <details className="mt-2 rounded-xl bg-white p-3">
          <summary className="cursor-pointer font-bold">Delivery and membership status</summary>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">
            <div><dt className="font-bold">My Library</dt><dd>Bookmarks saved in this browser</dd></div>
            <div><dt className="font-bold">Paid orders and emails</dt><dd>Automatic delivery inactive</dd></div>
            <div><dt className="font-bold">Memberships</dt><dd>Plans visible · No billing or new restrictions</dd></div>
          </dl>
        </details>
        <p className="mt-1">{resolvedProducts.filter(p=>p.isVisibleOnStorefront).length} visible editions · {resolvedProducts.filter(p=>p.isVisibleOnStorefront && p.accessMode==='paid_premium').length} listed as Premium. Catalogue settings do not process payments.</p>
        <div className="mt-2 flex flex-wrap gap-4 font-bold text-indigo-700">
          <a href="/dossiers" target="_blank" rel="noopener noreferrer">Review storefront ↗</a>
          <a href="/pricing" target="_blank" rel="noopener noreferrer">Review proposed plans ↗</a>
        </div>
      </aside>
      {import.meta.env.VITE_TEST_COMMERCE_ORIGIN && <PilotOperations key={firebaseUser?.uid}/>}
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Dossiers
          </p>
          <p className="text-2xl font-black text-slate-900 tabular-nums mt-1">{metrics.total}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {metrics.featured} featured · {metrics.customized} customized
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Storefront Status
          </p>
          <p className="text-2xl font-black text-emerald-700 tabular-nums mt-1">
            {metrics.published}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {metrics.draft} draft · {metrics.disabled} disabled
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Access Modes
          </p>
          <p className="text-2xl font-black text-indigo-700 tabular-nums mt-1">{metrics.free}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Free/Member · {metrics.paid} paid · {metrics.previewOnly} preview
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Default Currency
          </p>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {DOSSIER_CURRENCY_META[settings.defaultCurrency].label}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Default tier: {settings.pricingTiers[settings.defaultTierId].label}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
          <span>Loading live dossier catalog settings…</span>
        </div>
      ) : subTab === 'catalog' ? (
        <div className="space-y-4">
          {/* Filters Toolbar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search country, slug, ISO code, or continent…"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={continentFilter}
                  onChange={e => setContinentFilter(e.target.value)}
                  className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
                >
                  {continents.map(c => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Continents' : c}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value as 'all' | DossierProductStatus)}
                  className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  {DOSSIER_STATUSES.map(s => (
                    <option key={s} value={s}>
                      {DOSSIER_STATUS_META[s].label}
                    </option>
                  ))}
                </select>

                <select
                  value={accessFilter}
                  onChange={e => setAccessFilter(e.target.value as 'all' | DossierAccessMode)}
                  className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
                >
                  <option value="all">All Access Modes</option>
                  {DOSSIER_ACCESS_MODES.map(m => (
                    <option key={m} value={m}>
                      {DOSSIER_ACCESS_MODE_META[m].shortLabel}
                    </option>
                  ))}
                </select>

                <select
                  value={tierFilter}
                  onChange={e => setTierFilter(e.target.value as 'all' | DossierTierSelection)}
                  className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
                >
                  <option value="all">All Tiers</option>
                  {DOSSIER_PRICING_TIER_IDS.map(t => (
                    <option key={t} value={t}>
                      {settings.pricingTiers[t].label}
                    </option>
                  ))}
                  <option value="custom">Custom</option>
                </select>

                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as CatalogSortBy)}
                  className="px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
                >
                  <option value="featured">Sort: Featured First</option>
                  <option value="name-asc">Sort: A–Z</option>
                  <option value="downloads-desc">Sort: Most Downloaded</option>
                  <option value="price-asc">Sort: Price Low–High</option>
                  <option value="price-desc">Sort: Price High–Low</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                  <Filter className="w-3.5 h-3.5" />
                  Showing {filteredProducts.length} of {metrics.total}
                </span>
                <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideOnly}
                    onChange={e => setOverrideOnly(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Customized only</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={e => setFeaturedOnly(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Featured only</span>
                </label>
              </div>

              <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {DOSSIER_CURRENCIES.map(curr => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setDisplayCurrency(curr)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      displayCurrency === curr
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {selectedIds.size > 0 && (
            <div className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>
                  {selectedIds.size} selected
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="ml-2 text-slate-300 hover:text-white underline text-[11px] font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bulkStatus}
                  onChange={e => setBulkStatus(e.target.value as '' | DossierProductStatus)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="">Status: No change</option>
                  {DOSSIER_STATUSES.map(s => (
                    <option key={s} value={s}>
                      Set {DOSSIER_STATUS_META[s].label}
                    </option>
                  ))}
                </select>

                <select
                  value={bulkAccess}
                  onChange={e => setBulkAccess(e.target.value as '' | DossierAccessMode)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="">Access: No change</option>
                  {DOSSIER_ACCESS_MODES.map(m => (
                    <option key={m} value={m}>
                      Set {DOSSIER_ACCESS_MODE_META[m].shortLabel}
                    </option>
                  ))}
                </select>

                <select
                  value={bulkTier}
                  onChange={e => setBulkTier(e.target.value as '' | DossierPricingTierId)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="">Tier: No change</option>
                  {DOSSIER_PRICING_TIER_IDS.map(t => (
                    <option key={t} value={t}>
                      Set {settings.pricingTiers[t].label}
                    </option>
                  ))}
                </select>

                <select
                  value={bulkPromoAction}
                  onChange={e =>
                    setBulkPromoAction(e.target.value as '' | 'make-free' | 'clear')
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="">Promo: No change</option>
                  <option value="make-free">Make Free Promo (0)</option>
                  <option value="clear">Clear Country Promo</option>
                </select>

                {bulkPromoAction === 'make-free' && (
                  <input
                    type="text"
                    value={bulkPromoLabel}
                    onChange={e => setBulkPromoLabel(e.target.value)}
                    placeholder="Promo label"
                    maxLength={DOSSIER_FIELD_LIMITS.maxPromoLabelLength}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white w-40"
                  />
                )}

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleApplyBulk}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-extrabold text-xs cursor-pointer"
                >
                  {isSaving ? 'Saving…' : 'Apply Bulk'}
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleBulkReset}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold text-xs cursor-pointer inline-flex items-center gap-1"
                  title="Delete overrides and inherit global defaults"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}

          {/* Product Table */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-4 pr-2 w-9">
                      <input
                        type="checkbox"
                        checked={allFilteredSelected}
                        onChange={toggleSelectAllFiltered}
                        aria-label="Select all filtered countries"
                        className="rounded border-slate-300 cursor-pointer"
                      />
                    </th>
                    <th className="py-3 px-2">Country / Edition</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2">Access</th>
                    <th className="py-3 px-2">Tier</th>
                    <th className="py-3 px-2">
                      Price ({displayCurrency})
                    </th>
                    <th className="py-3 px-2 hidden xl:table-cell">All Currencies</th>
                    <th className="py-3 px-2 hidden md:table-cell">Readiness</th>
                    <th className="py-3 px-2 text-right">Downloads</th>
                    <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map(product => {
                    const priceObj = product.prices[displayCurrency];
                    const isChecked = selectedIds.has(product.countryId);
                    const hasNote = Boolean(adminNotes[product.countryId]);
                    const dlCount = downloadCounts[product.countryId] || 0;
                    const readyScore =
                      (product.completeness.hasImage ? 1 : 0) +
                      (product.completeness.hasVerifiedDate ? 1 : 0) +
                      (product.completeness.hasSources ? 1 : 0) +
                      (product.completeness.hasVerifiedFx ? 1 : 0);

                    return (
                      <tr
                        key={product.countryId}
                        className={`hover:bg-slate-50/90 transition-colors ${
                          isChecked ? 'bg-indigo-50/40' : ''
                        }`}
                      >
                        <td className="py-3 pl-4 pr-2 align-middle">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleRowSelection(product.countryId)}
                            aria-label={`Select ${product.country.name}`}
                            className="rounded border-slate-300 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-2 align-middle">
                          <div className="flex items-center gap-2.5 min-w-[180px]">
                            <CountryFlag
                              countryCode={product.country.code}
                              countryName={product.country.name}
                              fallbackEmoji={product.country.flag}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 truncate">
                                  {product.country.name}
                                </span>
                                {product.featured && (
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0" />
                                )}
                                {product.hasOverride && (
                                  <span
                                    title="Custom override active"
                                    className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"
                                  />
                                )}
                                {hasNote && (
                                  <span
                                    title="Has private admin note"
                                    className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1 rounded"
                                  >
                                    Note
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                {product.continentLabel} · {product.editionLabel}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                              product.status
                            )}`}
                          >
                            {DOSSIER_STATUS_META[product.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-2 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getAccessBadgeClass(
                              product.accessMode
                            )}`}
                          >
                            {DOSSIER_ACCESS_MODE_META[product.accessMode].shortLabel}
                          </span>
                        </td>
                        <td className="py-3 px-2 align-middle whitespace-nowrap text-slate-700 font-medium">
                          {product.tierId === 'custom'
                            ? 'Custom'
                            : settings.pricingTiers[product.tierId].label}
                        </td>
                        <td className="py-3 px-2 align-middle whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold tabular-nums ${
                                priceObj.isFree ? 'text-emerald-700' : 'text-slate-900'
                              }`}
                            >
                              {formatDossierPrice(priceObj.effective, displayCurrency)}
                            </span>
                            {priceObj.hasPromoDiscount && (
                              <span className="text-[10px] text-slate-400 line-through tabular-nums">
                                {formatDossierPrice(priceObj.base, displayCurrency)}
                              </span>
                            )}
                          </div>
                          {product.activePromoLabel && (
                            <p className="text-[10px] text-amber-700 font-semibold truncate max-w-[140px]">
                              {product.activePromoLabel}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-2 align-middle hidden xl:table-cell whitespace-nowrap text-[11px] text-slate-600 tabular-nums">
                          {formatDossierPrice(product.prices.INR.base, 'INR')} ·{' '}
                          {formatDossierPrice(product.prices.USD.base, 'USD')} ·{' '}
                          {formatDossierPrice(product.prices.EUR.base, 'EUR')}
                        </td>
                        <td className="py-3 px-2 align-middle hidden md:table-cell whitespace-nowrap">
                          <span
                            className={`text-[11px] font-bold tabular-nums ${
                              readyScore >= 4
                                ? 'text-emerald-700'
                                : readyScore >= 2
                                ? 'text-amber-700'
                                : 'text-slate-400'
                            }`}
                            title={`Photo: ${product.completeness.hasImage ? 'Yes' : 'No'} | Date: ${product.completeness.hasVerifiedDate ? 'Yes' : 'No'} | Sources: ${product.completeness.hasSources ? 'Yes' : 'No'} | FX: ${product.completeness.hasVerifiedFx ? 'Yes' : 'No'}`}
                          >
                            {readyScore}/4 checks
                          </span>
                        </td>
                        <td className="py-3 px-2 align-middle text-right tabular-nums font-semibold text-slate-700">
                          {dlCount}
                        </td>
                        <td className="py-3 pl-2 pr-4 align-middle text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleQuickToggleFeatured(product)}
                              disabled={isSaving}
                              title={product.featured ? 'Unfeature' : 'Feature on storefront'}
                              className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-400 hover:text-amber-600 cursor-pointer"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  product.featured ? 'fill-amber-400 text-amber-500' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditor(product)}
                              title={`Edit ${product.country.name}`}
                              className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPdfModal
                                  ? onOpenPdfModal(product.country)
                                  : navigateToDossierPdf(product.countryId)
                              }
                              title={`Preview ${product.country.name} dossier PDF`}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-xs text-slate-500">
                        No countries match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Global Settings & Editable Pricing Tiers */
        <form onSubmit={handleSaveGlobalSettings} className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-indigo-600" />
              <span>Global Storefront Defaults</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Default Display Currency</span>
                <select
                  value={settingsDraft.defaultCurrency}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      defaultCurrency: e.target.value as DossierCurrency,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {DOSSIER_CURRENCIES.map(c => (
                    <option key={c} value={c}>
                      {DOSSIER_CURRENCY_META[c].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Default Product Status</span>
                <select
                  value={settingsDraft.defaultStatus}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      defaultStatus: e.target.value as DossierProductStatus,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {DOSSIER_STATUSES.map(s => (
                    <option key={s} value={s}>
                      {DOSSIER_STATUS_META[s].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Default Access Mode</span>
                <select
                  value={settingsDraft.defaultAccessMode}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      defaultAccessMode: e.target.value as DossierAccessMode,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {DOSSIER_ACCESS_MODES.map(m => (
                    <option key={m} value={m}>
                      {DOSSIER_ACCESS_MODE_META[m].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Default Pricing Tier</span>
                <select
                  value={settingsDraft.defaultTierId}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      defaultTierId: e.target.value as DossierPricingTierId,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {DOSSIER_PRICING_TIER_IDS.map(t => (
                    <option key={t} value={t}>
                      {settingsDraft.pricingTiers[t].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.storefrontEnabled}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      storefrontEnabled: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>Enable public /dossiers storefront</span>
              </label>

              <label className="inline-flex items-center gap-2 font-semibold text-amber-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.checkoutEnabled}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      checkoutEnabled: e.target.checked,
                    }))
                  }
                  className="rounded border-amber-300"
                />
                <span>Checkout ready flag (keep OFF until Razorpay backend launches)</span>
              </label>
            </div>
          </div>

          {/* Pricing Tier Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Coins className="w-4 h-4 text-emerald-600" />
                <span>Editable Pricing Tiers (Independent INR, USD &amp; EUR)</span>
              </h3>
              <button
                type="button"
                onClick={() =>
                  setSettingsDraft(prev => ({
                    ...prev,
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
                  }))
                }
                className="text-[11px] font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore initial tier prices</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {DOSSIER_PRICING_TIER_IDS.map(tierId => {
                const tier = settingsDraft.pricingTiers[tierId];
                return (
                  <div
                    key={tierId}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs"
                  >
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Tier ID: {tierId}
                      </span>
                      <input
                        type="text"
                        value={tier.label}
                        onChange={e => updateTierField(tierId, 'label', e.target.value)}
                        maxLength={DOSSIER_FIELD_LIMITS.maxTierLabelLength}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-900"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-600">Description</span>
                      <input
                        type="text"
                        value={tier.description}
                        onChange={e => updateTierField(tierId, 'description', e.target.value)}
                        maxLength={DOSSIER_FIELD_LIMITS.maxTierDescLength}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700"
                      />
                    </label>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {DOSSIER_CURRENCIES.map(curr => (
                        <label key={curr} className="space-y-1">
                          <span className="font-bold text-slate-600">
                            {curr} ({DOSSIER_CURRENCY_META[curr].symbol})
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={DOSSIER_FIELD_LIMITS.maxPrice}
                            step={curr === 'INR' ? '1' : '0.01'}
                            value={tier.prices[curr]}
                            onChange={e => updateTierPrice(tierId, curr, e.target.value)}
                            className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold tabular-nums text-slate-900"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Global Promotion */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4 text-xs">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-600" />
              <span>Global Promotion &amp; Free Launch Offer</span>
            </h3>

            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.globalPromo.enabled}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      globalPromo: { ...prev.globalPromo, enabled: e.target.checked },
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>Enable global promotion</span>
              </label>

              <label className="inline-flex items-center gap-2 font-semibold text-emerald-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.globalPromo.makeAllFree)}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      globalPromo: { ...prev.globalPromo, makeAllFree: e.target.checked },
                    }))
                  }
                  className="rounded border-emerald-300"
                />
                <span>Make all paid dossiers FREE (₹0 / $0 / €0)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Promo Label</span>
                <input
                  type="text"
                  value={settingsDraft.globalPromo.label || ''}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      globalPromo: { ...prev.globalPromo, label: e.target.value },
                    }))
                  }
                  maxLength={DOSSIER_FIELD_LIMITS.maxPromoLabelLength}
                  placeholder="e.g. Launch Gift Offer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Discount % (if not FREE)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="1"
                  value={settingsDraft.globalPromo.discountPercent ?? 0}
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      globalPromo: {
                        ...prev.globalPromo,
                        discountPercent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="font-bold text-slate-700">Ends On (optional)</span>
                <input
                  type="date"
                  value={
                    settingsDraft.globalPromo.endsAt
                      ? settingsDraft.globalPromo.endsAt.slice(0, 10)
                      : ''
                  }
                  onChange={e =>
                    setSettingsDraft(prev => ({
                      ...prev,
                      globalPromo: {
                        ...prev.globalPromo,
                        endsAt: e.target.value ? `${e.target.value}T23:59:59.000Z` : undefined,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500">
              Last saved: {settings.updatedAt.slice(0, 16).replace('T', ' ')} UTC
              {settings.updatedBy ? ` · by ${settings.updatedBy}` : ''}
            </p>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving…' : 'Save Global Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Individual Country Override Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between gap-3 z-10">
              <div className="flex items-center gap-2.5">
                <CountryFlag
                  countryCode={editingProduct.country.code}
                  countryName={editingProduct.country.name}
                  fallbackEmoji={editingProduct.country.flag}
                  size="sm"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {editingProduct.country.name} — Commercial Settings
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    ID: {editingProduct.countryId} · {editingProduct.continentLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveIndividual} className="p-5 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Status</span>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as DossierProductStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {DOSSIER_STATUSES.map(s => (
                      <option key={s} value={s}>
                        {DOSSIER_STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Access Mode</span>
                  <select
                    value={editAccessMode}
                    onChange={e => setEditAccessMode(e.target.value as DossierAccessMode)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {DOSSIER_ACCESS_MODES.map(m => (
                      <option key={m} value={m}>
                        {DOSSIER_ACCESS_MODE_META[m].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Pricing Tier</span>
                  <select
                    value={editTierId}
                    onChange={e => setEditTierId(e.target.value as DossierTierSelection)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {DOSSIER_PRICING_TIER_IDS.map(t => (
                      <option key={t} value={t}>
                        {settings.pricingTiers[t].label}
                      </option>
                    ))}
                    <option value="custom">Custom Prices</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Independent Base Price Overrides (leave blank to inherit tier, enter 0 for FREE)</span>
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-600">INR (₹)</span>
                    <input
                      type="number"
                      min={0}
                      max={DOSSIER_FIELD_LIMITS.maxPrice}
                      step="1"
                      value={editPriceINR}
                      onChange={e => setEditPriceINR(e.target.value)}
                      placeholder={String(
                        settings.pricingTiers[
                          editTierId === 'custom' ? settings.defaultTierId : editTierId
                        ].prices.INR
                      )}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-600">USD ($)</span>
                    <input
                      type="number"
                      min={0}
                      max={DOSSIER_FIELD_LIMITS.maxPrice}
                      step="0.01"
                      value={editPriceUSD}
                      onChange={e => setEditPriceUSD(e.target.value)}
                      placeholder={String(
                        settings.pricingTiers[
                          editTierId === 'custom' ? settings.defaultTierId : editTierId
                        ].prices.USD
                      )}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-600">EUR (€)</span>
                    <input
                      type="number"
                      min={0}
                      max={DOSSIER_FIELD_LIMITS.maxPrice}
                      step="0.01"
                      value={editPriceEUR}
                      onChange={e => setEditPriceEUR(e.target.value)}
                      placeholder={String(
                        settings.pricingTiers[
                          editTierId === 'custom' ? settings.defaultTierId : editTierId
                        ].prices.EUR
                      )}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-3">
                <label className="inline-flex items-center gap-2 font-bold text-amber-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editPromoEnabled}
                    onChange={e => setEditPromoEnabled(e.target.checked)}
                    className="rounded border-amber-300"
                  />
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Enable country promotional price / free offer</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={editPromoLabel}
                    onChange={e => setEditPromoLabel(e.target.value)}
                    placeholder="Promo label (e.g. Launch Gift)"
                    maxLength={DOSSIER_FIELD_LIMITS.maxPromoLabelLength}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
                  />
                  <input
                    type="date"
                    value={editPromoEndsAt}
                    onChange={e => setEditPromoEndsAt(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    min={0}
                    max={DOSSIER_FIELD_LIMITS.maxPrice}
                    step="1"
                    value={editPromoINR}
                    onChange={e => setEditPromoINR(e.target.value)}
                    placeholder="Promo INR (0 = FREE)"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                  />
                  <input
                    type="number"
                    min={0}
                    max={DOSSIER_FIELD_LIMITS.maxPrice}
                    step="0.01"
                    value={editPromoUSD}
                    onChange={e => setEditPromoUSD(e.target.value)}
                    placeholder="Promo USD (0 = FREE)"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                  />
                  <input
                    type="number"
                    min={0}
                    max={DOSSIER_FIELD_LIMITS.maxPrice}
                    step="0.01"
                    value={editPromoEUR}
                    onChange={e => setEditPromoEUR(e.target.value)}
                    placeholder="Promo EUR (0 = FREE)"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Edition Label (optional)</span>
                  <input
                    type="text"
                    value={editEditionLabel}
                    onChange={e => setEditEditionLabel(e.target.value)}
                    maxLength={DOSSIER_FIELD_LIMITS.maxEditionLabelLength}
                    placeholder="e.g. 2026 Flagship Edition"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Badge (optional)</span>
                  <input
                    type="text"
                    value={editBadge}
                    onChange={e => setEditBadge(e.target.value)}
                    maxLength={DOSSIER_FIELD_LIMITS.maxBadgeLabelLength}
                    placeholder="e.g. Bestseller"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Sort Order</span>
                  <input
                    type="number"
                    min={0}
                    max={DOSSIER_FIELD_LIMITS.maxSortOrder}
                    value={editSortOrder}
                    onChange={e => setEditSortOrder(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 tabular-nums"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editFeatured}
                    onChange={e => setEditFeatured(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Feature this dossier on /dossiers</span>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-bold text-slate-700">
                  Private Admin Note (stored in adminData/dossierNotes — never public)
                </span>
                <textarea
                  rows={2}
                  value={editAdminNote}
                  onChange={e => setEditAdminNote(e.target.value)}
                  maxLength={DOSSIER_FIELD_LIMITS.maxAdminNoteLength}
                  placeholder="Optional internal note for editorial review or pricing rationale…"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                />
              </label>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                {editingProduct.hasOverride ? (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() =>
                      handleResetIndividual(
                        editingProduct.countryId,
                        editingProduct.country.name
                      )
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Global Default</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Currently inheriting global defaults
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving…' : 'Save Country'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
