import {six} from '../data/sixReviews'
import {ReadingFocus} from './ReadingFocus';
import {supportsPaths,type Focus} from '../utils/readingPaths';
import {getWorldCountryFlag} from '../data/userAccounts';
import {useReleases,money} from './CommercialCatalog';
import {accountOrigin} from './AccountLibrary';
import {PortugalOffer} from './PortugalOffer';
import {ResidenceFields,useResidence} from './ResidenceFields';
import {SaveEdition} from './ReadingList';
import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Country } from '../types';
import { useApp, AuthSuccessSession } from '../context/AppContext';
import {
  DossierExportOptions,
  generateCountryDossierPdf,
  getShortTermVisasForCountry,
  preloadDossierBrandAssets,
  getActivePdfTypographyInfo,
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
  const catalog=useReleases();
  const commercial=catalog.items.get(country.id);
  const offerId=country.id+'-offer';
  const unavailable=!commercial && (country.id==="spain"||catalog.state!=='ready'||catalog.paused.includes(country.id));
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
    unavailable || isDownloadBlockedByStatus || isPreviewOnlyBlocked || isPaidCheckoutPending;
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
  const {currentPersona}=useApp();
  const [focus,setFocus]=useState<Focus>(defaultCommercial||!supportsPaths(country.id)?'both':currentPersona);
  useEffect(()=>{setFocus(defaultCommercial||!supportsPaths(country.id)?'both':currentPersona)},[country.id,defaultCommercial,currentPersona]);
  const [commercialEdition, setCommercialEdition] = useState<boolean>(defaultCommercial);
  const [buyerNationality, setBuyerNationality] = useState<BuyerNationalityId>(() => {

    if (!isGlobalNeutralOrUnset(initialBuyerNationality)) {
      return normalizeNationalitySelection(initialBuyerNationality);
    }
    return savedNationalityNormalized || GLOBAL_NEUTRAL_ID;
  });

  const hasSelectedCountry = !isGlobalNeutralOrUnset(buyerNationality);

  const [options, setOptions] = useState<DossierExportOptions>(() => {
    const initialNat = !isGlobalNeutralOrUnset(initialBuyerNationality)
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
    const nextNationality = !isGlobalNeutralOrUnset(initialBuyerNationality)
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
    [country]
  );
  const activePdfFontInfo = useMemo(() => getActivePdfTypographyInfo(), [country.id]);

  const activeCountryName = isGlobalNeutralOrUnset(buyerNationality)
    ? ''
    : getDisplayNationalityName(buyerNationality);
  const isUnsetSelected = buyerNationality === UNSET_NATIONALITY_SENTINEL;
  const [residence,setResidence,residenceStatus]=useResidence(currentUserId,country.id);
  const showAnyCountryDropdown = true;

  const nationalityDropdownOptions = useMemo(() => {
    if (showAnyCountryDropdown) {
      return buildAllCountryNationalityOptions(countries);
    }
    return [
      { id: GLOBAL_NEUTRAL_ID, label: 'Global Neutral (None Selected)' },
      savedNationalityLabel
        ? {
            id: savedNationalityNormalized,
            label: `${savedNationalityLabel}`,
          }
        : {
            id: UNSET_NATIONALITY_SENTINEL,
            label: 'Your Nationality (Not set yet)',
          },
    ];
  }, [showAnyCountryDropdown, countries, savedNationalityLabel, savedNationalityNormalized]);



  const embassyContact = useMemo(
    () => (activeCountryName ? resolveEmbassyHelpForNationality(country, activeCountryName) : null),
    [country, activeCountryName]
  );

  const buyerNationalityBundle = useMemo(
    () =>
      activeCountryName && options.includeCustomisedForYou
        ? getBuyerNationalityDossierBundle(country, buyerNationality,residence)
        : null,
    [country, activeCountryName, options.includeCustomisedForYou, buyerNationality,residence]
  );

  const estimatedPageCount = useMemo(() => {
    let pages = 5; // Cover + TOC + Roadmap Pt1 + Roadmap Pt2 + Governance/Seal
    if (options.includeExecutiveSummary) pages += 2;
    if (options.includeVisaAndLegal) pages += 2;
    if (options.includeShortTermVisas) pages += 1;
    if (options.includeHealthcareAndInsurance) pages += 4;
    if (options.includeCostAndBudget) pages += 4;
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

  const activeSectionsCount = Object.entries(options).filter(([key,value])=>value && (focus!=='nomad'||key!=='includeFIREModeling')).length;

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
        : 'Global Neutral selected. Select a passport country to enable Chapter 18D.',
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
        ? `Publisher ${estimatedPageCount}-Page PDF Dossier`
        : `Comprehensive ${estimatedPageCount}-Page PDF Dossier`
    );
    try {
      await generateCountryDossierPdf({
        focus,
        country,
        userProfile: commercialEdition ? undefined : activeProfile,
        isAuthenticated: commercialEdition ? false : activeIsAuthenticated,
        currentUserId: commercialEdition ? 'commercial' : activeUserId,
        journalEntry: commercialEdition ? undefined : activeJournalEntry,
        threads: countryThreads,
        meetups: countryMeetups,
        options,
        commercialEdition,
        buyerNationality,residence,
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
    if(commercial){document.getElementById(offerId)?.scrollIntoView({block:'center'});return;}
    if (unavailable || isFullPdfDisabled) return;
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
    if (commercial) return;
    if (unavailable || isFullPdfDisabled) return;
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
    trackDossierDownload(country.id,country.name,'Preview request');
    if(country.id==='portugal'){window.location.assign('/dossiers/portugal/v1.0/preview.pdf');return;}
    if(commercial&&country.id!=='portugal'){window.location.assign(accountOrigin+'/api/samples/'+country.id+'/preview');return;}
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
    trackDossierDownload(country.id,country.name,'Contents request');
    if(country.id==='portugal'){window.location.assign('/dossiers/portugal/v1.0/contents.pdf');return;}
    if(commercial&&country.id!=='portugal'){window.location.assign(accountOrigin+'/api/samples/'+country.id+'/contents');return;}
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
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-white to-amber-50 text-slate-900 pb-24 lg:pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-14 flex items-center justify-between gap-4">
          <nav className="flex flex-wrap gap-x-4 gap-y-1 py-2 text-sm font-bold" aria-label="Dossier navigation">
            <a href="/dossiers" className="inline-flex items-center gap-1 text-indigo-700 hover:underline"><ArrowLeft size={16}/> Dossier store</a>
            <a href={'/country/'+encodeURIComponent(country.id)} className="text-teal-800 hover:underline">{country.name} country guide →</a>
            {commercial&&<a className="text-teal-800 underline" href={'#'+offerId}>{country.name} Master · {commercial.pages} pages · {money(commercial.prices,dossierDisplayCurrency)} →</a>}
          </nav>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{commercial?.version ?? (country.id==='portugal'?'v1.0':freshness.editionVersion)}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {freshness.updated}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">{commercial ? commercial.pages+' pages' : `About ${estimatedPageCount} pages`}</span>
          </div>
        </div>
      </div>

      {/* Editorial Book Launch Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50/95 via-white to-amber-50/90 border-b border-indigo-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-indigo-500 to-amber-400"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="grid gap-3 md:gap-5 grid-cols-[34%_minmax(0,1fr)] md:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[274px_minmax(0,1fr)_minmax(0,1.38fr)] items-center">
            <div className="min-w-0 row-start-1 max-md:[zoom:0.46] max-sm:[zoom:0.41] md:[zoom:0.88] xl:[zoom:1]">
              <DossierBookShowcase
                country={country}
                pageCount={commercial ? commercial.pages : estimatedPageCount}
                variant="cover"
                releaseVersion={commercial?.version}
                coverSubtitle={commercial ? 'Master' : resolvedProduct.editionLabel}
                onOpenEdition={handleDownloadPdf}
              />
            </div>
            <div className="contents md:block md:min-w-0 md:row-start-1 md:col-start-2">
              <div className="min-w-0 space-y-2 text-left max-md:col-start-2 max-md:row-start-1">
                <div className="flex items-center justify-start gap-2.5">
                  <CountryFlag
                    countryCode={country.code}
                    countryName={country.name}
                    fallbackEmoji={country.flag}
                    size="lg"
                    className="w-7 h-5 rounded-[2px] ring-1 ring-slate-200 shrink-0"
                  />
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
                    {country.region} · {commercial ? 'Master' : resolvedProduct.editionLabel}
                  </span>
                </div>

                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-teal-700 via-indigo-700 to-orange-700 bg-clip-text text-transparent leading-tight">
                  {country.name} Retirement &amp; Relocation Dossier
                </h1>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {country.tagline.trim().replace(/([^.!?])$/, '$1.')} Use this illustrated guide to compare monthly budgets, review
                  healthcare options and plan your first stay in {country.name}.
                </p>

                {/* Quiet editorial metadata strip */}
                <div className="flex flex-wrap items-center justify-start gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 pt-1">
                  <span className="font-semibold text-slate-900">{commercial ? commercial.pages+' pages' : `About ${estimatedPageCount} pages`}</span>
                  {!commercial && <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{activeSectionsCount} Modules Selected</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>A4 Vector PDF</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>Font: {activePdfFontInfo.label}</span>
                  </>}
                </div>
              </div>

              <div className="max-md:col-span-2 max-md:row-start-3 md:mt-4 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-emerald-50/70 to-cyan-50/80 p-4 text-slate-700 shadow-sm">
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-teal-800">Inside the guide</h2>
                <ul className="my-2 space-y-1.5 text-[13px]">
                  <li><strong className="text-indigo-800">Residency</strong> · {country.visa.retirementVisaName}</li>
                  <li><strong className="text-teal-800">Healthcare</strong> · Routine care, insurance and emergency contacts</li>
                  <li><strong className="text-violet-800">Living costs</strong> · Compare single and couple budgets across three lifestyles</li>
                </ul>
                <a href="#chapters" className="text-sm font-bold text-teal-800 hover:underline">{commercial ? 'Explore the chapters ↓' : 'Choose chapters for your PDF ↓'}</a>
              </div>
            </div>
            <div className="min-w-0 col-span-2 xl:col-span-1">
              {/* Action Card */}
              <div className="rounded-3xl bg-white/95 border border-indigo-100 shadow-lg shadow-indigo-900/5 p-4 space-y-3 @container">
                {unavailable ? <p role="status">{catalog.state==='loading'?'Checking edition availability…':'Edition unavailable.'} <button className="underline" onClick={catalog.refresh}>Refresh availability</button></p> : commercial ? (
                  <div id={offerId} className="scroll-mt-24">
                    <PortugalOffer key={country.id} product={commercial} />
                  </div>
                ) : <>
                {/* Commercial Edition & Pricing Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                  <div className="min-w-0 flex flex-wrap items-center gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        {commercial ? 'Master' : resolvedProduct.editionLabel}
                      </span>
                      {resolvedProduct.badge && !isFreeByAccessMode && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-orange-900">
                          {resolvedProduct.badge}
                        </span>
                      )}
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {resolvedProduct.status === 'disabled'
                          ? 'Unavailable'
                          : isFreeByAccessMode ? (isPublicFreeMode ? 'Open access' : 'Members') : accessMeta.label}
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

                  <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1 shrink-0">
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
                              ? 'bg-sky-100 text-sky-900'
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

                {isFreeByAccessMode && resolvedProduct.status === 'published' && activeCurrencyPrice.base > 0 && (
                  <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-950">
                    <p className="font-bold">
                      {isPublicFreeMode ? 'Free today without sign-in' : 'Free today with a member account'}
                    </p>
                    <p className="mt-1 text-xs">
                      Planned list price · {formatDossierPrice(activeCurrencyPrice.base, dossierDisplayCurrency)} {dossierDisplayCurrency}.
                      No payment is required.
                    </p>
                  </div>
                )}

                {/* Buyer Nationality Selector */}
                <div className="space-y-3 pb-4 border-b border-slate-200/80">
                  <div className="grid grid-cols-1 @md:grid-cols-2 items-center gap-3 [&>section]:col-span-full">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div>
                        <label
                          htmlFor="edition-buyer-nationality"
                          className="text-xs font-bold text-slate-900 block"
                        >
                          {showAnyCountryDropdown
                            ? 'Passport country (Chapter 18D)'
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
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 min-h-[40px] w-full min-w-0 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {nationalityDropdownOptions.map(opt => (
                        <option key={opt.id} value={opt.id}>
                          {['none','unset'].includes(opt.id) ? '' : getWorldCountryFlag(opt.label)+' '}{opt.label}
                        </option>
                      ))}
                    </select>
 <ResidenceFields status={residenceStatus} destination={country.name} countries={countries} value={residence} change={setResidence}/>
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
                      You can download the free 6-page illustrated preview and 1-page index below right now.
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
                  className="w-full py-3.5 px-5 min-h-[48px] rounded-xl bg-gradient-to-r from-teal-700 via-indigo-700 to-fuchsia-700 hover:from-teal-700 hover:via-indigo-700 hover:to-slate-950 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-indigo-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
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
                </>}

                <p className="text-sm font-bold text-slate-800">Try a sample without signing in</p>
                <p className="text-xs text-slate-600 leading-relaxed">Download the preview and contents to explore the chapters before you buy.</p>
                <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadFreePreview}
                    disabled={isGeneratingPreview}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {isGeneratingPreview
                        ? 'Building...'
                        : previewSuccess
                        ? 'Preview Ready ✓'
                        : commercial&&country.id!=='portugal'?'Free preview':'Free 6-Page Preview'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadFreeIndex}
                    disabled={isGeneratingIndex}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <ListTree className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>
                      {isGeneratingIndex
                        ? 'Building...'
                        : indexSuccess
                        ? 'Index Ready ✓'
                        : commercial&&country.id!=='portugal'?'Free contents':'Free 1-Page Index'}
                    </span>
                  </button>

                  {!commercial && (
                  <button
                    type="button"
                    onClick={handleBrowserPrint}
                    disabled={isFullPdfDisabled}
                    className="@sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Print View</span>
                  </button>
                  )}
                </div>

                {exportError && (
                  <p className="text-xs font-semibold text-rose-700">{exportError}</p>
                )}

                <SaveEdition id={country.id} name={country.name}/>
                {!commercial && <>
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
                        : 'Preview and Index PDFs download immediately. Free sign-up unlocks the complete book.'}
                    </span>
                  </div>
                )}
                </>}
              </div>
            </div>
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
              {unavailable?'Check availability above.':commercial ? country.name+' Master is a one-time purchase. No subscription is required.' : <>Compare the proposed one-time purchase for {country.name} with monthly and annual plans covering 209 destinations. Paid checkout is coming soon.</>}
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
              {six[country.id]?.visa ?? `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo`}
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
            <span className="text-[11px] text-slate-500">{commercial?.version ?? (country.id==='portugal'?'v1.0':freshness.editionVersion)}</span>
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
            
          </section>
        )}

        {/* Interactive Chapter Selector / Table of Contents */}
        {commercial && country.id==='portugal' ? <section id="chapters" className="space-y-4 scroll-mt-24"><h2 className="text-xl font-bold text-slate-900">Inside Portugal Master · 100 pages</h2><ol className="grid gap-3 md:grid-cols-2">{[["01", "Two ways to live in Portugal", "Start here, compare lifestyles and choose a base", "3–4"], ["02", "Getting your bearings", "Climate, public services and the rhythm of daily life", "5–8"], ["03", "Entry and residence", "D7, D8, short stays and supporting documents", "9–15"], ["04", "Retirement and FIRE", "Monthly costs, withdrawal rates and an annual stress test", "16–18"], ["05", "Working remotely", "Digital nomad budget, connectivity and cash runway", "19–20"], ["06", "Finding a home", "Rents, districts, deposits and lease checks", "21–31"], ["07", "Banking and taxes", "Transfers, accounts and income by source", "32–40"], ["08", "Healthcare and emergencies", "SNS registration, private cover and local care", "41–51"], ["09", "Food and daily routines", "Meal times, local dishes and dietary needs", "52–64"], ["10", "Travel and safety", "Local transport, trips for two and solo travel", "65–78"], ["11", "Lifestyle, dating and nightlife", "Dating and relationships 82–85   /   Nightlife and adult entertainment 86", "79–86"], ["12", "Questions before you move", "Six practical questions from the country guide", "87–92"], ["13", "Your planning workbook", "Five fillable planning sheets", "93–97"], ["14", "Sources and publication notes", "Official links, research limits and photograph credit", "98–100"]].map(([num,title,detail,pages])=><li key={num} className="rounded-2xl bg-white border border-teal-100 p-4"><span className="float-right text-sm text-teal-700">pp. {pages}</span><strong>{num} · {title}</strong><p className="mt-1 text-sm text-slate-600">{detail}</p></li>)}</ol></section> : (<section id="chapters" className="space-y-4 scroll-mt-24">
          {!commercial&&supportsPaths(country.id)&&<ReadingFocus focus={focus} setFocus={setFocus} budget={!!options.includeCostAndBudget}/>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-indigo-700">
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-[0.14em]">
                  {commercial ? 'Chapter overview' : 'Table of Contents & Custom Chapters'}
                </span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 tracking-tight">
                What&apos;s Inside the {country.name} Edition
              </h2>
            </div>

            {!commercial && (
            <button
              type="button"
              onClick={selectAllChapters}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-bold text-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Select All ({activeSectionsCount}/{chapterItems.length})
            </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapterItems.filter(item=>focus!=='nomad'||item.key!=='includeFIREModeling').map(item => {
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
                  {!commercial && (
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOption(item.key)}
                    className="sr-only"
                  />
                  )}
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
        </section>)}
      </main>

      {/* Mobile Sticky Bottom Download Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 pt-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-900 truncate">
              {country.name} Dossier
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {commercial ? 'Master · '+commercial.pages+' pages' : `About ${estimatedPageCount} pages · ${activeSectionsCount} modules`}
            </p>
          </div>
          {unavailable?<span>Check availability</span>:commercial ? <a href={'#'+offerId} className="rounded-xl bg-teal-800 text-white font-bold text-sm px-4 py-3">View offer</a> : (
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGenerating || activeSectionsCount === 0 || isFullPdfDisabled}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-teal-700 via-indigo-700 to-fuchsia-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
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
          )}
        </div>
      </div>
    </div>
  );
};
