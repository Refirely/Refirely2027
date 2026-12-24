import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Country } from '../types';
import { useApp, AuthSuccessSession } from '../context/AppContext';
import {
  DossierExportOptions,
  generateCountryDossierPdf,
  getShortTermVisasForCountry,
  preloadDossierBrandAssets,
} from '../utils/exportCountryDossierPdf';
import {
  generateDossierPreviewPdf,
  generateDossierContentsPdf,
} from '../utils/exportDossierPreviewAndContentsPdf';
import { getFaqsForCountry } from '../data/countryFaqs';
import { getCountryHealthcareProfile } from '../data/countryHealthcare';
import { getCountryTravelMobility } from '../data/countryTravelMobility';
import { getCountryHousingProfile } from '../data/countryHousingAndRentals';
import { getCountryGastronomyProfile } from '../data/countryFoodAndGastronomy';
import {
  getCountryExpatReceptionProfile,
  getCorridorReceptionNote,
} from '../data/countryExpatReception';
import {
  getCountryEmergencyHelpProfile,
  resolveEmbassyHelpForNationality,
} from '../data/countryEmergencyHelp';
import { getCountryDossierFreshness } from '../utils/dossierFreshness';
import {
  BuyerNationalityId,
  GLOBAL_NEUTRAL_ID,
  UNSET_NATIONALITY_SENTINEL,
  buildAllCountryNationalityOptions,
  getBuyerNationalityDossierBundle,
  getDisplayNationalityName,
  getUserSavedNationality,
  isGlobalNeutralOrUnset,
  isIndiaNationality,
  normalizeNationalitySelection,
} from '../data/buyerNationalityProfiles';
import { CountryFlag } from './CountryFlag';
import { DossierBookShowcase } from './DossierBookShowcase';
import {
  DOSSIER_ACCESS_MODE_META,
  DOSSIER_CURRENCIES,
  DOSSIER_CURRENCY_META,
} from '../data/dossierCatalogDefaults';
import {
  formatDossierPrice,
  resolveDossierProduct,
} from '../utils/dossierCatalogService';
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  SlidersHorizontal,
  Printer,
  Check,
  Lock,
  Store,
  Eye,
  ListTree,
  Globe,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

interface CountryDossierPdfPageProps {
  country: Country;
  initialBuyerNationality?: BuyerNationalityId;
}

