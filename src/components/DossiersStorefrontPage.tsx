import {funnel} from '../utils/growth'
import {GuideCard,rank} from './GuideShelf'
import {SlidersHorizontal} from 'lucide-react'
import {GuideBundles} from './GuideBundles'
import {useReleases,mergeRelease,money,type Release} from './CommercialCatalog';
import {PortugalOffer} from './PortugalOffer';
import {SaveEdition, ReadingList} from './ReadingList';
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Download,
  Lock,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  DossierAccessMode,
  DossierCurrency,
  DossierTierSelection,
  ResolvedDossierProduct,
} from '../types/dossierCatalog';
import {
  DOSSIER_ACCESS_MODES,
  DOSSIER_ACCESS_MODE_META,
  DOSSIER_CURRENCIES,
  DOSSIER_CURRENCY_META,
  DOSSIER_PRICING_TIER_IDS,
} from '../data/dossierCatalogDefaults';
import {
  formatDossierPrice,
  isPromoCurrentlyActive,
  plannedTierPrice,
  resolveAllDossierProducts,
} from '../utils/dossierCatalogService';
import { DossierBookShowcase } from './DossierBookShowcase';

type StorefrontSort = 'featured' | 'name-asc' | 'price-asc' | 'price-desc' | 'downloads-desc';

const INITIAL_GRID_COUNT = 24;

function estimateQuickPageCount(countryId: string): number {
  if (countryId === 'portugal') return 100;
  if (countryId === 'thailand') return 40;
  return 36;
}

function hasSalePrice(product: ResolvedDossierProduct, currency: DossierCurrency) {
  const {base, effective} = product.prices[currency];
  return product.accessMode === 'paid_premium' && effective > 0 && effective < base;
}