export const CountryDossierPdfPage: React.FC<CountryDossierPdfPageProps> = ({
  country,
  initialBuyerNationality = 'none',
}) => {
  const {
    navigateToCountry,
    setCurrentView,
    countries,
    trackDossierDownload,
    currentUserId,
    isAuthenticated,
    userProfile,
    journalEntries,
    threads,
    meetups,
    openAuthModal,
    isOwnerAdmin,
    dossierStoreSettings,
    dossierCatalogOverrides,
    dossierDisplayCurrency,
    setDossierDisplayCurrency,
  } = useApp();

  const resolvedProduct = useMemo(
    () =>
      resolveDossierProduct(
        country,
        dossierStoreSettings,
        dossierCatalogOverrides[country.id]
      ),
    [country, dossierStoreSettings, dossierCatalogOverrides]
  );

  const activeCurrencyPrice = resolvedProduct.prices[dossierDisplayCurrency];
  const isFreeByAccessMode =
    resolvedProduct.accessMode === 'public_free' ||
    resolvedProduct.accessMode === 'registered_free';
  const isFreeByPromo =
    resolvedProduct.accessMode === 'paid_premium' && activeCurrencyPrice.isFree;
  const isDownloadBlockedByStatus = resolvedProduct.status === 'disabled' && !isOwnerAdmin;
  const isPreviewOnlyBlocked = resolvedProduct.accessMode === 'preview_only' && !isOwnerAdmin;
  const isPaidCheckoutPending =
    resolvedProduct.accessMode === 'paid_premium' &&
    !activeCurrencyPrice.isFree &&
    !resolvedProduct.isCheckoutReady &&
    !isOwnerAdmin;
  const isFullPdfDisabled =
    isDownloadBlockedByStatus || isPreviewOnlyBlocked || isPaidCheckoutPending;
  const isPublicFreeMode = resolvedProduct.accessMode === 'public_free';
  const accessMeta = DOSSIER_ACCESS_MODE_META[resolvedProduct.accessMode];

  const isSignedInMember = Boolean(isAuthenticated && currentUserId !== 'guest');
  const savedUserNationality = isSignedInMember ? getUserSavedNationality(userProfile) : '';
  const savedNationalityNormalized = savedUserNationality
    ? normalizeNationalitySelection(savedUserNationality)
    : '';
  const savedNationalityLabel = savedUserNationality
    ? getDisplayNationalityName(savedUserNationality)
    : '';

  const defaultCommercial = Boolean(isOwnerAdmin);
  const [commercialEdition, setCommercialEdition] = useState<boolean>(defaultCommercial);
  const [buyerNationality, setBuyerNationality] = useState<BuyerNationalityId>(() => {
    if (defaultCommercial) return GLOBAL_NEUTRAL_ID;
    if (!isGlobalNeutralOrUnset(initialBuyerNationality)) {
      return normalizeNationalitySelection(initialBuyerNationality);
    }
    return savedNationalityNormalized || GLOBAL_NEUTRAL_ID;
  });

  const hasSelectedCountry = !isGlobalNeutralOrUnset(buyerNationality);

  const [options, setOptions] = useState<DossierExportOptions>(() => {
    const initialNat = defaultCommercial
      ? GLOBAL_NEUTRAL_ID
      : !isGlobalNeutralOrUnset(initialBuyerNationality)
      ? normalizeNationalitySelection(initialBuyerNationality)
      : savedNationalityNormalized || GLOBAL_NEUTRAL_ID;
    return {
      includeExecutiveSummary: true,
      includePersonalReadinessAndJournal: !defaultCommercial,
      includeVisaAndLegal: true,
      includeShortTermVisas: true,
      includeHealthcareAndInsurance: true,
      includeCostAndBudget: true,
      includeHousingAndRentals: true,
      includeFIREModeling: true,
      includeFoodAndGastronomy: true,
      includeTravelAndMobility: true,
      includeClimateAndTowns: true,
      includeDemographicsAndLifestyle: true,
      includeDiscreetNightlife: true,
      includeRelocationFaqs: true,
      includeCommunityAndMeetups: true,
      includeEmergencyHelpAndEmbassy: true,
      includeCustomisedForYou: !isGlobalNeutralOrUnset(initialNat),
    };
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [previewSuccess, setPreviewSuccess] = useState(false);
  const [isGeneratingIndex, setIsGeneratingIndex] = useState(false);
  const [indexSuccess, setIndexSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    preloadDossierBrandAssets();
    const shouldBeCommercial = Boolean(isOwnerAdmin);
    const nextNationality = shouldBeCommercial
      ? GLOBAL_NEUTRAL_ID
      : !isGlobalNeutralOrUnset(initialBuyerNationality)
      ? normalizeNationalitySelection(initialBuyerNationality)
      : savedNationalityNormalized || GLOBAL_NEUTRAL_ID;

    setCommercialEdition(shouldBeCommercial);
    setBuyerNationality(nextNationality);
    setOptions(prev => ({
      ...prev,
      includePersonalReadinessAndJournal: !shouldBeCommercial,
      includeCustomisedForYou: !isGlobalNeutralOrUnset(nextNationality),
    }));
    setExportSuccess(false);
    setPreviewSuccess(false);
    setIndexSuccess(false);
    setExportError(null);
  }, [country.id, isOwnerAdmin, initialBuyerNationality, savedNationalityNormalized]);

  const countryThreads = useMemo(
    () => threads.filter(t => t.countryId === country.id),
    [threads, country.id]
  );
  const countryMeetups = useMemo(
    () => meetups.filter(m => m.countryId === country.id),
    [meetups, country.id]
  );
  const journalEntry = journalEntries[country.id];

  const faqs = useMemo(() => getFaqsForCountry(country), [country]);
  const shortVisas = useMemo(() => getShortTermVisasForCountry(country), [country]);
  const hc = useMemo(() => getCountryHealthcareProfile(country), [country]);
  const mobility = useMemo(() => getCountryTravelMobility(country), [country]);
  const emergencyHelp = useMemo(() => getCountryEmergencyHelpProfile(country), [country]);
  const housing = useMemo(() => getCountryHousingProfile(country), [country]);
  const gastronomy = useMemo(() => getCountryGastronomyProfile(country), [country]);
  const reception = useMemo(() => getCountryExpatReceptionProfile(country), [country]);
  const freshness = useMemo(
    () => getCountryDossierFreshness(country.id, country.name, country.lastVerified),
    [country.id, country.name, country.lastVerified]
  );

  const activeCountryName = isGlobalNeutralOrUnset(buyerNationality)
    ? ''
    : getDisplayNationalityName(buyerNationality);
  const isUnsetSelected = buyerNationality === UNSET_NATIONALITY_SENTINEL;
  const showAnyCountryDropdown = Boolean(isOwnerAdmin || commercialEdition);

  const nationalityDropdownOptions = useMemo(() => {
    if (showAnyCountryDropdown) {
      return buildAllCountryNationalityOptions(countries);
    }
    return [
      { id: GLOBAL_NEUTRAL_ID, label: 'Global Neutral (None Selected)' },
      savedNationalityLabel
        ? {
            id: savedNationalityNormalized,
            label: `Your Nationality (${savedNationalityLabel})`,
          }
        : {
            id: UNSET_NATIONALITY_SENTINEL,
            label: 'Your Nationality (Not set yet)',
          },
    ];
  }, [showAnyCountryDropdown, countries, savedNationalityLabel, savedNationalityNormalized]);

  const corridorReception = useMemo(
    () => (activeCountryName ? getCorridorReceptionNote(country, activeCountryName) : null),
    [country, activeCountryName]
  );

  const embassyContact = useMemo(
    () => (activeCountryName ? resolveEmbassyHelpForNationality(country, activeCountryName) : null),
    [country, activeCountryName]
  );

  const buyerNationalityBundle = useMemo(
    () =>
      activeCountryName && options.includeCustomisedForYou
        ? getBuyerNationalityDossierBundle(country, buyerNationality)
        : null,
    [country, activeCountryName, options.includeCustomisedForYou, buyerNationality]
  );

  const estimatedPageCount = useMemo(() => {
    let pages = 5; // Cover + TOC + Roadmap Pt1 + Roadmap Pt2 + Governance/Seal
    if (options.includeExecutiveSummary) pages += 2;
    if (options.includeVisaAndLegal) pages += 2;
    if (options.includeShortTermVisas) pages += 1;
    if (options.includeHealthcareAndInsurance) pages += 4;
    if (options.includeCostAndBudget) pages += 2;
    if (options.includeHousingAndRentals) pages += 2;
    if (options.includeFIREModeling) pages += 1;
    if (options.includeFoodAndGastronomy) pages += 3;
    if (options.includeTravelAndMobility) pages += 6;
    if (options.includeClimateAndTowns) pages += 2;
    if (options.includeDemographicsAndLifestyle) pages += 2;
    if (options.includeRelocationFaqs) pages += faqs.length > 4 ? 3 : 2;
    if (options.includeCommunityAndMeetups) pages += 2;
    if (options.includeEmergencyHelpAndEmbassy) pages += 1;
    if (options.includeCustomisedForYou) pages += 1;
    return pages;
  }, [options, faqs.length]);

  const activeSectionsCount = Object.values(options).filter(Boolean).length;

  const chapterItems: Array<{
    key: keyof DossierExportOptions;
    chapter: string;
    title: string;
    pages: string;
    desc: string;
  }> = [
    {
      key: 'includeExecutiveSummary',
      chapter: 'Ch 01–01B',
      title: 'Executive Profile, 6-Axis Radar & SWOT',
      pages: '2 pp',
      desc: 'Country overview, core benchmark metrics, radar scores, and key trade-offs.',
    },
    {
      key: 'includePersonalReadinessAndJournal',
      chapter: 'Personal',
      title: 'Personal Readiness & Journal Notes',
      pages: 'Inline',
      desc: 'Your 4% FIRE benchmark and private journal entries for this destination.',
    },
    {
      key: 'includeVisaAndLegal',
      chapter: 'Ch 02–02B',
      title: 'Visa, PR & 10-Point Legal Matrix',
      pages: '2 pp',
      desc: `${country.visa.retirementVisaName} thresholds, residency rules, and tax matrix.`,
    },
    {
      key: 'includeShortTermVisas',
      chapter: 'Ch 03',
      title: `Short-Stay & Trial Visas (${shortVisas.length} Options)`,
      pages: '1 p',
      desc: 'Tourist waivers, digital nomad permits, and scouting decision frameworks.',
    },
    {
      key: 'includeHealthcareAndInsurance',
      chapter: 'Ch 04–06B',
      title: 'Healthcare, Emergency & Insurance',
      pages: '4 pp',
      desc: `Routine care, ${hc.emergencyServices.emergencyNumberPrimary} ER triage, 3 insurance tiers, and cash tariffs.`,
    },
    {
      key: 'includeCostAndBudget',
      chapter: 'Ch 07–07B',
      title: 'Cost of Living & Budget Calculator',
      pages: '2 pp',
      desc: 'Dual-currency monthly costs, 3 lifestyle tiers, and budget breakdowns.',
    },
    {
      key: 'includeHousingAndRentals',
      chapter: 'Ch 08–08B',
      title: 'Housing Markets, Leases & Caution Zones',
      pages: '2 pp',
      desc: `${housing.safeExpatNeighborhoods.length} prime enclaves, tenant fees, statutory lease terms, and safety.`,
    },
    {
      key: 'includeFIREModeling',
      chapter: 'Ch 09',
      title: 'FIRE Financial Modeling & SWR',
      pages: '1 p',
      desc: '4.0% vs 3.5% safe withdrawal rates and 30-year geo-arbitrage longevity.',
    },
    {
      key: 'includeFoodAndGastronomy',
      chapter: 'Ch 10–10C',
      title: 'Food Heritage, Meals & Dining Costs',
      pages: '3 pp',
      desc: `${gastronomy.nationalDishes.length} signature dishes, daily meal rhythms, veg/vegan ease, and hygiene.`,
    },
    {
      key: 'includeTravelAndMobility',
      chapter: 'Ch 11–13C',
      title: 'Travel, Mobility & Solo Female Safety',
      pages: '6 pp',
      desc: `${mobility.retireeActivities.length} pursuits, transit, couples/solo guides, night walkability & rideshare tips.`,
    },
    {
      key: 'includeClimateAndTowns',
      chapter: 'Ch 14–15',
      title: `Climate Cycles & Top Expat Towns (${country.topCities.length})`,
      pages: '2 pp',
      desc: 'Seasonal weather graphs and side-by-side regional town comparisons.',
    },
    {
      key: 'includeDemographicsAndLifestyle',
      chapter: 'Ch 16',
      title: 'Demographics & Social Culture',
      pages: '1 p',
      desc: 'Median age, gender ratios, community openness, and social integration.',
    },
    {
      key: 'includeDiscreetNightlife',
      chapter: 'Ch 16B',
      title: 'Evening Social & Nightlife Guide',
      pages: '1 p',
      desc: 'Evening districts, dining/social scenes, and practical safety guidelines.',
    },
    {
      key: 'includeRelocationFaqs',
      chapter: 'Ch 17–17C',
      title: `Readiness Checklist & FAQs (${faqs.length})`,
      pages: faqs.length > 4 ? '3 pp' : '2 pp',
      desc: '4-pillar readiness checklist, banking, tax residency, and lease FAQs.',
    },
    {
      key: 'includeCommunityAndMeetups',
      chapter: 'Ch 18–18B',
      title: 'Expat Mentors, Meetups & Reception',
      pages: '2 pp',
      desc: `${countryMeetups.length} meetups, ${countryThreads.length} discussions, and local foreigner reception.`,
    },
    {
      key: 'includeEmergencyHelpAndEmbassy',
      chapter: 'Ch 18C',
      title: 'Emergency Helplines & Dialing Protocol',
      pages: '1 p',
      desc: `Police (${emergencyHelp.helplines[0]?.number || hc.emergencyServices.emergencyNumberPrimary}), ambulance, roaming, and local dialing tips.`,
    },
    {
      key: 'includeCustomisedForYou',
      chapter: 'Ch 18D',
      title: 'Customised for You (Nationality & Embassy)',
      pages: '1–2 pp',
      desc: isIndiaNationality(activeCountryName)
        ? 'Includes India Buyer Brief (INR lakh/crore, LRS, TCS, tax residency, DTAA, legalisation) + Indian embassy desk & corridor reception.'
        : activeCountryName
        ? `Includes official ${activeCountryName} Embassy / Consular Desk & ${country.name} host-country reception notes.`
        : 'Global Neutral selected. Pick Your Nationality (or a country in Admin mode) to enable Chapter 18D.',
    },
  ];

  const handleNationalityChange = (nextRaw: string) => {
    setBuyerNationality(nextRaw);
    const shouldInclude = !isGlobalNeutralOrUnset(nextRaw);
    setOptions(prev => ({ ...prev, includeCustomisedForYou: shouldInclude }));
    setExportSuccess(false);
  };

  const toggleOption = (key: keyof DossierExportOptions) => {
    if (key === 'includeCustomisedForYou') {
      if (options.includeCustomisedForYou) {
        // Unchecking Ch. 18D switches cleanly back to Global Neutral
        setBuyerNationality(GLOBAL_NEUTRAL_ID);
        setOptions(prev => ({ ...prev, includeCustomisedForYou: false }));
      } else if (hasSelectedCountry) {
        setOptions(prev => ({ ...prev, includeCustomisedForYou: true }));
      } else if (!showAnyCountryDropdown && savedNationalityNormalized) {
        setBuyerNationality(savedNationalityNormalized);
        setOptions(prev => ({ ...prev, includeCustomisedForYou: true }));
      } else if (!showAnyCountryDropdown) {
        // Prompt user to fill in their nationality in Dashboard / Passport
        setBuyerNationality(UNSET_NATIONALITY_SENTINEL);
        setOptions(prev => ({ ...prev, includeCustomisedForYou: false }));
      } else {
        setOptions(prev => ({ ...prev, includeCustomisedForYou: false }));
      }
      setExportSuccess(false);
      return;
    }
    setOptions(prev => ({ ...prev, [key]: !prev[key] }));
    setExportSuccess(false);
  };

  const selectAllChapters = () => {
    setOptions({
      includeExecutiveSummary: true,
      includePersonalReadinessAndJournal: !commercialEdition,
      includeVisaAndLegal: true,
      includeShortTermVisas: true,
      includeHealthcareAndInsurance: true,
      includeCostAndBudget: true,
      includeHousingAndRentals: true,
      includeFIREModeling: true,
      includeFoodAndGastronomy: true,
      includeTravelAndMobility: true,
      includeClimateAndTowns: true,
      includeDemographicsAndLifestyle: true,
      includeDiscreetNightlife: true,
      includeRelocationFaqs: true,
      includeCommunityAndMeetups: true,
      includeEmergencyHelpAndEmbassy: true,
      includeCustomisedForYou: hasSelectedCountry,
    });
    setExportSuccess(false);
  };

  const toggleCommercialEdition = () => {
    setCommercialEdition(prev => {
      const next = !prev;
      setOptions(curr => ({
        ...curr,
        includePersonalReadinessAndJournal: !next,
        includeCustomisedForYou: hasSelectedCountry,
      }));
      setExportSuccess(false);
      return next;
    });
  };

  const executeAuthorizedPdfDownload = async (
    forceAuthenticated = false,
    freshSession?: AuthSuccessSession
  ) => {
    setIsGenerating(true);
    setExportSuccess(false);
    setExportError(null);
    const activeProfile = freshSession?.userProfile ?? userProfile;
    const activeUserId = freshSession?.userId ?? currentUserId;
    const activeJournalEntry = freshSession?.journalEntries?.[country.id] ?? journalEntry;
    const activeIsAuthenticated =
      freshSession?.isAuthenticated ?? (forceAuthenticated || isSignedInMember);

    trackDossierDownload(
      country.id,
      country.name,
      commercialEdition
        ? `Gumroad-Ready ${estimatedPageCount}-Page PDF Dossier`
        : `Comprehensive ${estimatedPageCount}-Page PDF Dossier`
    );
    try {
      await generateCountryDossierPdf({
        country,
        userProfile: commercialEdition ? undefined : activeProfile,
        isAuthenticated: commercialEdition ? false : activeIsAuthenticated,
        currentUserId: commercialEdition ? 'commercial' : activeUserId,
        journalEntry: commercialEdition ? undefined : activeJournalEntry,
        threads: countryThreads,
        meetups: countryMeetups,
        options,
        commercialEdition,
        buyerNationality,
      });
      setExportSuccess(true);
    } catch (err) {
      console.error('Failed to generate dossier PDF:', err);
      setExportError('Could not generate the PDF right now. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const buildPdfAuthPrompt = (isPrintAction = false) => ({
    badge: isPrintAction ? 'FREE MEMBER PRINT & PDF' : 'FREE MEMBER DOWNLOAD',
    title: `Unlock Your ${country.name} Illustrated Dossier`,
    subtitle: `Your custom edition includes ${activeSectionsCount} selected chapters, charts, infographics, and destination photos. Create a free account or sign in to ${isPrintAction ? 'print and save' : 'download'} instantly.`,
    perks: [
      'Instant vector PDF packed with visual charts, gauges & infographics',
      'Personalized with your 4% FIRE math, journal notes & embassy contacts',
      'Free forever — revisit saved havens & get updated dossiers anytime',
    ],
    ctaLabel: isPrintAction ? 'Create Free Account & Print' : 'Create Free Account & Download PDF',
    countryName: country.name,
    pageCount: estimatedPageCount,
  });

  const handleDownloadPdf = async () => {
    if (isFullPdfDisabled) return;
    if (isPublicFreeMode || isOwnerAdmin) {
      await executeAuthorizedPdfDownload(true);
      return;
    }
    if (!isSignedInMember) {
      openAuthModal('signup', buildPdfAuthPrompt(false), session => {
        void executeAuthorizedPdfDownload(true, session);
      });
      return;
    }
    await executeAuthorizedPdfDownload(true);
  };

  const handleBrowserPrint = () => {
    if (isFullPdfDisabled) return;
    if (isPublicFreeMode || isOwnerAdmin) {
      trackDossierDownload(
        country.id,
        country.name,
        `Comprehensive ${estimatedPageCount}-Page PDF Dossier (Print)`
      );
      window.print();
      return;
    }
    if (!isSignedInMember) {
      openAuthModal('signup', buildPdfAuthPrompt(true), () => {
        trackDossierDownload(
          country.id,
          country.name,
          `Comprehensive ${estimatedPageCount}-Page PDF Dossier (Print)`
        );
        window.print();
      });
      return;
    }
    trackDossierDownload(
      country.id,
      country.name,
      `Comprehensive ${estimatedPageCount}-Page PDF Dossier (Print)`
    );
    window.print();
  };

  const handleDownloadFreePreview = async () => {
    setIsGeneratingPreview(true);
    setPreviewSuccess(false);
    setExportError(null);
    try {
      await generateDossierPreviewPdf(country, options, estimatedPageCount);
      setPreviewSuccess(true);
    } catch (err) {
      console.error('Failed to generate preview PDF:', err);
      setExportError('Could not generate the free preview PDF. Please try again.');
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleDownloadFreeIndex = async () => {
    setIsGeneratingIndex(true);
    setIndexSuccess(false);
    setExportError(null);
    try {
      await generateDossierContentsPdf(country, options, estimatedPageCount);
      setIndexSuccess(true);
    } catch (err) {
      console.error('Failed to generate contents index PDF:', err);
      setExportError('Could not generate the 1-page index PDF. Please try again.');
    } finally {
      setIsGeneratingIndex(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 lg:pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateToCountry(country.id)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors cursor-pointer text-left min-w-0 min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">Back to {country.name} Dossier</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{freshness.editionVersion}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {freshness.lastCollectedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">About {estimatedPageCount} pages</span>
          </div>
        </div>
      </div>

      {/* Editorial Book Launch Hero */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-indigo-600 to-amber-500"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-x-12">
            <div className="min-w-0 space-y-3 text-center lg:text-left lg:col-start-6 lg:col-span-7">
              <div className="flex items-center justify-center lg:justify-start gap-2.5">
                <CountryFlag
                  countryCode={country.code}
                  countryName={country.name}
                  fallbackEmoji={country.flag}
                  size="lg"
                  className="w-7 h-5 rounded-[2px] ring-1 ring-slate-200 shrink-0"
                />
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
                  {country.region} · {resolvedProduct.editionLabel}
                </span>
              </div>

              <h1 className="text-balance text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {country.name} Retirement &amp; Relocation Dossier
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {country.tagline.trim().replace(/([^.!?])$/, '$1.')} Use this illustrated guide to compare monthly budgets, review
                healthcare options and plan your first stay in {country.name}.
              </p>

              {/* Quiet editorial metadata strip */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 pt-1">
                <span className="font-semibold text-slate-900">About {estimatedPageCount} pages</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{activeSectionsCount} chapters selected</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>A4 PDF</span>
              </div>
            </div>

            <div className="min-w-0 lg:col-start-1 lg:col-span-5 lg:row-start-1 lg:row-span-2">
              <div className="relative isolate flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-teal-50 via-indigo-50 to-amber-50 px-3 pt-5 pb-4 sm:px-6 sm:pt-8 lg:h-full">
                <div aria-hidden="true" className="pointer-events-none absolute -z-10 top-12 size-80 rounded-full border border-white/90 shadow-[0_0_0_36px_rgba(255,255,255,0.28),0_0_0_72px_rgba(255,255,255,0.22)]" />
                <DossierBookShowcase
                  country={country}
                  pageCount={estimatedPageCount}
                  variant="cover"
                  coverSubtitle={resolvedProduct.editionLabel}
                  onOpenEdition={handleDownloadPdf}
                />
                <div className="w-full max-w-sm mt-5 border-t border-slate-300/60 pt-4">
                  <p className="mb-3 text-center text-xs font-semibold text-slate-700">Try a sample without signing in</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadFreePreview}
                      disabled={isGeneratingPreview}
                      className="inline-flex items-center justify-center gap-1.5 px-1.5 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-indigo-950 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 leading-tight"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {isGeneratingPreview
                          ? 'Building...'
                          : previewSuccess
                          ? 'Preview Ready ✓'
                          : 'Free 6-Page Preview'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadFreeIndex}
                      disabled={isGeneratingIndex}
                      className="inline-flex items-center justify-center gap-1.5 px-1.5 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-indigo-950 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 leading-tight"
                    >
                      <ListTree className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>
                        {isGeneratingIndex
                          ? 'Building...'
                          : indexSuccess
                          ? 'Index Ready ✓'
                          : 'Free 1-Page Index'}
                      </span>
                    </button>

                  </div>
                </div>
              </div>
            </div>
            <div className="min-w-0 lg:col-start-6 lg:col-span-7">
              {/* Action Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
                {/* Commercial Edition & Pricing Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                  {isFreeByAccessMode && resolvedProduct.status === 'published' ? (
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 font-bold text-teal-800">
                        <CheckCircle2 className="size-5" />
                        {isPublicFreeMode ? 'Free today without sign-in' : 'Free for members today'}
                      </p>
                      {activeCurrencyPrice.base > 0 && (
                        <p aria-live="polite" className="text-xs font-medium text-slate-600">
                          Planned list price · {formatDossierPrice(activeCurrencyPrice.base, dossierDisplayCurrency)} {dossierDisplayCurrency}
                        </p>
                      )}
                      {resolvedProduct.badge && <p className="text-xs font-bold text-indigo-700">{resolvedProduct.badge}</p>}
                    </div>
                  ) : (
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        {resolvedProduct.editionLabel}
                      </span>
                      {resolvedProduct.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          {resolvedProduct.badge}
                        </span>
                      )}
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {resolvedProduct.status === 'disabled'
                          ? 'Unavailable'
                          : accessMeta.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
                      <span className="text-xl font-black text-slate-900 font-mono tabular-nums">
                        {resolvedProduct.status === 'disabled'
                          ? 'Unavailable'
                          : resolvedProduct.accessMode === 'preview_only'
                          ? 'Preview Only'
                          : isFreeByAccessMode || activeCurrencyPrice.isFree
                          ? 'FREE'
                          : formatDossierPrice(
                              activeCurrencyPrice.effective,
                              dossierDisplayCurrency
                            )}
                      </span>
                      {resolvedProduct.accessMode === 'paid_premium' &&
                        activeCurrencyPrice.hasPromoDiscount &&
                        activeCurrencyPrice.base > 0 && (
                          <span className="text-xs font-semibold text-slate-400 line-through font-mono">
                            {formatDossierPrice(
                              activeCurrencyPrice.base,
                              dossierDisplayCurrency
                            )}
                          </span>
                        )}
                      {resolvedProduct.activePromoLabel &&
                        resolvedProduct.accessMode === 'paid_premium' && (
                          <span className="text-[11px] font-bold text-emerald-700">
                            {resolvedProduct.activePromoLabel}
                          </span>
                        )}
                    </div>
                  </div>

                  )}
                  <div className="flex items-center gap-1 rounded-xl bg-slate-50 border border-slate-200 p-1 shrink-0">
                    {DOSSIER_CURRENCIES.map(cur => {
                      const active = dossierDisplayCurrency === cur;
                      return (
                        <button
                          key={cur}
                          aria-pressed={active}
                          type="button"
                          onClick={() => setDossierDisplayCurrency(cur)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                          title={DOSSIER_CURRENCY_META[cur].label}
                        >
                          {cur}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Buyer Nationality Selector */}
                <div className="space-y-3 pb-4 border-b border-slate-200/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div>
                        <label
                          htmlFor="edition-buyer-nationality"
                          className="text-xs font-bold text-slate-900 block"
                        >
                          {showAnyCountryDropdown
                            ? 'Target Nationality (Ch. 18D · Any Country)'
                            : 'Reader Nationality (Ch. 18D)'}
                        </label>
                        <span className="text-[11px] text-slate-500 block">
                          {activeCountryName
                            ? `Chapter 18D enabled for ${activeCountryName}`
                            : 'Global Neutral — Chapter 18D unchecked'}
                        </span>
                      </div>
                    </div>
                    <select
                      id="edition-buyer-nationality"
                      value={buyerNationality}
                      onChange={e => handleNationalityChange(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 min-h-[40px] max-w-full sm:max-w-[270px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {nationalityDropdownOptions.map(opt => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!showAnyCountryDropdown && isUnsetSelected && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>
                        We don&apos;t have your country details yet. Add your nationality in your
                        Dashboard / Digital Passport to enable embassy contacts, host reception,
                        and Chapter 18D.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          isSignedInMember
                            ? setCurrentView('dashboard')
                            : openAuthModal('login')
                        }
                        className="font-bold text-indigo-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer text-left sm:text-right"
                      >
                        {isSignedInMember ? 'Open Dashboard →' : 'Sign In →'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Owner Admin Commercial Edition Toggle */}
                {isOwnerAdmin && (
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={commercialEdition}
                      onChange={toggleCommercialEdition}
                      className="mt-0.5 h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        <Store className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        Gumroad-Ready Commercial Edition
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {commercialEdition
                          ? `Strips personal name, email, exact download timestamp, and user notes. Uses Data Reviewed (${freshness.lastCollectedDate}).`
                          : 'Off: includes your personal profile, notes, and timestamp.'}
                      </span>
                    </div>
                  </label>
                )}

                {/* Status / Access Notice when full download is paused */}
                {isFullPdfDisabled && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
                    <p className="font-bold">
                      {isDownloadBlockedByStatus
                        ? 'This dossier edition is temporarily unavailable.'
                        : isPreviewOnlyBlocked
                        ? 'Preview Only — Full Edition Coming Soon'
                        : `Paid Edition (${formatDossierPrice(
                            activeCurrencyPrice.effective,
                            dossierDisplayCurrency
                          )}) — Online Checkout Coming Soon`}
                    </p>
                    <p className="text-[11px] text-amber-900/90 leading-relaxed">
                      Find the free preview and index below the book cover.
                    </p>
                  </div>
                )}

                {/* Primary Download Button */}
                <motion.button
                  type="button"
                  whileHover={isFullPdfDisabled ? undefined : { scale: 1.01 }}
                  whileTap={isFullPdfDisabled ? undefined : { scale: 0.99 }}
                  onClick={handleDownloadPdf}
                  disabled={isGenerating || activeSectionsCount === 0 || isFullPdfDisabled}
                  className="w-full py-3.5 px-5 min-h-[48px] rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-slate-900 hover:from-teal-700 hover:via-indigo-700 hover:to-slate-950 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-indigo-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isFullPdfDisabled || (!isSignedInMember && !isPublicFreeMode && !isOwnerAdmin) ? (
                    <Lock className="w-4 h-4 shrink-0" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isGenerating
                      ? `Preparing PDF...`
                      : isDownloadBlockedByStatus
                      ? 'Edition Temporarily Unavailable'
                      : isPreviewOnlyBlocked
                      ? 'Preview Only — Full Edition Coming Soon'
                      : isPaidCheckoutPending
                      ? `Paid Edition (${formatDossierPrice(
                          activeCurrencyPrice.effective,
                          dossierDisplayCurrency
                        )}) — Checkout Coming Soon`
                      : exportSuccess
                      ? `Downloaded PDF — Download Again`
                      : isPublicFreeMode
                      ? `Download Full PDF (Free)`
                      : isFreeByPromo
                      ? isSignedInMember
                        ? `Download Full PDF (Promo FREE)`
                        : `Unlock Promo FREE PDF`
                      : isSignedInMember || isOwnerAdmin
                      ? `Download Full PDF`
                      : `Unlock & Download PDF (Free)`}
                  </span>
                </motion.button>

                <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                  <a href="#chapters" className="inline-flex items-center gap-2 py-2 font-bold text-indigo-700 hover:underline">
                    <SlidersHorizontal className="size-4" /> Choose chapters for your PDF
                  </a>
                  <button
                    type="button"
                    onClick={handleBrowserPrint}
                    disabled={isFullPdfDisabled}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 hover:underline text-slate-600 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Print View</span>
                  </button>
                </div>

                {exportError && (
                  <p className="text-xs font-semibold text-rose-700">{exportError}</p>
                )}

                {exportSuccess ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Your {country.name} PDF is ready. Check your browser downloads.</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {isFullPdfDisabled
                        ? 'Preview and Index PDFs remain free to download while full edition checkout is offline.'
                        : isPublicFreeMode
                        ? 'Public free edition — full PDF downloads immediately without sign-up.'
                        : isSignedInMember
                        ? 'Your free member download is unlocked.'
                        : 'Sign in or create a free account to download the complete book.'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-teal-950 text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-7">
          <h2 className="flex items-center gap-2 text-teal-200 font-bold text-xs uppercase tracking-[0.16em]">
            <BookOpen className="size-4" /> Inside the guide
          </h2>
          <div className="mt-4 grid sm:grid-cols-3 gap-5 sm:gap-8">
            {[
              ['Residency', country.visa.retirementVisaName],
              ['Healthcare', 'Routine care, insurance and emergency contacts'],
              ['Living costs', 'Single and couple budgets across three lifestyles'],
            ].map(([title, detail], index) => (
              <div key={title} className="flex gap-3">
                <span className="text-amber-300 font-mono text-sm mt-0.5">0{index+1}</span>
                <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-slate-200">{detail}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Main Content: Snapshot + Interactive Table of Contents */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 grid gap-5 md:grid-cols-2">
          <div>
            <h2 className="font-bold text-slate-900">Download and keep your copy</h2>
            <p className="my-2 text-sm leading-relaxed text-slate-600">
              Save the PDF from your browser for personal reading or printing. Please keep private notes private and do not redistribute or resell the file.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-bold text-indigo-700">
              <a className="hover:underline" href="/delivery-policy">Digital delivery</a>
              <a className="hover:underline" href="/terms">Personal licence</a>
              <a className="hover:underline" href="/refund-policy">Refund policy</a>
            </div>
          </div>
          <div className="md:border-l md:border-slate-200 md:pl-6">
            <h2 className="font-bold text-slate-900">Comparing several destinations?</h2>
            <p className="my-2 text-sm leading-relaxed text-slate-600">
              Compare the proposed one-time purchase for {country.name} with monthly and annual plans covering 209 destinations. Paid checkout is coming soon.
            </p>
            <a className="text-sm font-bold text-indigo-700 hover:underline" href="/pricing">Compare membership plans →</a>
          </div>
        </section>
        {/* Compact Key Benchmarks Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
              Monthly Budget
            </span>
            <span className="mt-1 block font-mono text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              ${country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString('en-US')} / $
              {country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString('en-US')}
            </span>
            <span className="text-[11px] text-slate-500">Single / Couple (USD)</span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
              Primary Visa Income
            </span>
            <span className="mt-1 block font-mono text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              ${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo
            </span>
            <span className="text-[11px] text-slate-500 truncate block">
              {country.visa.retirementVisaName}
            </span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
              Healthcare Score
            </span>
            <span className="mt-1 block font-mono text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {country.lifestyle.healthcareScore}/100
            </span>
            <span className="text-[11px] text-slate-500">
              ER: {hc.emergencyServices.emergencyNumberPrimary}
            </span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
              Data Reviewed
            </span>
            <span className="mt-1 block text-base sm:text-lg font-extrabold text-slate-900">
              {freshness.lastCollectedDate}
            </span>
            <span className="text-[11px] text-slate-500">{freshness.editionVersion}</span>
          </div>
        </section>

        {/* Active Customisation Callout (if a Nationality is enabled for Ch. 18D) */}
        {activeCountryName && options.includeCustomisedForYou && (
          <section className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-900">
              <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Included in Chapter 18D · {activeCountryName}</span>
            </div>
            {buyerNationalityBundle ? (
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                <span className="font-bold">{buyerNationalityBundle.headline}:</span>{' '}
                {buyerNationalityBundle.rows.map(r => r.category).join(', ')}.
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Includes official {activeCountryName} Embassy / Consular Desk and {country.name}{' '}
                host-country reception notes. Full home-country tax, remittance, and legalisation
                briefs for {activeCountryName} are not added yet.
              </p>
            )}
            {embassyContact && (
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold">
                  Consular Desk ({embassyContact.nationality} → {embassyContact.destinationCountry}):
                </span>{' '}
                {embassyContact.missionName} · 24/7 Emergency: {embassyContact.emergencyPhone}
              </p>
            )}
            {corridorReception && (
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold">{corridorReception.corridorLabel}:</span>{' '}
                {corridorReception.overview}
              </p>
            )}
          </section>
        )}

        {/* Interactive Chapter Selector / Table of Contents */}
        <section id="chapters" className="space-y-4 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-indigo-700">
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-[0.14em]">
                  Table of Contents &amp; Custom Chapters
                </span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 tracking-tight">
                What&apos;s Inside the {country.name} Edition
              </h2>
            </div>

            <button
              type="button"
              onClick={selectAllChapters}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-bold text-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Select All ({activeSectionsCount}/{chapterItems.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapterItems.map(item => {
              const checked = Boolean(options[item.key]);
              return (
                <label
                  key={item.key}
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                    checked
                      ? 'bg-white border-indigo-200 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200/80 opacity-65 hover:opacity-90'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOption(item.key)}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        {item.chapter}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">
                        {item.pages}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Governance & Roadmap Footer Note */}
          <div className="rounded-2xl bg-slate-900 text-slate-200 p-5 sm:p-6 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-300">
              Always Included · Chapters 19, 19B &amp; 20
            </p>
            <p className="text-sm font-semibold text-white">
              12-Month Relocation Roadmap, Official Sources &amp; Edition Seal
            </p>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              Every exported PDF also includes the dedicated cover page, clickable Table of Contents, 12-month execution checklist, source URLs, and general information notice.
            </p>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Download Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 pt-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-900 truncate">
              {country.name} Dossier
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              About {estimatedPageCount} pages · {activeSectionsCount} modules
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGenerating || activeSectionsCount === 0 || isFullPdfDisabled}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-slate-900 text-white text-xs font-bold shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullPdfDisabled || (!isSignedInMember && !isPublicFreeMode && !isOwnerAdmin) ? (
              <Lock className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {isGenerating
                ? 'Building...'
                : isFullPdfDisabled
                ? resolvedProduct.status === 'disabled'
                  ? 'Unavailable'
                  : isPreviewOnlyBlocked
                  ? 'Preview Only'
                  : 'Checkout Soon'
                : 'Download PDF'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