const StorefrontBookCard: React.FC<{
  product: ResolvedDossierProduct;
  release?: Release;
  currency: DossierCurrency;
  index: number;
  onOpen: () => void;
}> = ({ product, currency, index, onOpen, release }) => {
  const { country } = product;

  const priceInfo = product.prices[currency];
  const isPaidHolding =
    product.accessMode === 'paid_premium' && !priceInfo.isFree && !product.isCheckoutReady;

  const ctaLabel = release ? 'Buy & Download' :
    product.accessMode === 'public_free'
      ? 'Open free edition'
      : product.accessMode === 'registered_free'
      ? 'Open free member edition'
      : product.accessMode === 'preview_only'
      ? 'Preview Edition'
      : priceInfo.isFree
      ? 'Free Promo Offer'
      : product.isCheckoutReady
      ? 'View edition'
      : 'Preview edition';

  const onSale = hasSalePrice(product, currency);

  const floatDelay = (index % 6) * 0.28;

  return (
    <article className="group flex flex-col items-center text-center px-2 pt-2 pb-1">
      {/* Standing 3D Hardcover Book (exact hero look & feel) */}
      <div className="relative w-full flex flex-col items-center">
        <DossierBookShowcase
          country={country}
          pageCount={release?.pages??estimateQuickPageCount(country.id)}
          variant="shelf"
          onOpenEdition={onOpen}
          releaseVersion={release?.version}
          coverSubtitle={product.tierId === 'master' ? 'Master Edition' : product.editionLabel}
          badgeText={onSale ? 'On sale' : product.tierId === 'master' ? undefined : product.badge || (product.featured ? 'Featured' : undefined)}
          floatDelay={floatDelay}
        />

        {/* Subtle editorial bookshelf ledge grounding each volume */}
        <div
          aria-hidden="true"
          className="w-[82%] max-w-[238px] h-2 -mt-1 rounded-full bg-gradient-to-b from-stone-300/80 via-stone-200/60 to-transparent shadow-[0_6px_14px_-4px_rgba(15,23,42,0.16)]"
        />
      </div>

      {/* Minimal Bookshop Caption Underneath: Price & Action Only */}
      <div className="mt-3.5 w-full max-w-[232px] space-y-2">
        <div className="flex flex-wrap items-baseline justify-center gap-2 tabular-nums">
          {onSale && (
            <s className="text-sm font-semibold text-slate-500">
              <span className="sr-only">Regular price </span>
              {release ? money(release.regular,currency) : formatDossierPrice(priceInfo.base, currency)}
            </s>
          )}
          <strong className="text-lg font-extrabold text-teal-800">
            {release ? money(release.prices,currency) : formatDossierPrice(priceInfo.effective, currency)}
          </strong>
        </div>

        <p className="text-xs text-slate-600 font-medium">{release?release.pages+' pages':product.editionLabel} · Digital PDF</p>
        {!release && isPaidHolding && (
          <p className="text-[10px] font-semibold text-amber-700 flex items-center justify-center gap-1">
            <Lock className="w-2.5 h-2.5" />
            <span>Checkout launching soon</span>
          </p>
        )}

        <div>
          <button
            type="button"
            onClick={onOpen}
            aria-label={`${ctaLabel} for ${country.name}`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] rounded-xl bg-gradient-to-r from-teal-700 to-indigo-700 hover:brightness-110 text-white text-[11px] font-bold shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            {product.accessMode === 'public_free' || product.accessMode === 'registered_free' ? (
              <Download className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{ctaLabel}</span>
          </button>
          <a href={'/dossier/'+encodeURIComponent(country.id)} aria-label={`Preview and contents for ${country.name}`}
            className="block mx-auto py-2 text-xs font-semibold text-indigo-700 hover:underline cursor-pointer">
            Free preview &amp; contents →
          </a>
          <a className="block text-center py-2 text-xs font-bold text-teal-800 hover:underline" href={'/country/'+encodeURIComponent(country.id)}>Read the {country.name} guide →</a>
          <SaveEdition id={country.id} name={country.name}/>
        </div>
      </div>
    </article>
  );
};

export const DossiersStorefrontPage: React.FC = () => {
  const {
    countries,
    dossierStoreSettings,
    dossierCatalogOverrides,
    dossierDisplayCurrency,
    setDossierDisplayCurrency,
    dossierDownloads,
    navigateToDossierPdf,
    setCurrentView,
  } = useApp();

  React.useEffect(()=>{funnel('store_view','catalogue')},[])
  const [searchTerm, setSearchTerm] = useState('');
  const [continentFilter, setContinentFilter] = useState('All');
  const [accessFilter, setAccessFilter] = useState<'all' | DossierAccessMode>('all');
  const [tierFilter, setTierFilter] = useState<'all' | DossierTierSelection>('all');
  const [sortBy, setSortBy] = useState<StorefrontSort>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_GRID_COUNT);

  const downloadCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of dossierDownloads) {
      map[d.countryId] = (map[d.countryId] || 0) + 1;
    }
    return map;
  }, [dossierDownloads]);

  const promo = dossierStoreSettings.globalPromo;
  const [now, setNow] = useState(Date.now);
  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const promoActive = isPromoCurrentlyActive(promo, now);
  const discount = promoActive ? (promo.makeAllFree ? 100 : promo.discountPercent ?? 0) : 0;

  const {items,paused,state,refresh,indiaRates}=useReleases();
  const publishedProducts = useMemo(
    () =>
      resolveAllDossierProducts(
        countries,
        dossierStoreSettings,
        dossierCatalogOverrides, now
      ).map(p=>mergeRelease(p,items.get(p.countryId))).filter(p => p.isVisibleOnStorefront && !paused.includes(p.countryId) && (!['spain','thailand'].includes(p.countryId) || items.has(p.countryId))),
    [countries, dossierStoreSettings, dossierCatalogOverrides, now,items,paused]
  );

  const continents = useMemo(() => {
    const set = new Set<string>();
    for (const p of publishedProducts) {
      if (p.continentLabel) set.add(p.continentLabel);
    }
    return ['All', ...Array.from(set).sort()];
  }, [publishedProducts]);

  const [masters,setMasters]=useState(true)
  const [filters,toggleFilters]=useState(false)
  const count=publishedProducts.filter(p=>items.has(p.countryId)).length
  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = publishedProducts.filter(p => {
      if(masters&&!items.has(p.countryId))return false;
      if (q) {
        const hit =
          p.country.name.toLowerCase().includes(q) ||
          p.country.capital.toLowerCase().includes(q) ||
          p.continentLabel.toLowerCase().includes(q) ||
          p.countryId.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (continentFilter !== 'All' && p.continentLabel !== continentFilter) return false;
      if (accessFilter !== 'all' && p.accessMode !== accessFilter) return false;
      if (tierFilter !== 'all' && p.tierId !== tierFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'featured') {
        if(masters&&rank(a.countryId)!==rank(b.countryId))return rank(a.countryId)-rank(b.countryId);
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'downloads-desc') {
        const diff = (downloadCounts[b.countryId] || 0) - (downloadCounts[a.countryId] || 0);
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'price-asc') {
        const diff =
          a.prices[dossierDisplayCurrency].effective -
          b.prices[dossierDisplayCurrency].effective;
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      if (sortBy === 'price-desc') {
        const diff =
          b.prices[dossierDisplayCurrency].effective -
          a.prices[dossierDisplayCurrency].effective;
        return diff !== 0 ? diff : a.country.name.localeCompare(b.country.name);
      }
      return a.country.name.localeCompare(b.country.name);
    });

    return list;
  }, [
    publishedProducts,masters,items,
    searchTerm,
    continentFilter,
    accessFilter,
    tierFilter,
    sortBy,
    downloadCounts,
    dossierDisplayCurrency,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Storefront kill-switch state
  if (!dossierStoreSettings.storefrontEnabled) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm space-y-4">
          <BookOpen className="w-10 h-10 text-indigo-600 mx-auto" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            Dossiers Catalogue Temporarily Paused
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our dedicated PDF Dossiers catalogue is currently being updated. You can continue
            browsing all {countries.length} countries and interactive calculators in our Haven
            Directory.
          </p>
          <button
            type="button"
            onClick={() => {
              setCurrentView('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Havens</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-white to-amber-50 text-slate-900 pb-20">

      <div className="store31">
        <div className="bar31"><div><div className="kicker31"><BookOpen size={16}/> Dossier store</div><h1>Country <span>dossiers</span></h1></div>
        <select aria-label="Display currency" value={dossierDisplayCurrency} onChange={e=>setDossierDisplayCurrency(e.target.value as DossierCurrency)}>
        {DOSSIER_CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></div>
        <p>Compare costs, visas and healthcare. Preview any Master guide for free.</p>
        <div className="tools31">
            <div className="relative min-w-0 flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search" aria-label="Search country, capital or continent"
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setVisibleCount(INITIAL_GRID_COUNT);
                }}
                placeholder="Country or capital"
                className="w-full pl-9 pr-3 py-2.5 text-base bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>

        <button type="button" aria-expanded={filters} aria-controls="filters31" onClick={()=>toggleFilters(!filters)}><SlidersHorizontal size={17}/> Filters{sortBy!=='featured'||continentFilter!=='All'||accessFilter!=='all'||tierFilter!=='all'?' •':''}</button></div>
        <div id="filters31" hidden={!filters}>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Region" value={continentFilter}
                onChange={e => {
                  setContinentFilter(e.target.value);
                  setVisibleCount(INITIAL_GRID_COUNT);
                }}
                className="px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
              >
                {continents.map(c => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Continents' : c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Access" value={accessFilter}
                onChange={e => {
                  setAccessFilter(e.target.value as 'all' | DossierAccessMode);
                  setVisibleCount(INITIAL_GRID_COUNT);
                }}
                className="px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
              >
                <option value="all">All Access Types</option>
                {DOSSIER_ACCESS_MODES.map(m => (
                  <option key={m} value={m}>
                    {DOSSIER_ACCESS_MODE_META[m].label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Edition" value={tierFilter}
                onChange={e => {
                  setTierFilter(e.target.value as 'all' | DossierTierSelection);
                  setVisibleCount(INITIAL_GRID_COUNT);
                }}
                className="px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
              >
                <option value="all">All Editions</option>
                {DOSSIER_PRICING_TIER_IDS.map(t => (
                  <option key={t} value={t}>
                    {dossierStoreSettings.pricingTiers[t].label}
                  </option>
                ))}
                <option value="custom">Custom</option>
              </select>

              <select
                aria-label="Sort guides" value={sortBy}
                onChange={e => setSortBy(e.target.value as StorefrontSort)}
                className="px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
              >
                <option value="featured">Featured First</option>
                <option value="name-asc">Name A–Z</option>
                <option value="downloads-desc">Most Downloaded</option>
                <option value="price-asc">Price Low–High</option>
                <option value="price-desc">Price High–Low</option>
              </select>
            </div>

        </div>
        <GuideBundles indiaRates={indiaRates} items={items} paused={paused} ready={state==='ready'} displayCurrency={dossierDisplayCurrency}/>
        <div className="tabs31">{[true,false].map(v=><button key={String(v)} aria-pressed={masters===v} onClick={()=>{setMasters(v);setVisibleCount(INITIAL_GRID_COUNT)}}>{v?'Master PDFs':'All countries'}{state==='ready'?' · '+(v?count:publishedProducts.length):''}</button>)}</div>
        {(searchTerm||continentFilter!=='All'||accessFilter!=='all'||tierFilter!=='all')&&<>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
            <span>
              Showing <strong className="text-slate-900">{displayedProducts.length}</strong> of{' '}
              <strong className="text-slate-900">{filteredProducts.length}</strong> published
              dossiers ({DOSSIER_CURRENCY_META[dossierDisplayCurrency].label})
            </span>
            {(searchTerm ||
              continentFilter !== 'All' ||
              accessFilter !== 'all' ||
              tierFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setContinentFilter('All');
                  setAccessFilter('all');
                  setTierFilter('all');
                  setVisibleCount(INITIAL_GRID_COUNT);
                }}
                className="text-indigo-700 hover:underline font-bold cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </>}
        {/* Animated 3D Bookshelf Grid */}
        {state!=='ready' ? (
          <section role="status" className="rounded-3xl bg-gradient-to-r from-teal-50 via-sky-50 to-indigo-50 p-8 text-center text-indigo-950">
            {state==='loading' ? <span className="motion-safe:animate-pulse">Checking editions and prices…</span> :
              <>We couldn’t load current editions and prices. <button type="button" onClick={refresh} className="font-bold underline text-indigo-700">Retry catalogue</button></>}
          </section>
        ) : displayedProducts.length > 0 ? (
          <section className="shelf31">
            {displayedProducts.map((product, index) => (
              items.has(product.countryId)?<GuideCard key={product.countryId} store release={items.get(product.countryId)!} country={product.country} currency={dossierDisplayCurrency}/>:<StorefrontBookCard
                key={product.countryId}
                product={product}
                currency={dossierDisplayCurrency}
                index={index}
                onOpen={() => navigateToDossierPdf(product.countryId)}
              />
            ))}
          </section>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No dossiers match your filters.</p>
            <p className="text-xs text-slate-500">
              Try All countries or clear your filters.
            </p>
          </div>
        )}

        {/* Load More / Show All */}
        {hasMore && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 pb-6">
            <button
              type="button"
              onClick={() => setVisibleCount(prev => prev + 24)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
            >
              Load 24 More ({filteredProducts.length - visibleCount} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filteredProducts.length)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Show All {filteredProducts.length}
            </button>
          </div>
        )}

        <ReadingList/>
        <details className="my-6 rounded-2xl border border-indigo-100 bg-white p-4" open={typeof location!=='undefined'&&location.hash==='#portugal-offer'||undefined}>
          <summary className="cursor-pointer font-bold py-2">Pricing, downloads and delivery</summary>
        <section aria-labelledby="edition-prices" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="edition-prices" className="text-xl font-black tracking-tight text-slate-900">
              {dossierStoreSettings.checkoutEnabled ? 'Edition prices' : 'Planned edition prices'}
            </h2>
            <span className="text-xs text-slate-600 font-bold">Per dossier · {dossierDisplayCurrency}</span>
          </div>
          {discount > 0 && (
            <div className="rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-700 text-white px-4 py-3 text-sm font-bold">
              {promo.label || 'Introductory offer'} · {discount}% off listed prices
              {promo.endsAt && Number.isFinite(Date.parse(promo.endsAt)) && (
                <span> · Ends {new Date(promo.endsAt).toLocaleString()}</span>
              )}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3" aria-live="polite">
            {DOSSIER_PRICING_TIER_IDS.map(id => {
              const tier = dossierStoreSettings.pricingTiers[id];
              const base = tier.prices[dossierDisplayCurrency];
              const price = plannedTierPrice(base, dossierDisplayCurrency, discount);
              return (
                <div key={id} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800">{tier.label}</p>
                  <p className="my-1 flex flex-wrap items-baseline gap-2">
                    <strong className="text-xl font-black tabular-nums">{formatDossierPrice(price, dossierDisplayCurrency)}</strong>
                    {price < base && <s className="text-sm text-slate-500">{formatDossierPrice(base, dossierDisplayCurrency)}</s>}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{tier.description}</p>
                </div>
              );
            })}
          </div>
          <p className="text-sm text-slate-600">
            Editions and offers vary by destination. Check the label below each cover for current access.
            Free member editions remain free when you sign in.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-indigo-700">
            <a href="/pricing" className="hover:underline">Compare memberships →</a>
            <a href="/delivery-policy" className="hover:underline">Digital delivery</a>
            <a href="/refund-policy" className="hover:underline">Refunds &amp; cancellations</a>
            <a href="#dossier-faq" className="hover:underline">Common questions</a>
          </div>
        </section>
          {state==='ready'&&!paused.includes('portugal')&&<div id="portugal-offer"><PortugalOffer/></div>}
          <a className="text-indigo-700 font-bold" href="/guides">Planning guides and comparisons →</a>
        </details>
        <section id="dossier-faq" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black mb-3">Before you download</h2>
          {[
            ['What can I preview?', 'Open a country edition and choose the six-page preview or one-page contents index. Both are free without signing in.'],
            ['Why do I see prices and free editions?', 'A Master guide is a one-time purchase priced by billing country. A free member edition costs nothing when you sign in. No payment details are needed for a free download.'],
            ['How do I receive my dossier?', 'Download purchased PDFs from My Library using your checkout account. Save a copy for offline reading or printing. No physical book is shipped.'],
            ['What if my download fails?', 'Try the download again with the same account. If you still need help, contact hola@refirely.com with the country and edition.'],
          ].map(([question, answer]) => (
            <details key={question} className="border-t border-slate-200 py-3 text-sm">
              <summary className="cursor-pointer font-bold text-indigo-900">{question}</summary>
              <p className="mt-2 text-slate-600">{answer}</p>
            </details>
          ))}
        </section>

        {/* Transparent Digital-Product Footer Notice */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-5 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-bold text-slate-900">
              100% Digital PDF Dossiers · No Physical Shipping
            </p>
            <p>
              Free 1-page Contents Index and Illustrated Preview PDFs are available without login on
              every edition page. Currently not registered under GST.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-semibold text-indigo-700 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCurrentView('delivery-policy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:underline cursor-pointer"
            >
              Delivery Policy
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentView('refund-policy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:underline cursor-pointer"
            >
              Refund Policy
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentView('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:underline cursor-pointer"
            >
              Explore Havens →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
